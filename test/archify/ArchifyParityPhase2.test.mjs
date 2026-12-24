import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveBrandMark, listBrandCatalog, createPinnedBrandMark } from '../../jam-archify/assets/brands.mjs';
import { localizeError, formatProviderSourceUrl, resolveReadingLinkTemplate, readValidatedFromParam, nativeDefinition } from '../../jam-archify/assets/viewer-ui.mjs';
import { createExportJaml } from '../../jam-archify/assets/viewer-export.mjs';
import { inspectNativeAuthoring } from '../../jam-archify/assets/native-authoring.mjs';
import { createComparisonViewer } from '../../jam-archify/assets/compare-viewer.jaml.mjs';
import { runCli, checkUpdateNotice } from '../../jam-archify/bin/jam-archify.mjs';
import { snapshotNativeArchitecture, compareNativeArchitectures } from '../../jam-archify/scripts/archify-architecture-compare.mjs';
import { edgeLabel } from '../../jam-archify/assets/diagram-builders.mjs';
import { importWorkflowJsonToJaml, importMermaidToJaml, importToNativeJaml } from '../../jam-archify/scripts/archify-workflow-import.mjs';
import { watchJamlArtifact } from '../../jam-archify/scripts/archify-watch.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

globalThis.Styles = {
    layout: { connections: (args) => ({ path: ['layout', 'connections'], args }) },
    interact: { panNZoom: (args) => ({ path: ['interact', 'panNZoom'], args }), keyScope: (args) => ({ path: ['interact', 'keyScope'], args }) }
};

test('brands catalog resolves offline SVG data URIs and supports pinned user marks', () => {
    const _catalog = listBrandCatalog();
    assert.ok(_catalog.length >= 30);
    const _pg = resolveBrandMark('postgresql');
    assert.equal(_pg.key, 'postgresql');
    assert.ok(_pg.dataUri.startsWith('data:image/svg+xml'));
    assert.equal(_pg.license, 'MIT');
    assert.equal(resolveBrandMark('nonexistent-brand-xyz'), null);
    assert.equal(resolveBrandMark('constructor'), null);
    assert.equal(resolveBrandMark('toString'), null);
    assert.equal(resolveBrandMark('__proto__'), null);

    const _pinned = createPinnedBrandMark({
        name: 'Acme',
        label: 'Acme Cloud',
        mediaType: 'image/svg+xml',
        bytes: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"/></svg>'),
        sourceUrl: 'https://example.com/acme.svg',
        sha256: '0'.repeat(64)
    });
    assert.equal(_pinned.name, 'Acme');
    assert.equal(_pinned.sha256, '0'.repeat(64));
    assert.ok(_pinned.dataUri.startsWith('data:image/svg+xml;base64,'));
});

test('viewer-ui localizes errors, formats commit-pinned GitHub/Gitee URLs, and validates reading link templates fail-closed', () => {
    assert.match(localizeError(new Error('Invalid reading link template: bad'), 'zh-CN'), /阅读链接模板无效/);
    assert.equal(localizeError(new Error('Raw message'), 'en'), 'Raw message');

    const _rev = 'a'.repeat(40);
    const _gh = formatProviderSourceUrl({ linkMode: 'web', url: 'https://github.com/example-org/example-repo.git', revision: _rev }, { path: 'src/app.ts', line: 10, endLine: 25 });
    assert.equal(_gh, `https://github.com/example-org/example-repo/blob/${_rev}/src/app.ts#L10-L25`);
    const _gitee = formatProviderSourceUrl({ linkMode: 'web', url: 'https://gitee.com/example-org/example-repo', revision: _rev }, { path: 'src/app.ts', line: 10, endLine: 25 });
    assert.equal(_gitee, `https://gitee.com/example-org/example-repo/blob/${_rev}/src/app.ts#L10-25`);
    assert.equal(formatProviderSourceUrl({ linkMode: 'web', url: 'https://github.com/example-org/example-repo', revision: 'main' }, { path: 'src/app.ts' }), null);

    assert.equal(resolveReadingLinkTemplate('https://docs.example.com/arch?view={state}', 'diagram=sys&focus=api'), 'https://docs.example.com/arch?view=diagram%3Dsys%26focus%3Dapi');
    assert.throws(() => resolveReadingLinkTemplate('javascript:alert({state})', 'a=1'), /Invalid reading link template/);
    assert.throws(() => resolveReadingLinkTemplate('https://user:pass@example.com/{state}', 'a=1'), /Invalid reading link template/);
    assert.throws(() => resolveReadingLinkTemplate('https://example.com/no-placeholder', 'a=1'), /Invalid reading link template/);
    assert.throws(() => resolveReadingLinkTemplate('https://example.com/{state}/{state}', 'a=1'), /Invalid reading link template/);

    assert.equal(readValidatedFromParam('?from=overview.html'), 'overview.html');
    assert.equal(readValidatedFromParam('?from=../escape.html'), null);
    assert.equal(readValidatedFromParam('?from=https://evil.test/x.html'), null);
});

