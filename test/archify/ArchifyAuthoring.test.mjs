import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectNativeAuthoring, nativeAuthoringLimits } from '../../jam-archify/assets/native-authoring.mjs';

const semantic = (id, kind = 'backend', style = {}) => ({ type: 'container', id, archify: { id, label: id, ...(kind ? { kind } : {}) }, style });
const connection = (id, from, to, label = 'payload') => ({ id, from: `#${from}`, to: `#${to}`, label });
const lane = (id, label, components) => ({ type: 'container', id, attrs: { 'data-archify-lane': label }, components: [{ type: 'label', cap: label }, ...components] });
const workflow = (extra = []) => ({
    type: 'workflow', canvas: { type: 'container', id: 'canvas', components: [lane('owner', 'Engineering', [semantic('a'), semantic('b'), semantic('c'), ...extra])] },
    connections: [connection('ab', 'a', 'b'), connection('bc', 'b', 'c')]
});
const check = (receipt, id) => receipt.checks.find((entry) => entry.id === id);

test('workflow assertions check complete root/sink allow-lists, exact edges and directed reach without mutation', () => {
    const _diagram = workflow();
    const _options = { workflow: { allowedRoots: ['a', 'c'], allowedTerminals: ['c'], requiredEdges: [{ from: 'a', to: 'b' }], requiredPaths: [{ from: 'a', to: 'c' }], mainPath: ['a', 'b', 'c'] } };
    const _before = structuredClone({ diagram: _diagram, options: _options });
    const _result = inspectNativeAuthoring(_diagram, _options);
    assert.equal(_result.status, 'passed');
    assert.equal(_result.scope, 'native-authoring-only');
    assert.equal(_result.complete, true);
    assert.deepEqual(check(_result, 'workflow/allowedRoots').evidence.actual, ['a']);
    assert.deepEqual(_result.derived.owners, [{ node: 'a', lanes: ['owner'] }, { node: 'b', lanes: ['owner'] }, { node: 'c', lanes: ['owner'] }]);
    assert.deepEqual({ diagram: _diagram, options: _options }, _before);
    assert.ok(_result.limits.some((limit) => limit.includes('does not certify browser geometry')));
});

test('a required direct edge cannot be replaced by a transitive path or reversed relationship', () => {
    const _result = inspectNativeAuthoring(workflow(), { workflow: { requiredEdges: [{ from: 'a', to: 'c' }], requiredPaths: [{ from: 'a', to: 'c' }, { from: 'c', to: 'a' }], mainPath: ['a', 'c'] } });
    assert.equal(check(_result, 'workflow/requiredEdges').status, 'failed');
    assert.deepEqual(check(_result, 'workflow/requiredEdges').evidence.missing, [{ from: 'a', to: 'c' }]);
    assert.deepEqual(check(_result, 'workflow/requiredPaths').evidence.missing, [{ from: 'c', to: 'a' }]);
    assert.equal(check(_result, 'workflow/main-path').status, 'failed');
});

test('unexpected orphan roots/sinks fail their supplied allow-lists; unknown references are never ignored', () => {
    const _result = inspectNativeAuthoring(workflow([semantic('orphan')]), { workflow: { allowedRoots: ['a'], allowedTerminals: ['c'], requiredPaths: [{ from: 'missing', to: 'c' }] } });
    assert.deepEqual(check(_result, 'workflow/allowedRoots').evidence.unexpected, ['orphan']);
    assert.deepEqual(check(_result, 'workflow/allowedTerminals').evidence.unexpected, ['orphan']);
    assert.equal(check(_result, 'workflow/requiredPaths').status, 'failed');
    assert.equal(_result.complete, false);
});

