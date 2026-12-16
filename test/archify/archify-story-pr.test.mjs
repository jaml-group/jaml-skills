import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { scanNativeDiagram, draftStoryBrief, validateStoryChoreography, renderStorySvg, buildStoryStage } from '../../jam-archify/scripts/archify-story.mjs';
import { preflightPr, validatePrPack, buildPrPack, attachPrPack } from '../../jam-archify/scripts/archify-pr.mjs';
import { resolveDefaultRuntime, findChromeExecutable, hasDiagramRuntimeCapabilities } from '../../jam-archify/scripts/resolve-runtime.mjs';
import { runCli } from '../../jam-archify/bin/jam-archify.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

test('story scan, draft, choreography guardrails, dual-theme SVG, and Chrome-verified Stage player', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-story-'));
    try {
        const _erdPath = join(REPO_ROOT, 'test/archify/fixtures/archify-erd.mjs');
        const _ocrPath = join(REPO_ROOT, 'test/archify/fixtures/jam-ocr-diagrams.mjs');

        const _scan = await scanNativeDiagram(_erdPath);
        assert.equal(_scan.type, 'erd');
        assert.equal(_scan.nodes.length, 4);

        const _briefPath = join(_tmp, 'erd.brief.json');
        const _draft = await draftStoryBrief(_erdPath, _briefPath);
        assert.equal(_draft.brief.version, 2);
        assert.equal(_draft.brief.scenes[0].points[0].action, 'relation');

        // Structural safety guardrail: live trace on ERD without allowStructuralTrace fails
        const _badTrace = await validateStoryChoreography({
            schema_version: 1,
            title: 'Bad structural trace',
            views: [{ id: 'schema', type: 'erd', input: _erdPath }],
            steps: [{ view: 'schema', title: 'Step 1', trace: { edges: ['fk-orders-users'], action: 'trace' } }]
        });
        assert.equal(_badTrace.ok, false);
        assert.ok(_badTrace.diagnostics.some((d) => d.code === 'story/structural-trace-disallowed'));

        // Valid multi-view choreography + Camo-safe SVG + Stage player in real Chrome
        const _ocrScan = await scanNativeDiagram(_ocrPath);
        const _headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
        const _spec = {
            schema_version: 1,
            id: 'demo-story',
            title: 'Architecture & Schema Walkthrough',
            views: [
                { id: 'arch', input: _ocrPath },
                { id: 'schema', input: _erdPath }
            ],
            steps: [
                {
                    view: 'arch',
                    at: 0,
                    title: 'Entry & orchestration',
                    body: 'Inspect the OCR runtime boundaries.',
                    focus: _ocrScan.nodes.slice(0, 2).map((n) => n.id),
                    metrics: [{ label: 'Views', before: '1', after: '2' }],
                    detail: { path: 'jam-archify/assets/viewer.jaml.mjs', revision: _headSha, lines: '1:10' }
                },
                {
                    view: 'schema',
                    at: 4,
                    title: 'Relational schema',
                    body: 'Orders reference users via customer_id.',
                    focus: ['users', 'orders']
                }
            ]
        };

        const _val = await validateStoryChoreography(_spec, { repoRoot: REPO_ROOT });
        assert.equal(_val.ok, true, JSON.stringify(_val.diagnostics));
        assert.ok(_val.resolved.steps[0].detail.code.includes('createDiagramViewer'));

        const _lightSvg = renderStorySvg(_val.resolved, { theme: 'light', still: false });
        const _darkStillSvg = renderStorySvg(_val.resolved, { theme: 'dark', still: true });
        assert.match(_lightSvg, /prefers-reduced-motion:reduce/);
        assert.match(_lightSvg, /<animate /);
        assert.doesNotMatch(_lightSvg, /<script/i);
        assert.doesNotMatch(_darkStillSvg, /<animate /);

        const _runtimeCandidate = resolveDefaultRuntime();
        const _hasRealRuntime = hasDiagramRuntimeCapabilities(_runtimeCandidate);
        const _runtime = _hasRealRuntime ? _runtimeCandidate : join(_tmp, 'stub-runtime.js');
        if (!_hasRealRuntime) {
            await writeFile(_runtime, 'window.jam = {};', 'utf8');
        }
        const _runBrowser = _hasRealRuntime && Boolean(findChromeExecutable());

        const _stageHtml = join(_tmp, 'story-stage.html');
        const _stageRes = await buildStoryStage(_spec, { outHtml: _stageHtml, repoRoot: REPO_ROOT, runtime: _runtime, browserCheck: _runBrowser });
        assert.equal(_stageRes.ok, true, JSON.stringify(_stageRes));
        if (_runBrowser) {
            assert.equal(_stageRes.browserCheck.passed, true);
            assert.equal(_stageRes.browserCheck.runs[0].result.steps, 2);
            assert.equal(_stageRes.browserCheck.runs[0].result.views, 2);
        }
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});

