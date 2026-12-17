import test from 'node:test';
import assert from 'node:assert/strict';
import { ViewerController } from '../../jam-archify/assets/viewer-controller.mjs';
import { buildSemanticIndex } from '../../jam-archify/assets/semantics.mjs';

function session(connections = [{ id: 'ab', from: '#a', to: '#b' }]) {
    const _canvas = {};
    const _root = { querySelector: () => _canvas, querySelectorAll: () => [] };
    const _nodes = ['a', 'b', 'c'].map((id) => ({ type: 'container', id, archify: { id, label: id.toUpperCase(), kind: 'backend' } }));
    const _index = buildSemanticIndex({ type: 'container', components: _nodes }, connections, [
        { id: 'first', label: 'First', stops: ['a', 'b'] },
        { id: 'second', label: 'Second', stops: ['c'] }
    ]);
    const _controller = new ViewerController(_root, { diagrams: [{ id: 'test', index: _index, connections }], locale: 'en' });
    _controller.reduced = { matches: false };
    _controller.follow = false;
    _controller.events = [];
    for (const name of ['renderToolbar', 'renderDirector', 'renderPanel', 'renderRoute', 'renderLegends', 'paintSelection', 'writeLink', 'close']) {
        _controller[name] = () => {};
    }
    _controller.status = (message) => _controller.events.push(message);
    const _played = [];
    globalThis.CSS = { escape: (id) => id };
    globalThis.document = { hidden: false };
    globalThis.pear = { cancel() {}, locate() {} };
    globalThis.cancelAnimationFrame = () => {};
    globalThis.lychee = {
        get: (_, id) => ({
            play(options) {
                let _resolve;
                const _handle = {
                    id,
                    options,
                    state: 'running',
                    finished: new Promise((resolve) => {
                        _resolve = resolve;
                    }),
                    cancel() {
                        this.state = 'cancelled';
                        _resolve('cancelled');
                    },
                    pause() {
                        this.state = 'paused';
                    },
                    resume() {
                        this.state = 'running';
                    },
                    finish() {
                        this.state = 'finished';
                        _resolve('finished');
                    }
                };
                _played.push(_handle);
                return _handle;
            }
        })
    };
    return { controller: _controller, played: _played };
}

test('changing chapters cancels the old run and ignores its settled completion', async () => {
    const { controller, played } = session();
    const _run = controller.playStory();
    assert.equal(played.length, 1);
    controller.chooseChapter(1);
    await _run;
    assert.equal(played[0].state, 'cancelled');
    assert.equal(controller.chapter, 1);
    assert.equal(controller.beat, 0);
    assert.equal(controller.playState, 'idle');
    assert.deepEqual(controller.selection.nodeIds, ['c']);
});

test('pause and resume retain the same native playback handle', async () => {
    const { controller, played } = session();
    const _run = controller.playStory();
    controller.pause();
    assert.equal(played[0].state, 'paused');
    await controller.playStory();
    assert.equal(played.length, 1);
    assert.equal(played[0].state, 'running');
    played[0].finish();
    await _run;
    assert.equal(controller.playState, 'finished');
    assert.equal(controller.beat, 1);
});

test('reverse and multiple authored relationships retain their identities and directions', async () => {
    const { controller, played } = session([
        { id: 'back', from: '#b', to: '#a' },
        { id: 'forward', from: '#a', to: '#b' }
    ]);
    const _run = controller.playStory();
    assert.deepEqual(
        played.map((handle) => [handle.id, handle.options.direction]),
        [
            ['back', 'reverse'],
            ['forward', 'normal']
        ]
    );
    played.forEach((handle) => handle.finish());
    await _run;
    assert.equal(controller.playState, 'finished');
});

test('grouped stops wait without inventing a line; a paused dwell cannot advance', async (context) => {
    context.mock.timers.enable({ apis: ['setTimeout'] });
    let _time = 0;
    context.mock.method(performance, 'now', () => _time);
    const { controller, played } = session([]);
    const _run = controller.playStory();
    _time = 200;
    context.mock.timers.tick(200);
    controller.pause();
    assert.equal(controller.dwell.remaining, 650);
    _time = 2000;
    context.mock.timers.tick(1800);
    assert.equal(controller.beat, 0);
    controller.resume();
    _time = 2650;
    context.mock.timers.tick(650);
    await _run;
    assert.equal(played.length, 0);
    assert.equal(controller.playState, 'finished');
});