test('cycles and self-loops are not invented roots or terminals and directed checks terminate', () => {
    const _diagram = workflow();
    _diagram.connections = [connection('ab', 'a', 'b'), connection('ba', 'b', 'a'), connection('cc', 'c', 'c')];
    const _result = inspectNativeAuthoring(_diagram, { workflow: { allowedRoots: [], allowedTerminals: [], requiredPaths: [{ from: 'b', to: 'a' }, { from: 'c', to: 'c' }] } });
    assert.equal(_result.status, 'passed');
    assert.deepEqual(check(_result, 'workflow/allowedRoots').evidence.actual, []);
    assert.deepEqual(check(_result, 'workflow/allowedTerminals').evidence.actual, []);
});

test('unknown domain constraints stay absent, and unknown requested checks remain incomplete', () => {
    const _result = inspectNativeAuthoring(workflow());
    assert.equal(check(_result, 'workflow/allowedRoots').status, 'not-requested');
    assert.equal(check(_result, 'workflow/requiredPaths').status, 'not-requested');
    const _unknown = inspectNativeAuthoring(workflow(), { workflow: { branchTruth: true } });
    assert.equal(_unknown.status, 'incomplete');
    assert.equal(check(_unknown, 'workflow/unsupported-check').status, 'incomplete');
});

test('workflow ownership is native containment with rendered lane captions, not guessed from spatial proximity', () => {
    const _missing = workflow();
    _missing.canvas.components = [semantic('a'), semantic('b'), semantic('c')];
    assert.equal(check(inspectNativeAuthoring(_missing), 'workflow/ownership-lanes').status, 'incomplete');
    const _ambiguous = workflow();
    _ambiguous.canvas.components[0].components.push(lane('nested', 'Other owner', [semantic('d')]));
    const _result = inspectNativeAuthoring(_ambiguous);
    assert.equal(check(_result, 'workflow/ownership-lanes').status, 'failed');
    assert.deepEqual(check(_result, 'workflow/ownership-lanes').evidence.unownedOrAmbiguous, [{ node: 'd', lanes: ['owner', 'nested'] }]);
    const _blank = workflow();
    _blank.canvas.components[0].components.shift();
    assert.equal(check(inspectNativeAuthoring(_blank), 'workflow/ownership-lanes').status, 'failed');
});

function sequence() {
    const _participants = [semantic('client', undefined, { position: 'absolute', left: '20px', top: '20px', width: '160px', height: '50px' }), semantic('server', undefined, { position: 'absolute', left: '320px', top: '20px', width: '160px', height: '50px' })];
    const _ports = ['first', 'second', 'third'].flatMap((id, i) => ['client', 'server'].map((participant, p) => ({
        type: 'container', id: `${id}-${participant}`, archify: { participant }, style: { position: 'absolute', left: `${99 + p * 300}px`, top: `${139 + i * 40}px`, width: '2px', height: '2px' }
    })));
    return {
        type: 'sequence',
        canvas: { type: 'container', id: 'canvas', style: { width: '500px', height: '500px' }, components: [..._participants, ..._ports] },
        connections: ['first', 'second', 'third'].map((id) => connection(id, `${id}-client`, `${id}-server`, id))
    };
}

test('sequence order derives from exact native message ports, surviving connection-array reordering', () => {
    const _diagram = sequence();
    _diagram.connections.reverse();
    const _result = inspectNativeAuthoring(_diagram, { sequence: { expectedOrder: ['first', 'second', 'third'] } });
    assert.equal(_result.status, 'passed');
    assert.deepEqual(_result.derived.messageRows.map(({ id, y }) => [id, y]), [['first', 140], ['second', 180], ['third', 220]]);
    assert.equal(check(_result, 'sequence/participant-ports').status, 'passed');
    assert.equal(check(_result, 'sequence/expected-order').status, 'passed');
});

