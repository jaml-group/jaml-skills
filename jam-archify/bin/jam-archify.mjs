#!/usr/bin/env node
import { access, readFile, writeFile, mkdir, mkdtemp, realpath, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve, relative, isAbsolute, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

import { resolveDefaultRuntime, findChromeExecutable } from '../scripts/resolve-runtime.mjs';

const BIN_DIR = dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = resolve(BIN_DIR, '..');
const ASSETS_DIR = join(SKILL_DIR, 'assets');
const SCRIPTS_DIR = join(SKILL_DIR, 'scripts');

const BOOLEAN_FLAGS = new Set(['json', 'deployment', 'browser-check', 'no-exports', 'dark', 'dry-run', 'still', 'allow-placeholders', 'help', 'h']);

function defaultRootFor(sourcePath) {
    const _cwd = resolve(process.cwd());
    const _src = resolve(sourcePath);
    const _rel = relative(_cwd, _src);
    if (_rel !== '..' && !_rel.startsWith('../') && !isAbsolute(_rel)) {
        return _cwd;
    }
    return dirname(_src);
}

export const JAM_ARCHIFY_VERSION = '2.0.0-archify-3.3.5';
export const UPSTREAM_ARCHIFY_BASELINE = { version: '3.3.5', commit: '3383334' };

function parseFlags(args) {
    const _positional = [];
    const _flags = Object.create(null);
    for (let i = 0; i < args.length; i++) {
        const _arg = args[i];
        if (_arg === '--') {
            _positional.push(...args.slice(i + 1));
            break;
        }
        if (_arg.startsWith('--')) {
            const _eq = _arg.indexOf('=');
            if (_eq !== -1) {
                const _key = _arg.slice(2, _eq);
                const _val = _arg.slice(_eq + 1);
                _flags[_key] = BOOLEAN_FLAGS.has(_key) ? _val !== 'false' && _val !== '0' : _val;
            } else {
                const _key = _arg.slice(2);
                if (BOOLEAN_FLAGS.has(_key)) {
                    _flags[_key] = true;
                } else {
                    const _next = args[i + 1];
                    if (_next !== undefined && !_next.startsWith('--')) {
                        _flags[_key] = _next;
                        i += 1;
                    } else {
                        _flags[_key] = true;
                    }
                }
            }
        } else {
            _positional.push(_arg);
        }
    }
    return { positional: _positional, flags: _flags };
}

function defaultRuntimePath() {
    return resolveDefaultRuntime({ skillDir: SKILL_DIR });
}

/**
 * Bounded, offline-safe update-awareness helper.
 * Never downloads or modifies installed files; disabled when JAM_ARCHIFY_UPDATE_CHECK_DISABLED=1
 * or when no cached/supplied version manifest is present.
 */
export function checkUpdateNotice({ currentVersion = JAM_ARCHIFY_VERSION, latestVersion = null, env = process.env } = {}) {
    if (env?.JAM_ARCHIFY_UPDATE_CHECK_DISABLED === '1' || env?.CI === 'true') {
        return { checked: false, updateAvailable: false, notice: null };
    }
    if (!latestVersion || latestVersion === currentVersion) {
        return { checked: Boolean(latestVersion), updateAvailable: false, notice: null };
    }
    return {
        checked: true,
        updateAvailable: true,
        currentVersion,
        latestVersion,
        notice: `jam-archify ${latestVersion} is available (current: ${currentVersion}). Re-sync from the repository to update.`
    };
}

async function runDoctor({ json = false, runtime = null } = {}) {
    const _checks = [];
    const _nodeMajor = Number(process.versions.node.split('.')[0]);
    _checks.push({ id: 'node', ok: _nodeMajor >= 18, detail: `Node ${process.versions.node} (requires >= 18)` });

    const _runtime = runtime ? resolve(String(runtime)) : defaultRuntimePath();
    let _runtimeOk = false;
    try {
        await access(_runtime);
        _runtimeOk = true;
    } catch {
        _runtimeOk = false;
    }
    _checks.push({
        id: 'runtime',
        ok: _runtimeOk,
        detail: _runtimeOk ? _runtime : `Missing ${_runtime} (pass --runtime /path/to/jam-ui.js, set JAM_UI_RUNTIME, or install @jam/jam-ui)`
    });

    const _chrome = findChromeExecutable();
    _checks.push({ id: 'chrome', ok: Boolean(_chrome), detail: _chrome || 'No headless Chrome/Chromium binary found (set ARCHIFY_CHROME or CHROME_PATH)' });

    const _requiredAssets = ['semantics.mjs', 'native-authoring.mjs', 'diagram-builders.mjs', 'viewer.jaml.mjs', 'viewer-controller.mjs', 'viewer-choreography.mjs', 'viewer-panels.mjs', 'viewer-verify.mjs', 'viewer-ui.mjs', 'viewer-export.mjs', 'explainer.jaml.mjs', 'story-stage.jaml.mjs', 'code-analysis.jaml.mjs', 'brands.mjs', 'compare-viewer.jaml.mjs', 'scenario-recipes.mjs'];
    const _missingAssets = _requiredAssets.filter((file) => !existsSync(join(ASSETS_DIR, file)));
    _checks.push({
        id: 'assets',
        ok: _missingAssets.length === 0,
        detail: _missingAssets.length === 0 ? `${_requiredAssets.length} skill assets present` : `Missing assets: ${_missingAssets.join(', ')}`
    });

    const _requiredScripts = ['package-jaml-artifact.mjs', 'atomic-publication.mjs', 'resolve-runtime.mjs', 'archify-browser-check.mjs', 'archify-explainer.mjs', 'archify-story.mjs', 'archify-pr.mjs', 'archify-code-analysis.mjs', 'archify-watch.mjs', 'archify-workflow-import.mjs', 'archify-architecture-compare.mjs', 'archify-source-evidence.mjs', 'archify-native-facts.mjs'];
    const _missingScripts = _requiredScripts.filter((file) => !existsSync(join(SCRIPTS_DIR, file)));
    _checks.push({
        id: 'scripts',
        ok: _missingScripts.length === 0,
        detail: _missingScripts.length === 0 ? `${_requiredScripts.length} skill scripts present` : `Missing scripts: ${_missingScripts.join(', ')}`
    });

    let _gitVersion = null;
    try {
        _gitVersion = execFileSync('git', ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
        _gitVersion = null;
    }
    _checks.push({ id: 'git', ok: Boolean(_gitVersion), detail: _gitVersion || 'git not found' });

    const _ok = _checks.every((entry) => entry.ok);
    const _result = {
        ok: _ok,
        version: JAM_ARCHIFY_VERSION,
        upstreamBaseline: UPSTREAM_ARCHIFY_BASELINE,
        checks: _checks
    };
    if (json) {
        return { code: _ok ? 0 : 1, stdout: JSON.stringify(_result, null, 2) };
    }
    const _lines = _checks.map((entry) => `[${entry.ok ? 'ok' : 'fail'}] ${entry.id}: ${entry.detail}`);
    _lines.push(_ok ? `jam-archify ${JAM_ARCHIFY_VERSION} (baseline Archify v${UPSTREAM_ARCHIFY_BASELINE.version}) is ready.` : 'jam-archify has failing checks.');
    return { code: _ok ? 0 : 1, stdout: _lines.join('\n') };
}

async function loadDiagramsFromModule(sourcePath) {
    const _abs = resolve(sourcePath);
    const _prevStyles = globalThis.Styles;
    if (!globalThis.Styles) {
        globalThis.Styles = {
            layout: {
                connections: (args) => ({ path: ['layout', 'connections'], args })
            },
            interact: {
                panNZoom: (args) => ({ path: ['interact', 'panNZoom'], args }),
                keyScope: (args) => ({ path: ['interact', 'keyScope'], args })
            }
        };
    }
    try {
        const _mod = await import(`${pathToFileURL(_abs).href}?t=${Date.now()}`);
        if (Array.isArray(_mod.diagrams)) {
            return _mod.diagrams;
        }
        if (typeof _mod.getDiagrams === 'function') {
            return _mod.getDiagrams();
        }
        const _def = _mod.default;
        if (Array.isArray(_def?.__archifyDiagrams)) {
            return _def.__archifyDiagrams;
        }
        if (_def?.canvas && Array.isArray(_def.connections)) {
            return [_def];
        }
        if (Array.isArray(_def?.diagrams)) {
            return _def.diagrams;
        }
        if (_def?.type === 'container' && Array.isArray(_def.styles)) {
            const _connStyle = _def.styles.find((s) => s?.path?.[0] === 'layout' && s?.path?.[1] === 'connections' && Array.isArray(s?.args?.connections));
            if (_connStyle) {
                return [{ id: _def.id || 'diagram', type: 'architecture', canvas: _def, connections: _connStyle.args.connections }];
            }
        }
        for (const value of Object.values(_mod)) {
            if (Array.isArray(value) && value.length && value.every((item) => item?.canvas && Array.isArray(item.connections))) {
                return value;
            }
            if (value?.canvas && Array.isArray(value.connections)) {
                return [value];
            }
        }
        throw new Error(`Module ${_abs} must export a diagram or array of diagrams with { canvas, connections }.`);
    } finally {
        if (_prevStyles === undefined) {
            delete globalThis.Styles;
        } else {
            globalThis.Styles = _prevStyles;
        }
    }
}

async function runCheck(positional, flags) {
    const _source = positional[0];
    if (!_source) {
        return { code: 2, stderr: 'Usage: jam-archify check <source.mjs> [--deployment] [--json]' };
    }
    const { inspectNativeAuthoring } = await import(pathToFileURL(join(ASSETS_DIR, 'native-authoring.mjs')).href);
    const _diagrams = await loadDiagramsFromModule(_source);
    const _deployment = Boolean(flags.deployment);
    const _reports = [];
    let _allPassed = true;
    const _expectedOrderFlag =
        typeof flags['expected-order'] === 'string' && flags['expected-order'].trim()
            ? flags['expected-order']
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
            : null;
    for (const diagram of _diagrams) {
        const _type = diagram.type || 'architecture';
        const _options = {};
        if (_deployment && _type === 'architecture') {
            _options.deployment = { enabled: true };
        }
        if (_type === 'sequence') {
            const _order = _expectedOrderFlag || (Array.isArray(diagram.expectedOrder) ? diagram.expectedOrder : null) || (Array.isArray(diagram.connections) ? diagram.connections.map((c) => c?.id).filter(Boolean) : null);
            if (_order?.length) {
                _options.sequence = { expectedOrder: _order };
            }
        }
        const _report = await inspectNativeAuthoring(diagram, _options);
        _reports.push({ id: diagram.id || 'diagram', type: _type, ..._report });
        if (_report.status !== 'passed') {
            _allPassed = false;
        }
    }
    const _summary = { passed: _allPassed, source: resolve(_source), count: _reports.length, reports: _reports };
    if (flags.json) {
        return { code: _allPassed ? 0 : 1, stdout: JSON.stringify(_summary, null, 2) };
    }
    const _lines = _reports.map((entry) => {
        const _diags = entry.diagnostics || [];
        const _errCount = _diags.filter((item) => item.severity === 'error').length;
        const _warnCount = _diags.filter((item) => item.severity === 'warning' || item.severity === 'limitation').length;
        const _head = `[${entry.status}] ${entry.id} (${entry.type}) — ${_errCount} errors, ${_warnCount} warnings`;
        const _details = _diags.slice(0, 6).map((item) => `  - [${item.severity}] ${item.code}: ${item.message}`);
        return [_head, ..._details].join('\n');
    });
    return { code: _allPassed ? 0 : 1, stdout: _lines.join('\n') };
}

async function runPackage(positional, flags) {
    const [_source, _output] = positional;
    if (!_source || !_output) {
        return { code: 2, stderr: 'Usage: jam-archify package <source.mjs> <output.html> [--runtime <path>] [--title <title>] [--locale en|zh-CN] [--browser-check] [--screenshots <dir>] [--json]' };
    }
    const { packageJamlArtifact } = await import(pathToFileURL(join(SCRIPTS_DIR, 'package-jaml-artifact.mjs')).href);
    const _runtime = flags.runtime ? resolve(String(flags.runtime)) : defaultRuntimePath();
    let _verify;
    let _browserReport = null;
    if (flags['browser-check']) {
        const { runBrowserCheck } = await import(pathToFileURL(join(SCRIPTS_DIR, 'archify-browser-check.mjs')).href);
        const _includeExports = !flags['no-exports'];
        const _evalScript = `(async () => {
            const viewer = document.querySelector('[data-archify-viewer]');
            if (!viewer) {
                return { kind: 'generic', ready: true, textLength: (document.body.innerText || '').trim().length };
            }
            const diagrams = typeof viewer.verifyDiagrams === 'function' ? await viewer.verifyDiagrams() : null;
            const exports = ${_includeExports ? `typeof viewer.verifyViewer === 'function' ? await viewer.verifyViewer(['png', 'jpeg', 'webp', 'svg', 'card']) : null` : 'null'};
            return { kind: 'viewer', diagrams, exports };
        })()`;
        _verify = async ({ output }) => {
            _browserReport = await runBrowserCheck({
                htmlPath: output,
                viewports: [[1440, 900]],
                themes: ['light', 'dark'],
                evaluate: _evalScript,
                screenshotDir: flags.screenshots ? resolve(String(flags.screenshots)) : undefined
            });
            if (!_browserReport.passed) {
                throw new Error(`Browser verification failed (console/page/network errors): ${JSON.stringify(_browserReport.runs)}`);
            }
            for (const run of _browserReport.runs) {
                if (run.result?.kind === 'viewer') {
                    if (run.result.diagrams && !run.result.diagrams.passed) {
                        throw new Error(`Diagram geometry verification failed (${run.theme}): ${JSON.stringify(run.result.diagrams)}`);
                    }
                }
            }
            const _firstViewer = _browserReport.runs.find((run) => run.result?.kind === 'viewer')?.result;
            const _checks = [{ id: 'chrome-diagrams-light-dark', status: 'passed', views: _firstViewer?.diagrams?.diagrams?.length ?? 0 }];
            if (_includeExports && _firstViewer?.exports) {
                _checks.push({ id: 'chrome-viewer-exports', status: 'passed', formats: Object.keys(_firstViewer.exports.formats || {}) });
            }
            return { status: 'passed', scope: 'headless-chrome-cdp', checks: _checks };
        };
    }
    const _receipt = await packageJamlArtifact({
        source: resolve(_source),
        runtime: _runtime,
        output: resolve(_output),
        title: flags.title ? String(flags.title) : 'JAML diagram',
        root: flags.root ? resolve(String(flags.root)) : defaultRootFor(_source),
        locale: flags.locale ? String(flags.locale) : 'en',
        darkMode: Boolean(flags.dark),
        verify: _verify
    });
    const _payload = { ok: true, receipt: _receipt, browserCheck: _browserReport };
    if (flags.json) {
        return { code: 0, stdout: JSON.stringify(_payload, null, 2) };
    }
    return { code: 0, stdout: `Packaged ${_receipt.output} (${_receipt.bytes} bytes)${_browserReport ? ' [browser-verified]' : ''}` };
}

async function runCompare(positional, flags) {
    const [_beforePath, _afterPath] = positional;
    if (!_beforePath || !_afterPath) {
        return { code: 2, stderr: 'Usage: jam-archify compare <before.mjs> <after.mjs> [--diagram <id>] [--out <compare.html>] [--json]' };
    }
    const { snapshotNativeArchitecture, compareNativeArchitectures } = await import(pathToFileURL(join(SCRIPTS_DIR, 'archify-architecture-compare.mjs')).href);
    const _beforeList = await loadDiagramsFromModule(_beforePath);
    const _afterList = await loadDiagramsFromModule(_afterPath);
    const _pick = (list) => (flags.diagram ? list.find((item) => item.id === flags.diagram) : list[0]);
    const _before = _pick(_beforeList);
    const _after = _pick(_afterList);
    if (!_before || !_after) {
        return { code: 1, stderr: 'Could not locate matching diagrams in before/after modules.' };
    }
    const _beforeSnap = snapshotNativeArchitecture(_before);
    const _afterSnap = snapshotNativeArchitecture(_after);
    const _report = compareNativeArchitectures(_beforeSnap, _afterSnap);
    if (flags.out) {
        const _outHtml = resolve(String(flags.out));
        const _tmpDir = await mkdtemp(join(tmpdir(), 'jam-archify-compare-'));
        const _tmpEntry = join(_tmpDir, 'compare-entry.mjs');
        const _compareViewerPath = join(ASSETS_DIR, 'compare-viewer.jaml.mjs');
        const _beforeAbs = resolve(_beforePath);
        const _afterAbs = resolve(_afterPath);
        const _entryCode = [`import { createComparisonViewer } from ${JSON.stringify(_compareViewerPath)};`, `import * as beforeMod from ${JSON.stringify(_beforeAbs)};`, `import * as afterMod from ${JSON.stringify(_afterAbs)};`, `const pick = (m) => { const list = Array.isArray(m.diagrams) ? m.diagrams : Array.isArray(m.default?.__archifyDiagrams) ? m.default.__archifyDiagrams : m.default?.canvas ? [m.default] : []; return ${flags.diagram ? `list.find((d) => d.id === ${JSON.stringify(flags.diagram)})` : 'list[0]'}; };`, `const report = ${JSON.stringify(_report)};`, `export default createComparisonViewer({ title: ${JSON.stringify(flags.title || 'Architecture Comparison')}, before: pick(beforeMod), after: pick(afterMod), report, locale: ${JSON.stringify(flags.locale || 'en')} });`, ``].join('\n');
        await mkdir(dirname(_outHtml), { recursive: true });
        await writeFile(_tmpEntry, _entryCode, 'utf8');
        try {
            const { packageJamlArtifact } = await import(pathToFileURL(join(SCRIPTS_DIR, 'package-jaml-artifact.mjs')).href);
            await packageJamlArtifact({
                source: _tmpEntry,
                runtime: flags.runtime ? resolve(String(flags.runtime)) : defaultRuntimePath(),
                output: _outHtml,
                title: flags.title ? String(flags.title) : 'Architecture Comparison',
                root: _tmpDir,
                extraRoots: [flags.root ? resolve(String(flags.root)) : process.cwd(), dirname(_beforeAbs), dirname(_afterAbs)]
            });
        } finally {
            await rm(_tmpDir, { recursive: true, force: true });
        }
    }
    if (flags.json) {
        return { code: 0, stdout: JSON.stringify(_report, null, 2) };
    }
    const _nodeAdded = _report.changes.nodes.filter((c) => c.status === 'added').length;
    const _nodeRemoved = _report.changes.nodes.filter((c) => c.status === 'removed').length;
    const _nodeChanged = _report.changes.nodes.length - _nodeAdded - _nodeRemoved;
    const _edgeAdded = _report.changes.edges.filter((c) => c.status === 'added').length;
    const _edgeRemoved = _report.changes.edges.filter((c) => c.status === 'removed').length;
    const _edgeChanged = _report.changes.edges.length - _edgeAdded - _edgeRemoved;
    const _lines = [`Architecture comparison (proof: ${_report.proofLevel}):`, `  + Added nodes: ${_nodeAdded}, - Removed: ${_nodeRemoved}, ~ Changed: ${_nodeChanged}`, `  + Added edges: ${_edgeAdded}, - Removed: ${_edgeRemoved}, ~ Changed: ${_edgeChanged}`];
    if (flags.out) {
        _lines.push(`  HTML compare viewer: ${resolve(String(flags.out))}`);
    }
    return { code: 0, stdout: _lines.join('\n') };
}

async function runImport(positional, flags) {
    const [_inputPath, _outputPath] = positional;
    if (!_inputPath || !_outputPath) {
        return { code: 2, stderr: 'Usage: jam-archify import <input.json|input.mmd> <output.mjs> [--id <id>] [--title <title>] [--viewer-import <specifier>]' };
    }
    const { importToNativeJaml } = await import(pathToFileURL(join(SCRIPTS_DIR, 'archify-workflow-import.mjs')).href);
    const _raw = await readFile(resolve(_inputPath), 'utf8');
    const _outAbs = resolve(_outputPath);
    await mkdir(dirname(_outAbs), { recursive: true });
    let _viewerImport = flags['viewer-import'] ? String(flags['viewer-import']) : null;
    if (!_viewerImport) {
        const _realOutDir = await realpath(dirname(_outAbs));
        const _realViewer = await realpath(join(ASSETS_DIR, 'viewer.jaml.mjs'));
        const _rel = relative(_realOutDir, _realViewer).split('\\').join('/');
        _viewerImport = _rel.startsWith('.') ? _rel : `./${_rel}`;
    }
    const _converted = importToNativeJaml(_raw, {
        filename: _inputPath,
        id: flags.id ? String(flags.id) : undefined,
        title: flags.title ? String(flags.title) : undefined,
        viewerImport: _viewerImport
    });
    await writeFile(_outAbs, _converted.code, 'utf8');
    if (flags.json) {
        return { code: 0, stdout: JSON.stringify({ ok: true, format: _converted.format, type: _converted.type, output: _outAbs, nodes: _converted.nodeCount, edges: _converted.edgeCount }, null, 2) };
    }
    return { code: 0, stdout: `Imported ${_converted.format} (${_converted.type}, ${_converted.nodeCount} nodes, ${_converted.edgeCount} edges) -> ${_outAbs}` };
}

async function runWatch(positional, flags) {
    const [_source, _output] = positional;
    if (!_source || !_output) {
        return { code: 2, stderr: 'Usage: jam-archify watch <source.mjs> <output.html> [--port <port>] [--browser-check]' };
    }
    const { watchJamlArtifact } = await import(pathToFileURL(join(SCRIPTS_DIR, 'archify-watch.mjs')).href);
    const _watcher = await watchJamlArtifact({
        source: resolve(_source),
        runtime: flags.runtime ? resolve(String(flags.runtime)) : defaultRuntimePath(),
        output: resolve(_output),
        title: flags.title ? String(flags.title) : 'JAML diagram',
        root: flags.root ? resolve(String(flags.root)) : defaultRootFor(_source),
        port: flags.port ? Number(flags.port) : 4177,
        browserCheck: Boolean(flags['browser-check']),
        onBuild: (receipt) => console.log(`[watch] rebuilt ${receipt.output} (${receipt.bytes} bytes)`),
        onError: (error) => console.error(`[watch] build error (last valid output preserved): ${error.message}`)
    });
    console.log(`[watch] serving ${_watcher.url} (Ctrl+C to stop)`);
    await new Promise((resolveWait) => {
        const _stop = () => {
            void _watcher.close().finally(resolveWait);
        };
        process.once('SIGINT', _stop);
        process.once('SIGTERM', _stop);
    });
    return { code: 0, stdout: '' };
}

async function runDemo(positional, flags) {
    const _outDir = resolve(positional[0] || join(process.cwd(), 'tmp-jam-archify-demo'));
    await mkdir(_outDir, { recursive: true });
    const _demoSource = join(ASSETS_DIR, 'architecture.jaml.mjs');
    const _demoOutput = join(_outDir, 'architecture-demo.html');
    return runPackage([_demoSource, _demoOutput], {
        ...flags,
        root: SKILL_DIR,
        title: 'Jam-Archify Native Architecture Demo'
    });
}

async function runDeferredModule(moduleName, positional, flags) {
    const _modulePath = join(SCRIPTS_DIR, `archify-${moduleName}.mjs`);
    if (!existsSync(_modulePath)) {
        return { code: 2, stderr: `Subcommand "${moduleName}" module is not yet installed (${_modulePath}).` };
    }
    const _mod = await import(pathToFileURL(_modulePath).href);
    if (typeof _mod.runCliSubcommand !== 'function') {
        return { code: 2, stderr: `Module ${_modulePath} does not export runCliSubcommand.` };
    }
    return _mod.runCliSubcommand(positional, flags, {
        repoRoot: flags['repo-root'] ? resolve(String(flags['repo-root'])) : process.cwd(),
        skillDir: SKILL_DIR,
        assetsDir: ASSETS_DIR,
        runtime: flags.runtime ? resolve(String(flags.runtime)) : defaultRuntimePath()
    });
}

function usageText() {
    return [
        `jam-archify ${JAM_ARCHIFY_VERSION} (baseline: Archify v${UPSTREAM_ARCHIFY_BASELINE.version} @ ${UPSTREAM_ARCHIFY_BASELINE.commit})`,
        '',
        'Usage:',
        '  jam-archify doctor [--runtime <path>] [--json]',
        '  jam-archify check <source.mjs> [--deployment] [--expected-order <ids>] [--json]',
        '  jam-archify package <source.mjs> <output.html> [--runtime <path>] [--root <dir>] [--browser-check] [--screenshots <dir>] [--json]',
        '  jam-archify compare <before.mjs> <after.mjs> [--diagram <id>] [--out <compare.html>] [--json]',
        '  jam-archify watch <source.mjs> <output.html> [--port <port>] [--browser-check]',
        '  jam-archify import <input.json|input.mmd> <output.mjs> [--id <id>] [--title <title>]',
        '  jam-archify demo [out-dir] [--runtime <path>] [--browser-check]',
        '  jam-archify explainer <compile|validate|patch|finalize> ...',
        '  jam-archify story <scan|draft|attach|validate|svg|stage> ...',
        '  jam-archify pr <preflight|validate|build|attach> ...',
        '  jam-archify code-analysis <prepare|package> ...'
    ].join('\n');
}

export async function runCli(argv = process.argv.slice(2)) {
    const [command, ...rest] = argv;
    if (!command || command === 'help' || command === '--help' || command === '-h') {
        return { code: 0, stdout: usageText() };
    }
    const { positional, flags } = parseFlags(rest);
    switch (command) {
        case 'doctor':
            return runDoctor({ json: Boolean(flags.json), runtime: flags.runtime ? String(flags.runtime) : null });
        case 'check':
            return runCheck(positional, flags);
        case 'package':
            return runPackage(positional, flags);
        case 'compare':
            return runCompare(positional, flags);
        case 'watch':
            return runWatch(positional, flags);
        case 'import':
            return runImport(positional, flags);
        case 'demo':
            return runDemo(positional, flags);
        case 'explainer':
        case 'story':
        case 'pr':
        case 'code-analysis':
            return runDeferredModule(command, positional, flags);
        default:
            return { code: 2, stderr: `Unknown command: ${command}\n\n${usageText()}` };
    }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    runCli(process.argv.slice(2))
        .then((result) => {
            if (result.stdout) {
                process.stdout.write(`${result.stdout}\n`);
            }
            if (result.stderr) {
                process.stderr.write(`${result.stderr}\n`);
            }
            process.exitCode = result.code ?? 0;
        })
        .catch((error) => {
            process.stderr.write(`${error?.stack || error?.message || String(error)}\n`);
            process.exitCode = 1;
        });
}
