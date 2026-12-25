import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { inspectNativeAuthoring } from '../../jam-archify/assets/native-authoring.mjs';
import { buildSemanticIndex } from '../../jam-archify/assets/semantics.mjs';
import { NODE_ICON_GLYPHS, archBoundary, archNode, computeArchitectureBoundaries, computeDataflowLayout, computeLifecycleLayout, computeWorkflowLayout, computeSequenceLayout, readerCardStrip } from '../../jam-archify/assets/diagram-builders.mjs';
import { packageJamlArtifact } from '../../jam-archify/scripts/package-jaml-artifact.mjs';
import { runBrowserCheck } from '../../jam-archify/scripts/archify-browser-check.mjs';

globalThis.Styles = {
    layout: { connections: (args) => ({ path: ['layout', 'connections'], args }) },
    interact: { panNZoom: (args) => ({ path: ['interact', 'panNZoom'], args }), keyScope: (args) => ({ path: ['interact', 'keyScope'], args }) }
};

const { p3aDataflowDiagram, p3aLifecycleDiagram, p3aWorkflowDiagram, p3aArchitectureDiagram, p3aSequenceDiagram } = await import('./fixtures/archify-phase3a-parity.mjs');

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, '../..');
const RUNTIME = resolve(REPO_ROOT, '../jam-ui/packages/jam-ui/dist/jam-ui.js');

test('Phase 3A Dataflow: stage columns, dynamic CJK height, flow classifications, and edge detail/citations', () => {
    assert.equal(Object.keys(NODE_ICON_GLYPHS).length, 50, 'must cover all 50 nodeIcon keys');

    const _layout = computeDataflowLayout({
        stages: ['Ingest', 'Govern', 'Serve'],
        nodes: [
            { id: 'src', label: 'Source', stage: 'Ingest', tag: 'EDGE', detail: 'Long multi-line CJK description 测试中文自动换行高度测量避免裁剪问题超过三行也能完整显示并且不会发生溢出截断' },
            { id: 'gov', label: 'Vault', stage: 'Govern', kind: 'security' },
            { id: 'dst', label: 'Lake', stage: 'Serve', kind: 'database' }
        ],
        flows: [{ id: 'f1', from: 'src', to: 'gov', label: 'Payload', classification: 'PII', detail: 'Encrypted', citations: [{ path: 'a.ts', line: 10 }] }]
    });
    assert.equal(_layout.stages.length, 3);
    assert.ok(_layout.nodes[0].height > 96, `expected dynamic CJK auto-height > 96px, got ${_layout.nodes[0].height}`);
    assert.equal(_layout.connections[0].archify.classification, 'PII');
    assert.equal(_layout.connections[0].archify.detail, 'Encrypted');

    const _receipt = inspectNativeAuthoring(p3aDataflowDiagram);
    assert.equal(_receipt.status, 'passed', JSON.stringify(_receipt.diagnostics));
    const _idx = buildSemanticIndex(p3aDataflowDiagram.canvas, p3aDataflowDiagram.connections, [], { type: 'dataflow' });
    assert.equal(_idx.edgeById.get('df2').classification, 'PII');
    assert.equal(_idx.edgeById.get('df2').citations[0].path, 'services/ingest/psp.ts');
});