test('sequence source checks reject backward supplied order, row mismatch, missing labels and tight overlapping messages', () => {
    const _wrongOrder = inspectNativeAuthoring(sequence(), { sequence: { expectedOrder: ['third', 'second', 'first'] } });
    assert.equal(check(_wrongOrder, 'sequence/expected-order').status, 'failed');
    const _diagram = sequence();
    _diagram.canvas.components.find(({ id }) => id === 'second-server').style.top = '200px';
    _diagram.canvas.components.find(({ id }) => id === 'third-server').style.top = '229px';
    _diagram.canvas.components.find(({ id }) => id === 'third-client').style.top = '189px';
    _diagram.connections[0].label = '';
    const _result = inspectNativeAuthoring(_diagram);
    assert.equal(check(_result, 'sequence/message-rows').status, 'failed');
    assert.equal(check(_result, 'sequence/source-row-spacing').status, 'failed');
    assert.equal(check(_result, 'sequence/relationship-labels').status, 'failed');
});

test('sequence dynamic, nested or transformed geometry is incomplete rather than guessed', () => {
    for (const change of [
        (diagram) => { diagram.canvas.components[2].style.top = 'calc(100px + 2rem)'; },
        (diagram) => { diagram.canvas.style.transform = 'scale(2)'; },
        (diagram) => { diagram.canvas.components[2].style.top = '9'.repeat(400) + 'px'; },
        (diagram) => { diagram.canvas.components[2] = { type: 'container', id: 'port-parent', components: [diagram.canvas.components[2]] }; }
    ]) {
        const _diagram = sequence();
        change(_diagram);
        const _result = inspectNativeAuthoring(_diagram, { sequence: { expectedOrder: ['first', 'second', 'third'] } });
        assert.equal(_result.status, 'incomplete');
        assert.equal(check(_result, 'sequence/source-coordinates').status, 'incomplete');
        assert.equal(check(_result, 'sequence/expected-order').status, 'incomplete');
        assert.ok(check(_result, 'sequence/expected-order').evidence.missingRows.includes('first'));
    }
    assert.equal(check(inspectNativeAuthoring(sequence()), 'sequence/expected-order').status, 'incomplete');
    const _unbounded = sequence();
    _unbounded.canvas.style.height = '9'.repeat(400) + 'px';
    assert.equal(check(inspectNativeAuthoring(_unbounded), 'sequence/source-timeline-bounds').status, 'incomplete');
    _unbounded.canvas.style = null;
    assert.equal(check(inspectNativeAuthoring(_unbounded), 'sequence/source-timeline-bounds').status, 'incomplete');
});

test('source size, depth, static facts and repeated native label expansion stop with explicit incomplete receipts', () => {
    const _cases = [
        ['components', (diagram) => { diagram.canvas.components = Array.from({ length: nativeAuthoringLimits.components }, () => ({ type: 'label', cap: 'step' })); }],
        ['connections', (diagram) => { diagram.connections = Array.from({ length: nativeAuthoringLimits.connections + 1 }, (_, i) => connection(`edge${i}`, 'a', 'b')); }],
        ['nesting', (diagram) => {
            let _child = semantic('deep');
            for (let i = 0; i < nativeAuthoringLimits.nesting; i++) {
                _child = { type: 'container', components: [_child] };
            }
            diagram.canvas.components.push(_child);
        }],
        ['staticValues', (diagram) => { diagram.canvas.components[0].components[1].archify.evidence = Array(nativeAuthoringLimits.staticValues).fill('fact'); }],
        ['staticTextCharacters', (diagram) => { diagram.canvas.components[0].components[1].archify.detail = 'x'.repeat(nativeAuthoringLimits.staticTextCharacters + 1); }],
        ['labelWork', (diagram) => {
            diagram.canvas.components.push({ type: 'label', id: 'shared-label', cap: 'x'.repeat(1000) });
            diagram.connections = Array.from({ length: 251 }, (_, i) => ({ id: `edge${i}`, from: '#a', to: '#b', labelTarget: '#shared-label' }));
        }]
    ];
    for (const [limit, change] of _cases) {
        const _diagram = workflow();
        change(_diagram);
        const _result = inspectNativeAuthoring(_diagram);
        assert.equal(_result.status, 'incomplete', limit);
        assert.equal(_result.complete, false);
        assert.equal(check(_result, 'native/source-budget').evidence.name, limit);
        assert.equal(check(_result, 'native/topology'), undefined);
    }
});

