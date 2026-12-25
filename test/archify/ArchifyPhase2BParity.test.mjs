import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as builders from '../../jam-archify/assets/diagram-builders.mjs';
import { buildSemanticIndex } from '../../jam-archify/assets/semantics.mjs';
import { inspectNativeAuthoring } from '../../jam-archify/assets/native-authoring.mjs';
import { ViewerController } from '../../jam-archify/assets/viewer-controller.mjs';
import { packageJamlArtifact } from '../../jam-archify/scripts/package-jaml-artifact.mjs';
import { runBrowserCheck, findChromeExecutable } from '../../jam-archify/scripts/archify-browser-check.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const JAM_UI_RUNTIME = resolve(REPO_ROOT, '../jam-ui/packages/jam-ui/dist/jam-ui.js');

globalThis.Styles = {
    layout: { connections: (args) => ({ path: ['layout', 'connections'], args }) },
    interact: { panNZoom: (args) => ({ path: ['interact', 'panNZoom'], args }), keyScope: (args) => ({ path: ['interact', 'keyScope'], args }) }
};

test('Phase 2B ERD: domain hues, crow-foot dual-symbol options, wrapped 4/5-table domains, and ERD key+cardinality legend', () => {
    assert.equal(typeof builders.erdConnectionOption, 'function', 'erdConnectionOption must be exported');

    const _c1 = builders.erdConnectionOption({ fromCardinality: 'one', toCardinality: 'many', fromOptional: false, toOptional: true, identifying: false });
    assert.equal(_c1.startSymbol, 'crowOne');
    assert.equal(_c1.endSymbol, 'crowManyOptional');
    assert.equal(_c1.type, 'dashed');

    const _c2 = builders.erdConnectionOption({ variant: 'many-to-one', identifying: true });
    assert.equal(_c2.startSymbol, 'crowMany');
    assert.equal(_c2.endSymbol, 'crowOne');

    const _c3 = builders.connectionVariantOption('one-to-many');
    assert.equal(_c3.startSymbol, 'crowOne');
    assert.equal(_c3.endSymbol, 'crowMany');

    const _b1 = builders.domainBand({ id: 'dom-a', label: 'Billing', left: 20, top: 60, width: 400, height: 300, toneIndex: 0 });
    const _b2 = builders.domainBand({ id: 'dom-b', label: 'Shipping', left: 460, top: 60, width: 400, height: 300, toneIndex: 2 });
    assert.notEqual(_b1.style.border, _b2.style.border, 'distinct domain bands must get distinct hues');

    const _t1 = builders.erdTableCard({
        id: 't1',
        semId: 't1',
        label: 'invoices',
        domain: 'dom-a',
        toneIndex: 0,
        row: 0,
        col: 0,
        left: 40,
        top: 100,
        columns: [
            { name: 'id', type: 'uuid', key: 'pk' },
            { name: 'code', type: 'text', key: 'uk' }
        ]
    });
    assert.ok(_t1.style.borderTop, 'erdTableCard with domain hue must have a colored top accent cap');
    assert.match(_t1.components[0].style.background, /color-mix/, 'erdTableCard header must be domain-tinted');
    assert.match(_t1.components[2].style.background || '', /color-mix/, 'erdTableCard odd row must have subtle zebra tint');

    // 4-table domain wrapped at maxPerRow=3: (0,0),(0,1),(0,2),(1,0) must PASS erd/domain-not-drawn!
    const _fourTables = [
        [0, 0, 'u1'],
        [0, 1, 'u2'],
        [0, 2, 'u3'],
        [1, 0, 'u4']
    ].map(([row, col, id]) =>
        builders.erdTableCard({
            id: `tbl-${id}`,
            semId: id,
            label: id,
            domain: 'dom-four',
            row,
            col,
            left: 40 + col * 260,
            top: 100 + row * 180,
            columns: [{ name: 'id', type: 'uuid', key: 'pk' }, ...(id === 'u2' ? [{ name: 'u1_id', type: 'uuid', key: 'fk', references: 'u1.id' }] : [])]
        })
    );
    const _connections = [
        {
            id: 'rel-u2-u1',
            from: '#tbl-u2',
            to: '#tbl-u1',
            archify: { variant: 'many-to-one', fromCardinality: 'many', toCardinality: 'one', toOptional: true }
        }
    ];
    const _erdDiagram = {
        type: 'erd',
        connections: _connections,
        canvas: { type: 'container', id: 'c-erd', style: { width: '900px', height: '500px' }, components: _fourTables }
    };
    const _report = inspectNativeAuthoring(_erdDiagram);
    assert.equal(_report.status, 'passed', `4-table wrapped domain must pass: ${JSON.stringify(_report.diagnostics)}`);

    // Foreign table inside bounding box (1,1) must FAIL erd/domain-not-drawn
    const _intruder = builders.erdTableCard({
        id: 'tbl-other',
        semId: 'other',
        label: 'other',
        domain: 'dom-other',
        row: 1,
        col: 1,
        left: 300,
        top: 280,
        columns: [{ name: 'id', type: 'uuid', key: 'pk' }]
    });
    const _badReport = inspectNativeAuthoring({
        ..._erdDiagram,
        canvas: { ..._erdDiagram.canvas, components: [..._fourTables, _intruder] }
    });
    assert.equal(_badReport.status, 'failed');
    assert.ok(_badReport.diagnostics.some((d) => d.code === 'erd/domain-not-drawn'));

    // ERD legend includes pk/fk + cardinality keys
    const _idx = buildSemanticIndex(_erdDiagram.canvas, _connections, [], { type: 'erd' });
    const _legKeys = _idx.legend().map((e) => e.key);
    assert.ok(_legKeys.includes('pk'), `ERD legend must include pk, got ${_legKeys}`);
    assert.ok(_legKeys.includes('fk'), `ERD legend must include fk, got ${_legKeys}`);
    assert.ok(_legKeys.includes('one') && _legKeys.includes('many'), `ERD legend must include one/many, got ${_legKeys}`);
});

