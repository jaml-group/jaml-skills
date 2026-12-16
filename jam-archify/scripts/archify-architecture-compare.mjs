import { buildSemanticIndex } from '../assets/semantics.mjs';
import { canonical, dataDigest, fail, semanticFacts, staticData } from './archify-native-facts.mjs';
import { matchesVerifiedRepositoryEvidence, normalizeRepository, parseRepositoryIdentity } from './archify-source-evidence.mjs';

const snapshots = new WeakSet();
const nodeGeometry = new Set(['position', 'inset', 'left', 'top', 'right', 'bottom', 'width', 'height', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight', 'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'display', 'flex', 'flexDirection', 'flexWrap', 'alignItems', 'justifyContent', 'gap', 'rowGap', 'columnGap', 'gridTemplateColumns', 'gridTemplateRows', 'gridArea', 'gridColumn', 'gridRow', 'transform', 'transformOrigin', 'boxSizing', 'overflow']);
const edgeGeometry = ['path', 'anchors', 'startAnchor', 'endAnchor', 'midpoints', 'cornerRadius', 'stubLength', 'routing', 'endTangent', 'tension', 'lengthFactor', 'angleFactor', 'width', 'startGap', 'endGap', 'labelTarget', 'labelAt', 'labelPosition', 'labelOffsetX', 'labelOffsetY', 'labelSpacing'];
const edgePresentation = ['color', 'hoverColor', 'hoverWidth', 'hitWidth', 'type', 'style', 'shadow', 'startSymbol', 'endSymbol', 'startSymbolSize', 'endSymbolSize', 'animation', 'labelColor', 'labelSize', 'labelShadow', 'labelStroke'];
const select = (value, fields) => Object.fromEntries(fields.filter((field) => value[field] !== undefined).map((field) => [field, value[field]]));
const order = (a, b) => a < b ? -1 : a > b ? 1 : 0;

/** A disposable comparison snapshot derived from native JAML, never an authoring/rendering format. */
export function snapshotNativeArchitecture({ canvas, connections, chapters = [], type = 'architecture', repository, presentation = {} }) {
    if (type !== 'architecture') {
        fail('delta/architecture-required', 'Native comparison currently supports architecture only.');
    }
    if (!Array.isArray(connections) || connections.length > 8192) {
        fail('native/input-budget', 'Provide a bounded actual native connection array.');
    }
    const _native = new Map();
    const _layouts = [];
    const _appearances = [];
    const _seen = new Set();
    const _unsupported = [];
    const _budget = { items: 0, bytes: 0 };
    const _queue = (Array.isArray(canvas) ? canvas : [canvas]).map((definition, i) => ({ definition, path: `${i}`, depth: 0 }));
    for (let i = 0; i < _queue.length; i++) {
        const { definition, path, depth } = _queue[i];
        if (_queue.length > 10000 || depth > 64) {
            fail('native/input-budget', 'Native component traversal exceeds the count or depth budget.');
        }
        if (!definition || typeof definition !== 'object' || Array.isArray(definition) || _seen.has(definition)) {
            fail('native/static-tree-required', 'Native JAML components must form one static, acyclic tree.');
        }
        _seen.add(definition);
        if (definition.components !== undefined && !Array.isArray(definition.components)) {
            fail('native/static-tree-required', 'Comparison requires static native components arrays.');
        }
        if (definition.archify !== undefined) {
            staticData(definition.archify, _budget);
        }
        if (definition.id !== undefined) {
            _native.set(definition.id, definition);
        }
        const _style = staticData(definition.style ?? {}, _budget);
        if (!_style || Array.isArray(_style) || typeof _style !== 'object') {
            fail('native/static-style-required', 'Compared native inline styles must be static objects.');
        }
        const _key = definition.id ?? `position:${path}`;
        _layouts.push({ key: _key, parent: path.slice(0, path.lastIndexOf('.')), geometry: Object.fromEntries(Object.entries(_style).filter(([key]) => nodeGeometry.has(key))) });
        const _styleValues = definition.styles === undefined ? [] : Array.isArray(definition.styles) ? definition.styles : [definition.styles];
        if (_styleValues.some((value) => typeof value !== 'string')) {
            _unsupported.push(`native-style-objects:${_key}`);
        }
        _appearances.push(staticData({ key: _key, type: typeof definition.type === 'string' ? definition.type : undefined, cap: typeof definition.cap === 'string' ? definition.cap : undefined, class: definition.class, styles: _styleValues.filter((value) => typeof value === 'string'), style: Object.fromEntries(Object.entries(_style).filter(([key]) => !nodeGeometry.has(key))) }, _budget));
        for (const [childIndex, child] of (definition.components ?? []).entries()) {
            _queue.push({ definition: child, path: `${path}.${childIndex}`, depth: depth + 1 });
        }
    }
    const _index = buildSemanticIndex(canvas, connections, chapters, { type });
    const _facts = semanticFacts(_index);
    const _connectionMap = new Map(connections.map((connection) => [connection.id, connection]));
    const _nodes = _facts.nodes.map((node) => {
        const _style = _native.get(node.nativeId).style ?? {};
        return { ...node, geometry: Object.fromEntries(Object.entries(_style).filter(([key]) => nodeGeometry.has(key))) };
    });
    const _edges = _facts.edges.map((edge) => ({ ...edge, geometry: select(_connectionMap.get(edge.id), edgeGeometry), presentation: select(_connectionMap.get(edge.id), edgePresentation) }));
    const _data = staticData({ version: 1, type, nodes: _nodes, edges: _edges, ...(repository ? { repository: normalizeRepository(repository) } : {}), presentation: { authored: presentation, chapters: _index.chapters, native: _appearances }, layout: _layouts, unsupported: _unsupported });
    const _snapshot = Object.freeze({ ..._data, semanticSha256: dataDigest(_facts), snapshotSha256: dataDigest(_data) });
    snapshots.add(_snapshot);
    return _snapshot;
}

