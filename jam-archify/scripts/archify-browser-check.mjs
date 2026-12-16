import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';
import { findChromeExecutable } from './resolve-runtime.mjs';

export { findChromeExecutable };

const mimeTypes = Object.freeze({
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.json': 'application/json; charset=utf-8'
});

async function startStaticServer(rootDir) {
    const _root = resolve(rootDir);
    const _server = createServer(async (req, res) => {
        try {
            const _url = new URL(req.url || '/', 'http://127.0.0.1');
            const _rel = decodeURIComponent(_url.pathname).replace(/^\/+/, '');
            const _target = resolve(_root, _rel);
            if (!_target.startsWith(_root + '/') && _target !== _root) {
                res.writeHead(403);
                res.end('Forbidden');
                return;
            }
            const _bytes = await readFile(_target);
            res.writeHead(200, { 'Content-Type': mimeTypes[extname(_target).toLowerCase()] || 'application/octet-stream' });
            res.end(_bytes);
        } catch {
            res.writeHead(404);
            res.end('Not found');
        }
    });
    await new Promise((resolveListen, rejectListen) => {
        _server.once('error', rejectListen);
        _server.listen(0, '127.0.0.1', resolveListen);
    });
    const _address = _server.address();
    return {
        port: _address.port,
        baseUrl: `http://127.0.0.1:${_address.port}`,
        close: () => new Promise((resolveClose) => _server.close(() => resolveClose()))
    };
}

class CDPClient {
    constructor(wsUrl) {
        this.wsUrl = wsUrl;
        this.seq = 0;
        this.pending = new Map();
        this.listeners = new Map();
    }

    async connect() {
        this.ws = new WebSocket(this.wsUrl);
        await new Promise((resolveOpen, rejectOpen) => {
            this.ws.addEventListener('open', resolveOpen, { once: true });
            this.ws.addEventListener('error', (event) => rejectOpen(new Error(`CDP WebSocket error: ${event.message || 'failed'}`)), { once: true });
        });
        this.ws.addEventListener('message', (event) => {
            const _msg = JSON.parse(String(event.data));
            if (_msg.id !== undefined) {
                const _entry = this.pending.get(_msg.id);
                if (_entry) {
                    this.pending.delete(_msg.id);
                    if (_msg.error) {
                        _entry.reject(new Error(`CDP ${_entry.method}: ${_msg.error.message}`));
                    } else {
                        _entry.resolve(_msg.result);
                    }
                }
            } else if (_msg.method) {
                const _handlers = this.listeners.get(_msg.method);
                if (_handlers) {
                    for (const handler of _handlers) {
                        handler(_msg.params, _msg.sessionId);
                    }
                }
            }
        });
        this.ws.addEventListener('close', () => {
            for (const entry of this.pending.values()) {
                entry.reject(new Error('CDP WebSocket closed unexpectedly.'));
            }
            this.pending.clear();
        });
    }

    on(method, handler) {
        if (!this.listeners.has(method)) {
            this.listeners.set(method, new Set());
        }
        this.listeners.get(method).add(handler);
        return () => this.listeners.get(method)?.delete(handler);
    }

    send(method, params = {}, sessionId) {
        const _id = ++this.seq;
        const _payload = sessionId ? { id: _id, method, params, sessionId } : { id: _id, method, params };
        return new Promise((resolveSend, rejectSend) => {
            this.pending.set(_id, { method, resolve: resolveSend, reject: rejectSend });
            this.ws.send(JSON.stringify(_payload));
        });
    }

    close() {
        try {
            this.ws?.close();
        } catch {}
    }
}

