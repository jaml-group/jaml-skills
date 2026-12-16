import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSemanticIndex, componentKinds, lifecycleKinds } from '../../jam-archify/assets/semantics.mjs';

const node = (id, kind = 'backend', extra = {}) => ({
    type: 'container', id: `native-${id}`,
    archify: { id, label: `Label ${id}`, kind, ...extra },
    components: [{ type: 'label', cap: `Label ${id}` }]
});
const canvas = (...components) => ({ type: 'container', id: 'test-canvas', components });
const edge = (id, from, to, extra = {}) => ({ id, from: `#native-${from}`, to: `#native-${to}`, ...extra });
const ids = (values) => values.map((value) => value.id);

test('indexes facts on nested native nodes without mutating authored JAML', () => {
    const _source = canvas(node('a', 'frontend'), { type: 'container', components: [node('b')] });
    const _before = structuredClone(_source);
    const _index = buildSemanticIndex(_source, [edge('ab', 'a', 'b')]);
    assert.deepEqual(ids(_index.nodes), ['a', 'b']);
    assert.equal(_index.nodes[1].nativeId, 'native-b');
    assert.deepEqual(_source, _before);
    assert.deepEqual(_index.edges[0], { id: 'ab', from: 'a', to: 'b', fromSelector: '#native-a', toSelector: '#native-b', label: '', variant: 'default' });
});

test('finder searches full labels, IDs, kinds, details, brands and evidence without dropping hidden copy', () => {
    const _index = buildSemanticIndex(canvas(
        node('a', 'frontend', { label: 'Review 工作台', detail: 'Complete hidden authored detail', brand: { id: 'electron' }, evidence: [{ path: 'src/renderer/controller.mjs', line: 20 }], context: 'Desktop', tag: 'observed' }),
        node('b', 'database', { detail: 'Persistent findings' })
    ), []);
    for (const query of ['review', '工作台', 'electron', 'src/renderer/controller', 'COMPLETE detail', 'frontend', 'desktop', 'observed']) {
        assert.deepEqual(ids(_index.search(query)), ['a']);
    }
    assert.deepEqual(ids(_index.search('database persistent')), ['b']);
    assert.deepEqual(_index.search('missing'), []);
    assert.deepEqual(ids(_index.search(' ')), ['a', 'b']);
    assert.throws(() => _index.search(null), /text/);
});

test('direct relationships retain parallel edges and separate self-loops without double-counting', () => {
    const _index = buildSemanticIndex(canvas(node('a'), node('b'), node('c')), [
        edge('ab-first', 'a', 'b'), edge('ab-second', 'a', 'b'), edge('ca', 'c', 'a'), edge('aa', 'a', 'a')
    ]);
    const _direct = _index.direct('a');
    assert.deepEqual(ids(_direct.incoming), ['ca']);
    assert.deepEqual(ids(_direct.outgoing), ['ab-first', 'ab-second']);
    assert.deepEqual(ids(_direct.loops), ['aa']);
    assert.deepEqual(ids(_direct.edges), ['ab-first', 'ab-second', 'ca', 'aa']);
    assert.equal(_direct.incoming.length + _direct.outgoing.length + _direct.loops.length, _direct.edges.length);
    assert.deepEqual(ids(_direct.peers), ['b', 'c']);
});

test('reach terminates through cycles, preserves every reachable edge and stays directed', () => {
    const _index = buildSemanticIndex(canvas(node('a'), node('b'), node('c'), node('d'), node('e')), [
        edge('ab', 'a', 'b'), edge('bc', 'b', 'c'), edge('ca', 'c', 'a'), edge('bb', 'b', 'b'), edge('ab-parallel', 'a', 'b'), edge('dc', 'd', 'c')
    ]);
    assert.deepEqual(_index.reach('a').nodeIds, ['a', 'b', 'c']);
    assert.deepEqual(_index.reach('a').edgeIds, ['ab', 'bc', 'ca', 'bb', 'ab-parallel']);
    assert.deepEqual(_index.reach('a', 'upstream').nodeIds, ['a', 'b', 'c', 'd']);
    assert.deepEqual(_index.reach('e').nodeIds, ['e']);
    assert.deepEqual(_index.reach('e').edgeIds, []);
    assert.throws(() => _index.reach('a', 'impact'), /direction/);
    assert.throws(() => _index.reach('missing'), /Unknown semantic node/);
});

