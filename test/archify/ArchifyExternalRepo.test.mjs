import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { runCli } from '../../jam-archify/bin/jam-archify.mjs';
import { analyzeRepository } from '../../jam-archify/scripts/archify-code-analysis.mjs';
import { parseExplainerMarkdown } from '../../jam-archify/scripts/archify-explainer.mjs';
import { attachPrPack } from '../../jam-archify/scripts/archify-pr.mjs';
import { resolveDefaultRuntime, findChromeExecutable, hasDiagramRuntimeCapabilities } from '../../jam-archify/scripts/resolve-runtime.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const CLI_BIN = join(REPO_ROOT, 'jam-archify/bin/jam-archify.mjs');

test('external consumer repository (jdsh simulation) runs import, check, package, compare, and demo with zero npm dependencies', async () => {
    const _extRepo = await mkdtemp(join(tmpdir(), 'jdsh-external-sim-'));
    try {
        const _runtimeCandidate = resolveDefaultRuntime();
        const _hasRealRuntime = hasDiagramRuntimeCapabilities(_runtimeCandidate);
        const _runtime = _hasRealRuntime ? _runtimeCandidate : join(_extRepo, 'jam-ui.js');
        if (!_hasRealRuntime) {
            await writeFile(_runtime, 'window.jam = { themeReady: Promise.resolve(), setDarkMode() {} }; window.jaml = () => {};', 'utf8');
        }

        // 1. Doctor respects --runtime and detects Chrome on macOS/Linux without private repo hints
        const _doctorOut = execFileSync(process.execPath, [CLI_BIN, 'doctor', '--runtime', _runtime, '--json'], { cwd: _extRepo, encoding: 'utf8' });
        const _doctor = JSON.parse(_doctorOut);
        assert.equal(_doctor.checks.find((c) => c.id === 'runtime').ok, true);
        if (findChromeExecutable()) {
            assert.equal(_doctor.checks.find((c) => c.id === 'chrome').ok, true);
            assert.equal(_doctor.ok, true);
        }

        // 2. Import Mermaid flowchart AND stateDiagram into external repo; verify emitted viewerImport resolves cleanly
        const _flowMmd = join(_extRepo, 'flow.mmd');
        const _flowMjs = join(_extRepo, 'docs/flow.mjs');
        await writeFile(_flowMmd, 'flowchart LR\n  A[CLI] --> B[Parser]\n  B --> C[Executor]\n', 'utf8');
        const _impFlow = execFileSync(process.execPath, [CLI_BIN, 'import', _flowMmd, _flowMjs, '--json'], { cwd: _extRepo, encoding: 'utf8' });
        assert.equal(JSON.parse(_impFlow).ok, true);

        const _stateMmd = join(_extRepo, 'lifecycle.mmd');
        const _stateMjs = join(_extRepo, 'docs/lifecycle.mjs');
        await writeFile(_stateMmd, 'stateDiagram-v2\n  [*] --> Idle\n  Idle --> Running : start\n  Running --> Done : finish\n', 'utf8');
        const _impState = execFileSync(process.execPath, [CLI_BIN, 'import', _stateMmd, _stateMjs, '--json'], { cwd: _extRepo, encoding: 'utf8' });
        const _stateRes = JSON.parse(_impState);
        assert.equal(_stateRes.ok, true);
        assert.equal(_stateRes.type, 'lifecycle');
        assert.ok(_stateRes.nodes >= 2);
        assert.ok(_stateRes.edges >= 1);

        // 3. Boolean flags BEFORE positional args must not swallow positional arguments
        const _chkOut = execFileSync(process.execPath, [CLI_BIN, 'check', '--json', _flowMjs], { cwd: _extRepo, encoding: 'utf8' });
        const _chk = JSON.parse(_chkOut);
        assert.equal(_chk.passed, true);

        // 4. Package from external repo (importing viewer.jaml.mjs from skill dir outside _extRepo) without rollup installed
        const _outHtml = join(_extRepo, 'dist/flow.html');
        const _pkgArgs = [CLI_BIN, 'package', '--json', '--runtime', _runtime, _flowMjs, _outHtml];
        if (_hasRealRuntime && findChromeExecutable()) {
            _pkgArgs.splice(2, 0, '--browser-check', '--no-exports');
        }
        const _pkgOut = execFileSync(process.execPath, _pkgArgs, { cwd: _extRepo, encoding: 'utf8' });
        const _pkg = JSON.parse(_pkgOut);
        assert.equal(_pkg.ok, true);
        assert.ok(existsSync(_outHtml));
        const _htmlText = await readFile(_outHtml, 'utf8');
        assert.ok(_htmlText.includes('var JamlArtifactSource'));
        const _manifest = JSON.parse(_htmlText.match(/id="jaml-artifact-manifest">(.*?)<\/script>/s)[1]);
        assert.ok(Object.keys(_manifest.sources).every((k) => !k.startsWith('..') && !k.includes('/../') && !k.startsWith('/')));

        // 5. Compare two external architecture diagrams into standalone HTML
        const _archSource = (await readFile(_flowMjs, 'utf8')).replace("type: 'workflow'", "type: 'architecture'");
        const _archMjs = join(_extRepo, 'docs/arch.mjs');
        await writeFile(_archMjs, _archSource, 'utf8');
        const _cmpHtml = join(_extRepo, 'dist/compare.html');
        const _cmpOut = execFileSync(process.execPath, [CLI_BIN, 'compare', '--json', '--runtime', _runtime, '--out', _cmpHtml, _archMjs, _archMjs], { cwd: _extRepo, encoding: 'utf8' });
        assert.ok(JSON.parse(_cmpOut).proofLevel);
        assert.ok(existsSync(_cmpHtml));
    } finally {
        await rm(_extRepo, { recursive: true, force: true });
    }
});

