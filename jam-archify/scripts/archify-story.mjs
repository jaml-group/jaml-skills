import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve, join, basename, extname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { packageJamlArtifact } from './package-jaml-artifact.mjs';
import { runBrowserCheck } from './archify-browser-check.mjs';
import { ASSETS_DIR, resolveDefaultRuntime } from './resolve-runtime.mjs';
import { buildSemanticIndex } from '../assets/semantics.mjs';

const STATIC_STRUCTURAL_TYPES = new Set(['erd', 'class', 'tree']);

function escapeXml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

async function loadDiagramSource(filePath) {
    const _abs = resolve(filePath);
    const _prevStyles = globalThis.Styles;
    if (!globalThis.Styles) {
        globalThis.Styles = {
            layout: { connections: (args) => ({ path: ['layout', 'connections'], args }) },
            interact: { panNZoom: (args) => ({ path: ['interact', 'panNZoom'], args }), keyScope: (args) => ({ path: ['interact', 'keyScope'], args }) }
        };
    }
    try {
        const _mod = await import(`${pathToFileURL(_abs).href}?t=${Date.now()}`);
        for (const candidate of [_mod.default, _mod.diagram, ...(Array.isArray(_mod.diagrams) ? _mod.diagrams : []), ...Object.values(_mod)]) {
            if (candidate?.canvas && Array.isArray(candidate.connections)) {
                return candidate;
            }
            if (Array.isArray(candidate) && candidate[0]?.canvas && Array.isArray(candidate[0]?.connections)) {
                return candidate[0];
            }
        }
        throw new Error(`No native JAML diagram export found in ${_abs}.`);
    } finally {
        if (_prevStyles === undefined) { delete globalThis.Styles; } else { globalThis.Styles = _prevStyles; }
    }
}

function readGitExcerpt(repoRoot, revision, relPath, linesSpec, mode = 'single', baseRevision = null, baseLinesSpec = null) {
    const _resolveLines = (rev, pathStr, range) => {
        const _raw = execFileSync('git', ['show', `${rev}:${pathStr}`], { cwd: repoRoot, encoding: 'utf8', maxBuffer: 2 * 1024 * 1024 });
        const _all = _raw.split(/\r?\n/);
        if (!range) { return _all.slice(0, 20); }
        const [_s, _e] = Array.isArray(range) ? range : String(range).split(':').map(Number);
        if (!Number.isInteger(_s) || !Number.isInteger(_e) || _s < 1 || _e < _s || _e > _all.length) {
            throw new Error(`Invalid line range ${_s}:${_e} for ${pathStr} at ${rev} (${_all.length} lines).`);
        }
        if (_e - _s + 1 > 20) {
            throw new Error(`Code detail excerpt exceeds 20-line limit (${_e - _s + 1} lines).`);
        }
        return _all.slice(_s - 1, _e);
    };

    if (mode === 'diff') {
        if (!baseRevision) {
            throw new Error('detail.mode="diff" requires a baseRevision / baseSha.');
        }
        const _before = _resolveLines(baseRevision, relPath, baseLinesSpec || linesSpec);
        const _after = _resolveLines(revision, relPath, linesSpec);
        const _diffLines = [
            ..._before.map((l) => `- ${l}`),
            ..._after.map((l) => `+ ${l}`)
        ].slice(0, 20);
        if (!_diffLines.length) {
            throw new Error('pr-story/empty-diff: no diff lines in selected range.');
        }
        return _diffLines.join('\n');
    }

    return _resolveLines(revision, relPath, linesSpec).join('\n');
}

/**
 * Scan a native JAML diagram module and return its semantic nodes, edges, chapters, and type.
 */
