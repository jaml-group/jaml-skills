import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeRepository, findStronglyConnectedCycles, prepareCodeAnalysis } from '../../jam-archify/scripts/archify-code-analysis.mjs';
import { resolveDefaultRuntime, findChromeExecutable, hasDiagramRuntimeCapabilities } from '../../jam-archify/scripts/resolve-runtime.mjs';
import { runCli } from '../../jam-archify/bin/jam-archify.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

test('Tarjan SCC detects cycles and ignores DAG edges', () => {
    const _cycles = findStronglyConnectedCycles(
        ['a', 'b', 'c', 'd'],
        [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'a' }, { from: 'c', to: 'd' }]
    );
    assert.equal(_cycles.length, 1);
    assert.deepEqual(new Set(_cycles[0]), new Set(['a', 'b', 'c']));
});

test('analyzeRepository extracts TS/JS AST, Python imports, cycles, and layer violations', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-ca-unit-'));
    try {
        await mkdir(join(_tmp, 'ui'), { recursive: true });
        await mkdir(join(_tmp, 'core'), { recursive: true });
        await writeFile(join(_tmp, 'ui/a.ts'), `import { b } from '../core/b';\nexport function runA(x: number) { return x > 0 ? b(x) : 0; }\n`, 'utf8');
        await writeFile(join(_tmp, 'core/b.ts'), `import { runA } from '../ui/a';\nexport function b(x: number) { return x > 10 ? runA(x - 1) : x; }\n`, 'utf8');
        await writeFile(join(_tmp, 'core/helper.py'), `import os\ndef helper(v):\n    if v:\n        return 1\n    return 0\n`, 'utf8');

        const _report = await analyzeRepository({
            repoRoot: _tmp,
            layerRules: [{ name: 'core-must-not-import-ui', fromPrefix: 'core/', forbidPrefix: 'ui/' }]
        });
        assert.equal(_report.summary.files, 3);
        assert.equal(_report.summary.cycles, 1);
        assert.equal(_report.summary.layerViolations, 1);
        assert.ok(_report.summary.languages.includes('ts'));
        assert.ok(_report.summary.languages.includes('py'));
        assert.ok(_report.findings.some((f) => f.kind === 'cycle'));
        assert.ok(_report.findings.some((f) => f.kind === 'layer-violation'));
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});

test('prepareCodeAnalysis analyzes jam-archify/assets, supports git diff mode, and verifies workbench in Chrome when runtime is available', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-ca-chrome-'));
    try {
        const _runtimeCandidate = resolveDefaultRuntime();
        const _hasRealRuntime = hasDiagramRuntimeCapabilities(_runtimeCandidate);
        const _runtime = _hasRealRuntime ? _runtimeCandidate : join(_tmp, 'stub-runtime.js');
        if (!_hasRealRuntime) {
            await writeFile(_runtime, 'window.jam = {};', 'utf8');
        }
        const _runBrowser = _hasRealRuntime && Boolean(findChromeExecutable());
        const _res = await prepareCodeAnalysis({
            repoRoot: REPO_ROOT,
            outDir: _tmp,
            include: 'jam-archify/assets',
            baseRef: 'HEAD~1',
            headRef: 'HEAD',
            runtime: _runtime,
            browserCheck: _runBrowser
        });
        assert.equal(_res.ok, true, JSON.stringify(_res));
        assert.ok(_res.report.summary.files >= 5);
        assert.ok(_res.report.diff);
        if (_runBrowser) {
            assert.equal(_res.browserCheck.passed, true);
            assert.equal(_res.browserCheck.runs.length, 2);
            assert.equal(_res.browserCheck.runs[0].result.overflow, false);
            assert.ok(_res.browserCheck.runs[0].result.state.modules >= 5);
        }

        const _cli = await runCli(['code-analysis', 'prepare', REPO_ROOT, '--include', 'jam-archify/assets', '--runtime', _runtime, '--out', join(_tmp, 'cli-out'), '--json']);
        assert.equal(_cli.code, 0, _cli.stdout || _cli.stderr);
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});
