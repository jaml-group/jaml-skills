import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { waterfallAxis, waterfallSpanRow, erdTableCard, classTypeCard, connectionVariantOption } from '../../jam-archify/assets/diagram-builders.mjs';
import { buildSemanticIndex, classKinds, timelineKinds } from '../../jam-archify/assets/semantics.mjs';
import { inspectNativeAuthoring } from '../../jam-archify/assets/native-authoring.mjs';
import { createExportJaml } from '../../jam-archify/assets/viewer-export.mjs';
import { ViewerController } from '../../jam-archify/assets/viewer-controller.mjs';
import { renderPassport, renderRelationship } from '../../jam-archify/assets/viewer-panels.mjs';
import { presets } from '../../jam-archify/assets/viewer-ui.mjs';
import { packageJamlArtifact } from '../../jam-archify/scripts/package-jaml-artifact.mjs';
import { runBrowserCheck, findChromeExecutable } from '../../jam-archify/scripts/archify-browser-check.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const JAM_UI_RUNTIME = resolve(REPO_ROOT, '../jam-ui/packages/jam-ui/dist/jam-ui.js');

globalThis.Styles = {
    layout: { connections: (args) => ({ path: ['layout', 'connections'], args }) },
    interact: { panNZoom: (args) => ({ path: ['interact', 'panNZoom'], args }), keyScope: (args) => ({ path: ['interact', 'keyScope'], args }) }
};

test('Phase 1A: semantics supports class record, upstream timeline kinds, waterfall metadata, and edge detail/citations', () => {
    assert.ok(classKinds.includes('record'), 'classKinds must include record');
    for (const k of ['default', 'change', 'alert', 'recovery']) {
        assert.ok(timelineKinds.includes(k), `timelineKinds must include ${k}`);
    }

    const _wfCanvas = {
        type: 'container',
        id: 'wf-canvas',
        components: [
            {
                type: 'container',
                id: 'wf-open',
                archify: {
                    id: 'openSpan',
                    label: 'T7 当前瀑布图请求（进行中）',
                    kind: 'span',
                    startMs: 600000,
                    durationMs: 0,
                    totalMs: 600000,
                    service: 'agent-loop',
                    status: 'incomplete',
                    unit: 's',
                    open: true,
                    hasChildren: false
                }
            },
            {
                type: 'container',
                id: 'wf-err',
                archify: {
                    id: 'errSpan',
                    label: 'Tool Retry Error',
                    kind: 'critical',
                    startMs: 10000,
                    durationMs: 5000,
                    service: 'tool-exec',
                    status: 'error',
                    unit: 's'
                }
            }
        ]
    };
    const _edges = [
        {
            id: 'e-wf',
            from: '#wf-err',
            to: '#wf-open',
            label: 'triggers',
            archify: {
                variant: 'causal',
                detail: 'Failed tool retry delayed final waterfall turn.',
                citations: [{ path: 'src/agent/loop.ts', line: 42, label: 'retry loop' }]
            }
        }
    ];

    const _index = buildSemanticIndex(_wfCanvas, _edges, [], { type: 'waterfall' });
    const _open = _index.nodeById.get('openSpan');
    assert.equal(_open.service, 'agent-loop');
    assert.equal(_open.status, 'incomplete');
    assert.equal(_open.unit, 's');
    assert.equal(_open.open, true);
    assert.equal(_open.durationMs, 0);

    const _edge = _index.edgeById.get('e-wf');
    assert.equal(_edge.detail, 'Failed tool retry delayed final waterfall turn.');
    assert.deepEqual(_edge.citations, [{ path: 'src/agent/loop.ts', line: 42, label: 'retry loop' }]);

    const _report = inspectNativeAuthoring({ type: 'waterfall', canvas: _wfCanvas, connections: _edges });
    assert.equal(_report.status, 'passed', JSON.stringify(_report.diagnostics));
});

