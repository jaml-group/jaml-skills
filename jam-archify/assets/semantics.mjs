// A disposable query view of native JAML facts and the actual Lychee connections.
// This module does not create components, geometry or relationship definitions.
export const componentKinds = Object.freeze(['frontend', 'backend', 'database', 'cloud', 'security', 'messagebus', 'external']);
export const lifecycleKinds = Object.freeze(['start', 'active', 'waiting', 'decision', 'success', 'failure', 'neutral', 'external']);
export const erdKinds = Object.freeze(['entity', 'table', 'view', 'junction', 'external']);
export const classKinds = Object.freeze(['class', 'interface', 'abstract', 'enum', 'record', 'struct', 'module', 'external']);
export const treeKinds = Object.freeze(['root', 'branch', 'leaf', 'group', 'module', 'capability', 'external']);
export const timelineKinds = Object.freeze(['milestone', 'incident', 'release', 'action', 'decision', 'note', 'external', 'default', 'change', 'alert', 'recovery']);
export const waterfallKinds = Object.freeze(['span', 'request', 'service', 'database', 'cache', 'queue', 'external', 'critical']);
export const diagramTypes = Object.freeze(['architecture', 'workflow', 'sequence', 'dataflow', 'lifecycle', 'erd', 'class', 'tree', 'timeline', 'waterfall']);
export const changeStates = Object.freeze(['added', 'modified', 'removed', 'unchanged']);
export const relationshipVariants = Object.freeze(['default', 'emphasis', 'security', 'dashed', 'return', 'one-to-one', 'one-to-many', 'many-to-one', 'many-to-many', 'identifying', 'non-identifying', 'dependency', 'association', 'inheritance', 'realization', 'composition', 'aggregation', 'contains', 'causal', 'triggers', 'blocks']);

const kindsByType = Object.freeze({
    architecture: componentKinds,
    workflow: componentKinds,
    sequence: componentKinds,
    dataflow: componentKinds,
    lifecycle: lifecycleKinds,
    erd: erdKinds,
    class: classKinds,
    tree: treeKinds,
    timeline: timelineKinds,
    waterfall: waterfallKinds
});

const variantsByType = Object.freeze({
    architecture: ['default', 'emphasis', 'security', 'dashed'],
    workflow: ['default', 'emphasis', 'security', 'dashed'],
    sequence: ['default', 'emphasis', 'security', 'dashed', 'return'],
    dataflow: ['default', 'emphasis', 'security', 'dashed'],
    lifecycle: ['default', 'emphasis', 'security', 'dashed'],
    erd: ['default', 'emphasis', 'dashed', 'one-to-one', 'one-to-many', 'many-to-one', 'many-to-many', 'identifying', 'non-identifying'],
    class: ['default', 'emphasis', 'dashed', 'dependency', 'association', 'inheritance', 'realization', 'composition', 'aggregation'],
    tree: ['default', 'emphasis', 'dashed', 'contains'],
    timeline: ['default', 'emphasis', 'dashed', 'causal', 'triggers'],
    waterfall: ['default', 'emphasis', 'dashed', 'causal', 'blocks']
});

