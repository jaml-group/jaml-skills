import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSemanticIndex, diagramTypes } from '../../jam-archify/assets/semantics.mjs';
import { inspectNativeAuthoring } from '../../jam-archify/assets/native-authoring.mjs';
import { createExportJaml } from '../../jam-archify/assets/viewer-export.mjs';
import { recommendScenario } from '../../jam-archify/assets/scenario-recipes.mjs';

globalThis.Styles = {
    layout: { connections: (args) => ({ path: ['layout', 'connections'], args }) },
    interact: { panNZoom: (args) => ({ path: ['interact', 'panNZoom'], args }), keyScope: (args) => ({ path: ['interact', 'keyScope'], args }) }
};

test('semantics supports all 10 Archify v3.3.5 diagram types', () => {
    assert.deepEqual([...diagramTypes], [
        'architecture', 'workflow', 'sequence', 'dataflow', 'lifecycle',
        'erd', 'class', 'tree', 'timeline', 'waterfall'
    ]);
});

test('all 5 new showcase fixtures pass semantics, authoring gates, and static export reconstruction', async () => {
    const [{ erdDiagram }, { classDiagram }, { treeDiagram }, { timelineDiagram }, { waterfallDiagram }] = await Promise.all([
        import('./fixtures/archify-erd.mjs'),
        import('./fixtures/archify-class.mjs'),
        import('./fixtures/archify-tree.mjs'),
        import('./fixtures/archify-timeline.mjs'),
        import('./fixtures/archify-waterfall.mjs')
    ]);
    const _diagrams = [erdDiagram, classDiagram, treeDiagram, timelineDiagram, waterfallDiagram];
    assert.equal(_diagrams.length, 5);

    for (const diagram of _diagrams) {
        const _index = buildSemanticIndex(diagram.canvas, diagram.connections, diagram.chapters ?? [], { type: diagram.type });
        assert.ok(_index.nodes.length >= 4, `${diagram.id} should have >= 4 semantic nodes`);
        assert.ok(_index.edges.length >= 3, `${diagram.id} should have >= 3 semantic edges`);

        const _report = await inspectNativeAuthoring(diagram);
        assert.equal(_report.status, 'passed', `${diagram.id} authoring failed: ${JSON.stringify(_report.diagnostics)}`);

        const _exp = createExportJaml(diagram, { prefix: `exp-${diagram.type}`, darkMode: true });
        assert.equal(_exp.connections.length, diagram.connections.length);
    }
});

test('ERD authoring gate rejects non-rectangular domains and Tree gate rejects cycles or multiple parents', async () => {
    const _erdMod = await import('./fixtures/archify-erd.mjs');
    const _badErd = structuredClone(_erdMod.erdDiagram);
    const _items = _badErd.canvas.components.find((c) => c.id === 'tbl-items');
    _items.archify.domain = 'domain-commerce';
    _items.archify.row = 1;
    _items.archify.col = 1;
    const _erdReport = await inspectNativeAuthoring(_badErd);
    assert.equal(_erdReport.status, 'failed');
    assert.ok(_erdReport.diagnostics.some((d) => d.code === 'erd/domain-not-drawn'));

    const _treeMod = await import('./fixtures/archify-tree.mjs');
    const _cyclicTree = structuredClone(_treeMod.treeDiagram);
    _cyclicTree.connections.push({ id: 'bad-cycle', from: '#tree-lychee', to: '#tree-root' });
    const _treeReport = await inspectNativeAuthoring(_cyclicTree);
    assert.equal(_treeReport.status, 'failed');
    assert.ok(_treeReport.diagnostics.some((d) => d.code === 'tree/single-parent' || d.code === 'tree/acyclic'));
});

test('scenario recommender routes prompts to the 5 new diagram types', () => {
    assert.equal(recommendScenario('database schema foreign key table ERD').recommendation.type, 'erd');
    assert.equal(recommendScenario('UML class diagram interface inheritance composition').recommendation.type, 'class');
    assert.equal(recommendScenario('platform capability tree hierarchy taxonomy').recommendation.type, 'tree');
    assert.equal(recommendScenario('incident timeline postmortem chronology').recommendation.type, 'timeline');
    assert.equal(recommendScenario('request latency trace waterfall critical path span').recommendation.type, 'waterfall');
});
