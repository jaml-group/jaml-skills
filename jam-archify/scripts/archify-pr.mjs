import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { validateStoryChoreography, renderStorySvg } from './archify-story.mjs';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

const RISK_VERDICT_PATTERNS = [
    /\bSAFE\b/,
    /\bLOW RISK\b/i,
    /\bMERGEABLE\b/i,
    /\bNO IMPACT\b/i,
    /\bVERIFIED PR\b/i
];

function git(repoRoot, args) {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 }).trim();
}

function sha256Hex(content) {
    return createHash('sha256').update(content).digest('hex');
}

function readRepoPolicy(repoRoot) {
    const _policy = { mode: 'ask', target: 'body', source: 'default' };
    for (const file of ['AGENTS.md', 'CONTRIBUTING.md']) {
        const _p = join(repoRoot, file);
        if (!existsSync(_p)) { continue; }
        try {
            const _text = readFileSync(_p, 'utf8');
            const _m = /\[archify\s+pr:\s*([^\]]+)\]/i.exec(_text);
            if (_m) {
                const _parts = _m[1].split(',').map((s) => s.trim());
                for (const part of _parts) {
                    if (/^(ask|on-demand|proactive)$/i.test(part)) { _policy.mode = part.toLowerCase(); }
                    const _tm = /^target=(body|comment)$/i.exec(part);
                    if (_tm) { _policy.target = _tm[1].toLowerCase(); }
                }
                _policy.source = file;
                break;
            }
        } catch { /* ignore */ }
    }
    return _policy;
}

/**
 * Inspect three-dot merge-base diff between base and head, count changed files/lines,
 * classify schema/migration materiality, read repository policy, and optionally initialize pr-pack.json.
 */
export async function preflightPr({ repoRoot, base = 'HEAD~1', head = 'HEAD', initDir = null, mode = null, target = null } = {}) {
    const _repo = resolve(repoRoot || process.cwd());
    const _headSha = git(_repo, ['rev-parse', head]);
    const _baseSha = git(_repo, ['merge-base', base, _headSha]);
    const _numstatRaw = git(_repo, ['diff', '--numstat', '--find-renames', _baseSha, _headSha]);

    const _files = [];
    let _added = 0;
    let _deleted = 0;
    let _hasSchemaOrMigration = false;

    for (const line of _numstatRaw.split(/\r?\n/).filter(Boolean)) {
        const [_a, _d, ..._pathParts] = line.split('\t');
        const _path = _pathParts.join('\t');
        const _add = _a === '-' ? 0 : Number(_a) || 0;
        const _del = _d === '-' ? 0 : Number(_d) || 0;
        _added += _add;
        _deleted += _del;
        if (/(migration|schema|\.sql$|\.prisma$)/i.test(_path)) {
            _hasSchemaOrMigration = true;
        }
        _files.push({ path: _path, added: _add, deleted: _del });
    }

    const _policy = readRepoPolicy(_repo);
    if (mode) { _policy.mode = mode; _policy.source = 'cli'; }
    if (target) { _policy.target = target; _policy.source = 'cli'; }

    const _totalLines = _added + _deleted;
    const _materiality = _hasSchemaOrMigration || _totalLines >= 40 || _files.length >= 3 ? 'candidate' : 'small';

    let _manifestPath = null;
    if (initDir) {
        const _dir = resolve(initDir);
        await mkdir(_dir, { recursive: true });
        _manifestPath = join(_dir, 'pr-pack.json');
        let _exists = false;
        try { await access(_manifestPath); _exists = true; } catch { _exists = false; }
        if (!_exists) {
            const _template = {
                schema_version: 1,
                title: 'PR Architecture Walkthrough',
                summary: 'Factual summary of structural changes across touched modules.',
                baseRef: base,
                headRef: head,
                baseSha: _baseSha,
                headSha: _headSha,
                preset: 'classic',
                stats: { files: _files.length, added: _added, deleted: _deleted },
                views: [],
                changes: []
            };
            await writeFile(_manifestPath, JSON.stringify(_template, null, 2), 'utf8');
        }
    }

    return {
        ok: true,
        repoRoot: _repo,
        baseRef: base,
        headRef: head,
        baseSha: _baseSha,
        headSha: _headSha,
        materiality: _materiality,
        policy: _policy,
        stats: { files: _files.length, added: _added, deleted: _deleted, hasSchemaOrMigration: _hasSchemaOrMigration },
        files: _files,
        ...(initDir ? { manifestPath: _manifestPath } : {})
    };
}