test('Phase 2B Class: kind-keyed hues, lettered badge chip, all 6 UML dual-symbol markers, and UML legend', () => {
    const _cls = builders.classTypeCard({
        id: 'c1',
        semId: 'c1',
        label: 'Order',
        kind: 'class',
        left: 40,
        top: 80,
        attributes: [
            { name: 'id', type: 'uuid' },
            { name: 'total', type: 'int' }
        ]
    });
    const _iface = builders.classTypeCard({ id: 'c2', semId: 'c2', label: 'Payable', kind: 'interface', left: 340, top: 80, methods: [{ name: 'pay', returns: 'void' }] });
    const _rec = builders.classTypeCard({ id: 'c3', semId: 'c3', label: 'Money', kind: 'record', left: 640, top: 80, attributes: [{ name: 'cents', type: 'int' }] });

    assert.ok(_cls.style.borderTop && _iface.style.borderTop, 'class cards must have colored top accent cap');
    assert.notEqual(_cls.style.borderTop, _iface.style.borderTop, 'class and interface must have distinct kind hues');
    assert.match(JSON.stringify(_cls.components[0]), /"C"/, 'class header must show letter badge C');
    assert.match(JSON.stringify(_iface.components[0]), /"I"/, 'interface header must show letter badge I');
    assert.match(JSON.stringify(_rec.components[0]), /"R"/, 'record header must show letter badge R');

    // All 6 UML relationships specify BOTH startSymbol and endSymbol explicitly
    const _umlChecks = [
        ['inheritance', 'none', 'hollowArrow', undefined],
        ['realization', 'none', 'hollowArrow', 'dashed'],
        ['composition', 'diamond', 'none', undefined],
        ['aggregation', 'hollowDiamond', 'none', undefined],
        ['association', 'none', 'openArrow', undefined],
        ['dependency', 'none', 'openArrow', 'dashed']
    ];
    for (const [variant, startSym, endSym, lineType] of _umlChecks) {
        const _opt = builders.connectionVariantOption(variant);
        assert.equal(_opt.startSymbol, startSym, `${variant} startSymbol`);
        assert.equal(_opt.endSymbol, endSym, `${variant} endSymbol`);
        if (lineType) {
            assert.equal(_opt.type, lineType, `${variant} line type`);
        }
    }

    const _idx = buildSemanticIndex(
        { type: 'container', id: 'c-cls', components: [_cls, _iface, _rec] },
        [
            { id: 'e1', from: '#c1', to: '#c2', archify: { variant: 'realization' } },
            { id: 'e2', from: '#c1', to: '#c3', archify: { variant: 'composition' } }
        ],
        [],
        { type: 'class' }
    );
    const _legKeys = _idx.legend().map((e) => e.key);
    assert.deepEqual(_legKeys, ['realization', 'composition']);
});

