import { buildSemanticIndex } from './semantics.mjs';

const sourcePin = '3383334';
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const dictionary = (value) => value && Object.getPrototypeOf(value) === Object.prototype;
const pixels = (value) => {
    if (value === 0) {
        return 0;
    }
    if (typeof value !== 'string') {
        return undefined;
    }
    if (/^-?(?:\d+\.?\d*|\.\d+)px$/.test(value)) {
        return Number.parseFloat(value);
    }
    if (/^-?(?:\d+\.?\d*|\.\d+)rem$/.test(value)) {
        return Number.parseFloat(value) * 16;
    }
    return undefined;
};
const hasTransform = (style) => ['transform', 'translate', 'rotate', 'scale', 'zoom'].some((key) => style?.[key] !== undefined && !['none', '1', 1].includes(style[key]));
const plainText = (definition) => (typeof definition.cap === 'string' ? definition.cap.trim() : '');

// Work limits are validation limits, never permission to omit authored facts.
export const nativeAuthoringLimits = Object.freeze({
    components: 4096,
    connections: 2048,
    nesting: 48,
    staticValues: 50000,
    staticTextCharacters: 1048576,
    labelWork: 250000,
    relationAssertions: 512,
    pathWork: 250000,
    rowComparisons: 100000,
    spacingExamples: 100
});

function boundedSource(diagram, options) {
    const _enforce = (name, observed) => {
        if (observed > nativeAuthoringLimits[name]) {
            const _error = new RangeError(`Native source inspection exceeds the ${name} limit; no complete result was produced.`);
            _error.sourceLimit = { name, maximum: nativeAuthoringLimits[name], observed };
            throw _error;
        }
    };
    const _read = (object, key) => {
        const _descriptor = Object.getOwnPropertyDescriptor(object, key);
        if (_descriptor && !own(_descriptor, 'value')) {
            const _error = new TypeError('Native source inspection requires static data properties; accessors were not invoked.');
            _error.sourceLimit = { name: 'static-data', property: key };
            throw _error;
        }
        return _descriptor?.value;
    };
    if (!dictionary(diagram)) {
        throw new TypeError('Native source inspection requires a static diagram object.');
    }
    _read(diagram, 'type');
    const _canvas = _read(diagram, 'canvas');
    const _connections = _read(diagram, 'connections');
    const _facts = [
        { value: options, depth: 0 },
        { value: _read(diagram, 'chapters'), depth: 0 }
    ];
    const _pending = [{ definition: _canvas, ancestors: [] }];
    const _components = [];
    const _seen = new Set();
    _enforce('connections', Array.isArray(_connections) ? _connections.length : 0);
    while (_pending.length) {
        const { definition, ancestors } = _pending.pop();
        _enforce('nesting', ancestors.length);
        if (!dictionary(definition) || _seen.has(definition)) {
            throw new TypeError('Native source inspection requires unreused, acyclic component objects.');
        }
        _seen.add(definition);
        _components.push({ definition, ancestors });
        _enforce('components', _components.length);
        for (const key of ['id', 'archify', 'cap', 'attrs', 'style']) {
            _facts.push({ value: _read(definition, key), depth: 0 });
        }
        const _children = _read(definition, 'components') ?? [];
        if (!Array.isArray(_children)) {
            throw new TypeError('Native source inspection requires static components arrays.');
        }
        _enforce('components', _components.length + _pending.length + _children.length);
        for (let i = _children.length - 1; i >= 0; i--) {
            _pending.push({ definition: _read(_children, String(i)), ancestors: [...ancestors, definition] });
        }
    }
    for (const connection of Array.isArray(_connections) ? _connections : []) {
        if (!dictionary(connection)) {
            throw new TypeError('Native source inspection requires static connection objects.');
        }
        for (const key of ['id', 'from', 'to', 'label', 'labelTarget', 'archify', 'type']) {
            _facts.push({ value: _read(connection, key), depth: 0 });
        }
    }
    let _values = 0;
    let _characters = 0;
    while (_facts.length) {
        const { value, depth } = _facts.pop();
        _enforce('staticValues', ++_values);
        _enforce('nesting', depth);
        if (typeof value === 'string') {
            _characters += value.length;
            _enforce('staticTextCharacters', _characters);
        } else if (value && (Array.isArray(value) || dictionary(value))) {
            if (Array.isArray(value)) {
                _enforce('staticValues', _values + _facts.length + value.length);
            }
            const _keys = Object.getOwnPropertyNames(value);
            _enforce('staticValues', _values + _facts.length + _keys.length);
            for (const key of _keys) {
                _characters += key.length;
                _enforce('staticTextCharacters', _characters);
                _facts.push({ value: _read(value, key), depth: depth + 1 });
            }
        } else if (value && typeof value === 'object') {
            const _error = new TypeError('Native source inspection cannot certify non-plain fact, style or attribute objects.');
            _error.sourceLimit = { name: 'static-data' };
            throw _error;
        }
    }
    // A labelTarget may repeatedly expand an entire native subtree in the index.
    const _textWork = new Map();
    const _labelWorkById = new Map();
    for (let i = _components.length - 1; i >= 0; i--) {
        const { definition } = _components[i];
        const _work = 1 + (typeof definition.cap === 'string' ? definition.cap.length : 0) + (definition.components ?? []).reduce((total, child) => total + _textWork.get(child), 0);
        _textWork.set(definition, _work);
        if (definition.id) {
            _labelWorkById.set(`#${definition.id}`, _work);
        }
    }
    let _labelWork = 0;
    for (const connection of Array.isArray(_connections) ? _connections : []) {
        _labelWork += _labelWorkById.get(connection.labelTarget) ?? 0;
        _enforce('labelWork', _labelWork);
    }
    return _components;
}

