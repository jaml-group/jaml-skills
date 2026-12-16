import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve, relative, isAbsolute, join, extname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { packageJamlArtifact } from './package-jaml-artifact.mjs';
import { runBrowserCheck } from './archify-browser-check.mjs';
import { ASSETS_DIR, resolveDefaultRuntime } from './resolve-runtime.mjs';

const SAFE_ID = /^[A-Za-z][A-Za-z0-9_-]*$/;
const EXPLAINER_STYLES = new Set(['clean', 'editorial', 'product', 'swiss']);
const NODE_KINDS = new Set(['frontend', 'backend', 'database', 'cloud', 'security', 'messagebus', 'external']);

function parseArgs(raw) {
    const _args = Object.create(null);
    const _re = /([A-Za-z_][A-Za-z0-9_-]*)=(?:"((?:\\.|[^"\\])*)"|([^\s]+))/g;
    let _m;
    while ((_m = _re.exec(raw)) !== null) {
        const _key = _m[1];
        let _val;
        if (_m[2] !== undefined) {
            try {
                _val = JSON.parse(`"${_m[2]}"`);
            } catch {
                _val = _m[2].replace(/\\(.)/g, '$1');
            }
        } else {
            _val = _m[3];
        }
        _args[_key] = _val;
    }
    return _args;
}

function splitPipeRow(line) {
    const _trimmed = line.trim();
    if (!_trimmed.startsWith('|')) {
        return null;
    }
    const _inner = _trimmed.replace(/^\|/, '').replace(/\|$/, '');
    const _cells = [];
    let _buf = '';
    for (let i = 0; i < _inner.length; i++) {
        if (_inner[i] === '\\' && _inner[i + 1] === '|') {
            _buf += '|';
            i += 1;
        } else if (_inner[i] === '|') {
            _cells.push(_buf.trim());
            _buf = '';
        } else {
            _buf += _inner[i];
        }
    }
    _cells.push(_buf.trim());
    return _cells;
}

function parseCellBadge(raw) {
    const _m = /^(.*?)\s*\{(good|caution|bad):([^}]+)\}\s*$/.exec(raw.trim());
    if (!_m) {
        return raw.trim();
    }
    return { text: _m[1].trim(), badgeTone: _m[2], badgeText: _m[3].trim() };
}

function detectRawHtmlOutsideCode(line) {
    const _stripped = line.replace(/`[^`]*`/g, '');
    if (/<template\b[^>]*shadowrootmode\s*=/i.test(_stripped)) {
        return 'shadowrootmode <template>';
    }
    const _tag = /<\/?(?:script|iframe|style|div|span|img|svg|template|table|form|input|button|a|p|h[1-6])\b[^>]*>/i.exec(_stripped);
    return _tag ? _tag[0] : null;
}

function buildCompactFlowDiagram(type, id, title, rows) {
    const _nodes = [];
    const _nodeMap = new Map();
    const _edges = [];
    const _lanes = [];

    for (const cells of rows) {
        if (!cells.length || !cells[0]) { continue; }
        const _first = cells[0];
        if (/^role\s+/i.test(_first)) { continue; }
        if (/^lane\s+/i.test(_first)) {
            const _lid = _first.replace(/^lane\s+/i, '').trim();
            _lanes.push({ id: _lid, label: cells[1] || _lid });
            continue;
        }
        if (_first.includes('>')) {
            const [_from, _to] = _first.split('>').map((s) => s.trim());
            const _label = cells[1] || '';
            const _variant = ['default', 'emphasis', 'security', 'dashed'].includes(cells[2]) ? cells[2] : 'default';
            _edges.push({ id: `e-${_edges.length + 1}`, from: _from, to: _to, label: _label, variant: _variant });
            continue;
        }
        const _nid = _first;
        const _label = cells[1] || _nid;
        const _kind = NODE_KINDS.has(cells[2]) ? cells[2] : 'backend';
        const _lane = cells[3] && !cells[3].startsWith('block:') && !cells[3].startsWith('source:') ? cells[3] : null;
        const _rec = { id: _nid, label: _label, kind: _kind, lane: _lane };
        _nodes.push(_rec);
        _nodeMap.set(_nid, _rec);
    }

    const _cardW = 210;
    const _cardH = 82;
    const _gapX = 86;
    const _gapY = 64;
    const _cols = Math.min(4, Math.max(1, _nodes.length));
    const _rowsCount = Math.ceil(_nodes.length / _cols);
    const _canvasW = Math.max(760, 60 + _cols * _cardW + (_cols - 1) * _gapX + 60);
    const _canvasH = Math.max(300, 96 + _rowsCount * _cardH + Math.max(0, _rowsCount - 1) * _gapY + 76);

    const _connections = _edges
        .filter((e) => _nodeMap.has(e.from) && _nodeMap.has(e.to))
        .map((e) => ({
            id: `${id}-${e.id}`,
            from: `#${id}-n-${e.from}`,
            to: `#${id}-n-${e.to}`,
            startAnchor: 'right',
            endAnchor: 'left',
            ...(e.label ? { labelTarget: `#${id}-lbl-${e.id}` } : {}),
            archify: { ...(e.label ? { label: e.label } : {}), variant: e.variant }
        }));

    const _nodeComponents = _nodes.map((node, idx) => {
        const _col = idx % _cols;
        const _row = Math.floor(idx / _cols);
        const _left = 56 + _col * (_cardW + _gapX);
        const _top = 84 + _row * (_cardH + _gapY);
        return {
            type: 'container',
            id: `${id}-n-${node.id}`,
            class: `${id}-node`,
            styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.s'],
            archify: { id: node.id, label: node.label, kind: node.kind },
            style: {
                position: 'absolute',
                left: `${_left}px`,
                top: `${_top}px`,
                width: `${_cardW}px`,
                height: `${_cardH}px`,
                padding: '12px 14px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '4px'
            },
            components: [
                { type: 'label', cap: node.kind.toUpperCase(), attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, color: 'var(--jam-color-fg-muted)', padding: '0' } },
                { type: 'label', cap: node.label, style: { fontSize: '14px', fontWeight: 700, padding: '0', lineHeight: 1.25 } }
            ]
        };
    });

    const _labelComponents = _edges
        .filter((e) => e.label && _nodeMap.has(e.from) && _nodeMap.has(e.to))
        .map((e) => ({
            type: 'label',
            id: `${id}-lbl-${e.id}`,
            cap: e.label,
            styles: ['color.default', 'background.default', 'border.subtle', 'border(radius:s)'],
            style: { fontSize: '11px', fontWeight: 700, padding: '2px 7px', whiteSpace: 'nowrap', zIndex: 3 }
        }));

    return {
        id,
        label: title || id,
        type,
        connections: _connections,
        canvas: {
            type: 'container',
            id: `${id}-canvas`,
            styles: [
                'color.default',
                'background.default',
                { path: ['interact', 'panNZoom'], args: { minScale: 0.35, maxScale: 2.5 } },
                {
                    path: ['layout', 'connections'],
                    args: {
                        connections: _connections,
                        lineOption: { path: 'orthogonal', cornerRadius: 10, stubLength: 18, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 7 },
                        routing: { avoidNodes: true, spreadPorts: true, nodes: `.${id}-node` }
                    }
                }
            ],
            style: { position: 'relative', width: `${_canvasW}px`, height: `${_canvasH}px`, overflow: 'hidden' },
            components: [
                { type: 'label', cap: title || id, style: { position: 'absolute', left: '40px', top: '22px', fontSize: '18px', fontWeight: 700, padding: '0', whiteSpace: 'nowrap' } },
                ..._nodeComponents,
                ..._labelComponents
            ]
        }
    };
}