/**
 * Validate a pr-pack.json manifest against pinned commits, view declarations, source anchors,
 * and zero-risk-verdict rules.
 */
export async function validatePrPack(manifestPath, { repoRoot = null } = {}) {
    const _abs = resolve(manifestPath);
    const _baseDir = dirname(_abs);
    const _manifest = JSON.parse(await readFile(_abs, 'utf8'));
    const _diagnostics = [];

    const _checkRiskText = (text, field) => {
        if (!text) { return; }
        for (const pattern of RISK_VERDICT_PATTERNS) {
            if (pattern.test(String(text))) {
                _diagnostics.push({
                    code: 'pr-pack/risk-verdict',
                    severity: 'error',
                    field,
                    message: `Field "${field}" contains forbidden verdict wording (${pattern}). Report objective counts and diagrams; the reviewer owns the verdict.`
                });
            }
        }
    };

    _checkRiskText(_manifest.title, 'title');
    _checkRiskText(_manifest.summary, 'summary');

    if (!Array.isArray(_manifest.views) || !_manifest.views.length) {
        _diagnostics.push({ code: 'pr-pack/missing-views', severity: 'error', message: 'pr-pack.json requires at least one change-marked view.' });
    }

    if (repoRoot) {
        const _repo = resolve(repoRoot);
        if (_manifest.headSha) {
            try {
                const _resolvedHead = git(_repo, ['rev-parse', `${_manifest.headSha}^{commit}`]);
                if (_resolvedHead !== _manifest.headSha) {
                    _diagnostics.push({ code: 'pr-pack/head-sha-mismatch', severity: 'error', message: `headSha ${_manifest.headSha} does not resolve to a commit.` });
                }
            } catch {
                _diagnostics.push({ code: 'pr-pack/head-sha-mismatch', severity: 'error', message: `headSha ${_manifest.headSha} not found in repository.` });
            }
        }
        if (_manifest.baseSha && _manifest.headSha) {
            try {
                const _mb = git(_repo, ['merge-base', _manifest.baseSha, _manifest.headSha]);
                if (_mb !== _manifest.baseSha) {
                    _diagnostics.push({ code: 'pr-pack/base-sha-not-merge-base', severity: 'error', message: `baseSha ${_manifest.baseSha} is not an ancestor/merge-base of headSha ${_manifest.headSha}.` });
                }
            } catch {
                _diagnostics.push({ code: 'pr-pack/base-sha-not-merge-base', severity: 'error', message: `Could not verify merge-base for baseSha ${_manifest.baseSha}.` });
            }
        }
    }

    const _viewIds = new Set();
    const _storyViews = [];
    for (const view of _manifest.views || []) {
        if (!view.id || !view.input) {
            _diagnostics.push({ code: 'pr-pack/invalid-view', severity: 'error', message: 'Each view requires id and input.' });
            continue;
        }
        _viewIds.add(view.id);
        _checkRiskText(view.title, `views.${view.id}.title`);
        _checkRiskText(view.caption, `views.${view.id}.caption`);
        _storyViews.push({ id: view.id, type: view.type, input: view.input, repository: { revision: _manifest.headSha, baseRevision: _manifest.baseSha } });
    }

    for (const row of _manifest.changes || []) {
        _checkRiskText(row.summary, 'changes[].summary');
        if (row.view && !_viewIds.has(row.view)) {
            _diagnostics.push({ code: 'pr-pack/unknown-change-view', severity: 'error', message: `Change row references undeclared view "${row.view}".` });
        }
        if (repoRoot && row.path && Number.isInteger(row.line) && _manifest.headSha) {
            try {
                const _blob = git(resolve(repoRoot), ['show', `${_manifest.headSha}:${row.path}`]);
                const _total = _blob.split(/\r?\n/).length;
                if (row.line < 1 || row.line > _total) {
                    _diagnostics.push({ code: 'pr-pack/invalid-source-anchor', severity: 'error', message: `Line ${row.line} out of bounds for ${row.path} (${_total} lines).` });
                }
            } catch {
                _diagnostics.push({ code: 'pr-pack/invalid-source-anchor', severity: 'error', message: `Source anchor ${row.path}:${row.line} not found at ${_manifest.headSha}.` });
            }
        }
    }

    // Validate views & optional hero story through story choreography validator
    const _storySteps = Array.isArray(_manifest.story?.steps) && _manifest.story.steps.length
        ? _manifest.story.steps
        : _storyViews.map((v) => ({ view: v.id, title: v.id, body: '' }));

    const _valStory = await validateStoryChoreography(
        {
            schema_version: 1,
            title: _manifest.title || 'PR Pack',
            preset: _manifest.preset || 'classic',
            baseSha: _manifest.baseSha,
            headSha: _manifest.headSha,
            views: _storyViews,
            steps: _storySteps
        },
        { baseDir: _baseDir, repoRoot }
    );
    if (!_valStory.ok) {
        _diagnostics.push(..._valStory.diagnostics);
    }

    return {
        ok: !_diagnostics.some((d) => d.severity === 'error'),
        diagnostics: _diagnostics,
        manifest: _manifest,
        resolved: _valStory.resolved
    };
}