test('nativeDefinition and createExportJaml preserve static brand/change styling while stripping interactive chrome', () => {
    const _connections = [{ id: 'c1', from: '#n1', to: '#n2', startAnchor: 'right', endAnchor: 'left' }];
    const _diagram = {
        id: 'pr-view',
        type: 'architecture',
        connections: _connections,
        canvas: {
            type: 'container',
            id: 'canvas',
            style: { width: '900px', height: '420px' },
            styles: [Styles.layout.connections({ connections: _connections })],
            components: [
                {
                    type: 'container',
                    id: 'n1',
                    archify: { id: 'api', label: 'API', kind: 'backend', brand: 'nodejs', change: 'added', emphasis: true, href: 'detail.html', evidence: [{ path: 'src/api.ts' }] },
                    style: { left: '40px', top: '80px', width: '220px', height: '100px' },
                    components: [{ type: 'label', cap: 'API' }]
                },
                {
                    type: 'container',
                    id: 'n2',
                    archify: { id: 'db', label: 'DB', kind: 'database', change: 'removed' },
                    style: { left: '440px', top: '80px', width: '220px', height: '100px' },
                    components: [{ type: 'label', cap: 'DB' }]
                }
            ]
        }
    };

    const _live = nativeDefinition(_diagram.canvas);
    assert.equal(_live.components[0].attrs['data-archify-change'], 'added');
    assert.equal(_live.components[0].attrs['data-archify-drilldown'], 'detail.html');
    assert.ok(_live.components[0].components.some((c) => c.attrs?.['data-archify-brand'] === 'nodejs'));
    assert.ok(_live.components[0].components.some((c) => c.attrs?.['data-archify-drilldown-mark'] !== undefined));

    const _exported = createExportJaml(_diagram, { prefix: 'exp-pr' });
    assert.equal(_exported.canvas.components[0].attrs?.['data-archify-drilldown'], undefined);
    assert.equal(_exported.canvas.components[0].color, 'success');
    assert.equal(_exported.canvas.components[0].style.borderColor, 'var(--jam-color-fg-primary)');
    assert.equal(_exported.canvas.components[1].color, 'error');
    assert.equal(_exported.canvas.components[1].style.borderStyle, 'dashed');
    assert.ok(_exported.canvas.components[0].components.some((c) => c.attrs?.['data-archify-brand'] === 'nodejs'));
    assert.ok(!_exported.canvas.components[0].components.some((c) => c.attrs?.['data-archify-drilldown-mark'] !== undefined));
});

test('jam-ocr-diagrams passes native authoring including workflow lane enforcement and deployment profile gate', async () => {
    const _mod = await import('./fixtures/jam-ocr-diagrams.mjs');
    const _diagrams = _mod.ocrDiagrams;
    assert.ok(Array.isArray(_diagrams) && _diagrams.length === 3);

    const _wf = _diagrams.find((d) => d.type === 'workflow');
    const _wfReport = await inspectNativeAuthoring(_wf);
    assert.equal(_wfReport.status, 'passed', JSON.stringify(_wfReport.diagnostics));

    const _arch = _diagrams.find((d) => d.type === 'architecture');
    const _deployReport = await inspectNativeAuthoring(_arch, { deployment: { enabled: true } });
    assert.ok(Array.isArray(_deployReport.checks));
    assert.ok(_deployReport.checks.some((c) => c.id === 'deployment/boundaries'));
});

