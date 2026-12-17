import { words, presets, presetMeta, presetStyle, label, box, row, button, replace, roleLabel, localizeError, formatProviderSourceUrl, resolveReadingLinkTemplate, readValidatedFromParam, isStandaloneHost, menuSection, menuItem, kbdBadge } from './viewer-ui.mjs';
import { exportDiagram } from './viewer-export.mjs';
import { validateSameDirHref } from './semantics.mjs';

const MOTION_PREF_KEY = 'jam-archify:motion';

function fallbackPageWindow(current, total, maxSlots = 5) {
    const _total = Math.max(0, Math.floor(total));
    if (_total === 0) {
        return [];
    }
    const _cur = Math.max(0, Math.min(_total - 1, Math.floor(current)));
    const _slots = Math.max(5, Math.floor(maxSlots));
    if (_total <= _slots) {
        return Array.from({ length: _total }, (_, index) => ({ type: 'page', index, active: index === _cur }));
    }
    const _last = _total - 1;
    if (_cur <= _slots - 3) {
        return [...Array.from({ length: _slots - 2 }, (_, index) => ({ type: 'page', index, active: index === _cur })), { type: 'ellipsis', targetIndex: Math.min(_last, _slots - 2) }, { type: 'page', index: _last, active: false }];
    }
    if (_cur >= _total - (_slots - 2)) {
        const _start = _total - (_slots - 2);
        return [{ type: 'page', index: 0, active: false }, { type: 'ellipsis', targetIndex: Math.max(0, _start - 1) }, ...Array.from({ length: _last - _start + 1 }, (_, offset) => ({ type: 'page', index: _start + offset, active: _start + offset === _cur }))];
    }
    const _midCount = Math.max(1, _slots - 4);
    const _midStart = Math.max(1, Math.min(_last - _midCount, _cur - Math.floor(_midCount / 2)));
    return [{ type: 'page', index: 0, active: false }, { type: 'ellipsis', targetIndex: Math.max(0, _midStart - 1) }, ...Array.from({ length: _midCount }, (_, offset) => ({ type: 'page', index: _midStart + offset, active: _midStart + offset === _cur })), { type: 'ellipsis', targetIndex: Math.min(_last, _midStart + _midCount) }, { type: 'page', index: _last, active: false }];
}