/**
 * Build a PR Review Pack: dual-theme SVGs per non-storyOnly view, optional animated hero walkthrough SVG,
 * collapsed `<details>` Markdown summary (`pr-pack.md`) with `<!-- archify-pr-pack:start/end -->` markers,
 * and `pr-pack.receipt.json`.
 */
export async function buildPrPack(manifestPath, { outDir, repoRoot = null, platform = 'github' } = {}) {
    const _val = await validatePrPack(manifestPath, { repoRoot });
    if (!_val.ok) {
        return { ok: false, diagnostics: _val.diagnostics };
    }
    const _out = resolve(outDir);
    const _viewsDir = join(_out, 'views');
    await mkdir(_viewsDir, { recursive: true });

    const _manifest = _val.manifest;
    const _resolved = _val.resolved;
    const _assets = [];
    const _mdSections = [];

    _mdSections.push('<!-- archify-pr-pack:start -->');
    _mdSections.push(`## ${_manifest.title || 'PR Architecture Walkthrough'}`);
    if (_manifest.summary) {
        _mdSections.push('', _manifest.summary);
    }
    if (_manifest.stats) {
        _mdSections.push('', `> Scope: ${_manifest.stats.files ?? 0} files (+${_manifest.stats.added ?? 0} / -${_manifest.stats.deleted ?? 0}) · \`${(_manifest.baseSha || '').slice(0, 7)}..${(_manifest.headSha || '').slice(0, 7)}\``);
    }

    // Optional hero animated story SVG
    if (_manifest.story && Array.isArray(_manifest.story.steps) && _manifest.story.steps.length) {
        for (const theme of ['light', 'dark']) {
            const _svg = renderStorySvg(_resolved, { theme, still: false });
            const _file = `views/hero-story-${theme}.svg`;
            await writeFile(join(_out, _file), _svg, 'utf8');
            _assets.push({ id: `hero-story-${theme}`, path: _file, theme, sha256: sha256Hex(_svg), bytes: Buffer.byteLength(_svg) });
        }
        if (platform === 'github') {
            _mdSections.push(
                '',
                '<picture>',
                '  <source media="(prefers-color-scheme: dark)" srcset="{{asset:hero-story-dark}}">',
                '  <source media="(prefers-color-scheme: light)" srcset="{{asset:hero-story-light}}">',
                `  <img alt="${escapeHtml(_manifest.title || 'PR Walkthrough')}" src="{{asset:hero-story-light}}">`,
                '</picture>'
            );
        } else {
            _mdSections.push('', `![${_manifest.title || 'PR Walkthrough'}]({{asset:hero-story-light}})`);
        }
    }

    // Per-view static dual-theme SVGs
    for (const view of _manifest.views) {
        if (view.storyOnly) { continue; }
        const _singleResolved = {
            id: view.id,
            title: view.title || view.id,
            views: _resolved.views.filter((v) => v.id === view.id),
            steps: [{ view: view.id, title: view.title || view.id, body: view.caption || '', caption: view.caption || view.title || view.id, focus: [] }]
        };
        for (const theme of ['light', 'dark']) {
            const _svg = renderStorySvg(_singleResolved, { theme, still: true });
            const _file = `views/${view.id}-${theme}.svg`;
            await writeFile(join(_out, _file), _svg, 'utf8');
            _assets.push({ id: `${view.id}-${theme}`, path: _file, theme, sha256: sha256Hex(_svg), bytes: Buffer.byteLength(_svg) });
        }

        const _imgBlock = platform === 'github'
            ? [
                '<picture>',
                `  <source media="(prefers-color-scheme: dark)" srcset="{{asset:${view.id}-dark}}">`,
                `  <source media="(prefers-color-scheme: light)" srcset="{{asset:${view.id}-light}}">`,
                `  <img alt="${escapeHtml(view.title || view.id)}" src="{{asset:${view.id}-light}}">`,
                '</picture>'
            ].join('\n')
            : `![${view.title || view.id}]({{asset:${view.id}-light}})`;

        if (view.collapsed) {
            _mdSections.push('', '<details>', `<summary><strong>${escapeHtml(view.title || view.id)}</strong> (${escapeHtml(view.type || 'diagram')})</summary>`, '', _imgBlock, ...(view.caption ? ['', view.caption] : []), '</details>');
        } else {
            _mdSections.push('', `### ${view.title || view.id}`, '', _imgBlock, ...(view.caption ? ['', view.caption] : []));
        }
    }

    if (Array.isArray(_manifest.changes) && _manifest.changes.length) {
        _mdSections.push('', '| Change | Layer | Summary | Source |', '| --- | --- | --- | --- |');
        for (const row of _manifest.changes) {
            const _loc = row.path ? `\`${row.path}${row.line ? `:${row.line}` : ''}\`` : '—';
            _mdSections.push(`| ${row.kind || 'modified'} | ${row.view || '—'} | ${row.summary || ''} | ${_loc} |`);
        }
    }

    _mdSections.push('<!-- archify-pr-pack:end -->', '');
    const _markdown = _mdSections.join('\n');
    const _mdPath = join(_out, 'pr-pack.md');
    await writeFile(_mdPath, _markdown, 'utf8');

    const _receipt = {
        version: 1,
        kind: 'jam-archify-pr-pack',
        platform,
        createdAt: new Date().toISOString(),
        baseSha: _manifest.baseSha || null,
        headSha: _manifest.headSha || null,
        markdownPath: _mdPath,
        markdownSha256: sha256Hex(_markdown),
        assets: _assets
    };
    const _receiptPath = join(_out, 'pr-pack.receipt.json');
    await writeFile(_receiptPath, JSON.stringify(_receipt, null, 2), 'utf8');

    return { ok: true, outDir: _out, markdownPath: _mdPath, receiptPath: _receiptPath, receipt: _receipt };
}

