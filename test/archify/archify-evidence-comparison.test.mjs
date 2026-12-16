import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir, devNull } from 'node:os';
import { buildSemanticIndex } from '../../jam-archify/assets/semantics.mjs';
import { parseRepositoryIdentity, normalizeRepository, verifyNativeRepositoryEvidence } from '../../jam-archify/scripts/archify-source-evidence.mjs';
import { compareNativeArchitectures, snapshotNativeArchitecture } from '../../jam-archify/scripts/archify-architecture-compare.mjs';

const repositoryURL = 'https://github.com/Example/Native';
const node = (id, evidence) => ({ type: 'container', id: `native-${id}`, archify: { id, label: id, kind: 'backend', ...(evidence ? { evidence } : {}) }, style: { position: 'absolute', left: '20px', top: '30px', width: '200px', height: '100px' }, components: [{ type: 'label', cap: id }] });
const diagram = (evidence = [{ path: 'src/main.js', line: 1, endLine: 3 }]) => ({ type: 'architecture', canvas: { type: 'container', id: 'canvas', components: [node('service', evidence), node('store')] }, connections: [{ id: 'write', from: '#native-service', to: '#native-store', label: 'write', startAnchor: 'right', endAnchor: 'left' }] });
const index = (view) => buildSemanticIndex(view.canvas, view.connections, [], { type: view.type });