function buildCompactSequenceDiagram(id, title, rows) {
    const _actors = [];
    const _actorMap = new Map();
    const _messages = [];

    for (const cells of rows) {
        if (!cells.length || !cells[0]) { continue; }
        const _first = cells[0];
        if (/^actor\s+/i.test(_first)) {
            const _aid = _first.replace(/^actor\s+/i, '').trim();
            const _rec = { id: _aid, label: cells[1] || _aid, kind: NODE_KINDS.has(cells[2]) ? cells[2] : 'backend' };
            _actors.push(_rec);
            _actorMap.set(_aid, _rec);
            _actorMap.set(_rec.label, _rec);
            continue;
        }
        if (/^phase\b/i.test(_first) || /^role\s+/i.test(_first)) { continue; }
        const _from = _actorMap.get(_first)?.id;
        const _to = _actorMap.get(cells[1])?.id;
        if (_from && _to) {
            const _variant = ['default', 'emphasis', 'security', 'dashed', 'return'].includes(cells[3]) ? cells[3] : 'default';
            _messages.push({ id: `m-${_messages.length + 1}`, from: _from, to: _to, label: cells[2] || '', variant: _variant });
        }
    }

    const _colW = 260;
    const _actorW = 190;
    const _actorH = 66;
    const _msgStep = 56;
    const _canvasW = Math.max(760, 80 + _actors.length * _colW);
    const _canvasH = Math.max(320, 160 + _messages.length * _msgStep + 70);

    const _actorIdx = new Map(_actors.map((a, i) => [a.id, i]));
    const _connections = [];
    const _anchors = [];
    const _labels = [];

    _messages.forEach((msg, idx) => {
        const _y = 166 + idx * _msgStep;
        const _fi = _actorIdx.get(msg.from);
        const _ti = _actorIdx.get(msg.to);
        const _fx = 60 + _fi * _colW + _actorW / 2;
        const _tx = 60 + _ti * _colW + _actorW / 2;
        const _fromEl = `${id}-pt-${idx}-a`;
        const _toEl = `${id}-pt-${idx}-b`;
        _anchors.push(
            { type: 'container', id: _fromEl, style: { position: 'absolute', left: `${_fx - 3}px`, top: `${_y - 3}px`, width: '6px', height: '6px', borderRadius: '999px', background: 'currentColor' } },
            { type: 'container', id: _toEl, style: { position: 'absolute', left: `${_tx - 3}px`, top: `${_y - 3}px`, width: '6px', height: '6px', borderRadius: '999px', background: 'currentColor' } }
        );
        if (msg.label) {
            _labels.push({
                type: 'label',
                id: `${id}-mlbl-${idx}`,
                cap: msg.label,
                style: { fontSize: '11.5px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', border: '1px solid var(--jam-color-outline-subtle)', background: 'var(--jam-color-surface-default)', whiteSpace: 'nowrap' }
            });
        }
        _connections.push({
            id: `${id}-${msg.id}`,
            from: `#${_fromEl}`,
            to: `#${_toEl}`,
            startAnchor: _tx >= _fx ? 'right' : 'left',
            endAnchor: _tx >= _fx ? 'left' : 'right',
            dashed: msg.variant === 'return' || msg.variant === 'dashed',
            ...(msg.label ? { labelTarget: `#${id}-mlbl-${idx}` } : {}),
            archify: { from: msg.from, to: msg.to, ...(msg.label ? { label: msg.label } : {}), variant: msg.variant }
        });
    });

    const _actorComponents = _actors.flatMap((actor, idx) => {
        const _left = 60 + idx * _colW;
        const _cx = _left + _actorW / 2;
        return [
            {
                type: 'container',
                style: { position: 'absolute', left: `${_cx - 1}px`, top: '136px', width: '2px', height: `${_canvasH - 180}px`, background: 'color-mix(in srgb, var(--jam-color-fg-default) 18%, transparent)', pointerEvents: 'none' }
            },
            {
                type: 'container',
                id: `${id}-actor-${actor.id}`,
                styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.s'],
                archify: { id: actor.id, label: actor.label, kind: actor.kind },
                style: {
                    position: 'absolute',
                    left: `${_left}px`,
                    top: '70px',
                    width: `${_actorW}px`,
                    height: `${_actorH}px`,
                    padding: '10px 14px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: '2px'
                },
                components: [
                    { type: 'label', cap: actor.kind.toUpperCase(), style: { fontSize: '10px', fontWeight: 700, color: 'var(--jam-color-fg-muted)', padding: '0' } },
                    { type: 'label', cap: actor.label, style: { fontSize: '14px', fontWeight: 700, padding: '0' } }
                ]
            }
        ];
    });

    return {
        id,
        label: title || id,
        type: 'sequence',
        connections: _connections,
        canvas: {
            type: 'container',
            id: `${id}-canvas`,
            styles: [
                'color.default',
                'background.default',
                { path: ['interact', 'panNZoom'], args: { minScale: 0.35, maxScale: 2.5 } },
                {
                    path: ['layout', 'connections'],
                    args: {
                        connections: _connections,
                        lineOption: { path: 'straight', color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 7 }
                    }
                }
            ],
            style: { position: 'relative', width: `${_canvasW}px`, height: `${_canvasH}px`, overflow: 'hidden' },
            components: [
                { type: 'label', cap: title || id, style: { position: 'absolute', left: '40px', top: '22px', fontSize: '18px', fontWeight: 700, padding: '0', whiteSpace: 'nowrap' } },
                ..._actorComponents,
                ..._anchors,
                ..._labels
            ]
        }
    };
}

