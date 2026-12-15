import { readFile, writeFile, mkdir, mkdtemp, realpath, rm, lstat, readdir } from 'node:fs/promises';
import { basename, dirname, resolve, relative, extname, isAbsolute, join } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { rollup } from 'rollup';
import { publishGeneration, withPublicationLock } from './atomic-publication.mjs';

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const safeScript = (value) => value.replace(/<\/script/gi, '<\\/script');

const identify = (value) => ({ sha256: createHash('sha256').update(value).digest('hex'), bytes: Buffer.byteLength(value) });
const inside = (root, path) => { const _relative = relative(root, path); return _relative !== '..' && !_relative.startsWith('../') && !isAbsolute(_relative); };
const immutable = (value) => {
    if (value && typeof value === 'object') {
        Object.values(value).forEach(immutable);
        Object.freeze(value);
    }
    return value;
};

async function candidateFiles(directory, prefix = '') {
    const _stat = await lstat(directory);
    if (!_stat.isDirectory() || _stat.isSymbolicLink()) {
        throw new Error(`Frozen candidate directory was replaced: ${directory}`);
    }
    const _files = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const _path = join(directory, entry.name);
        const _name = prefix + entry.name;
        if (entry.isDirectory()) {
            _files.push(...await candidateFiles(_path, `${_name}/`));
        } else if (entry.isFile()) {
            _files.push(_name);
        } else {
            throw new Error(`Frozen candidate contains a symbolic link or special file: ${_name}`);
        }
    }
    return _files.sort();
}

function assetIdentity(name, value) {
    if (!name || name.startsWith('/') || name.includes('\\') || name.split('/').some((part) => !part || part === '.' || part === '..') || typeof value !== 'string') {
        throw new Error(`Assets require relative names and embedded data URLs: ${name}`);
    }
    let _url;
    try {
        _url = new URL(value);
    } catch {
        throw new Error(`Assets require relative names and embedded data URLs: ${name}`);
    }
    const _serialized = _url.hash ? _url.href.slice(0, -_url.hash.length) : _url.href;
    const _match = /^data:([^,]*),(.*)$/s.exec(_serialized);
    if (!_match) {
        throw new Error(`Assets require relative names and embedded data URLs: ${name}`);
    }
    const _base64 = /;base64$/i.test(_match[1]);
    const _parts = [];
    for (let i = 0; i < _match[2].length;) {
        if (_match[2][i] === '%') {
            if (!/^[0-9a-f]{2}$/i.test(_match[2].slice(i + 1, i + 3))) {
                throw new Error(`Invalid percent-encoded embedded asset: ${name}`);
            }
            _parts.push(Buffer.from([parseInt(_match[2].slice(i + 1, i + 3), 16)]));
            i += 3;
        } else {
            const _character = String.fromCodePoint(_match[2].codePointAt(i));
            _parts.push(Buffer.from(_character));
            i += _character.length;
        }
    }
    let _bytes = Buffer.concat(_parts);
    if (_base64) {
        const _encoded = _bytes.toString('ascii').replace(/[\t\n\f\r ]/g, '');
        if (!/^[A-Za-z0-9+/]*={0,2}$/.test(_encoded) || _encoded.replace(/=+$/, '').length % 4 === 1) {
            throw new Error(`Invalid base64 embedded asset: ${name}`);
        }
        _bytes = Buffer.from(_encoded, 'base64');
        if (_bytes.toString('base64').replace(/=+$/, '') !== _encoded.replace(/=+$/, '')) {
            throw new Error(`Invalid base64 embedded asset: ${name}`);
        }
    }
    return { path: name, mediaType: _match[1].replace(/;base64$/i, '') || 'text/plain;charset=US-ASCII', ...identify(_bytes), dataURL: identify(value) };
}

/** Bundle frozen local source without evaluating it. Verification is an explicit, scoped caller claim. */
export async function packageJamlArtifact(options) {
    const _output = resolve(options.output);
    if (extname(_output).toLowerCase() !== '.html') {
        throw new Error('Artifact output requires a .html path.');
    }
    if (options.verify !== undefined && typeof options.verify !== 'function') {
        throw new Error('verify must be a function.');
    }
    await mkdir(dirname(_output), { recursive: true });
    return withPublicationLock(_output, () => prepareArtifact({ ...options, output: _output }));
}