function fixture(t, remote = 'git@github.com:example/native.git') {
    const directory = mkdtempSync(join(tmpdir(), 'native-evidence-test-'));
    t.after(() => rmSync(directory, { recursive: true, force: true }));
    mkdirSync(join(directory, 'src'));
    writeFileSync(join(directory, 'src/main.js'), 'first\r\nsecond\r\nthird\r\n');
    writeFileSync(join(directory, 'extra.js'), 'other\n');
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
    Object.assign(env, { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: devNull, GIT_TERMINAL_PROMPT: '0' });
    const git = (...args) => execFileSync('git', ['-C', directory, ...args], { env, encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    git('init', '--template=');
    git('config', 'user.name', 'Native Evidence Tests');
    git('config', 'user.email', 'native@example.invalid');
    git('config', 'commit.gpgSign', 'false');
    git('config', 'core.autocrlf', 'false');
    git('remote', 'add', 'origin', remote);
    git('add', '.');
    git('commit', '-m', 'first');
    return { directory, git, env, repository: { url: repositoryURL, revision: git('rev-parse', 'HEAD') } };
}

const code = (expected) => (error) => error.code === expected;

test('known forge normalization and internal clone identities retain upstream distinctions', () => {
    const identity = (value) => parseRepositoryIdentity(value, { authored: true })?.identity;
    const github = identity('https://GitHub.com/Example/Native.git/');
    assert.equal(github, identity('git@github.com:example/native'));
    assert.equal(github, identity('ssh://git@github.com:22/example/native.git'));
    const gitee = identity('https://gitee.com/Team/Native.git');
    assert.equal(gitee, identity('git@gitee.com:Team/Native.git'));
    assert.notEqual(gitee, identity('https://gitee.com/team/native'));
    assert.equal(identity('git@internal:/Team/Native'), identity('ssh://git@internal/Team/Native'));
    for (const [a, b] of [
        ['git@internal:Team/Native', 'ssh://git@internal/Team/Native'],
        ['https://internal/Team/Native', 'https://internal/team/native'],
        ['https://internal/Team/Native', 'https://internal:8443/Team/Native'],
        ['https://internal/Team/Native', 'http://internal/Team/Native'],
        ['git@internal:Team/repo%41', 'git@internal:Team/repoA'],
        ['https://internal/Team/Native.git', 'https://internal/Team/Native']
    ]) {
        assert.notEqual(identity(a), identity(b));
    }
    assert.equal(identity('ssh://git@internal/Team/repo%41'), identity('ssh://git@internal/Team/repoA'));
    for (const value of ['https://secret:TOKEN@github.com/a/b', 'https://github.com/a/b?TOKEN=x', 'https://github.com/a/%2e%2e/b', 'https://github.com/a%2Fb', 'file:///tmp/repo', 'git@internal:a/../b']) {
        assert.equal(parseRepositoryIdentity(value, { authored: true }), null);
    }
});

test('local evidence binds original blob bytes and pinned GitHub links without leaking checkout paths', (t) => {
    const data = fixture(t);
    const view = diagram();
    writeFileSync(join(data.directory, 'src/main.js'), 'dirty file, unrelated to pinned evidence');
    const result = verifyNativeRepositoryEvidence({ index: index(view), repository: data.repository, repoRoot: data.directory });
    assert.equal(result.status, 'passed');
    assert.equal(result.referenceCount, 1);
    assert.equal(result.nodes.service[0].lineCount, 3);
    assert.equal(result.nodes.service[0].bytes, 22);
    assert.match(result.nodes.service[0].sha256, /^[a-f0-9]{64}$/);
    assert.equal(result.nodes.service[0].blob, data.git('rev-parse', `${data.repository.revision}:src/main.js`));
    assert.equal(result.nodes.service[0].href, `${repositoryURL}/blob/${data.repository.revision}/src/main.js#L1-L3`);
    assert.equal(result.claims.publicAccess, 'not-verified');
    assert.ok(!JSON.stringify(result).includes(data.directory));
});

test('Gitee line fragments and local-only receipt hyperlinks follow their real providers', (t) => {
    const data = fixture(t, 'git@gitee.com:Team/Native.git');
    const repository = { ...data.repository, url: 'https://gitee.com/Team/Native', provider: 'gitee' };
    const result = verifyNativeRepositoryEvidence({ index: index(diagram()), repository, repoRoot: data.directory });
    assert.equal(result.nodes.service[0].href, `https://gitee.com/Team/Native/blob/${repository.revision}/src/main.js#L1-3`);
    data.git('remote', 'set-url', 'origin', 'http://reader:SYNTHETIC_TOKEN@internal:3000/Team/Native.git');
    const local = verifyNativeRepositoryEvidence({ index: index(diagram()), repository: { ...data.repository, url: 'http://internal:3000/Team/Native.git', linkMode: 'local-only' }, repoRoot: data.directory });
    assert.equal(local.repository.href, undefined);
    assert.equal(local.nodes.service[0].href, undefined);
    assert.ok(!JSON.stringify(local).includes('SYNTHETIC_TOKEN'));
});

test('origin mismatch, credentials, unsupported providers and roots fail without sensitive diagnostics', (t) => {
    const data = fixture(t);
    for (const repository of [
        { ...data.repository, url: 'https://reader:SYNTHETIC_TOKEN@github.com/a/b' },
        { ...data.repository, url: 'https://github.com/a/b?token=SYNTHETIC_TOKEN' },
        { ...data.repository, url: 'https://internal/a/b' },
        { ...data.repository, provider: 'gitee' },
        { ...data.repository, revision: 'main' }
    ]) {
        assert.throws(() => verifyNativeRepositoryEvidence({ index: index(diagram()), repository, repoRoot: data.directory }), (error) => !`${error.message}${JSON.stringify(error.subject)}`.includes('SYNTHETIC_TOKEN'));
    }
    data.git('remote', 'set-url', 'origin', 'https://reader:SYNTHETIC_TOKEN@github.com/other/repo');
    assert.throws(() => verifyNativeRepositoryEvidence({ index: index(diagram()), repository: data.repository, repoRoot: data.directory }), (error) => error.code === 'evidence/origin-mismatch' && !error.message.includes('SYNTHETIC_TOKEN') && !error.message.includes(data.directory));
    assert.throws(() => verifyNativeRepositoryEvidence({ index: index(diagram()), repository: data.repository, repoRoot: join(data.directory, 'src') }), code('evidence/root-invalid'));
});

test('strict references reject path traversal, malformed ranges, too many records and binary line claims', (t) => {
    const data = fixture(t);
    const verify = (references) => verifyNativeRepositoryEvidence({ index: index(diagram(references)), repository: data.repository, repoRoot: data.directory });
    for (const references of [
        [{ path: '../outside' }], [{ path: '/absolute' }], [{ path: '.git/config' }], [{ path: 'src\\main.js' }],
        [{ path: 'src/main.js', line: 0 }], [{ path: 'src/main.js', line: 1.5 }], [{ path: 'src/main.js', endLine: 2 }], [{ path: 'src/main.js', line: 3, endLine: 2 }],
        [{ path: 'src/main.js', line: 4 }], [{ path: 'src' }], [{ path: 'missing.js' }], [{ path: 'src/main.js', href: 'invented' }],
        [], Array.from({ length: 4 }, () => ({ path: 'src/main.js' }))
    ]) {
        assert.throws(() => verify(references));
    }
    writeFileSync(join(data.directory, 'binary'), Buffer.from([0, 10, 1, 10]));
    symlinkSync('src/main.js', join(data.directory, 'alias'));
    data.git('add', '.');
    data.git('commit', '-m', 'nonregular evidence');
    data.repository.revision = data.git('rev-parse', 'HEAD');
    assert.throws(() => verify([{ path: 'binary', line: 1 }]), code('evidence/line-out-of-range'));
    assert.throws(() => verify([{ path: 'alias' }]), code('evidence/file-missing'));
    assert.equal(verify([{ path: 'binary' }]).nodes.service[0].lineCount, undefined);
});

test('full SHA must identify a commit, not a tag or a blob; repository absence stays local', (t) => {
    const data = fixture(t);
    for (const revision of ['0'.repeat(40), data.git('rev-parse', `${data.repository.revision}:src/main.js`)]) {
        assert.throws(() => verifyNativeRepositoryEvidence({ index: index(diagram()), repository: { ...data.repository, revision }, repoRoot: data.directory }));
    }
    data.git('tag', '-a', 'annotated', '-m', 'tag');
    assert.throws(() => verifyNativeRepositoryEvidence({ index: index(diagram()), repository: { ...data.repository, revision: data.git('rev-parse', 'annotated') }, repoRoot: data.directory }), code('evidence/commit-required'));
    data.git('remote', 'remove', 'origin');
    assert.throws(() => verifyNativeRepositoryEvidence({ index: index(diagram()), repository: data.repository, repoRoot: data.directory }), code('evidence/git-read-failed'));
});

test('original commit and blob objects ignore default and custom replacement namespaces without removing refs', (t) => {
    const data = fixture(t);
    const original = data.repository.revision;
    const originalBlob = data.git('rev-parse', `${original}:src/main.js`);
    writeFileSync(join(data.directory, 'src/main.js'), 'replacement has one line\n');
    data.git('add', '.');
    data.git('commit', '-m', 'replacement');
    const replacement = data.git('rev-parse', 'HEAD');
    const replacementBlob = data.git('rev-parse', 'HEAD:src/main.js');
    for (const [prefix, before, after] of [['refs/replace/', original, replacement], ['refs/custom-replacements/', originalBlob, replacementBlob]]) {
        data.git('update-ref', `${prefix}${before}`, after);
        const previous = process.env.GIT_REPLACE_REF_BASE;
        process.env.GIT_REPLACE_REF_BASE = prefix;
        assert.equal(execFileSync('git', ['-C', data.directory, 'show', `${original}:src/main.js`], { env: { ...data.env, GIT_REPLACE_REF_BASE: prefix }, encoding: 'utf8' }).trim(), 'replacement has one line');
        try {
            const result = verifyNativeRepositoryEvidence({ index: index(diagram()), repository: data.repository, repoRoot: data.directory });
            assert.equal(result.nodes.service[0].lineCount, 3);
            assert.equal(result.nodes.service[0].blob, originalBlob);
        } finally {
            if (previous === undefined) {
                delete process.env.GIT_REPLACE_REF_BASE;
            } else {
                process.env.GIT_REPLACE_REF_BASE = previous;
            }
        }
        assert.equal(data.git('rev-parse', `${prefix}${before}`), after);
    }
});

test('source read budget rejects oversized blobs before loading them', (t) => {
    const data = fixture(t);
    writeFileSync(join(data.directory, 'large'), Buffer.alloc(8 * 1024 * 1024 + 1, 120));
    data.git('add', 'large');
    data.git('commit', '-m', 'large');
    data.repository.revision = data.git('rev-parse', 'HEAD');
    assert.throws(() => verifyNativeRepositoryEvidence({ index: index(diagram([{ path: 'large' }])), repository: data.repository, repoRoot: data.directory }), code('evidence/blob-budget'));
});

test('native comparison separates authored semantics, evidence, topology, layout and presentation', () => {
    const baseView = diagram();
    const afterView = structuredClone(baseView);
    afterView.canvas.components[0].archify.detail = 'New factual detail';
    afterView.canvas.components[1].style.left = '260px';
    afterView.connections[0].label = 'persist';
    afterView.connections[0].midpoints = [{ x: 100, y: 150 }];
    const base = snapshotNativeArchitecture(baseView);
    const head = snapshotNativeArchitecture(afterView);
    const result = compareNativeArchitectures(base, head);
    assert.equal(result.proofLevel, 'authored');
    assert.equal(result.completeness, 'limited');
    assert.equal(result.coverage.boundaryProof, 'unsupported');
    assert.equal(result.changes.nodes.find((change) => change.id === 'service').status, 'changed');
    assert.equal(result.changes.nodes.find((change) => change.id === 'store').status, 'moved');
    assert.deepEqual(result.changes.edges[0].classifications, ['geometry', 'semantic']);
    assert.equal(result.summary.layoutChanged, true);
    assert.equal(result.summary.presentationChanged, false);
    assert.equal(result.changes.edges[0].fields.find((field) => field.field === 'label').before, 'write');
});

test('evidence sets normalize order; style-only, route-only and evidence-only changes stay distinct', () => {
    const view = diagram([{ path: 'src/main.js', line: 1 }, { path: 'extra.js' }]);
    const before = snapshotNativeArchitecture(view);
    const reorder = structuredClone(view);
    reorder.canvas.components[0].archify.evidence.reverse();
    assert.equal(compareNativeArchitectures(before, snapshotNativeArchitecture(reorder)).changes.nodes.length, 0);
    const evidence = structuredClone(view);
    evidence.canvas.components[0].archify.evidence[0].line = 2;
    assert.equal(compareNativeArchitectures(before, snapshotNativeArchitecture(evidence)).changes.nodes[0].status, 'evidence-changed');
    const route = structuredClone(view);
    route.connections[0].startAnchor = 'top';
    assert.equal(compareNativeArchitectures(before, snapshotNativeArchitecture(route)).changes.edges[0].status, 'rerouted');
    const style = structuredClone(view);
    style.canvas.components[0].style.color = 'var(--jam-color-primary-default)';
    const styled = compareNativeArchitectures(before, snapshotNativeArchitecture(style));
    assert.equal(styled.changes.nodes.length, 0);
    assert.equal(styled.changes.edges.length, 0);
    assert.equal(styled.summary.presentationChanged, true);
});

test('strict native topology rejects missing/duplicate identities, endpoints and unrelated systems', () => {
    const view = diagram();
    const duplicate = structuredClone(view);
    duplicate.connections.push({ ...duplicate.connections[0] });
    assert.throws(() => snapshotNativeArchitecture(duplicate), /Duplicate connection/);
    const missing = structuredClone(view);
    delete missing.connections[0].id;
    assert.throws(() => snapshotNativeArchitecture(missing), /stable ID/);
    const endpoint = structuredClone(view);
    endpoint.connections[0].to = '#missing';
    assert.throws(() => snapshotNativeArchitecture(endpoint), /missing native target/);
    const unrelated = { type: 'architecture', canvas: { type: 'container', components: [node('other')] }, connections: [] };
    assert.throws(() => compareNativeArchitectures(snapshotNativeArchitecture(view), snapshotNativeArchitecture(unrelated)), code('delta/no-shared-node-id'));
    assert.throws(() => compareNativeArchitectures(JSON.parse(JSON.stringify(snapshotNativeArchitecture(view))), snapshotNativeArchitecture(view)), code('delta/native-snapshot-required'));
});

test('parallel edges, self-loops and added/removed components retain exact stable IDs', () => {
    const view = diagram();
    view.connections.push({ id: 'parallel', from: '#native-service', to: '#native-store', label: 'other' }, { id: 'self', from: '#native-store', to: '#native-store', label: 'retry' });
    const head = structuredClone(view);
    head.connections[1].to = '#native-service';
    head.connections.splice(2, 1);
    head.canvas.components.push(node('queue'));
    const result = compareNativeArchitectures(snapshotNativeArchitecture(view), snapshotNativeArchitecture(head));
    assert.equal(result.changes.nodes[0].id, 'queue');
    assert.equal(result.changes.nodes[0].status, 'added');
    assert.equal(result.changes.edges.find((edge) => edge.id === 'self').status, 'removed');
    assert.deepEqual(result.changes.edges.find((edge) => edge.id === 'parallel').classifications, ['presentation', 'topology']);
});

test('revision-pinned proof requires independently verified exact semantic snapshots in this process', (t) => {
    const data = fixture(t);
    const before = snapshotNativeArchitecture({ ...diagram(), repository: data.repository });
    const beforeEvidence = verifyNativeRepositoryEvidence({ index: before, repository: before.repository, repoRoot: data.directory });
    writeFileSync(join(data.directory, 'src/main.js'), 'first\nsecond\nchanged\n');
    data.git('add', '.');
    data.git('commit', '-m', 'second');
    const after = snapshotNativeArchitecture({ ...diagram(), repository: { ...data.repository, revision: data.git('rev-parse', 'HEAD') } });
    const afterEvidence = verifyNativeRepositoryEvidence({ index: after, repository: after.repository, repoRoot: data.directory });
    const proved = compareNativeArchitectures(before, after, { beforeEvidence, afterEvidence });
    assert.equal(proved.proofLevel, 'revision-pinned');
    assert.equal(proved.summary.provenanceChanged, true);
    assert.equal(proved.changes.nodes.length, 0);
    assert.equal(compareNativeArchitectures(before, after, { beforeEvidence: structuredClone(beforeEvidence), afterEvidence }).proofLevel, 'authored');
    assert.equal(compareNativeArchitectures(before, after, { beforeEvidence, afterEvidence: beforeEvidence }).proofLevel, 'authored');
    const edited = diagram();
    edited.canvas.components[0].archify.detail = 'Unverified altered facts';
    const editedSnapshot = snapshotNativeArchitecture({ ...edited, repository: after.repository });
    assert.equal(compareNativeArchitectures(before, editedSnapshot, { beforeEvidence, afterEvidence }).proofLevel, 'authored');
});

test('comparison rejects repository identity mismatch and reports unsupported framework style objects', () => {
    const repository = { url: repositoryURL, revision: 'a'.repeat(40) };
    const before = snapshotNativeArchitecture({ ...diagram(), repository });
    const after = snapshotNativeArchitecture({ ...diagram(), repository: { ...repository, url: 'https://github.com/other/repo' } });
    assert.throws(() => compareNativeArchitectures(before, after), code('delta/repository-mismatch'));
    const style = diagram();
    style.canvas.styles = [{ runtimePlugin: true }];
    const limited = compareNativeArchitectures(before, snapshotNativeArchitecture({ ...style, repository }));
    assert.ok(limited.unsupported.includes('native-style-objects:canvas'));
    assert.equal(limited.completeness, 'limited');
});

test('static-data and component traversal bounds reject cyclic, non-finite, excessive or computed facts', () => {
    const view = diagram();
    view.canvas.components.push(view.canvas);
    assert.throws(() => snapshotNativeArchitecture(view), code('native/static-tree-required'));
    const invalid = diagram();
    invalid.canvas.components[0].style.width = Infinity;
    assert.throws(() => snapshotNativeArchitecture(invalid), code('native/static-data-required'));
    const computed = diagram();
    computed.canvas.components[0].components = () => [];
    assert.throws(() => snapshotNativeArchitecture(computed), code('native/static-tree-required'));
    const large = diagram();
    large.canvas.components = Array.from({ length: 10001 }, () => ({ type: 'label' }));
    assert.throws(() => snapshotNativeArchitecture(large), code('native/input-budget'));
    assert.throws(() => normalizeRepository({ url: 'https://github.com/x/y', revision: 'a'.repeat(40), unexpected: true }), code('evidence/repository-invalid'));
});


test('literal pathspecs handle unusual real filenames without pattern expansion', (t) => {
    const data = fixture(t);
    for (const name of [':(glob)*.js', '--help', 'literal [1] #?.js']) {
        writeFileSync(join(data.directory, name), 'one line\n');
    }
    data.git('add', '.');
    data.git('commit', '-m', 'literal filenames');
    data.repository.revision = data.git('rev-parse', 'HEAD');
    const result = verifyNativeRepositoryEvidence({ index: index(diagram([{ path: ':(glob)*.js' }, { path: '--help' }, { path: 'literal [1] #?.js', line: 1 }])), repository: data.repository, repoRoot: data.directory });
    assert.equal(result.referenceCount, 3);
    assert.ok(result.nodes.service[2].href.includes('literal%20%5B1%5D%20%23%3F.js#L1'));
    assert.throws(() => verifyNativeRepositoryEvidence({ index: index(diagram([{ path: 'src/main.js' }, { path: 'src/main.js' }])), repository: data.repository, repoRoot: data.directory }), code('evidence/duplicate-source'));
});

test('caller Git environment cannot redirect evidence to another checkout or config', (t) => {
    const data = fixture(t);
    const previous = { GIT_DIR: process.env.GIT_DIR, GIT_WORK_TREE: process.env.GIT_WORK_TREE, GIT_CONFIG_COUNT: process.env.GIT_CONFIG_COUNT };
    Object.assign(process.env, { GIT_DIR: '/does-not-exist/secret-repo', GIT_WORK_TREE: '/does-not-exist/secret-repo', GIT_CONFIG_COUNT: 'invalid' });
    try {
        assert.equal(verifyNativeRepositoryEvidence({ index: index(diagram()), repository: data.repository, repoRoot: data.directory }).status, 'passed');
    } finally {
        for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = value;
            }
        }
    }
});
