import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, resolve, basename } from 'node:path';
import { packageJamlArtifact } from './package-jaml-artifact.mjs';
import { runBrowserCheck } from './archify-browser-check.mjs';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', '::1', 'localhost']);

const LIVE_RELOAD_SNIPPET = `<script data-archify-watch-client>(function(){try{var es=new EventSource('/events');es.addEventListener('reload',function(){location.reload();});}catch(e){}})();</script>`;

function injectWatchClient(html) {
    const _idx = html.lastIndexOf('</body>');
    if (_idx === -1) {
        return `${html}${LIVE_RELOAD_SNIPPET}`;
    }
    return `${html.slice(0, _idx)}${LIVE_RELOAD_SNIPPET}${html.slice(_idx)}`;
}

/**
 * Watch a native JAML diagram source file and serve its packaged HTML on loopback.
 * Atomic publication preserves the last valid artifact on build failure, and
 * overlapping file edits coalesce without allowing stale builds to overwrite newer ones.
 */
export async function watchJamlArtifact({
    source,
    runtime,
    output,
    title = 'JAML diagram',
    root = process.cwd(),
    darkMode = false,
    locale = 'en',
    host = '127.0.0.1',
    port = 0,
    debounceMs = 150,
    browserCheck = false,
    watchPaths = [],
    onBuild,
    onError
}) {
    if (!LOOPBACK_HOSTS.has(host)) {
        throw new Error(`Watch server only binds to loopback hosts (got "${host}").`);
    }
    const _source = resolve(source);
    const _runtime = resolve(runtime);
    const _output = resolve(output);
    const _root = resolve(root);
    const _clients = new Set();
    const _watchers = [];

    let _closed = false;
    let _building = false;
    let _pending = false;
    let _debounceTimer = null;
    let _generation = 0;
    let _builds = 0;
    let _lastBuildAt = null;
    let _lastError = null;
    let _lastReceipt = null;

    const _broadcast = (event, payload) => {
        const _frame = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
        for (const res of _clients) {
            try {
                res.write(_frame);
            } catch {
                _clients.delete(res);
            }
        }
    };

    const _verify = browserCheck
        ? async ({ output }) => {
            const _report = await runBrowserCheck({ htmlPath: output });
            if (!_report.passed) {
                const _failures = (_report.runs || []).filter((r) => !r.passed).map((r) => ({ theme: r.theme, errors: r.consoleErrors, pageErrors: r.pageErrors }));
                throw new Error(`Browser verification failed: ${JSON.stringify(_failures)}`);
            }
            return { status: 'passed', scope: 'headless-chrome-cdp', checks: [{ id: 'chrome-diagrams', status: 'passed' }] };
        }
        : undefined;

    const rebuild = async () => {
        if (_closed) {
            return null;
        }
        if (_building) {
            _pending = true;
            return null;
        }
        _building = true;
        const _myGen = ++_generation;
        try {
            const _receipt = await packageJamlArtifact({
                source: _source,
                runtime: _runtime,
                output: _output,
                title,
                root: _root,
                darkMode,
                locale,
                verify: _verify
            });
            if (_closed || _myGen !== _generation) {
                return null;
            }
            _builds += 1;
            _lastBuildAt = new Date().toISOString();
            _lastError = null;
            _lastReceipt = _receipt;
            _broadcast('reload', { builds: _builds, at: _lastBuildAt, output: _output });
            if (typeof onBuild === 'function') {
                onBuild(_receipt);
            }
            return _receipt;
        } catch (error) {
            if (_closed || _myGen !== _generation) {
                return null;
            }
            _lastError = error?.message || String(error);
            _broadcast('build-error', { error: _lastError, at: new Date().toISOString() });
            if (typeof onError === 'function') {
                onError(error);
            }
            return null;
        } finally {
            _building = false;
            if (_pending && !_closed) {
                _pending = false;
                void rebuild();
            }
        }
    };

    const _initial = await rebuild();
    if (!_initial && _lastError) {
        throw new Error(`Initial build failed: ${_lastError}`);
    }

    const _server = createServer(async (req, res) => {
        const _pathname = (req.url || '/').split('?')[0];
        if (_pathname === '/events') {
            res.writeHead(200, {
                'Content-Type': 'text/event-stream; charset=utf-8',
                'Cache-Control': 'no-cache, no-transform',
                Connection: 'keep-alive'
            });
            res.write(`event: connected\ndata: ${JSON.stringify({ builds: _builds, at: _lastBuildAt })}\n\n`);
            _clients.add(res);
            req.on('close', () => _clients.delete(res));
            return;
        }
        if (_pathname === '/health') {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
            res.end(JSON.stringify({ ok: !_lastError, builds: _builds, lastBuildAt: _lastBuildAt, lastError: _lastError, output: _output }));
            return;
        }
        if (_pathname === '/' || _pathname === '/index.html' || _pathname === '/raw') {
            try {
                const _html = await readFile(_output, 'utf8');
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
                res.end(_pathname === '/raw' ? _html : injectWatchClient(_html));
            } catch (error) {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end(`Failed to read packaged artifact: ${error?.message || error}`);
            }
            return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
    });

    await new Promise((resolveListen, rejectListen) => {
        _server.once('error', rejectListen);
        _server.listen(port, host, () => {
            _server.off('error', rejectListen);
            resolveListen();
        });
    });

    const _addr = _server.address();
    const _actualPort = typeof _addr === 'object' && _addr ? _addr.port : port;
    const _url = `http://${host === '::1' ? '[::1]' : host}:${_actualPort}/`;

    const _dirsToWatch = new Set([dirname(_source), ...watchPaths.map((entry) => dirname(resolve(entry)))]);
    const _sourceName = basename(_source);
    const _schedule = (filename) => {
        if (_closed) {
            return;
        }
        if (filename && filename.includes('.tmp-')) {
            return;
        }
        if (_debounceTimer) {
            clearTimeout(_debounceTimer);
        }
        _debounceTimer = setTimeout(() => {
            _debounceTimer = null;
            void rebuild();
        }, debounceMs);
    };

    for (const dir of _dirsToWatch) {
        try {
            const _watcher = watch(dir, { persistent: false }, (_eventType, filename) => {
                if (!filename || filename === _sourceName || filename.endsWith('.mjs') || filename.endsWith('.js') || filename.endsWith('.md')) {
                    _schedule(filename);
                }
            });
            _watchers.push(_watcher);
        } catch {
            // Ignore unwatched optional directories.
        }
    }

    const close = async () => {
        if (_closed) {
            return;
        }
        _closed = true;
        if (_debounceTimer) {
            clearTimeout(_debounceTimer);
            _debounceTimer = null;
        }
        for (const watcher of _watchers) {
            try { watcher.close(); } catch { /* noop */ }
        }
        for (const client of _clients) {
            try { client.end(); } catch { /* noop */ }
        }
        _clients.clear();
        await new Promise((resolveClose) => _server.close(() => resolveClose()));
    };

    return {
        url: _url,
        host,
        port: _actualPort,
        output: _output,
        rebuild,
        close,
        state: () => ({
            builds: _builds,
            lastBuildAt: _lastBuildAt,
            lastError: _lastError,
            receipt: _lastReceipt
        })
    };
}