export async function scanNativeDiagram(sourcePath) {
    const _diagram = await loadDiagramSource(sourcePath);
    const _index = buildSemanticIndex(_diagram.canvas, _diagram.connections, _diagram.chapters ?? [], { type: _diagram.type || 'architecture' });
    return {
        id: _diagram.id || basename(sourcePath, extname(sourcePath)),
        label: _diagram.label || _diagram.id || 'Diagram',
        type: _diagram.type || 'architecture',
        nodes: _index.nodes.map((n) => ({ id: n.id, label: n.label, kind: n.kind, change: n.change || null })),
        edges: _index.edges.map((e) => ({ id: e.id, from: e.from, to: e.to, label: e.label || '', variant: e.variant, change: e.change || null })),
        chapters: _index.chapters.map((c) => ({ id: c.id, label: c.label, stops: c.stops }))
    };
}

/**
 * Generate a Story Brief v2 outline plus `<brief-stem>.source.json` map from a native JAML diagram.
 */
export async function draftStoryBrief(sourcePath, outBriefPath) {
    const _scan = await scanNativeDiagram(sourcePath);
    const _defaultAction = STATIC_STRUCTURAL_TYPES.has(_scan.type) ? 'relation' : 'trace';
    const _points = _scan.nodes.slice(0, 5).map((node, idx) => {
        const _edge = _scan.edges.find((e) => e.from === node.id || e.to === node.id);
        return {
            anchor: node.id,
            ...(_edge ? { via: _edge.id } : {}),
            action: _defaultAction,
            title: node.label,
            text: `Explain ${node.label}'s responsibility and boundary.`,
            caption: idx === 0 ? `Start at ${node.label}.` : `Continue to ${node.label}.`
        };
    });
    const _brief = {
        version: 2,
        title: `${_scan.label} walkthrough`,
        intro: `Walk through the key components and relationships of ${_scan.label}.`,
        outro: 'Key boundary and flow summary.',
        scenes: [{ title: _scan.label, points: _points }]
    };

    const _briefAbs = resolve(outBriefPath);
    const _sourceMapAbs = join(dirname(_briefAbs), `${basename(_briefAbs, extname(_briefAbs))}.source.json`);
    await mkdir(dirname(_briefAbs), { recursive: true });
    await writeFile(_briefAbs, JSON.stringify(_brief, null, 2), 'utf8');
    await writeFile(_sourceMapAbs, JSON.stringify(_scan, null, 2), 'utf8');
    return { briefPath: _briefAbs, sourceMapPath: _sourceMapAbs, brief: _brief, scan: _scan };
}

/**
 * Validate a declarative Story Choreography spec (schema_version: 1), resolving views and
 * verifying structural-trace guardrails, removed-element guardrails, timing monotonicity,
 * and pinned Git code excerpts (<= 20 lines).
 */