test('PR preflight, zero-verdict validation, dual-theme pack build, and dry-run attach work end-to-end', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-pr-'));
    try {
        const _packDir = join(_tmp, 'pack');
        const _pre = await preflightPr({ repoRoot: REPO_ROOT, base: 'HEAD~1', head: 'HEAD', initDir: _packDir });
        assert.equal(_pre.ok, true);
        assert.match(_pre.baseSha, /^[a-f0-9]{40}$/);
        assert.match(_pre.headSha, /^[a-f0-9]{40}$/);
        assert.ok(_pre.manifestPath);

        // Risk-verdict guardrail must reject SAFE / LOW RISK
        const _badManifest = join(_tmp, 'bad-pr-pack.json');
        await writeFile(_badManifest, JSON.stringify({
            schema_version: 1,
            title: 'SAFE TO MERGE',
            summary: 'This change is LOW RISK and MERGEABLE.',
            baseSha: _pre.baseSha,
            headSha: _pre.headSha,
            views: [{ id: 'erd', type: 'erd', input: join(REPO_ROOT, 'test/archify/fixtures/archify-erd.mjs') }]
        }), 'utf8');
        const _badVal = await validatePrPack(_badManifest, { repoRoot: REPO_ROOT });
        assert.equal(_badVal.ok, false);
        assert.ok(_badVal.diagnostics.some((d) => d.code === 'pr-pack/risk-verdict'));

        // Valid PR pack with hero story + collapsed ERD view + source anchor
        const _goodManifest = join(_tmp, 'good-pr-pack.json');
        await writeFile(_goodManifest, JSON.stringify({
            schema_version: 1,
            title: 'Commerce Schema & Architecture Update',
            summary: 'Adds relational ERD showcase alongside core diagrams.',
            baseSha: _pre.baseSha,
            headSha: _pre.headSha,
            stats: _pre.stats,
            views: [
                { id: 'erd', title: 'Commerce ERD', type: 'erd', input: join(REPO_ROOT, 'test/archify/fixtures/archify-erd.mjs'), collapsed: true, caption: 'Physical tables and FK relations.' }
            ],
            story: {
                steps: [
                    { view: 'erd', title: 'Orders & Users', body: 'Inspect customer_id FK.', focus: ['users', 'orders'] }
                ]
            },
            changes: [
                { kind: 'added', view: 'erd', summary: 'Added commerce ERD fixture', path: 'jam-archify/assets/viewer.jaml.mjs', line: 1 }
            ]
        }), 'utf8');

        const _outDir = join(_tmp, 'built');
        const _built = await buildPrPack(_goodManifest, { outDir: _outDir, repoRoot: REPO_ROOT, platform: 'github' });
        assert.equal(_built.ok, true, JSON.stringify(_built.diagnostics));
        assert.equal(_built.receipt.assets.length, 4); // hero light/dark + erd light/dark

        const _md = await readFile(_built.markdownPath, 'utf8');
        assert.match(_md, /<!-- archify-pr-pack:start -->/);
        assert.match(_md, /<details>/);
        assert.match(_md, /prefers-color-scheme: dark/);

        const _dry = await attachPrPack({ prRef: '42', receiptPath: _built.receiptPath, target: 'body', dryRun: true });
        assert.equal(_dry.ok, true);
        assert.equal(_dry.dryRun, true);
        assert.equal(_dry.markerBlockPresent, true);

        const _cliRes = await runCli(['pr', 'validate', _goodManifest, '--repo-root', REPO_ROOT, '--json']);
        assert.equal(_cliRes.code, 0, _cliRes.stdout || _cliRes.stderr);
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});
