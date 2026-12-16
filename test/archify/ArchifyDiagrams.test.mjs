import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSemanticIndex } from '../../jam-archify/assets/semantics.mjs';

globalThis.Styles = {
    background: { grid: () => ({ style: 'grid' }) },
    interact: { panNZoom: (options) => ({ style: 'panNZoom', options }) },
    layout: { connections: (options) => ({ style: 'connections', options }) }
};
const { extraDiagrams } = await import('./fixtures/jam-ocr-extra-diagrams.mjs');
const visit = (component, callback) => {
    callback(component);
    for (const child of component.components ?? []) {
        visit(child, callback);
    }
};

test('all five-type additions are native static JAML with the same actual connection array', () => {
    assert.deepEqual(extraDiagrams.map(({ type }) => type), ['sequence', 'dataflow']);
    for (const definition of extraDiagrams) {
        const _style = definition.canvas.styles.find((style) => style.style === 'connections');
        assert.equal(_style.options.connections, definition.connections);
        assert.ok(definition.canvas.styles.some((style) => style.style === 'panNZoom'));
        assert.equal(definition.canvas.style.width, '1400px');
        assert.equal(definition.canvas.style.height, definition.type === 'sequence' ? '640px' : '660px');
        visit(definition.canvas, (component) => {
            assert.equal(typeof component.type, 'string');
            assert.equal(component.onmount, undefined);
            if (component.style?.fontSize) {
                assert.ok(Number.parseFloat(component.style.fontSize) >= 13);
            }
            if (component.style?.top && component.style?.height) {
                assert.ok(Number.parseFloat(component.style.top) + Number.parseFloat(component.style.height) <= 670);
            }
        });
        assert.doesNotThrow(() => buildSemanticIndex(definition.canvas, definition.connections, definition.chapters, { type: definition.type }));
    }
});

test('sequence messages retain distinct time-row ports and message legends', () => {
    const _definition = extraDiagrams[0];
    const _index = buildSemanticIndex(_definition.canvas, _definition.connections, _definition.chapters, { type: 'sequence' });
    assert.equal(_index.nodes.length, 3);
    assert.equal(_index.edges.length, 12);
    const _components = new Map(_definition.canvas.components.filter((component) => component.id).map((component) => [component.id, component]));
    const _rows = [];
    for (const connection of _definition.connections) {
        const _from = _components.get(connection.from.slice(1));
        const _to = _components.get(connection.to.slice(1));
        assert.equal(_from.style.top, _to.style.top);
        assert.equal(typeof _from.archify.participant, 'string');
        assert.equal(typeof _to.archify.participant, 'string');
        assert.ok(_components.get(connection.labelTarget.slice(1)).cap.trim());
        _rows.push(Number.parseFloat(_from.style.top));
    }
    assert.deepEqual([..._rows].sort((a, b) => a - b), _rows);
    assert.equal(new Set(_rows).size, 12);
    assert.equal(_index.edges.find(({ id }) => id.endsWith('initial-job')).variant, 'return');
    assert.equal(_index.edges.find(({ id }) => id.endsWith('job-report')).variant, 'dashed');
    assert.ok(_index.legend().every(({ category, interactive }) => category === 'relationship' && !interactive));
    assert.equal(_index.classifyStop('ocr-seq-workspace', 'ocr-seq-service').kind, 'multiple');
});

test('dataflow makes file and report assets explicit without fabricating database roles', () => {
    const _definition = extraDiagrams[1];
    const _index = buildSemanticIndex(_definition.canvas, _definition.connections, _definition.chapters, { type: 'dataflow' });
    assert.equal(_index.nodes.length, 7);
    assert.equal(_index.edges.length, 6);
    assert.ok(_index.edges.every(({ label }) => label.trim()));
    for (const id of ['source', 'report', 'history']) {
        assert.equal(_index.nodeById.get(`ocr-data-${id}`).kind, undefined);
    }
    assert.match(_index.nodeById.get('ocr-data-history').detail, /file store[\s\S]*not a database/);
    assert.ok(!_index.legend().some(({ key }) => key === 'database'));
    assert.deepEqual(_index.route('ocr-data-source', 'ocr-data-findings').nodeIds, ['ocr-data-source', 'ocr-data-runner', 'ocr-data-report', 'ocr-data-findings']);
    assert.deepEqual(_index.route('ocr-data-runner', 'ocr-data-history-view').nodeIds, ['ocr-data-runner', 'ocr-data-history', 'ocr-data-reader', 'ocr-data-history-view']);
    assert.equal(_index.classifyStop('ocr-data-findings', 'ocr-data-history-view').kind, 'grouped');
    assert.equal(_index.route('ocr-data-findings', 'ocr-data-history-view'), null);
});
