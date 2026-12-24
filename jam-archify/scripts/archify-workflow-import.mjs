// Compatibility importer: converts legacy Archify JSON workflows (v1/v2) and Mermaid drafts
// into editable native JAML (.mjs) without introducing a runtime JSON IR or renderer.

const safeId = (raw, fallback = 'node') => {
    const _clean = String(raw || '')
        .trim()
        .replace(/[^A-Za-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    if (!_clean) {
        return fallback;
    }
    return /^[A-Za-z_]/.test(_clean) ? _clean : `n-${_clean}`;
};

const quote = (value) => JSON.stringify(value);

function uniqueId(base, used) {
    let _id = safeId(base);
    let _n = 2;
    while (used.has(_id)) {
        _id = `${safeId(base)}-${_n++}`;
    }
    used.add(_id);
    return _id;
}

const VALID_NODE_KINDS = new Set(['frontend', 'backend', 'database', 'cloud', 'security', 'messagebus', 'external', 'start', 'active', 'waiting', 'decision', 'success', 'failure', 'neutral']);
const VALID_EDGE_VARIANTS = new Set(['default', 'emphasis', 'success', 'warning', 'warn', 'security', 'error', 'failure', 'dashed', 'return']);

function estimateEdgeLabelWidth(text, maxWidth = 210) {
    if (!text) {
        return 0;
    }
    return Math.min(maxWidth, Math.ceil(String(text).length * 7.2) + 20);
}

/**
 * Convert legacy Archify workflow JSON (schema v1 or v2) to editable native JAML source + descriptor.
 */
export function importWorkflowJsonToJaml(spec, { id = 'imported-workflow', title, viewerImport = './viewer.jaml.mjs' } = {}) {
    if (!spec || typeof spec !== 'object' || !Array.isArray(spec.nodes) || !spec.nodes.length) {
        throw new TypeError('Workflow import requires a JSON object with a non-empty nodes array.');
    }
    const _prefix = safeId(id, 'wf');
    const _title = title || spec.meta?.title || spec.title || 'Imported workflow';
    const _usedNodeIds = new Set();
    const _nodeIdMap = new Map();

    const _lanes =
        Array.isArray(spec.lanes) && spec.lanes.length
            ? spec.lanes.map((lane, index) => ({
                  id: safeId(lane.id || `lane-${index + 1}`, `lane-${index + 1}`),
                  label: String(lane.label || lane.name || `Lane ${index + 1}`).trim()
              }))
            : [{ id: 'main', label: 'Main flow' }];
    const _laneMap = new Map(_lanes.map((lane, idx) => [lane.id, { ...lane, index: idx, nodes: [] }]));

    const _nodes = spec.nodes.map((node, index) => {
        const _origId = String(node.id ?? `step-${index + 1}`);
        const _semId = uniqueId(_origId, _usedNodeIds);
        _nodeIdMap.set(_origId, _semId);
        const _laneId = node.lane && _laneMap.has(safeId(node.lane)) ? safeId(node.lane) : _lanes[0].id;
        const _rawKind = node.kind || node.type;
        const _kind = VALID_NODE_KINDS.has(_rawKind) ? _rawKind : 'backend';
        const _record = {
            id: _semId,
            nativeId: `${_prefix}-${_semId}`,
            label: String(node.label || node.title || _semId).trim(),
            detail: String(node.sublabel || node.detail || node.description || '').trim(),
            kind: _kind,
            laneId: _laneId,
            ...(typeof node.explanation === 'string' && node.explanation.trim() ? { explanation: node.explanation.trim() } : {})
        };
        _laneMap.get(_laneId).nodes.push(_record);
        return _record;
    });

    const _usedEdgeIds = new Set();
    const _rawEdges = Array.isArray(spec.edges) ? spec.edges : Array.isArray(spec.connections) ? spec.connections : [];
    const _edges = [];
    for (const [index, edge] of _rawEdges.entries()) {
        const _from = _nodeIdMap.get(String(edge.from ?? edge.source ?? ''));
        const _to = _nodeIdMap.get(String(edge.to ?? edge.target ?? ''));
        if (!_from || !_to) {
            throw new TypeError(`Workflow edge ${index} references unknown node: ${edge.from ?? edge.source} -> ${edge.to ?? edge.target}`);
        }
        const _edgeId = uniqueId(edge.id || `${_from}-to-${_to}`, _usedEdgeIds);
        const _variant = VALID_EDGE_VARIANTS.has(edge.variant) ? edge.variant : edge.dashed ? 'dashed' : 'default';
        _edges.push({
            id: _edgeId,
            from: _from,
            to: _to,
            label: String(edge.label || '').trim(),
            variant: _variant
        });
    }

    const _laneHeight = 190;
    const _nodeWidth = 240;
    const _nodeHeight = 108;
    const _maxLabelWidth = _edges.reduce((max, edge) => Math.max(max, estimateEdgeLabelWidth(edge.label)), 0);
    const _colGap = Math.max(140, _maxLabelWidth + 56);
    const _laneGap = 24;
    const _maxCols = Math.max(1, ...[..._laneMap.values()].map((lane) => lane.nodes.length));
    const _canvasWidth = Math.max(960, 80 + _maxCols * (_nodeWidth + _colGap));
    const _canvasHeight = Math.max(420, 120 + _lanes.length * (_laneHeight + _laneGap) + 70);

    const _laneComponents = [];
    for (const lane of _laneMap.values()) {
        const _laneTop = 100 + lane.index * (_laneHeight + _laneGap);
        const _laneChildren = [
            { type: 'label', cap: lane.label, style: { position: 'absolute', left: '18px', top: '14px', fontSize: '12px', fontWeight: 650, letterSpacing: '.08em', opacity: 0.72, padding: '0' } },
            ...lane.nodes.map((node, col) => ({
                type: 'container',
                id: node.nativeId,
                class: `${_prefix}-node`,
                archify: {
                    id: node.id,
                    label: node.label,
                    kind: node.kind,
                    ...(node.detail ? { detail: node.detail } : {}),
                    ...(node.explanation ? { explanation: node.explanation } : {})
                },
                styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.s'],
                style: { display: 'flex', flexDirection: 'column', position: 'absolute', left: `${24 + col * (_nodeWidth + _colGap)}px`, top: '48px', width: `${_nodeWidth}px`, height: `${_nodeHeight}px`, padding: '14px 16px', gap: '6px' },
                components: [{ type: 'label', cap: node.label, style: { padding: '0', fontSize: '16px', fontWeight: 650, lineHeight: 1.3 } }, ...(node.detail ? [{ type: 'label', cap: node.detail, attrs: { 'data-archify-detail': '' }, style: { padding: '0', fontSize: '13px', opacity: 0.8, lineHeight: 1.4 } }] : [])]
            }))
        ];
        _laneComponents.push({
            type: 'container',
            id: `${_prefix}-lane-${lane.id}`,
            attrs: { 'data-archify-lane': lane.label },
            styles: ['border(radius:m)'],
            style: { display: 'block', position: 'absolute', left: '32px', top: `${_laneTop}px`, width: `${_canvasWidth - 64}px`, height: `${_laneHeight}px`, outline: '1px solid var(--jam-color-outline-subtle)' },
            components: _laneChildren
        });
    }

    const _connections = _edges.map((edge) => ({
        id: edge.id,
        from: `#${_prefix}-${edge.from}`,
        to: `#${_prefix}-${edge.to}`,
        ...(edge.label ? { labelTarget: `#${_prefix}-edge-${edge.id}`, labelOffsetY: -24 } : {}),
        ...(edge.variant === 'dashed' ? { type: 'dashed' } : {}),
        archify: { variant: edge.variant }
    }));

    const _edgeLabels = _edges
        .filter((edge) => edge.label)
        .map((edge) => ({
            type: 'label',
            id: `${_prefix}-edge-${edge.id}`,
            cap: edge.label,
            styles: ['color.default', 'background.default', 'border.subtle', 'border(radius:s)'],
            style: { fontSize: '12px', padding: '3px 7px', width: 'max-content', maxWidth: '210px', zIndex: 3 }
        }));

    const _canvas = {
        type: 'container',
        id: `${_prefix}-canvas`,
        styles: [
            'color.default',
            'background.default',
            `interact.panNZoom(minScale:0.35;maxScale:2.5)`,
            {
                type: 'layout.connections',
                args: {
                    connections: _connections,
                    lineOption: { path: 'orthogonal', cornerRadius: 12, stubLength: 22, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 8 },
                    routing: { avoidNodes: true, spreadPorts: true, nodes: `.${_prefix}-node` }
                }
            }
        ],
        style: { display: 'block', position: 'relative', width: `${_canvasWidth}px`, height: `${_canvasHeight}px`, flex: 'none' },
        components: [{ type: 'label', cap: _title, style: { position: 'absolute', left: '32px', top: '28px', fontSize: '22px', fontWeight: 650, padding: '0' } }, ..._laneComponents, ..._edgeLabels]
    };

    const _source = [
        `import { createDiagramViewer } from ${quote(viewerImport)};`,
        ``,
        `const connections = ${JSON.stringify(_connections, null, 4)};`,
        ``,
        `const canvas = {`,
        `    type: 'container',`,
        `    id: ${quote(`${_prefix}-canvas`)},`,
        `    styles: [`,
        `        'color.default',`,
        `        'background.default',`,
        `        Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),`,
        `        Styles.layout.connections({`,
        `            connections,`,
        `            lineOption: { path: 'orthogonal', cornerRadius: 12, stubLength: 22, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 8 },`,
        `            routing: { avoidNodes: true, spreadPorts: true, nodes: ${quote(`.${_prefix}-node`)} }`,
        `        })`,
        `    ],`,
        `    style: ${JSON.stringify(_canvas.style)},`,
        `    components: ${JSON.stringify(_canvas.components, null, 4)}`,
        `};`,
        ``,
        `export const diagram = { id: ${quote(_prefix)}, label: ${quote(_title)}, type: 'workflow', canvas, connections };`,
        `export default createDiagramViewer({ id: ${quote(`${_prefix}-viewer`)}, title: ${quote(_title)}, diagrams: [diagram] });`,
        ``
    ].join('\n');

    return {
        id: _prefix,
        title: _title,
        type: 'workflow',
        nodes: _nodes,
        edges: _edges,
        lanes: _lanes,
        canvas: { ..._canvas, styles: ['color.default', 'background.default'] },
        connections: _connections,
        source: _source
    };
}

/**
 * Parse a safe Mermaid diagram (flowchart/graph, sequenceDiagram, stateDiagram, erDiagram, classDiagram)
 * into structured native topology + editable JAML .mjs source. Never executes click/href directives.
 */
export function importMermaidToJaml(mermaidText, { id = 'mermaid-import', title, viewerImport = './viewer.jaml.mjs' } = {}) {
    if (typeof mermaidText !== 'string' || !mermaidText.trim()) {
        throw new TypeError('Mermaid input must be non-empty text.');
    }
    const _lines = mermaidText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('%%') && !/^(click|classDef|style|linkStyle)\b/i.test(line));
    const _header = _lines[0] || '';

    if (/^(flowchart|graph)\b/i.test(_header)) {
        const _nodes = new Map();
        const _edges = [];
        const _addNode = (rawId, rawLabel) => {
            const _id = safeId(rawId);
            if (!_nodes.has(_id)) {
                _nodes.set(_id, { id: _id, label: (rawLabel || rawId).replace(/^["'`[{()]+|["'`\]})]+$/g, '').trim() || _id, kind: 'backend' });
            } else if (rawLabel) {
                _nodes.get(_id).label = rawLabel.replace(/^["'`[{()]+|["'`\]})]+$/g, '').trim() || _nodes.get(_id).label;
            }
            return _id;
        };
        for (const line of _lines.slice(1)) {
            const _edgeMatch = line.match(/^([A-Za-z0-9_-]+)(?:\s*[\[\(\{]+([^\]\)\}]+)[\]\)\}]+)?\s*(-->|-.->|==>|--\s*([^->]+?)\s*-->)\s*(?:\|([^|]+)\|\s*)?([A-Za-z0-9_-]+)(?:\s*[\[\(\{]+([^\]\)\}]+)[\]\)\}]+)?/);
            if (_edgeMatch) {
                const _from = _addNode(_edgeMatch[1], _edgeMatch[2]);
                const _to = _addNode(_edgeMatch[6], _edgeMatch[7]);
                const _arrow = _edgeMatch[3];
                const _label = (_edgeMatch[5] || _edgeMatch[4] || '').trim();
                _edges.push({ from: _from, to: _to, label: _label, variant: _arrow.includes('-.->') ? 'dashed' : _arrow.includes('==>') ? 'emphasis' : 'default' });
            }
        }
        return importWorkflowJsonToJaml({ title: title || 'Imported Mermaid workflow', nodes: [..._nodes.values()], edges: _edges }, { id, title, viewerImport });
    }

    if (/^sequenceDiagram\b/i.test(_header)) {
        const _participants = new Map();
        const _messages = [];
        const _ensure = (raw, label) => {
            const _id = safeId(raw);
            if (!_participants.has(_id)) {
                _participants.set(_id, { id: _id, label: (label || raw).trim() });
            }
            return _id;
        };
        for (const line of _lines.slice(1)) {
            const _p = line.match(/^(?:participant|actor)\s+([A-Za-z0-9_-]+)(?:\s+as\s+(.+))?$/i);
            if (_p) {
                _ensure(_p[1], _p[2] || _p[1]);
                continue;
            }
            const _m = line.match(/^([A-Za-z0-9_-]+)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_-]+)\s*:\s*(.+)$/);
            if (_m) {
                const _from = _ensure(_m[1]);
                const _to = _ensure(_m[3]);
                _messages.push({ from: _from, to: _to, label: _m[4].trim(), variant: _m[2].startsWith('--') ? 'return' : 'default' });
            }
        }
        return { id: safeId(id), title: title || 'Imported Mermaid sequence', type: 'sequence', participants: [..._participants.values()], messages: _messages };
    }

    if (/^stateDiagram(?:-v2)?\b/i.test(_header)) {
        const _states = new Map();
        const _transitions = [];
        const _ensure = (raw) => {
            const _clean = raw === '[*]' ? 'terminal' : safeId(raw);
            if (!_states.has(_clean)) {
                _states.set(_clean, { id: _clean, label: raw === '[*]' ? 'Start / End' : raw.trim(), kind: raw === '[*]' ? 'start' : 'active' });
            }
            return _clean;
        };
        for (const line of _lines.slice(1)) {
            const _t = line.match(/^(\[\*\]|[A-Za-z0-9_-]+)\s*-->\s*(\[\*\]|[A-Za-z0-9_-]+)(?:\s*:\s*(.+))?$/);
            if (_t) {
                const _from = _ensure(_t[1]);
                const _to = _ensure(_t[2]);
                _transitions.push({ from: _from, to: _to, label: (_t[3] || 'transition').trim() });
            }
        }
        return { id: safeId(id), title: title || 'Imported Mermaid lifecycle', type: 'lifecycle', states: [..._states.values()], transitions: _transitions };
    }

    if (/^erDiagram\b/i.test(_header)) {
        const _entities = new Map();
        const _relations = [];
        let _current = null;
        for (const line of _lines.slice(1)) {
            const _open = line.match(/^([A-Za-z0-9_-]+)\s*\{$/);
            if (_open) {
                const _eid = safeId(_open[1]);
                _current = { id: _eid, label: _open[1], attributes: [] };
                _entities.set(_eid, _current);
                continue;
            }
            if (line === '}' && _current) {
                _current = null;
                continue;
            }
            if (_current) {
                const _attr = line.match(/^([A-Za-z0-9_()-]+)\s+([A-Za-z0-9_-]+)(?:\s+(PK|FK|UK))?(?:\s+"([^"]+)")?/i);
                if (_attr) {
                    _current.attributes.push({ type: _attr[1], name: _attr[2], ...(_attr[3] ? { key: _attr[3].toLowerCase() } : {}), ...(_attr[4] ? { comment: _attr[4] } : {}) });
                }
                continue;
            }
            const _rel = line.match(/^([A-Za-z0-9_-]+)\s+([|}o]{1,2}--[|{o]{1,2}|[|}o]{1,2}\.\.[|{o]{1,2})\s+([A-Za-z0-9_-]+)\s*:\s*(.+)$/);
            if (_rel) {
                const _from = safeId(_rel[1]);
                const _to = safeId(_rel[3]);
                if (!_entities.has(_from)) {
                    _entities.set(_from, { id: _from, label: _rel[1], attributes: [] });
                }
                if (!_entities.has(_to)) {
                    _entities.set(_to, { id: _to, label: _rel[3], attributes: [] });
                }
                _relations.push({ from: _from, to: _to, cardinality: _rel[2], label: _rel[4].replace(/^"|"$/g, '').trim() });
            }
        }
        return { id: safeId(id), title: title || 'Imported Mermaid ERD', type: 'erd', entities: [..._entities.values()], relationships: _relations };
    }

    if (/^classDiagram\b/i.test(_header)) {
        const _types = new Map();
        const _relations = [];
        let _current = null;
        for (const line of _lines.slice(1)) {
            const _open = line.match(/^class\s+([A-Za-z0-9_-]+)\s*\{$/);
            if (_open) {
                const _tid = safeId(_open[1]);
                _current = { id: _tid, label: _open[1], kind: 'class', members: [] };
                _types.set(_tid, _current);
                continue;
            }
            if (line === '}' && _current) {
                _current = null;
                continue;
            }
            if (_current) {
                if (line.startsWith('<<') && line.endsWith('>>')) {
                    _current.kind = line.slice(2, -2).trim().toLowerCase();
                } else {
                    _current.members.push(line);
                }
                continue;
            }
            const _rel = line.match(/^([A-Za-z0-9_-]+)\s+(<\|--|--\|>|<\|\.\.|\.\.\|>|\*--|--\*|o--|--o|<--|-->|\.\.>|<\.\.|--)\s+([A-Za-z0-9_-]+)(?:\s*:\s*(.+))?$/);
            if (_rel) {
                const _from = safeId(_rel[1]);
                const _to = safeId(_rel[3]);
                if (!_types.has(_from)) {
                    _types.set(_from, { id: _from, label: _rel[1], kind: 'class', members: [] });
                }
                if (!_types.has(_to)) {
                    _types.set(_to, { id: _to, label: _rel[3], kind: 'class', members: [] });
                }
                _relations.push({ from: _from, to: _to, symbol: _rel[2], label: (_rel[4] || '').trim() });
            }
        }
        return { id: safeId(id), title: title || 'Imported Mermaid class diagram', type: 'class', types: [..._types.values()], relationships: _relations };
    }

    throw new TypeError(`Unsupported Mermaid diagram header: ${_header}`);
}

/**
 * Unified auto-detecting importer: accepts legacy Archify JSON or Mermaid text
 * and returns normalized metadata plus editable native JAML `.mjs` source code.
 */
export function importToNativeJaml(rawText, { filename = '', id, title, viewerImport = './viewer.jaml.mjs' } = {}) {
    const _trimmed = String(rawText || '').trim();
    if (!_trimmed) {
        throw new TypeError('Import input must not be empty.');
    }
    const _isJson = filename.toLowerCase().endsWith('.json') || _trimmed.startsWith('{');
    if (_isJson) {
        const _spec = JSON.parse(_trimmed);
        const _result = importWorkflowJsonToJaml(_spec, { id: id || _spec.id || 'imported-workflow', title, viewerImport });
        return {
            format: 'archify-json',
            type: _result.type,
            nodeCount: _result.nodes.length,
            edgeCount: _result.edges.length,
            code: _result.source,
            result: _result
        };
    }
    const _parsed = importMermaidToJaml(_trimmed, { id: id || 'mermaid-import', title, viewerImport });
    if (_parsed.source) {
        return {
            format: 'mermaid',
            type: _parsed.type,
            nodeCount: _parsed.nodes?.length ?? 0,
            edgeCount: _parsed.edges?.length ?? 0,
            code: _parsed.source,
            result: _parsed
        };
    }
    const _items = _parsed.entities || _parsed.types || _parsed.participants || _parsed.states || _parsed.nodes || [];
    const _rels = _parsed.relationships || _parsed.messages || _parsed.transitions || _parsed.edges || [];
    const _wfSpec = {
        id: _parsed.id,
        title: _parsed.title,
        nodes: _items.map((item, idx) => ({
            id: typeof item === 'string' ? item : item.id || `item-${idx + 1}`,
            label: typeof item === 'string' ? item : item.label || item.id || `Item ${idx + 1}`,
            detail: Array.isArray(item.attributes)
                ? item.attributes
                      .map((a) => `${a.name}: ${a.type}`)
                      .slice(0, 3)
                      .join(' · ')
                : Array.isArray(item.members)
                  ? item.members.slice(0, 3).join(' · ')
                  : ''
        })),
        edges: _rels.map((rel, idx) => ({
            id: `rel-${idx + 1}`,
            from: rel.from,
            to: rel.to,
            label: rel.label || rel.cardinality || rel.symbol || ''
        }))
    };
    const _emitted = importWorkflowJsonToJaml(_wfSpec, { id: _parsed.id, title: _parsed.title, viewerImport });
    return {
        format: 'mermaid',
        type: _parsed.type,
        nodeCount: _items.length,
        edgeCount: _rels.length,
        code: _emitted.source.replace(`type: 'workflow'`, `type: ${quote(_parsed.type)}`),
        result: _parsed
    };
}