test('workflow and Mermaid compatibility importer emits valid editable native JAML', () => {
    const _jsonSpec = {
        id: 'order-flow',
        title: 'Order Pipeline',
        lanes: [
            { id: 'intake', label: 'Intake' },
            { id: 'fulfill', label: 'Fulfillment' }
        ],
        nodes: [
            { id: 'receive', label: 'Receive Order', lane: 'intake', kind: 'frontend' },
            { id: 'charge', label: 'Charge Card', lane: 'fulfill', kind: 'backend' },
            { id: 'ship', label: 'Ship Parcel', lane: 'fulfill', kind: 'external' }
        ],
        edges: [
            { id: 'e1', from: 'receive', to: 'charge', label: 'Validated' },
            { id: 'e2', from: 'charge', to: 'ship', label: 'Paid' }
        ]
    };
    const _wf = importWorkflowJsonToJaml(_jsonSpec);
    assert.equal(_wf.nodes.length, 3);
    assert.equal(_wf.edges.length, 2);
    assert.match(_wf.source, /createDiagramViewer/);
    assert.equal(_wf.connections[0].labelOffsetY, -24);

    // Lifecycle semantic kinds, widened horizontal LR column gap, and trimmed edgeLabel halo
    const _traj = importWorkflowJsonToJaml({
        id: 'traj',
        title: 'Trajectory',
        nodes: [
            { id: 'draft', label: '1. Draft', kind: 'start' },
            { id: 'polish', label: '2. Polish', kind: 'active' },
            { id: 'done', label: '3. Done', kind: 'success' }
        ],
        edges: [
            { id: 'e1', from: 'draft', to: 'polish', label: 'Refine visuals', variant: 'emphasis' },
            { id: 'e2', from: 'polish', to: 'done', label: 'New illustration', variant: 'success' }
        ]
    });
    assert.deepEqual(
        _traj.nodes.map((n) => n.kind),
        ['start', 'active', 'success']
    );
    assert.equal(_traj.edges[1].variant, 'success');
    const _laneNodes = _traj.canvas.components[1].components.filter((c) => c.archify);
    const _colPitch = Number.parseFloat(_laneNodes[1].style.left) - Number.parseFloat(_laneNodes[0].style.left);
    assert.ok(_colPitch - 240 >= 140, `Expected horizontal colGap >= 140px, got ${_colPitch - 240}`);
    assert.equal(_traj.connections[0].labelOffsetY, -24);
    assert.equal(edgeLabel({ id: 'lbl', text: 'Refine visuals' }).style.boxShadow, '0 0 0 var(--jam-border-width-xs) var(--jam-color-surface-higher)');

    const _mmdFlow = importToNativeJaml('flowchart LR\n  A[Client] --> B[Gateway]\n  B -->|gRPC| C[(Postgres)]', { id: 'flow-test' });
    assert.equal(_mmdFlow.format, 'mermaid');
    assert.equal(_mmdFlow.nodeCount, 3);
    assert.equal(_mmdFlow.edgeCount, 2);
    assert.match(_mmdFlow.code, /export default createDiagramViewer/);

    const _mmdErd = importMermaidToJaml('erDiagram\n  USERS {\n    uuid id PK\n    text email UK\n  }\n  ORDERS {\n    uuid id PK\n    uuid user_id FK\n  }\n  USERS ||--o{ ORDERS : places');
    assert.equal(_mmdErd.type, 'erd');
    assert.equal(_mmdErd.entities.length, 2);
    assert.equal(_mmdErd.relationships.length, 1);

    const _mmdClass = importMermaidToJaml('classDiagram\n  class Service {\n    <<interface>>\n    +run()\n  }\n  class Worker {\n    +run()\n  }\n  Service <|.. Worker : implements');
    assert.equal(_mmdClass.type, 'class');
    assert.equal(_mmdClass.types.length, 2);
    assert.equal(_mmdClass.relationships.length, 1);
});

test('compare viewer constructs native JAML view from compareNativeArchitectures report', async () => {
    const _mod = await import('./fixtures/jam-ocr-diagrams.mjs');
    const _arch = _mod.ocrDiagrams[0];
    const _beforeSnap = snapshotNativeArchitecture(_arch);
    const _afterSnap = snapshotNativeArchitecture(_arch);
    const _report = compareNativeArchitectures(_beforeSnap, _afterSnap);
    const _viewer = createComparisonViewer({ before: _arch, after: _arch, report: _report, title: 'Compare Test' });
    assert.equal(_viewer.type, 'container');
    assert.ok(Array.isArray(_viewer.components) && _viewer.components.length >= 2);
});