export async function validateStoryChoreography(spec, { baseDir = process.cwd(), repoRoot = null } = {}) {
    const _diagnostics = [];
    if (!spec || typeof spec !== 'object') {
        return { ok: false, diagnostics: [{ code: 'story/invalid-spec', severity: 'error', message: 'Story choreography spec must be a JSON object.' }], resolved: null };
    }
    if (spec.schema_version !== 1) {
        _diagnostics.push({ code: 'story/schema-version', severity: 'error', message: 'story-choreography requires schema_version: 1.' });
    }
    if (!Array.isArray(spec.views) || !spec.views.length) {
        _diagnostics.push({ code: 'story/missing-views', severity: 'error', message: 'At least one view is required.' });
    }
    if (!Array.isArray(spec.steps) || !spec.steps.length) {
        _diagnostics.push({ code: 'story/missing-steps', severity: 'error', message: 'At least one step is required.' });
    }

    const _resolvedViews = [];
    const _viewMap = new Map();
    for (const view of spec.views || []) {
        if (!view?.id) {
            _diagnostics.push({ code: 'story/view-id', severity: 'error', message: 'Each view requires an id.' });
            continue;
        }
        let _diagram = view.diagram || null;
        if (!_diagram && view.input) {
            try {
                _diagram = await loadDiagramSource(resolve(baseDir, view.input));
            } catch (error) {
                _diagnostics.push({ code: 'story/view-load-failed', severity: 'error', message: `Failed to load view "${view.id}" (${view.input}): ${error.message}` });
                continue;
            }
        }
        if (!_diagram?.canvas || !Array.isArray(_diagram.connections)) {
            _diagnostics.push({ code: 'story/view-invalid', severity: 'error', message: `View "${view.id}" lacks a native JAML { canvas, connections } diagram.` });
            continue;
        }
        const _index = buildSemanticIndex(_diagram.canvas, _diagram.connections, _diagram.chapters ?? [], { type: view.type || _diagram.type || 'architecture' });
        const _entry = { id: view.id, type: view.type || _diagram.type || 'architecture', diagram: _diagram, index: _index, repository: view.repository || _diagram.repository || null };
        _resolvedViews.push(_entry);
        _viewMap.set(view.id, _entry);
    }

    const _resolvedSteps = [];
    let _prevAt = -1;
    for (let idx = 0; idx < (spec.steps || []).length; idx++) {
        const _step = spec.steps[idx];
        const _view = _viewMap.get(_step.view);
        if (!_view) {
            _diagnostics.push({ code: 'story/unknown-view', severity: 'error', message: `Step ${idx + 1} references unknown view "${_step.view}".` });
            continue;
        }
        if (_step.at !== undefined) {
            if (typeof _step.at !== 'number' || _step.at < 0 || _step.at <= _prevAt) {
                _diagnostics.push({ code: 'story/non-monotonic-at', severity: 'error', message: `Step ${idx + 1} "at" timestamp (${_step.at}) must strictly increase.` });
            }
            _prevAt = _step.at;
        }

        // Focus node existence check
        for (const nid of _step.focus || []) {
            if (!_view.index.nodeById.has(nid)) {
                _diagnostics.push({ code: 'story/unknown-focus', severity: 'error', message: `Step ${idx + 1} focuses unknown node "${nid}" in view "${_view.id}".` });
            }
        }

        // Structural safety & removed element trace guardrails
        if (_step.trace) {
            const _action = _step.trace.action || 'trace';
            if (STATIC_STRUCTURAL_TYPES.has(_view.type) && _action === 'trace' && !_step.allowStructuralTrace && !spec.allowStructuralTrace) {
                _diagnostics.push({ code: 'story/structural-trace-disallowed', severity: 'error', message: `Step ${idx + 1} uses live trace on static "${_view.type}" diagram without allowStructuralTrace: true.` });
            }
            for (const eid of _step.trace.edges || []) {
                const _edge = _view.index.edgeById.get(eid) || _view.index.edges.find((e) => `${e.from}~${e.to}` === eid);
                if (!_edge) {
                    _diagnostics.push({ code: 'story/unknown-trace-edge', severity: 'error', message: `Step ${idx + 1} traces unknown edge "${eid}" in view "${_view.id}".` });
                } else if (_edge.change === 'removed') {
                    _diagnostics.push({ code: 'story/trace-removed-element', severity: 'error', message: `Step ${idx + 1} cannot animate live trace tokens on removed edge "${_edge.id}".` });
                }
            }
        }

        // Pinned Git code excerpt validation
        let _resolvedDetail = _step.detail ? { ..._step.detail } : null;
        if (_step.detail?.path) {
            const _rev = _step.detail.revision === 'head'
                ? (_view.repository?.revision || spec.headSha)
                : _step.detail.revision === 'base'
                    ? (_view.repository?.baseRevision || spec.baseSha)
                    : (_step.detail.revision || _view.repository?.revision || spec.headSha);
            if (_rev && !repoRoot) {
                _diagnostics.push({ code: 'story/repo-root-required', severity: 'error', message: `Step ${idx + 1} detail pins revision "${_rev}" and requires --repo-root.` });
            } else if (_rev && repoRoot) {
                try {
                    const _code = readGitExcerpt(repoRoot, _rev, _step.detail.path, _step.detail.lines, _step.detail.mode || 'single', _view.repository?.baseRevision || spec.baseSha, _step.detail.baseLines);
                    _resolvedDetail.code = _code;
                } catch (error) {
                    _diagnostics.push({ code: 'story/invalid-detail', severity: 'error', message: `Step ${idx + 1} detail error: ${error.message}` });
                }
            }
        }

        _resolvedSteps.push({
            view: _view.id,
            title: _step.title || `Step ${idx + 1}`,
            body: _step.body || '',
            caption: _step.caption || _step.body || _step.title || '',
            focus: _step.focus || [],
            trace: _step.trace || null,
            metrics: _step.metrics || [],
            detail: _resolvedDetail
        });
    }

    const _ok = !_diagnostics.some((d) => d.severity === 'error');
    return {
        ok: _ok,
        diagnostics: _diagnostics,
        resolved: {
            id: spec.id || 'story',
            title: spec.title || 'Architecture Story',
            preset: spec.preset || 'classic',
            locale: spec.locale || 'en',
            views: _resolvedViews,
            steps: _resolvedSteps
        }
    };
}