test('static source checks do not call authored hooks or accessors and accept frozen source objects', () => {
    const _diagram = sequence();
    let _calls = 0;
    _diagram.canvas.on = { ready() { _calls++; } };
    const _freeze = (value) => {
        if (value && typeof value === 'object') {
            Object.values(value).forEach(_freeze);
            Object.freeze(value);
        }
        return value;
    };
    _freeze(_diagram);
    const _options = _freeze({ sequence: { expectedOrder: ['first', 'second', 'third'] } });
    assert.equal(inspectNativeAuthoring(_diagram, _options).status, 'passed');
    assert.equal(_calls, 0);
    const _dynamic = workflow();
    Object.defineProperty(_dynamic.canvas.components[0], 'cap', { get() { _calls++; return 'computed'; } });
    const _result = inspectNativeAuthoring(_dynamic);
    assert.equal(_result.status, 'incomplete');
    assert.equal(check(_result, 'native/source-budget').evidence.name, 'static-data');
    assert.equal(_calls, 0);
    const _coercion = sequence();
    _coercion.canvas.components[2].style.margin = { toString() { _calls++; return '0px'; } };
    assert.equal(check(inspectNativeAuthoring(_coercion), 'sequence/source-coordinates').status, 'incomplete');
    assert.equal(_calls, 0);
});

test('workflow assertion count and conservative path work defer checks without truncating domain constraints', () => {
    const _tooMany = inspectNativeAuthoring(workflow(), { workflow: { requiredEdges: Array.from({ length: nativeAuthoringLimits.relationAssertions + 1 }, () => ({ from: 'a', to: 'b' })) } });
    assert.equal(check(_tooMany, 'workflow/requiredEdges').status, 'incomplete');
    const _diagram = workflow(Array.from({ length: 1000 }, (_, i) => semantic(`node${i}`)));
    const _paths = Array.from({ length: 130 }, () => ({ from: 'a', to: 'c' }));
    const _result = inspectNativeAuthoring(_diagram, { workflow: { requiredPaths: _paths, requiredEdges: [{ from: 'a', to: 'b' }] } });
    assert.equal(check(_result, 'workflow/requiredPaths').status, 'incomplete');
    assert.ok(check(_result, 'workflow/requiredPaths').evidence.estimatedWork > nativeAuthoringLimits.pathWork);
    assert.equal(check(_result, 'workflow/requiredEdges').status, 'passed');
    assert.equal(_paths.length, 130);
});

function manyMessageRows({ dense, overlapping = false }) {
    const _diagram = sequence();
    _diagram.canvas.style = { width: '2500px', height: '20000px' };
    _diagram.canvas.components = _diagram.canvas.components.slice(0, 2);
    _diagram.connections = [];
    for (let i = 0; i < 450; i++) {
        const _id = `message${i}`;
        const _left = overlapping ? 100 : i * 4;
        for (const [participant, offset] of [['client', 0], ['server', 2]]) {
            _diagram.canvas.components.push({ type: 'container', id: `${_id}-${participant}`, archify: { participant }, style: { position: 'absolute', left: `${_left + offset}px`, top: `${dense ? 140 : 140 + i * 40}px`, width: '0px', height: '0px' } });
        }
        _diagram.connections.push(connection(_id, `${_id}-client`, `${_id}-server`));
    }
    return _diagram;
}