function buildCompactDiagram(type, id, title, rows) {
    if (type === 'sequence') {
        return buildCompactSequenceDiagram(id, title, rows);
    }
    if (type === 'tree') {
        const _flowRows = [];
        for (const cells of rows) {
            if (!cells[0]) { continue; }
            _flowRows.push([cells[0], cells[1] || cells[0], cells[2] === '-' ? 'frontend' : 'backend']);
            if (cells[2] && cells[2] !== '-') {
                _flowRows.push([`${cells[2]} > ${cells[0]}`, '', 'default']);
            }
        }
        return buildCompactFlowDiagram('architecture', id, title, _flowRows);
    }
    if (type === 'timeline') {
        const _flowRows = [];
        let _prev = null;
        for (const cells of rows) {
            if (!cells[0] || /^lane\s+/i.test(cells[0])) { continue; }
            const _lbl = `${cells[1] ? `${cells[1].slice(11, 16) || cells[1]} · ` : ''}${cells[2] || cells[0]}`;
            _flowRows.push([cells[0], _lbl, 'backend']);
            if (_prev) { _flowRows.push([`${_prev} > ${cells[0]}`, '', 'default']); }
            _prev = cells[0];
        }
        return buildCompactFlowDiagram('workflow', id, title, _flowRows);
    }
    if (type === 'erd') {
        const _flowRows = [];
        for (const cells of rows) {
            if (!cells[0]) { continue; }
            if (/^entity\s+/i.test(cells[0])) {
                _flowRows.push([cells[0].replace(/^entity\s+/i, '').trim(), cells[1] || cells[0], 'database']);
            } else if (cells[0].includes('>')) {
                _flowRows.push([cells[0], cells[2] || cells[1] || '', 'default']);
            }
        }
        return buildCompactFlowDiagram('architecture', id, title, _flowRows);
    }
    return buildCompactFlowDiagram(type === 'workflow' ? 'workflow' : 'architecture', id, title, rows);
}

function parseMermaidChartFence(code, title) {
    const _lines = code.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const _head = _lines[0] || '';
    if (/^pie\b/i.test(_head)) {
        const _labels = [];
        const _values = [];
        for (const line of _lines.slice(1)) {
            const _m = /^"([^"]+)"\s*:\s*([0-9.]+)$/.exec(line);
            if (_m) { _labels.push(_m[1]); _values.push(Number(_m[2])); }
        }
        return { kind: 'chart', chartType: 'pie', title: title || '', labels: _labels, values: _values };
    }
    if (/^xychart-beta\b/i.test(_head)) {
        let _labels = [];
        let _unit = '';
        let _yMax = null;
        const _series = [];
        for (const line of _lines.slice(1)) {
            const _x = /^x-axis\s*\[(.+)\]$/.exec(line);
            if (_x) {
                _labels = _x[1].split(',').map((s) => s.trim().replace(/^"|"$/g, ''));
                continue;
            }
            const _y = /^y-axis\s*(?:"([^"]+)")?\s*[0-9.]+\s*-->\s*([0-9.]+)/.exec(line);
            if (_y) {
                _unit = _y[1] || '';
                _yMax = Number(_y[2]);
                continue;
            }
            const _s = /^(bar|line)\s*(?:"([^"]+)")?\s*\[(.+)\]$/.exec(line);
            if (_s) {
                _series.push({
                    type: _s[1],
                    name: _s[2] || _s[1],
                    values: _s[3].split(',').map((n) => Number(n.trim()))
                });
            }
        }
        return {
            kind: 'chart',
            chartType: _series[0]?.type === 'line' ? 'line' : 'bar',
            title: title || '',
            unit: _unit,
            yMax: _yMax,
            labels: _labels,
            series: _series
        };
    }
    return null;
}