/**
 * Render a Camo-safe standalone animated (or static `--still`) SVG walkthrough from a validated choreography.
 * Uses pure SMIL/CSS animations (no <script>) and degrades cleanly under prefers-reduced-motion: reduce.
 */
export function renderStorySvg(resolved, { theme = 'light', still = false, palette = null } = {}) {
    const _isDark = theme === 'dark';
    const _defaults = _isDark
        ? {
            bg: '#0f172a',
            surface: '#1e293b',
            border: '#334155',
            fg: '#f8fafc',
            muted: '#94a3b8',
            primary: '#60a5fa',
            secondary: '#34d399',
            tertiary: '#fbbf24',
            quaternary: '#fb7185'
        }
        : {
            bg: '#ffffff',
            surface: '#f8fafc',
            border: '#cbd5e1',
            fg: '#0f172a',
            muted: '#475569',
            primary: '#2563eb',
            secondary: '#16a34a',
            tertiary: '#d97706',
            quaternary: '#e11d48'
        };
    const _p = { ..._defaults, ...(palette || {}) };
    const _bg = `var(--jam-color-surface-default, ${_p.bg})`;
    const _surface = `var(--jam-color-surface-higher, ${_p.surface})`;
    const _border = `var(--jam-color-outline-subtle, ${_p.border})`;
    const _fg = `var(--jam-color-fg-default, ${_p.fg})`;
    const _muted = `var(--jam-color-fg-muted, ${_p.muted})`;
    const _primary = `var(--jam-color-primary-default, ${_p.primary})`;
    const _secondary = `var(--jam-color-secondary-default, ${_p.secondary})`;
    const _tertiary = `var(--jam-color-tertiary-default, ${_p.tertiary})`;
    const _quaternary = `var(--jam-color-quaternary-default, ${_p.quaternary})`;
    const _width = 960;
    const _height = 560;
    const _steps = resolved.steps || [];
    const _totalDur = Math.max(4, _steps.length * 4);
    const _viewMap = new Map((resolved.views || []).map((v) => [v.id, v]));

    const _stepSvgGroups = _steps.map((step, idx) => {
        const _view = _viewMap.get(step.view);
        const _nodes = _view?.index?.nodes || [];
        const _edges = _view?.index?.edges || [];
        const _focusSet = new Set(step.focus || []);
        const _cols = Math.min(4, Math.max(1, _nodes.length));
        const _cardW = Math.min(190, Math.floor((620 - (_cols - 1) * 28) / _cols));
        const _pos = new Map();

        const _nodeEls = _nodes.map((node, ni) => {
            const _c = ni % _cols;
            const _r = Math.floor(ni / _cols);
            const _x = 36 + _c * (_cardW + 28);
            const _y = 92 + _r * 106;
            _pos.set(node.id, { cx: _x + _cardW / 2, cy: _y + 34, x: _x, y: _y, w: _cardW, h: 68 });
            const _active = !_focusSet.size || _focusSet.has(node.id);
            const _stroke = node.change === 'added' ? _secondary : node.change === 'modified' ? _tertiary : node.change === 'removed' ? _quaternary : (_active && _focusSet.size ? _primary : _border);
            const _dash = node.change === 'removed' ? ' stroke-dasharray="5 3"' : '';
            return `<g opacity="${_active ? '1' : '0.35'}"><rect x="${_x}" y="${_y}" width="${_cardW}" height="68" rx="8" fill="${_surface}" stroke="${_stroke}" stroke-width="${_active && _focusSet.size ? 2.5 : 1.5}"${_dash}/><text x="${_x + 12}" y="${_y + 24}" font-size="10" font-weight="700" fill="${_muted}">${escapeXml((node.kind || 'node').toUpperCase())}</text><text x="${_x + 12}" y="${_y + 46}" font-size="13" font-weight="700" fill="${_fg}">${escapeXml(node.label.slice(0, 22))}</text></g>`;
        });

        const _edgeEls = _edges.map((edge) => {
            const _a = _pos.get(edge.from);
            const _b = _pos.get(edge.to);
            if (!_a || !_b) { return ''; }
            const _color = edge.change === 'added' ? _secondary : edge.change === 'removed' ? _quaternary : _muted;
            return `<line x1="${_a.cx}" y1="${_a.cy}" x2="${_b.cx}" y2="${_b.cy}" stroke="${_color}" stroke-width="1.8" stroke-opacity="0.65"/>`;
        });

        const _detailLines = step.detail?.code ? step.detail.code.split('\n').slice(0, 14) : [];
        const _sideCard = `<g transform="translate(684,84)"><rect width="248" height="390" rx="10" fill="${_surface}" stroke="${_border}" stroke-width="1.2"/><text x="14" y="28" font-size="11" font-weight="700" fill="${_primary}">STEP ${idx + 1} / ${_steps.length}</text><text x="14" y="52" font-size="14" font-weight="700" fill="${_fg}">${escapeXml(step.title.slice(0, 28))}</text><text x="14" y="78" font-size="12" fill="${_muted}">${escapeXml((step.body || '').slice(0, 38))}</text>${_detailLines.map((ln, li) => `<text x="14" y="${114 + li * 17}" font-size="10.5" font-family="var(--jam-typography-font-family-mono, monospace)" fill="${ln.startsWith('+') ? _secondary : ln.startsWith('-') ? _quaternary : _fg}">${escapeXml(ln.slice(0, 34))}</text>`).join('')}</g>`;

        const _pctW = Math.round(((idx + 1) / Math.max(1, _steps.length)) * (_width - 72));
        const _captionBar = `<g transform="translate(36,494)"><rect width="${_width - 72}" height="46" rx="8" fill="${_surface}" stroke="${_border}"/><text x="14" y="26" font-size="12.5" font-weight="600" fill="${_fg}">${escapeXml((step.caption || step.title).slice(0, 96))}</text><rect x="0" y="42" width="${_pctW}" height="4" rx="2" fill="${_primary}"/></g>`;

        const _anim = !still && _steps.length > 1
            ? `<animate attributeName="opacity" values="${_steps.map((_, k) => (k === idx ? '1' : '0')).join(';')}" keyTimes="${_steps.map((_, k) => (k / _steps.length).toFixed(4)).join(';')}" calcMode="discrete" dur="${_totalDur}s" repeatCount="indefinite"/>`
            : '';
        const _initialOpacity = idx === 0 ? '1' : '0';
        return `<g class="story-step story-step-${idx}" opacity="${_initialOpacity}">${_anim}${_edgeEls.join('')}${_nodeEls.join('')}${_sideCard}${_captionBar}</g>`;
    });

    const _reducedStyle = `<style>text{font-family:var(--jam-typography-font-family-ui, system-ui,-apple-system,sans-serif)}@media(prefers-reduced-motion:reduce){.story-step{opacity:0!important}.story-step-0{opacity:1!important}}</style>`;
    const _header = `<text x="36" y="44" font-size="20" font-weight="800" fill="${_fg}">${escapeXml(resolved.title)}</text><text x="36" y="66" font-size="12" fill="${_muted}">${escapeXml(`${resolved.views.length} view(s) · ${_steps.length} step(s) · ${theme} theme`)}</text>`;
    const _body = still ? _stepSvgGroups[0] || '' : _stepSvgGroups.join('');

    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${_width}" height="${_height}" viewBox="0 0 ${_width} ${_height}">${_reducedStyle}<rect width="${_width}" height="${_height}" fill="${_bg}"/>${_header}${_body}</svg>\n`;
}