test('Phase 2B Timeline: ISO-8601 proportional positioning, axis breaks, above/below card packing, stems & pins, and upstream tones', () => {
    assert.equal(typeof builders.computeTimelineLayout, 'function', 'computeTimelineLayout must be exported');
    assert.equal(typeof builders.timelineEventItem, 'function', 'timelineEventItem must be exported');

    const _events = [
        { id: 'ev1', at: '2026-12-20T09:00:00Z', title: 'Canary Started', kind: 'change', lane: 'Edge' },
        { id: 'ev2', at: '2026-12-20T09:10:00Z', title: 'Error Rate Spike', kind: 'alert', lane: 'Edge' },
        { id: 'ev3', at: '2026-12-20T09:20:00Z', title: 'Rollback Applied', kind: 'action', lane: 'Ops' },
        { id: 'ev4', at: '2026-12-20T15:20:00Z', title: 'Postmortem Closed', kind: 'recovery', lane: 'Ops' }
    ];
    const _layout = builders.computeTimelineLayout({
        events: _events,
        timezone: 'UTC',
        breaks: 'auto',
        axisWidth: 900
    });
    assert.ok(_layout.breaks.length >= 1, '6-hour quiet gap must produce a disclosed axis break');
    assert.match(_layout.breaks[0].label, /6h|≈/, `break label should describe ~6h gap, got ${_layout.breaks[0].label}`);

    // Without breaks, proportional ratio of ev2 (10m of 380m) must be far left (< 0.1), NOT uniform 0.333!
    const _noBreak = builders.computeTimelineLayout({ events: _events, timezone: 'UTC', breaks: 'none', axisWidth: 900 });
    assert.equal(_noBreak.breaks.length, 0);
    assert.ok(_noBreak.items[1].ratio < 0.08, `proportional ISO-8601 ratio for +10m/+380m should be ~0.026, got ${_noBreak.items[1].ratio}`);

    // Above/below alternating sides within same lane
    const _edgeItems = _layout.items.filter((i) => i.lane === 'Edge');
    assert.notEqual(_edgeItems[0].side, _edgeItems[1].side, 'adjacent events in same lane must alternate above/below centerline');

    // Axis renders hatched break chip
    const _axis = builders.timelineAxis({ left: _layout.axisLeft, top: _layout.axisTop, width: _layout.axisWidth, ticks: _layout.ticks, breaks: _layout.breaks });
    assert.match(JSON.stringify(_axis), /data-timeline-break/);

    // timelineEventItem emits stem + haloed pin dot + leading-accent card
    const _parts = builders.timelineEventItem(_layout.items[1]);
    assert.ok(Array.isArray(_parts) && _parts.length >= 3, 'timelineEventItem must emit stem, pin dot, and card');
    assert.match(JSON.stringify(_parts), /data-timeline-pin/);
    const _card = _parts.at(-1);
    assert.equal(_card.color, 'error', 'alert kind must use native error color context');
    assert.ok(_card.style.borderLeft, 'timeline card must have leading colored accent bar');
});