function parseCsvStrict(text, fileLabel) {
    if (/[\u2028\u2029]/.test(text)) {
        throw new Error(`${fileLabel}: Unicode line/paragraph separator (U+2028/U+2029) is forbidden.`);
    }
    const _rows = [];
    let _row = [];
    let _field = '';
    let _inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const _ch = text[i];
        if (_inQuotes) {
            if (_ch === '"') {
                if (text[i + 1] === '"') { _field += '"'; i += 1; }
                else { _inQuotes = false; }
            } else {
                _field += _ch;
            }
        } else if (_ch === '"') {
            if (_field.length > 0) { throw new Error(`${fileLabel}: unexpected quote inside unquoted field.`); }
            _inQuotes = true;
        } else if (_ch === ',') {
            _row.push(_field.trim());
            _field = '';
        } else if (_ch === '\r' || _ch === '\n') {
            if (_ch === '\r' && text[i + 1] === '\n') { i += 1; }
            _row.push(_field.trim());
            if (_row.some((c) => c !== '')) { _rows.push(_row); }
            _row = [];
            _field = '';
        } else {
            _field += _ch;
        }
    }
    if (_inQuotes) { throw new Error(`${fileLabel}: unclosed double quote in CSV.`); }
    if (_field.length > 0 || _row.length > 0) {
        _row.push(_field.trim());
        if (_row.some((c) => c !== '')) { _rows.push(_row); }
    }
    if (_rows.length < 2) { throw new Error(`${fileLabel}: CSV requires a header row and at least one data row.`); }
    const _headers = _rows[0];
    return _rows.slice(1).map((cols, idx) => {
        if (cols.length !== _headers.length) {
            throw new Error(`${fileLabel} row ${idx + 2}: expected ${_headers.length} columns, got ${cols.length}.`);
        }
        return Object.fromEntries(_headers.map((h, ci) => [h, cols[ci]]));
    });
}

function readGitPinnedLines(repoRoot, revision, path, linesSpec) {
    const _rev = revision || execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' }).trim();
    const _raw = execFileSync('git', ['show', `${_rev}:${path}`], { cwd: repoRoot, encoding: 'utf8', maxBuffer: 2 * 1024 * 1024 });
    const _all = _raw.split(/\r?\n/);
    if (!linesSpec) { return { revision: _rev, code: _all.slice(0, 40).join('\n') }; }
    const _m = /^(\d+):(\d+)$/.exec(linesSpec);
    if (!_m) { throw new Error(`Invalid lines range: ${linesSpec}`); }
    const _start = Number(_m[1]);
    const _end = Number(_m[2]);
    if (_start < 1 || _end < _start || _end > _all.length) {
        throw new Error(`Line range ${_start}:${_end} out of bounds for ${path} (${_all.length} lines at ${_rev}).`);
    }
    return { revision: _rev, code: _all.slice(_start - 1, _end).join('\n') };
}

/**
 * Parse and validate an `.archify.md` Explainer draft into a structured model + diagnostics.
 */