test('reduced motion and hidden documents refuse to start; hiding does not authorize resume', async () => {
    const { controller, played } = session();
    controller.reduced.matches = true;
    await controller.playStory();
    assert.equal(played.length, 0);
    controller.reduced.matches = false;
    const _run = controller.playStory();
    document.hidden = true;
    controller.pause();
    controller.resume();
    assert.equal(controller.playState, 'paused');
    document.hidden = false;
    assert.equal(controller.playState, 'paused');
    controller.dispose();
    await _run;
    assert.equal(played[0].state, 'cancelled');
    assert.equal(controller.abort.signal.aborted, true);
});

test('a paused route does not masquerade as the chapter playback owner', async () => {
    const { controller, played } = session();
    controller.selection = { type: 'route', ...controller.index.route('a', 'b') };
    const _route = controller.playRoute();
    controller.pause();
    const _story = controller.playStory();
    assert.equal(played[0].state, 'cancelled');
    assert.equal(played.length, 2);
    assert.equal(controller.playKind, 'story');
    played[1].finish();
    await Promise.all([_route, _story]);
    assert.equal(controller.playKind, 'story');
    assert.equal(controller.playState, 'finished');
});

test('camera hooks attach after native readiness, retain callback context and restore once', async () => {
    const { controller, played } = session();
    const _canvas = {};
    controller.root.querySelectorAll = () => [_canvas];
    controller.installCameras();
    assert.equal(controller.restoreInput.length, 0);
    let _context;
    const _previous = function () {
        _context = this;
    };
    _canvas.jampanzoom = { start: _previous };
    controller.installCameras();
    controller.installCameras();
    assert.equal(controller.restoreInput.length, 1);
    const _run = controller.playStory();
    _canvas.jampanzoom.start({});
    assert.equal(_context, _canvas.jampanzoom);
    assert.equal(controller.playState, 'paused');
    assert.equal(played[0].state, 'paused');
    controller.dispose();
    await _run;
    assert.equal(_canvas.jampanzoom.start, _previous);
});

test('recording preserves parallel identities and grouped pauses instead of choosing a convenient edge', () => {
    const { controller } = session([
        { id: 'back', from: '#b', to: '#a' },
        { id: 'forward', from: '#a', to: '#b' }
    ]);
    assert.deepEqual(controller.recordingSteps(), [
        [
            { id: 'back', direction: 'reverse' },
            { id: 'forward', direction: 'normal' }
        ]
    ]);
    const _grouped = session([]).controller;
    assert.deepEqual(_grouped.recordingSteps(), [[]]);
});