function resolvePrMarkdownAssets(markdown, assets, { assetBaseUrl = null, assetMap = null } = {}) {
    const _byId = new Map((assets || []).map((asset) => [asset.id, asset]));
    const _unresolved = [];
    const _rendered = markdown.replace(/\{\{asset:([^}]+)\}\}/g, (match, id) => {
        if (assetMap && Object.hasOwn(assetMap, id)) {
            return String(assetMap[id]);
        }
        const _asset = _byId.get(id);
        if (assetBaseUrl && _asset) {
            const _base = String(assetBaseUrl).replace(/\/+$/, '');
            return `${_base}/${_asset.path.replace(/^\/+/, '')}`;
        }
        _unresolved.push(id);
        return match;
    });
    return { markdown: _rendered, unresolved: [...new Set(_unresolved)] };
}

/**
 * Preview (`--dry-run`) or attach a built PR pack to a GitHub PR via `gh`.
 */
export async function attachPrPack({ prRef, receiptPath, target = 'body', dryRun = true, assetBaseUrl = null, assetMap = null, allowPlaceholders = false } = {}) {
    const _receipt = JSON.parse(await readFile(resolve(receiptPath), 'utf8'));
    const _rawMarkdown = await readFile(_receipt.markdownPath, 'utf8');
    const _resolved = resolvePrMarkdownAssets(_rawMarkdown, _receipt.assets, { assetBaseUrl, assetMap });
    const _markdown = _resolved.markdown;
    if (dryRun) {
        return {
            ok: true,
            dryRun: true,
            prRef,
            target,
            headSha: _receipt.headSha,
            assetCount: _receipt.assets.length,
            unresolvedAssets: _resolved.unresolved,
            markerBlockPresent: _markdown.includes('<!-- archify-pr-pack:start -->') && _markdown.includes('<!-- archify-pr-pack:end -->'),
            markdownPreview: _markdown
        };
    }
    if (_resolved.unresolved.length && !allowPlaceholders) {
        throw new Error(`Refusing to attach PR pack with unresolved {{asset:...}} placeholders (${_resolved.unresolved.join(', ')}). Host the SVG assets and pass --asset-base-url <url> or --asset-map <json> (or --allow-placeholders).`);
    }
    // Live attach uses `gh pr comment` or `gh pr edit` while preserving surrounding description
    if (target === 'comment') {
        execFileSync('gh', ['pr', 'comment', String(prRef), '--body', _markdown], { encoding: 'utf8' });
    } else {
        const _existing = execFileSync('gh', ['pr', 'view', String(prRef), '--json', 'body', '-q', '.body'], { encoding: 'utf8' });
        const _markerRe = /<!-- archify-pr-pack:start -->[\s\S]*?<!-- archify-pr-pack:end -->/;
        const _nextBody = _markerRe.test(_existing) ? _existing.replace(_markerRe, _markdown.trim()) : `${_existing.trim()}\n\n${_markdown.trim()}\n`;
        execFileSync('gh', ['pr', 'edit', String(prRef), '--body', _nextBody], { encoding: 'utf8' });
    }
    return { ok: true, dryRun: false, prRef, target, headSha: _receipt.headSha, unresolvedAssets: _resolved.unresolved };
}