test('shortest route resolves stable native source-order tie breaks and exact parallel-edge identity', () => {
    const _source = canvas(node('a'), node('b'), node('c'), node('d'), node('e'));
    const _edges = [edge('ac-first', 'a', 'c'), edge('ab', 'a', 'b'), edge('ac-second', 'a', 'c'), edge('bd', 'b', 'd'), edge('cd', 'c', 'd'), edge('da', 'd', 'a')];
    const _index = buildSemanticIndex(_source, _edges);
    assert.deepEqual(_index.route('a', 'd').nodeIds, ['a', 'c', 'd']);
    assert.deepEqual(_index.route('a', 'd').edgeIds, ['ac-first', 'cd']);
    assert.deepEqual(_index.route('a', 'c').edgeIds, ['ac-first']);
    assert.equal(_index.route('a', 'e'), null);
    assert.equal(_index.route('e', 'a'), null);
    assert.deepEqual(_index.route('a', 'a').nodeIds, ['a']);
    assert.deepEqual(_index.route('a', 'a').edgeIds, []);
    assert.throws(() => _index.route('a', 'missing'), /Unknown semantic node/);
    assert.deepEqual(buildSemanticIndex(_source, [edge('direct', 'a', 'd'), ..._edges]).route('a', 'd').edgeIds, ['direct']);
});

test('one-kind lens shows only touching edges and direct peers; two-kind lens never traverses through a third kind', () => {
    const _index = buildSemanticIndex(canvas(node('a', 'frontend'), node('b', 'backend'), node('c', 'database'), node('d', 'database'), node('e', 'external')), [
        edge('ab', 'a', 'b'), edge('bc', 'b', 'c'), edge('ad', 'a', 'd'), edge('da', 'd', 'a'), edge('aa', 'a', 'a'), edge('ce', 'c', 'e')
    ]);
    assert.deepEqual(_index.lens(['frontend']).nodeIds, ['a']);
    assert.deepEqual(_index.lens(['frontend']).peerIds, ['b', 'd']);
    assert.deepEqual(_index.lens(['frontend']).edgeIds, ['ab', 'ad', 'da', 'aa']);
    const _pair = _index.lens(['frontend', 'database']);
    assert.deepEqual(_pair.edgeIds, ['ad', 'da']);
    assert.deepEqual(_pair.directions, [{ from: 'frontend', to: 'database', count: 1 }, { from: 'database', to: 'frontend', count: 1 }]);
    assert.deepEqual(_index.lens(['cloud']).nodeIds, []);
    assert.deepEqual(_index.lens(['cloud']).edgeIds, []);
    for (const kinds of [[], ['frontend', 'frontend'], ['frontend', 'backend', 'database'], ['invented']]) {
        assert.throws(() => _index.lens(kinds), /distinct supported/);
    }
});

test('story classification preserves authored direction and ambiguity; indirect paths remain grouped', () => {
    const _index = buildSemanticIndex(canvas(node('a'), node('b'), node('c'), node('d')), [
        edge('ab', 'a', 'b'), edge('bc', 'b', 'c'), edge('cd', 'c', 'd'), edge('dc', 'd', 'c'), edge('ab-parallel', 'a', 'b')
    ]);
    assert.equal(_index.classifyStop('b', 'c').kind, 'forward');
    assert.equal(_index.classifyStop('c', 'b').kind, 'reverse');
    assert.equal(_index.classifyStop('c', 'b').edges[0].direction, 'reverse');
    assert.equal(_index.classifyStop('a', 'b').kind, 'multiple');
    assert.deepEqual(_index.classifyStop('c', 'd').edges.map(({ edge: connection, direction }) => [connection.id, direction]), [['cd', 'normal'], ['dc', 'reverse']]);
    assert.deepEqual(_index.classifyStop('a', 'c'), { from: 'a', to: 'c', kind: 'grouped', edges: [] });
    assert.notEqual(_index.route('a', 'c'), null);
});