test('Phase 1A: waterfallSpanRow uses compact geometry, proportional width (no 140px floor), real pixel indent, external duration label, and full 8-kind + service OKLab color model', () => {
    const _kinds = ['request', 'service', 'cache', 'database', 'queue', 'span', 'external', 'critical'];
    const _barPaints = new Set();
    for (const kind of _kinds) {
        const _parts = waterfallSpanRow({
            id: `wf-${kind}`,
            semId: kind,
            label: `Span ${kind}`,
            kind,
            startMs: 100,
            durationMs: 20,
            totalMs: 1000,
            axisLeft: 260,
            axisWidth: 700,
            top: 100
        });
        const _bar = _parts.find((p) => p.id === `wf-${kind}`);
        assert.ok(_bar, `bar missing for ${kind}`);
        assert.ok(Number.parseFloat(_bar.style.width) <= 20, `proportional bar width expected (~14px), got ${_bar.style.width}`);
        assert.ok(Number.parseFloat(_bar.style.height) <= 28, `compact bar height expected, got ${_bar.style.height}`);
        assert.equal(_bar.components?.length ?? 0, 0, 'bar must not cram nowrap text labels inside narrow bar');
        _barPaints.add(`${_bar.color || ''}|${_bar.style.background}|${_bar.style.border}`);
    }
    assert.ok(_barPaints.size >= 7, `expected >= 7 distinct paints across 8 waterfall kinds, got ${_barPaints.size}`);

    // Real pixel indentation (depth * 18px) and external duration label
    const _d0 = waterfallSpanRow({ id: 's0', semId: 's0', label: 'Root', kind: 'request', startMs: 0, durationMs: 600000, totalMs: 600000, hasChildren: true, indent: 0, axisLeft: 280, axisWidth: 700, top: 100, unit: 's' });
    const _d1 = waterfallSpanRow({ id: 's1', semId: 's1', label: 'Child', kind: 'service', startMs: 0, durationMs: 60000, totalMs: 600000, indent: 1, axisLeft: 280, axisWidth: 700, top: 134, unit: 's' });
    const _d2 = waterfallSpanRow({ id: 's2', semId: 's2', label: 'Grandchild', kind: 'cache', startMs: 0, durationMs: 20000, totalMs: 600000, indent: 2, axisLeft: 280, axisWidth: 700, top: 168, unit: 's' });
    const _t0 = _d0.find((p) => p.id === 's0-row-title');
    const _t1 = _d1.find((p) => p.id === 's1-row-title');
    const _t2 = _d2.find((p) => p.id === 's2-row-title');
    assert.equal(Number.parseFloat(_t1.style.left) - Number.parseFloat(_t0.style.left), 18);
    assert.equal(Number.parseFloat(_t2.style.left) - Number.parseFloat(_t1.style.left), 18);
    assert.ok(!_t1.cap.startsWith('  '), 'indentation must use pixel offset, not collapsible ASCII spaces');

    const _dur1 = _d1.find((p) => p.attrs?.['data-waterfall-duration'] === 's1');
    const _bar1 = _d1.find((p) => p.id === 's1');
    assert.ok(_dur1, 'external duration label must exist');
    assert.equal(Number.parseFloat(_dur1.style.left), Number.parseFloat(_bar1.style.left) + Number.parseFloat(_bar1.style.width) + 7);
    assert.match(_dur1.cap, /60\s*s/);

    // Open / incomplete zero-duration span never fabricates 10ms and uses dashed warn bar
    const _openRow = waterfallSpanRow({
        id: 't7',
        semId: 't7',
        label: 'T7 当前瀑布图请求（进行中）',
        kind: 'span',
        startMs: 600000,
        durationMs: 0,
        totalMs: 600000,
        status: 'incomplete',
        open: true,
        indent: 1,
        axisLeft: 280,
        axisWidth: 700,
        top: 202,
        unit: 's',
        detail: '时长未知：请求尚未结束，未编造数值'
    });
    const _openBar = _openRow.find((p) => p.id === 't7');
    const _openDur = _openRow.find((p) => p.attrs?.['data-waterfall-duration'] === 't7');
    assert.equal(_openBar.color, 'warn');
    assert.match(_openBar.style.border, /dashed/);
    assert.doesNotMatch(_openDur.cap, /10\s*ms|600010/);
    assert.equal(_openBar.archify.durationMs, 0);
});

test('Phase 1A: erdTableCard handles composite key arrays without TypeError and renders previousType', () => {
    const _card = erdTableCard({
        id: 'tbl-join',
        semId: 'join_table',
        label: 'order_tags',
        left: 40,
        top: 80,
        columns: [
            { name: 'order_id', type: 'uuid', key: ['pk', 'fk'], references: 'orders.id' },
            { name: 'very_long_composite_audit_correlation_key', type: 'bigint', previousType: 'integer' }
        ]
    });
    const _firstRow = _card.components[1];
    const _textBlob = JSON.stringify(_firstRow);
    assert.match(_textBlob, /"PK"/);
    assert.match(_textBlob, /"FK"/);
    assert.match(JSON.stringify(_card.components[2]), /integer → bigint/);
});