async function prepareArtifact({ source, runtime, output, title = 'JAML diagram', root = process.cwd(), assets = {}, darkMode = false, locale = 'en', verify }) {
    const _source = await realpath(resolve(source));
    const _root = await realpath(resolve(root));
    const _runtimePath = await realpath(resolve(runtime));
    const _runtimeBytes = await readFile(_runtimePath);
    const _runtime = _runtimeBytes.toString('utf8');
    if (!Buffer.from(_runtime).equals(_runtimeBytes)) {
        throw new Error('Runtime must be valid UTF-8.');
    }
    if (!['en', 'zh-CN'].includes(locale)) {
        throw new Error('Viewer locale must be en or zh-CN.');
    }
    const _assets = Object.assign(Object.create(null), { 'assets/themes/themes.json': 'data:application/json;base64,W10=' }, assets);
    const _assetIdentities = Object.entries(_assets).map(([key, value]) => assetIdentity(key, value));
    const _embed = (value) => {
        const _asset = _assets[value.replace(/^\.?\//, '')];
        return (
            _asset ??
            value.replace(/url\(\s*(["']?)(.*?)\1\s*\)/g, (match, quote, url) => {
                const _data = _assets[url.replace(/^\.?\//, '')];
                return _data ? `url("${_data}")` : match;
            })
        );
    };
    const _files = new Map();
    const _bundle = await rollup({
        input: _source,
        external: ['@jam/jam-ui'],
        plugins: [
            {
                name: 'jaml-artifact-source',
                resolveId(id, importer) {
                    if (id === '@jam/jam-ui') {
                        return { id, external: true };
                    }
                    if (/^(https?:|data:|node:)/.test(id)) {
                        throw new Error(`Standalone source imports must be local: ${id}`);
                    }
                    if (id.startsWith('/') && id !== _source) {
                        return resolve(_root, id.slice(1));
                    }
                    if (importer && !id.startsWith('.') && !id.startsWith('/')) {
                        throw new Error(`Bundle this dependency explicitly before packaging: ${id}`);
                    }
                },
                async load(id) {
                    const _path = await realpath(id);
                    const _relative = relative(_root, _path);
                    if (!inside(_root, _path)) {
                        throw new Error(`Standalone source leaves its declared root: ${id}`);
                    }
                    const _bytes = await readFile(_path);
                    const _text = _bytes.toString('utf8');
                    if (!Buffer.from(_text).equals(_bytes)) {
                        throw new Error(`Source must be valid UTF-8: ${_relative}`);
                    }
                    _files.set(_relative, _text);
                    return extname(id) === '.json' ? `export default ${JSON.stringify(JSON.parse(_text))};` : _text;
                },
                transform(code) {
                    const _edits = [];
                    const _visit = (node, parent) => {
                        if (!node || typeof node !== 'object') {
                            return;
                        }
                        if (node.type === 'ImportExpression' && (node.source.type !== 'Literal' || typeof node.source.value !== 'string')) {
                            throw new Error('Standalone dynamic imports must have a static local string.');
                        }
                        if (parent?.source === node || (parent?.key === node && !parent.computed)) {
                            return;
                        }
                        const _value = node.type === 'Literal' && typeof node.value === 'string' ? node.value : node.type === 'TemplateLiteral' && !node.expressions.length ? node.quasis[0].value.cooked : undefined;
                        if (typeof _value === 'string') {
                            const _embedded = _embed(_value);
                            if (_embedded !== _value) {
                                _edits.push({ start: node.start, end: node.end, text: JSON.stringify(_embedded) });
                            }
                            return;
                        }
                        for (const value of Object.values(node)) {
                            if (Array.isArray(value)) {
                                value.forEach((child) => _visit(child, node));
                            } else if (value && typeof value === 'object') {
                                _visit(value, node);
                            }
                        }
                    };
                    _visit(this.parse(code));
                    for (const edit of _edits.sort((a, b) => b.start - a.start)) {
                        code = code.slice(0, edit.start) + edit.text + code.slice(edit.end);
                    }
                    return { code, map: null };
                }
            }
        ],
        onwarn(warning, warn) {
            if (warning.code === 'UNRESOLVED_IMPORT') {
                throw new Error(warning.message);
            }
            warn(warning);
        }
    });
    let _code;
    try {
        const { output: generated } = await _bundle.generate({ format: 'iife', name: 'JamlArtifactSource', exports: 'default', inlineDynamicImports: true, globals: { '@jam/jam-ui': 'jam' } });
        _code = generated[0].code;
    } finally {
        await _bundle.close();
    }
    const _sourceName = relative(_root, _source);
    const _original = _files.get(_sourceName);
    const _closure = {
        source: _sourceName,
        sources: [..._files].map(([path, content]) => ({ path, ...identify(content) })),
        runtime: { path: basename(_runtimePath), ...identify(_runtimeBytes) },
        assets: _assetIdentities
    };
    const _manifest = { version: 2, source: _sourceName, sources: Object.fromEntries(_files), assets: Object.keys(_assets), darkMode, locale, closure: _closure };
    const _bootstrap = `
const artifactAssets = ${JSON.stringify(_assets)};
const artifactFetch = window.fetch.bind(window);
window.fetch = (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, document.baseURI);
    if (url.protocol === 'data:' || url.protocol === 'blob:') { return artifactFetch(input, init); }
    const base = new URL('.', document.baseURI);
    const key = decodeURIComponent(url.pathname.slice(base.pathname.length));
    if (url.origin === base.origin && Object.hasOwn(artifactAssets, key)) { return artifactFetch(artifactAssets[key], init); }
    return Promise.reject(new Error('Asset is not bundled: ' + url.href));
};
window.addEventListener('DOMContentLoaded', async () => {
    const status = document.getElementById('artifact-status');
    try {
        await jam.themeReady;
        jam.setDarkMode(${JSON.stringify(darkMode)});
        ${_code}
        jaml(document.getElementById('artifact-root'), JamlArtifactSource);
        status.remove();
        document.documentElement.dataset.artifactReady = 'true';
    } catch (error) { console.error(error); status.textContent = error.message; status.setAttribute('role', 'alert'); }
});`;
    const _html = `<!doctype html><html lang="${locale}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob: data:; style-src 'unsafe-inline' blob: data:; img-src data: blob:; font-src data: blob:; connect-src data: blob:; media-src data: blob:;"><title>${escapeHTML(title)}</title><style>html,body{margin:0;min-height:100%;}html body{width:100%;max-width:100%;box-sizing:border-box;}body{background:var(--jam-color-surface-default);}#artifact-root{min-height:100vh;}#artifact-status{padding:1rem;font-family:system-ui;}</style><script>${safeScript(_runtime)}</script><script>${safeScript(_bootstrap)}</script></head><body><p id="artifact-status">Loading diagram…</p><main id="artifact-root"></main><script type="application/json" id="jaml-artifact-manifest">${JSON.stringify(_manifest).replace(/</g, '\\u003c')}</script></body></html>`;
    const _name = basename(output);
    const _names = [_name, `${_name}.source.mjs`, `${_name}.assets.json`, `${_name}.sources`, `${_name}.runtime.js`, `${_name}.receipt.json`];
    for (const path of [..._files.keys()].map((path) => resolve(_root, path)).concat(_runtimePath, resolve(runtime), resolve(source))) {
        if (_names.some((name) => inside(join(dirname(output), name), path))) {
            throw new Error(`Publication would overwrite a frozen input: ${path}`);
        }
    }
    const _candidate = await mkdtemp(join(dirname(output), `.${_name}.candidate-`));
    const _paths = {
        output: join(_candidate, _name),
        source: join(_candidate, `${_name}.source.mjs`),
        sourceRoot: join(_candidate, `${_name}.sources`),
        assets: join(_candidate, `${_name}.assets.json`),
        runtime: join(_candidate, `${_name}.runtime.js`),
        receipt: join(_candidate, `${_name}.receipt.json`)
    };
    try {
        const _contents = new Map([
            [_name, _html],
            [`${_name}.source.mjs`, _original],
            [`${_name}.assets.json`, JSON.stringify(_assets, null, 2)],
            [`${_name}.runtime.js`, _runtime]
        ]);
        for (const [path, content] of _files) {
            _contents.set(`${_name}.sources/${path}`, content);
        }
        for (const [path, content] of _contents) {
            const _destination = join(_candidate, path);
            await mkdir(dirname(_destination), { recursive: true });
            await writeFile(_destination, content);
        }
        const _receipt = {
            version: 1,
            kind: 'jaml-artifact-package',
            generation: randomUUID(),
            createdAt: new Date().toISOString(),
            artifact: { path: _name, ...identify(_html) },
            closure: _closure,
            files: [..._contents].map(([path, content]) => ({ path, ...identify(content) })),
            verification: { status: 'not-run', checks: [] }
        };
        const _draftReceipt = JSON.stringify(_receipt, null, 2);
        await writeFile(_paths.receipt, _draftReceipt);
        if (verify) {
            const _result = await verify(immutable({ ..._paths, manifest: structuredClone(_receipt) }));
            if (_result?.status !== 'passed' || !Array.isArray(_result.checks) || !_result.checks.length || _result.checks.some((check) => typeof check?.id !== 'string' || !check.id || check.status !== 'passed')) {
                throw new Error('Artifact verification did not explicitly pass named checks.');
            }
            if (new Set(_result.checks.map((check) => check.id)).size !== _result.checks.length) {
                throw new Error('Artifact verification check IDs must be unique.');
            }
            _receipt.verification = { ...JSON.parse(JSON.stringify(_result)), subject: { ..._receipt.artifact } };
        }
        // A verifier may inspect these bytes, but cannot silently replace its subject.
        const _expectedFiles = [..._contents.keys(), `${_name}.receipt.json`].sort();
        if (JSON.stringify(await candidateFiles(_candidate)) !== JSON.stringify(_expectedFiles)) {
            throw new Error('Frozen candidate file closure changed during verification.');
        }
        for (const [path, content] of [..._contents, [`${_name}.receipt.json`, _draftReceipt]]) {
            const _bytes = await readFile(join(_candidate, path));
            if (!_bytes.equals(Buffer.from(content))) {
                throw new Error(`Frozen candidate changed during verification: ${path}`);
            }
        }
        await writeFile(_paths.receipt, JSON.stringify(_receipt, null, 2));
        const _publication = await publishGeneration({ output, candidate: _candidate, names: _names });
        return {
            output, source: `${output}.source.mjs`, sourceRoot: `${output}.sources`, assets: `${output}.assets.json`,
            runtime: `${output}.runtime.js`, receipt: `${output}.receipt.json`, sourceFiles: _files.size,
            ...identify(_html), verification: _receipt.verification, generation: _receipt.generation, ..._publication
        };
    } finally {
        await rm(_candidate, { recursive: true, force: true });
    }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const _options = {};
    for (let i = 2; i < process.argv.length; i += 2) {
        const _key = process.argv[i].replace(/^--/, '');
        if (!['source', 'runtime', 'output', 'title', 'root', 'assets', 'dark', 'locale'].includes(_key) || process.argv[i + 1] === undefined) {
            throw new Error('Use --source file.mjs --runtime jam-ui.js --output diagram.html [--root directory] [--assets manifest.json] [--dark true|false] [--locale en|zh-CN].');
        }
        _options[_key] = process.argv[i + 1];
    }
    if (!_options.source || !_options.runtime || !_options.output) {
        throw new Error('source, runtime and output are required.');
    }
    if (_options.assets) {
        _options.assets = JSON.parse(await readFile(_options.assets, 'utf8'));
    }
    _options.darkMode = _options.dark === 'true';
    console.log(JSON.stringify(await packageJamlArtifact(_options), null, 2));
}