const identityPattern = /^[A-Za-z_][A-Za-z0-9_-]*$/;
const sameDirHtmlPattern = /^[A-Za-z0-9][A-Za-z0-9._-]*\.html(?:[?#][^\s]*)?$/i;
const freezeList = (values) => Object.freeze([...values]);
const legendLabels = Object.freeze({
    frontend: 'Frontend',
    backend: 'Backend',
    database: 'Database',
    cloud: 'Cloud',
    security: 'Security',
    messagebus: 'Message bus',
    external: 'External',
    start: 'Start',
    active: 'Active',
    waiting: 'Waiting',
    decision: 'Decision',
    success: 'Success',
    failure: 'Failure',
    neutral: 'Neutral',
    entity: 'Entity',
    table: 'Table',
    view: 'View',
    junction: 'Junction',
    class: 'Class',
    interface: 'Interface',
    abstract: 'Abstract',
    enum: 'Enum',
    record: 'Record',
    struct: 'Struct',
    module: 'Module',
    root: 'Root',
    branch: 'Branch',
    leaf: 'Leaf',
    group: 'Group',
    capability: 'Capability',
    milestone: 'Milestone',
    incident: 'Incident',
    release: 'Release',
    action: 'Action',
    note: 'Note',
    change: 'Change',
    alert: 'Alert',
    recovery: 'Recovery',
    span: 'Span',
    request: 'Request',
    service: 'Service',
    cache: 'Cache',
    queue: 'Queue',
    critical: 'Critical path',
    default: 'Default',
    emphasis: 'Emphasis',
    dashed: 'Dashed',
    return: 'Return',
    added: 'Added',
    modified: 'Modified',
    removed: 'Removed',
    unchanged: 'Unchanged',
    pk: 'Primary key (PK)',
    fk: 'Foreign key (FK)',
    uk: 'Unique key (UK)',
    one: 'One (1)',
    many: 'Many (N)',
    optional: 'Optional (0..1)',
    inheritance: 'Inheritance',
    realization: 'Realization',
    composition: 'Composition',
    aggregation: 'Aggregation',
    association: 'Association',
    dependency: 'Dependency'
});

function requireIdentity(value, subject) {
    if (typeof value !== 'string' || !identityPattern.test(value)) {
        throw new TypeError(`${subject} requires a selector-safe stable ID.`);
    }
    return value;
}

function requireText(value, subject) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new TypeError(`${subject} requires non-empty text.`);
    }
    return value;
}

export function validateSameDirHref(href, subject = 'Drilldown link') {
    if (typeof href !== 'string' || !sameDirHtmlPattern.test(href) || href.includes('..') || href.includes('/') || href.includes('\\')) {
        throw new TypeError(`${subject} must be a same-directory .html filename without path traversal or schemes.`);
    }
    return href;
}

function normalizeDrilldownEntry(entry, fallbackLabel, subject) {
    if (typeof entry === 'string') {
        return Object.freeze({ href: validateSameDirHref(entry, subject), label: fallbackLabel });
    }
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new TypeError(`${subject} must be an object or same-directory .html filename.`);
    }
    const _label = entry.label === undefined ? fallbackLabel : requireText(entry.label, `${subject} label`);
    if (entry.href !== undefined) {
        return Object.freeze({ href: validateSameDirHref(entry.href, subject), label: _label });
    }
    if (entry.diagram !== undefined) {
        return Object.freeze({ diagram: requireIdentity(entry.diagram, `${subject} diagram`), label: _label });
    }
    throw new TypeError(`${subject} requires a same-directory href or diagram ID.`);
}

function normalizeDrilldowns(fact, subject) {
    if (fact.drilldowns !== undefined) {
        if (!Array.isArray(fact.drilldowns) || !fact.drilldowns.length) {
            throw new TypeError(`${subject} drilldowns must be a non-empty array.`);
        }
        return Object.freeze(fact.drilldowns.map((entry, idx) => normalizeDrilldownEntry(entry, fact.label, `${subject} drilldown[${idx}]`)));
    }
    if (fact.drilldown !== undefined) {
        return Object.freeze([normalizeDrilldownEntry(fact.drilldown, fact.label, `${subject} drilldown`)]);
    }
    if (fact.href !== undefined) {
        const _href = validateSameDirHref(fact.href, `${subject} href`);
        return Object.freeze([Object.freeze({ href: _href, label: fact.label })]);
    }
    return undefined;
}

function copyFact(value, subject, ancestors = new Set()) {
    if (value === null || ['string', 'boolean', 'number'].includes(typeof value)) {
        if (typeof value === 'number' && !Number.isFinite(value)) {
            throw new TypeError(`${subject} contains a non-finite number.`);
        }
        return value;
    }
    if (value && (Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype)) {
        if (ancestors.has(value)) {
            throw new TypeError(`${subject} contains cyclic data.`);
        }
        const _ancestors = new Set([...ancestors, value]);
        return Array.isArray(value) ? Object.freeze(value.map((item) => copyFact(item, subject, _ancestors))) : Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, copyFact(item, subject, _ancestors)])));
    }
    throw new TypeError(`${subject} must contain static data.`);
}

function textOf(definition) {
    const _own = typeof definition.cap === 'string' ? definition.cap : '';
    return [_own, ...(definition.components ?? []).map(textOf)].filter(Boolean).join(' ');
}

function searchText(value) {
    if (value === undefined || value === null) {
        return '';
    }
    if (Array.isArray(value)) {
        return value.map(searchText).join(' ');
    }
    if (typeof value === 'object') {
        return Object.values(value).map(searchText).join(' ');
    }
    return String(value);
}

