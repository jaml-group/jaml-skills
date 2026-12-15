import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { devNull } from 'node:os';
import { canonical, dataDigest, digest, fail, requireIndex, semanticFacts, staticData } from './archify-native-facts.mjs';

const attestations = new WeakMap();
const limits = Object.freeze({ references: 256, blobBytes: 8 * 1024 * 1024, totalBytes: 32 * 1024 * 1024, deadlineMs: 30000, commandMs: 5000 });
const fullRevision = /^[a-f0-9]{40}$/i;

// Identity normalization follows tt-a1i/archify repository-location.mjs (MIT),
// pinned by the skill's UPSTREAM-LICENSE.txt and upstream-parity.md.
export function parseRepositoryIdentity(value, { authored = false } = {}) {
    if (typeof value !== 'string' || value.length > 4096) {
        return null;
    }
    const _raw = authored ? value : value.trim();
    if (!_raw || /[\s\\\u0000-\u001f\u007f?#]/.test(_raw)) {
        return null;
    }
    const _scp = _raw.match(/^git@([^/:]+):(.+)$/);
    const _absolute = Boolean(_scp && _scp[2].startsWith('/'));
    const _expanded = _scp ? `ssh://git@${_scp[1]}/${_scp[2].replace(/^\//, '')}` : _raw;
    const _match = _expanded.match(/^(https?|ssh):\/\/([^/]+)\/(.+)$/i);
    if (!_match) {
        return null;
    }
    let _segments;
    let _url;
    try {
        _segments = _match[3].replace(/\/$/, '').split('/');
        if (!_scp) {
            _segments = _segments.map(decodeURIComponent);
        }
        _url = new URL(_expanded);
    } catch {
        return null;
    }
    if (_segments.some((part) => !part || part === '.' || part === '..' || /[/\\\s\u0000-\u001f\u007f?#]/.test(part))) {
        return null;
    }
    const _protocol = _url.protocol;
    if ((_protocol === 'ssh:' && (_url.username !== 'git' || _url.password)) || (authored && _protocol !== 'ssh:' && (_url.username || _url.password))) {
        return null;
    }
    const _host = _url.hostname.toLowerCase();
    const _provider = _host === 'github.com' ? 'github' : _host === 'gitee.com' ? 'gitee' : null;
    const _last = _segments.length - 1;
    if (_provider) {
        _segments[_last] = _segments[_last].replace(_provider === 'github' ? /\.git$/i : /\.git$/, '');
    }
    if (!_host || !_segments[_last] || ['.', '..'].includes(_segments[_last])) {
        return null;
    }
    const _path = _segments.join('/');
    const _port = _url.port || (_protocol === 'ssh:' ? '22' : _protocol === 'https:' ? '443' : '80');
    const _endpoint = _provider && ((_protocol === 'https:' && _port === '443') || (_protocol === 'ssh:' && _port === '22')) ? 'standard' : `${_protocol}${_port}`;
    const _pathKind = _provider ? 'repository' : _scp && !_absolute ? 'relative' : 'absolute';
    const _canonicalURL = _scp ? `git@${_host}:${_absolute ? '/' : ''}${_path}` : `${_protocol}//${_protocol === 'ssh:' ? 'git@' : ''}${_url.host}/${_segments.map(encodeURIComponent).join('/')}`;
    return Object.freeze({ identity: JSON.stringify([_host, _endpoint, _pathKind, _provider === 'github' ? _path.toLowerCase() : _path]), url: _canonicalURL, provider: _provider, protocol: _protocol, path: _path, endpoint: _endpoint });
}

export function normalizeRepository(repository) {
    if (!repository || typeof repository !== 'object' || Array.isArray(repository) || Object.keys(repository).some((key) => !['url', 'revision', 'provider', 'linkMode'].includes(key))) {
        fail('evidence/repository-invalid', 'Repository evidence requires url, revision and optional provider/linkMode metadata.');
    }
    repository = staticData(repository);
    const _location = parseRepositoryIdentity(repository.url, { authored: true });
    if (!_location) {
        fail('evidence/origin-invalid', 'Declare a credential-free HTTP(S) or Git SSH repository identity without query, fragment or dot segments.');
    }
    if (typeof repository.revision !== 'string' || !fullRevision.test(repository.revision)) {
        fail('evidence/revision-invalid', 'Repository evidence requires one full 40-character commit SHA.');
    }
    const _linkMode = repository.linkMode ?? 'web';
    if (!['web', 'local-only'].includes(_linkMode)) {
        fail('evidence/link-mode-invalid', 'Repository linkMode must be web or local-only.');
    }
    if (repository.provider !== undefined && (!['github', 'gitee'].includes(repository.provider) || repository.provider !== _location.provider)) {
        fail('evidence/provider-invalid', 'The provider must agree with its supported public host.');
    }
    if (_linkMode === 'web' && (!_location.provider || _location.protocol !== 'https:' || _location.endpoint !== 'standard' || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(_location.path))) {
        fail('evidence/links-unsupported', 'Web links require canonical GitHub or Gitee HTTPS identity; use local-only for other clone identities.');
    }
    return Object.freeze({ url: _location.url, revision: repository.revision.toLowerCase(), linkMode: _linkMode, ...(_location.provider ? { provider: _location.provider } : {}) });
}

function sourceRecord(source, nodeId) {
    if (!source || typeof source !== 'object' || Array.isArray(source) || Object.keys(source).some((key) => !['path', 'line', 'endLine', 'label'].includes(key))) {
        fail('evidence/source-invalid', 'A source reference supports path, line, endLine and label only.', { nodeId });
    }
    source = staticData(source);
    if (typeof source.path !== 'string' || source.path.length > 4096 || source.path.startsWith('/') || /[\\\u0000-\u001f\u007f]/.test(source.path) || source.path.split('/').some((part) => !part || ['.', '..', '.git'].includes(part))) {
        fail('evidence/path-invalid', 'Source paths must stay inside the repository and use bounded POSIX segments.', { nodeId });
    }
    for (const key of ['line', 'endLine']) {
        if (source[key] !== undefined && (!Number.isSafeInteger(source[key]) || source[key] < 1 || source[key] > 10000000)) {
            fail('evidence/line-invalid', 'Source line numbers must be integers from 1 to 10000000.', { nodeId });
        }
    }
    if (source.endLine !== undefined && (source.line === undefined || source.endLine < source.line)) {
        fail('evidence/line-range-invalid', 'endLine requires line and cannot precede it.', { nodeId });
    }
    if (source.label !== undefined && (typeof source.label !== 'string' || !source.label.trim() || source.label.length > 512 || /[\u0000-\u001f\u007f]/.test(source.label))) {
        fail('evidence/label-invalid', 'Source labels must be bounded, nonempty text.', { nodeId });
    }
    return staticData(source);
}

function evidenceBinding(index, repository) {
    return dataDigest({ facts: semanticFacts(index), repository: normalizeRepository(repository) });
}

export function matchesVerifiedRepositoryEvidence(receipt, index, repository) {
    const _binding = receipt && typeof receipt === 'object' ? attestations.get(receipt) : undefined;
    return Boolean(_binding && _binding === evidenceBinding(index, repository));
}

/** Read original local Git objects only; never fetch or execute authored JAML. */
export function verifyNativeRepositoryEvidence({ index, repository, repoRoot }) {
    requireIndex(index);
    const _repository = normalizeRepository(repository);
    semanticFacts(index);
    const _location = parseRepositoryIdentity(_repository.url, { authored: true });
    const _requests = [];
    for (const node of index.nodes) {
        if (node.evidence === undefined) {
            continue;
        }
        if (!Array.isArray(node.evidence) || node.evidence.length < 1 || node.evidence.length > 3) {
            fail('evidence/reference-count', 'Each evidenced native node requires one to three source records.', { nodeId: node.id });
        }
        const _seen = new Set();
        for (const source of node.evidence) {
            const _source = sourceRecord(source, node.id);
            const _key = canonical(_source);
            if (_seen.has(_key)) {
                fail('evidence/duplicate-source', 'Repeated identical source records do not create additional evidence.', { nodeId: node.id });
            }
            _seen.add(_key);
            _requests.push({ nodeId: node.id, source: _source });
        }
    }
    if (!_requests.length || _requests.length > limits.references) {
        fail('evidence/reference-budget', 'Repository evidence requires 1–256 total source records.');
    }
    let _root;
    try {
        if (typeof repoRoot !== 'string' || !repoRoot) {
            throw new Error();
        }
        _root = realpathSync(resolve(repoRoot));
    } catch {
        fail('evidence/root-invalid', 'A readable local Git top-level directory is required.');
    }
    const _env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
    Object.assign(_env, { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: devNull, GIT_TERMINAL_PROMPT: '0', GIT_NO_LAZY_FETCH: '1', GIT_OPTIONAL_LOCKS: '0' });
    const _deadline = performance.now() + limits.deadlineMs;
    const _git = (args, maxBuffer = 65536) => {
        const _remaining = Math.floor(_deadline - performance.now());
        if (_remaining <= 0) {
            fail('evidence/time-budget', 'Local Git evidence inspection exceeded its time budget.');
        }
        const _result = spawnSync('git', ['--no-replace-objects', '--literal-pathspecs', '-c', 'protocol.allow=never', '-C', _root, ...args], { env: _env, timeout: Math.min(limits.commandMs, _remaining), maxBuffer, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
        if (_result.error || _result.status !== 0) {
            fail('evidence/git-read-failed', 'A bounded local Git read failed; check the supplied checkout and available original objects.');
        }
        return _result.stdout;
    };
    let _top;
    try {
        _top = realpathSync(_git(['rev-parse', '--show-toplevel']).toString('utf8').trim());
    } catch (error) {
        if (error.code?.startsWith('evidence/')) {
            throw error;
        }
        fail('evidence/root-invalid', 'The supplied directory must be the Git top-level directory.');
    }
    if (_top !== _root) {
        fail('evidence/root-invalid', 'The supplied directory must be the Git top-level directory.');
    }
    const _origins = _git(['config', '--local', '--get-all', 'remote.origin.url']).toString('utf8').trim().split('\n');
    if (_origins.length !== 1 || parseRepositoryIdentity(_origins[0])?.identity !== _location.identity) {
        fail('evidence/origin-mismatch', 'The local origin does not match the declared repository identity.');
    }
    if (_git(['cat-file', '-t', _repository.revision]).toString('ascii').trim() !== 'commit') {
        fail('evidence/commit-required', 'The pinned object must be an original Git commit.');
    }
    const _cache = new Map();
    const _nodes = Object.create(null);
    let _totalBytes = 0;
    for (const { nodeId, source } of _requests) {
        const _entry = _git(['ls-tree', '-z', _repository.revision, '--', source.path]).toString('utf8');
        const _match = /^(100644|100755) blob ([a-f0-9]{40})\t([^\0]+)\0$/.exec(_entry);
        if (!_match || _match[3] !== source.path) {
            fail('evidence/file-missing', 'A source path must identify a regular file at the pinned commit.', { nodeId });
        }
        const _blob = _match[2];
        if (!_cache.has(_blob)) {
            const _size = Number(_git(['cat-file', '-s', _blob]).toString('ascii').trim());
            if (!Number.isSafeInteger(_size) || _size < 0 || _size > limits.blobBytes || _totalBytes + _size > limits.totalBytes) {
                fail('evidence/blob-budget', 'Source blobs exceed the 8 MiB per-file or 32 MiB total read budget.', { nodeId });
            }
            const _content = _git(['cat-file', 'blob', _blob], Math.max(65536, _size + 1024));
            if (_content.length !== _size) {
                fail('evidence/blob-changed', 'Git returned inconsistent original blob bytes.', { nodeId });
            }
            _totalBytes += _size;
            const _text = _content.toString('utf8');
            const _isText = !_content.includes(0) && Buffer.from(_text).equals(_content);
            const _lineCount = !_content.length ? 0 : _text.split(/\r\n|\n|\r/).length - (/(?:\r\n|\n|\r)$/.test(_text) ? 1 : 0);
            _cache.set(_blob, { blob: _blob, bytes: _size, sha256: digest(_content), isText: _isText, lineCount: _lineCount });
        }
        const _verified = _cache.get(_blob);
        if (source.line !== undefined && (!_verified.isText || (source.endLine ?? source.line) > _verified.lineCount)) {
            fail('evidence/line-out-of-range', 'The requested line range is unavailable in the original UTF-8 text blob.', { nodeId });
        }
        const _end = source.endLine && source.endLine !== source.line ? `-${_location.provider === 'github' ? 'L' : ''}${source.endLine}` : '';
        const _href = `${_location.url}/blob/${_repository.revision}/${source.path.split('/').map(encodeURIComponent).join('/')}${source.line ? `#L${source.line}${_end}` : ''}`;
        (_nodes[nodeId] ??= []).push({ ...source, blob: _verified.blob, bytes: _verified.bytes, sha256: _verified.sha256, ...(_verified.isText ? { lineCount: _verified.lineCount } : {}), ...(_repository.linkMode === 'web' ? { href: _href } : {}) });
    }
    const _receipt = staticData({ version: 1, kind: 'native-repository-evidence', status: 'passed', repository: { ..._repository, ...(_repository.linkMode === 'web' ? { href: `${_location.url}/tree/${_repository.revision}` } : {}) }, semanticSha256: dataDigest(semanticFacts(index)), referenceCount: _requests.length, nodes: _nodes, claims: { originalLocalGitObjects: true, publicAccess: 'not-verified', runtimeCausality: 'not-verified' } });
    attestations.set(_receipt, evidenceBinding(index, _repository));
    return _receipt;
}
