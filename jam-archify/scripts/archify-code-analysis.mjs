import { readdir, readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, resolve, join, relative, extname, basename, posix } from 'node:path';
import { execFileSync } from 'node:child_process';
import { packageJamlArtifact } from './package-jaml-artifact.mjs';
import { runBrowserCheck } from './archify-browser-check.mjs';
import { ASSETS_DIR, resolveDefaultRuntime } from './resolve-runtime.mjs';

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.next', 'target', 'vendor', '__pycache__', '.venv']);

const EXT_TO_LANG = Object.freeze({
    '.ts': 'ts', '.tsx': 'ts', '.mts': 'ts', '.cts': 'ts',
    '.js': 'js', '.jsx': 'js', '.mjs': 'js', '.cjs': 'js',
    '.py': 'py',
    '.go': 'go',
    '.rs': 'rust',
    '.java': 'java',
    '.c': 'c', '.h': 'c',
    '.cc': 'cpp', '.cpp': 'cpp', '.cxx': 'cpp', '.hpp': 'cpp'
});

function toPosix(p) {
    return p.split('\\').join('/');
}

let _cachedTs;
async function loadTypeScript(repoRoot) {
    if (_cachedTs !== undefined) {
        return _cachedTs;
    }
    if (repoRoot) {
        try {
            const _req = createRequire(join(resolve(repoRoot), 'package.json'));
            const _mod = _req('typescript');
            _cachedTs = _mod?.default || _mod;
            return _cachedTs;
        } catch {
            // Target repository may not install typescript.
        }
    }
    try {
        const _mod = await import('typescript');
        _cachedTs = _mod?.default || _mod;
        return _cachedTs;
    } catch {
        _cachedTs = null;
        return null;
    }
}

function stripJsComments(content) {
    return content.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
}

function extractTsJsFallback(content) {
    const _clean = stripJsComments(content);
    const _imports = [];
    const _symbols = [];
    for (const m of _clean.matchAll(/(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"\n]+)['"]/g)) {
        _imports.push(m[1]);
    }
    for (const m of _clean.matchAll(/(?:\bimport|\brequire)\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g)) {
        _imports.push(m[1]);
    }
    for (const m of _clean.matchAll(/\b(?:function|class|interface|type)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g)) {
        _symbols.push(m[1]);
    }
    const _branches = (_clean.match(/\b(if|else\s+if|for|while|case|catch)\b|\?\?|&&|\|\||\?(?![.?:])/g) || []).length;
    return { imports: [...new Set(_imports)], symbols: _symbols.slice(0, 30), complexity: 1 + _branches };
}

function extractTsJsInfo(relPath, content, ts) {
    if (!ts) {
        return extractTsJsFallback(content);
    }
    const _sf = ts.createSourceFile(relPath, content, ts.ScriptTarget.Latest, true);
    const _imports = [];
    const _symbols = [];
    let _complexity = 1;

    const _visit = (node) => {
        if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
            _imports.push(node.moduleSpecifier.text);
        } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
            _imports.push(node.moduleSpecifier.text);
        } else if (ts.isCallExpression(node)) {
            const _expr = node.expression;
            if ((_expr.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(_expr) && _expr.text === 'require')) && node.arguments.length && ts.isStringLiteral(node.arguments[0])) {
                _imports.push(node.arguments[0].text);
            }
        }
        if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node)) && node.name) {
            _symbols.push(node.name.text);
        }
        if (
            ts.isIfStatement(node) || ts.isForStatement(node) || ts.isForInStatement(node) ||
            ts.isForOfStatement(node) || ts.isWhileStatement(node) || ts.isCaseClause(node) ||
            ts.isConditionalExpression(node) || ts.isCatchClause(node) ||
            (ts.isBinaryExpression(node) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind))
        ) {
            _complexity += 1;
        }
        ts.forEachChild(node, _visit);
    };
    _visit(_sf);
    return { imports: [...new Set(_imports)], symbols: _symbols.slice(0, 30), complexity: _complexity };
}