test('sorted sequence row sweep skips distant pairs and bounds unresolved dense work', () => {
    const _sparse = manyMessageRows({ dense: false });
    const _sparseResult = inspectNativeAuthoring(_sparse, { sequence: { expectedOrder: _sparse.connections.map(({ id }) => id) } });
    assert.equal(_sparseResult.status, 'passed');
    assert.equal(check(_sparseResult, 'sequence/spacing-work').evidence.comparisons, 0);
    const _dense = inspectNativeAuthoring(manyMessageRows({ dense: true }));
    assert.equal(_dense.status, 'incomplete');
    assert.equal(check(_dense, 'sequence/spacing-work').status, 'incomplete');
    assert.equal(check(_dense, 'sequence/spacing-work').evidence.comparisons, nativeAuthoringLimits.rowComparisons);
    assert.equal(check(_dense, 'sequence/source-row-spacing').status, 'incomplete');
    const _overlapping = inspectNativeAuthoring(manyMessageRows({ dense: true, overlapping: true }));
    const _spacing = check(_overlapping, 'sequence/source-row-spacing');
    assert.equal(_spacing.status, 'failed');
    assert.equal(check(_overlapping, 'sequence/spacing-work').status, 'incomplete');
    assert.equal(_spacing.evidence.tooClose.length, nativeAuthoringLimits.spacingExamples);
    assert.ok(_spacing.evidence.omittedKnownExamples > 0);
});

test('sequence headers cannot substitute for ports and semantic IDs cannot substitute for message-order IDs', () => {
    const _diagram = sequence();
    _diagram.connections[0].from = '#client';
    assert.equal(check(inspectNativeAuthoring(_diagram), 'native/topology').status, 'failed');
    const _result = inspectNativeAuthoring(sequence(), { sequence: { expectedOrder: ['client', 'server', 'third'] } });
    assert.equal(check(_result, 'sequence/expected-order').status, 'failed');
});

test('self-call spacing stays incomplete until the real native loop path is inspected', () => {
    const _diagram = sequence();
    _diagram.connections[0].to = '#second-client';
    const _result = inspectNativeAuthoring(_diagram, { sequence: { expectedOrder: ['first', 'second', 'third'] } });
    assert.equal(check(_result, 'sequence/message-rows').status, 'passed');
    assert.equal(check(_result, 'sequence/source-row-spacing').status, 'incomplete');
    assert.deepEqual(check(_result, 'sequence/source-row-spacing').evidence.selfCallsRequiringPaths, ['first']);
});

test('sequence activation and segment validation reads marked native frames and rejects invalid ranges/participants', () => {
    const _diagram = sequence();
    _diagram.canvas.components.push(
        { type: 'container', id: 'active-server', attrs: { 'data-archify-activation-for': 'server' }, style: { position: 'absolute', left: '395px', top: '140px', width: '10px', height: '100px' } },
        { type: 'container', id: 'segment', attrs: { 'data-archify-segment': 'Request' }, style: { position: 'absolute', left: '5px', top: '110px', width: '480px', height: '160px' } }
    );
    const _good = inspectNativeAuthoring(_diagram, { sequence: { expectedOrder: ['first', 'second', 'third'] } });
    assert.equal(_good.status, 'passed');
    _diagram.canvas.components.at(-2).attrs['data-archify-activation-for'] = 'missing';
    _diagram.canvas.components.at(-1).style.height = '0px';
    const _bad = inspectNativeAuthoring(_diagram);
    assert.equal(check(_bad, 'sequence/activation-ranges').status, 'failed');
    assert.equal(check(_bad, 'sequence/segment-ranges').status, 'failed');
});

test('dataflow/lifecycle labels are required but their business claims are not inferred', () => {
    for (const type of ['dataflow', 'lifecycle']) {
        const _kind = type === 'lifecycle' ? 'active' : undefined;
        const _diagram = { type, canvas: { type: 'container', id: 'canvas', components: [semantic('a', _kind), semantic('b', _kind)] }, connections: [connection('ab', 'a', 'b', '')] };
        assert.equal(check(inspectNativeAuthoring(_diagram), `${type}/relationship-labels`).status, 'failed');
        _diagram.connections[0].label = type === 'lifecycle' ? 'cancel' : 'report JSON';
        assert.equal(inspectNativeAuthoring(_diagram).status, 'passed');
    }
    const _architecture = { ...workflow(), type: 'architecture' };
    const _unsupported = inspectNativeAuthoring(_architecture, { deploymentOwnership: { enabled: true } });
    assert.equal(_unsupported.status, 'incomplete');
    assert.equal(check(_unsupported, 'native/unsupported-check').status, 'incomplete');
});