/**
 * Package a standalone interactive native Jam-UI Story Stage HTML player.
 */
export async function buildStoryStage(spec, { outHtml, baseDir = process.cwd(), repoRoot = null, runtime = resolveDefaultRuntime(), browserCheck = false } = {}) {
    const _val = await validateStoryChoreography(spec, { baseDir, repoRoot });
    if (!_val.ok) {
        return { ok: false, diagnostics: _val.diagnostics };
    }
    const _outAbs = resolve(outHtml);
    const _tmpDir = await mkdtemp(join(tmpdir(), 'jam-archify-story-'));
    const _entryPath = join(_tmpDir, 'entry.mjs');
    const _stageAsset = join(ASSETS_DIR, 'story-stage.jaml.mjs');
    const _stagePayload = {
        id: _val.resolved.id,
        title: _val.resolved.title,
        locale: _val.resolved.locale,
        views: _val.resolved.views.map((v) => ({ id: v.id, type: v.type, diagram: v.diagram })),
        steps: _val.resolved.steps
    };
    await mkdir(dirname(_outAbs), { recursive: true });
    await writeFile(_entryPath, `import { createStoryStage } from ${JSON.stringify(_stageAsset)};\nconst stageModel = ${JSON.stringify(_stagePayload)};\nexport default createStoryStage(stageModel);\n`, 'utf8');

    let _browserReport = null;
    try {
        const _verify = browserCheck
            ? async ({ output }) => {
                _browserReport = await runBrowserCheck({
                    htmlPath: output,
                    viewports: [[1440, 900]],
                    themes: ['light', 'dark'],
                    evaluate: `(() => {
                        const stage = document.querySelector('[data-archify-story-stage]');
                        if (!stage) { throw new Error('Story stage did not mount.'); }
                        stage.stepBy(1);
                        stage.goToStep(0);
                        return stage.getStoryState();
                    })()`
                });
                if (!_browserReport.passed) {
                    throw new Error(`Story stage browser check failed: ${JSON.stringify(_browserReport)}`);
                }
                return { status: 'passed', scope: 'headless-chrome-cdp', checks: [{ id: 'chrome-story-stage', status: 'passed' }] };
            }
            : undefined;

        const _receipt = await packageJamlArtifact({
            source: _entryPath,
            runtime: resolve(runtime),
            output: _outAbs,
            title: _val.resolved.title,
            root: _tmpDir,
            locale: _val.resolved.locale === 'zh-CN' ? 'zh-CN' : 'en',
            verify: _verify
        });
        return { ok: true, output: _outAbs, receipt: _receipt, browserCheck: _browserReport };
    } finally {
        await rm(_tmpDir, { recursive: true, force: true });
    }
}

