import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildSemanticIndex } from '../../jam-archify/assets/semantics.mjs';
import { archNode, connectionVariantOption } from '../../jam-archify/assets/diagram-builders.mjs';
import { nativeDefinition } from '../../jam-archify/assets/viewer-ui.mjs';
import { ViewerController } from '../../jam-archify/assets/viewer-controller.mjs';
import { createStoryStage } from '../../jam-archify/assets/story-stage.jaml.mjs';
import { packageJamlArtifact } from '../../jam-archify/scripts/package-jaml-artifact.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

function makeFakeEl(tag = 'div', attrs = {}) {
    const _el = {
        tagName: tag.toUpperCase(),
        attrs: { ...attrs },
        dataset: {},
        style: {},
        children: [],
        parentElement: null,
        isConnected: true,
        isDestroyed: false,
        offsetLeft: 100,
        offsetTop: 50,
        offsetWidth: 200,
        offsetHeight: 80,
        clientWidth: 1280,
        clientHeight: 800,
        listeners: new Map(),
        captures: new Set(),
        textContent: '',
        setAttribute(k, v) {
            this.attrs[k] = String(v);
            if (k.startsWith('data-')) {
                const _camel = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
                this.dataset[_camel] = String(v);
            }
        },
        getAttribute(k) {
            return this.attrs[k] ?? null;
        },
        removeAttribute(k) {
            delete this.attrs[k];
            if (k.startsWith('data-')) {
                const _camel = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
                delete this.dataset[_camel];
            }
        },
        hasAttribute(k) {
            return k in this.attrs;
        },
        appendChild(child) {
            child.parentElement = this;
            child.ownerDocument = this.ownerDocument;
            this.children.push(child);
            return child;
        },
        append(...items) {
            for (const item of items) {
                this.appendChild(item);
            }
        },
        remove() {
            if (this.parentElement) {
                this.parentElement.children = this.parentElement.children.filter((c) => c !== this);
                this.parentElement = null;
            }
            this.isConnected = false;
        },
        destroy() {
            this.isDestroyed = true;
            this.remove();
        },
        addEventListener(type, fn, opts = {}) {
            if (!this.listeners.has(type)) {
                this.listeners.set(type, new Set());
            }
            this.listeners.get(type).add(fn);
            opts?.signal?.addEventListener?.('abort', () => this.listeners.get(type)?.delete(fn), { once: true });
        },
        removeEventListener(type, fn) {
            this.listeners.get(type)?.delete(fn);
        },
        dispatchEvent(evt) {
            for (const fn of [...(this.listeners.get(evt.type) || [])]) {
                fn(evt);
            }
            return !evt.defaultPrevented;
        },
        setPointerCapture(id) {
            this.captures.add(id);
        },
        hasPointerCapture(id) {
            return this.captures.has(id);
        },
        releasePointerCapture(id) {
            this.captures.delete(id);
        },
        contains(target) {
            if (!target) {
                return false;
            }
            if (target === this) {
                return true;
            }
            return this.children.some((c) => c.contains?.(target));
        },
        matches(sel) {
            const _attrMatch = sel.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
            if (_attrMatch) {
                if (_attrMatch[2] === undefined) {
                    return this.hasAttribute(_attrMatch[1]);
                }
                return this.getAttribute(_attrMatch[1]) === _attrMatch[2];
            }
            return false;
        },
        closest(sel) {
            let _cur = this;
            while (_cur) {
                if (_cur.matches?.(sel)) {
                    return _cur;
                }
                _cur = _cur.parentElement;
            }
            return null;
        },
        querySelectorAll(sel) {
            const _out = [];
            const _walk = (node) => {
                for (const child of node.children || []) {
                    if (child.matches?.(sel)) {
                        _out.push(child);
                    }
                    _walk(child);
                }
            };
            _walk(this);
            return _out;
        },
        querySelector(sel) {
            return this.querySelectorAll(sel)[0] || null;
        },
        getBoundingClientRect() {
            return { left: this.offsetLeft, top: this.offsetTop, width: this.offsetWidth, height: this.offsetHeight };
        },
        focus() {},
        scrollIntoView() {}
    };
    for (const [k, v] of Object.entries(attrs)) {
        _el.setAttribute(k, v);
    }
    return _el;
}