export async function parseExplainerMarkdown(markdown, { baseDir = process.cwd(), repoRoot = null, writing = 'warn' } = {}) {
    const _lines = String(markdown || '').split(/\r?\n/);
    const _diagnostics = [];
    const _usedIds = new Map();
    const _sources = [];
    const _sourceMap = new Map();
    const _panels = [];
    const _meta = { locale: 'en', style: 'clean' };
    let _answer = {};
    let _docId = 'explainer';
    let _title = '';
    let _conclusion = '';
    const _reasons = [];

    const _registerId = (id, lineNo, component) => {
        if (!id) { return; }
        if (!SAFE_ID.test(id)) {
            _diagnostics.push({ line: lineNo, component, code: 'explainer/invalid-id', severity: 'error', message: `Invalid ID "${id}".`, repair: 'Use letters, digits, "-" or "_" starting with a letter.' });
            return;
        }
        if (_usedIds.has(id)) {
            _diagnostics.push({ line: lineNo, component, code: 'explainer/duplicate-id', severity: 'error', message: `Duplicate ID "${id}" (first declared at line ${_usedIds.get(id)}).`, repair: `Rename "${id}" so every panel, diagram, block, and step has a unique ID.` });
            return;
        }
        _usedIds.set(id, lineNo);
    };

    let _currentPanel = null;
    let _seenFirstPanel = false;
    let _diagramCount = 0;

    for (let i = 0; i < _lines.length; i++) {
        const _lineNo = i + 1;
        const _raw = _lines[i];
        const _trimmed = _raw.trim();
        if (!_trimmed) { continue; }

        // Fenced code / mermaid / diff blocks
        if (_trimmed.startsWith('```')) {
            const _fenceHead = _trimmed.slice(3).trim();
            const _lang = _fenceHead.split(/\s+/)[0] || '';
            const _fenceArgs = parseArgs(_fenceHead.slice(_lang.length));
            const _buf = [];
            i += 1;
            while (i < _lines.length && !_lines[i].trim().startsWith('```')) {
                _buf.push(_lines[i]);
                i += 1;
            }
            const _code = _buf.join('\n');
            if (!_currentPanel) {
                _diagnostics.push({ line: _lineNo, component: 'fence', code: 'explainer/fence-outside-panel', severity: 'error', message: 'Code/chart fences belong inside a ## panel.', repair: 'Add a ## Panel heading before the fence.' });
                continue;
            }
            if (_lang === 'mermaid') {
                const _chart = parseMermaidChartFence(_code, _fenceArgs.title);
                if (_chart) {
                    _currentPanel.blocks.push(_chart);
                } else {
                    _diagnostics.push({ line: _lineNo, component: 'mermaid', code: 'explainer/unsupported-chart', severity: 'error', message: 'Mermaid fences in explainers support chart types (pie, xychart-beta).', repair: 'Use compact @sequence/@workflow/@architecture/@tree/@timeline/@erd for native diagrams.' });
                }
            } else {
                _currentPanel.blocks.push({ kind: _lang === 'diff' ? 'diff' : 'code', language: _lang, title: _fenceArgs.title || '', code: _code });
            }
            continue;
        }

        // Raw HTML check outside fences
        const _badHtml = detectRawHtmlOutsideCode(_raw);
        if (_badHtml) {
            _diagnostics.push({ line: _lineNo, component: 'prose', code: 'explainer/raw-html', severity: 'error', message: `Raw HTML "${_badHtml}" is forbidden in explainer drafts.`, repair: 'Wrap tags/placeholders in backticks or use native directives.' });
            continue;
        }

        // H1 document title
        if (_trimmed.startsWith('# ') && !_title) {
            const _m = /^#\s+(.+?)(?:\s+\{#([A-Za-z0-9_-]+)\})?$/.exec(_trimmed);
            _title = _m ? _m[1].trim() : _trimmed.slice(2).trim();
            if (_m?.[2]) {
                _docId = _m[2];
                _registerId(_docId, _lineNo, 'document');
            }
            continue;
        }

        // H2 panel heading
        if (_trimmed.startsWith('## ')) {
            _seenFirstPanel = true;
            const _m = /^##\s+(.+?)(?:\s+\{([^}]+)\})?$/.exec(_trimmed);
            const _pTitle = _m ? _m[1].trim() : _trimmed.slice(3).trim();
            let _pId = `panel-${_panels.length + 1}`;
            let _span = 12;
            if (_m?.[2]) {
                const _idM = /#([A-Za-z0-9_-]+)/.exec(_m[2]);
                if (_idM) { _pId = _idM[1]; }
                const _spanM = /span=(\d+)/.exec(_m[2]);
                if (_spanM) { _span = Number(_spanM[1]); }
            }
            _registerId(_pId, _lineNo, 'panel');
            _currentPanel = { id: _pId, title: _pTitle, span: _span, line: _lineNo, blocks: [] };
            _panels.push(_currentPanel);
            continue;
        }

        // Directives starting with @
        if (_trimmed.startsWith('@')) {
            const _sp = _trimmed.indexOf(' ');
            const _dir = (_sp === -1 ? _trimmed.slice(1) : _trimmed.slice(1, _sp)).toLowerCase();
            const _rest = _sp === -1 ? '' : _trimmed.slice(_sp + 1).trim();
            const _args = parseArgs(_rest);

            if (_dir === 'answer') {
                _answer = { scope: _args.scope || '', span: _args.span ? Number(_args.span) : undefined };
                if (writing !== 'off' && _answer.scope && _answer.scope.length > 50) {
                    _diagnostics.push({ line: _lineNo, component: '@answer', code: 'writing/scope-too-long', severity: writing === 'strict' ? 'error' : 'warning', message: `Scope exceeds 50 chars (${_answer.scope.length}).`, repair: 'Shorten scope to a compact condition pill.' });
                }
                continue;
            }
            if (_dir === 'meta') {
                if (_args.locale) { _meta.locale = _args.locale; }
                if (_args.style) {
                    if (!EXPLAINER_STYLES.has(_args.style)) {
                        _diagnostics.push({ line: _lineNo, component: '@meta', code: 'explainer/invalid-style', severity: 'error', message: `Unknown style "${_args.style}".`, repair: 'Use clean, editorial, product, or swiss.' });
                    } else {
                        _meta.style = _args.style;
                    }
                }
                if (_args.repo_url) { _meta.repoUrl = _args.repo_url; }
                if (_args.repo_revision) { _meta.repoRevision = _args.repo_revision; }
                continue;
            }
            if (_dir === 'source') {
                const _sid = _rest.split(/\s+/)[0];
                _registerId(_sid, _lineNo, '@source');
                const _src = { id: _sid, title: _args.title || _sid, url: _args.url || null, path: _args.path || null, lines: _args.lines || null };
                _sources.push(_src);
                _sourceMap.set(_sid, _src);
                continue;
            }

            if (!_currentPanel) {
                _diagnostics.push({ line: _lineNo, component: `@${_dir}`, code: 'explainer/directive-outside-panel', severity: 'error', message: `Directive @${_dir} must appear inside a ## panel.`, repair: 'Add a ## Panel heading before this directive.' });
                continue;
            }

            // Collect following pipe rows
            const _pipeRows = [];
            while (i + 1 < _lines.length && _lines[i + 1].trim().startsWith('|')) {
                i += 1;
                const _cells = splitPipeRow(_lines[i]);
                if (_cells) { _pipeRows.push(_cells); }
            }

            if (['architecture', 'workflow', 'sequence', 'tree', 'timeline', 'erd'].includes(_dir)) {
                _diagramCount += 1;
                if (_diagramCount > 4) {
                    _diagnostics.push({ line: _lineNo, component: `@${_dir}`, code: 'explainer/too-many-diagrams', severity: 'error', message: 'An explainer holds at most 4 native diagrams.', repair: 'Consolidate or split into a separate explainer.' });
                }
                const _did = _args.id || `${_dir}-${_diagramCount}`;
                _registerId(_did, _lineNo, `@${_dir}`);
                const _diag = buildCompactDiagram(_dir, _did, _args.title || _did, _pipeRows);
                _currentPanel.blocks.push({ kind: 'diagram', id: _did, diagram: _diag });
                continue;
            }

            if (_dir === 'steps') {
                if (_args.id) { _registerId(_args.id, _lineNo, '@steps'); }
                const _steps = _pipeRows.map((cells, idx) => {
                    const _stepId = cells[0] || `step-${idx + 1}`;
                    _registerId(_stepId, _lineNo + idx + 1, 'step');
                    return { id: _stepId, title: cells[1] || _stepId, detail: cells[2] || '', diagramId: cells[3] || '', node: cells[4] || '' };
                });
                _currentPanel.blocks.push({ kind: 'steps', id: _args.id || '', steps: _steps });
                continue;
            }

            if (_dir === 'callout') {
                if (_args.id) { _registerId(_args.id, _lineNo, '@callout'); }
                _currentPanel.blocks.push({ kind: 'callout', id: _args.id || '', level: _args.level || 'note', title: _args.title || '', paragraphs: _pipeRows.map((c) => c[0]).filter(Boolean) });
                continue;
            }

            if (_dir === 'facts') {
                if (_args.id) { _registerId(_args.id, _lineNo, '@facts'); }
                _currentPanel.blocks.push({ kind: 'facts', id: _args.id || '', rows: _pipeRows.map((c) => [c[0] || '', c[1] || '']) });
                continue;
            }

            if (_dir === 'metric') {
                if (_args.id) { _registerId(_args.id, _lineNo, '@metric'); }
                if (!_args.value && !_args.limit) {
                    _diagnostics.push({ line: _lineNo, component: '@metric', code: 'explainer/metric-empty', severity: 'error', message: '@metric requires value or limit.', repair: 'Provide value=... or limit=...' });
                } else {
                    _currentPanel.blocks.push({ kind: 'metric', id: _args.id || '', label: _args.label || 'Metric', value: _args.value, limit: _args.limit, unit: _args.unit || '', note: _args.note || '' });
                }
                continue;
            }

            if (_dir === 'prose') {
                if (_args.id) { _registerId(_args.id, _lineNo, '@prose'); }
                _currentPanel.blocks.push({ kind: 'prose', id: _args.id || '', text: _args.text || _pipeRows.map((c) => c[0]).join('\n\n') });
                continue;
            }

            if (_dir === 'list') {
                if (_args.id) { _registerId(_args.id, _lineNo, '@list'); }
                _currentPanel.blocks.push({ kind: 'list', id: _args.id || '', ordered: _args.ordered === 'true', items: _pipeRows.map((c) => c[0]).filter(Boolean) });
                continue;
            }

            if (_dir === 'code') {
                const _src = _sourceMap.get(_args.source);
                if (!_src || !_src.path) {
                    _diagnostics.push({ line: _lineNo, component: '@code', code: 'explainer/missing-code-source', severity: 'error', message: `@code references unknown or pathless source "${_args.source || ''}".`, repair: 'Declare @source <id> path=... lines=start:end first.' });
                    continue;
                }
                if (!repoRoot) {
                    _diagnostics.push({ line: _lineNo, component: '@code', code: 'explainer/repo-root-required', severity: 'error', message: '@code requires --repo-root to read committed Git bytes.', repair: 'Pass --repo-root <path>.' });
                    continue;
                }
                try {
                    const _excerpt = readGitPinnedLines(repoRoot, _meta.repoRevision, _src.path, _src.lines);
                    _currentPanel.blocks.push({ kind: 'code', id: _args.id || '', language: _args.language || '', title: `${_src.path}${_src.lines ? `:${_src.lines}` : ''} @ ${_excerpt.revision.slice(0, 7)}`, code: _excerpt.code });
                } catch (error) {
                    _diagnostics.push({ line: _lineNo, component: '@code', code: 'explainer/code-read-failed', severity: 'error', message: error.message, repair: 'Verify path and line range exist in committed Git history.' });
                }
                continue;
            }

            if (_dir === 'chart') {
                if (!_args.data || !_args.x || !_args.y) {
                    _diagnostics.push({ line: _lineNo, component: '@chart', code: 'explainer/chart-args', severity: 'error', message: '@chart requires data=, x=, and y= arguments.', repair: 'Example: @chart type=bar data=latency.csv x=day y=p50,p99 unit=ms title="..."' });
                    continue;
                }
                try {
                    const _base = resolve(baseDir);
                    const _dataPath = resolve(_base, _args.data);
                    const _relData = relative(_base, _dataPath);
                    if (_relData === '..' || _relData.startsWith('../') || isAbsolute(_relData)) {
                        throw new Error(`@chart data path leaves base directory: ${_args.data}`);
                    }
                    const _rawData = await readFile(_dataPath, 'utf8');
                    const _records = extname(_dataPath).toLowerCase() === '.json' ? JSON.parse(_rawData) : parseCsvStrict(_rawData, _args.data);
                    const _yCols = _args.y.split(',').map((c) => c.trim()).filter(Boolean);
                    const _labels = _records.map((r) => String(r[_args.x] ?? '').trim());
                    const _series = _yCols.map((col) => ({
                        name: col,
                        values: _records.map((r, rIdx) => {
                            const _v = r[col];
                            if (_v === '' || _v === null || _v === undefined || !Number.isFinite(Number(_v))) {
                                throw new Error(`Empty or non-numeric cell in column "${col}" at row ${rIdx + 1}.`);
                            }
                            return Number(_v);
                        })
                    }));
                    _currentPanel.blocks.push({
                        kind: 'chart',
                        id: _args.id || '',
                        chartType: _args.type || 'bar',
                        title: _args.title || '',
                        unit: _args.unit || '',
                        labels: _labels,
                        series: _series,
                        values: _series[0]?.values || []
                    });
                } catch (error) {
                    _diagnostics.push({ line: _lineNo, component: '@chart', code: 'explainer/chart-data-error', severity: 'error', message: error.message, repair: 'Supply valid numeric CSV/JSON rows without empty numeric cells.' });
                }
                continue;
            }

            continue;
        }

        // Reject nested lists
        if (/^\s{2,}[-*]\s+/.test(_raw)) {
            _diagnostics.push({ line: _lineNo, component: 'list', code: 'explainer/nested-list', severity: 'error', message: 'Nested lists are not supported in explainer drafts.', repair: 'Flatten items into a single-level list or split into a table/panel.' });
            continue;
        }

        // Markdown table inside panel
        if (_currentPanel && _trimmed.startsWith('|') && i + 1 < _lines.length && /^\|\s*[-:]+/.test(_lines[i + 1].trim())) {
            const _headers = splitPipeRow(_raw);
            i += 1; // skip separator
            const _rows = [];
            while (i + 1 < _lines.length && _lines[i + 1].trim().startsWith('|')) {
                i += 1;
                const _cells = splitPipeRow(_lines[i]);
                if (_cells) { _rows.push(_cells.map(parseCellBadge)); }
            }
            _currentPanel.blocks.push({ kind: 'table', headers: _headers, rows: _rows });
            continue;
        }

        // Task checklist item (- [ ] / - [x])
        if (_currentPanel && /^-\s+\[([ xX])\]\s+/.test(_trimmed)) {
            const _items = [];
            const _parseCheck = (l) => {
                const _m = /^-\s+\[([ xX])\]\s+(.+)$/.exec(l.trim());
                return _m ? { checked: _m[1].toLowerCase() === 'x', text: _m[2].trim() } : null;
            };
            _items.push(_parseCheck(_trimmed));
            while (i + 1 < _lines.length && /^-\s+\[([ xX])\]\s+/.test(_lines[i + 1].trim())) {
                i += 1;
                _items.push(_parseCheck(_lines[i]));
            }
            _currentPanel.blocks.push({ kind: 'checklist', items: _items });
            continue;
        }

        // Flat bullet list (reasons before first panel, or list block inside panel)
        if (/^-\s+/.test(_trimmed)) {
            if (!_seenFirstPanel) {
                if (_reasons.length < 4) {
                    _reasons.push(_trimmed.slice(2).trim());
                } else {
                    _diagnostics.push({ line: _lineNo, component: 'reasons', code: 'explainer/too-many-reasons', severity: 'warning', message: 'At most 4 conclusion reasons are recommended.', repair: 'Keep the top 4 reasons and move details into panels.' });
                }
            } else {
                const _items = [_trimmed.slice(2).trim()];
                while (i + 1 < _lines.length && !/^\s{2,}[-*]\s+/.test(_lines[i + 1]) && /^-\s+/.test(_lines[i + 1].trim()) && !/^-\s+\[[ xX]\]/.test(_lines[i + 1].trim())) {
                    i += 1;
                    _items.push(_lines[i].trim().slice(2).trim());
                }
                _currentPanel.blocks.push({ kind: 'list', ordered: false, items: _items });
            }
            continue;
        }

        // Plain prose paragraph
        if (!_seenFirstPanel) {
            if (!_conclusion) {
                _conclusion = _trimmed;
                if (writing !== 'off' && /^\*\*.*\*\*$/.test(_conclusion)) {
                    _diagnostics.push({ line: _lineNo, component: 'conclusion', code: 'writing/mostly-bold-conclusion', severity: writing === 'strict' ? 'error' : 'warning', message: 'Avoid wrapping the entire conclusion in bold.', repair: 'Bold only the decisive phrase.' });
                }
            } else {
                _conclusion += `\n${_trimmed}`;
            }
        } else {
            _currentPanel.blocks.push({ kind: 'prose', text: _trimmed });
        }
    }

    if (!_title) {
        _diagnostics.push({ line: 1, component: 'document', code: 'explainer/missing-title', severity: 'error', message: 'Missing top-level # Title.', repair: 'Start the draft with "# Your Question {#doc-id}".' });
    }
    if (!_conclusion) {
        _diagnostics.push({ line: 2, component: 'conclusion', code: 'explainer/missing-conclusion', severity: 'error', message: 'Missing direct conclusion paragraph after title.', repair: 'Add a 1-2 sentence conclusion directly below the # heading.' });
    }

    const _errors = _diagnostics.filter((d) => d.severity === 'error');
    return {
        ok: _errors.length === 0,
        diagnostics: _diagnostics,
        model: {
            id: _docId,
            title: _title,
            conclusion: _conclusion,
            reasons: _reasons,
            answer: _answer,
            meta: _meta,
            sources: _sources,
            panels: _panels
        }
    };
}