function extractGenericLangInfo(lang, content) {
    const _imports = [];
    const _symbols = [];
    const _branches = (content.match(/\b(if|elif|else\s+if|for|while|case|match|catch|\?\?|&&|\|\|)\b/g) || []).length;

    if (lang === 'py') {
        for (const m of content.matchAll(/^\s*(?:from\s+([A-Za-z0-9_.]+)\s+import|import\s+([A-Za-z0-9_.]+))/gm)) {
            _imports.push(m[1] || m[2]);
        }
        for (const m of content.matchAll(/^\s*(?:def|class)\s+([A-Za-z_][A-Za-z0-9_]*)/gm)) { _symbols.push(m[1]); }
    } else if (lang === 'go') {
        for (const m of content.matchAll(/^\s*import\s+(?:[A-Za-z_.]+\s+)?"([^"\n]+)"/gm)) {
            _imports.push(m[1]);
        }
        for (const block of content.matchAll(/^\s*import\s*\(([\s\S]*?)\)/gm)) {
            for (const m of block[1].matchAll(/^\s*(?:[A-Za-z_.]+\s+)?"([^"\n]+)"/gm)) {
                _imports.push(m[1]);
            }
        }
        for (const m of content.matchAll(/^\s*(?:func|type)\s+(?:\([^)]+\)\s*)?([A-Za-z_][A-Za-z0-9_]*)/gm)) { _symbols.push(m[1]); }
    } else if (lang === 'rust') {
        for (const m of content.matchAll(/^\s*(?:use|mod)\s+([A-Za-z0-9_:]+)/gm)) { _imports.push(m[1]); }
        for (const m of content.matchAll(/^\s*(?:pub\s+)?(?:fn|struct|enum|trait)\s+([A-Za-z_][A-Za-z0-9_]*)/gm)) { _symbols.push(m[1]); }
    } else if (lang === 'java') {
        for (const m of content.matchAll(/^\s*import\s+(?:static\s+)?([A-Za-z0-9_.*]+);/gm)) { _imports.push(m[1]); }
        for (const m of content.matchAll(/\b(?:class|interface|enum|record)\s+([A-Za-z_][A-Za-z0-9_]*)/g)) { _symbols.push(m[1]); }
    } else if (lang === 'c' || lang === 'cpp') {
        for (const m of content.matchAll(/^\s*#include\s+"([^"]+)"/gm)) { _imports.push(m[1]); }
    }

    return { imports: [...new Set(_imports)], symbols: _symbols.slice(0, 30), complexity: 1 + _branches };
}

async function collectWorkspaceFiles(rootDir, includeSubdir = null, languageFilter = null, maxFiles = 400) {
    const _base = includeSubdir ? resolve(rootDir, includeSubdir) : resolve(rootDir);
    const _files = [];
    const _walk = async (dir) => {
        if (_files.length >= maxFiles) { return; }
        let _entries;
        try { _entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
        for (const entry of _entries) {
            if (_files.length >= maxFiles) { break; }
            if (entry.isDirectory()) {
                if (IGNORED_DIRS.has(entry.name) || entry.name.startsWith('.')) { continue; }
                await _walk(join(dir, entry.name));
            } else if (entry.isFile()) {
                const _lang = EXT_TO_LANG[extname(entry.name).toLowerCase()];
                if (!_lang) { continue; }
                if (languageFilter && _lang !== languageFilter && !(languageFilter === 'ts' && _lang === 'js')) { continue; }
                const _abs = join(dir, entry.name);
                const _rel = toPosix(relative(rootDir, _abs));
                const _content = await readFile(_abs, 'utf8');
                _files.push({ path: _rel, language: _lang, content: _content });
            }
        }
    };
    await _walk(_base);
    return _files;
}

function collectGitBlobFiles(repoRoot, ref, includeSubdir = null, languageFilter = null, maxFiles = 400) {
    const _ref = String(ref);
    if (!_ref || _ref.startsWith('-')) {
        throw new Error(`Invalid git ref: ${_ref}`);
    }
    const _args = ['ls-tree', '-r', '--name-only', _ref, ...(includeSubdir ? ['--', includeSubdir] : [])];
    const _rawList = execFileSync('git', _args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
    const _files = [];
    for (const rel of _rawList.split(/\r?\n/).filter(Boolean)) {
        if (_files.length >= maxFiles) { break; }
        if (rel.split('/').some((seg) => IGNORED_DIRS.has(seg))) { continue; }
        const _lang = EXT_TO_LANG[extname(rel).toLowerCase()];
        if (!_lang) { continue; }
        if (languageFilter && _lang !== languageFilter && !(languageFilter === 'ts' && _lang === 'js')) { continue; }
        const _content = execFileSync('git', ['show', `${_ref}:${rel}`], { cwd: repoRoot, encoding: 'utf8', maxBuffer: 2 * 1024 * 1024 });
        _files.push({ path: rel, language: _lang, content: _content });
    }
    return _files;
}

function resolveLocalImport(fromPath, specifier, fileSet, lang = null) {
    if (!specifier) { return null; }
    const _dir = posix.dirname(fromPath);
    if (specifier.startsWith('.')) {
        let _relSpec = specifier;
        if (lang === 'py' && /^\.+[A-Za-z0-9_.]*$/.test(specifier) && !specifier.includes('/')) {
            const _dots = specifier.match(/^\.+/)[0].length;
            const _rest = specifier.slice(_dots).split('.').filter(Boolean).join('/');
            const _up = _dots > 1 ? '../'.repeat(_dots - 1) : './';
            _relSpec = `${_up}${_rest}`;
        }
        const _base = posix.normalize(posix.join(_dir, _relSpec));
        const _candidates = [
            _base,
            ...['.ts', '.tsx', '.mts', '.js', '.mjs', '.jsx', '.py', '.go', '.rs', '.java', '.h', '.hpp'].map((e) => `${_base}${e}`),
            ...['.ts', '.js', '.mjs', '.py'].map((e) => `${_base.replace(/\.(js|mjs|cjs)$/, '')}${e}`),
            posix.join(_base, 'index.ts'),
            posix.join(_base, 'index.js'),
            posix.join(_base, 'index.mjs'),
            posix.join(_base, '__init__.py')
        ];
        for (const cand of _candidates) {
            if (fileSet.has(cand)) { return cand; }
        }
        return null;
    }
    if (lang === 'py') {
        const _asPath = specifier.split('.').join('/');
        for (const cand of [`${_asPath}.py`, `${_asPath}/__init__.py`, posix.join(_dir, `${_asPath}.py`), posix.join(_dir, `${_asPath}/__init__.py`)]) {
            if (fileSet.has(cand)) { return cand; }
        }
        for (const file of fileSet) {
            if (file.endsWith(`/${_asPath}.py`) || file.endsWith(`/${_asPath}/__init__.py`)) { return file; }
        }
        return null;
    }
    if (lang === 'c' || lang === 'cpp') {
        const _rel = posix.normalize(posix.join(_dir, specifier));
        if (fileSet.has(_rel)) { return _rel; }
        if (fileSet.has(specifier)) { return specifier; }
        for (const file of fileSet) {
            if (file.endsWith(`/${specifier}`)) { return file; }
        }
        return null;
    }
    if (lang === 'java') {
        const _asPath = `${specifier.replace(/\.\*$/, '').split('.').join('/')}.java`;
        if (fileSet.has(_asPath)) { return _asPath; }
        for (const file of fileSet) {
            if (file.endsWith(`/${_asPath}`)) { return file; }
        }
        return null;
    }
    if (lang === 'rust') {
        const _parts = specifier.split('::').filter(Boolean);
        let _target = null;
        if (_parts[0] === 'crate') {
            _target = _parts.slice(1).join('/');
        } else if (_parts[0] === 'self') {
            _target = posix.normalize(posix.join(_dir, _parts.slice(1).join('/')));
        } else if (_parts[0] === 'super') {
            _target = posix.normalize(posix.join(_dir, '..', _parts.slice(1).join('/')));
        } else {
            _target = posix.normalize(posix.join(_dir, _parts.join('/')));
        }
        if (_target) {
            const _cands = [`${_target}.rs`, `${_target}/mod.rs`, `src/${_target}.rs`, `src/${_target}/mod.rs`];
            for (const cand of _cands) {
                if (fileSet.has(cand)) { return cand; }
            }
            const _parentTarget = _target.includes('/') ? _target.slice(0, _target.lastIndexOf('/')) : '';
            if (_parentTarget) {
                for (const cand of [`${_parentTarget}.rs`, `${_parentTarget}/mod.rs`, `src/${_parentTarget}.rs`, `src/${_parentTarget}/mod.rs`]) {
                    if (fileSet.has(cand)) { return cand; }
                }
            }
        }
        return null;
    }
    if (lang === 'go') {
        const _segs = specifier.split('/').filter(Boolean);
        for (let start = 0; start < _segs.length; start++) {
            const _suffix = _segs.slice(start).join('/');
            for (const file of fileSet) {
                if (file.endsWith('.go') && (posix.dirname(file) === _suffix || posix.dirname(file).endsWith(`/${_suffix}`))) {
                    return file;
                }
            }
        }
        return null;
    }
    return null;
}

/** Tarjan's Strongly Connected Components algorithm returning cycles (size >= 2 or self-loop). */
export function findStronglyConnectedCycles(nodes, edges) {
    const _adj = new Map(nodes.map((n) => [n, []]));
    for (const e of edges) {
        if (_adj.has(e.from)) { _adj.get(e.from).push(e.to); }
    }
    let _index = 0;
    const _indices = new Map();
    const _lowlink = new Map();
    const _onStack = new Set();
    const _stack = [];
    const _cycles = [];

    const _strongConnect = (v) => {
        _indices.set(v, _index);
        _lowlink.set(v, _index);
        _index += 1;
        _stack.push(v);
        _onStack.add(v);

        for (const w of _adj.get(v) || []) {
            if (!_indices.has(w)) {
                _strongConnect(w);
                _lowlink.set(v, Math.min(_lowlink.get(v), _lowlink.get(w)));
            } else if (_onStack.has(w)) {
                _lowlink.set(v, Math.min(_lowlink.get(v), _indices.get(w)));
            }
        }

        if (_lowlink.get(v) === _indices.get(v)) {
            const _scc = [];
            while (true) {
                const _w = _stack.pop();
                _onStack.delete(_w);
                _scc.push(_w);
                if (_w === v) { break; }
            }
            if (_scc.length > 1 || (_adj.get(v) || []).includes(v)) {
                _cycles.push(_scc.reverse());
            }
        }
    };

    for (const n of nodes) {
        if (!_indices.has(n)) { _strongConnect(n); }
    }
    return _cycles;
}

/**
 * Analyze a repository (working tree or immutable Git ref) and produce a full static
 * dependency graph, Tarjan SCC cycles, coupling hotspots, layer violations, and AI tasks.
 */
export async function analyzeRepository({
    repoRoot,
    include = null,
    language = null,
    gitRef = null,
    baseRef = null,
    headRef = null,
    layerRules = [],
    locale = 'en',
    maxFiles = 400
} = {}) {
    const _t0 = performance.now();
    const _repo = resolve(repoRoot || process.cwd());
    const _rawFiles = gitRef
        ? collectGitBlobFiles(_repo, gitRef, include, language, maxFiles)
        : await collectWorkspaceFiles(_repo, include, language, maxFiles);

    const _ts = await loadTypeScript(_repo);
    const _fileSet = new Set(_rawFiles.map((f) => f.path));
    const _modules = [];
    const _edges = [];
    const _edgeDedup = new Set();

    for (const file of _rawFiles) {
        const _info = file.language === 'ts' || file.language === 'js'
            ? extractTsJsInfo(file.path, file.content, _ts)
            : extractGenericLangInfo(file.language, file.content);
        const _loc = file.content.split(/\r?\n/).length;
        const _sha256 = createHash('sha256').update(file.content).digest('hex');
        _modules.push({
            path: file.path,
            language: file.language,
            loc: _loc,
            sha256: _sha256,
            complexity: _info.complexity,
            symbols: _info.symbols,
            rawImports: _info.imports,
            fanIn: 0,
            fanOut: 0,
            instability: 0,
            hotspotScore: 0
        });
        for (const spec of _info.imports) {
            const _target = resolveLocalImport(file.path, spec, _fileSet, file.language);
            if (_target && _target !== file.path) {
                const _key = `${file.path}->${_target}`;
                if (!_edgeDedup.has(_key)) {
                    _edgeDedup.add(_key);
                    _edges.push({ from: file.path, to: _target });
                }
            }
        }
    }

    const _modMap = new Map(_modules.map((m) => [m.path, m]));
    for (const edge of _edges) {
        _modMap.get(edge.from).fanOut += 1;
        _modMap.get(edge.to).fanIn += 1;
    }
    for (const mod of _modules) {
        const _deg = mod.fanIn + mod.fanOut;
        mod.instability = _deg > 0 ? mod.fanOut / _deg : 0;
        mod.hotspotScore = Math.round(mod.complexity * 0.6 + mod.loc * 0.05 + mod.fanIn * 4 + mod.fanOut * 2.5);
    }

    const _cycles = findStronglyConnectedCycles(_modules.map((m) => m.path), _edges);
    const _layerViolations = [];
    for (const rule of layerRules || []) {
        for (const edge of _edges) {
            if (edge.from.startsWith(rule.fromPrefix) && edge.to.startsWith(rule.forbidPrefix)) {
                _layerViolations.push({ rule: rule.name || `${rule.fromPrefix} !-> ${rule.forbidPrefix}`, from: edge.from, to: edge.to });
            }
        }
    }

    const _findings = [];
    for (const cycle of _cycles) {
        _findings.push({
            kind: 'cycle',
            severity: 'high',
            title: `Circular dependency (${cycle.length} modules)`,
            detail: cycle.join(' → ') + ` → ${cycle[0]}`,
            modules: cycle,
            aiTask: `Inspect the static import cycle [${cycle.join(', ')}] and extract shared types or invert one edge without altering public APIs; re-run unit tests and code-analysis.`
        });
    }
    for (const violation of _layerViolations) {
        _findings.push({
            kind: 'layer-violation',
            severity: 'high',
            title: `Layer boundary break: ${violation.rule}`,
            detail: `${violation.from} imports ${violation.to}`,
            modules: [violation.from, violation.to],
            aiTask: `Remove forbidden cross-layer import from ${violation.from} to ${violation.to} by introducing an explicit boundary contract.`
        });
    }
    const _hotspots = _modules.filter((m) => m.hotspotScore >= 45 || m.loc >= 500 || m.complexity >= 45).sort((a, b) => b.hotspotScore - a.hotspotScore);
    for (const hot of _hotspots.slice(0, 8)) {
        _findings.push({
            kind: 'hotspot',
            severity: hot.hotspotScore >= 85 ? 'high' : 'medium',
            title: `Coupling/complexity hotspot: ${basename(hot.path)}`,
            detail: `${hot.path} — ${hot.loc} LOC, cyclomatic complexity ${hot.complexity}, fan-in ${hot.fanIn}, fan-out ${hot.fanOut}.`,
            modules: [hot.path],
            aiTask: `Review ${hot.path} (${hot.loc} LOC, complexity ${hot.complexity}, ${hot.fanIn} dependents) and split cohesive pure helpers if behavior is covered by tests.`
        });
    }

    let _diff = null;
    if (baseRef && headRef) {
        const _baseReport = await analyzeRepository({ repoRoot: _repo, include, language, gitRef: baseRef, maxFiles });
        const _basePaths = new Set(_baseReport.modules.map((m) => m.path));
        const _headPaths = new Set(_modules.map((m) => m.path));
        const _added = [..._headPaths].filter((p) => !_basePaths.has(p));
        const _removed = [..._basePaths].filter((p) => !_headPaths.has(p));
        const _modified = _modules.filter((m) => {
            const _bm = _baseReport.modules.find((b) => b.path === m.path);
            return _bm && (_bm.sha256 !== m.sha256 || _bm.loc !== m.loc || _bm.complexity !== m.complexity);
        }).map((m) => m.path);
        _diff = { baseRef, headRef, added: _added, removed: _removed, modified: _modified };
    }

    const _durationMs = Math.round(performance.now() - _t0);
    return {
        repoName: basename(_repo),
        locale,
        summary: {
            files: _modules.length,
            edges: _edges.length,
            cycles: _cycles.length,
            hotspots: _hotspots.length,
            layerViolations: _layerViolations.length,
            languages: [...new Set(_modules.map((m) => m.language))],
            durationMs: _durationMs
        },
        modules: _modules,
        edges: _edges,
        cycles: _cycles,
        layerViolations: _layerViolations,
        findings: _findings,
        ...( _diff ? { diff: _diff } : {})
    };
}

/**
 * Prepare a full offline native Jam-UI Code Analysis workbench (`<outDir>/repo.analysis.html` + `report.json`).
 */
export async function prepareCodeAnalysis({
    repoRoot,
    outDir,
    include = null,
    language = null,
    baseRef = null,
    headRef = null,
    locale = 'en',
    runtime = resolveDefaultRuntime(),
    browserCheck = false,
    screenshots = null
} = {}) {
    const _report = await analyzeRepository({
        repoRoot,
        include,
        language,
        gitRef: headRef || null,
        baseRef,
        headRef,
        locale
    });
    const _out = resolve(outDir);
    await mkdir(_out, { recursive: true });
    const _reportPath = join(_out, 'analysis.report.json');
    await writeFile(_reportPath, JSON.stringify(_report, null, 2), 'utf8');

    const _htmlPath = join(_out, 'repo.analysis.html');
    const _tmpDir = await mkdtemp(join(tmpdir(), 'jam-archify-ca-'));
    const _entryPath = join(_tmpDir, 'entry.mjs');
    const _wbAsset = join(ASSETS_DIR, 'code-analysis.jaml.mjs');
    await writeFile(
        _entryPath,
        `import { createCodeAnalysisWorkbench } from ${JSON.stringify(_wbAsset)};\nconst report = ${JSON.stringify(_report)};\nexport default createCodeAnalysisWorkbench(report);\n`,
        'utf8'
    );

    let _browserReport = null;
    try {
        const _verify = browserCheck
            ? async ({ output }) => {
                _browserReport = await runBrowserCheck({
                    htmlPath: output,
                    viewports: [[1440, 900]],
                    themes: ['light', 'dark'],
                    evaluate: `(() => {
                        const wb = document.querySelector('[data-archify-code-analysis]');
                        if (!wb) { throw new Error('Code Analysis workbench did not mount.'); }
                        wb.setView('radial');
                        wb.setView('files');
                        wb.setView('atlas');
                        return { state: wb.getWorkbenchState(), overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth };
                    })()`,
                    screenshotDir: screenshots ? resolve(screenshots) : undefined
                });
                if (!_browserReport.passed || _browserReport.runs.some((r) => r.result?.overflow)) {
                    throw new Error(`Code Analysis browser check failed: ${JSON.stringify(_browserReport)}`);
                }
                return { status: 'passed', scope: 'headless-chrome-cdp', checks: [{ id: 'chrome-code-analysis-workbench', status: 'passed' }] };
            }
            : undefined;

        const _receipt = await packageJamlArtifact({
            source: _entryPath,
            runtime: resolve(runtime),
            output: _htmlPath,
            title: `Code Analysis · ${_report.repoName}`,
            root: _tmpDir,
            locale: locale === 'zh-CN' ? 'zh-CN' : 'en',
            verify: _verify
        });
        return { ok: true, outDir: _out, htmlPath: _htmlPath, reportPath: _reportPath, report: _report, receipt: _receipt, browserCheck: _browserReport };
    } finally {
        await rm(_tmpDir, { recursive: true, force: true });
    }
}

export async function runCliSubcommand(positional, flags, ctx) {
    const [sub, targetRepo] = positional;
    if (sub === 'prepare' || sub === 'package') {
        const _repo = targetRepo ? resolve(targetRepo) : process.cwd();
        const _outDir = flags.out ? resolve(String(flags.out)) : join(_repo, '.archify/code-analysis');
        const _res = await prepareCodeAnalysis({
            repoRoot: _repo,
            outDir: _outDir,
            include: flags.include ? String(flags.include) : null,
            language: flags.language ? String(flags.language) : null,
            baseRef: flags.base ? String(flags.base) : null,
            headRef: flags.head ? String(flags.head) : null,
            locale: flags.locale ? String(flags.locale) : 'en',
            runtime: ctx.runtime,
            browserCheck: Boolean(flags['browser-check']),
            screenshots: flags.screenshots ? String(flags.screenshots) : null
        });
        return {
            code: _res.ok ? 0 : 1,
            stdout: flags.json
                ? JSON.stringify({ ok: _res.ok, htmlPath: _res.htmlPath, reportPath: _res.reportPath, summary: _res.report.summary }, null, 2)
                : `Prepared Code Analysis workbench: ${_res.htmlPath} (${_res.report.summary.files} files, ${_res.report.summary.edges} edges, ${_res.report.summary.cycles} cycles, ${_res.report.summary.hotspots} hotspots, ${_res.report.summary.durationMs}ms)`
        };
    }
    return { code: 2, stderr: 'Usage: jam-archify code-analysis prepare <repo-root> --out <dir> [--include <subdir>] [--language ts|py|go|rust|java|c|cpp] [--base <ref> --head <ref>] [--locale en|zh-CN] [--browser-check] [--json]' };
}