test('Phase 1A: classTypeCard formats parameters/returns/static/abstract, supports record, swaps abstract/interface dashed border, and wires hollowArrow/dot', () => {
    const _abs = classTypeCard({
        id: 'cls-abs',
        semId: 'base',
        label: 'BaseWorker',
        kind: 'abstract',
        left: 40,
        top: 80,
        attributes: [{ visibility: 'protected', name: 'count', type: 'number', static: true }],
        methods: [
            { visibility: 'public', name: 'execute', parameters: ['ctx: Context', 'retries: number'], returns: 'Promise<void>', abstract: true },
            { visibility: 'private', name: 'createDefault', parameters: '', returns: 'BaseWorker', static: true }
        ]
    });
    assert.equal(_abs.style.borderStyle, 'dashed', 'abstract class must have dashed border');
    const _absText = JSON.stringify(_abs);
    assert.match(_absText, /# count: number/);
    assert.match(_absText, /\+ execute\(ctx: Context, retries: number\): Promise<void>/);
    assert.match(_absText, /- createDefault\(\): BaseWorker/);
    assert.match(_absText, /"textDecoration":"underline"/);
    assert.match(_absText, /"fontStyle":"italic"/);

    const _iface = classTypeCard({
        id: 'cls-if',
        semId: 'iface',
        label: 'Runnable',
        kind: 'interface',
        left: 360,
        top: 80,
        methods: [{ visibility: 'public', name: 'run', returns: 'void' }]
    });
    assert.notEqual(_iface.style.borderStyle, 'dashed', 'interface must NOT have dashed border (swapped to abstract)');

    const _rec = classTypeCard({
        id: 'cls-rec',
        semId: 'rec',
        label: 'SpanRecord',
        kind: 'record',
        left: 680,
        top: 80,
        attributes: [{ visibility: 'public', name: 'id', type: 'string' }]
    });
    assert.equal(_rec.archify.stereotype, '«record»');

    assert.equal(connectionVariantOption('inheritance').endSymbol, 'hollowArrow');
    assert.equal(connectionVariantOption('realization').endSymbol, 'hollowArrow');
    assert.equal(connectionVariantOption('realization').type, 'dashed');
    assert.equal(connectionVariantOption('default', { sequence: true }).startSymbol, 'dot');
    assert.notEqual(connectionVariantOption('return', { sequence: true }).startSymbol, 'dot');
});

test('Phase 1A: viewer-panels renders waterfall timing/share, class method parameters/returns, and edge detail/citations', () => {
    const _wfNode = {
        type: 'container',
        id: 'span-a',
        archify: {
            id: 'spanA',
            label: 'Charge Card',
            kind: 'critical',
            startMs: 100,
            durationMs: 200,
            totalMs: 400,
            service: 'payments',
            status: 'error',
            unit: 'ms',
            detail: 'PSP timeout'
        }
    };
    const _clsNode = {
        type: 'container',
        id: 'cls-a',
        archify: {
            id: 'clsA',
            label: 'Worker',
            kind: 'class',
            methods: [{ visibility: 'public', name: 'run', parameters: 'job: Job', returns: 'boolean' }]
        }
    };
    const _wfIndex = buildSemanticIndex({ type: 'container', components: [_wfNode] }, [], [], { type: 'waterfall' });
    const _clsIndex = buildSemanticIndex(
        { type: 'container', components: [_clsNode] },
        [
            {
                id: 'e1',
                from: '#cls-a',
                to: '#cls-a',
                label: 'retries',
                archify: { variant: 'dependency', detail: 'Bounded exponential backoff', citations: [{ path: 'src/worker.ts', line: 12 }] }
            }
        ],
        [],
        { type: 'class' }
    );

    const _rendered = [];
    const _mockCtrl = (index, selection) => ({
        index,
        selection,
        locale: 'en',
        isStandalone: true,
        diagram: { repository: null },
        options: {},
        w: {
            explain: 'Explanation',
            attributes: 'Columns / Attributes',
            methods: 'Methods',
            evidence: 'Evidence',
            context: 'Context',
            tag: 'Tag',
            brand: 'Brand',
            drilldown: 'Drill down',
            localOnly: 'Local reference only',
            upstream: 'Upstream',
            downstream: 'Downstream',
            copy: 'Copy link',
            relationships: 'Direct relationships',
            payload: 'Payload',
            play: 'Play',
            previous: 'Previous',
            next: 'Next',
            openInHost: 'Open file',
            expandBranch: 'Expand',
            collapseBranch: 'Collapse'
        },
        panel(title, components) {
            _rendered.push({ title, components });
        },
        close() {}
    });

    renderPassport(_mockCtrl(_wfIndex, { type: 'focus', id: 'spanA' }));
    const _wfPanelJson = JSON.stringify(_rendered.at(-1));
    assert.match(_wfPanelJson, /50%|50\.0%/, 'Passport must show timing share %');
    assert.match(_wfPanelJson, /payments/, 'Passport must show service');
    assert.match(_wfPanelJson, /error/i, 'Passport must show status');

    renderPassport(_mockCtrl(_clsIndex, { type: 'focus', id: 'clsA' }));
    const _clsPanelJson = JSON.stringify(_rendered.at(-1));
    assert.match(_clsPanelJson, /run\(job: Job\): boolean/, 'Passport must format method.parameters and returns');

    renderRelationship(_mockCtrl(_clsIndex, { type: 'relation', id: 'e1' }));
    const _relPanelJson = JSON.stringify(_rendered.at(-1));
    assert.match(_relPanelJson, /Bounded exponential backoff/, 'Relationship popup must render edge.detail');
    assert.match(_relPanelJson, /src\/worker\.ts:12/, 'Relationship popup must render edge.citations');
});

test('Phase 1A safeguards: IME isComposing guard, zero createElement("button"), presets imported in viewer-export, and static exportLegend swatches', async () => {
    const _assetsDir = join(REPO_ROOT, 'jam-archify/assets');
    const _files = (await readdir(_assetsDir)).filter((f) => f.endsWith('.mjs'));
    for (const file of _files) {
        const _src = await readFile(join(_assetsDir, file), 'utf8');
        assert.doesNotMatch(_src, /createElement\s*\(\s*['"]button['"]\s*\)/, `${file} must not call document.createElement('button')`);
    }

    const _exportSrc = await readFile(join(_assetsDir, 'viewer-export.mjs'), 'utf8');
    assert.match(_exportSrc, /import\s*\{[^}]*\bpresets\b[^}]*\}\s*from\s*['"]\.\/viewer-ui\.mjs['"]/, 'viewer-export.mjs must import presets from viewer-ui.mjs');
    assert.ok(presets.includes('classic'));

    // Verify keydown ignores isComposing events
    const _nodes = [{ type: 'container', id: 'a', archify: { id: 'a', label: 'A', kind: 'backend' } }];
    const _index = buildSemanticIndex({ type: 'container', components: _nodes }, [], []);
    const _ctrl = new ViewerController({ querySelector: () => null, querySelectorAll: () => [] }, { diagrams: [{ id: 'd', label: 'D', type: 'architecture', index: _index, connections: [] }], locale: 'en' });
    let _opened = false;
    _ctrl.open = () => {
        _opened = true;
    };
    _ctrl.keydown({ key: '/', isComposing: true, preventDefault() {}, composedPath: () => [] });
    assert.equal(_opened, false, 'ViewerController.keydown must ignore IME composition events');

    // Verify exportLegend emits static container + swatch + label pairs (no controls) and passes createExportJaml
    const _legend = _ctrl.exportLegend();
    assert.ok(_legend.length === 1);
    const _legendJson = JSON.stringify(_legend);
    assert.match(_legendJson, /data-legend-swatch/, 'exportLegend must emit inline-styled swatch elements');
    assert.doesNotMatch(_legendJson, /"type":"button/, 'exportLegend must never emit button controls');

    const _diagram = {
        id: 'd',
        type: 'architecture',
        connections: [],
        canvas: { type: 'container', id: 'c', style: { width: '600px', height: '300px' }, components: _nodes }
    };
    assert.doesNotThrow(() => createExportJaml(_diagram, { prefix: 'exp-leg', legend: _legend }));
});

test('Phase 1A browser gate: 21-span CJK session-4c06fa0e waterfall renders >=4 computed paints, zero overflow, zero 10ms fabrication, true indent, legend swatches, and clean export', async (t) => {
    const _chrome = findChromeExecutable();
    if (!_chrome || !existsSync(JAM_UI_RUNTIME)) {
        t.skip('Chrome or built jam-ui runtime unavailable');
        return;
    }

    const _fixturePath = join(REPO_ROOT, 'test/archify/fixtures/archify-session-waterfall.mjs');
    assert.ok(existsSync(_fixturePath), 'regression fixture archify-session-waterfall.mjs must exist');

    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-p1a-'));
    try {
        const _html = join(_tmp, 'session-waterfall.html');
        await packageJamlArtifact({
            source: _fixturePath,
            output: _html,
            runtime: JAM_UI_RUNTIME,
            root: REPO_ROOT
        });

        const _eval = `(async () => {
            const _viewer = document.querySelector('[data-archify-viewer]');
            const _ctrl = _viewer.archifyViewer;
            const _diagReport = await _viewer.verifyDiagrams();
            const _canvas = _ctrl.canvas;
            const _bars = [..._canvas.querySelectorAll('[data-waterfall-bar]')];
            const _paints = new Set(_bars.map((el) => {
                const _cs = getComputedStyle(el);
                return _cs.backgroundColor + '|' + _cs.borderTopColor + '|' + _cs.borderTopStyle;
            }));
            const _has10msFab = /10\\s*ms|600010/.test(_canvas.textContent || '');
            const _t0 = _canvas.querySelector('#wf-run-row-title')?.getBoundingClientRect();
            const _t1 = _canvas.querySelector('#wf-t1-row-title')?.getBoundingClientRect();
            const _t2 = _canvas.querySelector('#wf-t1a-row-title')?.getBoundingClientRect();
            const _scale = pear.getViewport(_canvas).scale;
            const _swatches = [..._canvas.querySelectorAll('[data-viewer-legend] [data-legend-swatch]')].map((el) => {
                const _r = el.getBoundingClientRect();
                const _bg = getComputedStyle(el).backgroundColor;
                return { key: el.getAttribute('data-legend-swatch'), w: _r.width, h: _r.height, bg: _bg };
            });
            const _swatchByKey = Object.fromEntries(_swatches.map((s) => [s.key, s.bg]));
            const _serviceLegendMatches =
                _swatchByKey['session-orchestrator'] === getComputedStyle(_canvas.querySelector('#wf-t1a')).backgroundColor &&
                _swatchByKey['ui-composer'] === getComputedStyle(_canvas.querySelector('#wf-t2c')).backgroundColor &&
                _swatchByKey['docs-verifier'] === getComputedStyle(_canvas.querySelector('#wf-t5b')).backgroundColor &&
                _swatchByKey['bridge-sync'] === getComputedStyle(_canvas.querySelector('#wf-t6')).backgroundColor &&
                _swatchByKey['error'] === getComputedStyle(_canvas.querySelector('#wf-t4a')).backgroundColor;
            const _sig = (el) => {
                const _cs = getComputedStyle(el);
                return _cs.backgroundColor + '|' + _cs.borderTopColor + '|' + _cs.borderTopStyle;
            };
            const _fourModes = new Set([
                _sig(_canvas.querySelector('#wf-t2b')),
                _sig(_canvas.querySelector('#wf-t2')),
                _sig(_canvas.querySelector('#wf-t4a')),
                _sig(_canvas.querySelector('#wf-t7'))
            ]).size;
            const _rT2 = _canvas.querySelector('#wf-t2').getBoundingClientRect();
            const _rT2b = _canvas.querySelector('#wf-t2b').getBoundingClientRect();
            const _rT3b = _canvas.querySelector('#wf-t3b').getBoundingClientRect();
            const _rT5b = _canvas.querySelector('#wf-t5b').getBoundingClientRect();

            // Live replay non-distortion check
            _ctrl.setMotion(true);
            await new Promise((r) => setTimeout(r, 380));
            const _durTransform = getComputedStyle(_canvas.querySelector('[data-waterfall-duration="wf-t2"]')).transform;
            const _titleTransform = getComputedStyle(_canvas.querySelector('#wf-t2-row-title')).transform;
            _ctrl.setMotion(false);
            await new Promise(requestAnimationFrame);

            // 4-color theme (Island-equivalent) diversity check: strip --jam-ac-color-05..09 / --jam-ac-text-05..09 so OKLab fallback must carry tones 5-6
            for (const idx of ['05', '06', '07', '08', '09']) {
                _canvas.style.setProperty('--jam-ac-color-' + idx, 'initial');
                _canvas.style.setProperty('--jam-ac-text-' + idx, 'initial');
            }
            await new Promise(requestAnimationFrame);
            const _islandPaints = new Set(_bars.map(_sig)).size;
            for (const idx of ['05', '06', '07', '08', '09']) {
                _canvas.style.removeProperty('--jam-ac-color-' + idx);
                _canvas.style.removeProperty('--jam-ac-text-' + idx);
            }
            await new Promise(requestAnimationFrame);

            // Prove verifyDiagrams catches canvas overflow even when inside letterboxed viewport
            const _probe = document.createElement('div');
            _probe.id = 'overflow-probe';
            _probe.setAttribute('data-waterfall-duration', 'probe');
            Object.assign(_probe.style, { position: 'absolute', left: (_canvas.offsetWidth + 40) + 'px', top: '40px', width: '60px', height: '16px' });
            _canvas.appendChild(_probe);
            const _overflowReport = await _viewer.verifyDiagrams();
            _probe.remove();

            const _exportCheck = await _viewer.verifyViewer(['png', 'svg', 'card']);
            return {
                diagReport: _diagReport,
                barCount: _bars.length,
                distinctPaints: _paints.size,
                fourModes: _fourModes,
                islandPaints: _islandPaints,
                has10msFab: _has10msFab,
                indent01: _t1 && _t0 ? (_t1.left - _t0.left) / _scale : 0,
                indent12: _t2 && _t1 ? (_t2.left - _t1.left) / _scale : 0,
                propRatio: _rT5b.width / Math.max(1, _rT3b.width),
                childInsideParent: _rT2b.right <= _rT2.right + 1,
                durTransform: _durTransform,
                titleTransform: _titleTransform,
                overflowCaught: !_overflowReport.passed && _overflowReport.diagrams[0].canvasOutside.includes('overflow-probe'),
                swatches: _swatches,
                serviceLegendMatches: _serviceLegendMatches,
                exportFormats: Object.keys(_exportCheck.formats)
            };
        })()`;

        const _check = await runBrowserCheck({
            htmlPath: _html,
            viewports: [[1440, 900]],
            themes: ['light', 'dark'],
            evaluate: _eval
        });
        assert.equal(_check.passed, true, JSON.stringify(_check.runs.map((r) => ({ errors: r.consoleErrors, page: r.pageErrors }))));
        for (const run of _check.runs) {
            assert.equal(run.result.diagReport.passed, true, `${run.theme} verifyDiagrams failed: ${JSON.stringify(run.result.diagReport)}`);
            assert.equal(run.result.diagReport.diagrams[0].geometry.status, 'not-applicable', 'zero-edge waterfall must report geometry.status = not-applicable');
            assert.equal(run.result.diagReport.diagrams[0].geometry.diagnostics.length, 0, 'zero-edge waterfall must have 0 geometry warnings');
            assert.equal(run.result.serviceLegendMatches, true, 'service-tinted waterfall legend swatches must match span bar fills');
            assert.equal(run.result.barCount, 21);
            assert.ok(run.result.distinctPaints >= 4, `${run.theme} expected >= 4 computed paints, got ${run.result.distinctPaints}`);
            assert.equal(run.result.fourModes, 4, `${run.theme} leaf/parent/error/open must produce 4 distinct styles`);
            assert.ok(run.result.islandPaints >= 4, `${run.theme} Island 4-color theme must retain >= 4 computed paints`);
            assert.equal(run.result.has10msFab, false, 'zero 10ms fabrication');
            assert.ok(run.result.indent01 >= 14, `expected depth 0->1 indent >= 14px, got ${run.result.indent01}`);
            assert.ok(run.result.indent12 >= 14, `expected depth 1->2 indent >= 14px, got ${run.result.indent12}`);
            assert.ok(run.result.propRatio >= 2.2, `expected proportional width ratio >= 2.2, got ${run.result.propRatio}`);
            assert.equal(run.result.childInsideParent, true, 'child bar must fit inside parent bar bounds');
            assert.equal(run.result.durTransform, 'none', 'Live replay must not distort external duration label');
            assert.equal(run.result.titleTransform, 'none', 'Live replay must not distort row title');
            assert.equal(run.result.overflowCaught, true, 'verifyViewerDiagrams must catch right-edge canvas overflow');
            assert.ok(run.result.swatches.length >= 4, 'expected colored legend swatches');
            assert.ok(
                run.result.swatches.every((s) => s.w >= 6 && s.h >= 6 && s.bg !== 'rgba(0, 0, 0, 0)'),
                JSON.stringify(run.result.swatches)
            );
            assert.deepEqual(run.result.exportFormats, ['png', 'svg', 'card']);
        }
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});