export async function runCliSubcommand(positional, flags, ctx) {
    const [sub, ...rest] = positional;
    if (sub === 'scan') {
        if (!rest[0]) { return { code: 2, stderr: 'Usage: jam-archify story scan <diagram.mjs> [--json]' }; }
        const _scan = await scanNativeDiagram(rest[0]);
        return { code: 0, stdout: flags.json ? JSON.stringify(_scan, null, 2) : `${_scan.id} (${_scan.type}): ${_scan.nodes.length} nodes, ${_scan.edges.length} edges, ${_scan.chapters.length} chapters` };
    }
    if (sub === 'draft') {
        if (!rest[0] || !rest[1]) { return { code: 2, stderr: 'Usage: jam-archify story draft <diagram.mjs> <brief.json> [--json]' }; }
        const _res = await draftStoryBrief(rest[0], rest[1]);
        return { code: 0, stdout: flags.json ? JSON.stringify(_res, null, 2) : `Wrote ${_res.briefPath} and ${_res.sourceMapPath}` };
    }
    if (sub === 'validate') {
        if (!rest[0]) { return { code: 2, stderr: 'Usage: jam-archify story validate <choreography.json> [--repo-root <dir>] [--json]' }; }
        const _spec = JSON.parse(await readFile(resolve(rest[0]), 'utf8'));
        const _res = await validateStoryChoreography(_spec, { baseDir: dirname(resolve(rest[0])), repoRoot: flags['repo-root'] ? resolve(String(flags['repo-root'])) : null });
        return { code: _res.ok ? 0 : 1, stdout: flags.json ? JSON.stringify(_res, null, 2) : (_res.ok ? `Valid story choreography: ${_res.resolved.title}` : _res.diagnostics.map((d) => `[${d.severity}] ${d.code}: ${d.message}`).join('\n')) };
    }
    if (sub === 'svg') {
        if (!rest[0] || !rest[1]) { return { code: 2, stderr: 'Usage: jam-archify story svg <choreography.json> <out-stem|out.svg> [--theme both|light|dark] [--still] [--repo-root <dir>] [--json]' }; }
        const _spec = JSON.parse(await readFile(resolve(rest[0]), 'utf8'));
        const _val = await validateStoryChoreography(_spec, { baseDir: dirname(resolve(rest[0])), repoRoot: flags['repo-root'] ? resolve(String(flags['repo-root'])) : null });
        if (!_val.ok) { return { code: 1, stdout: JSON.stringify(_val, null, 2) }; }
        const _themeOpt = String(flags.theme || 'both');
        const _themes = _themeOpt === 'both' ? ['light', 'dark'] : [_themeOpt];
        const _outBase = resolve(rest[1]).replace(/\.svg$/i, '');
        await mkdir(dirname(_outBase), { recursive: true });
        const _written = [];
        for (const theme of _themes) {
            const _suffix = _themes.length > 1 ? `-${theme}` : '';
            const _animPath = `${_outBase}${_suffix}.svg`;
            await writeFile(_animPath, renderStorySvg(_val.resolved, { theme, still: false }), 'utf8');
            _written.push(_animPath);
            if (flags.still) {
                const _stillPath = `${_outBase}${_suffix}.still.svg`;
                await writeFile(_stillPath, renderStorySvg(_val.resolved, { theme, still: true }), 'utf8');
                _written.push(_stillPath);
            }
        }
        return { code: 0, stdout: flags.json ? JSON.stringify({ ok: true, files: _written }, null, 2) : `Wrote ${_written.join(', ')}` };
    }
    if (sub === 'stage' || sub === 'attach') {
        if (!rest[0] || !rest[1]) { return { code: 2, stderr: 'Usage: jam-archify story stage <choreography.json> <out.html> [--browser-check] [--repo-root <dir>] [--json]' }; }
        let _spec;
        let _outHtml = rest[1];
        if (sub === 'attach' && rest[2]) {
            const _brief = JSON.parse(await readFile(resolve(rest[1]), 'utf8'));
            _outHtml = rest[2];
            const _steps = (_brief.scenes || []).flatMap((sc) => (sc.points || []).map((pt) => ({
                view: 'main',
                title: pt.title || sc.title,
                body: pt.text || '',
                caption: pt.caption || pt.text || '',
                focus: pt.anchor ? [pt.anchor] : [],
                ...(pt.via ? { trace: [{ edge: pt.via, effect: pt.action === 'pulse' ? 'pulse' : 'token' }] } : {})
            })));
            _spec = { schema_version: 1, title: _brief.title || 'Story', views: [{ id: 'main', input: resolve(rest[0]) }], steps: _steps };
        } else {
            _spec = JSON.parse(await readFile(resolve(rest[0]), 'utf8'));
        }
        const _res = await buildStoryStage(_spec, {
            outHtml: _outHtml,
            baseDir: dirname(resolve(rest[0])),
            repoRoot: flags['repo-root'] ? resolve(String(flags['repo-root'])) : null,
            runtime: ctx.runtime,
            browserCheck: Boolean(flags['browser-check'])
        });
        return { code: _res.ok ? 0 : 1, stdout: flags.json ? JSON.stringify(_res, null, 2) : (_res.ok ? `Delivered story stage ${_res.output}` : JSON.stringify(_res.diagnostics)) };
    }
    return { code: 2, stderr: 'Usage: jam-archify story <scan|draft|attach|validate|svg|stage> ...' };
}