test('Phase 2B Tree: stacked leaf lists, subtree hue inheritance, initial collapsed: true, and Expand all control', () => {
    assert.equal(typeof builders.computeTreeLayout, 'function', 'computeTreeLayout must be exported');

    const _nodes = [
        { id: 'root', label: 'Platform', kind: 'root' },
        { id: 'b1', label: 'Runtime', parent: 'root', kind: 'branch', sublabel: 'Core engines' },
        { id: 'l1', label: 'Lychee', parent: 'b1', kind: 'leaf' },
        { id: 'l2', label: 'Pear', parent: 'b1', kind: 'leaf' },
        { id: 'l3', label: 'Papaya', parent: 'b1', kind: 'leaf' },
        { id: 'l4', label: 'Avocado', parent: 'b1', kind: 'leaf' },
        { id: 'b2', label: 'Workflows', parent: 'root', kind: 'branch', collapsed: true },
        { id: 'w1', label: 'Explainer', parent: 'b2', kind: 'leaf' },
        { id: 'w2', label: 'Story', parent: 'b2', kind: 'leaf' }
    ];
    const _layout = builders.computeTreeLayout({ nodes: _nodes, direction: 'down', leafStackThreshold: 3 });
    const _byId = new Map(_layout.nodes.map((n) => [n.semId, n]));

    // Subtree hue inheritance: b1 + l1..l4 share hue 0; b2 + w1..w2 share hue 1
    assert.equal(_byId.get('b1').subtreeToneIndex, 0);
    assert.equal(_byId.get('l1').subtreeToneIndex, 0);
    assert.equal(_byId.get('l4').subtreeToneIndex, 0);
    assert.equal(_byId.get('b2').subtreeToneIndex, 1);
    assert.equal(_byId.get('w1').subtreeToneIndex, 1);

    // Compact stacked leaves: l1..l4 (>=3 consecutive leaves under b1) stack vertically at same left!
    assert.equal(_byId.get('l1').stackedLeaf, true);
    assert.equal(_byId.get('l4').stackedLeaf, true);
    assert.equal(_byId.get('l1').left, _byId.get('l2').left);
    assert.ok(_byId.get('l2').top > _byId.get('l1').top, 'stacked leaves must progress vertically');

    // treeNodeCard renders stacked-leaf left spine and preserves collapsed: true in archify
    const _b2Card = builders.treeNodeCard(_byId.get('b2'));
    assert.equal(_b2Card.archify.collapsed, true);
    const _l1Card = builders.treeNodeCard(_byId.get('l1'));
    assert.ok(_l1Card.style.borderLeft, 'stacked leaf card must have colored left accent spine');

    // ViewerController initializes collapsedTrees from archify.collapsed: true and supports expandAllBranches()
    globalThis.CSS = { escape: (s) => s };
    const _cards = _layout.nodes.map((n) => builders.treeNodeCard(n));
    const _index = buildSemanticIndex({ type: 'container', id: 'c-tree', components: _cards }, _layout.connections, [], { type: 'tree' });
    const _ctrl = new ViewerController({ querySelector: () => null, querySelectorAll: () => [] }, { diagrams: [{ id: 'tree-main', label: 'Tree', type: 'tree', index: _index, connections: _layout.connections }], locale: 'en' });
    assert.equal(_ctrl.isBranchCollapsed('b2'), true, 'initial archify.collapsed: true must populate collapsedTrees');
    assert.equal(_ctrl.isNodeHiddenByTree('w1'), true, 'children of initially collapsed branch must start hidden');
    assert.equal(_ctrl.isBranchCollapsed('b1'), false);
    assert.equal(typeof _ctrl.expandAllBranches, 'function', 'ViewerController must expose expandAllBranches()');
    _ctrl.expandAllBranches();
    assert.equal(_ctrl.isBranchCollapsed('b2'), false);
    assert.equal(_ctrl.isNodeHiddenByTree('w1'), false);
});