test('chapters validate ordered node stops and derive set deltas without writing a separate graph', () => {
    const _source = canvas(node('a'), node('b'), node('c'));
    const _chapters = [{ id: 'first', label: 'First', stops: ['a', 'b'] }, { id: 'next', label: 'Next', stops: ['b', 'c'], note: 'Authored context' }];
    const _index = buildSemanticIndex(_source, [], _chapters);
    assert.deepEqual(_index.chapterDelta('first', 'next'), { retained: ['b'], entering: ['c'], leaving: ['a'] });
    assert.deepEqual(_index.chapterDelta(null, 'first'), { retained: [], entering: ['a', 'b'], leaving: [] });
    assert.throws(() => _index.chapterDelta('missing', 'next'), /current chapter IDs/);
    assert.throws(() => _index.chapterDelta('first', 'missing'), /current chapter IDs/);
    assert.throws(() => buildSemanticIndex(_source, [], [..._chapters, _chapters[0]]), /Duplicate chapter/);
    for (const stops of [[], ['a', 'a'], ['missing'], ['edge-id']]) {
        assert.throws(() => buildSemanticIndex(_source, [], [{ id: 'bad', label: 'Bad', stops }]));
    }
    assert.throws(() => buildSemanticIndex(_source, [], Array.from({ length: 6 }, (_, i) => ({ id: `chapter-${i}`, label: 'Chapter', stops: ['a'] }))), /at most five/);
});

test('sequence ports resolve participant identity while retaining each actual message and self-call', () => {
    const _source = canvas(
        node('client', undefined), node('server', undefined),
        { type: 'container', id: 'client-port-1', archify: { participant: 'client' } },
        { type: 'container', id: 'server-port-1', archify: { participant: 'server' } },
        { type: 'container', id: 'server-port-2', archify: { participant: 'server' } }
    );
    delete _source.components[0].archify.kind;
    delete _source.components[1].archify.kind;
    const _index = buildSemanticIndex(_source, [
        { id: 'request', from: '#client-port-1', to: '#server-port-1', label: 'Request', archify: { variant: 'emphasis' } },
        { id: 'self-call', from: '#server-port-1', to: '#server-port-2', label: 'Read cache' },
        { id: 'response', from: '#server-port-2', to: '#client-port-1', label: 'Response', type: 'dashed', archify: { variant: 'return' } }
    ], [], { type: 'sequence' });
    assert.deepEqual(ids(_index.nodes), ['client', 'server']);
    assert.equal(_index.nodes[0].kind, undefined);
    assert.deepEqual(_index.route('client', 'server').edgeIds, ['request']);
    assert.deepEqual(ids(_index.direct('server').loops), ['self-call']);
    assert.equal(_index.edges[2].variant, 'return');
    assert.throws(() => _index.lens(['frontend']), /not participant-kind/);
    assert.throws(() => buildSemanticIndex(_source, [{ id: 'wrong-endpoint', from: '#native-client', to: '#server-port-1' }], [], { type: 'sequence' }), /explicit sequence participant port/);
    assert.deepEqual(_index.legend().map(({ key, count, category, interactive }) => ({ key, count, category, interactive })), [
        { key: 'emphasis', count: 1, category: 'relationship', interactive: false },
        { key: 'return', count: 1, category: 'relationship', interactive: false },
        { key: 'default', count: 1, category: 'relationship', interactive: false }
    ]);
    assert.throws(() => buildSemanticIndex(canvas(..._source.components, { type: 'container', id: 'bad-port', archify: { participant: 'missing' } }), [], [], { type: 'sequence' }), /missing participant/);
    assert.throws(() => buildSemanticIndex(canvas({ type: 'container', id: 'bad-port', archify: { participant: 'client', label: 'Conflicting node' } }), [], [], { type: 'sequence' }), /cannot also define/);
});