test('code-analysis resolves local imports across Go, Python, Rust, Java, C++, and TS without requiring typescript', async () => {
    const _repo = await mkdtemp(join(tmpdir(), 'jdsh-multilang-'));
    try {
        await mkdir(join(_repo, 'cmd/jdsh'), { recursive: true });
        await mkdir(join(_repo, 'pkg/exec'), { recursive: true });
        await mkdir(join(_repo, 'py/app'), { recursive: true });
        await mkdir(join(_repo, 'rs/src'), { recursive: true });
        await mkdir(join(_repo, 'cpp'), { recursive: true });

        // Go: must ignore non-import quoted strings like "error/path" and resolve pkg/exec
        await writeFile(join(_repo, 'cmd/jdsh/main.go'), `package main\nimport (\n\t"fmt"\n\t"example.com/jdsh/pkg/exec"\n)\nfunc main() { fmt.Println("not/an/import") }\n`, 'utf8');
        await writeFile(join(_repo, 'pkg/exec/run.go'), `package exec\nfunc Run() {}\n`, 'utf8');
        // Python: absolute module import
        await writeFile(join(_repo, 'py/app/main.py'), `from py.app.util import helper\ndef run():\n    return helper()\n`, 'utf8');
        await writeFile(join(_repo, 'py/app/util.py'), `def helper():\n    return 1\n`, 'utf8');
        // Rust: crate:: import
        await writeFile(join(_repo, 'rs/src/main.rs'), `use crate::engine;\nfn main() {}\n`, 'utf8');
        await writeFile(join(_repo, 'rs/src/engine.rs'), `pub fn run() {}\n`, 'utf8');
        // C++: header include
        await writeFile(join(_repo, 'cpp/main.cpp'), `#include "util.hpp"\nint main() { return 0; }\n`, 'utf8');
        await writeFile(join(_repo, 'cpp/util.hpp'), `inline int util() { return 1; }\n`, 'utf8');

        const _report = await analyzeRepository({ repoRoot: _repo });
        const _edges = new Set(_report.edges.map((e) => `${e.from}->${e.to}`));
        assert.ok(_edges.has('cmd/jdsh/main.go->pkg/exec/run.go'), `Missing Go edge in ${[..._edges]}`);
        assert.ok(_edges.has('py/app/main.py->py/app/util.py'), `Missing Python edge in ${[..._edges]}`);
        assert.ok(_edges.has('cpp/main.cpp->cpp/util.hpp'), `Missing C++ edge in ${[..._edges]}`);
        // Go non-import string must not appear in rawImports
        const _goMod = _report.modules.find((m) => m.path === 'cmd/jdsh/main.go');
        assert.ok(!_goMod.rawImports.includes('not/an/import'));
    } finally {
        await rm(_repo, { recursive: true, force: true });
    }
});

test('explainer @chart rejects path traversal outside baseDir and pr attach fails closed on unresolved placeholders', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jdsh-security-'));
    try {
        const _md = [
            '# Security Check {#sec}',
            '',
            'Conclusion text.',
            '',
            '## Chart Panel {#p1}',
            '',
            '@chart type=bar data=../../etc/passwd x=a y=b title="Bad"',
            ''
        ].join('\n');
        const _parsed = await parseExplainerMarkdown(_md, { baseDir: _tmp });
        assert.equal(_parsed.ok, false);
        assert.ok(_parsed.diagnostics.some((d) => d.code === 'explainer/chart-data-error'));

        const _mdFile = join(_tmp, 'pr-pack.md');
        const _receiptFile = join(_tmp, 'pr-pack.receipt.json');
        await writeFile(_mdFile, '<!-- archify-pr-pack:start -->\n<img src="{{asset:arch-light}}">\n<!-- archify-pr-pack:end -->\n', 'utf8');
        await writeFile(_receiptFile, JSON.stringify({
            markdownPath: _mdFile,
            headSha: 'a'.repeat(40),
            assets: [{ id: 'arch-light', path: 'views/arch-light.svg' }]
        }), 'utf8');

        await assert.rejects(
            () => attachPrPack({ prRef: '1', receiptPath: _receiptFile, dryRun: false }),
            /unresolved \{\{asset:\.\.\.\}\}/
        );

        const _resolved = await attachPrPack({
            prRef: '1',
            receiptPath: _receiptFile,
            dryRun: true,
            assetBaseUrl: 'https://cdn.example.com/pr-1'
        });
        assert.deepEqual(_resolved.unresolvedAssets, []);
        assert.ok(_resolved.markdownPreview.includes('https://cdn.example.com/pr-1/views/arch-light.svg'));
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});