test('Phase 3A Lifecycle: mainPath horizontal spine, upper return loop, auto-detected terminals, and step badges', () => {
    const _layout = computeLifecycleLayout({
        mainPath: ['a', 'b', 'c'],
        states: [
            { id: 'a', label: 'Draft', kind: 'start', step: '01' },
            { id: 'b', label: 'Active', kind: 'active', step: '02' },
            { id: 'c', label: 'Done', kind: 'success', step: '03' },
            { id: 'err', label: 'Failed', kind: 'failure' }
        ],
        transitions: [
            { id: 't1', from: 'a', to: 'b', label: 'start' },
            { id: 't2', from: 'b', to: 'c', label: 'finish' },
            { id: 't3', from: 'b', to: 'a', label: 'retry', note: 'Reset on timeout' },
            { id: 't4', from: 'b', to: 'err', label: 'abort' }
        ]
    });
    const _a = _layout.states.find((s) => s.semId === 'a');
    const _b = _layout.states.find((s) => s.semId === 'b');
    const _c = _layout.states.find((s) => s.semId === 'c');
    const _err = _layout.states.find((s) => s.semId === 'err');
    assert.equal(_a.top, _b.top);
    assert.equal(_b.top, _c.top);
    assert.ok(_a.left < _b.left && _b.left < _c.left, 'mainPath must progress left-to-right');
    assert.ok(_err.top > _b.top + _b.height, 'exception branch must sit below mainPath spine');
    assert.equal(_c.terminal, true, 'zero out-degree Done state must auto-mark terminal');
    assert.equal(_err.terminal, true, 'zero out-degree Failed state must auto-mark terminal');
    assert.equal(_b.terminal, false);
    const _retry = _layout.connections.find((c) => c.id === 't3');
    assert.ok(String(_retry.startAnchor).endsWith('0%') || _retry.startAnchor === 'top');
    assert.ok(String(_retry.endAnchor).endsWith('0%') || _retry.endAnchor === 'top');
    assert.equal(_retry.archify.note, 'Reset on timeout');

    const _receipt = inspectNativeAuthoring(p3aLifecycleDiagram);
    assert.equal(_receipt.status, 'passed', JSON.stringify(_receipt.diagnostics));
});

test('Phase 3A Workflow: phases, groups, exception lane, and flat-canvas ownership-lanes resolution (rejects uncontained)', () => {
    const _receipt = inspectNativeAuthoring(p3aWorkflowDiagram, {
        workflow: {
            allowedRoots: ['page'],
            allowedTerminals: ['rollback'],
            mainPath: ['page', 'inspect', 'patch', 'verify']
        }
    });
    assert.equal(_receipt.status, 'passed', JSON.stringify(_receipt.diagnostics));
    const _ownersCheck = _receipt.checks.find((c) => c.id === 'workflow/ownership-lanes');
    assert.equal(_ownersCheck.status, 'passed');

    // Negative test: moving a flat-canvas step outside its declared lane bounding box must FAIL workflow/ownership-lanes!
    const _bad = computeWorkflowLayout({
        lanes: [{ id: 'l1', label: 'Ops' }],
        steps: [{ id: 's1', label: 'Step 1', lane: 'l1', kind: 'backend' }],
        edges: []
    });
    const _badDiagram = {
        id: 'bad-wf',
        type: 'workflow',
        connections: [],
        canvas: {
            type: 'container',
            id: 'bad-wf-canvas',
            style: { position: 'relative', width: '900px', height: '400px' },
            components: [{ type: 'container', id: 'l1', attrs: { 'data-archify-lane': 'Ops', 'data-archify-wraps': 's1' }, style: { position: 'absolute', left: '40px', top: '40px', width: '400px', height: '140px' }, components: [{ type: 'label', cap: 'Ops' }] }, archNode({ id: 'wf-s1', semId: 's1', label: 'Step 1', kind: 'backend', lane: 'l1', left: 600, top: 260, width: 200, height: 80 })]
        }
    };
    const _badReceipt = inspectNativeAuthoring(_badDiagram);
    assert.equal(_badReceipt.checks.find((c) => c.id === 'workflow/ownership-lanes').status, 'failed');
    assert.ok(_bad.lanes.length === 1);
});