test('legends count actual entities, honor type-specific variants, and never invent an unused lens', () => {
    const _source = canvas(node('a', 'frontend'), node('b', 'backend'), node('c', 'database'));
    const _edges = [edge('ab', 'a', 'b', { archify: { variant: 'emphasis' } }), edge('bc', 'b', 'c', { type: 'dashed' }), edge('cb', 'c', 'b')];
    const _index = buildSemanticIndex(_source, _edges);
    assert.deepEqual(_index.legend().map(({ key, count }) => [key, count]), [['frontend', 1], ['backend', 1], ['database', 1]]);
    assert.equal(_index.legend('all').length, 7);
    assert.deepEqual(_index.legend('hidden'), []);
    assert.deepEqual(_index.legend('auto', { frontend: { visible: false }, cloud: { visible: true, label: 'Cloud services' } }).map(({ key, label, count, interactive }) => ({ key, label, count, interactive })), [
        { key: 'backend', label: 'Backend', count: 1, interactive: true },
        { key: 'database', label: 'Database', count: 1, interactive: true },
        { key: 'cloud', label: 'Cloud services', count: 0, interactive: false }
    ]);
    assert.throws(() => _index.legend('auto', { invented: { visible: true } }), /Unknown architecture legend/);
    assert.throws(() => _index.legend('hidden', { emphasis: { visible: true } }), /Unknown architecture legend/);
    assert.throws(() => _index.legend('invented'), /Unknown legend mode/);
    assert.throws(() => _index.legend('all', { frontend: { count: 100 } }), /label and visible only/);
    const _flow = buildSemanticIndex(_source, _edges, [], { type: 'dataflow' });
    assert.deepEqual(_flow.legend().map(({ key, count, category, interactive }) => ({ key, count, category, interactive })), [
        { key: 'emphasis', count: 1, category: 'relationship', interactive: false },
        { key: 'dashed', count: 1, category: 'relationship', interactive: false },
        { key: 'database', count: 1, category: 'node', interactive: true },
        { key: 'default', count: 1, category: 'relationship', interactive: false }
    ]);
    assert.equal(_flow.legend('all').length, 5);
    assert.throws(() => _flow.legend('all', { backend: { visible: true } }), /Unknown dataflow legend/);
});

test('supported diagram kinds remain type-specific and relationship variants do not create node roles', () => {
    for (const type of ['architecture', 'workflow', 'dataflow']) {
        assert.equal(buildSemanticIndex(canvas(...componentKinds.map((kind) => node(kind, kind))), [], [], { type }).nodes.length, 7);
        assert.throws(() => buildSemanticIndex(canvas(node('a', 'success')), [], [], { type }), /Unknown .* node kind/);
    }
    const _lifecycle = buildSemanticIndex(canvas(...lifecycleKinds.map((kind) => node(kind, kind))), [], [], { type: 'lifecycle' });
    assert.equal(_lifecycle.nodes.length, 8);
    assert.deepEqual(_lifecycle.lens(['success']).nodeIds, ['success']);
    assert.throws(() => buildSemanticIndex(canvas(node('a', 'backend')), [], [], { type: 'lifecycle' }), /Unknown lifecycle/);
    assert.throws(() => buildSemanticIndex(canvas(), [], [], { type: 'invented' }), /Unknown diagram type/);
    assert.throws(() => buildSemanticIndex(canvas(node('a'), node('b')), [edge('ab', 'a', 'b', { archify: { variant: 'return' } })]), /Unknown architecture relationship/);
    const _artifact = node('report');
    delete _artifact.archify.kind;
    const _flow = buildSemanticIndex(canvas(_artifact), [], [], { type: 'dataflow' });
    assert.equal(_flow.nodes[0].kind, undefined);
    assert.deepEqual(_flow.legend(), []);
    assert.deepEqual(_flow.lens(['database']).nodeIds, []);
    assert.throws(() => buildSemanticIndex(canvas(_artifact), []), /Unknown architecture node kind/);
});