function readonlyResult(nodes, edges, extra = {}) {
    return Object.freeze({
        ...extra,
        nodeIds: freezeList(nodes.map((node) => node.id)),
        edgeIds: freezeList(edges.map((edge) => edge.id)),
        nodes: freezeList(nodes),
        edges: freezeList(edges)
    });
}

/**
 * Native nodes carry `archify: { id, label, kind, detail?, ... }`.
 * Native sequence ports instead carry `archify: { participant: semanticId }`.
 * Connections are the same array passed to Styles.layout.connections. Optional
 * connection.archify metadata may describe, but never contradict, those facts.
 * Only static `components` arrays and exact #native-id selectors are accepted.
 */
export function buildSemanticIndex(canvas, connections, chapters = [], { type = 'architecture' } = {}) {
    if (!diagramTypes.includes(type)) {
        throw new TypeError(`Unknown diagram type: ${type}.`);
    }
    if (!Array.isArray(connections)) {
        throw new TypeError('Connections must be the native connection array.');
    }
    const _kinds = kindsByType[type];
    const _allowedVariants = variantsByType[type];
    const _native = new Map();
    const _nodeMap = new Map();
    const _ports = new Map();
    const _nodes = [];
    const _edges = [];
    const _edgeMap = new Map();
    const _seen = new Set();
    const _visit = (definition) => {
        if (!definition || typeof definition !== 'object' || Array.isArray(definition)) {
            throw new TypeError('Semantic indexing requires static native JAML component objects.');
        }
        if (_seen.has(definition)) {
            throw new TypeError('A native JAML component is reused or cyclic.');
        }
        _seen.add(definition);
        if (definition.components !== undefined && !Array.isArray(definition.components)) {
            throw new TypeError('Semantic indexing requires a static components array.');
        }
        const _nativeId = definition.id;
        if (_nativeId !== undefined) {
            requireIdentity(_nativeId, 'Native component');
            if (_native.has(_nativeId)) {
                throw new TypeError(`Duplicate native component ID: ${_nativeId}.`);
            }
            _native.set(_nativeId, definition);
        }
        const _fact = definition.archify;
        if (_fact !== undefined) {
            if (!_fact || typeof _fact !== 'object' || Array.isArray(_fact)) {
                throw new TypeError('Native archify annotations must be objects.');
            }
            requireIdentity(_nativeId, 'Annotated native component');
            if (_fact.participant !== undefined) {
                if (type !== 'sequence') {
                    throw new TypeError('Participant ports belong to sequence diagrams.');
                }
                if (Object.keys(_fact).some((key) => key !== 'participant')) {
                    throw new TypeError(`Participant port ${_nativeId} cannot also define a semantic node.`);
                }
                _ports.set(_nativeId, requireIdentity(_fact.participant, 'Port participant'));
            } else {
                requireIdentity(_fact.id, 'Semantic node');
                requireText(_fact.label, `Node ${_fact.id} label`);
                if (['sequence', 'dataflow'].includes(type) && _fact.kind === undefined) {
                    // Message participants and data artifacts do not imply a component role.
                } else if (!_kinds.includes(_fact.kind)) {
                    throw new TypeError(`Unknown ${type} node kind: ${_fact.kind}.`);
                }
                if (_nodeMap.has(_fact.id)) {
                    throw new TypeError(`Duplicate semantic node ID: ${_fact.id}.`);
                }
                const _record = { id: _fact.id, nativeId: _nativeId, label: _fact.label, kind: _fact.kind };
                if (_fact.explanation !== undefined) {
                    if (typeof _fact.explanation !== 'string' || !_fact.explanation.trim() || _fact.explanation.length > 1200) {
                        throw new TypeError(`Node ${_fact.id} explanation must be 1–1200 characters of text.`);
                    }
                    _record.explanation = _fact.explanation;
                }
                if (_fact.change !== undefined) {
                    if (!changeStates.includes(_fact.change)) {
                        throw new TypeError(`Node ${_fact.id} has unknown change state: ${_fact.change}.`);
                    }
                    _record.change = _fact.change;
                }
                if (_fact.emphasis !== undefined) {
                    if (typeof _fact.emphasis !== 'boolean') {
                        throw new TypeError(`Node ${_fact.id} emphasis must be boolean.`);
                    }
                    _record.emphasis = _fact.emphasis;
                }
                const _drilldowns = normalizeDrilldowns(_fact, `Node ${_fact.id}`);
                if (_drilldowns) {
                    _record.drilldowns = _drilldowns;
                }
                for (const key of ['detail', 'brand', 'evidence', 'context', 'tag', 'attributes', 'methods', 'stereotype', 'domain', 'row', 'col', 'timestamp', 'at', 'lane', 'boundaries', 'stage', 'step', 'group', 'terminal', 'icon', 'startMs', 'durationMs', 'totalMs', 'parentId', 'depth', 'service', 'serviceIndex', 'status', 'unit', 'open', 'hasChildren', 'collapsed', 'sublabel']) {
                    if (_fact[key] !== undefined) {
                        _record[key] = copyFact(_fact[key], `Node ${_fact.id} ${key}`);
                    }
                }
                const _node = Object.freeze(_record);
                _nodeMap.set(_node.id, _node);
                _nodes.push(_node);
            }
        }
        for (const child of definition.components ?? []) {
            _visit(child);
        }
    };
    for (const definition of Array.isArray(canvas) ? canvas : [canvas]) {
        _visit(definition);
    }
    const _nativeOwners = new Map(_nodes.map((node) => [node.nativeId, node.id]));
    for (const [nativeId, participant] of _ports) {
        if (!_nodeMap.has(participant)) {
            throw new TypeError(`Port ${nativeId} names missing participant ${participant}.`);
        }
        _nativeOwners.set(nativeId, participant);
    }
    const _resolveNative = (selector, subject) => {
        if (typeof selector !== 'string' || selector[0] !== '#' || !identityPattern.test(selector.slice(1))) {
            throw new TypeError(`${subject} requires one exact #native-id selector.`);
        }
        const _definition = _native.get(selector.slice(1));
        if (!_definition) {
            throw new TypeError(`${subject} has a missing native target: ${selector}.`);
        }
        return _definition;
    };
    const _resolveEndpoint = (selector, subject) => {
        const _definition = _resolveNative(selector, subject);
        if (type === 'sequence' && !_ports.has(_definition.id)) {
            throw new TypeError(`${subject} requires an explicit sequence participant port.`);
        }
        const _id = _nativeOwners.get(_definition.id);
        if (!_id) {
            throw new TypeError(`${subject} has no semantic node or participant: ${selector}.`);
        }
        return _id;
    };
    for (const connection of connections) {
        if (!connection || typeof connection !== 'object') {
            throw new TypeError('Native connection definitions must be objects.');
        }
        requireIdentity(connection.id, 'Native connection');
        if (_edgeMap.has(connection.id)) {
            throw new TypeError(`Duplicate connection ID: ${connection.id}.`);
        }
        const _from = _resolveEndpoint(connection.from, `Connection ${connection.id} from`);
        const _to = _resolveEndpoint(connection.to, `Connection ${connection.id} to`);
        const _metadata = connection.archify ?? {};
        if (typeof _metadata !== 'object' || Array.isArray(_metadata)) {
            throw new TypeError(`Connection ${connection.id} archify metadata must be an object.`);
        }
        for (const [key, actual] of [
            ['id', connection.id],
            ['from', _from],
            ['to', _to],
            ['source', _from],
            ['target', _to]
        ]) {
            if (_metadata[key] !== undefined && _metadata[key] !== actual) {
                throw new TypeError(`Connection ${connection.id} has contradictory ${key} metadata.`);
            }
        }
        const _labelTarget = connection.labelTarget === undefined ? undefined : _resolveNative(connection.labelTarget, `Connection ${connection.id} label`);
        const _nativeLabel = _labelTarget ? textOf(_labelTarget) : connection.label;
        if (_nativeLabel !== undefined && typeof _nativeLabel !== 'string') {
            throw new TypeError(`Connection ${connection.id} label must be static text.`);
        }
        if (_labelTarget && connection.label !== undefined && connection.label !== _nativeLabel) {
            throw new TypeError(`Connection ${connection.id} has conflicting native labels.`);
        }
        if (_metadata.label !== undefined && _metadata.label !== _nativeLabel) {
            throw new TypeError(`Connection ${connection.id} has contradictory label metadata.`);
        }
        const _variant = _metadata.variant ?? (connection.type === 'dashed' ? 'dashed' : 'default');
        if (!_allowedVariants.includes(_variant)) {
            throw new TypeError(`Unknown ${type} relationship variant: ${_variant}.`);
        }
        const _edgeRecord = { id: connection.id, from: _from, to: _to, fromSelector: connection.from, toSelector: connection.to, label: _nativeLabel ?? '', variant: _variant };
        if (_metadata.change !== undefined) {
            if (!changeStates.includes(_metadata.change)) {
                throw new TypeError(`Connection ${connection.id} has unknown change state: ${_metadata.change}.`);
            }
            _edgeRecord.change = _metadata.change;
        }
        if (_metadata.emphasis !== undefined) {
            if (typeof _metadata.emphasis !== 'boolean') {
                throw new TypeError(`Connection ${connection.id} emphasis must be boolean.`);
            }
            _edgeRecord.emphasis = _metadata.emphasis;
        }
        if (_metadata.cardinality !== undefined) {
            _edgeRecord.cardinality = copyFact(_metadata.cardinality, `Connection ${connection.id} cardinality`);
        }
        for (const erdKey of ['fromCardinality', 'toCardinality', 'fromOptional', 'toOptional', 'identifying']) {
            if (_metadata[erdKey] !== undefined) {
                _edgeRecord[erdKey] = copyFact(_metadata[erdKey], `Connection ${connection.id} ${erdKey}`);
            }
        }
        if (_metadata.payload !== undefined) {
            _edgeRecord.payload = copyFact(_metadata.payload, `Connection ${connection.id} payload`);
        }
        if (_metadata.detail !== undefined) {
            _edgeRecord.detail = copyFact(_metadata.detail, `Connection ${connection.id} detail`);
        }
        if (_metadata.note !== undefined) {
            _edgeRecord.note = copyFact(_metadata.note, `Connection ${connection.id} note`);
        }
        if (_metadata.classification !== undefined) {
            _edgeRecord.classification = copyFact(_metadata.classification, `Connection ${connection.id} classification`);
        }
        if (_metadata.citations !== undefined) {
            _edgeRecord.citations = copyFact(_metadata.citations, `Connection ${connection.id} citations`);
        }
        if (_metadata.evidence !== undefined) {
            _edgeRecord.evidence = copyFact(_metadata.evidence, `Connection ${connection.id} evidence`);
        }
        const _edge = Object.freeze(_edgeRecord);
        _edgeMap.set(_edge.id, _edge);
        _edges.push(_edge);
    }
    const _outgoing = new Map(_nodes.map((node) => [node.id, []]));
    const _incoming = new Map(_nodes.map((node) => [node.id, []]));
    for (const edge of _edges) {
        _outgoing.get(edge.from).push(edge);
        _incoming.get(edge.to).push(edge);
    }
    const _requireNode = (id) => {
        if (!_nodeMap.has(id)) {
            throw new TypeError(`Unknown semantic node: ${id}.`);
        }
        return _nodeMap.get(id);
    };
    const _chapterMap = new Map();
    if (!Array.isArray(chapters) || chapters.length > 5) {
        throw new TypeError('A diagram supports at most five chapters.');
    }
    const _chapters = chapters.map((chapter) => {
        requireIdentity(chapter?.id, 'Chapter');
        requireText(chapter.label, `Chapter ${chapter.id} label`);
        if (_chapterMap.has(chapter.id)) {
            throw new TypeError(`Duplicate chapter ID: ${chapter.id}.`);
        }
        if (!Array.isArray(chapter.stops) || !chapter.stops.length || new Set(chapter.stops).size !== chapter.stops.length) {
            throw new TypeError(`Chapter ${chapter.id} requires non-empty, unique ordered node stops.`);
        }
        chapter.stops.forEach(_requireNode);
        if (chapter.note !== undefined && typeof chapter.note !== 'string') {
            throw new TypeError(`Chapter ${chapter.id} note must be text.`);
        }
        const _chapter = Object.freeze({ id: chapter.id, label: chapter.label, stops: freezeList(chapter.stops), ...(chapter.note === undefined ? {} : { note: chapter.note }) });
        _chapterMap.set(_chapter.id, _chapter);
        return _chapter;
    });
    const _hasChanges = _nodes.some((node) => node.change !== undefined) || _edges.some((edge) => edge.change !== undefined);
    const _classifyStop = (from, to) => {
        _requireNode(from);
        _requireNode(to);
        const _matching = _edges.filter((edge) => (edge.from === from && edge.to === to) || (edge.from === to && edge.to === from));
        return Object.freeze({
            from,
            to,
            kind: !_matching.length ? 'grouped' : _matching.length > 1 ? 'multiple' : _matching[0].from === from ? 'forward' : 'reverse',
            edges: freezeList(_matching.map((edge) => Object.freeze({ edge, direction: edge.from === from ? 'normal' : 'reverse' })))
        });
    };
    const _reach = (origin, direction = 'downstream') => {
        _requireNode(origin);
        if (!['upstream', 'downstream'].includes(direction)) {
            throw new TypeError(`Unknown reach direction: ${direction}.`);
        }
        const _foundNodes = new Set([origin]);
        const _foundEdges = new Set();
        const _queue = [origin];
        for (let i = 0; i < _queue.length; i++) {
            for (const edge of (direction === 'downstream' ? _outgoing : _incoming).get(_queue[i])) {
                _foundEdges.add(edge.id);
                const _next = direction === 'downstream' ? edge.to : edge.from;
                if (!_foundNodes.has(_next)) {
                    _foundNodes.add(_next);
                    _queue.push(_next);
                }
            }
        }
        return readonlyResult(
            _nodes.filter((node) => _foundNodes.has(node.id)),
            _edges.filter((edge) => _foundEdges.has(edge.id)),
            { origin, direction }
        );
    };
    return Object.freeze({
        type,
        hasChanges: _hasChanges,
        nodes: freezeList(_nodes),
        edges: freezeList(_edges),
        // Exposed maps are copies: accidental caller mutations cannot corrupt queries.
        nodeById: new Map(_nodeMap),
        edgeById: new Map(_edgeMap),
        chapters: freezeList(_chapters),
        search(query) {
            if (typeof query !== 'string') {
                throw new TypeError('Search query must be text.');
            }
            const _terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
            return freezeList(
                _nodes.filter((node) => {
                    const _text = searchText(node).toLowerCase();
                    return _terms.every((term) => _text.includes(term));
                })
            );
        },
        direct(id) {
            _requireNode(id);
            const _touching = _edges.filter((edge) => edge.from === id || edge.to === id);
            const _peerIds = new Set(_touching.flatMap((edge) => [edge.from, edge.to]));
            _peerIds.delete(id);
            return Object.freeze({
                incoming: freezeList(_incoming.get(id).filter((edge) => edge.from !== id)),
                outgoing: freezeList(_outgoing.get(id).filter((edge) => edge.to !== id)),
                loops: freezeList(_outgoing.get(id).filter((edge) => edge.to === id)),
                edges: freezeList(_touching),
                peers: freezeList(_nodes.filter((node) => _peerIds.has(node.id)))
            });
        },
        reach: _reach,
        route(source, target) {
            _requireNode(source);
            _requireNode(target);
            const _visited = new Set([source]);
            const _queue = [source];
            const _predecessors = new Map();
            for (let i = 0; i < _queue.length && !_visited.has(target); i++) {
                for (const edge of _outgoing.get(_queue[i])) {
                    if (!_visited.has(edge.to)) {
                        _visited.add(edge.to);
                        _predecessors.set(edge.to, edge);
                        _queue.push(edge.to);
                    }
                }
            }
            if (!_visited.has(target)) {
                return null;
            }
            const _path = [];
            let _current = target;
            while (_current !== source) {
                const _edge = _predecessors.get(_current);
                _path.push(_edge);
                _current = _edge.from;
            }
            _path.reverse();
            return readonlyResult([_nodeMap.get(source), ..._path.map((edge) => _nodeMap.get(edge.to))], _path, { source, target });
        },
        lens(kinds) {
            if (type === 'sequence') {
                throw new TypeError('Sequence legend variants are not participant-kind lenses.');
            }
            if (!Array.isArray(kinds) || !kinds.length || kinds.length > 2 || new Set(kinds).size !== kinds.length || kinds.some((kind) => !_kinds.includes(kind))) {
                throw new TypeError('A lens requires one or two distinct supported node kinds.');
            }
            const _selected = _nodes.filter((node) => kinds.includes(node.kind));
            const _selectedIds = new Set(_selected.map((node) => node.id));
            const _matching = _edges.filter((edge) => (kinds.length === 1 ? _selectedIds.has(edge.from) || _selectedIds.has(edge.to) : (_nodeMap.get(edge.from).kind === kinds[0] && _nodeMap.get(edge.to).kind === kinds[1]) || (_nodeMap.get(edge.from).kind === kinds[1] && _nodeMap.get(edge.to).kind === kinds[0])));
            const _peerIds = new Set(_matching.flatMap((edge) => [edge.from, edge.to]).filter((id) => !_selectedIds.has(id)));
            const _peers = _nodes.filter((node) => _peerIds.has(node.id));
            const _directions = new Map();
            for (const edge of _matching) {
                const _from = _nodeMap.get(edge.from).kind;
                const _to = _nodeMap.get(edge.to).kind;
                const _key = `${_from}:${_to}`;
                const _previous = _directions.get(_key);
                _directions.set(_key, { from: _from, to: _to, count: (_previous?.count ?? 0) + 1 });
            }
            return readonlyResult(_selected, _matching, { kinds: freezeList(kinds), peerIds: freezeList(_peers.map((node) => node.id)), peers: freezeList(_peers), directions: freezeList([..._directions.values()].map(Object.freeze)) });
        },
        classifyStop: _classifyStop,
        legend(mode = 'auto', overrides = {}) {
            if (!['auto', 'all', 'hidden'].includes(mode)) {
                throw new TypeError(`Unknown legend mode: ${mode}.`);
            }
            if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
                throw new TypeError('Legend overrides must be an object.');
            }
            if (_hasChanges) {
                for (const [key, value] of Object.entries(overrides)) {
                    if (!changeStates.includes(key)) {
                        throw new TypeError(`Unknown change legend key: ${key}.`);
                    }
                    if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some((property) => !['label', 'visible'].includes(property))) {
                        throw new TypeError(`Legend ${key} override supports label and visible only.`);
                    }
                }
                if (mode === 'hidden') {
                    return freezeList([]);
                }
                return freezeList(
                    changeStates.flatMap((key) => {
                        const _count = _nodes.filter((node) => (node.change ?? 'unchanged') === key).length + _edges.filter((edge) => (edge.change ?? 'unchanged') === key).length;
                        const _override = overrides[key];
                        if (_override?.visible === false || (mode === 'auto' && !_count && _override?.visible !== true)) {
                            return [];
                        }
                        return [Object.freeze({ key, label: _override?.label ?? legendLabels[key], count: _count, category: 'change', interactive: false })];
                    })
                );
            }
            const _keys = type === 'sequence' ? ['emphasis', 'return', 'security', 'dashed', 'default'] : type === 'dataflow' ? ['emphasis', 'security', 'dashed', 'database', 'default'] : type === 'erd' ? ['pk', 'fk', 'uk', 'one', 'many', 'optional'] : type === 'class' ? ['inheritance', 'realization', 'composition', 'aggregation', 'association', 'dependency'] : _kinds;
            for (const [key, value] of Object.entries(overrides)) {
                if (!_keys.includes(key)) {
                    throw new TypeError(`Unknown ${type} legend key: ${key}.`);
                }
                if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some((property) => !['label', 'visible'].includes(property))) {
                    throw new TypeError(`Legend ${key} override supports label and visible only.`);
                }
                if (value.label !== undefined) {
                    requireText(value.label, `Legend ${key} label`);
                }
                if (value.visible !== undefined && typeof value.visible !== 'boolean') {
                    throw new TypeError(`Legend ${key} visibility must be boolean.`);
                }
            }
            if (mode === 'hidden') {
                return freezeList([]);
            }
            if (type === 'waterfall' && mode === 'auto' && !Object.keys(overrides).length && _nodes.some((node) => typeof node.service === 'string' && node.service.trim())) {
                const _serviceGroups = new Map();
                let _errorCount = 0;
                let _openCount = 0;
                for (const node of _nodes) {
                    if (node.status === 'error' || node.kind === 'critical') {
                        _errorCount += 1;
                    } else if (node.status === 'incomplete' || node.open === true) {
                        _openCount += 1;
                    } else if (typeof node.service === 'string' && node.service.trim()) {
                        const _svc = node.service.trim();
                        const _prev = _serviceGroups.get(_svc);
                        if (_prev) {
                            _prev.count += 1;
                        } else {
                            _serviceGroups.set(_svc, {
                                key: _svc,
                                label: _svc,
                                count: 1,
                                serviceIndex: Number.isInteger(node.serviceIndex) ? node.serviceIndex : undefined
                            });
                        }
                    }
                }
                const _svcEntries = [..._serviceGroups.values()].map((item) =>
                    Object.freeze({
                        key: item.key,
                        label: item.label,
                        count: item.count,
                        ...(item.serviceIndex !== undefined ? { serviceIndex: item.serviceIndex } : {}),
                        category: 'service',
                        interactive: false
                    })
                );
                if (_errorCount > 0) {
                    _svcEntries.push(Object.freeze({ key: 'error', label: 'Error / critical', count: _errorCount, category: 'status', interactive: false }));
                }
                if (_openCount > 0) {
                    _svcEntries.push(Object.freeze({ key: 'incomplete', label: 'In progress', count: _openCount, category: 'status', interactive: false }));
                }
                return freezeList(_svcEntries);
            }
            const _erdEdgeHas = (edge, target) => {
                const _v = edge.variant || '';
                const _from = edge.fromCardinality;
                const _to = edge.toCardinality;
                if (target === 'one') {
                    return _from === 'one' || _to === 'one' || _v === 'one-to-one' || _v === 'one-to-many' || _v === 'many-to-one' || _v === 'identifying' || _v === 'non-identifying';
                }
                if (target === 'many') {
                    return _from === 'many' || _to === 'many' || _v === 'one-to-many' || _v === 'many-to-one' || _v === 'many-to-many' || _v === 'identifying' || _v === 'non-identifying';
                }
                if (target === 'optional') {
                    return Boolean(edge.fromOptional || edge.toOptional || _v === 'non-identifying' || edge.identifying === false);
                }
                return false;
            };
            const _entries = _keys.flatMap((key) => {
                let _category = 'node';
                let _count = 0;
                if (type === 'erd') {
                    if (['pk', 'fk', 'uk'].includes(key)) {
                        _category = 'key';
                        for (const node of _nodes) {
                            for (const attr of node.attributes ?? []) {
                                const _attrKeys = Array.isArray(attr?.key) ? attr.key : attr?.key ? [attr.key] : [];
                                if (_attrKeys.some((k) => String(k).toLowerCase() === key)) {
                                    _count += 1;
                                }
                            }
                        }
                    } else {
                        _category = 'relationship';
                        _count = _edges.filter((edge) => _erdEdgeHas(edge, key)).length;
                    }
                } else if (type === 'class') {
                    _category = 'relationship';
                    _count = _edges.filter((edge) => edge.variant === key).length;
                } else {
                    _category = type === 'sequence' || (type === 'dataflow' && key !== 'database') ? 'relationship' : 'node';
                    _count = _category === 'relationship' ? _edges.filter((edge) => edge.variant === key).length : _nodes.filter((node) => node.kind === key).length;
                }
                const _override = overrides[key];
                if (_override?.visible === false || (mode === 'auto' && !_count && _override?.visible !== true)) {
                    return [];
                }
                return [Object.freeze({ key, label: _override?.label ?? legendLabels[key], count: _count, category: _category, interactive: _category === 'node' && _count > 0 })];
            });
            if (type === 'timeline' && mode === 'auto' && !Object.keys(overrides).length && _entries.length <= 1) {
                return freezeList([]);
            }
            return freezeList(_entries);
        },
        chapterDelta(from, to) {
            const _previous = from === null || from === undefined ? undefined : _chapterMap.get(from);
            const _next = _chapterMap.get(to);
            if ((from !== null && from !== undefined && !_previous) || !_next) {
                throw new TypeError('Chapter delta requires current chapter IDs.');
            }
            const _before = new Set(_previous?.stops ?? []);
            const _after = new Set(_next.stops);
            return Object.freeze({
                retained: freezeList(_next.stops.filter((id) => _before.has(id))),
                entering: freezeList(_next.stops.filter((id) => !_before.has(id))),
                leaving: freezeList([..._before].filter((id) => !_after.has(id)))
            });
        }
    });
}