test('archify-watch enforces loopback, builds initial HTML, serves health/raw/live, and closes cleanly', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-watch-'));
    try {
        const _src = join(_tmp, 'sample.mjs');
        const _out = join(_tmp, 'out.html');
        const _rt = join(_tmp, 'runtime.js');
        await writeFile(_rt, 'window.jam = {};', 'utf8');
        await writeFile(_src, `export default { type: 'container', id: 'demo-root', style: { width: '400px', height: '200px' }, components: [{ type: 'label', cap: 'Watch OK' }] };\n`, 'utf8');

        await assert.rejects(() => watchJamlArtifact({ source: _src, runtime: _rt, output: _out, root: _tmp, host: '0.0.0.0' }), /loopback/i);

        const _watcher = await watchJamlArtifact({
            source: _src,
            runtime: _rt,
            output: _out,
            root: _tmp,
            port: 0
        });
        try {
            const _health = await (await fetch(`${_watcher.url}health`)).json();
            assert.equal(_health.ok, true);
            assert.equal(_health.builds, 1);

            const _liveHtml = await (await fetch(_watcher.url)).text();
            assert.match(_liveHtml, /data-archify-watch-client/);
            const _rawHtml = await (await fetch(`${_watcher.url}raw`)).text();
            assert.doesNotMatch(_rawHtml, /data-archify-watch-client/);

            // Introduce syntax error and verify last valid HTML is preserved
            await writeFile(_src, `export default { broken syntax ;;;`, 'utf8');
            await _watcher.rebuild();
            const _afterErr = await (await fetch(`${_watcher.url}health`)).json();
            assert.equal(_afterErr.ok, false);
            const _preserved = await readFile(_out, 'utf8');
            assert.equal(_preserved, _rawHtml);
        } finally {
            await _watcher.close();
        }
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});

test('jam-archify CLI doctor, check, compare, and update notice work end-to-end', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-doctor-'));
    try {
        const _rt = join(_tmp, 'jam-ui.js');
        await writeFile(_rt, 'window.jam = {};', 'utf8');
        const _doc = await runCli(['doctor', '--runtime', _rt, '--json']);
        const _docJson = JSON.parse(_doc.stdout);
        assert.equal(_docJson.upstreamBaseline.version, '3.3.5');
        assert.ok(_docJson.checks.some((c) => c.id === 'runtime' && c.ok));
        assert.ok(_docJson.checks.some((c) => c.id === 'assets' && c.ok));
        assert.ok(_docJson.checks.some((c) => c.id === 'scripts' && c.ok));
        if (_docJson.checks.find((c) => c.id === 'chrome')?.ok) {
            assert.equal(_doc.code, 0, _doc.stdout || _doc.stderr);
            assert.equal(_docJson.ok, true);
        }
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }

    const _check = await runCli(['check', join(REPO_ROOT, 'test/archify/fixtures/jam-ocr-diagrams.mjs'), '--json']);
    assert.equal(_check.code, 0, _check.stdout || _check.stderr);
    const _checkJson = JSON.parse(_check.stdout);
    assert.equal(_checkJson.passed, true);
    assert.equal(_checkJson.count, 3);

    const _cmp = await runCli(['compare', join(REPO_ROOT, 'test/archify/fixtures/jam-ocr-diagrams.mjs'), join(REPO_ROOT, 'test/archify/fixtures/jam-ocr-diagrams.mjs'), '--json']);
    assert.equal(_cmp.code, 0, _cmp.stdout || _cmp.stderr);

    assert.equal(checkUpdateNotice({ latestVersion: '9.9.9', env: { JAM_ARCHIFY_UPDATE_CHECK_DISABLED: '1' } }).checked, false);
    assert.equal(checkUpdateNotice({ latestVersion: '9.9.9', env: {} }).updateAvailable, true);
});