/**
 * Replace one `## ... {#panelId}` panel inside an `.archify.md` draft while preserving all untouched sections.
 */
export function patchExplainerPanel(markdown, panelId, replacementMarkdown) {
    const _lines = String(markdown || '').split(/\r?\n/);
    const _headerRe = new RegExp(`^##\\s+.*\\{#${panelId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\s|\\})`);
    let _start = -1;
    let _end = _lines.length;
    for (let i = 0; i < _lines.length; i++) {
        if (_start === -1 && _headerRe.test(_lines[i].trim())) {
            _start = i;
        } else if (_start !== -1 && _lines[i].trim().startsWith('## ')) {
            _end = i;
            break;
        }
    }
    if (_start === -1) {
        throw new Error(`Panel "#${panelId}" not found in explainer draft.`);
    }
    const _repLines = String(replacementMarkdown || '').trim().split(/\r?\n/);
    if (!_headerRe.test(_repLines[0]?.trim() || '')) {
        throw new Error(`Replacement must start with a "## ... {#${panelId}}" heading.`);
    }
    return [..._lines.slice(0, _start), ..._repLines, '', ..._lines.slice(_end)].join('\n');
}

/**
 * Validate, compile, and atomically package an `.archify.md` draft into a standalone native Jam-UI Explainer HTML.
 */
