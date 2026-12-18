import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { packageJamlArtifact } from '../../jam-archify/scripts/package-jaml-artifact.mjs';

test('offline package bundles local source without executing it and keeps source provenance', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'jaml-artifact-test-'));
    try {
        const source = join(directory, 'diagram.mjs');
        const runtime = join(directory, 'runtime.js');
        const output = join(directory, 'diagram.html');
        await writeFile(join(directory, 'data.json'), '{"label":"点号 </script>"}');
        await writeFile(source, "import data from './data.json'; if(typeof document==='undefined'){throw new Error('Do not execute in Node');} export default {type:'label',cap:data.label};");
        await writeFile(runtime, "window.runtimeString = '</script>'; ");
        const receipt = await packageJamlArtifact({ source, runtime, output, root: directory, title: '<img onerror="bad">', darkMode: true });
        assert.equal(receipt.sourceFiles, 2);
        const html = await readFile(output, 'utf8');
        assert.ok(html.includes('&lt;img onerror=&quot;bad&quot;&gt;'));
        assert.ok(html.includes('<\\/script>'));
        assert.ok(!html.includes("= '</script>'"));
        assert.ok(html.includes('connect-src data: blob:'));
        assert.ok(html.includes('html body{width:100%;max-width:100%;box-sizing:border-box;}'));
        assert.ok(html.includes('jam.setDarkMode(true)'));
        const manifest = JSON.parse(html.match(/id="jaml-artifact-manifest">(.*?)<\/script>/s)[1]);
        assert.deepEqual(Object.keys(manifest.sources).sort(), ['data.json', 'diagram.mjs']);
        assert.equal(await readFile(receipt.source, 'utf8'), await readFile(source, 'utf8'));
        assert.equal(await readFile(join(receipt.sourceRoot, 'data.json'), 'utf8'), '{"label":"点号 </script>"}');
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});

test('explicit image and CSS assets become data URLs while editable source stays intact', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'jaml-artifact-test-'));
    try {
        const source = join(directory, 'diagram.mjs');
        const runtime = join(directory, 'runtime.js');
        const output = join(directory, 'diagram.html');
        const authored = 'export default {src:"/assets/logo.svg",style:{backgroundImage:`url(assets/logo.svg)`},cap:"toString"};';
        await writeFile(source, authored);
        await writeFile(runtime, '');
        const data = 'data:image/svg+xml;base64,PHN2Zy8+';
        const receipt = await packageJamlArtifact({ source, runtime, output, root: directory, assets: { 'assets/logo.svg': data } });
        const html = await readFile(output, 'utf8');
        const code = html.slice(html.indexOf('var JamlArtifactSource'), html.indexOf('jaml(document.getElementById'));
        assert.ok(code.includes(data));
        assert.ok(code.includes('toString'));
        assert.equal(JSON.parse(await readFile(receipt.assets, 'utf8'))['assets/logo.svg'], data);
        assert.ok(!code.includes('assets/logo.svg'));
        assert.equal(await readFile(receipt.source, 'utf8'), authored);
        assert.ok(!html.includes("'unsafe-eval'"));
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});

test('remote modules and invalid embedded-asset manifests fail before output', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'jaml-artifact-test-'));
    try {
        const source = join(directory, 'diagram.mjs');
        const runtime = join(directory, 'runtime.js');
        const output = join(directory, 'diagram.html');
        await writeFile(runtime, '');
        await writeFile(source, "import value from 'https://example.com/module.js'; export default value;");
        await assert.rejects(packageJamlArtifact({ source, runtime, output, root: directory }), /must be local/);
        await writeFile(source, 'export default {type:"label"};');
        await assert.rejects(packageJamlArtifact({ source, runtime, output, root: directory, assets: { '../outside': 'data:,x' } }), /relative names/);
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});