test('skill assets and builders use only real Jam-UI theme tokens without hardcoded color, radius, or border-width literals', async () => {
    const { readdir } = await import('node:fs/promises');
    const _assetsDir = join(REPO_ROOT, 'jam-archify/assets');
    const _files = (await readdir(_assetsDir)).filter((f) => f.endsWith('.mjs') && f !== 'brands.mjs');
    const _hexRe = /#[0-9a-fA-F]{3,8}\b/;
    const _colorFnRe = /\b(?:hsla?|rgba?|oklch|oklab)\s*\(/i;
    const _invalidTokenRe = /--jam-color-(?:surface-elevated|outline-default|success|danger|warning|info)/;
    const _rawRadiusRe = /border-?radius['"]?\s*:\s*['"]?(?!999(?:px|rem))(?:[1-9]\d*(?:\.\d+)?(?:px|rem)|0\.\d+rem)/i;
    const _rawBorderWidthRe = /border(?:Top|Bottom|Left|Right)?['"]?\s*:\s*['"`]\d+(?:\.\d+)?(?:px|rem)\s/i;
    for (const file of _files) {
        const _content = await readFile(join(_assetsDir, file), 'utf8');
        assert.doesNotMatch(_content, _hexRe, `${file} must not hardcode hex colors; use Jam-UI theme tokens`);
        assert.doesNotMatch(_content, _colorFnRe, `${file} must not hardcode hsl/rgb/oklch/oklab colors; use Jam-UI theme and ColorSet tokens`);
        assert.doesNotMatch(_content, _invalidTokenRe, `${file} references a nonexistent --jam-color-* token`);
        assert.doesNotMatch(_content, _rawRadiusRe, `${file} must use --jam-border-radius-* tokens instead of hardcoded px/rem radii`);
        assert.doesNotMatch(_content, _rawBorderWidthRe, `${file} must use --jam-border-width-* tokens instead of hardcoded px/rem border widths`);
    }
});

test('archNode forwards semantic metadata, viewer-controller enforces director row layout, and package-jaml-artifact escapes accentColor scripts', async () => {
    const { archNode } = await import('../../jam-archify/assets/diagram-builders.mjs');
    const _node = archNode({
        id: 'api',
        label: 'API Gateway',
        explanation: 'Routes requests',
        change: 'modified',
        emphasis: 'primary',
        drilldown: { diagram: 'detail' },
        left: 20,
        top: 20
    });
    assert.equal(_node.archify.explanation, 'Routes requests');
    assert.equal(_node.archify.change, 'modified');
    assert.equal(_node.archify.emphasis, 'primary');
    assert.deepEqual(_node.archify.drilldown, { diagram: 'detail' });

    const _controllerSrc = await readFile(join(REPO_ROOT, 'jam-archify/assets/viewer-controller.mjs'), 'utf8');
    const _viewerSrc = await readFile(join(REPO_ROOT, 'jam-archify/assets/viewer.jaml.mjs'), 'utf8');
    assert.match(_controllerSrc, /\[data-viewer-part="director"\]\s*\{[^}]*flex-direction:\s*row;[^}]*flex-wrap:\s*nowrap;/);
    assert.match(_controllerSrc, /jam\.PapayaPopup/);
    assert.match(_controllerSrc, /jam\.attachSpotlight/);
    assert.match(_controllerSrc, /jam\.buildPageWindow/);
    assert.match(_controllerSrc, /jam\.bindEvent\(canvas,\s*'pannzoom'/);
    assert.doesNotMatch(_controllerSrc, /_map\.addEventListener\(/);
    assert.doesNotMatch(_viewerSrc, /'data-viewer-part':\s*'(?:panel|highlights)'/);

    const { packageJamlArtifact } = await import('../../jam-archify/scripts/package-jaml-artifact.mjs');
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-accent-'));
    try {
        const _src = join(_tmp, 'sample.mjs');
        const _rt = join(_tmp, 'jam-ui.js');
        const _out = join(_tmp, 'out.html');
        await writeFile(_src, 'export default { type: "container", components: [{ type: "label", cap: "ok" }] };\n', 'utf8');
        await writeFile(_rt, 'window.jam = { themeReady: Promise.resolve(), setDarkMode() {} }; window.jaml = () => {};', 'utf8');
        await packageJamlArtifact({
            source: _src,
            output: _out,
            runtime: _rt,
            root: _tmp,
            accentColor: '</script><script>alert(1)</script>'
        });
        const _html = await readFile(_out, 'utf8');
        assert.match(_html, /data-archify-standalone="true"/);
        assert.doesNotMatch(_html, /<script>alert\(1\)<\/script>/);
        assert.match(_html, /<\\\/script>/i);
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});
