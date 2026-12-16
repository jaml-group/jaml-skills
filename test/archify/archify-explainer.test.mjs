import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseExplainerMarkdown, patchExplainerPanel, finalizeExplainer } from '../../jam-archify/scripts/archify-explainer.mjs';
import { resolveDefaultRuntime, findChromeExecutable, hasDiagramRuntimeCapabilities } from '../../jam-archify/scripts/resolve-runtime.mjs';
import { createExplainerPage, EXPLAINER_STYLES } from '../../jam-archify/assets/explainer.jaml.mjs';
import { runCli } from '../../jam-archify/bin/jam-archify.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

test('parseExplainerMarkdown compiles compact diagrams, steps, tables, charts, metrics, and checklists', async () => {
    const _md = await readFile(join(REPO_ROOT, 'test/archify/fixtures/tls-handshake.archify.md'), 'utf8');
    const _res = await parseExplainerMarkdown(_md);
    assert.equal(_res.ok, true, JSON.stringify(_res.diagnostics));
    assert.equal(_res.model.id, 'tls-first-visit');
    assert.equal(_res.model.reasons.length, 3);
    assert.equal(_res.model.panels.length, 4);

    const _handshake = _res.model.panels[0];
    assert.equal(_handshake.id, 'handshake');
    assert.ok(_handshake.blocks.some((b) => b.kind === 'diagram' && b.diagram.type === 'sequence'));
    assert.ok(_handshake.blocks.some((b) => b.kind === 'steps' && b.steps.length === 3));

    const _versions = _res.model.panels[1];
    const _table = _versions.blocks.find((b) => b.kind === 'table');
    assert.equal(_table.rows[0][1].badgeTone, 'caution');
    assert.equal(_table.rows[0][2].badgeTone, 'good');

    const _latency = _res.model.panels[2];
    assert.ok(_latency.blocks.some((b) => b.kind === 'chart' && b.chartType === 'bar'));
    assert.ok(_latency.blocks.some((b) => b.kind === 'metric' && b.value === '1'));

    const _jaml = createExplainerPage(_res.model);
    assert.equal(_jaml.attrs['data-archify-explainer'], 'tls-first-visit');
    assert.deepEqual([...EXPLAINER_STYLES], ['clean', 'editorial', 'product', 'swiss']);
});

test('parseExplainerMarkdown rejects duplicate IDs, raw HTML, shadowrootmode templates, and nested lists', async () => {
    const _bad = [
        '# Bad Draft {#dup}',
        '',
        'Conclusion text.',
        '',
        '## Panel One {#dup}',
        '',
        '<template shadowrootmode="open"><div>evil</div></template>',
        '',
        '- outer',
        '  - nested'
    ].join('\n');
    const _res = await parseExplainerMarkdown(_bad);
    assert.equal(_res.ok, false);
    assert.ok(_res.diagnostics.some((d) => d.code === 'explainer/duplicate-id'));
    assert.ok(_res.diagnostics.some((d) => d.code === 'explainer/raw-html'));
    assert.ok(_res.diagnostics.some((d) => d.code === 'explainer/nested-list'));
});

test('patchExplainerPanel replaces only the targeted panel while preserving untouched panels', async () => {
    const _md = await readFile(join(REPO_ROOT, 'test/archify/fixtures/tls-handshake.archify.md'), 'utf8');
    const _patched = patchExplainerPanel(_md, 'verify-checks', [
        '## Updated verification {#verify-checks}',
        '',
        '- [ ] Check TLS 1.3 cipher suite.',
        '- [ ] Check OCSP stapling.'
    ].join('\n'));
    assert.match(_patched, /Updated verification/);
    assert.match(_patched, /OCSP stapling/);
    assert.match(_patched, /What is exchanged before the first request\?/);
    assert.throws(() => patchExplainerPanel(_md, 'nonexistent', '## X {#nonexistent}'), /not found/);
});

test('finalizeExplainer packages standalone native HTML and passes CLI validate + Chrome browser-check when runtime is available', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-explainer-'));
    try {
        const _inPath = join(REPO_ROOT, 'test/archify/fixtures/tls-handshake.archify.md');
        const _outHtml = join(_tmp, 'tls-explainer.html');

        const _val = await runCli(['explainer', 'validate', _inPath, '--json']);
        assert.equal(_val.code, 0, _val.stdout || _val.stderr);

        const _runtimeCandidate = resolveDefaultRuntime();
        const _hasRealRuntime = hasDiagramRuntimeCapabilities(_runtimeCandidate);
        const _runtime = _hasRealRuntime ? _runtimeCandidate : join(_tmp, 'stub-runtime.js');
        if (!_hasRealRuntime) {
            await writeFile(_runtime, 'window.jam = {};', 'utf8');
        }
        const _runBrowser = _hasRealRuntime && Boolean(findChromeExecutable());

        const _res = await finalizeExplainer({
            input: _inPath,
            output: _outHtml,
            runtime: _runtime,
            browserCheck: _runBrowser
        });
        assert.equal(_res.ok, true, JSON.stringify(_res));
        if (_runBrowser) {
            assert.equal(_res.browserCheck.passed, true);
            assert.equal(_res.browserCheck.runs.length, 2);
            assert.equal(_res.browserCheck.runs[0].result.state.panels, 4);
            assert.equal(_res.browserCheck.runs[0].result.state.diagrams, 1);
            assert.equal(_res.browserCheck.runs[0].result.state.charts, 1);
            assert.equal(_res.browserCheck.runs[0].result.overflow, false);
        }
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});
