import { words, presetMeta, presetStyle, label, box, row, button, replace, roleLabel, localizeError, resolveReadingLinkTemplate, readValidatedFromParam, isStandaloneHost } from './viewer-ui.mjs';
import { legendSwatchSpec, readerCardStrip } from './diagram-builders.mjs';
import { exportDiagram } from './viewer-export.mjs';
import { validateSameDirHref } from './semantics.mjs';
import { planAmbientRelay, stopAmbientChoreography, syncAmbientChoreography, scheduleHoverTrace, cancelHoverTrace } from './viewer-choreography.mjs';
import { renderPresetMenu, renderChaptersMenu, renderGuide, renderFinder, renderResults, renderPassport, renderRelationship, renderLens, renderRoute, setupMap, renderMap, renderExport, renderOutline } from './viewer-panels.mjs';
import { verifyViewerInstance, verifyViewerDiagrams } from './viewer-verify.mjs';

const MOTION_PREF_KEY = 'jam-archify:motion';
const OUTLINE_MIN_WIDTH_PX = 1024; // 64rem at 16px root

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

function normalizeLocale(value) {
    const _raw = String(value || '').toLowerCase();
    return _raw.startsWith('zh') ? 'zh-CN' : 'en';
}

// One controller per mounted viewer. Pear owns coordinates; Lychee owns every moving path;
// Jam-UI SpotlightEffect + LoganLocator own hover/selection emphasis; PapayaPopup owns menus & overlays.
export class ViewerController {
    constructor(root, options) {
        this.root = root;
        this.options = options;
        this.isStandalone = options.standalone ?? isStandaloneHost();
        const _hostLocale = !this.isStandalone && options.followHostLocale !== false ? globalThis.jam?.getLocale?.() || (typeof document !== 'undefined' ? document.documentElement?.lang : '') : '';
        this.locale = normalizeLocale(options.locale || _hostLocale || 'en');
        this.showThemeToggle = options.showThemeToggle ?? this.isStandalone;
        this.showPresetToggle = options.showPresetToggle ?? (this.isStandalone || options.showThemeToggle === true);
        this.showLocaleToggle = options.showLocaleToggle ?? this.isStandalone;
        this.diagram = options.diagrams[0];
        this.abort = new AbortController();
        this.mapAbort = null;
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
        this.treeMaps = new Map();
        this.collapsedTrees = new Map();
        for (const diagram of options.diagrams) {
            const _map = new Map();
            for (const conn of diagram.connections || []) {
                if (conn?.id && conn?.labelTarget) {
                    _map.set(conn.id, String(conn.labelTarget));
                }
            }
            this.labelTargets.set(diagram.id, _map);
            const _treeMap = this.buildTreeMap(diagram);
            this.treeMaps.set(diagram.id, _treeMap);
            const _initialCollapsed = new Set();
            if (diagram.type === 'tree') {
                for (const node of diagram.index?.nodes || []) {
                    if (node.collapsed === true && (_treeMap.children.get(node.id)?.length || 0) > 0) {
                        _initialCollapsed.add(node.id);
                    }
                }
            }
            this.collapsedTrees.set(diagram.id, _initialCollapsed);
        }
        this.popup = null;
        this.popupContent = null;
        this.popupAnchor = null;
        this.edgeAnchor = null;
        this.follow = true;
        this.routeSource = null;
        this.query = '';
        this.lensKinds = [];
        this.frame = 0;
        this.ambientHandles = [];
        this.ambientGen = 0;
        this.ambientKey = null;
        this.choreoTimers = new Set();
        this.choreoFrame = 0;
        this.choreoPlayhead = null;
        this.choreoCleanups = [];
        this.hoverTraceTimer = 0;
        this.hoverTraceHandles = [];
        this.hoverTraceNodeId = null;
        this.outlineOpen = false;
        this.depthStyle = null;
    }
    buildTreeMap(diagram) {
        const _children = new Map();
        const _parent = new Map();
        const _nodes = diagram?.index?.nodes || [];
        const _nodeIds = new Set(_nodes.map((node) => node.id));
        for (const node of _nodes) {
            if (node.parentId && _nodeIds.has(node.parentId) && node.parentId !== node.id) {
                _parent.set(node.id, node.parentId);
                if (!_children.has(node.parentId)) {
                    _children.set(node.parentId, []);
                }
                _children.get(node.parentId).push(node.id);
            }
        }
        if (diagram?.type === 'tree' && _parent.size === 0) {
            for (const edge of diagram?.index?.edges || []) {
                if (edge.from !== edge.to && !_parent.has(edge.to)) {
                    _parent.set(edge.to, edge.from);
                    if (!_children.has(edge.from)) {
                        _children.set(edge.from, []);
                    }
                    _children.get(edge.from).push(edge.to);
                }
            }
        }
        return { children: _children, parent: _parent };
    }
    treeChildIds(nodeId, diagram = this.diagram) {
        return this.treeMaps.get(diagram?.id)?.children.get(nodeId) || [];
    }
    treeDescendantIds(nodeId, diagram = this.diagram) {
        const _map = this.treeMaps.get(diagram?.id)?.children;
        if (!_map) {
            return [];
        }
        const _out = [];
        const _seen = new Set([nodeId]);
        const _queue = [...(_map.get(nodeId) || [])];
        while (_queue.length) {
            const _id = _queue.shift();
            if (_seen.has(_id)) {
                continue;
            }
            _seen.add(_id);
            _out.push(_id);
            for (const kid of _map.get(_id) || []) {
                _queue.push(kid);
            }
        }
        return _out;
    }
    isBranchCollapsed(nodeId, diagram = this.diagram) {
        return Boolean(this.collapsedTrees.get(diagram?.id)?.has(nodeId));
    }
    isNodeHiddenByTree(nodeId, diagram = this.diagram) {
        const _collapsed = this.collapsedTrees.get(diagram?.id);
        const _parents = this.treeMaps.get(diagram?.id)?.parent;
        if (!_collapsed?.size || !_parents) {
            return false;
        }
        let _cur = _parents.get(nodeId);
        const _seen = new Set([nodeId]);
        while (_cur && !_seen.has(_cur)) {
            if (_collapsed.has(_cur)) {
                return true;
            }
            _seen.add(_cur);
            _cur = _parents.get(_cur);
        }
        return false;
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
        if (!this.isStandalone) {
            return false;
        }
        try {
            return globalThis.localStorage?.getItem(MOTION_PREF_KEY) === 'live';
        } catch {
            return false;
        }
    }
    writeMotionPref(live) {
        if (!this.isStandalone) {
            return;
        }
        try {
            if (live) {
                globalThis.localStorage?.setItem(MOTION_PREF_KEY, 'live');
            } else {
                globalThis.localStorage?.removeItem(MOTION_PREF_KEY);
            }
        } catch {}
    }
    setLocale(locale) {
        const _next = normalizeLocale(locale);
        if (_next === this.locale) {
            return;
        }
        this.locale = _next;
        if (this.root) {
            this.root.lang = _next;
        }
        this.renderChrome();
        this.renderLegends();
        if (this.outlineOpen) {
            renderOutline(this);
        }
        if (this.panelMode) {
            this.renderPanel();
        }
    }
    setMotion(live) {
        if (this.embedStatic || this.reduced?.matches) {
            this.motion = false;
            this.stop();
            this.stopAmbient();
            this.renderToolbar();
            return;
        }
        this.motion = Boolean(live);
        this.writeMotionPref(this.motion);
        if (!this.motion) {
            this.stop();
            this.stopAmbient();
            cancelHoverTrace(this, false);
        } else {
            this.syncAmbient();
        }
        this.renderToolbar();
    }
    popupContains(target) {
        if (!target) {
            return false;
        }
        return Boolean(this.popup?.contains?.(target) || this.popupContent?.contains?.(target));
    }
    openSourceEvidence(source, nodeId) {
        const _detail = {
            source,
            path: source?.path,
            line: source?.line,
            endLine: source?.endLine,
            repository: this.diagram.repository,
            diagramId: this.diagram.id,
            nodeId
        };
        if (typeof this.options.onOpenSource === 'function') {
            this.options.onOpenSource(_detail);
        }
        if (typeof this.root?.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            this.root.dispatchEvent(new CustomEvent('archify:open-source', { bubbles: true, composed: true, cancelable: true, detail: _detail }));
        }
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
            '[data-archify-viewer] .jam-lychee-hit-path[jam-lychee-connection] { cursor: pointer; }',
            '[data-archify-viewer] [data-viewer-part="outline"][inert] { margin-right: 0 !important; border-width: 0 !important; padding: 0 !important; }',
            '[data-archify-viewer] [data-archify-choreo-active="true"] { box-shadow: 0 0 0 var(--jam-border-width-s) var(--jam-color-fg-primary), var(--jam-shadow-m) !important; }',
            '[data-archify-viewer] [data-archify-tree-toggle] { position: absolute; right: 0.375rem; top: 0.375rem; z-index: 4; display: inline-flex; align-items: center; justify-content: center; min-width: 1.375rem; height: 1.125rem; padding: 0 0.3125rem; font-size: 0.65rem; font-weight: 700; font-family: var(--jam-typography-font-family-mono); border-radius: var(--jam-border-radius-s); border: var(--jam-border-width-xs) solid var(--jam-color-outline-subtle); background: var(--jam-color-surface-higher); color: var(--jam-color-fg-default); cursor: pointer; user-select: none; }',
            '[data-archify-viewer] [data-archify-tree-toggle][aria-expanded="false"] { border-color: var(--jam-color-fg-primary); color: color-mix(in oklab, var(--jam-color-fg-primary) 62%, var(--jam-color-fg-default)); background: color-mix(in srgb, var(--jam-color-fg-primary) 12%, var(--jam-color-surface-higher)); }',
            '[data-archify-viewer] [data-archify-branch-collapsed="true"] { box-shadow: 0.1875rem 0.1875rem 0 -0.0625rem var(--jam-color-surface-higher), 0.1875rem 0.1875rem 0 0 var(--jam-color-outline-subtle), 0.375rem 0.375rem 0 -0.0625rem var(--jam-color-surface-higher), 0.375rem 0.375rem 0 0 var(--jam-color-outline-faint), var(--jam-shadow-s) !important; }',
            '[data-archify-viewer] [data-viewer-part="diagrams"] { padding: 0.1875rem; border-radius: var(--jam-border-radius-m); background: var(--jam-color-surface-lower); border: var(--jam-border-width-xs) solid var(--jam-color-outline-subtle); }',
            '[data-archify-viewer] [data-viewer-part="diagrams"] jam-button { border-radius: var(--jam-border-radius-s) !important; font-weight: 500; opacity: 0.78; transition: background var(--jam-motion-fast) ease, opacity var(--jam-motion-fast) ease, box-shadow var(--jam-motion-fast) ease; }',
            '[data-archify-viewer] [data-viewer-part="diagrams"] jam-button:hover { opacity: 1; }',
            '[data-archify-viewer] [data-viewer-part="diagrams"] jam-button[aria-pressed="true"] { opacity: 1; font-weight: 650; background: var(--jam-color-surface-higher) !important; box-shadow: inset 0 0 0 var(--jam-border-width-xs) var(--jam-color-outline-subtle), inset 0 calc(var(--jam-border-width-s) * -1) 0 0 var(--jam-color-fg-primary), var(--jam-shadow-xs); }',
            '[data-archify-viewer] [data-viewer-part="toolbar"] jam-button { border: var(--jam-border-width-xs) solid var(--jam-color-outline-subtle) !important; background: var(--jam-color-surface-higher) !important; font-weight: 500; transition: background var(--jam-motion-fast) ease, border-color var(--jam-motion-fast) ease; }',
            '[data-archify-viewer] [data-viewer-part="toolbar"] jam-button[aria-pressed="true"] { border-color: var(--jam-color-fg-primary) !important; background: color-mix(in srgb, var(--jam-color-fg-primary) 14%, var(--jam-color-surface-higher)) !important; color: color-mix(in oklab, var(--jam-color-fg-primary) 62%, var(--jam-color-fg-default)) !important; font-weight: 650; }',
            '[data-archify-viewer] [data-viewer-part="toolbar"] jam-button[data-viewer-trigger="export"] { background: var(--jam-color-fg-strong, var(--jam-color-fg-default)) !important; color: var(--jam-color-surface-default) !important; border-color: transparent !important; font-weight: 650; padding-inline: 0.875rem !important; }',
            '[data-archify-viewer] [data-viewer-part="director"] { display: flex; flex-direction: row; flex-wrap: nowrap; align-items: center; gap: 0.25rem; }',
            '[data-archify-viewer] [data-viewer-part="director"] jam-button { border: var(--jam-border-width-xs) solid transparent !important; background: transparent; font-weight: 500; opacity: 0.84; white-space: nowrap; }',
            '[data-archify-viewer] [data-viewer-part="director"] jam-button:hover { opacity: 1; background: var(--jam-color-surface-lower) !important; }',
            '[data-archify-viewer] [data-viewer-part="director"] jam-button[aria-pressed="true"] { opacity: 1; font-weight: 650; border-color: color-mix(in srgb, var(--jam-color-fg-primary) 55%, var(--jam-color-outline-subtle)) !important; background: color-mix(in srgb, var(--jam-color-fg-primary) 14%, var(--jam-color-surface-higher)) !important; color: color-mix(in oklab, var(--jam-color-fg-primary) 62%, var(--jam-color-fg-default)) !important; }',
            '[data-archify-viewer] [data-viewer-part="navigation"] jam-button { font-weight: 550; border-radius: var(--jam-border-radius-s) !important; white-space: nowrap; }',
            '[data-archify-viewer] [data-viewer-part="navigation"] jam-button[aria-expanded="true"] { background: color-mix(in srgb, var(--jam-color-fg-primary) 16%, var(--jam-color-surface-higher)) !important; color: color-mix(in oklab, var(--jam-color-fg-primary) 62%, var(--jam-color-fg-default)) !important; font-weight: 650; }',
            '[data-archify-viewer] [data-viewer-legend] [data-legend-kind]:hover, [data-archify-viewer] [data-viewer-legend] [data-legend-kind]:focus-visible { border-color: var(--jam-color-fg-primary) !important; outline: none; }',
            '[data-archify-viewer] [data-viewer-legend] [data-legend-kind][aria-pressed="true"] { border-color: var(--jam-color-fg-primary) !important; background: color-mix(in srgb, var(--jam-color-fg-primary) 15%, var(--jam-color-surface-higher)) !important; color: color-mix(in oklab, var(--jam-color-fg-primary) 62%, var(--jam-color-fg-default)) !important; font-weight: 650; }',
            '[data-viewer-menu-item] { transition: background var(--jam-motion-fast) ease; }',
            '[data-viewer-menu-item]:not([aria-disabled="true"]):hover, [data-viewer-menu-item]:not([aria-disabled="true"]):focus-visible { background: color-mix(in srgb, var(--jam-color-fg-primary) 10%, var(--jam-color-surface-lower)); outline: none; }',
            '[data-viewer-menu-item][data-viewer-menu-active="true"] { background: color-mix(in srgb, var(--jam-color-fg-primary) 14%, var(--jam-color-surface-lower)); }',
            '[data-viewer-part="popup-body"] jam-button[aria-pressed="true"] { border-color: var(--jam-color-fg-primary) !important; background: color-mix(in srgb, var(--jam-color-fg-primary) 15%, var(--jam-color-surface-higher)) !important; color: color-mix(in oklab, var(--jam-color-fg-primary) 62%, var(--jam-color-fg-default)) !important; font-weight: 650; }',
            '@media (prefers-reduced-motion: no-preference) {',
            '  @keyframes archify-live-breathe { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }',
            '  [data-archify-viewer] [data-viewer-motion][aria-pressed="true"]::before { content: ""; display: inline-block; width: 0.4375rem; height: 0.4375rem; border-radius: 50%; background: var(--jam-color-fg-primary); margin-right: 0.3125rem; vertical-align: middle; animation: archify-live-breathe 2.2s ease-in-out infinite; }',
            '}'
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
                this.mapAbort?.abort();
                this.mapAbort = null;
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
                            scheduleHoverTrace(this, _id);
                        }
                    } else if (mode === 'idle') {
                        cancelHoverTrace(this, true);
                    } else {
                        cancelHoverTrace(this, false);
                    }
                }
            });
            this.spotlights.set(diagram.id, _controller);
        }
    }
    installTreeToggles(diagram = this.diagram) {
        if (diagram?.type !== 'tree') {
            return;
        }
        const _canvas = this.root.querySelector(`[data-viewer-canvas="${CSS.escape(diagram.id)}"]`);
        if (!_canvas || !_canvas.ownerDocument) {
            return;
        }
        const _tree = this.treeMaps.get(diagram.id);
        if (!_tree || !_tree.children.size) {
            return;
        }
        for (const [parentId, kids] of _tree.children.entries()) {
            if (!kids.length) {
                continue;
            }
            const _el = _canvas.querySelector(`[data-archify-node="${CSS.escape(parentId)}"]`);
            if (!_el) {
                continue;
            }
            let _pill = _el.querySelector(`[data-archify-tree-toggle="${CSS.escape(parentId)}"]`);
            if (!_pill) {
                _pill = jame({
                    type: 'button-ghost',
                    cap: '',
                    attrs: {
                        'data-archify-tree-toggle': parentId,
                        'jam-artifact-exclude': '',
                        role: 'button',
                        tabindex: '0'
                    },
                    style: {
                        position: 'absolute',
                        right: '0.375rem',
                        top: '0.375rem',
                        zIndex: 4,
                        minWidth: '1.375rem',
                        height: '1.125rem',
                        minHeight: '1.125rem',
                        padding: '0 0.3125rem',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        fontFamily: 'var(--jam-typography-font-family-mono)',
                        borderRadius: 'var(--jam-border-radius-s)',
                        border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                        background: 'var(--jam-color-surface-higher)',
                        color: 'var(--jam-color-fg-default)'
                    }
                });
                _el.appendChild(_pill);
            }
            this.syncTreeTogglePill(_pill, parentId, diagram);
        }
    }
    syncTreeTogglePill(pill, nodeId, diagram = this.diagram) {
        const _collapsed = this.isBranchCollapsed(nodeId, diagram);
        const _count = this.treeDescendantIds(nodeId, diagram).length;
        const _text = _collapsed ? `+${_count}` : '−';
        if ('cap' in pill) {
            pill.cap = _text;
        } else {
            pill.textContent = _text;
        }
        pill.setAttribute('aria-expanded', String(!_collapsed));
        pill.setAttribute('aria-label', `${_collapsed ? this.w.expandBranch : this.w.collapseBranch} (${_count})`);
    }
    applyTreeVisibility(diagram = this.diagram) {
        const _canvas = this.root.querySelector(`[data-viewer-canvas="${CSS.escape(diagram.id)}"]`);
        if (!_canvas) {
            return;
        }
        const _hiddenNodes = new Set();
        for (const node of diagram.index.nodes) {
            const _hidden = this.isNodeHiddenByTree(node.id, diagram);
            if (_hidden) {
                _hiddenNodes.add(node.id);
            }
            const _el = _canvas.querySelector(`[data-archify-node="${CSS.escape(node.id)}"]`);
            if (_el) {
                if (_hidden) {
                    _el.style.display = 'none';
                    _el.setAttribute('aria-hidden', 'true');
                    _el.setAttribute('data-archify-collapsed-descendant', 'true');
                } else {
                    if (_el.getAttribute('data-archify-collapsed-descendant') === 'true') {
                        _el.style.display = '';
                        _el.removeAttribute('aria-hidden');
                        _el.removeAttribute('data-archify-collapsed-descendant');
                    }
                }
            }
            const _pill = _el?.querySelector(`[data-archify-tree-toggle="${CSS.escape(node.id)}"]`);
            if (_pill) {
                this.syncTreeTogglePill(_pill, node.id, diagram);
            }
            if (_el) {
                if (this.isBranchCollapsed(node.id, diagram)) {
                    _el.setAttribute('data-archify-branch-collapsed', 'true');
                } else {
                    _el.removeAttribute('data-archify-branch-collapsed');
                }
            }
        }
        if (typeof lychee !== 'undefined') {
            for (const edge of diagram.index.edges) {
                const _line = lychee.get(_canvas, edge.id);
                if (_line && typeof _line.setVisible === 'function') {
                    _line.setVisible(!_hiddenNodes.has(edge.from) && !_hiddenNodes.has(edge.to));
                }
            }
        }
        if (diagram === this.diagram) {
            this.syncTreeExpandAll();
        }
    }
    syncTreeExpandAll() {
        const _host = this.part('tree-actions');
        if (!_host) {
            return;
        }
        const _collapsed = this.collapsedTrees.get(this.diagram?.id);
        const _count = this.diagram?.type === 'tree' ? _collapsed?.size || 0 : 0;
        replace(
            _host,
            _count > 0
                ? [
                      button(
                          `⊞ ${this.w.expandAll || 'Expand all'} (${_count})`,
                          () => this.expandAllBranches(),
                          { 'data-viewer-expand-all': String(_count), 'aria-label': this.w.expandAll || 'Expand all' },
                          {
                              background: 'color-mix(in srgb, var(--jam-color-surface-higher) 94%, transparent)',
                              border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)',
                              color: 'color-mix(in oklab, var(--jam-color-fg-primary) 62%, var(--jam-color-fg-default))',
                              fontWeight: 650,
                              boxShadow: 'var(--jam-shadow-s)'
                          }
                      )
                  ]
                : []
        );
    }
    expandAllBranches() {
        const _set = this.collapsedTrees.get(this.diagram?.id);
        if (!_set?.size) {
            return false;
        }
        _set.clear();
        this.applyTreeVisibility(this.diagram);
        if (this.outlineOpen) {
            renderOutline(this);
        }
        if (this.panelMode === 'passport') {
            renderPassport(this);
        }
        return true;
    }
    toggleBranch(nodeId) {
        const _set = this.collapsedTrees.get(this.diagram.id);
        if (!_set || !this.treeChildIds(nodeId).length) {
            return;
        }
        if (_set.has(nodeId)) {
            _set.delete(nodeId);
        } else {
            _set.add(nodeId);
        }
        this.applyTreeVisibility(this.diagram);
        if (this.outlineOpen) {
            renderOutline(this);
        }
        if (this.panelMode === 'passport') {
            renderPassport(this);
        }
    }
    setBranchCollapsed(nodeId, collapsed) {
        const _set = this.collapsedTrees.get(this.diagram.id);
        if (!_set || !this.treeChildIds(nodeId).length) {
            return false;
        }
        const _had = _set.has(nodeId);
        if (collapsed && !_had) {
            _set.add(nodeId);
        } else if (!collapsed && _had) {
            _set.delete(nodeId);
        } else {
            return false;
        }
        this.applyTreeVisibility(this.diagram);
        if (this.outlineOpen) {
            renderOutline(this);
        }
        if (this.panelMode === 'passport') {
            renderPassport(this);
        }
        return true;
    }
    revealNodeInTree(nodeId) {
        const _set = this.collapsedTrees.get(this.diagram.id);
        const _parents = this.treeMaps.get(this.diagram.id)?.parent;
        if (!_set?.size || !_parents) {
            return false;
        }
        let _cur = _parents.get(nodeId);
        let _changed = false;
        const _seen = new Set([nodeId]);
        while (_cur && !_seen.has(_cur)) {
            if (_set.delete(_cur)) {
                _changed = true;
            }
            _seen.add(_cur);
            _cur = _parents.get(_cur);
        }
        if (_changed) {
            this.applyTreeVisibility(this.diagram);
        }
        return _changed;
    }
    ensureEdgeHitPaths(diagram = this.diagram) {
        const _canvas = this.root.querySelector(`[data-viewer-canvas="${CSS.escape(diagram.id)}"]`);
        if (!_canvas || typeof lychee === 'undefined') {
            return;
        }
        for (const edge of diagram.index.edges) {
            const _line = lychee.get(_canvas, edge.id);
            if (_line && !_line.option?.hitWidth && typeof _line.redraw === 'function') {
                try {
                    _line.redraw({ hitWidth: 14 });
                } catch {}
            }
        }
    }
    toggleOutline(forceOpen) {
        const _outline = this.part('outline');
        if (!_outline) {
            return;
        }
        const _narrow = this.root.clientWidth > 0 && this.root.clientWidth < OUTLINE_MIN_WIDTH_PX;
        const _next = forceOpen !== undefined ? Boolean(forceOpen) : !this.outlineOpen;
        const _targetOpen = _narrow ? false : _next;
        this.outlineOpen = _targetOpen;
        if (_outline.foldable) {
            if (_targetOpen) {
                _outline.foldable.unfold();
            } else {
                _outline.foldable.fold();
            }
        } else {
            _outline.style.display = _targetOpen ? 'flex' : 'none';
        }
        if (_targetOpen) {
            renderOutline(this);
        }
        this.syncExpandedTriggers();
    }
    syncOutlineWidth() {
        const _outline = this.part('outline');
        if (!_outline) {
            return;
        }
        if (this.root.clientWidth > 0 && this.root.clientWidth < OUTLINE_MIN_WIDTH_PX && this.outlineOpen) {
            this.toggleOutline(false);
        }
    }
    mount() {
        this.installDepthStyles();
        this.ensurePopup();
        this.renderChrome();
        this.renderLegends();
        this.installSpotlights();
        for (const diagram of this.options.diagrams) {
            this.installTreeToggles(diagram);
        }
        if (this.showThemeToggle && typeof globalThis.jam?.bindEvent === 'function') {
            const _onDarkMode = () => {
                if (!this.disposed) {
                    this.renderToolbar();
                }
            };
            globalThis.jam.bindEvent(this.root, 'darkmodechange', _onDarkMode);
            this.restoreInput.push(() => globalThis.jam.unbindEvent(this.root, 'darkmodechange', _onDarkMode));
        }
        if (!this.isStandalone && this.options.followHostLocale !== false && typeof globalThis.mango?.sub === 'function') {
            const _onLocaleRev = () => {
                if (!this.disposed) {
                    const _next = globalThis.jam?.getLocale?.() || document.documentElement?.lang;
                    if (_next) {
                        this.setLocale(_next);
                    }
                }
            };
            globalThis.mango.sub('jam-i18n-revision', _onLocaleRev);
            this.restoreInput.push(() => globalThis.mango?.unsub?.('jam-i18n-revision', _onLocaleRev));
        }
        const _outline = this.part('outline');
        if (_outline) {
            this.listen(_outline, 'foldchange', (event) => {
                this.outlineOpen = !event.detail?.folded;
                if (this.outlineOpen) {
                    renderOutline(this);
                }
                this.syncExpandedTriggers();
            });
        }
        this.listen(document, 'keydown', (event) => {
            const _inPopup = this.popupContains(event.target);
            if (_inPopup || this.root.contains(event.target) || (event.target === document.body && document.querySelector('[data-archify-viewer]') === this.root)) {
                this.keydown(event);
            }
        });
        this.listen(this.root, 'click', (event) => this.click(event));
        this.listen(this.root, 'dblclick', (event) => this.dblclick(event));
        this.listen(this.root, 'pointerover', (event) => this.intentPointerOver(event));
        this.listen(this.root, 'pointerout', (event) => this.intentPointerOut(event));
        this.listen(document, 'visibilitychange', () => {
            if (document.hidden) {
                this.pause();
                this.stopAmbient();
                cancelHoverTrace(this, false);
            } else {
                this.syncAmbient();
            }
        });
        this.listen(window, 'beforeprint', () => {
            this.stop();
            this.stopAmbient();
            cancelHoverTrace(this, false);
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
                cancelHoverTrace(this, false);
                this.renderToolbar();
            }
        });
        this.observer = new ResizeObserver(() => {
            this.syncOutlineWidth();
            this.scheduleGeometry();
        });
        this.observer.observe(this.root);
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
                    this.ensureEdgeHitPaths(this.diagram);
                    this.applyTreeVisibility(this.diagram);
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
    effectiveWheelPolicy() {
        if (this.presenting) {
            return 'always';
        }
        return this.options.wheelPolicy ?? (this.isStandalone ? 'always' : 'modifier');
    }
    syncCameraWheelPolicies() {
        const _policy = this.effectiveWheelPolicy();
        for (const camera of this.cameras) {
            camera.wheelPolicy = _policy;
        }
    }
    installCameras() {
        for (const canvas of this.root.querySelectorAll('[data-viewer-canvas]')) {
            const _camera = canvas.jampanzoom;
            if (!_camera || this.cameras.has(_camera)) {
                continue;
            }
            this.cameras.add(_camera);
            _camera.fitOnResize = true;
            _camera.wheelPolicy = this.effectiveWheelPolicy();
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
        cancelHoverTrace(this, false);
        this.cancelExports();
        this.mapAbort?.abort();
        this.mapAbort = null;
        this.abort.abort();
        this.observer?.disconnect();
        cancelAnimationFrame(this.frame);
        this.depthStyle?.remove();
        this.depthStyle = null;
        this.edgeAnchor?.remove();
        this.edgeAnchor = null;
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
            this.syncTreeExpandAll();
            const _outlineHeader = this.part('outline-header');
            if (_outlineHeader) {
                replace(_outlineHeader, [label(this.w.outline, { fontSize: '0.8125rem', fontWeight: 700, flex: '1', minWidth: '0' }), button('×', () => this.toggleOutline(false), { 'aria-label': this.w.close }, { minHeight: '1.5rem', padding: '0.125rem 0.4375rem' })]);
            }
        });
    }
    toggleMotion() {
        this.setMotion(!this.motion);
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
                ...(this.showPresetToggle ? [button(`⊞ ${_presetLabel} ▾`, () => this.open('preset'), { 'aria-label': `${this.w.preset} · ${_presetLabel}`, 'aria-expanded': String(this.panelMode === 'preset'), 'data-viewer-trigger': 'preset' })] : []),
                { ...button(`${this.motion ? this.w.live : `○ ${this.w.still}`}`, () => this.toggleMotion(), { 'aria-label': `${this.w.motion} · ${this.motion ? this.w.live : this.w.still}`, 'aria-pressed': String(this.motion), 'data-viewer-motion': '' }), disabled: this.embedStatic || !!this.reduced?.matches },
                button(`⛶ ${this.w.present}`, () => this.presentation(), { 'aria-label': this.w.present, 'aria-pressed': String(!!this.presenting), 'data-viewer-present': '' }),
                ...(this.showLocaleToggle ? [button(this.w.locale, () => this.setLocale(this.locale === 'en' ? 'zh-CN' : 'en'), { 'data-viewer-locale': '' })] : []),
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
        this.part('navigation')?.querySelector('[data-viewer-tool="outline"]')?.setAttribute('aria-expanded', String(this.outlineOpen));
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
            replace(this.part('navigation'), [...(this.part('outline') ? [button(`☰ ${this.w.outline}`, () => this.toggleOutline(), { 'aria-label': this.w.outline, 'aria-expanded': String(this.outlineOpen), 'data-viewer-tool': 'outline' })] : []), ...['path', 'map', 'lens', 'find', 'guide'].map((name) => button(`${_icons[name]} ${this.w[name]}`, () => this.open(name), { 'aria-label': this.w[name], 'aria-expanded': String(this.panelMode === name), 'data-viewer-tool': name })), label('|', { opacity: 0.25, padding: '0 0.125rem', userSelect: 'none', pointerEvents: 'none' }), button('−', () => this.zoom(0.8), { 'aria-label': this.locale === 'zh-CN' ? '缩小' : 'Zoom out' }), button(`${_percent}% · ${_depth.toUpperCase()}`, () => this.fit(), { 'aria-label': this.w.fit, 'data-viewer-zoom': '' }), button('+', () => this.zoom(1.25), { 'aria-label': this.locale === 'zh-CN' ? '放大' : 'Zoom in' })]);
        });
    }
    legendEntries(diagram = this.diagram) {
        return diagram.index.legend(diagram.legend?.mode || 'auto', diagram.legend?.overrides || {});
    }
    legendCaption(entry, diagram = this.diagram) {
        const _override = diagram.legend?.overrides?.[entry.key]?.label;
        const _zh = this.locale === 'zh-CN';
        const _variants = {
            default: ['Relationship', '关系'],
            emphasis: ['Primary flow', '主要流程'],
            security: ['Security / policy', '安全 / 策略'],
            dashed: ['Optional / async', '可选 / 异步'],
            return: ['Return', '返回'],
            pk: ['PK · Primary key', 'PK · 主键'],
            fk: ['FK · Foreign key', 'FK · 外键'],
            uk: ['UK · Unique key', 'UK · 唯一键'],
            one: ['One (1)', '一对一 / 一 (1)'],
            many: ['Many (N)', '多 (N)'],
            optional: ['Optional (0..1)', '可选 (0..1)'],
            inheritance: ['Inheritance', '继承'],
            realization: ['Realization', '实现'],
            composition: ['Composition', '组合'],
            aggregation: ['Aggregation', '聚合'],
            association: ['Association', '关联'],
            dependency: ['Dependency', '依赖'],
            error: ['Error / critical', '错误 / 关键路径'],
            incomplete: ['In progress', '进行中']
        };
        if (entry.category === 'service') {
            return `${_override || entry.label} · ${entry.count}`;
        }
        return `${_override || (entry.category === 'node' ? roleLabel(entry.key, this.locale) : _variants[entry.key]?.[_zh ? 1 : 0] || entry.label)} · ${entry.count}`;
    }
    legendStyle() {
        return { position: 'absolute', left: '1.75rem', bottom: '1.125rem', gap: '0.4375rem', maxWidth: 'calc(100% - 3.5rem)', fontSize: '0.8125rem', zIndex: 3 };
    }
    legendItem(entry, diagram = this.diagram, { interactive = false } = {}) {
        const _caption = this.legendCaption(entry, diagram);
        const _spec = legendSwatchSpec(entry, diagram.type || 'architecture');
        const _isLine = _spec.shape === 'line';
        const _isBar = _spec.shape === 'bar';
        const _swatch = {
            type: 'container',
            ...(_spec.color ? { color: _spec.color } : {}),
            attrs: { 'data-legend-swatch': entry.key, 'aria-hidden': 'true' },
            style: {
                display: 'inline-block',
                width: _isLine ? '0.875rem' : _isBar ? '0.875rem' : '0.5625rem',
                height: _isLine ? '0.375rem' : _isBar ? '0.5625rem' : '0.5625rem',
                borderRadius: _isLine || _isBar ? 'var(--jam-border-radius-xxs)' : '50%',
                background: _spec.background,
                border: _spec.border,
                boxSizing: 'border-box',
                flex: 'none'
            }
        };
        const _baseStyle = {
            display: 'inline-flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '0.375rem',
            padding: '0.1875rem 0.5625rem',
            minHeight: '1.5rem',
            borderRadius: '999rem',
            border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)',
            background: 'color-mix(in srgb, var(--jam-color-surface-higher) 86%, transparent)',
            boxSizing: 'border-box',
            flex: 'none',
            ...(interactive ? { cursor: 'pointer', userSelect: 'none' } : {})
        };
        const _textNode = label(_caption, { fontSize: '0.7rem', fontWeight: 550, lineHeight: 1.2, whiteSpace: 'nowrap', color: 'var(--jam-color-fg-default)' });
        if (!interactive) {
            return {
                type: 'container',
                attrs: { 'data-legend-item': entry.key },
                style: _baseStyle,
                components: [_swatch, _textNode]
            };
        }
        const _pressed = this.lensKinds.includes(entry.key);
        return {
            type: 'container',
            attrs: {
                role: 'button',
                tabindex: '0',
                'aria-label': _caption,
                'aria-pressed': String(_pressed),
                'data-legend-kind': entry.key,
                'data-legend-item': entry.key
            },
            style: _baseStyle,
            onclick: () => this.toggleLens(entry.key),
            onkeydown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    this.toggleLens(entry.key);
                }
            },
            components: [_swatch, _textNode]
        };
    }
    exportLegend() {
        const _entries = this.legendEntries();
        return _entries.length ? [row([label(this.w.legend, { fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '.08em', opacity: 0.65 }), ..._entries.map((entry) => this.legendItem(entry, this.diagram, { interactive: false }))], this.legendStyle())] : [];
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
            replace(_legend, _entries.length ? [label(this.w.legend, { fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '.08em', opacity: 0.65 }), ..._entries.map((entry) => this.legendItem(entry, diagram, { interactive: entry.interactive }))] : []);
        }
    }
    async showDiagram(id) {
        const _diagram = this.options.diagrams.find((diagram) => diagram.id === id);
        if (!_diagram || _diagram === this.diagram) {
            return;
        }
        this.stop();
        this.stopAmbient();
        cancelHoverTrace(this, false);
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
        replace(this.part('supporting'), [...readerCardStrip(this.options.cards, { id: `${this.root.id || 'archify'}-cards` }), ...this.options.supporting, ...readerCardStrip(this.diagram.cards, { id: `${this.diagram.id}-cards` }), ...(this.diagram.supporting || [])]);
        if (this.outlineOpen) {
            renderOutline(this);
        }
        await this.awaitLayout();
        this.installCameras();
        this.installSpotlights();
        this.installTreeToggles(_diagram);
        this.ensureEdgeHitPaths(_diagram);
        this.applyTreeVisibility(_diagram);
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
        stopAmbientChoreography(this);
    }
    planAmbientRelay() {
        return planAmbientRelay(this);
    }
    syncAmbient() {
        syncAmbientChoreography(this);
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
                renderMap(this);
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
    setPresenting(active) {
        const _next = Boolean(active);
        if (this.presenting === _next) {
            return;
        }
        this.presenting = _next;
        this.syncCameraWheelPolicies();
        this.renderToolbar();
    }
    presentation() {
        const _next = !this.presenting;
        const _detail = { presenting: _next, viewer: this.root, diagramId: this.diagram.id };
        let _hostHandled = false;
        if (typeof this.options.onPresent === 'function') {
            _hostHandled = this.options.onPresent(_detail) === true;
        }
        if (!_hostHandled && typeof this.root?.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            const _event = new CustomEvent('archify:present', { bubbles: true, composed: true, cancelable: true, detail: _detail });
            this.root.dispatchEvent(_event);
            if (_event.defaultPrevented) {
                _hostHandled = true;
            }
        }
        this.presenting = _next;
        this.syncCameraWheelPolicies();
        if (!_hostHandled) {
            const _supporting = this.part('supporting');
            const _diagrams = this.part('diagrams');
            const _stage = this.part('stage');
            if (_supporting) {
                _supporting.style.display = this.presenting ? 'none' : 'flex';
            }
            if (_diagrams) {
                _diagrams.style.display = this.presenting ? 'none' : 'flex';
            }
            if (_stage) {
                _stage.style.height = this.presenting ? 'calc(100vh - 8.5rem)' : '';
            }
        }
        this.renderToolbar();
        this.fit();
    }
    navigateDrilldown(target) {
        const _entry = typeof target === 'string' ? { href: target } : target;
        if (!_entry) {
            return;
        }
        if (_entry.diagram && !_entry.href) {
            void this.showDiagram(_entry.diagram);
            return;
        }
        const _safe = validateSameDirHref(_entry.href, 'Drilldown link');
        const _currentFile = location.pathname.split('/').pop();
        const _target = new URL(_safe, location.href);
        if (_currentFile && /^[A-Za-z0-9][A-Za-z0-9._-]*\.html$/i.test(_currentFile) && !_target.searchParams.has('from')) {
            _target.searchParams.set('from', _currentFile);
        }
        location.href = _target.href;
    }
    pickRouteSource(id) {
        if (!this.index.nodeById.has(id)) {
            return;
        }
        this.stop();
        this.routeSource = id;
        const _reachable = this.index.reach(id, 'downstream').nodeIds.filter((entry) => entry !== id);
        this.selection = { type: 'route-pick', source: id, nodeIds: [id], peerIds: _reachable, edgeIds: [] };
        this.panelMode = 'path';
        this.paintSelection();
        this.renderPanel();
        this.status(`${this.w.source} · ${this.index.nodeById.get(id).label}`);
    }
    handleRouteCanvasClick(id) {
        if (!this.routeSource || this.selection?.type === 'route') {
            this.pickRouteSource(id);
            return;
        }
        if (id === this.routeSource) {
            return;
        }
        const _route = this.index.route(this.routeSource, id);
        if (_route) {
            this.chooseRoute(this.routeSource, id);
        } else {
            this.status(this.w.noRoute);
        }
    }
    click(event) {
        const _treeToggle = event.target.closest?.('[data-archify-tree-toggle]');
        if (_treeToggle && this.canvas?.contains(_treeToggle)) {
            event.stopPropagation?.();
            this.toggleBranch(_treeToggle.dataset.archifyTreeToggle);
            return;
        }
        const _nodeEl = event.target.closest?.('[data-archify-node]');
        if (_nodeEl && this.canvas?.contains(_nodeEl)) {
            event.stopPropagation?.();
            const _id = _nodeEl.dataset.archifyNode;
            if (this.panelMode === 'path') {
                this.handleRouteCanvasClick(_id);
                return;
            }
            const _node = this.index.nodeById.get(_id);
            const _drills = _node?.drilldowns;
            if (_drills?.length === 1 && !event.altKey) {
                this.navigateDrilldown(_drills[0]);
                return;
            }
            if (_drills?.length > 1 && (event.ctrlKey || event.metaKey)) {
                this.navigateDrilldown(_drills[0]);
                return;
            }
            this.focus(_id);
            return;
        }
        const _edgeHit = event.target.closest?.('[jam-lychee-connection]');
        if (_edgeHit && this.canvas?.contains(_edgeHit)) {
            const _edgeId = _edgeHit.getAttribute('jam-lychee-connection');
            if (_edgeId && this.index.edgeById.has(_edgeId)) {
                event.stopPropagation?.();
                this.relationship(_edgeId);
                return;
            }
        }
        if (event.target === this.canvas || event.target === this.part('viewport')) {
            this.close();
            this.clear();
        }
    }
    dblclick(event) {
        const _nodeEl = event.target.closest?.('[data-archify-node]');
        if (_nodeEl && this.canvas?.contains(_nodeEl)) {
            const _drills = this.index.nodeById.get(_nodeEl.dataset.archifyNode)?.drilldowns;
            if (_drills?.length > 1) {
                this.navigateDrilldown(_drills[0]);
            }
        }
    }
    intentPointerOver(event) {
        if (this.selection || this.panelMode || this.playState !== 'idle' || event.buttons || (event.pointerType && event.pointerType !== 'mouse')) {
            return;
        }
        const _kind = event.target.closest?.('[data-legend-kind]');
        if (_kind) {
            this.preview = { type: 'lens', ...this.index.lens([_kind.dataset.legendKind]) };
            this.paintSelection();
            return;
        }
        const _edgeHit = event.target.closest?.('[jam-lychee-connection]');
        if (_edgeHit && this.canvas?.contains(_edgeHit)) {
            const _edgeId = _edgeHit.getAttribute('jam-lychee-connection');
            const _edge = this.index.edgeById.get(_edgeId);
            if (_edge && this.preview?.id !== _edgeId) {
                this.preview = { type: 'relation', id: _edgeId, nodeIds: [_edge.from, _edge.to], edgeIds: [_edgeId] };
                this.status(`${this.w.intent} · ${this.index.nodeById.get(_edge.from)?.label} → ${this.index.nodeById.get(_edge.to)?.label}${_edge.label ? ` · ${_edge.label}` : ''}`);
                this.paintSelection();
            }
        }
    }
    intentPointerOut(event) {
        const _host = event.target.closest?.('[data-legend-kind]');
        if (_host && !_host.contains(event.relatedTarget)) {
            this.preview = null;
            this.paintSelection();
            return;
        }
        const _edgeHit = event.target.closest?.('[jam-lychee-connection]');
        if (_edgeHit && this.preview?.type === 'relation' && event.relatedTarget !== _edgeHit) {
            this.preview = null;
            this.paintSelection();
        }
    }
    focus(id, locate = true) {
        const _node = this.index.nodeById.get(id);
        if (!_node) {
            return;
        }
        this.revealNodeInTree(id);
        if (!this.popupContains(document.activeElement)) {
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
        if (!this.popupContains(document.activeElement)) {
            this.trigger = document.activeElement;
            this.triggerMode = null;
        } else if (!this.trigger?.isConnected) {
            this.trigger = this.node(_edge.from);
            this.triggerMode = null;
        }
        this.stop();
        this.preview = null;
        this.selection = { type: 'relation', id, nodeIds: [_edge.from, _edge.to], edgeIds: [id] };
        this.panelMode = 'relation';
        this.paintSelection();
        this.renderPanel();
        this.writeLink();
    }
    stepRelationship(delta) {
        const _edges = this.index.edges;
        if (!_edges.length) {
            return;
        }
        const _cur = _edges.findIndex((edge) => edge.id === this.selection?.id);
        const _next = _cur < 0 ? 0 : (_cur + delta + _edges.length) % _edges.length;
        this.relationship(_edges[_next].id);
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
        this.mapAbort?.abort();
        this.mapAbort = null;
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
    ensureEdgeAnchor(edgeId) {
        const _canvas = this.canvas;
        if (!_canvas || !_canvas.ownerDocument || typeof lychee === 'undefined') {
            return null;
        }
        const _line = lychee.get(_canvas, edgeId);
        const _layout = _line?.getMiddleSegmentLayout?.() || _line?.getLayout?.(0.5);
        if (!_layout?.position || !Number.isFinite(_layout.position.x) || !Number.isFinite(_layout.position.y)) {
            return null;
        }
        if (!this.edgeAnchor || this.edgeAnchor.parentElement !== _canvas) {
            this.edgeAnchor?.remove();
            const _el = _canvas.ownerDocument.createElement('div');
            _el.setAttribute('data-viewer-edge-anchor', '');
            _el.setAttribute('jam-artifact-exclude', '');
            _el.setAttribute('aria-hidden', 'true');
            Object.assign(_el.style, { position: 'absolute', width: '2px', height: '2px', pointerEvents: 'none', background: 'transparent' });
            _canvas.appendChild(_el);
            this.edgeAnchor = _el;
        }
        this.edgeAnchor.style.left = `${_layout.position.x}px`;
        this.edgeAnchor.style.top = `${_layout.position.y}px`;
        return this.edgeAnchor;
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
            const _mid = this.ensureEdgeAnchor(this.selection.id);
            if (_mid) {
                return _mid;
            }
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
                position: mode === 'relation' ? 'top' : 'right',
                align: mode === 'relation' ? ['center'] : ['top'],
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
            clickElsewhere2Hide: mode !== 'path',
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
        if (this.panelMode !== 'map') {
            this.mapAbort?.abort();
            this.mapAbort = null;
        }
        switch (this.panelMode) {
            case 'find':
                renderFinder(this);
                break;
            case 'passport':
                renderPassport(this);
                break;
            case 'relation':
                renderRelationship(this);
                break;
            case 'path':
                renderRoute(this);
                break;
            case 'lens':
                renderLens(this);
                break;
            case 'map':
                this.panel(this.w.map, [box([], { position: 'relative', display: 'block', height: '11.25rem', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', borderRadius: 'var(--jam-border-radius-s)', overflow: 'hidden', background: 'var(--jam-color-surface-lower)' }, { 'data-viewer-radar': '', tabindex: '0', 'aria-label': this.w.map })]);
                setupMap(this);
                renderMap(this);
                break;
            case 'preset':
                renderPresetMenu(this);
                break;
            case 'chapters':
                renderChaptersMenu(this);
                break;
            case 'guide':
                renderGuide(this);
                break;
            case 'export':
                renderExport(this);
                break;
        }
    }
    renderResults() {
        renderResults(this);
    }
    renderPassport() {
        renderPassport(this);
    }
    renderRoute() {
        renderRoute(this);
    }
    renderMap() {
        renderMap(this);
    }
    setupMap() {
        setupMap(this);
    }
    reach(direction) {
        if (!this.selection?.id) {
            return;
        }
        this.selection = { type: 'reach', id: this.selection.id, ...this.index.reach(this.selection.id, direction) };
        this.paintSelection();
        renderPassport(this);
        this.writeLink();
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
    chooseRoute(source, target) {
        this.stop();
        const _route = this.index.route(source, target);
        this.selection = _route ? { type: 'route', ..._route, stepIndex: null } : null;
        this.routeSource = source;
        this.panelMode = 'path';
        this.paintSelection();
        this.renderPanel();
        this.status(_route ? _route.edgeIds.join(' → ') : this.w.noRoute);
        this.writeLink();
    }
    setRouteJourneyStep(stepIndex) {
        if (this.selection?.type !== 'route') {
            return;
        }
        const _len = this.selection.nodeIds.length;
        const _next = stepIndex === null ? null : Math.max(0, Math.min(_len - 1, stepIndex));
        this.selection = { ...this.selection, stepIndex: _next };
        this.paintSelection();
        renderRoute(this);
        if (_next === null) {
            this.fit();
        } else {
            const _nodeEl = this.node(this.selection.nodeIds[_next]);
            if (_nodeEl) {
                pear.locate(_nodeEl, Math.max(1, pear.getViewport(this.canvas)?.scale ?? 1), 180);
            }
        }
    }
    stepRouteJourney(delta) {
        if (this.selection?.type !== 'route') {
            return;
        }
        const _len = this.selection.nodeIds.length;
        const _cur = this.selection.stepIndex;
        const _next = _cur === null ? (delta > 0 ? 0 : _len - 1) : (_cur + delta + _len) % _len;
        this.setRouteJourneyStep(_next);
    }
    paintSelection() {
        const _canvas = this.canvas;
        const _active = this.selection || this.preview;
        const _spotlight = this.spotlights.get(this.diagram.id);
        let _focalIds = [...new Set(_active?.nodeIds || [])];
        let _peerIds = [...new Set(_active?.peerIds || [])];
        let _badges;

        if (_active?.type === 'route-pick' && _active.source) {
            _focalIds = [_active.source];
            _badges = ['FROM'];
        } else if (_active?.type === 'route' && _active.nodeIds?.length) {
            const _step = _active.stepIndex;
            if (Number.isInteger(_step) && _active.nodeIds[_step]) {
                _focalIds = [_active.nodeIds[_step]];
                _peerIds = _active.nodeIds.filter((_, idx) => idx !== _step);
                _badges = [`${_step + 1}/${_active.nodeIds.length}`];
            } else {
                _focalIds = [..._active.nodeIds];
                _badges = _focalIds.map((_, idx) => (idx === 0 ? 'FROM' : idx === _focalIds.length - 1 ? 'TO' : String(idx + 1)));
            }
        }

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
                        ...(_badges ? { badges: _badges } : {}),
                        locatorOptions: {
                            breathe: this.playState === 'playing'
                        }
                    }
                );
            }
        }
        if (this.outlineOpen) {
            renderOutline(this);
        }
        this.syncAmbient();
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
            renderRoute(this);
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
            renderRoute(this);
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
        if (event.isComposing) {
            return;
        }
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
        if (this.panelMode === 'relation' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            event.preventDefault();
            this.stepRelationship(event.key === 'ArrowRight' ? 1 : -1);
            return;
        }
        if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && event.target.matches?.('[data-archify-node]')) {
            const _nodeId = event.target.dataset.archifyNode;
            if (this.treeChildIds(_nodeId).length) {
                event.preventDefault();
                this.setBranchCollapsed(_nodeId, event.key === 'ArrowLeft');
                return;
            }
        }
        if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('[data-archify-node]')) {
            event.preventDefault();
            const _nodeId = event.target.dataset.archifyNode;
            if (this.panelMode === 'path') {
                this.handleRouteCanvasClick(_nodeId);
            } else {
                this.focus(_nodeId);
            }
            return;
        }
        const _actions = {
            '/': () => this.open('find'),
            r: () => this.open('path'),
            l: () => this.open('lens'),
            m: () => this.open('map'),
            o: () => this.toggleOutline(),
            '?': () => this.open('guide'),
            p: () => (this.playState === 'playing' ? this.pause() : this.playStory()),
            '[': () => (this.panelMode === 'relation' ? this.stepRelationship(-1) : this.chooseChapter(Math.max(0, this.chapter - 1))),
            ']': () => (this.panelMode === 'relation' ? this.stepRelationship(1) : this.chooseChapter(Math.min(this.index.chapters.length - 1, this.chapter + 1))),
            f: () => this.presentation(),
            ...(this.showPresetToggle ? { s: () => this.open('preset') } : {}),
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
    cancelExports() {
        for (const controller of this.exports) {
            controller.abort(new DOMException('The diagram changed or closed.', 'AbortError'));
        }
        this.exports.clear();
    }
    async encode(format, card = false, semantic = false, extra = {}) {
        const _selection = semantic ? this.selection : null;
        if (semantic && !['route', 'reach'].includes(_selection?.type)) {
            throw new Error('Choose a current route or reach before exporting a semantic card.');
        }
        const _controller = new AbortController();
        this.exports.add(_controller);
        try {
            const _darkMode = extra.darkMode !== undefined ? Boolean(extra.darkMode) : jam.isDarkMode();
            const _blob = await exportDiagram(this.diagram, { format, card, darkMode: _darkMode, preset: this.preset, legend: this.exportLegend(), signal: _controller.signal, stops: format === 'webm' ? this.recordingSteps() : undefined, selection: _selection });
            if (semantic && this.selection !== _selection) {
                throw new Error('The semantic card selection changed during export.');
            }
            return _blob;
        } finally {
            this.exports.delete(_controller);
        }
    }
    async save(format, card = false, semantic = false, extra = {}) {
        const _diagram = this.diagram;
        this.close();
        try {
            this.status(this.locale === 'zh-CN' ? '正在生成导出…' : 'Preparing export…');
            const _blob = await this.encode(format, card, semantic, extra);
            if (this.abort.signal.aborted || this.diagram !== _diagram) {
                return;
            }
            const _url = URL.createObjectURL(_blob);
            this.urls.add(_url);
            const _anchor = document.createElement('a');
            _anchor.href = _url;
            const _ext = extra.ext || (format === 'svg-current' ? 'svg' : format);
            const _suffix = extra.suffix || '';
            _anchor.download = `${_diagram.id}${semantic ? '-semantic' : ''}${card ? '-card' : ''}${_suffix}.${_ext}`;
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
        return { diagram: this.diagram.id, locale: this.locale, preset: this.preset, readingDepth: this.readingDepth, motion: this.motion, panel: this.panelMode, outlineOpen: this.outlineOpen, selection: this.selection ? { type: this.selection.type, nodeIds: this.selection.nodeIds, edgeIds: this.selection.edgeIds } : null, chapter: this.index.chapters[this.chapter]?.id, beat: this.beat, playback: this.playState, viewport: pear.getViewport(this.canvas), nodes: this.index.nodes.length, edges: this.index.edges.length };
    }
    async verify(formats = ['png', 'jpeg', 'webp', 'svg', 'card']) {
        return verifyViewerInstance(this, formats);
    }
    async verifyDiagrams() {
        return verifyViewerDiagrams(this);
    }
}