// One controller per mounted viewer. Pear owns coordinates; Lychee owns every moving path;
// Jam-UI SpotlightEffect + LoganLocator own hover/selection emphasis; PapayaPopup owns menus & overlays.
export class ViewerController {
    constructor(root, options) {
        this.root = root;
        this.options = options;
        this.locale = options.locale === 'zh-CN' ? 'zh-CN' : 'en';
        this.showThemeToggle = options.showThemeToggle ?? isStandaloneHost();
        this.diagram = options.diagrams[0];
        this.abort = new AbortController();
        this.embedStatic = this.detectStaticEmbed();
        this.motion = !this.embedStatic && this.readMotionPref();
        this.preset = 'classic';
        this.readingDepth = 'read';
        this.selection = null;
        this.preview = null;
        this.panelMode = null;
        this.chapter = 0;
        this.beat = 0;
        this.playState = 'idle';
        this.generation = 0;
        this.handles = [];
        this.urls = new Set();
        this.urlTimers = new Set();
        this.exports = new Set();
        this.restoreInput = [];
        this.cameras = new Set();
        this.spotlights = new Map();
        this.labelTargets = new Map();
        for (const diagram of options.diagrams) {
            const _map = new Map();
            for (const conn of diagram.connections || []) {
                if (conn?.id && conn?.labelTarget) {
                    _map.set(conn.id, String(conn.labelTarget));
                }
            }
            this.labelTargets.set(diagram.id, _map);
        }
        this.popup = null;
        this.popupContent = null;
        this.popupAnchor = null;
        this.follow = true;
        this.routeSource = null;
        this.query = '';
        this.lensKinds = [];
        this.frame = 0;
        this.ambientHandles = [];
        this.depthStyle = null;
    }
    detectStaticEmbed() {
        try {
            if (this.root?.dataset?.archifyEmbed === 'static' || document.documentElement?.dataset?.archifyEmbed === 'static') {
                return true;
            }
            const _embed = new URLSearchParams(location.search).get('embed');
            return _embed === 'static' || _embed === '1';
        } catch {
            return false;
        }
    }
    readMotionPref() {
        try {
            return globalThis.localStorage?.getItem(MOTION_PREF_KEY) === 'live';
        } catch {
            return false;
        }
    }
    writeMotionPref(live) {
        try {
            if (live) {
                globalThis.localStorage?.setItem(MOTION_PREF_KEY, 'live');
            } else {
                globalThis.localStorage?.removeItem(MOTION_PREF_KEY);
            }
        } catch {}
    }
    get w() {
        return words[this.locale];
    }
    get index() {
        return this.diagram.index;
    }
    get canvas() {
        return this.root.querySelector(`[data-viewer-canvas="${CSS.escape(this.diagram.id)}"]`);
    }
    part(name) {
        return this.root.querySelector(`[data-viewer-part="${name}"]`);
    }
    node(id) {
        return this.canvas?.querySelector(`[data-archify-node="${CSS.escape(id)}"]`) ?? null;
    }
    edgeLabelEl(canvas, edge, diagram = this.diagram) {
        if (!canvas || !edge) {
            return null;
        }
        const _id = typeof edge === 'string' ? edge : edge.id;
        if (!_id) {
            return null;
        }
        const _target = (typeof edge === 'object' && edge.labelTarget) || this.labelTargets.get(diagram?.id)?.get(_id);
        if (_target) {
            const _trimmed = String(_target).trim();
            const _found = canvas.querySelector(_trimmed.startsWith('#') ? _trimmed : `#${CSS.escape(_trimmed)}`);
            if (_found) {
                return _found;
            }
        }
        const _lineLabel = typeof lychee !== 'undefined' ? lychee.get(canvas, _id)?.label : null;
        if (_lineLabel && _lineLabel instanceof HTMLElement) {
            return _lineLabel;
        }
        return canvas.querySelector(`#lbl-${CSS.escape(_id)}`);
    }
    status(message) {
        const _status = this.part('status');
        if (_status) {
            _status.cap = message;
        }
    }
    listen(target, name, handler, options = {}) {
        target.addEventListener(name, handler, { ...options, signal: this.abort.signal });
    }
    installDepthStyles() {
        if (this.depthStyle || !this.root?.ownerDocument) {
            return;
        }
        const _style = this.root.ownerDocument.createElement('style');
        _style.dataset.archifyDepthStyle = '';
        _style.textContent = [
            '[data-reading-depth="map"] [data-archify-node]:not([data-archify-selected="true"]) [data-archify-detail],',
            '[data-reading-depth="map"] [data-archify-node]:not([data-archify-selected="true"]) [data-archify-kicker] { display: none !important; }',
            '[data-reading-depth="map"] [data-archify-full-only],',
            '[data-reading-depth="read"] [data-archify-full-only] { display: none !important; }',
            '[data-reading-depth="full"] [data-archify-full-only],',
            '[data-archify-selected="true"] [data-archify-full-only] { display: block !important; }',
            '[data-archify-viewer] [data-viewer-part="diagrams"] { padding: 0.1875rem; border-radius: var(--jam-border-radius-m); background: var(--jam-color-surface-lower); border: var(--jam-border-width-xs) solid var(--jam-color-outline-subtle); }',
            '[data-archify-viewer] [data-viewer-part="diagrams"] jam-button { border-radius: var(--jam-border-radius-s) !important; font-weight: 500; opacity: 0.78; transition: background var(--jam-motion-fast) ease, opacity var(--jam-motion-fast) ease, box-shadow var(--jam-motion-fast) ease; }',
            '[data-archify-viewer] [data-viewer-part="diagrams"] jam-button:hover { opacity: 1; }',
            '[data-archify-viewer] [data-viewer-part="diagrams"] jam-button[aria-pressed="true"] { opacity: 1; font-weight: 650; background: var(--jam-color-surface-higher) !important; box-shadow: inset 0 0 0 var(--jam-border-width-xs) var(--jam-color-outline-subtle), inset 0 calc(var(--jam-border-width-s) * -1) 0 0 var(--jam-color-fg-primary), var(--jam-shadow-xs); }',
            '[data-archify-viewer] [data-viewer-part="toolbar"] jam-button { border: var(--jam-border-width-xs) solid var(--jam-color-outline-subtle) !important; background: var(--jam-color-surface-higher) !important; font-weight: 500; transition: background var(--jam-motion-fast) ease, border-color var(--jam-motion-fast) ease; }',
            '[data-archify-viewer] [data-viewer-part="toolbar"] jam-button[aria-pressed="true"] { border-color: var(--jam-color-fg-primary) !important; background: color-mix(in srgb, var(--jam-color-fg-primary) 14%, var(--jam-color-surface-higher)) !important; color: var(--jam-color-fg-primary) !important; font-weight: 650; }',
            '[data-archify-viewer] [data-viewer-part="toolbar"] jam-button[data-viewer-trigger="export"] { background: var(--jam-color-fg-strong, var(--jam-color-fg-default)) !important; color: var(--jam-color-surface-default) !important; border-color: transparent !important; font-weight: 650; padding-inline: 0.875rem !important; }',
            '[data-archify-viewer] [data-viewer-part="director"] { display: flex; flex-direction: row; flex-wrap: nowrap; align-items: center; gap: 0.25rem; }',
            '[data-archify-viewer] [data-viewer-part="director"] jam-button { border: var(--jam-border-width-xs) solid transparent !important; background: transparent; font-weight: 500; opacity: 0.84; white-space: nowrap; }',
            '[data-archify-viewer] [data-viewer-part="director"] jam-button:hover { opacity: 1; background: var(--jam-color-surface-lower) !important; }',
            '[data-archify-viewer] [data-viewer-part="director"] jam-button[aria-pressed="true"] { opacity: 1; font-weight: 650; border-color: color-mix(in srgb, var(--jam-color-fg-primary) 55%, var(--jam-color-outline-subtle)) !important; background: color-mix(in srgb, var(--jam-color-fg-primary) 14%, var(--jam-color-surface-higher)) !important; color: var(--jam-color-fg-primary) !important; }',
            '[data-archify-viewer] [data-viewer-part="navigation"] jam-button { font-weight: 550; border-radius: var(--jam-border-radius-s) !important; white-space: nowrap; }',
            '[data-archify-viewer] [data-viewer-part="navigation"] jam-button[aria-expanded="true"] { background: color-mix(in srgb, var(--jam-color-fg-primary) 16%, var(--jam-color-surface-higher)) !important; color: var(--jam-color-fg-primary) !important; font-weight: 650; }',
            '[data-archify-viewer] [data-viewer-legend] jam-button { border: var(--jam-border-width-xs) solid var(--jam-color-outline-faint) !important; background: color-mix(in srgb, var(--jam-color-surface-higher) 82%, transparent) !important; border-radius: 999rem !important; padding: 0.1875rem 0.625rem !important; min-height: 1.5rem !important; font-size: 0.7rem !important; }',
            '[data-archify-viewer] [data-viewer-legend] jam-button[aria-pressed="true"] { border-color: var(--jam-color-fg-primary) !important; background: color-mix(in srgb, var(--jam-color-fg-primary) 15%, var(--jam-color-surface-higher)) !important; color: var(--jam-color-fg-primary) !important; font-weight: 650; }',
            '[data-viewer-menu-item] { transition: background var(--jam-motion-fast) ease; }',
            '[data-viewer-menu-item]:not([aria-disabled="true"]):hover, [data-viewer-menu-item]:not([aria-disabled="true"]):focus-visible { background: color-mix(in srgb, var(--jam-color-fg-primary) 10%, var(--jam-color-surface-lower)); outline: none; }',
            '[data-viewer-menu-item][data-viewer-menu-active="true"] { background: color-mix(in srgb, var(--jam-color-fg-primary) 14%, var(--jam-color-surface-lower)); }',
            '[data-viewer-part="popup-body"] jam-button[aria-pressed="true"] { border-color: var(--jam-color-fg-primary) !important; background: color-mix(in srgb, var(--jam-color-fg-primary) 15%, var(--jam-color-surface-higher)) !important; color: var(--jam-color-fg-primary) !important; font-weight: 650; }'
        ].join('\n');
        this.root.appendChild(_style);
        this.depthStyle = _style;
    }
    ensurePopup() {
        if (this.popup && !this.popup.disposed) {
            return this.popup;
        }
        if (typeof globalThis.jam?.PapayaPopup !== 'function') {
            return null;
        }
        const _popup = new globalThis.jam.PapayaPopup({ removeOnHiding: false });
        _popup.setAttribute('jam-artifact-exclude', '');
        const _onHideStart = () => {
            if (this.syncingPopup) {
                return;
            }
            if (this.panelMode) {
                this.panelMode = null;
                this.popupAnchor = null;
                this.syncExpandedTriggers();
            }
        };
        globalThis.jam.bindEvent(_popup, 'hidestart', _onHideStart);
        this.restoreInput.push(() => globalThis.jam.unbindEvent(_popup, 'hidestart', _onHideStart));
        this.popup = _popup;
        this.popupContent = jame({
            type: 'container',
            styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:l)', 'shadow.l'],
            attrs: { 'data-viewer-part': 'popup-body', 'jam-artifact-exclude': '', role: 'region' },
            style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                padding: '0.75rem',
                boxSizing: 'border-box',
                maxHeight: 'min(32rem, calc(100vh - 6rem))',
                overflowY: 'auto',
                overflowX: 'hidden',
                minWidth: '14rem'
            },
            components: []
        });
        return _popup;
    }
    preservePopupDuring(fn) {
        const _mode = this.panelMode;
        const _hadAnchor = this.popupAnchor;
        const _wasSyncing = this.syncingPopup;
        this.syncingPopup = true;
        try {
            fn();
        } finally {
            this.syncingPopup = _wasSyncing;
        }
        if (_mode && this.panelMode === _mode && !_wasSyncing && !this.disposed) {
            const _anchorReplaced = Boolean(_hadAnchor && !_hadAnchor.isConnected);
            if (_anchorReplaced || !this.popup?.showing) {
                this.popupAnchor = null;
                this.renderPanel();
            }
        }
    }
    installSpotlights() {
        if (typeof globalThis.jam?.attachSpotlight !== 'function') {
            return;
        }
        for (const diagram of this.options.diagrams) {
            if (this.spotlights.has(diagram.id)) {
                continue;
            }
            const _canvas = this.root.querySelector(`[data-viewer-canvas="${CSS.escape(diagram.id)}"]`);
            if (!_canvas) {
                continue;
            }
            const _controller = globalThis.jam.attachSpotlight(_canvas, {
                selector: '[data-archify-node]',
                items: (host) => {
                    const _nodes = [...host.querySelectorAll('[data-archify-node]')];
                    const _labels = diagram.index.edges.map((edge) => this.edgeLabelEl(host, edge, diagram)).filter(Boolean);
                    return [..._nodes, ..._labels];
                },
                related: (focal, host) => {
                    const _elements = new Set();
                    const _lines = new Set();
                    for (const el of focal) {
                        const _id = el.dataset.archifyNode;
                        if (!_id) {
                            continue;
                        }
                        const _facts = diagram.index.direct(_id);
                        for (const peer of _facts.peers) {
                            const _peerEl = host.querySelector(`[data-archify-node="${CSS.escape(peer.id)}"]`);
                            if (_peerEl) {
                                _elements.add(_peerEl);
                            }
                        }
                        for (const edge of _facts.edges) {
                            const _line = lychee.get(host, edge.id);
                            if (_line) {
                                _lines.add(_line);
                            }
                            const _lbl = this.edgeLabelEl(host, edge, diagram);
                            if (_lbl) {
                                _elements.add(_lbl);
                            }
                        }
                    }
                    return { elements: _elements, lines: _lines };
                },
                dim: 0.14,
                locator: 'frame',
                locatorOptions: { width: 2, bias: 3, glow: 12, duration: 140 },
                canHover: () => !this.selection && !this.panelMode && this.playState === 'idle',
                onChange: ({ mode, focal }) => {
                    if (diagram !== this.diagram || this.disposed) {
                        return;
                    }
                    if (mode === 'hover' && focal.length === 1) {
                        const _id = focal[0].dataset.archifyNode;
                        const _meta = diagram.index.nodeById.get(_id);
                        if (_meta) {
                            const _facts = diagram.index.direct(_id);
                            this.status(`${this.w.intent} · ${_meta.label} · ${_facts.incoming.length} ← / ${_facts.outgoing.length} → / ${_facts.loops.length} ↺`);
                        }
                    }
                }
            });
            this.spotlights.set(diagram.id, _controller);
        }
    }
    mount() {
        this.installDepthStyles();
        this.ensurePopup();
        this.renderChrome();
        this.renderLegends();
        this.installSpotlights();
        if (this.showThemeToggle && typeof globalThis.jam?.bindEvent === 'function') {
            const _onDarkMode = () => {
                if (!this.disposed) {
                    this.renderToolbar();
                }
            };
            globalThis.jam.bindEvent(this.root, 'darkmodechange', _onDarkMode);
            this.restoreInput.push(() => globalThis.jam.unbindEvent(this.root, 'darkmodechange', _onDarkMode));
        }
        this.listen(document, 'keydown', (event) => {
            const _inPopup = this.popup?.contains(event.target);
            if (_inPopup || this.root.contains(event.target) || (event.target === document.body && document.querySelector('[data-archify-viewer]') === this.root)) {
                this.keydown(event);
            }
        });
        this.listen(this.root, 'click', (event) => this.click(event));
        this.listen(this.root, 'dblclick', (event) => this.dblclick(event));
        this.listen(this.root, 'pointerover', (event) => this.intentLegend(event));
        this.listen(this.root, 'pointerout', (event) => this.leaveLegendIntent(event));
        this.listen(document, 'visibilitychange', () => {
            if (document.hidden) {
                this.pause();
                this.stopAmbient();
            } else {
                this.syncAmbient();
            }
        });
        this.listen(window, 'beforeprint', () => {
            this.stop();
            this.stopAmbient();
        });
        this.listen(window, 'afterprint', () => this.syncAmbient());
        this.listen(window, 'hashchange', () => this.restoreLink());
        this.listen(window, 'popstate', () => this.restoreLink());
        this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
        if (this.reduced.matches) {
            this.motion = false;
        }
        this.listen(this.reduced, 'change', () => {
            if (this.reduced.matches) {
                this.stop();
                this.motion = false;
                this.stopAmbient();
                this.renderToolbar();
            }
        });
        this.observer = new ResizeObserver(() => this.scheduleGeometry());
        this.observer.observe(this.part('viewport'));
        for (const diagram of this.options.diagrams) {
            const _canvas = this.root.querySelector(`[data-viewer-canvas="${CSS.escape(diagram.id)}"]`);
            if (_canvas) {
                this.observer.observe(_canvas);
            }
        }
        this.applyPreset();
        this.ready = this.awaitLayout()
            .then(async () => {
                if (!this.abort.signal.aborted) {
                    this.installCameras();
                    await this.fit();
                    this.restoreLink();
                    this.syncAmbient();
                    this.status(this.w.ready);
                }
            })
            .catch((error) => {
                if (!this.abort.signal.aborted) {
                    this.status(localizeError(error, this.locale));
                }
            });
    }
    installCameras() {
        for (const canvas of this.root.querySelectorAll('[data-viewer-canvas]')) {
            const _camera = canvas.jampanzoom;
            if (!_camera || this.cameras.has(_camera)) {
                continue;
            }
            this.cameras.add(_camera);
            _camera.fitOnResize = true;
            const _onPanZoom = () => this.scheduleGeometry();
            if (typeof globalThis.jam?.bindEvent === 'function') {
                globalThis.jam.bindEvent(canvas, 'pannzoom', _onPanZoom);
                this.restoreInput.push(() => globalThis.jam.unbindEvent(canvas, 'pannzoom', _onPanZoom));
            }
            const _previous = _camera.start;
            const _start = (event) => {
                try {
                    _previous?.call(_camera, event);
                } finally {
                    this.pause();
                    this.preview = null;
                    this.paintSelection();
                }
            };
            _camera.start = _start;
            this.restoreInput.push(() => {
                if (_camera.start === _start) {
                    _camera.start = _previous;
                }
            });
        }
    }
    async awaitLayout() {
        await document.fonts.ready;
        const _start = performance.now();
        while (!this.abort.signal.aborted) {
            const _canvas = this.canvas;
            if (_canvas?.clientWidth > 0 && this.part('viewport').clientWidth > 0 && this.diagram.connections.every((edge) => lychee.get(_canvas, edge.id)?.path?.getAttribute('d') || _canvas.querySelector(`[jam-lychee-connection="${CSS.escape(edge.id)}"][d], [data-lychee-connection="${CSS.escape(edge.id)}"][d]`))) {
                return;
            }
            if (performance.now() - _start > 5000) {
                throw new Error('Native diagram geometry did not become ready.');
            }
            await new Promise(requestAnimationFrame);
        }
    }
    dispose() {
        if (this.disposed) {
            return;
        }
        this.disposed = true;
        this.stop();
        this.stopAmbient();
        this.cancelExports();
        this.abort.abort();
        this.observer?.disconnect();
        cancelAnimationFrame(this.frame);
        this.depthStyle?.remove();
        this.depthStyle = null;
        for (const spotlight of this.spotlights.values()) {
            spotlight.destroy();
        }
        this.spotlights.clear();
        this.restoreInput.forEach((restore) => restore());
        this.restoreInput = [];
        if (this.popup) {
            try {
                this.popup.hide(0);
                this.popup.destroy();
            } catch {}
            this.popup = null;
        }
        this.popupContent = null;
        this.popupAnchor = null;
        for (const url of this.urls) {
            URL.revokeObjectURL(url);
        }
        this.urls.clear();
        this.urlTimers.forEach(clearTimeout);
        this.urlTimers.clear();
        for (const diagram of this.options.diagrams) {
            const _canvas = this.root.querySelector(`[data-viewer-canvas="${CSS.escape(diagram.id)}"]`);
            if (_canvas) {
                pear.cancel(_canvas);
            }
        }
    }
    backTarget() {
        const _from = readValidatedFromParam();
        if (_from) {
            return _from;
        }
        if (this.diagram.parentHref) {
            try {
                return validateSameDirHref(this.diagram.parentHref, 'Parent diagram');
            } catch {
                return null;
            }
        }
        return null;
    }
    renderChrome() {
        this.preservePopupDuring(() => {
            const _backHost = this.part('back');
            if (_backHost) {
                const _back = this.backTarget();
                replace(
                    _backHost,
                    _back
                        ? [
                              button(
                                  `← ${this.w.back}`,
                                  () => {
                                      location.href = _back;
                                  },
                                  { 'data-viewer-back': _back }
                              )
                          ]
                        : []
                );
            }
            this.renderToolbar();
            replace(
                this.part('diagrams'),
                this.options.diagrams.map((diagram) => button(diagram.label, () => this.showDiagram(diagram.id), { 'aria-pressed': String(this.diagram.id === diagram.id) }))
            );
            this.renderDirector();
            this.renderNavigation();
        });
    }
    toggleMotion() {
        if (this.embedStatic || this.reduced?.matches) {
            this.motion = false;
            this.stop();
            this.stopAmbient();
            this.renderToolbar();
            return;
        }
        this.motion = !this.motion;
        this.writeMotionPref(this.motion);
        if (!this.motion) {
            this.stop();
            this.stopAmbient();
        } else {
            this.syncAmbient();
        }
        this.renderToolbar();
    }
    renderToolbar() {
        this.preservePopupDuring(() => {
            const _dark = jam.isDarkMode();
            const _presetLabel = presetMeta[this.preset]?.[this.locale]?.[0] || this.preset;
            replace(this.part('toolbar'), [
                ...(this.showThemeToggle
                    ? [
                          button(
                              `${_dark ? '☾' : '☀'} ${_dark ? this.w.dark : this.w.light}`,
                              () => {
                                  jam.setDarkMode(!jam.isDarkMode());
                                  this.renderToolbar();
                              },
                              { 'aria-label': `${this.w.theme} · ${_dark ? this.w.dark : this.w.light}`, 'aria-pressed': String(_dark), 'data-viewer-theme': '' }
                          )
                      ]
                    : []),
                button(`⊞ ${_presetLabel} ▾`, () => this.open('preset'), { 'aria-label': `${this.w.preset} · ${_presetLabel}`, 'aria-expanded': String(this.panelMode === 'preset'), 'data-viewer-trigger': 'preset' }),
                { ...button(`${this.motion ? '◉' : '○'} ${this.motion ? this.w.live : this.w.still}`, () => this.toggleMotion(), { 'aria-label': `${this.w.motion} · ${this.motion ? this.w.live : this.w.still}`, 'aria-pressed': String(this.motion), 'data-viewer-motion': '' }), disabled: this.embedStatic || !!this.reduced?.matches },
                button(`⛶ ${this.w.present}`, () => this.presentation(), { 'aria-label': this.w.present, 'aria-pressed': String(!!this.presenting) }),
                button(this.w.locale, () => {
                    this.locale = this.locale === 'en' ? 'zh-CN' : 'en';
                    this.root.lang = this.locale;
                    this.renderChrome();
                    this.renderLegends();
                    if (this.panelMode) {
                        this.renderPanel();
                    }
                }),
                button(`${this.w.export} ▾`, () => this.open('export'), { 'aria-label': this.w.export, 'aria-expanded': String(this.panelMode === 'export'), 'data-viewer-trigger': 'export' })
            ]);
        });
    }
    syncExpandedTriggers() {
        for (const name of ['path', 'map', 'lens', 'find', 'guide']) {
            this.part('navigation')
                ?.querySelector(`[data-viewer-tool="${name}"]`)
                ?.setAttribute('aria-expanded', String(this.panelMode === name));
        }
        for (const name of ['preset', 'export']) {
            this.part('toolbar')
                ?.querySelector(`[data-viewer-trigger="${name}"]`)
                ?.setAttribute('aria-expanded', String(this.panelMode === name));
        }
        this.part('director')
            ?.querySelector('[data-viewer-trigger="chapters"]')
            ?.setAttribute('aria-expanded', String(this.panelMode === 'chapters'));
    }
    depthForPercent(percent) {
        return percent >= 175 ? 'full' : percent < 45 ? 'map' : 'read';
    }
    renderNavigation() {
        this.preservePopupDuring(() => {
            const _snapshot = pear.getViewport(this.canvas);
            const _percent = Math.round((_snapshot?.scale ?? 1) * 100);
            const _depth = this.depthForPercent(_percent);
            const _icons = { path: '⤭', map: '◫', lens: '◎', find: '⌕', guide: '?' };
            replace(this.part('navigation'), [...['path', 'map', 'lens', 'find', 'guide'].map((name) => button(`${_icons[name]} ${this.w[name]}`, () => this.open(name), { 'aria-label': this.w[name], 'aria-expanded': String(this.panelMode === name), 'data-viewer-tool': name })), label('|', { opacity: 0.25, padding: '0 0.125rem', userSelect: 'none', pointerEvents: 'none' }), button('−', () => this.zoom(0.8), { 'aria-label': this.locale === 'zh-CN' ? '缩小' : 'Zoom out' }), button(`${_percent}% · ${_depth.toUpperCase()}`, () => this.fit(), { 'aria-label': this.w.fit, 'data-viewer-zoom': '' }), button('+', () => this.zoom(1.25), { 'aria-label': this.locale === 'zh-CN' ? '放大' : 'Zoom in' })]);
        });
    }
    legendEntries(diagram = this.diagram) {
        return diagram.index.legend(diagram.legend?.mode || 'auto', diagram.legend?.overrides || {});
    }
    legendCaption(entry, diagram = this.diagram) {
        const _override = diagram.legend?.overrides?.[entry.key]?.label;
        const _variants = { default: ['Relationship', '关系'], emphasis: ['Primary flow', '主要流程'], security: ['Security / policy', '安全 / 策略'], dashed: ['Optional / async', '可选 / 异步'], return: ['Return', '返回'] };
        return `${_override || (entry.category === 'node' ? roleLabel(entry.key, this.locale) : _variants[entry.key]?.[this.locale === 'zh-CN' ? 1 : 0] || entry.label)} · ${entry.count}`;
    }
    legendStyle() {
        return { position: 'absolute', left: '1.75rem', bottom: '1.125rem', gap: '0.5rem', maxWidth: 'calc(100% - 3.5rem)', fontSize: '0.8125rem', zIndex: 3 };
    }
    exportLegend() {
        const _entries = this.legendEntries();
        return _entries.length ? [row([label(this.w.legend, { fontSize: '0.6875rem', textTransform: 'uppercase', opacity: 0.65 }), ..._entries.map((entry) => label(this.legendCaption(entry), { fontSize: '0.75rem', padding: '0.3125rem 0.625rem' }))], this.legendStyle())] : [];
    }
    renderLegends() {
        for (const diagram of this.options.diagrams) {
            const _canvas = this.root.querySelector(`[data-viewer-canvas="${CSS.escape(diagram.id)}"]`);
            let _legend = _canvas.querySelector('[data-viewer-legend]');
            if (!_legend) {
                _legend = jame(row([], this.legendStyle(), { 'data-viewer-legend': '' }));
                _canvas.append(_legend);
            }
            const _entries = this.legendEntries(diagram);
            replace(_legend, _entries.length ? [label(this.w.legend, { fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '.08em', opacity: 0.65 }), ..._entries.map((entry) => (entry.interactive ? button(this.legendCaption(entry, diagram), () => this.toggleLens(entry.key), { 'data-legend-kind': entry.key, 'aria-pressed': String(this.lensKinds.includes(entry.key)) }) : label(this.legendCaption(entry, diagram), { fontSize: '0.75rem' })))] : []);
        }
    }
    async showDiagram(id) {
        const _diagram = this.options.diagrams.find((diagram) => diagram.id === id);
        if (!_diagram || _diagram === this.diagram) {
            return;
        }
        this.stop();
        this.stopAmbient();
        this.cancelExports();
        this.spotlights.get(this.diagram.id)?.unlock();
        pear.cancel(this.canvas);
        this.diagram = _diagram;
        this.selection = this.preview = null;
        this.lensKinds = [];
        this.routeSource = null;
        this.chapter = this.beat = 0;
        this.close();
        for (const canvas of this.root.querySelectorAll('[data-viewer-canvas]')) {
            canvas.style.display = canvas.dataset.viewerCanvas === id ? 'block' : 'none';
        }
        this.renderChrome();
        replace(this.part('supporting'), [...this.options.supporting, ...(this.diagram.supporting || [])]);
        await this.awaitLayout();
        this.installCameras();
        this.installSpotlights();
        if (this.diagram === _diagram && !this.abort.signal.aborted) {
            await this.fit();
            this.writeLink();
            this.syncAmbient();
        }
    }
    async fit() {
        await pear.fit(this.canvas, undefined, { padding: 22, duration: 0 });
        this.updateReadingDepth(Math.round((pear.getViewport(this.canvas)?.scale ?? 1) * 100));
        this.scheduleGeometry();
    }
    async zoom(factor) {
        this.pause();
        await pear.zoom(this.canvas, (pear.getViewport(this.canvas)?.scale ?? 1) * factor, 0);
        this.updateReadingDepth(Math.round((pear.getViewport(this.canvas)?.scale ?? 1) * 100));
        this.scheduleGeometry();
    }
    updateReadingDepth(percent) {
        const _depth = this.depthForPercent(percent);
        this.readingDepth = _depth;
        if (this.canvas) {
            this.canvas.dataset.readingDepth = _depth;
        }
        this.root.dataset.readingDepth = _depth;
        return _depth;
    }
    stopAmbient() {
        for (const handle of this.ambientHandles) {
            handle.cancel();
        }
        this.ambientHandles = [];
    }
    planAmbientRelay() {
        const _edges = this.index.edges;
        const _records = [];
        for (let i = 0; i < _edges.length; i++) {
            const _edge = _edges[i];
            const _line = lychee.get(this.canvas, _edge.id);
            if (!_line || typeof _line.play !== 'function') {
                continue;
            }
            let _len = 240;
            try {
                const _measured = _line.path?.getTotalLength?.();
                if (Number.isFinite(_measured) && _measured > 0) {
                    _len = _measured;
                }
            } catch {}
            const _travel = Math.min(1050, Math.max(460, Math.round((_len / 340) * 1000)));
            _records.push({ index: i, edge: _edge, line: _line, from: _edge.from, to: _edge.to, travel: _travel, depart: 0 });
        }
        if (!_records.length) {
            return { records: [], cycle: 5400 };
        }
        const _handoff = 120;
        if (this.diagram.type === 'sequence') {
            let _clock = 0;
            for (const rec of _records) {
                rec.depart = _clock;
                _clock += rec.travel + _handoff;
            }
        } else {
            const _arrive = new Map();
            const _seeded = new Set();
            const _targets = new Set(_records.filter((r) => r.from !== r.to).map((r) => r.to));
            const _seed = (id) => {
                if (!_arrive.has(id)) {
                    _arrive.set(id, 0);
                    _seeded.add(id);
                }
            };
            const _relax = () => {
                for (let pass = 0; pass < _records.length; pass++) {
                    let _changed = false;
                    for (const rec of _records) {
                        if (!_arrive.has(rec.from)) {
                            continue;
                        }
                        const _depart = _arrive.get(rec.from) + (_seeded.has(rec.from) ? 0 : _handoff);
                        const _land = _depart + rec.travel;
                        if (!_arrive.has(rec.to) || _land < _arrive.get(rec.to)) {
                            _arrive.set(rec.to, _land);
                            _changed = true;
                        }
                    }
                    if (!_changed) {
                        break;
                    }
                }
            };
            for (const rec of _records) {
                if (!_targets.has(rec.from)) {
                    _seed(rec.from);
                }
            }
            _relax();
            for (const rec of _records) {
                if (!_arrive.has(rec.from)) {
                    _seed(rec.from);
                    _relax();
                }
            }
            for (const rec of _records) {
                rec.depart = (_arrive.get(rec.from) ?? 0) + (_seeded.has(rec.from) ? 0 : _handoff);
            }
        }
        let _span = _records.reduce((max, rec) => Math.max(max, rec.depart + rec.travel), 0);
        const _maxSpan = 5200;
        if (_span > _maxSpan) {
            const _scale = _maxSpan / _span;
            for (const rec of _records) {
                rec.depart = Math.round(rec.depart * _scale);
                rec.travel = Math.max(320, Math.round(rec.travel * _scale));
            }
            _span = _maxSpan;
        }
        const _cycle = Math.max(5400, Math.round(_span + 1200));
        return { records: _records, cycle: _cycle };
    }
    syncAmbient() {
        const _eligible = this.motion && !this.embedStatic && !this.reduced?.matches && !document.hidden && this.playState === 'idle' && !this.selection && !this.disposed && this.index.edges.length > 0;
        if (!_eligible) {
            this.stopAmbient();
            return;
        }
        this.ambientHandles = this.ambientHandles.filter((h) => h && h.state === 'running');
        if (this.ambientHandles.length) {
            return;
        }
        const { records: _records, cycle: _cycle } = this.planAmbientRelay();
        for (const rec of _records) {
            try {
                const _handle = rec.line.play({
                    effect: 'comet',
                    loop: true,
                    duration: rec.travel,
                    delay: rec.depart,
                    cycleDuration: _cycle,
                    glow: true,
                    arrivalPulse: true,
                    targetImpact: true
                });
                this.ambientHandles.push(_handle);
            } catch {}
        }
    }
    scheduleGeometry() {
        if (this.frame) {
            return;
        }
        this.frame = requestAnimationFrame(() => {
            this.frame = 0;
            if (this.abort.signal.aborted) {
                return;
            }
            const _percent = Math.round((pear.getViewport(this.canvas)?.scale ?? 1) * 100);
            const _depth = this.updateReadingDepth(_percent);
            const _zoom = this.part('navigation')?.querySelector('[data-viewer-zoom]');
            if (_zoom) {
                _zoom.cap = `${_percent}% · ${_depth.toUpperCase()}`;
            }
            if (this.panelMode === 'map') {
                this.renderMap();
            }
            if ((this.panelMode === 'passport' || this.panelMode === 'relation') && this.popup?.showing) {
                this.popup.moveToTarget();
            }
        });
    }
    applyPreset() {
        this.root.dataset.preset = this.preset;
        const _style = presetStyle(this.preset);
        const _stage = this.part('stage');
        if (_stage) {
            Object.assign(_stage.style, _style);
        }
        this.renderToolbar();
    }
    presentation() {
        this.presenting = !this.presenting;
        this.part('supporting').style.display = this.presenting ? 'none' : 'flex';
        this.part('diagrams').style.display = this.presenting ? 'none' : 'flex';
        this.part('stage').style.height = this.presenting ? 'calc(100vh - 8.5rem)' : 'max(36rem, calc(100vh - 11.75rem))';
        this.renderToolbar();
        this.fit();
    }
    navigateDrilldown(href) {
        const _safe = validateSameDirHref(href, 'Drilldown link');
        const _currentFile = location.pathname.split('/').pop();
        const _target = new URL(_safe, location.href);
        if (_currentFile && /^[A-Za-z0-9][A-Za-z0-9._-]*\.html$/i.test(_currentFile) && !_target.searchParams.has('from')) {
            _target.searchParams.set('from', _currentFile);
        }
        location.href = _target.href;
    }
    click(event) {
        const _nodeEl = event.target.closest('[data-archify-node]');
        if (_nodeEl && this.canvas?.contains(_nodeEl)) {
            const _id = _nodeEl.dataset.archifyNode;
            const _node = this.index.nodeById.get(_id);
            const _drills = _node?.drilldowns;
            if (_drills?.length === 1 && !event.altKey) {
                this.navigateDrilldown(_drills[0].href);
                return;
            }
            if (_drills?.length > 1 && (event.ctrlKey || event.metaKey)) {
                this.navigateDrilldown(_drills[0].href);
                return;
            }
            this.focus(_id);
        } else if (event.target === this.canvas || event.target === this.part('viewport')) {
            this.close();
            this.clear();
        }
    }
    dblclick(event) {
        const _nodeEl = event.target.closest('[data-archify-node]');
        if (_nodeEl && this.canvas?.contains(_nodeEl)) {
            const _drills = this.index.nodeById.get(_nodeEl.dataset.archifyNode)?.drilldowns;
            if (_drills?.length > 1) {
                this.navigateDrilldown(_drills[0].href);
            }
        }
    }
    intentLegend(event) {
        if (this.selection || this.panelMode || this.playState !== 'idle' || event.buttons || (event.pointerType && event.pointerType !== 'mouse')) {
            return;
        }
        const _kind = event.target.closest('[data-legend-kind]');
        if (_kind) {
            this.preview = { type: 'lens', ...this.index.lens([_kind.dataset.legendKind]) };
            this.paintSelection();
        }
    }
    leaveLegendIntent(event) {
        const _host = event.target.closest('[data-legend-kind]');
        if (_host && !_host.contains(event.relatedTarget)) {
            this.preview = null;
            this.paintSelection();
        }
    }
    focus(id, locate = true) {
        const _node = this.index.nodeById.get(id);
        if (!_node) {
            return;
        }
        if (!this.popup?.contains(document.activeElement)) {
            this.trigger = this.node(id) || document.activeElement;
            this.triggerMode = null;
        }
        this.stop();
        this.preview = null;
        this.selection = { type: 'focus', id, nodeIds: [id], edgeIds: [] };
        this.panelMode = 'passport';
        this.paintSelection();
        this.renderPanel();
        if (locate) {
            pear.locate(this.node(id), Math.max(1, pear.getViewport(this.canvas)?.scale ?? 1), 180);
        }
        this.writeLink();
    }
    relationship(id) {
        const _edge = this.index.edgeById.get(id);
        if (!_edge) {
            return;
        }
        if (!this.popup?.contains(document.activeElement)) {
            this.trigger = document.activeElement;
            this.triggerMode = null;
        } else if (!this.trigger?.isConnected) {
            this.trigger = this.node(_edge.from);
            this.triggerMode = null;
        }
        this.stop();
        this.selection = { type: 'relation', id, nodeIds: [_edge.from, _edge.to], edgeIds: [id] };
        this.panelMode = 'relation';
        this.paintSelection();
        this.renderPanel();
        this.writeLink();
    }
    clear() {
        this.stop();
        this.selection = this.preview = null;
        this.lensKinds = [];
        this.routeSource = null;
        this.paintSelection();
        this.renderLegends();
        this.writeLink();
    }
    open(mode) {
        this.trigger = document.activeElement;
        this.triggerLabel = this.trigger?.getAttribute('aria-label');
        this.triggerMode = mode;
        this.preview = null;
        this.panelMode = this.panelMode === mode ? null : mode;
        this.renderPanel();
        this.syncExpandedTriggers();
        if (this.panelMode === 'find') {
            setTimeout(() => this.popupContent?.querySelector('jam-input')?.focus(), 20);
        } else if (['preset', 'export', 'guide'].includes(this.panelMode)) {
            setTimeout(() => this.popupContent?.querySelector('[data-viewer-menu-item], jam-button')?.focus(), 20);
        }
    }
    close(restoreFocus = false) {
        this.panelMode = null;
        this.popupAnchor = null;
        this.syncingPopup = true;
        try {
            if (this.popup?.showing) {
                this.popup.hide(0);
            }
        } finally {
            this.syncingPopup = false;
        }
        this.syncExpandedTriggers();
        if (restoreFocus) {
            const _trigger = this.trigger?.isConnected ? this.trigger : this.root.querySelector(`[data-viewer-tool="${CSS.escape(this.triggerMode || '')}"], [data-viewer-trigger="${CSS.escape(this.triggerMode || '')}"]`) || (this.triggerLabel ? this.root.querySelector(`jam-button[aria-label="${CSS.escape(this.triggerLabel)}"]`) : null);
            _trigger?.focus();
        }
    }
    popupAnchorFor(mode) {
        if (mode === 'export' || mode === 'preset') {
            return this.part('toolbar')?.querySelector(`[data-viewer-trigger="${mode}"]`) || this.part('toolbar');
        }
        if (mode === 'chapters') {
            return this.part('director')?.querySelector('[data-viewer-trigger="chapters"]') || this.part('director');
        }
        if (['path', 'map', 'lens', 'find', 'guide'].includes(mode)) {
            return this.part('navigation')?.querySelector(`[data-viewer-tool="${mode}"]`) || this.part('navigation');
        }
        if (mode === 'passport' && this.selection?.id) {
            return this.node(this.selection.id) || this.part('stage');
        }
        if (mode === 'relation' && this.selection?.id) {
            const _edge = this.index.edgeById.get(this.selection.id);
            return (_edge ? this.node(_edge.from) : null) || this.part('stage');
        }
        return this.part('stage');
    }
    popupOptionFor(mode) {
        if (mode === 'export' || mode === 'preset' || mode === 'chapters') {
            return {
                type: 'dropDown',
                position: 'bottom',
                align: mode === 'chapters' ? ['left'] : ['right'],
                alignWithCursor: false,
                arrowAlignWithCursor: false,
                showArrow: false,
                bias: 6,
                edgePadding: 10,
                autoFlip: true,
                clickElsewhere2Hide: true,
                stay: true,
                showDelay: 0
            };
        }
        if (mode === 'passport' || mode === 'relation') {
            return {
                type: 'default',
                position: 'right',
                align: ['top'],
                alignWithCursor: false,
                arrowAlignWithCursor: false,
                showArrow: true,
                bias: 10,
                edgePadding: 12,
                moreSteady: true,
                autoFlip: true,
                clickElsewhere2Hide: true,
                stay: true,
                showDelay: 0
            };
        }
        return {
            type: 'default',
            position: 'top',
            align: ['right'],
            alignWithCursor: false,
            arrowAlignWithCursor: false,
            showArrow: false,
            bias: 10,
            edgePadding: 12,
            moreSteady: true,
            autoFlip: true,
            clickElsewhere2Hide: true,
            stay: true,
            showDelay: 0
        };
    }
    panel(title, components, { width = 'min(22rem, calc(100vw - 2rem))', compact = false } = {}) {
        const _popup = this.ensurePopup();
        const _body = this.popupContent;
        if (!_popup || !_body) {
            return;
        }
        _body.style.width = width;
        _body.style.padding = compact ? '0.5rem' : '0.875rem';
        _body.setAttribute('aria-label', title);
        const _header = compact ? [] : [row([label(title, { fontSize: '0.9375rem', fontWeight: 650, flex: '1', minWidth: '0' }), button('×', () => this.close(true), { 'aria-label': this.w.close }, { minHeight: '1.625rem', padding: '0.125rem 0.5rem' })], { flexWrap: 'nowrap', justifyContent: 'space-between', paddingBottom: '0.125rem' })];
        replace(_body, [..._header, ...components]);
        const _anchor = this.popupAnchorFor(this.panelMode);
        if (!_anchor) {
            return;
        }
        const _sameAnchor = _popup.showing && this.popupAnchor === _anchor;
        this.popupAnchor = _anchor;
        if (_sameAnchor) {
            _popup.moveToTarget();
            return;
        }
        this.syncingPopup = true;
        try {
            _popup.show(_anchor, _body, { ...this.popupOptionFor(this.panelMode), noFlash: _popup.showing });
        } finally {
            this.syncingPopup = false;
        }
    }
    renderPanel() {
        this.syncExpandedTriggers();
        if (!this.panelMode) {
            this.close();
            return;
        }
        switch (this.panelMode) {
            case 'find':
                this.renderFinder();
                break;
            case 'passport':
                this.renderPassport();
                break;
            case 'relation':
                this.renderRelationship();
                break;
            case 'path':
                this.renderRoute();
                break;
            case 'lens':
                this.renderLens();
                break;
            case 'map':
                this.panel(this.w.map, [box([], { position: 'relative', display: 'block', height: '11.25rem', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', borderRadius: 'var(--jam-border-radius-s)', overflow: 'hidden', background: 'var(--jam-color-surface-lower)' }, { 'data-viewer-radar': '', tabindex: '0', 'aria-label': this.w.map })]);
                this.setupMap();
                this.renderMap();
                break;
            case 'preset':
                this.renderPresetMenu();
                break;
            case 'chapters':
                this.renderChaptersMenu();
                break;
            case 'guide':
                this.renderGuide();
                break;
            case 'export':
                this.renderExport();
                break;
        }
    }
    renderPresetMenu() {
        this.panel(
            this.w.preset,
            [
                menuSection(
                    this.w.preset,
                    presets.map((preset) => {
                        const [_name, _hint] = presetMeta[preset]?.[this.locale] || [preset, ''];
                        return menuItem({
                            title: _name,
                            hint: _hint,
                            active: this.preset === preset,
                            action: () => {
                                this.preset = preset;
                                this.applyPreset();
                                this.renderPanel();
                            },
                            attrs: { 'data-preset-option': preset }
                        });
                    })
                )
            ],
            { width: '16.5rem', compact: true }
        );
    }
    renderChaptersMenu() {
        const _chapters = this.index.chapters;
        this.panel(
            this.w.chapters,
            [
                menuSection(
                    this.w.chapters,
                    _chapters.map((chapter, i) =>
                        menuItem({
                            title: `${String(i + 1).padStart(2, '0')} ${chapter.label}`,
                            hint: chapter.note || `${chapter.stops.length} stops`,
                            active: i === this.chapter,
                            action: () => this.chooseChapter(i),
                            attrs: { 'data-chapter-option': chapter.id }
                        })
                    )
                )
            ],
            { width: '21rem', compact: true }
        );
    }
    renderGuide() {
        const _zh = this.locale === 'zh-CN';
        const _quick = [
            ['01', this.w.find, '/', () => this.open('find')],
            ['02', this.w.path, 'R', () => this.open('path')],
            ['03', this.w.lens, 'L', () => this.open('lens')],
            ['04', this.w.map, 'M', () => this.open('map')],
            [
                '05',
                this.w.fit,
                '0',
                () => {
                    this.close();
                    this.fit();
                }
            ]
        ];
        const _shortcutRows = [['P', _zh ? '播放 / 暂停导览' : 'Play / pause walkthrough'], ['[ / ]', _zh ? '切换上一章 / 下一章' : 'Previous / next chapter'], ['F', _zh ? '演示模式' : 'Presentation mode'], ['S', _zh ? '切换画布风格' : 'Canvas preset menu'], ...(this.showThemeToggle ? [['T', _zh ? '切换深浅主题' : 'Toggle light / dark']] : []), ['E', _zh ? '导出菜单' : 'Export menu'], ['+ / −', _zh ? '放大 / 缩小' : 'Zoom in / out'], ['Esc', _zh ? '关闭弹窗 / 清除选择' : 'Close popup / clear selection']];
        this.panel(this.w.guide, [
            label(_zh ? '触控板滚动平移、捏合缩放；鼠标拖动平移、滚轮缩放。' : 'Touchpad: scroll to pan, pinch to zoom. Mouse: drag to pan, wheel to zoom.', { fontSize: '0.72rem', opacity: 0.78 }),
            menuSection(
                this.w.quickActions,
                _quick.map(([num, title, key, action]) => {
                    const _item = menuItem({ title: `${num}  ${title}`, badge: key, action });
                    _item.style.padding = '0.28rem 0.5rem';
                    return _item;
                })
            ),
            box([label(this.w.shortcuts, { fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--jam-color-fg-muted)', padding: '0.125rem 0.25rem 0' }), ..._shortcutRows.map(([key, desc]) => row([label(desc, { fontSize: '0.72rem', flex: '1', opacity: 0.85 }), kbdBadge(key)], { justifyContent: 'space-between', flexWrap: 'nowrap', padding: '0.0625rem 0.25rem' }))], { gap: '0.125rem', borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)', paddingTop: '0.3125rem' })
        ]);
    }
    renderFinder() {
        const _controller = this;
        this.panel(this.w.find, [
            {
                type: 'input-search',
                value: this.query,
                placeholder: this.w.search,
                attrs: { 'aria-label': this.w.find },
                oninput() {
                    _controller.query = this.getContent();
                    _controller.renderResults();
                },
                onvaluechange() {
                    _controller.query = String(this.value ?? '');
                    _controller.renderResults();
                }
            },
            box([], { gap: '0.1875rem' }, { 'data-viewer-results': '' })
        ]);
        this.renderResults();
    }
    renderResults() {
        const _results = this.popupContent?.querySelector('[data-viewer-results]');
        if (!_results) {
            return;
        }
        const _nodes = this.index.search(this.query);
        replace(
            _results,
            _nodes.length
                ? _nodes.map((node) =>
                      menuItem({
                          title: node.label,
                          hint: roleLabel(node.kind, this.locale),
                          action: () => this.focus(node.id),
                          attrs: { 'data-search-result': node.id }
                      })
                  )
                : [label(this.w.empty, { fontSize: '0.8125rem', opacity: 0.7, padding: '0.25rem 0.5rem' })]
        );
    }
    edgeButton(edge) {
        return menuItem({
            title: `${this.index.nodeById.get(edge.from).label} → ${this.index.nodeById.get(edge.to).label}`,
            hint: edge.label || edge.id,
            action: () => this.relationship(edge.id)
        });
    }
    renderPassport() {
        const _id = this.selection?.id;
        const _node = this.index.nodeById.get(_id);
        if (!_node) {
            this.close();
            return;
        }
        const _direct = this.index.direct(_id);
        const _repo = this.diagram.repository;
        const _renderSource = (source) => {
            const _text = `${source.label ? source.label + ' · ' : ''}${source.path}${source.line ? ':' + source.line + (source.endLine ? '–' + source.endLine : '') : ''}`;
            const _href = formatProviderSourceUrl(_repo, source);
            if (_href) {
                return row([kbdBadge('SRC'), button(`${_text} ↗`, () => window.open(_href, '_blank', 'noopener,noreferrer'), { 'data-source-link': _href })], { gap: '0.375rem', flexWrap: 'nowrap' });
            }
            return row([kbdBadge('SRC'), label(_text, { fontSize: '0.75rem', overflowWrap: 'anywhere', flex: '1' })], { gap: '0.375rem', flexWrap: 'nowrap' });
        };
        this.panel(_node.label, [
            label(`${roleLabel(_node.kind, this.locale)} · ${_node.id}${_node.change ? ` · ${roleLabel(_node.change, this.locale)}` : ''}`, { fontSize: '0.75rem', opacity: 0.7 }),
            ...(_node.detail ? [label(_node.detail, { fontSize: '0.8125rem' })] : []),
            ...(_node.explanation ? [box([label(this.w.explain, { fontSize: '0.75rem', fontWeight: 650 }), label(_node.explanation, { fontSize: '0.8125rem', lineHeight: 1.55 })], { padding: '0.625rem 0.75rem', borderRadius: 'var(--jam-border-radius-m)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', background: 'var(--jam-color-surface-lower)', gap: '0.25rem' }, { 'data-viewer-explanation': '' })] : []),
            ...(Array.isArray(_node.attributes) && _node.attributes.length ? [label(this.w.attributes, { fontSize: '0.75rem', fontWeight: 650 }), ..._node.attributes.map((attr) => label(typeof attr === 'string' ? attr : `${attr.name}: ${attr.type || ''}${attr.key ? ` [${Array.isArray(attr.key) ? attr.key.join(',') : attr.key}]` : ''}${attr.references ? ` → ${attr.references}` : ''}${attr.previousType ? ` (was ${attr.previousType})` : ''}`, { fontSize: '0.75rem', fontFamily: 'var(--jam-typography-font-family-mono)' }))] : []),
            ...(Array.isArray(_node.methods) && _node.methods.length ? [label(this.w.methods, { fontSize: '0.75rem', fontWeight: 650 }), ..._node.methods.map((m) => label(typeof m === 'string' ? m : `${m.visibility || ''} ${m.name}(${m.params || ''})${m.returns ? ': ' + m.returns : ''}`.trim(), { fontSize: '0.75rem', fontFamily: 'var(--jam-typography-font-family-mono)' }))] : []),
            ...['context', 'tag', 'brand'].filter((key) => _node[key]).map((key) => label(`${this.w[key]} · ${typeof _node[key] === 'string' ? _node[key] : _node[key].label || _node[key].name || JSON.stringify(_node[key])}`, { fontSize: '0.75rem', overflowWrap: 'anywhere' })),
            ...(_node.drilldowns?.length ? [label(this.w.drilldown, { fontSize: '0.75rem', fontWeight: 650 }), ..._node.drilldowns.map((target) => button(`${target.label} ↗`, () => this.navigateDrilldown(target.href), { 'data-drilldown-href': target.href }))] : []),
            ...(Array.isArray(_node.evidence) && _node.evidence.length ? [label(`${this.w.evidence}${_repo?.linkMode === 'local-only' ? ` · ${this.w.localOnly}` : ''}`, { fontSize: '0.75rem', fontWeight: 650 }), ..._node.evidence.map(_renderSource)] : []),
            row([button(this.w.upstream, () => this.reach('upstream')), button(this.w.downstream, () => this.reach('downstream')), button(this.w.copy, () => this.copyLink())]),
            label(`${this.w.relationships} · ${_direct.incoming.length} ← / ${_direct.outgoing.length} → / ${_direct.loops.length} ↺`, { fontSize: '0.75rem', fontWeight: 650 }),
            ..._direct.edges.map((edge) => this.edgeButton(edge)),
            ...(this.selection.type === 'reach' ? [label(`${this.w.reach} · ${this.selection.nodeIds.length} ${this.w.selected}`, { fontSize: '0.75rem', fontWeight: 650 }), row(this.selection.nodeIds.map((id) => button(this.index.nodeById.get(id).label, () => this.focus(id))))] : [])
        ]);
    }
    reach(direction) {
        if (!this.selection?.id) {
            return;
        }
        this.selection = { type: 'reach', id: this.selection.id, ...this.index.reach(this.selection.id, direction) };
        this.paintSelection();
        this.renderPassport();
        this.writeLink();
    }
    renderRelationship() {
        const _edge = this.index.edgeById.get(this.selection?.id);
        if (!_edge) {
            this.close();
            return;
        }
        const _payload = _edge.payload;
        const _payloadBlocks = [];
        if (_payload) {
            _payloadBlocks.push(label(`${this.w.payload}${_payload.contentType ? ` · ${_payload.contentType}` : ''}`, { fontSize: '0.75rem', fontWeight: 650 }));
            if (_payload.summary) {
                _payloadBlocks.push(label(_payload.summary, { fontSize: '0.75rem', opacity: 0.82 }));
            }
            if (_payload.before !== undefined) {
                _payloadBlocks.push(label(`${this.w.before}:\n${typeof _payload.before === 'string' ? _payload.before : JSON.stringify(_payload.before, null, 2)}`, { fontSize: '0.6875rem', fontFamily: 'var(--jam-typography-font-family-mono)', padding: '0.5rem', borderRadius: 'var(--jam-border-radius-s)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }));
            }
            if (_payload.after !== undefined) {
                _payloadBlocks.push(label(`${this.w.after}:\n${typeof _payload.after === 'string' ? _payload.after : JSON.stringify(_payload.after, null, 2)}`, { fontSize: '0.6875rem', fontFamily: 'var(--jam-typography-font-family-mono)', padding: '0.5rem', borderRadius: 'var(--jam-border-radius-s)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }));
            }
            if (_payload.sample !== undefined) {
                _payloadBlocks.push(label(`${this.w.sample}:\n${typeof _payload.sample === 'string' ? _payload.sample : JSON.stringify(_payload.sample, null, 2)}`, { fontSize: '0.6875rem', fontFamily: 'var(--jam-typography-font-family-mono)', padding: '0.5rem', borderRadius: 'var(--jam-border-radius-s)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }));
            }
        }
        this.panel(_edge.label || _edge.id, [label(`${_edge.id}${_edge.change ? ` · ${roleLabel(_edge.change, this.locale)}` : ''}${_edge.cardinality ? ` · ${_edge.cardinality}` : ''}`, { fontSize: '0.75rem', opacity: 0.7 }), row([button(this.index.nodeById.get(_edge.from).label, () => this.focus(_edge.from)), label('→', { opacity: 0.6 }), button(this.index.nodeById.get(_edge.to).label, () => this.focus(_edge.to))]), ..._payloadBlocks, row([button(`▶ ${this.w.play}`, () => this.playRelationship(_edge)), button(this.w.copy, () => this.copyLink())])]);
    }
    toggleLens(kind) {
        this.stop();
        this.lensKinds = this.lensKinds.includes(kind) ? this.lensKinds.filter((entry) => entry !== kind) : [...this.lensKinds.slice(-1), kind];
        this.selection = this.lensKinds.length ? { type: 'lens', ...this.index.lens(this.lensKinds) } : null;
        this.panelMode = 'lens';
        this.renderLegends();
        this.paintSelection();
        this.renderPanel();
        this.writeLink();
    }
    renderLens() {
        if (this.diagram.type === 'sequence') {
            this.panel(this.w.lens, [label(this.locale === 'zh-CN' ? '时序图的图例描述消息类型，不提供参与者角色筛选。' : 'Sequence legends describe message variants; participant role filtering is not available.', { fontSize: '0.8125rem' })]);
            return;
        }
        const _kinds = [...new Set(this.index.nodes.map((node) => node.kind).filter(Boolean))];
        const _selection = this.selection?.type === 'lens' ? this.selection : null;
        this.panel(this.w.lens, [
            label(this.locale === 'zh-CN' ? '选择一类查看相邻关系；选择两类只查看它们之间的直接连接。' : 'Choose one type for touching relationships, or two types for direct connections between them.', { fontSize: '0.75rem', opacity: 0.78 }),
            row(_kinds.map((kind) => button(roleLabel(kind, this.locale), () => this.toggleLens(kind), { 'aria-pressed': String(this.lensKinds.includes(kind)) }))),
            ...(_selection ? [label(this.locale === 'zh-CN' ? `${_selection.nodes.length} 个节点 · ${_selection.edges.length} 条关系` : `${_selection.nodes.length} nodes · ${_selection.edges.length} relationships`, { fontSize: '0.75rem', fontWeight: 650 }), ..._selection.directions.map((direction) => label(`${roleLabel(direction.from, this.locale)} → ${roleLabel(direction.to, this.locale)} · ${direction.count}`, { fontSize: '0.75rem', opacity: 0.8 })), ..._selection.edges.map((edge) => this.edgeButton(edge)), button(this.w.copy, () => this.copyLink())] : []),
            button(this.w.clear, () => {
                this.clear();
                this.renderLens();
            })
        ]);
    }
    renderRoute() {
        const _route = this.selection?.type === 'route' ? this.selection : null;
        const _reachable = this.routeSource ? this.index.reach(this.routeSource, 'downstream').nodeIds : [];
        this.panel(this.w.route, [
            label(this.w.routePick, { fontSize: '0.75rem', opacity: 0.78 }),
            label(`${this.w.source} · ${this.routeSource ? this.index.nodeById.get(this.routeSource).label : '—'}`, { fontSize: '0.75rem', fontWeight: 650 }),
            row(
                this.index.nodes.map((node) =>
                    button(
                        node.label,
                        () => {
                            this.routeSource = node.id;
                            this.selection = null;
                            this.stop();
                            this.paintSelection();
                            this.renderRoute();
                        },
                        { 'aria-pressed': String(this.routeSource === node.id) }
                    )
                )
            ),
            ...(this.routeSource ? [label(this.w.target, { fontSize: '0.75rem', fontWeight: 650 }), row(_reachable.filter((id) => id !== this.routeSource).map((id) => button(this.index.nodeById.get(id).label, () => this.chooseRoute(this.routeSource, id))))] : []),
            ...(_route
                ? [
                      label(`${_route.nodeIds.map((id) => this.index.nodeById.get(id).label).join(' → ')}`, { fontSize: '0.8125rem', fontWeight: 600 }),
                      ..._route.edges.map((edge) => this.edgeButton(edge)),
                      row([
                          button(this.playState === 'paused' ? this.w.resume : this.w.play, () => this.playRoute()),
                          button(this.w.pause, () => this.pause()),
                          button(this.w.replay, () => {
                              this.stop();
                              this.playRoute();
                          }),
                          button(this.w.copy, () => this.copyLink())
                      ])
                  ]
                : this.routeSource && _reachable.length <= 1
                  ? [label(this.w.noRoute, { fontSize: '0.8125rem' })]
                  : []),
            button(this.w.clear, () => {
                this.clear();
                this.renderRoute();
            })
        ]);
    }
    chooseRoute(source, target) {
        this.stop();
        const _route = this.index.route(source, target);
        this.selection = _route ? { type: 'route', ..._route } : null;
        this.routeSource = source;
        this.panelMode = 'path';
        this.paintSelection();
        this.renderPanel();
        this.status(_route ? _route.edgeIds.join(' → ') : this.w.noRoute);
        this.writeLink();
    }
    paintSelection() {
        const _canvas = this.canvas;
        const _active = this.selection || this.preview;
        const _spotlight = this.spotlights.get(this.diagram.id);
        const _focalIds = [...new Set(_active?.nodeIds || [])];
        const _peerIds = [...new Set(_active?.peerIds || [])];
        const _selectedSet = new Set([..._focalIds, ..._peerIds]);

        if (_canvas) {
            for (const el of _canvas.querySelectorAll('[data-archify-node]')) {
                if (_selectedSet.has(el.dataset.archifyNode)) {
                    el.dataset.archifySelected = 'true';
                } else {
                    delete el.dataset.archifySelected;
                }
            }
        }

        if (_spotlight) {
            if (!_active || !_focalIds.length) {
                _spotlight.unlock();
            } else {
                const _focalEls = _focalIds.map((id) => this.node(id)).filter(Boolean);
                const _relatedEls = new Set(_peerIds.map((id) => this.node(id)).filter(Boolean));
                const _relatedLines = new Set();

                if (_active.type === 'focus' && _active.id) {
                    const _facts = this.index.direct(_active.id);
                    for (const peer of _facts.peers) {
                        const _el = this.node(peer.id);
                        if (_el) {
                            _relatedEls.add(_el);
                        }
                    }
                    for (const edge of _facts.edges) {
                        const _line = lychee.get(_canvas, edge.id);
                        if (_line) {
                            _relatedLines.add(_line);
                        }
                        const _lbl = this.edgeLabelEl(_canvas, edge);
                        if (_lbl) {
                            _relatedEls.add(_lbl);
                        }
                    }
                } else {
                    let _edgeIds = Array.isArray(_active.edgeIds) ? [..._active.edgeIds] : [];
                    if (!_edgeIds.length && _active.type === 'chapter' && _focalIds.length >= 2) {
                        for (let i = 0; i < _focalIds.length - 1; i++) {
                            const _cls = this.index.classifyStop(_focalIds[i], _focalIds[i + 1]);
                            for (const item of _cls.edges) {
                                _edgeIds.push(item.edge.id);
                            }
                        }
                    }
                    for (const edgeId of _edgeIds) {
                        const _line = lychee.get(_canvas, edgeId);
                        if (_line) {
                            _relatedLines.add(_line);
                        }
                        const _edge = this.index.edgeById.get(edgeId);
                        const _lbl = this.edgeLabelEl(_canvas, _edge);
                        if (_lbl) {
                            _relatedEls.add(_lbl);
                        }
                    }
                }

                _spotlight.lock(
                    _focalEls,
                    { elements: _relatedEls, lines: _relatedLines },
                    {
                        locatorOptions: {
                            breathe: this.playState === 'playing'
                        }
                    }
                );
            }
        }
        this.syncAmbient();
    }
    setupMap() {
        const _map = this.popupContent?.querySelector('[data-viewer-radar]');
        if (!_map) {
            return;
        }
        const _locate = (event) => {
            this.pause();
            const _rect = _map.getBoundingClientRect();
            pear.locate(this.canvas, { x: Math.max(0, Math.min(1, (event.clientX - _rect.left) / _rect.width)) * this.canvas.offsetWidth, y: Math.max(0, Math.min(1, (event.clientY - _rect.top) / _rect.height)) * this.canvas.offsetHeight }, undefined, 0);
        };
        this.listen(_map, 'pointerdown', (event) => {
            if (event.button === 0) {
                _map.setPointerCapture(event.pointerId);
                _locate(event);
            }
        });
        this.listen(_map, 'pointermove', (event) => {
            if (_map.hasPointerCapture(event.pointerId)) {
                _locate(event);
            }
        });
        this.listen(_map, 'pointerup', (event) => {
            if (_map.hasPointerCapture(event.pointerId)) {
                _map.releasePointerCapture(event.pointerId);
            }
        });
        this.listen(_map, 'keydown', (event) => {
            const _delta = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -80], ArrowDown: [0, 80] }[event.key];
            const _visible = pear.getViewport(this.canvas)?.visibleBounds;
            if (_delta && _visible) {
                event.preventDefault();
                this.pause();
                pear.locate(this.canvas, { x: _visible.left + _visible.width / 2 + _delta[0], y: _visible.top + _visible.height / 2 + _delta[1] }, undefined, 0);
            }
        });
    }
    renderMap() {
        const _map = this.popupContent?.querySelector('[data-viewer-radar]');
        if (!_map || !_map.clientWidth || !_map.clientHeight) {
            return;
        }
        const _canvasRect = this.canvas.getBoundingClientRect();
        const _scale = _canvasRect.width / this.canvas.offsetWidth;
        const _sx = _map.clientWidth / this.canvas.offsetWidth;
        const _sy = _map.clientHeight / this.canvas.offsetHeight;
        const _visible = pear.getViewport(this.canvas)?.visibleBounds;
        replace(_map, [
            ...this.index.nodes.map((node) => {
                const _rect = this.node(node.id).getBoundingClientRect();
                return box([], { position: 'absolute', left: `${((_rect.left - _canvasRect.left) / _scale) * _sx}px`, top: `${((_rect.top - _canvasRect.top) / _scale) * _sy}px`, width: `${(_rect.width / _scale) * _sx}px`, height: `${(_rect.height / _scale) * _sy}px`, borderRadius: 'var(--jam-border-radius-xxs)', background: 'var(--jam-color-fg-default)', opacity: 0.25, pointerEvents: 'none' });
            }),
            ...(_visible ? [box([], { position: 'absolute', left: `${_visible.left * _sx}px`, top: `${_visible.top * _sy}px`, width: `${_visible.width * _sx}px`, height: `${_visible.height * _sy}px`, border: 'var(--jam-border-width-s) solid var(--jam-color-fg-primary)', pointerEvents: 'none' }, { 'aria-label': this.w.viewport })] : [])
        ]);
    }
    renderDirector() {
        this.preservePopupDuring(() => {
            const _chapters = this.index.chapters;
            const _chapter = _chapters[this.chapter];
            const _director = this.part('director');
            _director.style.display = _chapter ? 'flex' : 'none';
            if (!_chapter) {
                return;
            }
            const _storyState = this.playKind === 'story' ? this.playState : 'idle';
            const _current = _chapter.stops[this.beat];
            const _pageWindow = typeof globalThis.jam?.buildPageWindow === 'function' ? globalThis.jam.buildPageWindow(this.beat, _chapter.stops.length, 5) : fallbackPageWindow(this.beat, _chapter.stops.length, 5);
            const _chapterLabel = `${String(this.chapter + 1).padStart(2, '0')} ${_chapter.label}${_chapters.length > 1 ? ' ▾' : ''}`;
            replace(_director, [
                button(
                    _chapterLabel,
                    () => (_chapters.length > 1 ? this.open('chapters') : this.chooseChapter(0)),
                    {
                        'aria-label': `${this.w.chapters} · ${_chapter.label}`,
                        'aria-expanded': String(this.panelMode === 'chapters'),
                        'data-viewer-trigger': 'chapters',
                        title: _chapter.note || _chapter.label
                    },
                    { maxWidth: '14rem', overflow: 'hidden', textOverflow: 'ellipsis' }
                ),
                label('|', { opacity: 0.22, padding: '0 0.125rem', userSelect: 'none', flex: 'none' }),
                button('‹', () => this.chooseChapter(Math.max(0, this.chapter - 1)), { 'aria-label': this.w.previous }, { padding: '0.25rem 0.4375rem' }),
                button(_storyState === 'playing' ? `⏸ ${this.w.pause}` : _storyState === 'paused' ? `▶ ${this.w.resume}` : _storyState === 'finished' ? `↻ ${this.w.replay}` : `▶ ${this.w.play}`, () => (_storyState === 'playing' ? this.pause() : this.playStory()), { 'aria-label': _storyState === 'playing' ? this.w.pause : this.w.play, 'aria-pressed': String(_storyState === 'playing') }),
                button(this.w.all, () => this.playStory(true)),
                button('›', () => this.chooseChapter(Math.min(_chapters.length - 1, this.chapter + 1)), { 'aria-label': this.w.next }, { padding: '0.25rem 0.4375rem' }),
                ..._pageWindow.map((entry) => {
                    if (entry.type === 'ellipsis') {
                        return button('…', () => this.chooseBeat(entry.targetIndex), { 'aria-label': `Jump to stop ${entry.targetIndex + 1}`, 'data-viewer-page-ellipsis': String(entry.targetIndex) }, { minWidth: '1.5rem', padding: '0.25rem 0.375rem' });
                    }
                    const _stopId = _chapter.stops[entry.index];
                    const _stopName = this.index.nodeById.get(_stopId).label;
                    return button(`${entry.index + 1}`, () => this.chooseBeat(entry.index), { 'aria-pressed': String(entry.active), 'aria-label': `${entry.index + 1} · ${_stopName}`, title: `${entry.index + 1} · ${_stopName}`, 'data-viewer-page': String(entry.index) }, { minWidth: '1.625rem', padding: '0.25rem 0.4375rem' });
                }),
                label(`${this.beat + 1}/${_chapter.stops.length} · ${this.index.nodeById.get(_current).label}`, { fontSize: '0.72rem', opacity: 0.72, maxWidth: '10rem', minWidth: '0', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', flex: '0 1 auto' }, { title: _chapter.note || this.index.nodeById.get(_current).label }),
                button(
                    this.w.follow,
                    () => {
                        this.follow = !this.follow;
                        this.renderDirector();
                    },
                    { 'aria-pressed': String(this.follow) }
                )
            ]);
        });
    }
    chooseChapter(index) {
        const _chapter = this.index.chapters[index];
        if (!_chapter) {
            return;
        }
        const _previous = this.index.chapters[this.chapter];
        this.stop();
        this.chapter = index;
        this.beat = 0;
        this.selection = { type: 'chapter', nodeIds: _chapter.stops, edgeIds: [] };
        const _retained = _chapter.stops.filter((id) => _previous.stops.includes(id)).length;
        this.status(this.locale === 'zh-CN' ? `${_chapter.label} · 保留 ${_retained} · 进入 ${_chapter.stops.length - _retained} · 离开 ${_previous.stops.length - _retained}` : `${_chapter.label} · ${_retained} retained · ${_chapter.stops.length - _retained} entering · ${_previous.stops.length - _retained} leaving`);
        this.close();
        this.renderDirector();
        this.paintSelection();
        this.writeLink();
    }
    chooseBeat(index) {
        const _chapter = this.index.chapters[this.chapter];
        if (!_chapter?.stops[index]) {
            return;
        }
        this.stop();
        this.beat = index;
        this.selection = { type: 'chapter', nodeIds: [_chapter.stops[index]], edgeIds: [] };
        this.renderDirector();
        this.paintSelection();
        if (this.follow) {
            pear.locate(this.node(_chapter.stops[index]), undefined, 180);
        }
        this.writeLink();
    }
    stop() {
        this.generation++;
        for (const handle of this.handles) {
            handle.cancel();
        }
        this.handles = [];
        if (this.dwell) {
            clearTimeout(this.dwell.timer);
            this.dwell.resolve(false);
            this.dwell = null;
        }
        this.playState = 'idle';
        this.playKind = null;
        if (this.canvas) {
            pear.cancel(this.canvas);
        }
    }
    pause() {
        if (this.playState !== 'playing') {
            return;
        }
        this.playState = 'paused';
        for (const handle of this.handles) {
            handle.pause();
        }
        if (this.dwell) {
            clearTimeout(this.dwell.timer);
            this.dwell.remaining -= performance.now() - this.dwell.started;
        }
        pear.cancel(this.canvas);
        this.renderDirector();
        if (this.panelMode === 'path') {
            this.renderRoute();
        }
    }
    resume() {
        if (this.playState !== 'paused' || document.hidden || this.reduced.matches) {
            return;
        }
        this.playState = 'playing';
        for (const handle of this.handles) {
            handle.resume();
        }
        if (this.dwell) {
            this.armDwell();
        }
        this.renderDirector();
    }
    armDwell() {
        const _dwell = this.dwell;
        _dwell.started = performance.now();
        _dwell.timer = setTimeout(
            () => {
                if (this.dwell === _dwell) {
                    this.dwell = null;
                    _dwell.resolve(true);
                }
            },
            Math.max(0, _dwell.remaining)
        );
    }
    waitBeat() {
        return new Promise((resolve) => {
            this.dwell = { resolve, remaining: 850, started: 0, timer: 0 };
            if (this.playState === 'playing') {
                this.armDwell();
            }
        });
    }
    async transition(from, to, exactEdge) {
        const _classification = this.index.classifyStop(from, to);
        const _edges = exactEdge ? [{ edge: this.index.edgeById.get(exactEdge), direction: 'normal' }] : _classification.edges;
        this.status(`${this.index.nodeById.get(from).label} → ${this.index.nodeById.get(to).label} · ${this.w[_classification.kind]}`);
        if (!_edges.length) {
            return this.waitBeat();
        }
        const _lines = _edges.map(({ edge, direction }) => ({ line: lychee.get(this.canvas, edge.id), direction }));
        if (_lines.some(({ line }) => !line)) {
            this.status(this.locale === 'zh-CN' ? '当前关系不可用，播放已停止。' : 'A current relationship is unavailable. Playback stopped.');
            return false;
        }
        this.handles = _lines.map(({ line, direction }) => line.play({ effect: 'comet', direction, duration: 1050, easing: 'easeInOut', glow: true, arrivalPulse: true, targetImpact: true }));
        if (this.playState === 'paused') {
            this.handles.forEach((handle) => handle.pause());
        }
        const _results = await Promise.all(this.handles.map((handle) => handle.finished));
        return _results.every((result) => result === 'finished');
    }
    canPlay() {
        if (this.reduced.matches || document.hidden) {
            this.status(this.locale === 'zh-CN' ? (this.reduced.matches ? '减少动态效果已启用，仍可查看静态关系。' : '返回图谱后可继续播放。') : this.reduced.matches ? 'Reduced motion is enabled; static relationships remain available.' : 'Resume playback after returning to the diagram.');
            return false;
        }
        this.motion = true;
        this.renderToolbar();
        return true;
    }
    async playStory(all = false) {
        if (!this.canPlay()) {
            return;
        }
        if (this.playState === 'paused' && this.playKind === 'story' && !all) {
            this.resume();
            return;
        }
        const _wasFinished = this.playState === 'finished' && this.playKind === 'story';
        this.stop();
        if (_wasFinished || all) {
            this.beat = 0;
        }
        const _generation = this.generation;
        this.playState = 'playing';
        this.playKind = 'story';
        do {
            const _chapter = this.index.chapters[this.chapter];
            if (!_chapter) {
                break;
            }
            for (; this.beat < _chapter.stops.length - 1; this.beat++) {
                if (_generation !== this.generation || this.abort.signal.aborted) {
                    return;
                }
                const _from = _chapter.stops[this.beat];
                const _to = _chapter.stops[this.beat + 1];
                this.selection = { type: 'chapter', nodeIds: [_from, _to], edgeIds: [] };
                this.renderDirector();
                this.paintSelection();
                this.writeLink();
                if (this.follow && this.playState === 'playing') {
                    pear.locate(this.node(_from), undefined, 180);
                }
                const _finished = await this.transition(_from, _to);
                if (_generation !== this.generation || !_finished) {
                    if (_generation === this.generation) {
                        this.stop();
                        this.renderDirector();
                    }
                    return;
                }
            }
            if (!all || this.chapter === this.index.chapters.length - 1) {
                break;
            }
            this.chapter++;
            this.beat = 0;
        } while (_generation === this.generation);
        if (_generation === this.generation) {
            this.playState = 'finished';
            this.handles = [];
            this.renderDirector();
            this.paintSelection();
            this.status(this.w.finished);
            this.writeLink();
        }
    }
    async playRoute() {
        if (!this.canPlay() || this.selection?.type !== 'route') {
            return;
        }
        if (this.playState === 'paused' && this.playKind === 'route') {
            this.resume();
            return;
        }
        const _route = this.selection;
        this.stop();
        const _generation = this.generation;
        this.playState = 'playing';
        this.playKind = 'route';
        this.paintSelection();
        for (let i = 0; i < _route.edgeIds.length; i++) {
            if (_generation !== this.generation) {
                return;
            }
            if (this.follow) {
                pear.locate(this.node(_route.nodeIds[i]), undefined, 180);
            }
            if (!(await this.transition(_route.nodeIds[i], _route.nodeIds[i + 1], _route.edgeIds[i]))) {
                if (_generation === this.generation) {
                    this.stop();
                }
                return;
            }
        }
        if (_generation === this.generation) {
            this.playState = 'finished';
            this.handles = [];
            this.status(this.w.finished);
            this.renderDirector();
            this.paintSelection();
            this.renderRoute();
        }
    }
    async playRelationship(edge) {
        if (!this.canPlay()) {
            return;
        }
        this.stop();
        const _generation = this.generation;
        this.playState = 'playing';
        this.playKind = 'relationship';
        await this.transition(edge.from, edge.to, edge.id);
        if (_generation === this.generation) {
            this.playState = 'finished';
            this.handles = [];
            this.renderDirector();
        }
    }
    stateQuery() {
        const _state = new URLSearchParams({ diagram: this.diagram.id });
        const _selection = this.selection;
        if (_selection?.type === 'focus' || _selection?.type === 'reach') {
            _state.set('focus', _selection.id);
            if (_selection.type === 'reach') {
                _state.set('reach', _selection.direction);
            }
        }
        if (_selection?.type === 'relation') {
            _state.set('relation', _selection.id);
        }
        if (_selection?.type === 'route') {
            _state.set('route', `${_selection.source}~${_selection.target}`);
        }
        if (_selection?.type === 'lens') {
            _state.set('lens', this.lensKinds.join('~'));
        }
        if (_selection?.type === 'chapter') {
            _state.set('view', this.index.chapters[this.chapter].id);
            _state.set('beat', String(this.beat));
        }
        return _state.toString();
    }
    link() {
        const _url = new URL(location.href);
        const _query = this.stateQuery();
        if (_url.hash.startsWith('#/')) {
            _url.searchParams.set('archify', _query);
        } else {
            _url.hash = _query;
        }
        return _url.href;
    }
    writeLink() {
        if (!this.restoring) {
            history.replaceState(history.state, '', this.link());
        }
    }
    restoreLink() {
        if (this.restoring) {
            return;
        }
        const _url = new URL(location.href);
        const _state = new URLSearchParams(_url.hash.startsWith('#/') ? _url.searchParams.get('archify') || '' : _url.hash.slice(1));
        const _diagram = this.options.diagrams.find((diagram) => diagram.id === _state.get('diagram'));
        if (_diagram && _diagram !== this.diagram) {
            this.restoring = true;
            this.showDiagram(_diagram.id).finally(() => {
                this.restoring = false;
                this.restoreLink();
            });
            return;
        }
        this.restoring = true;
        try {
            this.clear();
            this.close();
            const _focus = _state.get('focus');
            const _relation = _state.get('relation');
            const _route = _state.get('route')?.split('~');
            const _lens = _state.get('lens')?.split('~');
            const _chapter = this.index.chapters.findIndex((chapter) => chapter.id === _state.get('view'));
            if (_focus && this.index.nodeById.has(_focus)) {
                this.focus(_focus);
                if (['upstream', 'downstream'].includes(_state.get('reach'))) {
                    this.reach(_state.get('reach'));
                }
            } else if (_relation && this.index.edgeById.has(_relation)) {
                this.relationship(_relation);
            } else if (_route?.length === 2 && _route.every((id) => this.index.nodeById.has(id))) {
                this.chooseRoute(..._route);
            } else if (_lens?.length && _lens.length <= 2 && _lens.every((kind) => this.index.nodes.some((node) => node.kind === kind)) && this.diagram.type !== 'sequence') {
                this.lensKinds = _lens;
                this.selection = { type: 'lens', ...this.index.lens(_lens) };
                this.panelMode = 'lens';
                this.paintSelection();
                this.renderPanel();
            } else if (_chapter >= 0) {
                this.chooseChapter(_chapter);
                const _beat = Number(_state.get('beat'));
                if (Number.isInteger(_beat) && _beat >= 0 && _beat < this.index.chapters[_chapter].stops.length) {
                    this.chooseBeat(_beat);
                }
            }
        } finally {
            this.restoring = false;
        }
    }
    async copyLink() {
        let _target;
        try {
            const _template = document.documentElement?.dataset?.readingLinkTemplate;
            _target = _template ? resolveReadingLinkTemplate(_template, this.stateQuery()) : this.link();
        } catch (error) {
            this.status(localizeError(error, this.locale));
            return;
        }
        try {
            await navigator.clipboard.writeText(_target);
            this.status(this.locale === 'zh-CN' ? '链接已复制' : 'Link copied');
        } catch {
            this.status(_target);
        }
    }
    keydown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            if (this.panelMode) {
                this.close(true);
            } else if (this.selection) {
                this.clear();
                this.renderDirector();
            } else if (this.presenting) {
                this.presentation();
            }
            return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }
        const _editing = event.composedPath().some((element) => element.matches?.('input, textarea, [contenteditable="true"], jam-input'));
        if (this.panelMode === 'find' && event.key === 'ArrowDown' && _editing) {
            event.preventDefault();
            this.popupContent?.querySelector('[data-search-result]')?.focus();
            return;
        }
        if (_editing) {
            return;
        }
        if (this.popupContent?.contains(event.target) && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) && this.panelMode !== 'map') {
            const _items = [...this.popupContent.querySelectorAll('[data-viewer-menu-item]:not([aria-disabled="true"]), jam-button')].filter((el) => !el.disabled);
            const _index = _items.indexOf(document.activeElement);
            const _next = event.key === 'Home' ? 0 : event.key === 'End' ? _items.length - 1 : (_index + (event.key === 'ArrowDown' ? 1 : -1) + _items.length) % _items.length;
            event.preventDefault();
            _items[_next]?.focus();
            return;
        }
        if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('[data-archify-node]')) {
            event.preventDefault();
            this.focus(event.target.dataset.archifyNode);
            return;
        }
        const _actions = {
            '/': () => this.open('find'),
            r: () => this.open('path'),
            l: () => this.open('lens'),
            m: () => this.open('map'),
            '?': () => this.open('guide'),
            p: () => (this.playState === 'playing' ? this.pause() : this.playStory()),
            '[': () => this.chooseChapter(Math.max(0, this.chapter - 1)),
            ']': () => this.chooseChapter(Math.min(this.index.chapters.length - 1, this.chapter + 1)),
            f: () => this.presentation(),
            s: () => this.open('preset'),
            ...(this.showThemeToggle
                ? {
                      t: () => {
                          jam.setDarkMode(!jam.isDarkMode());
                          this.renderToolbar();
                      }
                  }
                : {}),
            e: () => this.open('export'),
            '+': () => this.zoom(1.25),
            '=': () => this.zoom(1.25),
            '-': () => this.zoom(0.8),
            0: () => this.fit()
        };
        const _action = _actions[event.key.toLowerCase()];
        if (_action) {
            event.preventDefault();
            _action();
        }
    }
    recordingSteps() {
        if (this.selection?.type === 'relation') {
            return [{ id: this.selection.id, direction: 'normal' }];
        }
        if (this.selection?.type === 'route') {
            return this.selection.edgeIds.map((id) => ({ id, direction: 'normal' }));
        }
        const _chapter = this.index.chapters[this.chapter];
        const _steps = [];
        for (let i = 1; i < (_chapter?.stops.length || 0); i++) {
            const _classification = this.index.classifyStop(_chapter.stops[i - 1], _chapter.stops[i]);
            _steps.push(_classification.edges.map(({ edge, direction }) => ({ id: edge.id, direction })));
        }
        return _steps.length ? _steps : null;
    }
    renderExport() {
        const _zh = this.locale === 'zh-CN';
        const _video = typeof MediaRecorder !== 'undefined' && ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].some((type) => MediaRecorder.isTypeSupported(type)) && !!HTMLCanvasElement.prototype.captureStream;
        const _steps = this.recordingSteps();
        const _canCopy = Boolean(navigator.clipboard?.write && globalThis.ClipboardItem);
        const _hasSemantic = ['route', 'reach'].includes(this.selection?.type);
        this.panel(
            this.w.export,
            [
                menuSection(this.w.share, [menuItem({ title: this.w.card, hint: _zh ? '1200×630 社交媒体卡片' : '1200×630 social preview card', action: () => this.save('png', true) }), ...(_hasSemantic ? [menuItem({ title: _zh ? '路径 / 可达关系卡片' : 'Route / Reach Card', hint: _zh ? '仅突出当前选中路径' : 'Highlights active route or reach', action: () => this.save('png', true, true) })] : []), menuItem({ title: this.w.pngCopy, hint: _zh ? '复制完整图谱到剪贴板' : 'Copy full diagram to clipboard', disabled: !_canCopy, action: () => this.copyPNG() }), menuItem({ title: _zh ? '复制分享卡片' : 'Copy Card', hint: _zh ? '复制 1200×630 卡片到剪贴板' : 'Copy 1200×630 card to clipboard', disabled: !_canCopy, action: () => this.copyPNG(true) })]),
                box([], { height: 'var(--jam-border-width-xs)', background: 'var(--jam-color-outline-faint)', margin: '0.125rem 0' }),
                menuSection(this.w.image, [menuItem({ title: 'PNG', hint: _zh ? '高清无损位图 · 含图例' : 'Lossless crisp raster with legend', action: () => this.save('png') }), menuItem({ title: 'JPEG', hint: _zh ? '轻量压缩图片' : 'Compact photo-friendly export', action: () => this.save('jpeg') }), menuItem({ title: 'WebP', hint: _zh ? '现代高压缩比位图' : 'Modern web-optimized raster', action: () => this.save('webp') })]),
                box([], { height: 'var(--jam-border-width-xs)', background: 'var(--jam-color-outline-faint)', margin: '0.125rem 0' }),
                menuSection(this.w.vectorMotion, [menuItem({ title: _zh ? 'SVG · 深浅双主题' : 'SVG · light + dark', hint: _zh ? '自适应系统深浅色矢量图' : 'Dual-theme responsive vector', action: () => this.save('svg') }), menuItem({ title: 'WebM', hint: _steps ? (_zh ? '导览路径动画视频' : 'Animated walkthrough recording') : _zh ? '需要路径或章节才可录制' : 'Needs an active route or chapter', disabled: !_video || !_steps || this.reduced?.matches, action: () => this.save('webm') })])
            ],
            { width: '17.5rem', compact: true }
        );
    }
    cancelExports() {
        for (const controller of this.exports) {
            controller.abort(new DOMException('The diagram changed or closed.', 'AbortError'));
        }
        this.exports.clear();
    }
    async encode(format, card = false, semantic = false) {
        const _selection = semantic ? this.selection : null;
        if (semantic && !['route', 'reach'].includes(_selection?.type)) {
            throw new Error('Choose a current route or reach before exporting a semantic card.');
        }
        const _controller = new AbortController();
        this.exports.add(_controller);
        try {
            const _blob = await exportDiagram(this.diagram, { format, card, darkMode: jam.isDarkMode(), preset: this.preset, legend: this.exportLegend(), signal: _controller.signal, stops: format === 'webm' ? this.recordingSteps() : undefined, selection: _selection });
            if (semantic && this.selection !== _selection) {
                throw new Error('The semantic card selection changed during export.');
            }
            return _blob;
        } finally {
            this.exports.delete(_controller);
        }
    }
    async save(format, card = false, semantic = false) {
        const _diagram = this.diagram;
        this.close();
        try {
            this.status(this.locale === 'zh-CN' ? '正在生成导出…' : 'Preparing export…');
            const _blob = await this.encode(format, card, semantic);
            if (this.abort.signal.aborted || this.diagram !== _diagram) {
                return;
            }
            const _url = URL.createObjectURL(_blob);
            this.urls.add(_url);
            const _anchor = document.createElement('a');
            _anchor.href = _url;
            _anchor.download = `${_diagram.id}${semantic ? '-semantic' : ''}${card ? '-card' : ''}.${format}`;
            _anchor.click();
            this.status(`${this.w.saved} · ${_anchor.download} · ${_blob.size} bytes`);
            const _timer = setTimeout(() => {
                URL.revokeObjectURL(_url);
                this.urls.delete(_url);
                this.urlTimers.delete(_timer);
            }, 1000);
            this.urlTimers.add(_timer);
        } catch (error) {
            if (!this.abort.signal.aborted && this.diagram === _diagram) {
                this.status(localizeError(error, this.locale));
            }
        }
    }
    async copyPNG(card = false) {
        this.close();
        try {
            const _image = this.encode('png', card);
            void _image.catch(() => {});
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': _image })]);
            if (!this.abort.signal.aborted) {
                this.status(this.locale === 'zh-CN' ? 'PNG 已复制' : 'PNG copied');
            }
        } catch (error) {
            if (!this.abort.signal.aborted) {
                this.status(localizeError(error, this.locale));
            }
        }
    }
    snapshot() {
        return { diagram: this.diagram.id, locale: this.locale, preset: this.preset, readingDepth: this.readingDepth, motion: this.motion, panel: this.panelMode, selection: this.selection ? { type: this.selection.type, nodeIds: this.selection.nodeIds, edgeIds: this.selection.edgeIds } : null, chapter: this.index.chapters[this.chapter]?.id, beat: this.beat, playback: this.playState, viewport: pear.getViewport(this.canvas), nodes: this.index.nodes.length, edges: this.index.edges.length };
    }
    async verify(formats = ['png', 'jpeg', 'webp', 'svg', 'card']) {
        await this.ready;
        await new Promise(requestAnimationFrame);
        const _before = JSON.stringify(this.snapshot());
        const _theme = jam.isDarkMode();
        const _privateBefore = document.querySelectorAll('[id^="archify-export-"]').length;
        const _formats = {};
        for (const format of formats) {
            const _isCard = ['card', 'semantic-card'].includes(format);
            const _blob = await this.encode(_isCard ? 'png' : format, _isCard, format === 'semantic-card');
            if (_blob.size < 500) {
                throw new Error(`Empty ${format} export`);
            }
            const _bytes = await _blob.arrayBuffer();
            const _hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', _bytes))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
            _formats[format] = { bytes: _blob.size, type: _blob.type, sha256: _hash };
            if (format === 'webm') {
                const _video = document.createElement('video');
                const _url = URL.createObjectURL(_blob);
                try {
                    await new Promise((resolve, reject) => {
                        const _timer = setTimeout(() => reject(new Error('Video decode timed out.')), 10000);
                        _video.onloadeddata = () => {
                            clearTimeout(_timer);
                            resolve();
                        };
                        _video.onerror = () => {
                            clearTimeout(_timer);
                            reject(new Error('Video decode failed.'));
                        };
                        _video.src = _url;
                        _video.load();
                    });
                    _formats[format].dimensions = [_video.videoWidth, _video.videoHeight];
                    const _samples = document.createElement('canvas');
                    _samples.width = 320;
                    _samples.height = Math.round((320 * _video.videoHeight) / _video.videoWidth);
                    const _context = _samples.getContext('2d', { willReadFrequently: true });
                    const _hashes = [];
                    try {
                        for (const time of [0.15, 0.45, 0.85, 1.25]) {
                            await new Promise((resolve, reject) => {
                                const _timer = setTimeout(() => reject(new Error('Video frame seeking timed out.')), 5000);
                                _video.onseeked = () => {
                                    clearTimeout(_timer);
                                    resolve();
                                };
                                _video.currentTime = time;
                            });
                            _context.drawImage(_video, 0, 0, _samples.width, _samples.height);
                            const _pixels = _context.getImageData(0, 0, _samples.width, _samples.height).data;
                            _hashes.push([...new Uint8Array(await crypto.subtle.digest('SHA-256', _pixels))].map((byte) => byte.toString(16).padStart(2, '0')).join(''));
                        }
                    } finally {
                        _samples.width = _samples.height = 0;
                    }
                    _formats[format].distinctFrames = new Set(_hashes).size;
                    const _moving = this.recordingSteps()?.some((step) => !Array.isArray(step) || step.length > 0);
                    if (_moving && _formats[format].distinctFrames < 2) {
                        throw new Error('The decoded recording does not show distinct motion frames.');
                    }
                } finally {
                    _video.removeAttribute('src');
                    _video.load();
                    URL.revokeObjectURL(_url);
                }
            } else {
                const _image = new Image();
                const _url = URL.createObjectURL(_blob);
                try {
                    _image.src = _url;
                    await _image.decode();
                    _formats[format].dimensions = [_image.naturalWidth, _image.naturalHeight];
                } finally {
                    URL.revokeObjectURL(_url);
                }
                const _expected = _isCard ? [1200, 630] : [this.canvas.offsetWidth, this.canvas.offsetHeight];
                if (String(_formats[format].dimensions) !== String(_expected)) {
                    throw new Error(`Wrong ${format} dimensions.`);
                }
                if (format === 'svg') {
                    const _text = await _blob.text();
                    const _xml = new DOMParser().parseFromString(_text, 'image/svg+xml');
                    const _backgrounds = [..._xml.querySelectorAll('foreignObject')].map((element) => element.firstElementChild?.style?.backgroundColor);
                    _formats[format].distinctThemes = _backgrounds.length === 2 && !!_backgrounds[0] && _backgrounds[0] !== _backgrounds[1];
                    if (!_formats[format].distinctThemes) {
                        throw new Error('Dual-theme SVG branches do not retain distinct theme surfaces.');
                    }
                    if (!_text.includes('@media(prefers-color-scheme:dark)')) {
                        throw new Error('Missing dual-theme SVG selector.');
                    }
                }
            }
        }
        if (_before !== JSON.stringify(this.snapshot()) || jam.isDarkMode() !== _theme) {
            throw new Error('Private export mutated the live viewer.');
        }
        if (document.querySelectorAll('[id^="archify-export-"]').length !== _privateBefore) {
            throw new Error('Private export leaked native elements.');
        }
        return { state: this.snapshot(), formats: _formats, bounds: [this.canvas.offsetWidth, this.canvas.offsetHeight], geometry: lychee.inspect(this.canvas), cameraHooks: this.restoreInput.length };
    }
    async verifyDiagrams() {
        await this.ready;
        const _results = [];
        const _original = this.diagram.id;
        try {
            for (const diagram of this.options.diagrams) {
                await this.showDiagram(diagram.id);
                await this.fit();
                await new Promise(requestAnimationFrame);
                await new Promise(requestAnimationFrame);
                const _viewport = this.part('viewport').getBoundingClientRect();
                const _nodes = [...this.canvas.querySelectorAll('[data-archify-node]')];
                const _outside = _nodes
                    .filter((node) => {
                        const _rect = node.getBoundingClientRect();
                        return _rect.left < _viewport.left - 1 || _rect.top < _viewport.top - 1 || _rect.right > _viewport.right + 1 || _rect.bottom > _viewport.bottom + 1;
                    })
                    .map((node) => node.id);
                const _clipped = _nodes
                    .filter((node) => {
                        const _magnets = [...node.querySelectorAll(':scope > [jam-magnet]')];
                        const _prev = _magnets.map((m) => [m, m.style.display]);
                        for (const m of _magnets) {
                            m.style.display = 'none';
                        }
                        const _overflow = node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1;
                        for (const [m, disp] of _prev) {
                            m.style.display = disp;
                        }
                        return _overflow;
                    })
                    .map((node) => node.id);
                const _inspection = lychee.inspect(this.canvas);
                _results.push({ diagram: diagram.id, nodes: _nodes.length, edges: diagram.index.edges.length, outside: _outside, clipped: _clipped, geometry: { status: _inspection.status, complete: _inspection.complete, diagnostics: _inspection.diagnostics }, scale: pear.getViewport(this.canvas).scale });
            }
        } finally {
            await this.showDiagram(_original);
        }
        const _horizontalOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
        return { passed: !_horizontalOverflow && _results.every((result) => !result.outside.length && !result.clipped.length && result.geometry.complete && result.geometry.status === 'passed'), theme: jam.isDarkMode() ? 'dark' : 'light', viewport: [innerWidth, innerHeight], horizontalOverflow: _horizontalOverflow, cameraHooks: this.restoreInput.length, diagrams: _results };
    }
}