function changes(before, after, groups, entity) {
    const _before = new Map(before.map((item) => [item.id, item]));
    const _after = new Map(after.map((item) => [item.id, item]));
    const _result = [];
    for (const id of [...new Set([..._before.keys(), ..._after.keys()])].sort(order)) {
        const _base = _before.get(id);
        const _head = _after.get(id);
        if (!_base || !_head) {
            _result.push({ id, status: _base ? 'removed' : 'added', classifications: [entity === 'node' ? 'semantic' : 'topology'], ...(_base ? { before: _base } : { after: _head }) });
            continue;
        }
        const _classifications = [];
        const _fields = [];
        for (const [classification, fields] of Object.entries(groups)) {
            for (const field of fields) {
                if (canonical({ value: _base[field] }) !== canonical({ value: _head[field] })) {
                    _fields.push({ field, beforePresent: Object.hasOwn(_base, field), afterPresent: Object.hasOwn(_head, field), before: _base[field] ?? null, after: _head[field] ?? null });
                    if (!_classifications.includes(classification)) {
                        _classifications.push(classification);
                    }
                }
            }
        }
        if (!_fields.length) {
            continue;
        }
        const _status = _classifications.some((value) => ['semantic', 'topology'].includes(value)) ? 'changed'
            : _classifications.includes('evidence') ? 'evidence-changed'
            : _classifications.includes('geometry') ? entity === 'node' ? 'moved' : 'rerouted' : 'presentation-changed';
        _result.push({ id, status: _status, classifications: _classifications.sort(order), fields: _fields });
    }
    return _result;
}

/** Factual changes only. A copied receipt cannot authorize a revision-pinned proof claim. */
export function compareNativeArchitectures(before, after, { beforeEvidence, afterEvidence } = {}) {
    if (!snapshots.has(before) || !snapshots.has(after)) {
        fail('delta/native-snapshot-required', 'Compare snapshots freshly derived from native JAML with snapshotNativeArchitecture.');
    }
    const _afterIDs = new Set(after.nodes.map((node) => node.id));
    const _shared = before.nodes.filter((node) => _afterIDs.has(node.id));
    if (!_shared.length) {
        fail('delta/no-shared-node-id', 'Snapshots must share a stable component identity to compare the same authored system.');
    }
    const _identity = (snapshot) => snapshot.repository ? parseRepositoryIdentity(snapshot.repository.url, { authored: true }).identity : undefined;
    if (before.repository && after.repository && _identity(before) !== _identity(after)) {
        fail('delta/repository-mismatch', 'Native snapshots declare different repository identities.');
    }
    const _pinned = before.repository && after.repository
        && matchesVerifiedRepositoryEvidence(beforeEvidence, before, before.repository)
        && matchesVerifiedRepositoryEvidence(afterEvidence, after, after.repository);
    const _nodes = changes(before.nodes, after.nodes, { semantic: ['label', 'kind', 'detail', 'brand', 'context', 'tag'], evidence: ['evidence'], geometry: ['geometry'], presentation: ['nativeId'] }, 'node');
    const _edges = changes(before.edges, after.edges, { topology: ['from', 'to'], semantic: ['label', 'variant'], geometry: ['geometry'], presentation: ['fromSelector', 'toSelector', 'presentation'] }, 'edge');
    const _summary = (items) => Object.fromEntries(['added', 'removed', 'changed', 'evidence-changed', 'moved', 'rerouted', 'presentation-changed'].map((status) => [status, items.filter((item) => item.status === status).length]));
    return staticData({
        version: 1, kind: 'native-architecture-comparison', status: 'compared', proofLevel: _pinned ? 'revision-pinned' : 'authored',
        completeness: 'limited',
        before: { snapshotSha256: before.snapshotSha256, semanticSha256: before.semanticSha256, ...(before.repository ? { repository: before.repository } : {}) },
        after: { snapshotSha256: after.snapshotSha256, semanticSha256: after.semanticSha256, ...(after.repository ? { repository: after.repository } : {}) },
        changes: { nodes: _nodes, edges: _edges },
        summary: { nodes: _summary(_nodes), edges: _summary(_edges), layoutChanged: canonical(before.layout) !== canonical(after.layout), presentationChanged: canonical(before.presentation) !== canonical(after.presentation), provenanceChanged: canonical({ repository: before.repository }) !== canonical({ repository: after.repository }) },
        coverage: { semanticFacts: 'native-index', geometry: 'authored-inline-and-connection-controls', computedLayout: 'not-inspected', boundaryProof: 'unsupported', sourceProof: _pinned ? 'verified-original-local-git-objects' : 'unverified-authored' },
        unsupported: [...new Set([...before.unsupported, ...after.unsupported])].sort(order),
        limitations: ['No runtime impact, causality, risk, correctness or mergeability is inferred.', 'Boundary membership/ownership comparison is unsupported.', 'Computed CSS, framework style objects, runtime layout and path pixels are not compared.', 'Revision-pinned proof verifies cited local objects and metadata; it does not prove every authored architectural claim or public repository access.']
    });
}