/** Validates authored native facts; measured browser geometry remains a separate gate. */
export function inspectNativeAuthoring(diagram, options = {}) {
    const _checks = [];
    const _diagnostics = [];
    const _derived = {};
    const _add = (id, status, message, evidence = {}) => {
        _checks.push({ id, status, message, evidence });
        if (status === 'failed' || status === 'incomplete') {
            _diagnostics.push({ code: id, severity: status === 'failed' ? 'error' : 'limitation', message, evidence });
        }
    };
    const _finish = () => ({
        scope: 'native-authoring-only',
        upstream: sourcePin,
        status: _checks.some((check) => check.status === 'failed') ? 'failed' : _checks.some((check) => check.status === 'incomplete') ? 'incomplete' : 'passed',
        complete: !_checks.some((check) => ['failed', 'incomplete'].includes(check.status)),
        checks: _checks,
        diagnostics: _diagnostics,
        derived: _derived,
        sourceLimits: nativeAuthoringLimits,
        limits: ['This receipt does not certify browser geometry, text fit, route clearance, canonical exports or perceptual quality.', 'Repository evidence, deployment ownership, brand provenance and domain completeness require their owning validation or source review.', 'Native source-coordinate checks accept direct-child absolute pixel/rem boxes only; CSS layout and transformed or nested coordinates require rendered measurements.']
    });
    let _index;
    let _source;
    try {
        _source = boundedSource(diagram, options);
        if (typeof diagram.type !== 'string') {
            throw new TypeError('Native authoring checks require an explicit diagram type.');
        }
        _index = buildSemanticIndex(diagram?.canvas, diagram?.connections, diagram?.chapters ?? [], { type: diagram?.type });
        _add('native/topology', 'passed', 'Native facts, exact connections and curated stops resolve.', { nodes: _index.nodes.length, connections: _index.edges.length });
    } catch (error) {
        _add(error.sourceLimit ? 'native/source-budget' : 'native/topology', error.sourceLimit ? 'incomplete' : 'failed', error.message, error.sourceLimit ?? {});
        return _finish();
    }
    if (!dictionary(options)) {
        _add('native/check-options', 'failed', 'Authoring check options must be an object.');
        return _finish();
    }
    if (!_index.nodes.length) {
        _add('native/semantic-entities', 'failed', 'The diagram contains no native semantic entities.');
    }
    const _allowedOptionKeys = ['workflow', 'sequence', 'deployment', 'erd', 'class', 'tree', 'timeline', 'waterfall'];
    for (const key of Object.keys(options)) {
        if (!_allowedOptionKeys.includes(key)) {
            _add('native/unsupported-check', 'incomplete', `No native source checker implements ${key}; the requested constraint was not validated.`, { option: key });
        } else if (key === 'deployment' && diagram.type !== 'architecture') {
            _add('native/check-type', 'failed', `deployment constraints cannot validate a ${diagram.type} diagram.`);
        } else if (key !== 'deployment' && key !== diagram.type) {
            _add('native/check-type', 'failed', `${key} constraints cannot validate a ${diagram.type} diagram.`);
        }
    }
    const _native = new Map();
    const _parents = new Map();
    const _components = _source.map(({ definition }) => definition);
    for (const { definition, ancestors } of _source) {
        if (definition.id) {
            _native.set(definition.id, definition);
            _parents.set(definition.id, ancestors);
        }
    }
    const _knownNodes = (values, subject, minimum = 0) => {
        if (!Array.isArray(values) || values.length < minimum || new Set(values).size !== values.length || values.some((id) => !_index.nodeById.has(id))) {
            _add(subject, 'failed', 'Constraint requires distinct existing semantic node IDs.', { requested: values, known: _index.nodes.map((node) => node.id) });
            return false;
        }
        return true;
    };
    const _checkRelations = (relations, subject, predicate, path = false) => {
        if (!Array.isArray(relations)) {
            _add(subject, 'failed', 'Relationship constraints must be an array.');
            return;
        }
        if (relations.length > nativeAuthoringLimits.relationAssertions) {
            _add(subject, 'incomplete', 'Relationship assertions exceed the bounded source-check count; they were not partially accepted.', { maximum: nativeAuthoringLimits.relationAssertions, requested: relations.length });
            return;
        }
        const _unknown = relations.filter((relation) => !dictionary(relation) || Object.keys(relation).some((key) => !['from', 'to'].includes(key)) || !_index.nodeById.has(relation.from) || !_index.nodeById.has(relation.to));
        if (_unknown.length) {
            _add(subject, 'failed', 'Relationship constraints require exact from/to semantic IDs from the native diagram.', { invalid: _unknown });
            return;
        }
        const _work = relations.length * (2 * _index.nodes.length + _index.edges.length);
        if (path && _work > nativeAuthoringLimits.pathWork) {
            _add(subject, 'incomplete', 'Directed path assertions exceed the conservative traversal-work budget; no reachability result was guessed.', { maximum: nativeAuthoringLimits.pathWork, estimatedWork: _work, requested: relations.length });
            return;
        }
        const _missing = relations.filter((relation) => !predicate(relation));
        _add(subject, _missing.length ? 'failed' : 'passed', _missing.length ? 'Authored directed relationships do not satisfy the supplied constraint. Restore the facts instead of weakening the check.' : 'The supplied directed relationship constraints hold.', { missing: _missing, checked: relations.length });
    };
    const _sourceRect = (definition) => {
        const _style = definition?.style ?? {};
        if (!definition?.id || _parents.get(definition.id)?.length !== 1 || _parents.get(definition.id)[0] !== diagram.canvas || _style.position !== 'absolute' || hasTransform(_style) || hasTransform(diagram.canvas.style)) {
            return undefined;
        }
        if (_style.boxSizing === 'content-box' || Object.keys(_style).some((key) => /^(min|max)(Width|Height)$|^inset/.test(key) || (/^margin/.test(key) && (!['string', 'number'].includes(typeof _style[key]) || !/^(?:0(?:px)?)(?:\s+0(?:px)?){0,3}$/.test(String(_style[key])))))) {
            return undefined;
        }
        const [left, top, width, height] = ['left', 'top', 'width', 'height'].map((key) => pixels(_style[key]));
        if ([left, top, width, height].some((value) => value === undefined || !Number.isFinite(value)) || width < 0 || height < 0) {
            return undefined;
        }
        const _box = { left: left, top: top, width: width, height: height, right: left + width, bottom: top + height, x: left + width / 2, y: top + height / 2 };
        return Object.values(_box).every(Number.isFinite) ? _box : undefined;
    };
    if (diagram.type === 'workflow') {
        const _policy = options.workflow ?? {};
        if (!dictionary(_policy)) {
            _add('workflow/check-options', 'failed', 'Workflow constraints must be an object.');
            return _finish();
        }
        for (const key of Object.keys(_policy)) {
            if (!['allowedRoots', 'allowedTerminals', 'requiredEdges', 'requiredPaths', 'mainPath'].includes(key)) {
                _add('workflow/unsupported-check', 'incomplete', `Workflow constraint ${key} is not implemented.`, { option: key });
            }
        }
        const _degree = new Map(_index.nodes.map((node) => [node.id, { incoming: 0, outgoing: 0 }]));
        const _directed = new Set();
        for (const edge of _index.edges) {
            _degree.get(edge.from).outgoing++;
            _degree.get(edge.to).incoming++;
            _directed.add(`${edge.from}:${edge.to}`);
        }
        for (const [key, direction] of [
            ['allowedRoots', 'incoming'],
            ['allowedTerminals', 'outgoing']
        ]) {
            const _subject = `workflow/${key}`;
            if (!own(_policy, key)) {
                _add(_subject, 'not-requested', 'No domain allow-list was supplied.');
            } else if (_knownNodes(_policy[key], _subject)) {
                const _actual = _index.nodes.filter((node) => _degree.get(node.id)[direction] === 0).map((node) => node.id);
                const _allowed = new Set(_policy[key]);
                const _unexpected = _actual.filter((id) => !_allowed.has(id));
                _add(_subject, _unexpected.length ? 'failed' : 'passed', _unexpected.length ? 'A zero-degree node falls outside the complete supplied allow-list.' : 'All zero-degree nodes are allowed.', { actual: _actual, unexpected: _unexpected });
            }
        }
        for (const key of ['requiredEdges', 'requiredPaths']) {
            if (!own(_policy, key)) {
                _add(`workflow/${key}`, 'not-requested', 'No mandatory domain relationships were supplied.');
            } else {
                _checkRelations(_policy[key], `workflow/${key}`, ({ from, to }) => (key === 'requiredEdges' ? _directed.has(`${from}:${to}`) : _index.route(from, to) !== null), key === 'requiredPaths');
            }
        }
        if (!own(_policy, 'mainPath')) {
            _add('workflow/main-path', 'not-requested', 'No main-path assertion was supplied.');
        } else if (_knownNodes(_policy.mainPath, 'workflow/main-path', 2)) {
            _checkRelations(
                _policy.mainPath.slice(1).map((to, i) => ({ from: _policy.mainPath[i], to })),
                'workflow/main-path',
                ({ from, to }) => _directed.has(`${from}:${to}`)
            );
        }
        const _lanes = _components.filter((component) => component.attrs?.['data-archify-lane'] !== undefined);
        if (!_lanes.length) {
            _add('workflow/ownership-lanes', 'incomplete', 'No named native ownership-lane containers are marked; ownership was not inferred from position or text.');
        } else {
            const _invalidLanes = _lanes.filter((lane) => !lane.id || typeof lane.attrs['data-archify-lane'] !== 'string' || !lane.attrs['data-archify-lane'].trim() || !(lane.components ?? []).some((child) => plainText(child) === lane.attrs['data-archify-lane'].trim()));
            const _laneSet = new Set(_lanes);
            const _laneWraps = new Map(
                _lanes.map((lane) => [
                    lane.id,
                    new Set(
                        String(lane.attrs?.['data-archify-wraps'] ?? '')
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                    )
                ])
            );
            const _containsRect = (outer, inner) => inner.left >= outer.left - 2 && inner.right <= outer.right + 2 && inner.top >= outer.top - 2 && inner.bottom <= outer.bottom + 2;
            const _owners = _index.nodes.map((node) => {
                const _domLanes = (_parents.get(node.nativeId) ?? []).filter((parent) => _laneSet.has(parent)).map((parent) => parent.id);
                if (_domLanes.length) {
                    return { node: node.id, lanes: _domLanes };
                }
                const _nodeBox = _sourceRect(_native.get(node.nativeId));
                const _flatLanes = _lanes
                    .filter((lane) => {
                        const _wrapped = _laneWraps.get(lane.id);
                        const _laneName = typeof lane.attrs?.['data-archify-lane'] === 'string' ? lane.attrs['data-archify-lane'].trim() : '';
                        const _declared = _wrapped?.has(node.id) || _wrapped?.has(node.nativeId) || (typeof node.lane === 'string' && (node.lane === lane.id || node.lane === _laneName));
                        if (!_declared) {
                            return false;
                        }
                        const _laneBox = _sourceRect(lane);
                        return !_nodeBox || !_laneBox || _containsRect(_laneBox, _nodeBox);
                    })
                    .map((lane) => lane.id);
                return { node: node.id, lanes: _flatLanes };
            });
            const _unowned = _owners.filter(({ lanes }) => lanes.length !== 1);
            const _occupied = new Set(_owners.flatMap(({ lanes }) => lanes));
            const _empty = _lanes.filter((lane) => !_occupied.has(lane.id)).map((lane) => lane.id);
            _add('workflow/ownership-lanes', _invalidLanes.length || _unowned.length || _empty.length ? 'failed' : 'passed', 'Every step must belong to one named native lane, and every lane must contain steps.', { invalidLaneIds: _invalidLanes.map((lane) => lane.id), unownedOrAmbiguous: _unowned, emptyLaneIds: _empty });
            _derived.owners = _owners;
        }
    }
    if (['dataflow', 'lifecycle', 'sequence'].includes(diagram.type)) {
        const _missing = _index.edges.filter((edge) => !edge.label.trim()).map((edge) => edge.id);
        _add(`${diagram.type}/relationship-labels`, _missing.length ? 'failed' : 'passed', diagram.type === 'lifecycle' ? 'Transitions require authored event labels; event truth still requires source review.' : 'Every message or flow requires a native authored label.', { missing: _missing });
    }
    if (diagram.type === 'sequence') {
        const _policy = options.sequence ?? {};
        if (!dictionary(_policy)) {
            _add('sequence/check-options', 'failed', 'Sequence constraints must be an object.');
            return _finish();
        }
        for (const key of Object.keys(_policy)) {
            if (key !== 'expectedOrder') {
                _add('sequence/unsupported-check', 'incomplete', `Sequence constraint ${key} is not implemented.`, { option: key });
            }
        }
        _add('sequence/participants-and-messages', _index.nodes.length < 2 || !_index.edges.length ? 'failed' : 'passed', 'A sequence requires at least two native participants and one message.', { participants: _index.nodes.length, messages: _index.edges.length });
        const _portFailures = [];
        const _rows = [];
        const _unresolved = [];
        for (const edge of _index.edges) {
            const _from = _native.get(edge.fromSelector.slice(1));
            const _to = _native.get(edge.toSelector.slice(1));
            if (_from?.archify?.participant !== edge.from || _to?.archify?.participant !== edge.to) {
                _portFailures.push(edge.id);
                continue;
            }
            const _start = _sourceRect(_from);
            const _end = _sourceRect(_to);
            if (!_start || !_end) {
                _unresolved.push(edge.id);
            } else {
                _rows.push({ id: edge.id, from: edge.from, to: edge.to, y: _start.y, endY: _end.y, left: Math.min(_start.x, _end.x), right: Math.max(_start.x, _end.x) });
            }
        }
        _add('sequence/participant-ports', _portFailures.length ? 'failed' : 'passed', 'Messages attach to native ports with explicit semantic participant identity.', { invalid: _portFailures });
        const _missingRows = [..._portFailures, ..._unresolved];
        _add('sequence/source-coordinates', _missingRows.length ? 'incomplete' : 'passed', _missingRows.length ? 'Some native port positions or identities are unresolved; no coordinates were guessed.' : 'Message coordinates derive from direct native absolute pixel ports.', { unresolved: _missingRows });
        _derived.messageRows = [..._rows].sort((left, right) => left.y - right.y);
        const _wrongRows = _rows.filter((row) => (row.from === row.to ? row.endY < row.y : Math.abs(row.endY - row.y) > 0.01));
        _add('sequence/message-rows', _wrongRows.length ? 'failed' : _missingRows.length ? 'incomplete' : 'passed', 'Cross-participant message endpoints share a time row; a self-call cannot end earlier than it starts.', { invalid: _wrongRows });
        const _tight = [];
        let _comparisons = 0;
        let _tooClose = 0;
        let _spacingExhausted = false;
        spacing: for (let i = 0; i < _derived.messageRows.length; i++) {
            for (let j = i + 1; j < _derived.messageRows.length; j++) {
                const _first = _derived.messageRows[i];
                const _second = _derived.messageRows[j];
                if (_second.y - _first.y >= 28) {
                    break;
                }
                if (_comparisons >= nativeAuthoringLimits.rowComparisons) {
                    _spacingExhausted = true;
                    break spacing;
                }
                _comparisons++;
                if (Math.min(_first.right, _second.right) > Math.max(_first.left, _second.left)) {
                    _tooClose++;
                    if (_tight.length < nativeAuthoringLimits.spacingExamples) {
                        _tight.push({ first: _first.id, second: _second.id, sourceDistance: _second.y - _first.y });
                    }
                }
            }
        }
        const _selfCalls = _rows.filter((row) => row.from === row.to).map((row) => row.id);
        _add('sequence/spacing-work', _spacingExhausted ? 'incomplete' : 'passed', _spacingExhausted ? 'The bounded time-row sweep stopped before checking every nearby pair; remaining spacing is unresolved.' : 'All source-row pairs within the spacing window were inspected.', { comparisons: _comparisons, maximum: nativeAuthoringLimits.rowComparisons });
        _add('sequence/source-row-spacing', _tooClose ? 'failed' : _spacingExhausted || _missingRows.length || _selfCalls.length ? 'incomplete' : 'passed', 'Messages sharing horizontal source space require at least 28px between time rows; self-call extents and measured label clearance require native path inspection.', { tooClose: _tight, omittedKnownExamples: _tooClose - _tight.length, selfCallsRequiringPaths: _selfCalls });
        const _height = pixels(diagram.canvas.style?.height);
        const _headers = _index.nodes.map((node) => ({ id: node.id, box: _sourceRect(_native.get(node.nativeId)) }));
        if (!Number.isFinite(_height) || !_headers.length || _headers.some(({ box }) => !box)) {
            _add('sequence/source-timeline-bounds', 'incomplete', 'Participant headers or canvas bounds require browser measurements.');
        } else {
            const _headerBottom = Math.max(..._headers.map(({ box }) => box.bottom));
            const _outside = _rows.filter((row) => Math.min(row.y, row.endY) <= _headerBottom || Math.max(row.y, row.endY) >= _height);
            _add('sequence/source-timeline-bounds', _outside.length ? 'failed' : _missingRows.length ? 'incomplete' : 'passed', 'Native message rows lie below participant headers and inside the authored canvas.', { headerBottom: _headerBottom, canvasHeight: _height, outside: _outside });
        }
        if (!own(_policy, 'expectedOrder')) {
            _add('sequence/expected-order', 'incomplete', 'Displayed message order is reported, but no source-backed temporal order was supplied for comparison.');
        } else {
            const _expected = _policy.expectedOrder;
            if (!Array.isArray(_expected) || _expected.length !== _index.edges.length || new Set(_expected).size !== _expected.length || _expected.some((id) => !_index.edgeById.has(id))) {
                _add('sequence/expected-order', 'failed', 'Expected order must name every exact current message ID once.');
            } else {
                const _byId = new Map(_rows.map((row) => [row.id, row]));
                const _missing = _expected.filter((id) => !_byId.has(id));
                if (_missing.length) {
                    _add('sequence/expected-order', 'incomplete', 'Temporal order needs a derived native row for every expected message.', { missingRows: _missing });
                } else {
                    const _backward = _expected.slice(1).flatMap((id, i) => (_byId.get(id).y < _byId.get(_expected[i]).y ? [{ before: _expected[i], after: id }] : []));
                    const _ties = _expected.slice(1).flatMap((id, i) => (_byId.get(id).y === _byId.get(_expected[i]).y ? [{ first: _expected[i], second: id }] : []));
                    _add('sequence/expected-order', _backward.length ? 'failed' : _ties.length ? 'incomplete' : 'passed', _ties.length ? 'Same-row messages do not establish a strict before/after order.' : 'Native rows preserve the supplied temporal order.', { backward: _backward, sameRow: _ties });
                }
            }
        }
        for (const [attribute, subject] of [
            ['data-archify-activation-for', 'sequence/activation-ranges'],
            ['data-archify-segment', 'sequence/segment-ranges']
        ]) {
            const _marked = _components.filter((component) => own(component.attrs ?? {}, attribute));
            if (!_marked.length) {
                _add(subject, 'not-requested', 'No explicit native frames of this kind are annotated.');
                continue;
            }
            const _invalid = [];
            const _unmeasured = [];
            for (const component of _marked) {
                const _identity = component.attrs[attribute];
                const _box = _sourceRect(component);
                if (attribute === 'data-archify-activation-for' ? !_index.nodeById.has(_identity) : typeof _identity !== 'string' || !_identity.trim()) {
                    _invalid.push(component.id);
                } else if (pixels(component.style?.height) !== undefined && pixels(component.style.height) <= 0) {
                    _invalid.push(component.id);
                } else if (!_box || !Number.isFinite(_height)) {
                    _unmeasured.push(component.id);
                } else if (_box.height <= 0 || _box.top < 0 || _box.bottom > _height) {
                    _invalid.push(component.id);
                }
            }
            _add(subject, _invalid.length ? 'failed' : _unmeasured.length ? 'incomplete' : 'passed', 'Explicit native frames require a positive contained range and valid participant or segment identity.', { invalid: _invalid, unresolved: _unmeasured });
        }
    }
    if (diagram.type === 'architecture' && own(options, 'deployment')) {
        const _policy = options.deployment ?? {};
        if (!dictionary(_policy)) {
            _add('deployment/check-options', 'failed', 'Deployment ownership constraints must be an object.');
            return _finish();
        }
        const _boundaryKinds = new Set(['region', 'vpc', 'subnet', 'security-group', 'trust-boundary', 'zone', 'account', 'cluster']);
        const _boundaries = _components.filter((component) => component.attrs?.['data-archify-boundary'] !== undefined);
        const _invalidBoundaries = _boundaries.filter((b) => !b.id || !_boundaryKinds.has(b.attrs['data-archify-boundary']));
        _add('deployment/boundaries', !_boundaries.length || _invalidBoundaries.length ? 'failed' : 'passed', 'Deployment profile requires explicit named boundaries (region, vpc, subnet, security-group, trust-boundary, zone, account, cluster).', { count: _boundaries.length, invalid: _invalidBoundaries.map((b) => b.id || '(anonymous)') });
        const _boundarySet = new Set(_boundaries);
        const _boundaryWraps = new Map(
            _boundaries.map((b) => [
                b.id,
                new Set(
                    String(b.attrs?.['data-archify-wraps'] ?? '')
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                )
            ])
        );
        const _containsRect = (outer, inner) => inner.left >= outer.left - 2 && inner.right <= outer.right + 2 && inner.top >= outer.top - 2 && inner.bottom <= outer.bottom + 2;
        const _nodeBoundaries = new Map();
        for (const node of _index.nodes) {
            const _ancestors = (_parents.get(node.nativeId) ?? []).filter((parent) => _boundarySet.has(parent));
            if (_ancestors.length) {
                _nodeBoundaries.set(
                    node.id,
                    _ancestors.map((b) => ({ id: b.id, kind: b.attrs['data-archify-boundary'] }))
                );
                continue;
            }
            const _nodeBox = _sourceRect(_native.get(node.nativeId));
            const _declaredList = Array.isArray(node.boundaries) ? node.boundaries : [];
            const _flatMatched = _boundaries
                .filter((b) => {
                    const _wrapped = _boundaryWraps.get(b.id);
                    const _declared = _wrapped?.has(node.id) || _wrapped?.has(node.nativeId) || _declaredList.includes(b.id);
                    if (!_declared) {
                        return false;
                    }
                    const _bBox = _sourceRect(b);
                    return !_nodeBox || !_bBox || _containsRect(_bBox, _nodeBox);
                })
                .sort((a, b) => {
                    const _aBox = _sourceRect(a);
                    const _bBox = _sourceRect(b);
                    const _aArea = _aBox ? _aBox.width * _aBox.height : Infinity;
                    const _bArea = _bBox ? _bBox.width * _bBox.height : Infinity;
                    return _bArea - _aArea;
                })
                .map((b) => ({ id: b.id, kind: b.attrs['data-archify-boundary'] }));
            _nodeBoundaries.set(node.id, _flatMatched);
        }
        const _requireOwned = _policy.requireOwned !== false;
        const _unowned = _index.nodes.filter((node) => node.kind !== 'external' && !_nodeBoundaries.get(node.id).length).map((node) => node.id);
        if (_requireOwned) {
            _add('deployment/ownership', _unowned.length ? 'failed' : 'passed', 'Every non-external deployment component must sit inside an explicit ownership boundary.', { unowned: _unowned });
        }
        if (_policy.requireRegion) {
            const _noRegion = _index.nodes.filter((node) => node.kind !== 'external' && !_nodeBoundaries.get(node.id).some((b) => b.kind === 'region')).map((node) => node.id);
            _add('deployment/region', _noRegion.length ? 'failed' : 'passed', 'Every non-external component must belong to an explicit region boundary.', { missingRegion: _noRegion });
        }
        if (_policy.requireSecurityCrossing) {
            const _unsafeCrossings = _index.edges
                .filter((edge) => {
                    const _from = _index.nodeById.get(edge.from);
                    const _to = _index.nodeById.get(edge.to);
                    const _fromTop = _nodeBoundaries.get(edge.from)[0]?.id ?? 'external';
                    const _toTop = _nodeBoundaries.get(edge.to)[0]?.id ?? 'external';
                    if (_fromTop === _toTop) {
                        return false;
                    }
                    return _from.kind !== 'security' && _to.kind !== 'security' && edge.variant !== 'security';
                })
                .map((edge) => edge.id);
            _add('deployment/crossings', _unsafeCrossings.length ? 'failed' : 'passed', 'Cross-boundary relationships must pass through a security component or carry the security variant.', { unguardedCrossings: _unsafeCrossings });
        }
        _derived.deploymentBoundaries = Object.fromEntries(_nodeBoundaries);
    }
    if (diagram.type === 'erd') {
        const _missingAttrs = _index.nodes.filter((node) => !Array.isArray(node.attributes) || !node.attributes.length).map((node) => node.id);
        _add('erd/attributes', _missingAttrs.length ? 'failed' : 'passed', 'ERD entities must display their physical columns in archify.attributes rather than moving columns into cards.', { missingAttributes: _missingAttrs });
        const _colIndex = new Map(_index.nodes.map((node) => [node.id, new Set((node.attributes ?? []).map((attr) => attr?.name).filter(Boolean))]));
        const _badFks = [];
        for (const node of _index.nodes) {
            for (const attr of node.attributes ?? []) {
                const _keys = Array.isArray(attr?.key) ? attr.key : attr?.key ? [attr.key] : [];
                if (_keys.includes('fk')) {
                    const _ref = typeof attr.references === 'string' ? attr.references.split('.') : [];
                    if (_ref.length !== 2 || !_colIndex.get(_ref[0])?.has(_ref[1])) {
                        _badFks.push({ entity: node.id, column: attr.name, references: attr.references ?? null });
                    }
                }
            }
        }
        _add('erd/foreign-keys', _badFks.length ? 'failed' : 'passed', 'Every ERD foreign key column must declare references as "targetEntity.targetColumn" matching an authored entity column.', { invalidForeignKeys: _badFks });
        const _domains = new Map();
        for (const node of _index.nodes) {
            const _tag = node.domain ?? node.tag;
            if (typeof _tag === 'string' && _tag.trim()) {
                if (!_domains.has(_tag)) {
                    _domains.set(_tag, []);
                }
                _domains.get(_tag).push(node);
            }
        }
        const _allCellOwners = new Map();
        for (const node of _index.nodes) {
            if (Number.isInteger(node.row) && Number.isInteger(node.col)) {
                const _cellKey = `${node.row}:${node.col}`;
                const _tag = node.domain ?? node.tag ?? '__untagged__';
                if (!_allCellOwners.has(_cellKey)) {
                    _allCellOwners.set(_cellKey, new Set());
                }
                _allCellOwners.get(_cellKey).add(_tag);
            }
        }
        const _nonRectDomains = [];
        for (const [domainName, members] of _domains.entries()) {
            if (members.some((node) => !Number.isInteger(node.row) || !Number.isInteger(node.col))) {
                _nonRectDomains.push({ domain: domainName, reason: 'missing-grid-cell' });
                continue;
            }
            const _rows = members.map((node) => node.row);
            const _cols = members.map((node) => node.col);
            const _minRow = Math.min(..._rows);
            const _maxRow = Math.max(..._rows);
            const _minCol = Math.min(..._cols);
            const _maxCol = Math.max(..._cols);
            const _width = _maxCol - _minCol + 1;
            const _uniqueCells = new Set(members.map((node) => `${node.row}:${node.col}`));
            if (_uniqueCells.size !== members.length) {
                _nonRectDomains.push({ domain: domainName, reason: 'duplicate-grid-cell', members: members.length });
                continue;
            }
            // Bounding-box exclusivity: no node from another domain (or untagged) may occupy a cell inside [minRow..maxRow] x [minCol..maxCol].
            let _intruded = false;
            for (let r = _minRow; r <= _maxRow && !_intruded; r++) {
                for (let c = _minCol; c <= _maxCol; c++) {
                    const _owners = _allCellOwners.get(`${r}:${c}`);
                    if (_owners && [..._owners].some((owner) => owner !== domainName)) {
                        _intruded = true;
                        break;
                    }
                }
            }
            if (_intruded) {
                _nonRectDomains.push({ domain: domainName, reason: 'bounding-box-intrusion', members: members.length });
                continue;
            }
            // Contiguous row-major block: all rows before maxRow are full [minCol..maxCol], and maxRow is a contiguous left-aligned prefix [minCol..minCol+k-1].
            let _validBlock = true;
            for (let r = _minRow; r < _maxRow && _validBlock; r++) {
                for (let c = _minCol; c <= _maxCol; c++) {
                    if (!_uniqueCells.has(`${r}:${c}`)) {
                        _validBlock = false;
                        break;
                    }
                }
            }
            if (_validBlock) {
                const _lastRowCols = members
                    .filter((n) => n.row === _maxRow)
                    .map((n) => n.col)
                    .sort((a, b) => a - b);
                if (_lastRowCols.length < 1 || _lastRowCols[0] !== _minCol || _lastRowCols.some((c, i) => c !== _minCol + i)) {
                    _validBlock = false;
                }
            }
            if (!_validBlock) {
                const _area = (_maxRow - _minRow + 1) * _width;
                _nonRectDomains.push({ domain: domainName, reason: 'non-rectangular-block', area: _area, members: members.length });
            }
        }
        if (_domains.size) {
            _add('erd/domain-not-drawn', _nonRectDomains.length ? 'failed' : 'passed', 'Tagged ERD domains must occupy one exclusive contiguous block of row/col grid cells.', { invalidDomains: _nonRectDomains });
        }
    }
    if (diagram.type === 'class') {
        const _emptyTypes = _index.nodes.filter((node) => (!Array.isArray(node.attributes) || !node.attributes.length) && (!Array.isArray(node.methods) || !node.methods.length)).map((node) => node.id);
        _add('class/members', _emptyTypes.length === _index.nodes.length ? 'incomplete' : 'passed', 'Class diagrams should expose selected attributes or methods on authored types.', { memberlessTypes: _emptyTypes });
    }
    if (diagram.type === 'tree') {
        const _incomingCount = new Map(_index.nodes.map((node) => [node.id, 0]));
        const _adj = new Map(_index.nodes.map((node) => [node.id, []]));
        for (const edge of _index.edges) {
            _incomingCount.set(edge.to, (_incomingCount.get(edge.to) ?? 0) + 1);
            _adj.get(edge.from).push(edge.to);
        }
        const _multiParent = [..._incomingCount.entries()].filter(([, count]) => count > 1).map(([id]) => id);
        const _roots = [..._incomingCount.entries()].filter(([, count]) => count === 0).map(([id]) => id);
        _add('tree/single-parent', _multiParent.length || !_roots.length ? 'failed' : 'passed', 'Every tree node may have at most one parent and at least one root must exist.', { multiParent: _multiParent, roots: _roots });
        const _color = new Map();
        let _hasCycle = false;
        const _dfs = (u) => {
            _color.set(u, 1);
            for (const v of _adj.get(u) ?? []) {
                if (_color.get(v) === 1) {
                    _hasCycle = true;
                } else if (!_color.has(v)) {
                    _dfs(v);
                }
            }
            _color.set(u, 2);
        };
        for (const node of _index.nodes) {
            if (!_color.has(node.id)) {
                _dfs(node.id);
            }
        }
        _add('tree/acyclic', _hasCycle ? 'failed' : 'passed', 'Tree hierarchies must be acyclic.', { hasCycle: _hasCycle });
    }
    if (diagram.type === 'timeline') {
        const _missingTime = _index.nodes.filter((node) => node.timestamp === undefined && node.at === undefined).map((node) => node.id);
        _add('timeline/timestamps', _missingTime.length ? 'failed' : 'passed', 'Every timeline event requires a timestamp or proportional at position.', { missingTimestamp: _missingTime });
    }
    if (diagram.type === 'waterfall') {
        const _invalidSpans = _index.nodes
            .filter((node) => {
                if (typeof node.startMs !== 'number' || node.startMs < 0) {
                    return true;
                }
                if (node.open === true || node.status === 'incomplete') {
                    return node.durationMs !== undefined && (typeof node.durationMs !== 'number' || node.durationMs < 0);
                }
                return typeof node.durationMs !== 'number' || node.durationMs < 0;
            })
            .map((node) => node.id);
        const _badParents = _index.nodes.filter((node) => node.parentId !== undefined && !_index.nodeById.has(node.parentId)).map((node) => node.id);
        _add('waterfall/spans', _invalidSpans.length || _badParents.length ? 'failed' : 'passed', 'Every waterfall span requires non-negative startMs and durationMs (or incomplete/open status) and valid parentId references.', { invalidSpans: _invalidSpans, invalidParents: _badParents });
    }
    return _finish();
}