test('Phase 3A Architecture: flat canvas-direct nodes with nested boundaries[] pass deployment ownership/region/crossings and reject outside nodes', () => {
    const _receipt = inspectNativeAuthoring(p3aArchitectureDiagram, {
        deployment: { requireOwned: true, requireRegion: true, requireSecurityCrossing: true }
    });
    assert.equal(_receipt.status, 'passed', JSON.stringify(_receipt.diagnostics));
    assert.deepEqual(
        _receipt.derived.deploymentBoundaries.api.map((b) => b.id),
        ['region-us', 'sg-private'],
        'flat nested boundaries must sort outermost -> innermost'
    );

    // Negative test: node declared in wraps but geometrically outside boundary must FAIL deployment/ownership
    const _nodes = [{ id: 'n-api', semId: 'api', label: 'API', kind: 'backend', left: 500, top: 500, width: 200, height: 90 }];
    const _badArch = {
        id: 'bad-arch',
        type: 'architecture',
        connections: [],
        canvas: {
            type: 'container',
            id: 'bad-arch-canvas',
            style: { position: 'relative', width: '900px', height: '700px' },
            components: [archBoundary({ id: 'r1', kind: 'region', label: 'Region', wraps: ['api'], left: 20, top: 20, width: 300, height: 200 }), archNode({ ..._nodes[0], boundaries: ['r1'] })]
        }
    };
    const _badReceipt = inspectNativeAuthoring(_badArch, { deployment: { requireOwned: true, requireRegion: true } });
    assert.equal(_badReceipt.checks.find((c) => c.id === 'deployment/ownership').status, 'failed');

    // Positive check on computeArchitectureBoundaries nesting expansion
    const _nested = computeArchitectureBoundaries({
        nodes: [
            { id: 'a', semId: 'a', left: 100, top: 100, width: 180, height: 80 },
            { id: 'b', semId: 'b', left: 320, top: 100, width: 180, height: 80 }
        ],
        boundaries: [
            { id: 'sg', kind: 'security-group', label: 'SG', wraps: ['b'] },
            { id: 'reg', kind: 'region', label: 'Reg', wraps: ['a', 'b'] }
        ]
    });
    assert.equal(_nested.boundaries[0].id, 'reg');
    assert.ok(_nested.boundaries[0].left < _nested.boundaries[1].left && _nested.boundaries[0].top < _nested.boundaries[1].top);
});

test('Phase 3A Sequence & Reader Cards: wrapped headers, activations, notes, rightmost self-call margin, and readerCardStrip', () => {
    const _seq = computeSequenceLayout({
        participants: [
            { id: 'p1', label: 'Very Long Wrapping Participant Service Name', sublabel: 'REST' },
            { id: 'p2', label: 'Downstream', sublabel: 'gRPC' }
        ],
        messages: [
            { id: 'm1', from: 'p1', to: 'p2', label: 'Call()', note: 'Includes retry budget.' },
            { id: 'm2', from: 'p2', to: 'p2', label: 'SelfCheck()' }
        ],
        activations: [{ id: 'a1', participant: 'p2', fromMessage: 'm1', toMessage: 'm2' }]
    });
    assert.equal(_seq.notes.length, 1);
    assert.equal(_seq.activations.length, 1);
    assert.equal(_seq.connections[0].endSymbol, 'openArrow');
    assert.equal(_seq.connections[0].startSymbol, 'dot');

    const _receipt = inspectNativeAuthoring(p3aSequenceDiagram, {
        sequence: { expectedOrder: ['sm1', 'sm2', 'sm3', 'sm4', 'sm5'] }
    });
    assert.equal(_receipt.checks.find((c) => c.id === 'sequence/expected-order').status, 'passed');
    assert.equal(_receipt.checks.find((c) => c.id === 'sequence/activation-ranges').status, 'passed');
    assert.equal(_receipt.checks.find((c) => c.id === 'sequence/segment-ranges').status, 'passed');

    const _strip = readerCardStrip([
        { title: 'Card 1', badge: 'SLO', tone: 'success', body: 'All checks pass.' },
        { title: 'Card 2', tone: 'warn', body: 'Caveat note.' }
    ]);
    assert.equal(_strip.length, 1);
    assert.equal(_strip[0].attrs['data-archify-cards'], '2');
    assert.equal(_strip[0].components[0].color, 'success');
    assert.equal(_strip[0].components[1].color, 'warn');
    assert.deepEqual(readerCardStrip([]), []);
});