test('Phase 2B browser gate: floating nav bar never overlaps 7-item waterfall legend, and Phase 2B ERD/Class/Timeline/Tree fixture passes Chrome geometry & export gates', async (t) => {
    const _chrome = findChromeExecutable();
    if (!_chrome || !existsSync(JAM_UI_RUNTIME)) {
        t.skip('Chrome or built jam-ui runtime unavailable');
        return;
    }

    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-p2b-'));
    try {
        // 1. Verify P1A 21-span waterfall legend has zero overlap with floating nav bar
        const _wfHtml = join(_tmp, 'session-waterfall.html');
        await packageJamlArtifact({
            source: join(REPO_ROOT, 'test/archify/fixtures/archify-session-waterfall.mjs'),
            output: _wfHtml,
            runtime: JAM_UI_RUNTIME,
            root: REPO_ROOT
        });
        const _wfCheck = await runBrowserCheck({
            htmlPath: _wfHtml,
            viewports: [[1440, 900]],
            themes: ['light'],
            evaluate: `(async () => {
                const _v = document.querySelector('[data-archify-viewer]');
                const _ctrl = _v.archifyViewer;
                const _leg = _ctrl.canvas.querySelector('[data-viewer-legend]').getBoundingClientRect();
                const _nav = _ctrl.part('navigation').getBoundingClientRect();
                const _overlaps = _leg.right > _nav.left + 1 && _nav.right > _leg.left + 1 && _leg.bottom > _nav.top + 1 && _nav.bottom > _leg.top + 1;
                return { overlaps: _overlaps, legBottom: _leg.bottom, navTop: _nav.top, scale: pear.getViewport(_ctrl.canvas).scale };
            })()`
        });
        assert.equal(_wfCheck.passed, true);
        assert.equal(_wfCheck.runs[0].result.overlaps, false, `floating nav bar must not overlap waterfall legend: ${JSON.stringify(_wfCheck.runs[0].result)}`);

        // 2. Verify Phase 2B 4-type showcase fixture (ERD + Class + Timeline + Tree)
        const _p2bFixture = join(REPO_ROOT, 'test/archify/fixtures/archify-phase2b-parity.mjs');
        assert.ok(existsSync(_p2bFixture), 'archify-phase2b-parity.mjs fixture must exist');
        const _p2bHtml = join(_tmp, 'phase2b.html');
        await packageJamlArtifact({
            source: _p2bFixture,
            output: _p2bHtml,
            runtime: JAM_UI_RUNTIME,
            root: REPO_ROOT
        });
        const _p2bCheck = await runBrowserCheck({
            htmlPath: _p2bHtml,
            viewports: [[1440, 900]],
            themes: ['light', 'dark'],
            evaluate: `(async () => {
                const _v = document.querySelector('[data-archify-viewer]');
                const _ctrl = _v.archifyViewer;
                const _report = await _v.verifyDiagrams();
                await _ctrl.showDiagram('p2b-tree');
                await new Promise(requestAnimationFrame);
                const _hasExpandAll = Boolean(_ctrl.root.querySelector('[data-viewer-expand-all]'));
                const _hiddenBefore = _ctrl.isNodeHiddenByTree('w1');
                _ctrl.expandAllBranches();
                await new Promise(requestAnimationFrame);
                const _hiddenAfter = _ctrl.isNodeHiddenByTree('w1');
                const _expandGoneAfter = !_ctrl.root.querySelector('[data-viewer-expand-all]');
                const _q1 = _ctrl.canvas.querySelector('#tree-q1')?.getBoundingClientRect();
                const _q2 = _ctrl.canvas.querySelector('#tree-q2')?.getBoundingClientRect();
                const _siblingsEqualH = Boolean(_q1 && _q2 && Math.abs(_q1.height - _q2.height) <= 1);
                const _exp = await _v.verifyViewer(['png', 'svg']);
                return { report: _report, hasExpandAll: _hasExpandAll, hiddenBefore: _hiddenBefore, hiddenAfter: _hiddenAfter, expandGoneAfter: _expandGoneAfter, siblingsEqualH: _siblingsEqualH, exportOk: Boolean(_exp.formats.png && _exp.formats.svg) };
            })()`
        });
        assert.equal(_p2bCheck.passed, true, JSON.stringify(_p2bCheck.runs.map((r) => ({ errors: r.consoleErrors, page: r.pageErrors }))));
        for (const run of _p2bCheck.runs) {
            assert.equal(run.result.report.passed, true, `${run.theme} verifyDiagrams failed: ${JSON.stringify(run.result.report)}`);
            const _tlReport = run.result.report.diagrams.find((d) => d.diagram === 'p2b-timeline');
            assert.equal(_tlReport.geometry.status, 'not-applicable', 'zero-edge timeline must report geometry.status = not-applicable');
            assert.equal(_tlReport.geometry.diagnostics.length, 0, 'zero-edge timeline must have 0 geometry warnings');
            assert.equal(run.result.siblingsEqualH, true, 'sibling leaves under Quality Gates must share equal height');
            assert.equal(run.result.hasExpandAll, true, 'Expand all button must appear when tree starts with collapsed branch');
            assert.equal(run.result.hiddenBefore, true);
            assert.equal(run.result.hiddenAfter, false);
            assert.equal(run.result.expandGoneAfter, true);
            assert.equal(run.result.exportOk, true);
        }
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});