function buildTestSession({ type = 'architecture', nodesSpec, connections, standalone = false, options = {} } = {}) {
    const _doc = {
        hidden: false,
        activeElement: null,
        documentElement: { lang: 'en', dataset: standalone ? { archifyStandalone: 'true' } : {} },
        createElement: (tag) => {
            const _el = makeFakeEl(tag);
            _el.ownerDocument = _doc;
            return _el;
        },
        querySelector: () => null
    };
    const _root = makeFakeEl('div', { 'data-archify-viewer': '' });
    _root.ownerDocument = _doc;
    const _parts = {};
    for (const part of ['back', 'toolbar', 'diagrams', 'director', 'workspace', 'outline', 'outline-header', 'outline-body', 'stage', 'viewport', 'navigation', 'status', 'supporting']) {
        const _el = makeFakeEl('div', { 'data-viewer-part': part });
        _el.ownerDocument = _doc;
        _root.appendChild(_el);
        _parts[part] = _el;
    }

    const _canvas = makeFakeEl('div', { 'data-viewer-canvas': 'main' });
    _canvas.ownerDocument = _doc;
    _parts.viewport.appendChild(_canvas);

    const _nodes = nodesSpec || [
        { id: 'a', label: 'API', kind: type === 'tree' ? 'root' : 'backend' },
        { id: 'b', label: 'Worker', kind: type === 'tree' ? 'branch' : 'backend', ...(type === 'tree' ? { parentId: 'a', depth: 1 } : {}) },
        { id: 'c', label: 'DB', kind: type === 'tree' ? 'leaf' : 'database', ...(type === 'tree' ? { parentId: 'b', depth: 2 } : {}) },
        { id: 'd', label: 'Orphan', kind: type === 'tree' ? 'leaf' : 'external', ...(type === 'tree' ? { parentId: 'a', depth: 1 } : {}) }
    ];
    const _conns = connections || [
        { id: 'ab', from: '#a', to: '#b', label: 'Dispatch' },
        { id: 'bc', from: '#b', to: '#c', label: 'Persist' }
    ];

    const _jamlNodes = _nodes.map((n) => ({
        type: 'container',
        id: n.id,
        archify: { ...n }
    }));
    const _index = buildSemanticIndex({ type: 'container', components: _jamlNodes }, _conns, [], { type });

    const _nodeEls = new Map();
    for (const n of _nodes) {
        const _el = makeFakeEl('div', { 'data-archify-node': n.id });
        _el.id = n.id;
        _el.ownerDocument = _doc;
        _canvas.appendChild(_el);
        _nodeEls.set(n.id, _el);
    }

    const _played = [];
    const _lines = new Map();
    for (const conn of _conns) {
        const _hitPath = makeFakeEl('path', { 'jam-lychee-connection': conn.id });
        _hitPath.ownerDocument = _doc;
        _canvas.appendChild(_hitPath);
        const _line = {
            id: conn.id,
            path: { getTotalLength: () => 240, getAttribute: () => 'M 0 0 L 240 0' },
            hitPath: _hitPath,
            option: { hitWidth: 14 },
            isVisible: true,
            visibleHistory: [],
            setVisible(v) {
                this.isVisible = Boolean(v);
                this.visibleHistory.push(Boolean(v));
            },
            getLayout: () => ({ position: { x: 180, y: 90 }, tangent: { x: 1, y: 0 } }),
            getMiddleSegmentLayout: () => ({ position: { x: 180, y: 90 }, tangent: { x: 1, y: 0 } }),
            play(opts) {
                let _resolve;
                const _handle = {
                    id: conn.id,
                    options: opts,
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
        };
        _lines.set(conn.id, _line);
    }

    const _spotlightCalls = [];
    const _spotlight = {
        locked: false,
        lock(focal, related, override) {
            this.locked = true;
            _spotlightCalls.push({ action: 'lock', focal, related, override });
        },
        unlock() {
            this.locked = false;
            _spotlightCalls.push({ action: 'unlock' });
        },
        destroy() {}
    };

    const _popupShows = [];
    class FakePopup {
        showing = false;
        disposed = false;
        setAttribute() {}
        show(anchor, content, option) {
            this.showing = true;
            this.anchor = anchor;
            this.content = content;
            _popupShows.push({ anchor, content, option });
        }
        moveToTarget() {}
        hide() {
            this.showing = false;
        }
        contains(target) {
            return Boolean(this.content?.contains?.(target));
        }
        destroy() {
            this.disposed = true;
        }
    }

    const _storage = new Map();
    globalThis.localStorage = {
        getItem: (k) => (_storage.has(k) ? _storage.get(k) : null),
        setItem: (k, v) => _storage.set(k, String(v)),
        removeItem: (k) => _storage.delete(k)
    };
    globalThis.CSS = { escape: (id) => id };
    globalThis.document = _doc;
    globalThis.matchMedia = (query) => ({ matches: query === '(pointer: fine)', addEventListener() {}, removeEventListener() {} });
    globalThis.requestAnimationFrame = () => 1;
    globalThis.cancelAnimationFrame = () => {};
    globalThis.pear = {
        cancel() {},
        locate() {},
        fit: async () => true,
        zoom: async () => true,
        getViewport: () => ({ scale: 1, visibleBounds: { left: 0, top: 0, width: 800, height: 600 } })
    };
    globalThis.lychee = {
        get: (_, id) => _lines.get(id)
    };
    globalThis.jame = (def) => {
        const _el = makeFakeEl(def?.type || 'div', def?.attrs || {});
        _el.ownerDocument = _doc;
        _el.def = def;
        if (def?.cap !== undefined) {
            _el.cap = def.cap;
        }
        if (Array.isArray(def?.components)) {
            for (const c of def.components) {
                _el.appendChild(globalThis.jame(c));
            }
        }
        return _el;
    };
    globalThis.jam = {
        PapayaPopup: FakePopup,
        isDarkMode: () => false,
        setDarkMode() {},
        bindEvent() {},
        unbindEvent() {}
    };
    globalThis.history = { replaceState() {} };
    globalThis.location = { href: 'http://localhost:10001/', pathname: '/', search: '' };

    const _diagram = { id: 'main', label: 'Main', type, index: _index, connections: _conns };
    const _controller = new ViewerController(_root, { diagrams: [_diagram], locale: 'en', standalone, ...options });
    _controller.reduced = { matches: false };
    _controller.spotlights.set('main', _spotlight);
    _controller.ensurePopup();

    return { controller: _controller, root: _root, canvas: _canvas, parts: _parts, nodeEls: _nodeEls, lines: _lines, played: _played, spotlightCalls: _spotlightCalls, popupShows: _popupShows, storage: _storage };
}

test('semantics & nativeDefinition normalize singular archNode.drilldown (href and diagram)', () => {
    const _n1 = archNode({ id: 'api', label: 'API', drilldown: { href: 'api-detail.html', label: 'API Detail' }, left: 10, top: 10 });
    const _n2 = archNode({ id: 'db', label: 'DB', drilldown: { diagram: 'schema' }, left: 300, top: 10 });
    const _idx = buildSemanticIndex({ type: 'container', components: [_n1, _n2] }, [{ id: 'e1', from: '#api', to: '#db' }]);
    assert.deepEqual(_idx.nodeById.get('api').drilldowns, [{ href: 'api-detail.html', label: 'API Detail' }]);
    assert.deepEqual(_idx.nodeById.get('db').drilldowns, [{ diagram: 'schema', label: 'DB' }]);

    const _live1 = nativeDefinition(_n1);
    const _live2 = nativeDefinition(_n2);
    assert.equal(_live1.attrs['data-archify-drilldown'], 'api-detail.html');
    assert.equal(_live2.attrs['data-archify-drilldown'], 'schema');
    assert.equal(_live1.style.zIndex, 2);
    assert.equal(connectionVariantOption('default').hitWidth, 14);
    assert.equal(connectionVariantOption('emphasis').hitWidth, 14);
});

test('story-stage guards reduced-motion/hidden, destroys replaced elements, and cleans timer on unmount', () => {
    const _prevMatch = globalThis.matchMedia;
    const _prevDoc = globalThis.document;
    const _prevJame = globalThis.jame;
    const _prevCSS = globalThis.CSS;
    try {
        globalThis.CSS = { escape: (id) => id };
        const _stageDef = createStoryStage({
            id: 'demo',
            title: 'Demo',
            views: [{ id: 'v1', diagram: { canvas: { type: 'container', components: [] } } }],
            steps: [
                { view: 'v1', title: 'Step 1', metrics: [{ label: 'Latency', before: '100ms', after: '40ms' }], detail: { path: 'a.ts', code: 'const x = 1;' } },
                { view: 'v1', title: 'Step 2', metrics: [{ label: 'Errors', value: '0' }] }
            ]
        });
        const _host = makeFakeEl('div');
        const _metrics = makeFakeEl('div', { 'data-story-part': 'metrics' });
        const _code = makeFakeEl('div', { 'data-story-part': 'code-panel' });
        const _playBtn = makeFakeEl('button', { 'data-story-part': 'play-btn' });
        const _status = makeFakeEl('div', { 'data-story-part': 'status' });
        _host.append(_metrics, _code, _playBtn, _status);
        Object.assign(_host, _stageDef.methods);
        globalThis.jame = (def) => makeFakeEl(def?.type || 'div', def?.attrs || {});

        globalThis.document = { hidden: false, addEventListener() {}, removeEventListener() {} };
        globalThis.matchMedia = () => ({ matches: true, addEventListener() {} });

        _host.goToStep(0);
        const _firstMetricChild = _metrics.children[0];
        assert.ok(_firstMetricChild);
        _host.goToStep(1);
        assert.equal(_firstMetricChild.isDestroyed, true, 'replaced Jam-UI metric child must be destroyed');

        // Reduced motion refuses autoplay
        _host.togglePlay();
        assert.equal(_host._storyTimer ?? null, null);

        // Normal motion starts autoplay, and onunmount when disconnected clears timer
        globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
        _host.togglePlay();
        assert.ok(_host._storyTimer);
        _host.isConnected = false;
        _stageDef.onunmount.call(_host);
        assert.equal(_host._storyTimer, null);
    } finally {
        globalThis.matchMedia = _prevMatch;
        globalThis.document = _prevDoc;
        globalThis.jame = _prevJame;
        globalThis.CSS = _prevCSS;
    }
});

test('setupMap scopes listeners to mapAbort and never leaks onto viewer abort signal', () => {
    const _s = buildTestSession({ standalone: true });
    const { controller } = _s;
    controller.panelMode = 'map';
    controller.renderPanel();
    const _firstMapAbort = controller.mapAbort;
    assert.ok(_firstMapAbort && !_firstMapAbort.signal.aborted);

    controller.renderPanel();
    assert.equal(_firstMapAbort.signal.aborted, true, 're-opening map aborts prior mapAbort');
    assert.notEqual(controller.mapAbort, _firstMapAbort);

    const _secondMapAbort = controller.mapAbort;
    controller.close();
    assert.equal(_secondMapAbort.signal.aborted, true, 'closing panel aborts active mapAbort');
    controller.dispose();
});

test('host seams: embedded hides Preset/Locale, keeps Live per-instance, uses modifier wheelPolicy, and emits host events', () => {
    const _sourcesOpened = [];
    const _presentCalls = [];
    const _s = buildTestSession({
        standalone: false,
        options: {
            onOpenSource: (d) => _sourcesOpened.push(d),
            onPresent: (d) => {
                _presentCalls.push(d);
                return true;
            }
        }
    });
    const { controller, canvas, parts, storage } = _s;

    // Embedded toolbar hides Preset and Locale toggle
    controller.renderToolbar();
    assert.equal(parts.toolbar.querySelector('[data-viewer-trigger="preset"]'), null);
    assert.equal(parts.toolbar.querySelector('[data-viewer-locale]'), null);

    // Live motion stays per-instance (never writes localStorage)
    controller.toggleMotion();
    assert.equal(controller.motion, true);
    assert.equal(storage.size, 0);

    // Camera defaults to modifier wheelPolicy when embedded, switches to always during Present
    canvas.jampanzoom = { start() {} };
    controller.installCameras();
    assert.equal(canvas.jampanzoom.wheelPolicy, 'modifier');

    controller.presentation();
    assert.equal(_presentCalls.length, 1);
    assert.equal(_presentCalls[0].presenting, true);
    assert.equal(canvas.jampanzoom.wheelPolicy, 'always');
    assert.equal(parts.stage.style.height, undefined, 'host-handled Present must not write inline stage.style.height');

    controller.setPresenting(false);
    assert.equal(canvas.jampanzoom.wheelPolicy, 'modifier');

    // Open source evidence callback
    controller.openSourceEvidence({ path: 'src/api.ts', line: 42 }, 'a');
    assert.equal(_sourcesOpened.length, 1);
    assert.equal(_sourcesOpened[0].path, 'src/api.ts');
    assert.equal(_sourcesOpened[0].line, 42);
    controller.dispose();
});

test('Tier-1: direct edge click anchors at midpoint, route canvas picking sets FROM/TO badges + journey steps, and hover trace re-arms ambient', async (context) => {
    context.mock.timers.enable({ apis: ['setTimeout'] });
    const _s = buildTestSession({ standalone: true });
    const { controller, nodeEls, lines, played, spotlightCalls, popupShows } = _s;

    // #2 Direct edge click on hitPath opens relationship anchored at midpoint edgeAnchor
    const _hitPath = lines.get('ab').hitPath;
    controller.click({ target: _hitPath });
    assert.equal(controller.panelMode, 'relation');
    assert.equal(controller.selection.id, 'ab');
    assert.equal(popupShows.at(-1).anchor.getAttribute('data-viewer-edge-anchor'), '');

    // Roving edge step advances to next edge
    controller.stepRelationship(1);
    assert.equal(controller.selection.id, 'bc');

    // #3 Canvas-click route picking: open path mode -> click A (FROM) -> click C (TO) -> journey step
    controller.clear();
    controller.panelMode = 'path';
    controller.click({ target: nodeEls.get('a') });
    assert.equal(controller.routeSource, 'a');
    assert.equal(controller.selection.type, 'route-pick');
    assert.deepEqual(spotlightCalls.at(-1).override.badges, ['FROM']);
    assert.ok(spotlightCalls.at(-1).related.elements.has(nodeEls.get('b')));
    assert.ok(!spotlightCalls.at(-1).related.elements.has(nodeEls.get('d')), 'unreachable node must not be in related elements');

    controller.click({ target: nodeEls.get('c') });
    assert.equal(controller.selection.type, 'route');
    assert.deepEqual(controller.selection.nodeIds, ['a', 'b', 'c']);
    assert.deepEqual(spotlightCalls.at(-1).override.badges, ['FROM', '2', 'TO']);

    controller.stepRouteJourney(1);
    assert.equal(controller.selection.stepIndex, 0);
    assert.deepEqual(spotlightCalls.at(-1).override.badges, ['1/3']);
    controller.setRouteJourneyStep(null);
    assert.equal(controller.selection.stepIndex, null);

    // #10 Export menu exposes separate SVG Light and SVG Dark rows
    controller.panelMode = 'export';
    controller.renderPanel();
    assert.ok(controller.popupContent.querySelector('[data-export-format="svg"]'));
    assert.ok(controller.popupContent.querySelector('[data-export-format="svg-light"]'));
    assert.ok(controller.popupContent.querySelector('[data-export-format="svg-dark"]'));

    // #6 Semantic lens animated flow when Live
    controller.clear();
    controller.motion = true;
    controller.toggleLens('backend');
    const _flowRuns = played.filter((h) => h.options.effect === 'flow' && h.options.loop === true);
    assert.ok(_flowRuns.length >= 1, 'Live semantic lens starts looped flow playback on matched edges');

    // #1 Hover intent trace: 90ms debounce plays incident edges along authored direction ('normal') & re-arms ambient on exit
    controller.clear();
    const _beforeHoverCount = played.length;
    const { scheduleHoverTrace, cancelHoverTrace } = await import('../../jam-archify/assets/viewer-choreography.mjs');
    scheduleHoverTrace(controller, 'b');
    assert.equal(played.length, _beforeHoverCount, 'must wait for 90ms debounce');
    context.mock.timers.tick(95);
    const _hoverRuns = played.slice(_beforeHoverCount);
    assert.equal(_hoverRuns.length, 2, '1-hop incident edges (ab + bc) pulsed');
    assert.ok(
        _hoverRuns.every((h) => h.options.direction === 'normal'),
        'hover trace preserves authored direction'
    );
    const _beforeExitCount = played.length;
    cancelHoverTrace(controller, true);
    assert.ok(played.length > _beforeExitCount, 'hover exit re-arms Live ambient relay');

    controller.dispose();
});

test('Tier-1 choreographies: dataflow uses count:3 packet stream, erd/class/tree stay static, removed edges skipped', () => {
    // Dataflow -> count: 3 packet stream, skipping removed edge
    const _df = buildTestSession({
        type: 'dataflow',
        nodesSpec: [
            { id: 'src', label: 'Ingest' },
            { id: 'tr', label: 'Transform' },
            { id: 'snk', label: 'Sink' }
        ],
        connections: [
            { id: 'e1', from: '#src', to: '#tr', label: 'Raw' },
            { id: 'e2', from: '#tr', to: '#snk', label: 'Old', archify: { change: 'removed' } }
        ]
    });
    _df.controller.motion = true;
    _df.controller.syncAmbient();
    assert.equal(_df.played.length, 1);
    assert.equal(_df.played[0].id, 'e1');
    assert.equal(_df.played[0].options.effect, 'packet');
    assert.equal(_df.played[0].options.count, 3);
    assert.equal(_df.played[0].options.loop, true);
    _df.controller.dispose();

    // Static structural types (erd, class, tree) emit zero ambient animations
    for (const staticType of ['erd', 'class', 'tree']) {
        const _kind = staticType === 'erd' ? 'table' : staticType === 'class' ? 'class' : 'branch';
        const _st = buildTestSession({
            type: staticType,
            nodesSpec: [
                { id: 'n1', label: 'One', kind: staticType === 'tree' ? 'root' : _kind },
                { id: 'n2', label: 'Two', kind: _kind, ...(staticType === 'tree' ? { parentId: 'n1', depth: 1 } : {}) }
            ],
            connections: [{ id: 'e1', from: '#n1', to: '#n2', label: 'rel' }]
        });
        _st.controller.motion = true;
        _st.controller.syncAmbient();
        assert.equal(_st.played.length, 0, `${staticType} must remain static in Live mode`);
        _st.controller.dispose();
    }
});

test('Tier-2: tree branch collapse/expand hides descendants + syncs line.setVisible, search auto-reveals, outline defaults closed and collapses < 64rem', () => {
    const _s = buildTestSession({ type: 'tree', standalone: true });
    const { controller, root, nodeEls, lines } = _s;
    controller.installTreeToggles();

    // Collapsing 'b' hides 'c' and calls setVisible(false) on 'bc'
    controller.toggleBranch('b');
    assert.equal(nodeEls.get('c').style.display, 'none');
    assert.equal(lines.get('bc').isVisible, false);
    assert.equal(lines.get('ab').isVisible, true);

    // Search/focus on hidden descendant 'c' auto-reveals collapsed ancestor 'b'
    controller.focus('c');
    assert.equal(controller.isBranchCollapsed('b'), false);
    assert.equal(nodeEls.get('c').style.display, '');
    assert.equal(lines.get('bc').isVisible, true);

    // Outline defaults closed, opens on wide viewport, auto-collapses < 1024px (64rem)
    assert.equal(controller.outlineOpen, false);
    controller.toggleOutline(true);
    assert.equal(controller.outlineOpen, true);
    root.clientWidth = 720;
    controller.syncOutlineWidth();
    assert.equal(controller.outlineOpen, false);
    controller.dispose();
});

test('package-jaml-artifact bundles split viewer-controller + choreography/panels/verify modules automatically', async () => {
    const _tmp = await mkdtemp(join(tmpdir(), 'jam-archify-wave2-pkg-'));
    try {
        const _rt = join(_tmp, 'jam-ui.js');
        const _out = join(_tmp, 'out.html');
        await writeFile(_rt, 'window.jam = { themeReady: Promise.resolve(), setDarkMode() {} }; window.jaml = () => {};', 'utf8');
        await packageJamlArtifact({
            source: join(REPO_ROOT, 'jam-archify/assets/viewer.jaml.mjs'),
            output: _out,
            runtime: _rt,
            root: REPO_ROOT
        });
        const _html = await readFile(_out, 'utf8');
        assert.match(_html, /STATIC_AMBIENT_TYPES/);
        assert.match(_html, /svg-light/);
        assert.match(_html, /verifyViewerDiagrams/);
    } finally {
        await rm(_tmp, { recursive: true, force: true });
    }
});

test('host locale sync subscribes via mango.sub on mount, updates locale live, and calls mango.unsub on dispose', async () => {
    const _prevMango = globalThis.mango;
    const _prevWindow = globalThis.window;
    const _prevResizeObserver = globalThis.ResizeObserver;
    const _s = buildTestSession({ standalone: false });
    const { controller, root } = _s;
    const _subs = new Map();
    const _subCalls = [];
    const _unsubCalls = [];
    let _hostLocale = 'en';

    try {
        globalThis.document.addEventListener = () => {};
        globalThis.document.removeEventListener = () => {};
        root.addEventListener = () => {};
        root.removeEventListener = () => {};
        globalThis.mango = {
            sub(topic, cb) {
                _subCalls.push([topic, cb]);
                if (!_subs.has(topic)) {
                    _subs.set(topic, new Set());
                }
                _subs.get(topic).add(cb);
            },
            unsub(topic, cb) {
                _unsubCalls.push([topic, cb]);
                _subs.get(topic)?.delete(cb);
            }
        };
        globalThis.jam.getLocale = () => _hostLocale;
        globalThis.window = {
            addEventListener() {},
            removeEventListener() {}
        };
        globalThis.ResizeObserver = class {
            observe() {}
            disconnect() {}
        };

        controller.mount();
        assert.equal(_subCalls.length, 1);
        assert.equal(_subCalls[0][0], 'jam-i18n-revision');
        assert.equal(controller.locale, 'en');

        _hostLocale = 'zh-CN';
        for (const cb of _subs.get('jam-i18n-revision') || []) {
            cb();
        }
        assert.equal(controller.locale, 'zh-CN', 'live mango jam-i18n-revision notification updates embedded viewer locale');

        controller.dispose();
        assert.equal(_unsubCalls.length, 1);
        assert.equal(_unsubCalls[0][0], 'jam-i18n-revision');
        assert.equal(_unsubCalls[0][1], _subCalls[0][1], 'dispose unsubscribes the exact callback registered on mount');
        assert.equal(_subs.get('jam-i18n-revision')?.size ?? 0, 0);
    } finally {
        globalThis.mango = _prevMango;
        globalThis.window = _prevWindow;
        globalThis.ResizeObserver = _prevResizeObserver;
    }
});