async function fixture(run) {
    const directory = await mkdtemp(join(tmpdir(), 'jaml-artifact-delivery-'));
    try {
        const source = join(directory, 'diagram.mjs');
        const runtime = join(directory, 'runtime.js');
        const output = join(directory, 'diagram.html');
        await writeFile(source, 'export default {type:"label",cap:"first"};');
        await writeFile(runtime, 'window.jam = {};');
        await run({ directory, source, runtime, output, root: directory });
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
}

const passed = () => ({ status: 'passed', checks: [{ id: 'test.named-check', status: 'passed' }] });

test('receipt hashes frozen source closure, runtime, decoded assets and exact published files', async () => {
    await fixture(async (options) => {
        const { createHash } = await import('node:crypto');
        const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
        await writeFile(join(options.directory, 'data.json'), '{"cap":"点号"}');
        await writeFile(options.source, 'import data from "./data.json"; export default {type:"label",cap:data.cap};');
        const result = await packageJamlArtifact({ ...options, assets: { 'assets/text.txt': 'data:text/plain,%E7%82%B9%E5%8F%B7#ignored-fragment' }, locale: 'zh-CN' });
        const receipt = JSON.parse(await readFile(result.receipt, 'utf8'));
        assert.equal(receipt.verification.status, 'not-run');
        assert.equal(result.verification.status, 'not-run');
        assert.equal(receipt.artifact.sha256, hash(await readFile(result.output)));
        assert.equal(receipt.artifact.bytes, (await readFile(result.output)).length);
        assert.ok((await readFile(result.output, 'utf8')).includes('<html lang="zh-CN">'));
        assert.equal(receipt.closure.runtime.sha256, hash(await readFile(options.runtime)));
        assert.equal(receipt.closure.runtime.bytes, (await readFile(options.runtime)).length);
        assert.equal(receipt.closure.sources.length, 2);
        for (const source of receipt.closure.sources) {
            assert.equal(source.sha256, hash(await readFile(join(result.sourceRoot, source.path))));
        }
        const asset = receipt.closure.assets.find((asset) => asset.path === 'assets/text.txt');
        assert.equal(asset.sha256, hash(Buffer.from('点号')));
        assert.equal(asset.bytes, Buffer.byteLength('点号'));
        for (const file of receipt.files) {
            const bytes = await readFile(join(result.generationRoot, file.path));
            assert.equal(file.sha256, hash(bytes));
            assert.equal(file.bytes, bytes.length);
        }
    });
});

test('successful verifier sees frozen staging bytes, and live input edits cannot change their subject', async () => {
    await fixture(async (options) => {
        const original = await readFile(options.source, 'utf8');
        let inspected;
        const result = await packageJamlArtifact({
            ...options,
            verify: async (candidate) => {
                inspected = candidate;
                assert.notEqual(candidate.output, options.output);
                assert.equal(Object.isFrozen(candidate.manifest.closure.sources), true);
                assert.equal(candidate.manifest.verification.status, 'not-run');
                await writeFile(options.source, 'export default {cap:"edited after freeze"};');
                await writeFile(options.runtime, '// edited after freeze');
                return passed();
            }
        });
        assert.equal(await readFile(result.source, 'utf8'), original);
        assert.equal(await readFile(result.runtime, 'utf8'), 'window.jam = {};');
        assert.equal(result.verification.status, 'passed');
        const receipt = JSON.parse(await readFile(result.receipt, 'utf8'));
        assert.deepEqual(receipt.verification.subject, receipt.artifact);
        assert.equal(receipt.artifact.sha256, inspected.manifest.artifact.sha256);
    });
});

test('rejected verification preserves the entire previous package and does not publish candidate files', async () => {
    await fixture(async (options) => {
        const first = await packageJamlArtifact({ ...options, verify: passed });
        const paths = [first.output, first.source, first.runtime, first.assets, first.receipt, join(first.sourceRoot, 'diagram.mjs')];
        const original = await Promise.all(paths.map((path) => readFile(path)));
        await writeFile(options.source, 'export default {type:"label",cap:"rejected"};');
        for (const verify of [
            () => ({ status: 'failed', checks: [] }),
            () => ({ status: 'passed', checks: [] }),
            () => {
                throw new Error('Injected verifier failure');
            }
        ]) {
            await assert.rejects(packageJamlArtifact({ ...options, verify }), /verification|Injected/);
            for (let i = 0; i < paths.length; i++) {
                assert.deepEqual(await readFile(paths[i]), original[i]);
            }
        }
        const { readdir } = await import('node:fs/promises');
        assert.equal(
            (await readdir(options.directory)).some((name) => name.includes('.candidate-') || name.endsWith('.lock')),
            false
        );
    });
});

test('all staged mutations fail closed, including same-byte symlinks and unhashed extra files', async () => {
    await fixture(async (options) => {
        const { symlink, unlink } = await import('node:fs/promises');
        const first = await packageJamlArtifact(options);
        const original = await readFile(first.output);
        for (const mutate of [
            (candidate) => writeFile(candidate.output, 'tampered'),
            (candidate) => writeFile(join(candidate.sourceRoot, 'extra.mjs'), 'unhashed'),
            async (candidate) => {
                await unlink(candidate.source);
                await symlink(options.source, candidate.source);
            },
            (candidate) => writeFile(candidate.receipt, '{}')
        ]) {
            await assert.rejects(
                packageJamlArtifact({
                    ...options,
                    verify: async (candidate) => {
                        await mutate(candidate);
                        return passed();
                    }
                }),
                /Frozen candidate/
            );
            assert.deepEqual(await readFile(first.output), original);
        }
    });
});

test('new generation replaces every public sidecar without retaining removed source dependencies', async () => {
    await fixture(async (options) => {
        await writeFile(join(options.directory, 'old.mjs'), 'export default "old dependency";');
        await writeFile(options.source, 'import cap from "./old.mjs"; export default {type:"label",cap};');
        const first = await packageJamlArtifact(options);
        const oldHTML = await readFile(first.output);
        await writeFile(options.source, 'export default {type:"label",cap:"new generation"};');
        const next = await packageJamlArtifact({ ...options, verify: passed });
        assert.notEqual(first.generationRoot, next.generationRoot);
        assert.deepEqual(await readFile(join(first.generationRoot, 'diagram.html')), oldHTML);
        assert.notDeepEqual(await readFile(next.output), oldHTML);
        await assert.rejects(readFile(join(next.sourceRoot, 'old.mjs')), { code: 'ENOENT' });
        const { readlink } = await import('node:fs/promises');
        const aliases = [next.output, next.source, next.assets, next.runtime, next.receipt, next.sourceRoot];
        assert.equal(new Set(await Promise.all(aliases.map(async (path) => (await readlink(path)).split('/')[0]))).size, 1);
    });
});

test('bad imports/assets/output collisions cannot replace an existing verified package', async () => {
    await fixture(async (options) => {
        const first = await packageJamlArtifact({ ...options, verify: passed });
        const original = await readFile(first.output);
        for (const source of ['import value from "https://example.com/value.mjs"; export default value;', 'import value from "./missing.mjs"; export default value;', 'const name = window.moduleName; export default import(name);']) {
            await writeFile(options.source, source);
            await assert.rejects(packageJamlArtifact(options));
            assert.deepEqual(await readFile(first.output), original);
        }
        await writeFile(options.source, 'export default {cap:"candidate"};');
        for (const assets of [{ '../outside': 'data:,bad' }, { 'assets/bad': 'https://example.com/x' }, { 'assets/bad': 'data:;base64,not!base64' }, { 'assets/bad': 'data:,%xz' }]) {
            await assert.rejects(packageJamlArtifact({ ...options, assets }));
            assert.deepEqual(await readFile(first.output), original);
        }
        await assert.rejects(packageJamlArtifact({ ...options, output: options.source }), /\.html/);
        await assert.rejects(packageJamlArtifact({ ...options, runtime: options.output }), /overwrite a frozen input|UTF-8/);
    });
});

test('publication lock rejects overlapping writers instead of allowing a stale verifier to win', async () => {
    await fixture(async (options) => {
        let release;
        let entered;
        const started = new Promise((resolve) => {
            entered = resolve;
        });
        const pause = new Promise((resolve) => {
            release = resolve;
        });
        const first = packageJamlArtifact({
            ...options,
            verify: async () => {
                entered();
                await pause;
                return passed();
            }
        });
        await started;
        await assert.rejects(packageJamlArtifact(options), /Publication is locked/);
        release();
        await first;
        await packageJamlArtifact(options);
    });
});

test('legacy regular files migrate without changing retained old generation bytes', async () => {
    await fixture(async (options) => {
        const { mkdir, readdir } = await import('node:fs/promises');
        await writeFile(options.output, '<html>previous legacy artifact</html>');
        await writeFile(`${options.output}.source.mjs`, 'old source');
        await writeFile(`${options.output}.receipt.json`, '{"previous":true}');
        await mkdir(`${options.output}.sources`);
        await writeFile(join(`${options.output}.sources`, 'old.mjs'), 'old closure');
        const result = await packageJamlArtifact({ ...options, verify: passed });
        const store = join(options.directory, '.diagram.html.generations');
        const previous = (await readdir(store)).find((name) => name.startsWith('previous-'));
        assert.equal(await readFile(join(store, previous, 'diagram.html'), 'utf8'), '<html>previous legacy artifact</html>');
        assert.equal(await readFile(join(store, previous, 'diagram.html.receipt.json'), 'utf8'), '{"previous":true}');
        assert.equal(await readFile(join(store, previous, 'diagram.html.sources', 'old.mjs'), 'utf8'), 'old closure');
        assert.equal(JSON.parse(await readFile(result.receipt, 'utf8')).verification.status, 'passed');
    });
});

test('injected publication failure rolls back migrated HTML, receipt and directory aliases', async () => {
    const { publishGeneration } = await import('../../jam-archify/scripts/atomic-publication.mjs');
    await fixture(async (options) => {
        const { mkdir, lstat } = await import('node:fs/promises');
        await writeFile(options.output, 'previous HTML');
        await writeFile(`${options.output}.receipt.json`, 'previous receipt');
        await mkdir(`${options.output}.sources`);
        await writeFile(join(`${options.output}.sources`, 'old.mjs'), 'previous closure');
        await assert.rejects(publishGeneration({ output: options.output, candidate: join(options.directory, 'missing-candidate'), names: ['diagram.html', 'diagram.html.receipt.json', 'diagram.html.sources'] }), { code: 'ENOENT' });
        assert.equal(await readFile(options.output, 'utf8'), 'previous HTML');
        assert.equal(await readFile(`${options.output}.receipt.json`, 'utf8'), 'previous receipt');
        assert.equal(await readFile(join(`${options.output}.sources`, 'old.mjs'), 'utf8'), 'previous closure');
        assert.equal((await lstat(options.output)).isFile(), true);
        assert.equal((await lstat(`${options.output}.sources`)).isDirectory(), true);
    });
});

test('failed generation commit leaves an already managed artifact and receipt on the old pointer', async () => {
    const { publishGeneration } = await import('../../jam-archify/scripts/atomic-publication.mjs');
    await fixture(async (options) => {
        const first = await packageJamlArtifact({ ...options, verify: passed });
        const previousHTML = await readFile(first.output);
        const previousReceipt = await readFile(first.receipt);
        await assert.rejects(publishGeneration({ output: options.output, candidate: join(options.directory, 'missing-candidate'), names: ['diagram.html', 'diagram.html.receipt.json', 'diagram.html.sources'] }), { code: 'ENOENT' });
        assert.deepEqual(await readFile(first.output), previousHTML);
        assert.deepEqual(await readFile(first.receipt), previousReceipt);
    });
});

test('unrelated output symlinks are rejected without changing their target', async () => {
    await fixture(async (options) => {
        const { symlink } = await import('node:fs/promises');
        const target = join(options.directory, 'unrelated.html');
        await writeFile(target, 'unrelated HTML');
        await symlink(target, options.output);
        await assert.rejects(packageJamlArtifact(options), /unrelated symbolic link/);
        assert.equal(await readFile(target, 'utf8'), 'unrelated HTML');
        assert.equal(await readFile(options.output, 'utf8'), 'unrelated HTML');
    });
});

test('packaged fetch shim resolves bundled relative assets and passes through data/blob under non-hierarchical baseURI', async () => {
    const { runInNewContext } = await import('node:vm');
    await fixture(async (options) => {
        const logoData = 'data:image/svg+xml;base64,PHN2Zy8+';
        const iconData = 'data:image/svg+xml;base64,PHN2ZyBpZD0iaSIvPg==';
        const result = await packageJamlArtifact({
            ...options,
            assets: {
                'assets/logo.svg': logoData,
                'assets/my icon.svg': iconData
            }
        });
        const html = await readFile(result.output, 'utf8');
        const match = html.match(/<script>(\s*const artifactAssets =[\s\S]*?)<\/script>/);
        assert.ok(match, 'expected packaged bootstrap script');
        const bootstrapScript = match[1];

        for (const baseURI of ['blob:https://preview.example/550e8400-e293-41d4-a716-446655440000', 'blob:null/550e8400-e293-41d4-a716-446655440000', 'about:srcdoc', 'file:///tmp/artifacts/diagram.html', 'https://preview.example/docs/diagram.html']) {
            const calls = [];
            const win = {
                fetch: async (input, init) => {
                    calls.push({ input, init });
                    return { ok: true, input };
                },
                addEventListener() {}
            };
            const doc = { baseURI };
            runInNewContext(bootstrapScript, { window: win, document: doc, URL, Object, Error, Promise, decodeURIComponent });

            const init = { cache: 'no-store' };
            await win.fetch('assets/themes/themes.json', init);
            assert.equal(calls.at(-1).input, 'data:application/json;base64,W10=', `themes.json under ${baseURI}`);
            assert.equal(calls.at(-1).init, init);

            await win.fetch('./assets/logo.svg');
            assert.equal(calls.at(-1).input, logoData, `./assets/logo.svg under ${baseURI}`);

            await win.fetch('assets/my%20icon.svg');
            assert.equal(calls.at(-1).input, iconData, `encoded path under ${baseURI}`);

            await win.fetch({ url: 'assets/themes/themes.json' });
            assert.equal(calls.at(-1).input, 'data:application/json;base64,W10=', `Request-like input under ${baseURI}`);

            const rawData = 'data:text/plain;base64,aGk=';
            await win.fetch(rawData);
            assert.equal(calls.at(-1).input, rawData, `data: passthrough under ${baseURI}`);

            const rawBlob = new URL('blob:https://preview.example/11111111-1111-1111-1111-111111111111');
            await win.fetch(rawBlob);
            assert.equal(calls.at(-1).input, rawBlob, `blob: passthrough under ${baseURI}`);

            await assert.rejects(() => win.fetch('https://other.example/assets/themes/themes.json'), /Asset is not bundled/);
            await assert.rejects(() => win.fetch('assets/missing.json'), /Asset is not bundled/);
            await assert.rejects(() => win.fetch('http://[::1'), TypeError);

            if (baseURI.startsWith('file://')) {
                await assert.rejects(() => win.fetch('file:///etc/passwd'), /Asset is not bundled/);
                await assert.rejects(() => win.fetch('../outside.json'), /Asset is not bundled/);
            }
            if (baseURI === 'https://preview.example/docs/diagram.html') {
                await assert.rejects(() => win.fetch('/assets/themes/themes.json'), /Asset is not bundled/);
            }
        }
    });
});