test('Phase 3A browser gate: 5-diagram fixture passes Chrome geometry, reader cards[], relationship detail/citations, and PNG/SVG export', async (t) => {
    if (!existsSync(RUNTIME)) {
        t.skip(`Jam-UI runtime not found at ${RUNTIME}`);
        return;
    }
    const _tmp = await mkdtemp(join(tmpdir(), 'archify-p3a-'));
    try {
        const _html = join(_tmp, 'p3a.html');
        await packageJamlArtifact({
            source: join(REPO_ROOT, 'test/archify/fixtures/archify-phase3a-parity.mjs'),
            output: _html,
            runtime: RUNTIME,
            root: REPO_ROOT
        });

        const _check = await runBrowserCheck({
            htmlPath: _html,
            viewports: [[1440, 900]],
            themes: ['light', 'dark'],
            evaluate: `(async () => {
                const v = document.querySelector('[data-archify-viewer]');
                const ctrl = v.archifyViewer;
                const report = await v.verifyDiagrams();

                // Verify reader cards[] appear on dataflow (3 cards), update on lifecycle (2 cards), and clear on workflow (0 cards)
                await ctrl.showDiagram('p3a-dataflow');
                await new Promise(requestAnimationFrame);
                const dfCards = v.querySelectorAll('[data-viewer-part="supporting"] [data-archify-card]').length;

                // Open relationship popup on df2 (has classification + detail + citations)
                ctrl.relationship('df2');
                await new Promise(requestAnimationFrame);
                const relText = ctrl.popupContent?.textContent || '';
                const hasDetail = relText.includes('HMAC-SHA256 verified webhook');
                const hasCitation = relText.includes('services/ingest/psp.ts:88');
                const hasClassification = relText.includes('PII');
                ctrl.close();

                await ctrl.showDiagram('p3a-lifecycle');
                await new Promise(requestAnimationFrame);
                const lcCards = v.querySelectorAll('[data-viewer-part="supporting"] [data-archify-card]').length;

                await ctrl.showDiagram('p3a-workflow');
                await new Promise(requestAnimationFrame);
                const wfCards = v.querySelectorAll('[data-viewer-part="supporting"] [data-archify-card]').length;

                await ctrl.showDiagram('p3a-sequence');
                await new Promise(requestAnimationFrame);
                const gw = ctrl.canvas.querySelector('#seq-gateway');
                const gwBox = gw?.getBoundingClientRect();
                const gwGlyph = gw?.querySelector('[aria-hidden="true"]')?.getBoundingClientRect();
                const gwTitle = gw?.querySelectorAll('jam-label')?.[1]?.getBoundingClientRect();
                const seqGlyphClear = Boolean(gwBox && gwGlyph && gwTitle && gwBox.right - gwGlyph.right >= 6 && gwGlyph.top - gwBox.top >= 5 && (gwGlyph.right <= gwTitle.left || gwGlyph.left >= gwTitle.right || gwGlyph.bottom <= gwTitle.top || gwGlyph.top >= gwTitle.bottom));

                // Verify PNG + SVG export succeeds on dataflow
                await ctrl.showDiagram('p3a-dataflow');
                await new Promise(requestAnimationFrame);
                const exp = await v.verifyViewer(['png', 'svg']);

                return {
                    report,
                    dfCards,
                    lcCards,
                    wfCards,
                    hasDetail,
                    hasCitation,
                    hasClassification,
                    seqGlyphClear,
                    exportOk: Boolean(exp.formats.png && exp.formats.svg)
                };
            })()`
        });
        assert.equal(_check.passed, true, JSON.stringify(_check.runs.map((r) => ({ errors: r.consoleErrors, page: r.pageErrors }))));
        for (const run of _check.runs) {
            assert.equal(run.result.report.passed, true, `${run.theme} verifyDiagrams failed: ${JSON.stringify(run.result.report)}`);
            assert.equal(run.result.dfCards, 3, `${run.theme} expected 3 dataflow reader cards`);
            assert.equal(run.result.lcCards, 2, `${run.theme} expected 2 lifecycle reader cards`);
            assert.equal(run.result.wfCards, 0, `${run.theme} expected 0 workflow reader cards`);
            assert.equal(run.result.hasDetail, true, `${run.theme} relationship popup must show edge detail`);
            assert.equal(run.result.hasCitation, true, `${run.theme} relationship popup must show edge citation`);
            assert.equal(run.result.hasClassification, true, `${run.theme} relationship popup must show edge classification`);
            assert.equal(run.result.seqGlyphClear, true, `${run.theme} sequence participant corner glyph must clear title and border`);
            assert.equal(run.result.exportOk, true, `${run.theme} PNG/SVG export must succeed`);
        }
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});