export async function runCliSubcommand(positional, flags) {
    const [sub, ...rest] = positional;
    if (sub === 'preflight') {
        const _res = await preflightPr({
            repoRoot: flags['repo-root'] ? String(flags['repo-root']) : process.cwd(),
            base: flags.base ? String(flags.base) : 'HEAD~1',
            head: flags.head ? String(flags.head) : 'HEAD',
            initDir: flags.init ? String(flags.init) : null,
            mode: flags.mode ? String(flags.mode) : null,
            target: flags.target ? String(flags.target) : null
        });
        return { code: 0, stdout: flags.json ? JSON.stringify(_res, null, 2) : `PR preflight: ${_res.stats.files} files (+${_res.stats.added}/-${_res.stats.deleted}), materiality=${_res.materiality}, policy=${_res.policy.mode}/${_res.policy.target}` };
    }
    if (sub === 'validate') {
        if (!rest[0]) { return { code: 2, stderr: 'Usage: jam-archify pr validate <pr-pack.json> [--repo-root <dir>] [--json]' }; }
        const _res = await validatePrPack(rest[0], { repoRoot: flags['repo-root'] ? String(flags['repo-root']) : null });
        return { code: _res.ok ? 0 : 1, stdout: flags.json ? JSON.stringify(_res, null, 2) : (_res.ok ? 'Valid PR pack manifest.' : _res.diagnostics.map((d) => `[${d.severity}] ${d.code}: ${d.message}`).join('\n')) };
    }
    if (sub === 'build') {
        if (!rest[0] || !flags['out-dir']) { return { code: 2, stderr: 'Usage: jam-archify pr build <pr-pack.json> --out-dir <dir> [--repo-root <dir>] [--platform github|gitlab|generic] [--json]' }; }
        const _res = await buildPrPack(rest[0], { outDir: String(flags['out-dir']), repoRoot: flags['repo-root'] ? String(flags['repo-root']) : null, platform: flags.platform ? String(flags.platform) : 'github' });
        return { code: _res.ok ? 0 : 1, stdout: flags.json ? JSON.stringify(_res, null, 2) : (_res.ok ? `Built PR pack in ${_res.outDir} (${_res.receipt.assets.length} SVG assets)` : JSON.stringify(_res.diagnostics)) };
    }
    if (sub === 'attach') {
        if (!rest[0] || !flags.manifest) { return { code: 2, stderr: 'Usage: jam-archify pr attach <pr-number-or-url> --manifest <pr-pack.receipt.json> [--target body|comment] [--asset-base-url <url>|--asset-map <json>] [--dry-run] [--json]' }; }
        const _assetMap = flags['asset-map'] ? JSON.parse(await readFile(resolve(String(flags['asset-map'])), 'utf8')) : null;
        const _res = await attachPrPack({
            prRef: rest[0],
            receiptPath: String(flags.manifest),
            target: flags.target ? String(flags.target) : 'body',
            dryRun: Boolean(flags['dry-run']),
            assetBaseUrl: flags['asset-base-url'] ? String(flags['asset-base-url']) : null,
            assetMap: _assetMap,
            allowPlaceholders: Boolean(flags['allow-placeholders'])
        });
        return { code: 0, stdout: flags.json ? JSON.stringify(_res, null, 2) : (_res.dryRun ? `Dry-run attach preview for PR ${rest[0]} (${_res.assetCount} assets)` : `Attached PR pack to ${rest[0]} (${_res.target})`) };
    }
    return { code: 2, stderr: 'Usage: jam-archify pr <preflight|validate|build|attach> ...' };
}