async function launchChrome(chromePath, userDataDir, timeoutMs) {
    const _proc = spawn(chromePath, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--disable-background-networking', '--disable-default-apps', '--disable-sync', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`, 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
    const _wsUrl = await new Promise((resolveUrl, rejectUrl) => {
        let _stderr = '';
        const _timer = setTimeout(() => rejectUrl(new Error(`Chrome startup timed out.\n${_stderr}`)), timeoutMs);
        _proc.once('exit', (code) => {
            clearTimeout(_timer);
            rejectUrl(new Error(`Chrome exited early (${code}).\n${_stderr}`));
        });
        _proc.stderr.on('data', (chunk) => {
            _stderr += chunk.toString('utf8');
            const _match = _stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
            if (_match) {
                clearTimeout(_timer);
                resolveUrl(_match[1]);
            }
        });
    });
    return { proc: _proc, wsUrl: _wsUrl };
}

/**
 * Run headless Chrome checks against a packaged standalone HTML artifact.
 * Returns console/page/network diagnostics, evaluation results, and screenshot paths.
 */
export async function runBrowserCheck({ htmlPath, viewports = [[1440, 900]], themes = ['light'], evaluate, screenshotDir, timeoutMs = 30000 }) {
    const _chrome = findChromeExecutable();
    if (!_chrome) {
        throw new Error('No Chrome/Chromium executable found for browser verification.');
    }
    const _resolvedHtml = resolve(htmlPath);
    const _rootDir = dirname(_resolvedHtml);
    const _fileName = basename(_resolvedHtml);
    const _server = await startStaticServer(_rootDir);
    const _profileDir = await mkdtemp(join(tmpdir(), 'jam-archify-chrome-'));
    let _proc;
    let _cdp;
    try {
        const _launched = await launchChrome(_chrome, _profileDir, timeoutMs);
        _proc = _launched.proc;
        _cdp = new CDPClient(_launched.wsUrl);
        await _cdp.connect();

        if (screenshotDir) {
            await mkdir(resolve(screenshotDir), { recursive: true });
        }

        const _runs = [];
        for (const [width, height] of viewports) {
            for (const theme of themes) {
                const { targetId } = await _cdp.send('Target.createTarget', { url: 'about:blank' });
                const { sessionId } = await _cdp.send('Target.attachToTarget', { targetId, flatten: true });
                const _consoleErrors = [];
                const _pageErrors = [];
                const _failedRequests = [];

                const _offConsole = _cdp.on('Runtime.consoleAPICalled', (params, sid) => {
                    if (sid === sessionId && params.type === 'error') {
                        _consoleErrors.push(params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
                    }
                });
                const _offException = _cdp.on('Runtime.exceptionThrown', (params, sid) => {
                    if (sid === sessionId) {
                        _pageErrors.push(params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || 'Uncaught exception');
                    }
                });
                const _offNet = _cdp.on('Network.loadingFailed', (params, sid) => {
                    if (sid === sessionId && !params.canceled) {
                        _failedRequests.push({ requestId: params.requestId, errorText: params.errorText, type: params.type });
                    }
                });

                try {
                    await _cdp.send('Page.enable', {}, sessionId);
                    await _cdp.send('Runtime.enable', {}, sessionId);
                    await _cdp.send('Network.enable', {}, sessionId);
                    await _cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
                    await _cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] }, sessionId);

                    const _loaded = new Promise((resolveLoad, rejectLoad) => {
                        const _timer = setTimeout(() => rejectLoad(new Error(`Page load timed out (${width}x${height} ${theme}).`)), timeoutMs);
                        const _off = _cdp.on('Page.loadEventFired', (_, sid) => {
                            if (sid === sessionId) {
                                clearTimeout(_timer);
                                _off();
                                resolveLoad();
                            }
                        });
                    });

                    await _cdp.send('Page.navigate', { url: `${_server.baseUrl}/${encodeURIComponent(_fileName)}` }, sessionId);
                    await _loaded;

                    await _cdp.send(
                        'Runtime.evaluate',
                        {
                            expression: `(async () => {
                                const _deadline = Date.now() + 8000;
                                while (document.documentElement.dataset.artifactReady !== 'true' && Date.now() < _deadline) {
                                    await new Promise((r) => setTimeout(r, 25));
                                }
                                window.__archifyThemeLocked = true;
                                if (typeof jam !== 'undefined' && typeof jam.setDarkMode === 'function') {
                                    if (jam.themeReady) { await jam.themeReady; }
                                    jam.setDarkMode(${theme === 'dark'});
                                }
                                await document.fonts.ready;
                                const _viewer = document.querySelector('[data-archify-viewer]');
                                if (_viewer?.archifyViewer?.ready) {
                                    await _viewer.archifyViewer.ready;
                                }
                                _viewer?.archifyViewer?.renderToolbar?.();
                                await new Promise(requestAnimationFrame);
                                await new Promise(requestAnimationFrame);
                                return true;
                            })()`,
                            awaitPromise: true,
                            returnByValue: true
                        },
                        sessionId
                    );

                    let _result = null;
                    if (evaluate) {
                        const _eval = await _cdp.send('Runtime.evaluate', { expression: evaluate, awaitPromise: true, returnByValue: true }, sessionId);
                        if (_eval.exceptionDetails) {
                            throw new Error(_eval.exceptionDetails.exception?.description || _eval.exceptionDetails.text || 'Evaluation threw');
                        }
                        _result = _eval.result?.value ?? null;
                    }

                    let _screenshot = null;
                    const _viewScreenshots = [];
                    if (screenshotDir) {
                        const _dir = resolve(screenshotDir);
                        const _stem = basename(_fileName, '.html');
                        const _syncTheme = `(async () => {
                            if (typeof jam !== 'undefined' && typeof jam.setDarkMode === 'function') {
                                jam.setDarkMode(${theme === 'dark'});
                            }
                            const _viewer = document.querySelector('[data-archify-viewer]');
                            _viewer?.archifyViewer?.renderToolbar?.();
                            await new Promise(requestAnimationFrame);
                            await new Promise(requestAnimationFrame);
                            return _viewer?.archifyViewer?.options?.diagrams?.map((d) => d.id) || [];
                        })()`;
                        const _viewsEval = await _cdp.send('Runtime.evaluate', { expression: _syncTheme, awaitPromise: true, returnByValue: true }, sessionId);
                        const _viewIds = Array.isArray(_viewsEval.result?.value) ? _viewsEval.result.value : [];
                        const _shot = await _cdp.send('Page.captureScreenshot', { format: 'png' }, sessionId);
                        _screenshot = join(_dir, `${_stem}-${width}x${height}-${theme}.png`);
                        await writeFile(_screenshot, Buffer.from(_shot.data, 'base64'));
                        if (_viewIds.length > 1) {
                            for (const viewId of _viewIds) {
                                await _cdp.send(
                                    'Runtime.evaluate',
                                    {
                                        expression: `(async () => {
                                            const _viewer = document.querySelector('[data-archify-viewer]')?.archifyViewer;
                                            if (_viewer) {
                                                await _viewer.showDiagram(${JSON.stringify(viewId)});
                                                await _viewer.fit();
                                                _viewer.renderToolbar();
                                            }
                                            await new Promise(requestAnimationFrame);
                                            await new Promise(requestAnimationFrame);
                                            return true;
                                        })()`,
                                        awaitPromise: true,
                                        returnByValue: true
                                    },
                                    sessionId
                                );
                                const _vShot = await _cdp.send('Page.captureScreenshot', { format: 'png' }, sessionId);
                                const _safeViewId =
                                    String(viewId)
                                        .replace(/[^A-Za-z0-9._-]+/g, '_')
                                        .replace(/^\.+/, '') || 'view';
                                const _vPath = resolve(_dir, `${_stem}-${_safeViewId}-${width}x${height}-${theme}.png`);
                                if (!_vPath.startsWith(`${_dir}${sep}`) && _vPath !== _dir) {
                                    throw new Error(`Unsafe view screenshot path for viewId: ${viewId}`);
                                }
                                await writeFile(_vPath, Buffer.from(_vShot.data, 'base64'));
                                _viewScreenshots.push({ view: viewId, path: _vPath });
                            }
                        }
                    }

                    _runs.push({
                        viewport: [width, height],
                        theme,
                        consoleErrors: _consoleErrors,
                        pageErrors: _pageErrors,
                        failedRequests: _failedRequests,
                        result: _result,
                        ...(screenshotDir ? { screenshot: _screenshot, ...(_viewScreenshots.length ? { viewScreenshots: _viewScreenshots } : {}) } : {})
                    });
                } finally {
                    _offConsole();
                    _offException();
                    _offNet();
                    await _cdp.send('Target.closeTarget', { targetId }).catch(() => {});
                }
            }
        }

        const _clean = _runs.every((run) => !run.consoleErrors.length && !run.pageErrors.length && !run.failedRequests.length);
        return { passed: _clean, chrome: _chrome, htmlPath: _resolvedHtml, runs: _runs };
    } finally {
        _cdp?.close();
        if (_proc && !_proc.killed) {
            _proc.kill('SIGKILL');
        }
        await _server.close();
        await rm(_profileDir, { recursive: true, force: true }).catch(() => {});
    }
}