test('labels derive from actual native labels and conflicting annotation claims fail closed', () => {
    const _source = canvas(node('a'), node('b'), { type: 'label', id: 'ab-label', cap: 'Dispatch' });
    assert.equal(buildSemanticIndex(_source, [edge('ab', 'a', 'b', { labelTarget: '#ab-label', archify: { label: 'Dispatch', id: 'ab', source: 'a', target: 'b' } })]).edges[0].label, 'Dispatch');
    for (const metadata of [{ id: 'other' }, { from: 'b' }, { to: 'a' }, { source: 'b' }, { target: 'a' }, { label: 'Invented' }]) {
        assert.throws(() => buildSemanticIndex(_source, [edge('ab', 'a', 'b', { labelTarget: '#ab-label', archify: metadata })]), /contradictory/);
    }
    assert.throws(() => buildSemanticIndex(_source, [edge('ab', 'a', 'b', { labelTarget: '#ab-label', label: 'Other text' })]), /conflicting native labels/);
    assert.throws(() => buildSemanticIndex(_source, [edge('ab', 'a', 'b', { labelTarget: '#missing' })]), /missing native target/);
});

test('duplicate identities, unsupported selectors, dangling nodes and unresolved components are rejected', () => {
    const _source = canvas(node('a'), node('b'));
    assert.throws(() => buildSemanticIndex(_source, [edge('duplicate', 'a', 'b'), edge('duplicate', 'b', 'a')]), /Duplicate connection/);
    assert.throws(() => buildSemanticIndex(canvas(node('a'), node('a')), []), /Duplicate native/);
    assert.throws(() => buildSemanticIndex(canvas(node('a'), { ...node('a'), id: 'different-native' }), []), /Duplicate semantic/);
    assert.throws(() => buildSemanticIndex(_source, [edge('ab', 'a', 'missing')]), /missing native target/);
    assert.throws(() => buildSemanticIndex(canvas(node('a'), { type: 'container', id: 'native-b' }), [edge('ab', 'a', 'b')]), /no semantic node/);
    for (const from of ['.nodes', '#native-a,#native-b', '#native-a > .port', { selector: '#native-a' }]) {
        assert.throws(() => buildSemanticIndex(_source, [{ id: 'ab', from, to: '#native-b' }]), /exact #native-id selector/);
    }
    assert.throws(() => buildSemanticIndex({ ..._source, components: () => [] }, []), /static components/);
    assert.throws(() => buildSemanticIndex(canvas(node('a', 'frontend', { detail: () => 'dynamic' })), []), /static data/);
    const _cycle = canvas();
    _cycle.components.push(_cycle);
    assert.throws(() => buildSemanticIndex(_cycle, []), /reused or cyclic/);
    const _evidence = { path: 'test.mjs' };
    _evidence.cycle = _evidence;
    assert.throws(() => buildSemanticIndex(canvas(node('a', 'frontend', { evidence: _evidence })), []), /cyclic data/);
});

test('query snapshots cannot be changed by later source, map or result mutation', () => {
    const _source = canvas(node('a', 'frontend', { evidence: [{ path: 'original.mjs' }] }), node('b'));
    const _connections = [edge('ab', 'a', 'b')];
    const _chapters = [{ id: 'main', label: 'Main', stops: ['a', 'b'] }];
    const _index = buildSemanticIndex(_source, _connections, _chapters);
    _source.components[0].archify.evidence[0].path = 'changed.mjs';
    _connections[0].to = '#native-a';
    _chapters[0].stops.reverse();
    _index.nodeById.clear();
    _index.edgeById.clear();
    assert.deepEqual(_index.route('a', 'b').edgeIds, ['ab']);
    assert.deepEqual(ids(_index.search('original.mjs')), ['a']);
    assert.deepEqual(_index.chapters[0].stops, ['a', 'b']);
    assert.throws(() => _index.nodes.push({}), TypeError);
    assert.throws(() => { _index.nodes[0].evidence[0].path = 'tampered.mjs'; }, TypeError);
    assert.throws(() => _index.route('a', 'b').edgeIds.push('fake'), TypeError);
});