test('panel() guards missing PapayaPopup and preserves open popup across toolbar trigger replacement', () => {
    const _prevJam = globalThis.jam;
    const _prevJame = globalThis.jame;
    const _prevPear = globalThis.pear;
    const _prevCSS = globalThis.CSS;
    try {
        globalThis.CSS = { escape: (id) => id };
        globalThis.pear = { cancel() {}, locate() {}, getViewport: () => ({ scale: 1 }) };
        const _nodes = ['a', 'b'].map((id) => ({ type: 'container', id, archify: { id, label: id.toUpperCase(), kind: 'backend' } }));
        const _index = buildSemanticIndex({ type: 'container', components: _nodes }, [{ id: 'ab', from: '#a', to: '#b' }], []);

        const _makeEl = (attrs = {}) => {
            const _el = {
                attrs: { ...attrs },
                style: {},
                children: [],
                parent: null,
                isConnected: true,
                isDestroyed: false,
                listeners: new Map(),
                setAttribute(k, v) {
                    this.attrs[k] = String(v);
                },
                getAttribute(k) {
                    return this.attrs[k] ?? null;
                },
                append(...items) {
                    for (const item of items) {
                        item.parent = this;
                        item.isConnected = true;
                        this.children.push(item);
                    }
                },
                remove() {
                    if (this.parent) {
                        this.parent.children = this.parent.children.filter((c) => c !== this);
                        this.parent = null;
                    }
                    this.isConnected = false;
                },
                querySelectorAll() {
                    return [];
                },
                querySelector(sel) {
                    const _m = sel.match(/^\[([^=\]]+)="([^"]+)"\]$/);
                    if (!_m) {
                        return null;
                    }
                    return this.children.find((child) => child.attrs[_m[1]] === _m[2]) || null;
                },
                destroy() {
                    this.isDestroyed = true;
                    this.isConnected = false;
                    const _cbs = this.listeners.get('unmount') || [];
                    for (const cb of [..._cbs]) {
                        cb();
                    }
                }
            };
            return _el;
        };

        const _parts = {
            toolbar: _makeEl({ 'data-viewer-part': 'toolbar' }),
            diagrams: _makeEl({ 'data-viewer-part': 'diagrams' }),
            director: _makeEl({ 'data-viewer-part': 'director' }),
            navigation: _makeEl({ 'data-viewer-part': 'navigation' }),
            stage: _makeEl({ 'data-viewer-part': 'stage' }),
            back: _makeEl({ 'data-viewer-part': 'back' })
        };
        const _root = {
            dataset: {},
            lang: 'en',
            querySelector(sel) {
                const _m = sel.match(/^\[data-viewer-part="([^"]+)"\]$/);
                if (_m) {
                    return _parts[_m[1]] || null;
                }
                return null;
            },
            querySelectorAll: () => []
        };

        // 1. Missing PapayaPopup must not throw in panel()
        globalThis.jam = { isDarkMode: () => false };
        globalThis.jame = (def) => _makeEl(def?.attrs || {});
        const _noPopupCtrl = new ViewerController(_root, { diagrams: [{ id: 'test', label: 'Test', index: _index, connections: [{ id: 'ab', from: '#a', to: '#b' }] }], locale: 'en' });
        _noPopupCtrl.panelMode = 'preset';
        assert.doesNotThrow(() => _noPopupCtrl.panel('Preset', []));

        // 2. With PapayaPopup, trigger unmount during renderToolbar/renderChrome preserves panelMode and re-anchors
        const _shown = [];
        class FakePapayaPopup {
            showing = false;
            disposed = false;
            currTarget = null;
            listeners = new Map();
            attrs = {};
            setAttribute(k, v) {
                this.attrs[k] = String(v);
            }
            show(anchor, content, option) {
                this.unbindTarget?.();
                this.currTarget = anchor;
                this.showing = true;
                const _onUnmount = () => this.hide(0);
                globalThis.jam.bindEvent(anchor, 'unmount', _onUnmount);
                this.unbindTarget = () => globalThis.jam.unbindEvent(anchor, 'unmount', _onUnmount);
                _shown.push({ anchor, content, option });
            }
            moveToTarget() {}
            hide() {
                if (!this.showing) {
                    return;
                }
                this.showing = false;
                for (const cb of [...(this.listeners.get('hidestart') || [])]) {
                    cb();
                }
            }
            destroy() {
                this.disposed = true;
                this.unbindTarget?.();
            }
        }
        globalThis.jam = {
            PapayaPopup: FakePapayaPopup,
            isDarkMode: () => false,
            bindEvent(el, name, cb) {
                if (!el.listeners.has(name)) {
                    el.listeners.set(name, new Set());
                }
                el.listeners.get(name).add(cb);
            },
            unbindEvent(el, name, cb) {
                el.listeners.get(name)?.delete(cb);
            }
        };

        const _ctrl = new ViewerController(_root, { diagrams: [{ id: 'test', label: 'Test', index: _index, connections: [{ id: 'ab', from: '#a', to: '#b' }] }], locale: 'en', showThemeToggle: true });
        _ctrl.renderChrome();
        _ctrl.panelMode = 'preset';
        _ctrl.renderPanel();
        assert.equal(_ctrl.panelMode, 'preset');
        assert.equal(_ctrl.popup.showing, true);
        const _firstAnchor = _ctrl.popupAnchor;
        assert.ok(_firstAnchor);

        // Re-rendering toolbar (as applyPreset() / darkmodechange do) destroys old trigger -> fires unmount -> hidestart,
        // yet panelMode must stay 'preset' and re-anchor to the new trigger button.
        _ctrl.applyPreset();
        assert.equal(_ctrl.panelMode, 'preset');
        assert.equal(_ctrl.popup.showing, true);
        assert.notEqual(_ctrl.popupAnchor, _firstAnchor);
        assert.equal(_ctrl.popupAnchor.isConnected, true);

        // Re-rendering full chrome (as locale switch does) also preserves open popup and re-anchors cleanly.
        const _secondAnchor = _ctrl.popupAnchor;
        _ctrl.renderChrome();
        assert.equal(_ctrl.panelMode, 'preset');
        assert.equal(_ctrl.popup.showing, true);
        assert.notEqual(_ctrl.popupAnchor, _secondAnchor);
        assert.equal(_ctrl.popupAnchor.isConnected, true);

        // External hide (e.g. click-outside) still clears panelMode & popupAnchor.
        _ctrl.popup.hide(0);
        assert.equal(_ctrl.panelMode, null);
        assert.equal(_ctrl.popupAnchor, null);
        _ctrl.dispose();
    } finally {
        globalThis.jam = _prevJam;
        globalThis.jame = _prevJame;
        globalThis.pear = _prevPear;
        globalThis.CSS = _prevCSS;
    }
});