export async function finalizeExplainer({
    input,
    output,
    runtime = resolveDefaultRuntime(),
    repoRoot = null,
    writing = 'warn',
    browserCheck = false,
    screenshots = null
}) {
    const _inputPath = resolve(input);
    const _outputPath = resolve(output);
    const _md = await readFile(_inputPath, 'utf8');
    const _parsed = await parseExplainerMarkdown(_md, { baseDir: dirname(_inputPath), repoRoot, writing });
    if (!_parsed.ok) {
        return { ok: false, stage: 'validate', diagnostics: _parsed.diagnostics };
    }

    const _tmpDir = await mkdtemp(join(tmpdir(), 'jam-archify-explainer-'));
    const _entryPath = join(_tmpDir, 'entry.mjs');
    const _explainerAsset = join(ASSETS_DIR, 'explainer.jaml.mjs');
    const _entrySource = [
        `import { createExplainerPage } from ${JSON.stringify(_explainerAsset)};`,
        `const model = ${JSON.stringify(_parsed.model)};`,
        `export default createExplainerPage(model);`,
        ``
    ].join('\n');

    await mkdir(dirname(_outputPath), { recursive: true });
    await writeFile(_entryPath, _entrySource, 'utf8');

    let _browserReport = null;
    try {
        const _verify = browserCheck
            ? async ({ output: stagedHtml }) => {
                _browserReport = await runBrowserCheck({
                    htmlPath: stagedHtml,
                    viewports: [[1440, 900]],
                    themes: ['light', 'dark'],
                    evaluate: `(() => {
                        const root = document.querySelector('[data-archify-explainer]');
                        if (!root) { throw new Error('Explainer root did not mount.'); }
                        const state = root.getExplainerState();
                        for (const s of ['clean', 'editorial', 'product', 'swiss']) { root.setExplainerStyle(s); }
                        root.setExplainerStyle(${JSON.stringify(_parsed.model.meta?.style || 'clean')});
                        return { state, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth };
                    })()`,
                    screenshotDir: screenshots ? resolve(screenshots) : undefined
                });
                if (!_browserReport.passed || _browserReport.runs.some((r) => r.result?.overflow)) {
                    throw new Error(`Explainer browser check failed: ${JSON.stringify(_browserReport)}`);
                }
                return { status: 'passed', scope: 'headless-chrome-cdp', checks: [{ id: 'chrome-explainer-4-styles', status: 'passed' }] };
            }
            : undefined;

        const _receipt = await packageJamlArtifact({
            source: _entryPath,
            runtime: resolve(runtime),
            output: _outputPath,
            title: _parsed.model.title,
            root: _tmpDir,
            locale: _parsed.model.meta?.locale === 'zh-CN' ? 'zh-CN' : 'en',
            verify: _verify
        });
        return { ok: true, output: _outputPath, receipt: _receipt, diagnostics: _parsed.diagnostics, model: _parsed.model, browserCheck: _browserReport };
    } finally {
        await rm(_tmpDir, { recursive: true, force: true });
    }
}

export async function runCliSubcommand(positional, flags, ctx) {
    const [sub, ...rest] = positional;
    if (sub === 'validate') {
        if (!rest[0]) { return { code: 2, stderr: 'Usage: jam-archify explainer validate <draft.archify.md> [--repo-root <dir>] [--writing warn|strict|off] [--json]' }; }
        const _md = await readFile(resolve(rest[0]), 'utf8');
        const _res = await parseExplainerMarkdown(_md, { baseDir: dirname(resolve(rest[0])), repoRoot: flags['repo-root'] ? resolve(String(flags['repo-root'])) : null, writing: flags.writing ? String(flags.writing) : 'warn' });
        return { code: _res.ok ? 0 : 1, stdout: flags.json ? JSON.stringify(_res, null, 2) : (_res.ok ? `Valid explainer: ${_res.model.title} (${_res.model.panels.length} panels)` : _res.diagnostics.map((d) => `L${d.line} [${d.severity}] ${d.code}: ${d.message}`).join('\n')) };
    }
    if (sub === 'patch') {
        const [_draftPath, _panelId, _replacementPath, _outDraftPath] = rest;
        if (!_draftPath || !_panelId || !_replacementPath || !_outDraftPath) {
            return { code: 2, stderr: 'Usage: jam-archify explainer patch <draft.archify.md> <panel-id> <replacement.md> <out.archify.md>' };
        }
        const _patched = patchExplainerPanel(await readFile(resolve(_draftPath), 'utf8'), _panelId, await readFile(resolve(_replacementPath), 'utf8'));
        await writeFile(resolve(_outDraftPath), _patched, 'utf8');
        return { code: 0, stdout: flags.json ? JSON.stringify({ ok: true, panelId: _panelId, output: resolve(_outDraftPath) }, null, 2) : `Patched panel #${_panelId} -> ${resolve(_outDraftPath)}` };
    }
    if (sub === 'finalize' || sub === 'compile') {
        const [_inPath, _outHtml] = rest;
        if (!_inPath || !_outHtml) {
            return { code: 2, stderr: 'Usage: jam-archify explainer finalize <draft.archify.md> <out.html> [--repo-root <dir>] [--browser-check] [--screenshots <dir>] [--json]' };
        }
        const _res = await finalizeExplainer({
            input: _inPath,
            output: _outHtml,
            runtime: ctx.runtime,
            repoRoot: flags['repo-root'] ? resolve(String(flags['repo-root'])) : null,
            writing: flags.writing ? String(flags.writing) : 'warn',
            browserCheck: Boolean(flags['browser-check']),
            screenshots: flags.screenshots ? String(flags.screenshots) : null
        });
        return { code: _res.ok ? 0 : 1, stdout: flags.json ? JSON.stringify(_res, null, 2) : (_res.ok ? `Delivered explainer ${_res.output}` : _res.diagnostics.map((d) => `L${d.line} [${d.severity}] ${d.code}: ${d.message}`).join('\n')) };
    }
    return { code: 2, stderr: 'Usage: jam-archify explainer <validate|patch|finalize> ...' };
}
