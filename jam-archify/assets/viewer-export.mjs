import { buildSemanticIndex } from './semantics.mjs';
import { presetStyle, changePalette } from './viewer-ui.mjs';
import { resolveBrandMark } from './brands.mjs';

let exportSequence = 0;
const svgNamespace = 'http://www.w3.org/2000/svg';
const safeId = /^[A-Za-z_][A-Za-z0-9_-]*$/;
const behaviorKeys = new Set(['archify', 'methods', 'on', 'once', 'events', 'listeners', 'watch', 'plugins', 'autofocus', 'ref', 'parent']);
const isBehavior = (key) => behaviorKeys.has(key) || /^on[a-z]/i.test(key);
const plain = (value) => value && Object.getPrototypeOf(value) === Object.prototype;

function staticCopy(value, idMap, key = '') {
    if (value === null || value === undefined || ['string', 'number', 'boolean'].includes(typeof value)) {
        if (typeof value === 'string') {
            if (['href', 'xlink:href'].includes(key) && value.startsWith('#') && idMap.has(value.slice(1))) {
                return `#${idMap.get(value.slice(1))}`;
            }
            if (['for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns'].includes(key)) {
                return value
                    .split(/\s+/)
                    .map((id) => idMap.get(id) ?? id)
                    .join(' ');
            }
            return value.replace(/url\(\s*(['"]?)#([^\s)'";]+)\1\s*\)/g, (match, quote, id) => (idMap.has(id) ? `url(#${idMap.get(id)})` : match));
        }
        return value;
    }
    if (typeof value === 'function') {
        throw new TypeError(`Export requires static native JAML; ${key || 'value'} is executable.`);
    }
    if (Array.isArray(value)) {
        return value.map((item) => staticCopy(item, idMap, key));
    }
    if (!plain(value)) {
        throw new TypeError(`Export cannot privately reconstruct ${key || 'a non-static value'}.`);
    }
    return Object.fromEntries(
        Object.entries(value)
            .filter(([property]) => !isBehavior(property))
            .map(([property, item]) => [property, staticCopy(item, idMap, property)])
    );
}

function remapSelector(selector, idMap, subject, exact = true) {
    if (typeof selector !== 'string') {
        throw new TypeError(`${subject} requires a native selector.`);
    }
    if (exact) {
        if (!selector.startsWith('#') || !idMap.has(selector.slice(1))) {
            throw new TypeError(`${subject} requires one known native #ID.`);
        }
        return `#${idMap.get(selector.slice(1))}`;
    }
    return selector.replace(/#([A-Za-z_][A-Za-z0-9_-]*)/g, (match, id) => (idMap.has(id) ? `#${idMap.get(id)}` : match));
}

/** Validate a resolved selection against the current authored native source. */
export function semanticCardSnapshot(diagram, selection) {
    if (!selection || !['route', 'reach'].includes(selection.type) || !Array.isArray(selection.nodeIds) || !Array.isArray(selection.edgeIds)) {
        throw new TypeError('A semantic card requires a resolved route or reach selection.');
    }
    const _index = buildSemanticIndex(diagram.canvas, diagram.connections, diagram.chapters ?? [], { type: diagram.type || 'architecture' });
    let _current;
    if (selection.type === 'route') {
        _current = _index.route(selection.source, selection.target);
        if (!_current || !_current.edgeIds.length || String(_current.nodeIds) !== String(selection.nodeIds) || String(_current.edgeIds) !== String(selection.edgeIds)) {
            throw new TypeError('The route card selection is unreachable, empty or stale.');
        }
    } else {
        _current = _index.reach(selection.id, selection.direction);
        if (new Set(selection.nodeIds).size !== _current.nodeIds.length || selection.nodeIds.some((id) => !_current.nodeIds.includes(id)) || new Set(selection.edgeIds).size !== _current.edgeIds.length || selection.edgeIds.some((id) => !_current.edgeIds.includes(id))) {
            throw new TypeError('The reach card selection is stale.');
        }
    }
    const _nodes = _current.nodeIds.map((id) => _index.nodeById.get(id));
    return Object.freeze({ canonical: false, type: selection.type, direction: selection.direction, nodeIds: Object.freeze([..._current.nodeIds]), nativeIds: Object.freeze(_nodes.map((node) => node.nativeId)), edgeIds: Object.freeze([..._current.edgeIds]), labels: Object.freeze(_nodes.map((node) => node.label)) });
}

/** Creates another ordinary native JAML canvas, never a renderer or graph layout. */
export function createExportJaml(diagram, { prefix, darkMode = false, preset = 'classic', legend = [], selection } = {}) {
    if (!safeId.test(prefix ?? '') || !diagram?.canvas || !Array.isArray(diagram.connections) || !Array.isArray(legend)) {
        throw new TypeError('Export requires a native diagram, static legend and safe private ID prefix.');
    }
    if (!['classic', 'signal-flow', 'blueprint', 'editorial'].includes(preset) || typeof darkMode !== 'boolean') {
        throw new TypeError('Unknown export preset or color mode.');
    }
    const _selection = selection ? semanticCardSnapshot(diagram, selection) : null;
    const _idMap = new Map();
    const _edgeIdMap = new Map();
    const _seen = new Set();
    const _collect = (definition) => {
        if (!plain(definition) || _seen.has(definition)) {
            throw new TypeError('Export requires unrepeated, static native JAML component objects.');
        }
        _seen.add(definition);
        if (definition.element !== undefined) {
            throw new TypeError('Export cannot reuse a live native element.');
        }
        if (definition.id !== undefined) {
            if (!safeId.test(definition.id) || _idMap.has(definition.id)) {
                throw new TypeError(`Export requires unique selector-safe native IDs: ${definition.id}.`);
            }
            _idMap.set(definition.id, `${prefix}-${definition.id}`);
        }
        if (definition.components !== undefined && !Array.isArray(definition.components)) {
            throw new TypeError('Export requires static native components arrays.');
        }
        for (const child of definition.components ?? []) {
            _collect(child);
        }
    };
    _collect(diagram.canvas);
    legend.forEach(_collect);
    for (const connection of diagram.connections) {
        if (!connection || !safeId.test(connection.id) || _edgeIdMap.has(connection.id)) {
            throw new TypeError('Export requires exact, unique native connection IDs.');
        }
        _edgeIdMap.set(connection.id, `${prefix}-${connection.id}`);
    }
    const _remapConnection = (connection) => {
        const _copy = staticCopy(connection, _idMap);
        _copy.id = _edgeIdMap.get(connection.id);
        if (!_copy.id) {
            throw new TypeError(`Unexpected native connection in export: ${connection.id}.`);
        }
        _copy.from = remapSelector(connection.from, _idMap, `Connection ${connection.id} from`);
        _copy.to = remapSelector(connection.to, _idMap, `Connection ${connection.id} to`);
        if (_selection) {
            const _selected = _selection.edgeIds.includes(connection.id);
            _copy.width = _selected ? 3 : 1;
            _copy.color = _selected ? 'currentColor' : 'var(--jam-color-outline-subtle)';
        }
        if (connection.labelTarget !== undefined) {
            _copy.labelTarget = remapSelector(connection.labelTarget, _idMap, `Connection ${connection.id} label`);
        }
        if (_copy.routing?.nodes) {
            _copy.routing.nodes = remapSelector(_copy.routing.nodes, _idMap, 'Routing nodes', false);
        }
        return _copy;
    };
    const _connections = diagram.connections.map(_remapConnection);
    let _scopes = 0;
    const _copyStyles = (styles) => {
        if (styles === undefined) {
            return [];
        }
        return (Array.isArray(styles) ? styles : [styles]).flatMap((style) => {
            const _path = typeof style === 'string' ? style.split('(')[0].trim() : style?.path?.join('.');
            if (_path === 'interact.panNZoom') {
                return [];
            }
            if (_path === 'layout.connections') {
                _scopes += 1;
                if (!style.args || !Array.isArray(style.args.connections) || _scopes > 1) {
                    throw new TypeError('Export requires one inspectable native connection style.');
                }
                if (style.args.connections.length !== diagram.connections.length || style.args.connections.some((connection, i) => ['id', 'from', 'to', 'labelTarget'].some((key) => connection[key] !== diagram.connections[i][key]))) {
                    throw new TypeError('Export connection style contradicts the diagram connections.');
                }
                const _args = staticCopy(style.args, _idMap);
                _args.connections = _connections;
                if (_args.routing?.nodes) {
                    _args.routing.nodes = remapSelector(_args.routing.nodes, _idMap, 'Routing nodes', false);
                }
                return [globalThis.Styles.layout.connections(_args)];
            }
            if (typeof style === 'function' || (typeof style !== 'string' && !_path)) {
                throw new TypeError('Export requires named native styles, not executable or anonymous style plugins.');
            }
            // Native named style plugins keep their data per target element.
            return [style];
        });
    };
    const _copyComponent = (definition, isLegend = false) => {
        if (isLegend && /^(button|input|select|textarea)(-|$)/.test(definition.type ?? '')) {
            throw new TypeError('The export legend must contain static native labels, not controls.');
        }
        const _copy = {};
        for (const [key, value] of Object.entries(definition)) {
            if (isBehavior(key)) {
                continue;
            }
            if (key === 'styles') {
                _copy.styles = _copyStyles(value);
            } else if (key === 'components') {
                _copy.components = value.filter((child) => child?.attrs?.['jam-artifact-exclude'] === undefined && child?.attrs?.['data-artifact-exclude'] === undefined && child?.attrs?.['data-archify-drilldown-mark'] === undefined).map((child) => _copyComponent(child, isLegend));
            } else if (key === 'id') {
                _copy.id = _idMap.get(value);
            } else {
                _copy[key] = staticCopy(value, _idMap, key);
            }
        }
        if (_copy.attrs) {
            delete _copy.attrs.tabindex;
            delete _copy.attrs['data-archify-node'];
            delete _copy.attrs['data-archify-drilldown'];
            delete _copy.attrs['data-archify-selected'];
            delete _copy.attrs['data-archify-has-src'];
            if (_copy.attrs.role === 'button') {
                delete _copy.attrs.role;
            }
        }
        if (definition.archify?.id) {
            const _extraStyle = {};
            const _change = definition.archify.change;
            if (_change && changePalette[_change]) {
                const _p = changePalette[_change];
                if (_p.color) {
                    _copy.color = _p.color;
                }
                _extraStyle.borderColor = _p.border;
                if (_p.tint) {
                    _extraStyle.background = _p.tint;
                }
                if (_change === 'removed') {
                    _extraStyle.borderStyle = 'dashed';
                    _extraStyle.opacity = 0.7;
                }
            }
            if (definition.archify.emphasis) {
                _extraStyle.outline = 'var(--jam-border-width-s) solid var(--jam-color-fg-default)';
                _extraStyle.outlineOffset = 'var(--jam-border-width-s)';
            }
            if (Object.keys(_extraStyle).length) {
                _copy.style = { ..._copy.style, ..._extraStyle };
            }
            const _brand = resolveBrandMark(definition.archify.brand);
            if (_brand) {
                _copy.components = [
                    ...(_copy.components ?? []),
                    {
                        type: 'vanilla-img',
                        attrs: {
                            src: _brand.dataUri,
                            alt: _brand.label,
                            'data-archify-brand': _brand.key,
                            width: '20',
                            height: '20',
                            style: 'position:absolute;right:10px;top:10px;width:20px;height:20px;border-radius:var(--jam-border-radius-xs);pointer-events:none'
                        }
                    }
                ];
            }
        }
        if (_selection && definition.archify?.id) {
            const _selected = _selection.nativeIds.includes(definition.id);
            _copy.style = { ..._copy.style, ...(_selected ? { outline: 'var(--jam-border-width-m) solid var(--jam-color-fg-default)', outlineOffset: 'var(--jam-border-width-m)' } : { opacity: 0.35 }) };
        }
        return _copy;
    };
    const _canvas = _copyComponent(diagram.canvas);
    const _legend = legend.map((definition) => _copyComponent(definition, true));
    if (diagram.connections.length && _scopes !== 1) {
        throw new TypeError('Export cannot find the native connection owner.');
    }
    _canvas.id ??= `${prefix}-canvas`;
    _canvas.noBinder = true;
    _canvas.darkMode = darkMode;
    _canvas.style = { ..._canvas.style, display: 'block', position: 'relative', margin: '0', flex: 'none', backgroundColor: 'var(--jam-color-surface-higher)', ...presetStyle(preset) };
    if (_selection) {
        if (!/^\d+(?:\.\d+)?px$/.test(_canvas.style.height)) {
            throw new TypeError('Semantic cards require a fixed native canvas height in CSS pixels.');
        }
        const _height = parseFloat(_canvas.style.height);
        _canvas.style.height = `${_height + 90}px`;
        for (const entry of _legend) {
            entry.style.bottom = `${parseFloat(entry.style.bottom || '0') + 90}px`;
        }
        const _title = _selection.type === 'route' ? 'Route' : `Reach · ${_selection.direction}`;
        _legend.push({ type: 'label', cap: `${_title} · noncanonical semantic card\n${_selection.type === 'route' ? _selection.labels.join(' → ') : _selection.labels.join(', ')} · ${_selection.edgeIds.length} authored relationships`, style: { position: 'absolute', left: '28px', right: '28px', top: `${_height + 12}px`, height: '66px', whiteSpace: 'pre-line', fontSize: '15px', lineHeight: 1.45, padding: '0', overflow: 'hidden' } });
    }
    _canvas.components = [...(_canvas.components ?? []), ..._legend];
    return { canvas: _canvas, connections: _connections, idMap: _idMap, edgeIdMap: _edgeIdMap };
}

function xmlRoot(snapshot, prefix) {
    if (!snapshot || !Number.isFinite(snapshot.width) || !Number.isFinite(snapshot.height) || snapshot.width <= 0 || snapshot.height <= 0 || typeof snapshot.svg !== 'string' || /<!DOCTYPE|<!ENTITY/i.test(snapshot.svg)) {
        throw new TypeError('Dual-theme export requires complete static native SVG snapshots.');
    }
    const _document = new DOMParser().parseFromString(snapshot.svg, 'image/svg+xml');
    const _root = _document.documentElement;
    if (_root?.namespaceURI !== svgNamespace || _root.localName !== 'svg' || _document.getElementsByTagName('parsererror').length) {
        throw new TypeError('Native SVG snapshot is not well-formed.');
    }
    const _elements = [_root, ...Array.from(_root.getElementsByTagName('*'))];
    const _ids = new Map();
    for (const element of _elements) {
        if (['script', 'iframe', 'object', 'embed', 'animate', 'animateMotion', 'animateTransform', 'set'].includes(element.localName)) {
            throw new TypeError('Canonical dual-theme snapshots must be static and script-free.');
        }
        if (element.hasAttribute('id')) {
            const _id = element.getAttribute('id');
            if (!_id || _ids.has(_id)) {
                throw new TypeError('Native SVG snapshot contains duplicate or empty IDs.');
            }
            _ids.set(_id, `${prefix}-${_id}`);
        }
    }
    const _reference = (value) =>
        value.replace(/url\(\s*(['"]?)#([^\s)'";]+)\1\s*\)/g, (match, quote, id) => {
            if (!_ids.has(id)) {
                throw new TypeError(`Native SVG has an unresolved internal reference: ${id}.`);
            }
            return `url(#${_ids.get(id)})`;
        });
    for (const element of _elements) {
        for (const attribute of Array.from(element.attributes)) {
            if (/^on/i.test(attribute.name)) {
                element.removeAttributeNode(attribute);
                continue;
            }
            let _value = _reference(attribute.value);
            if (attribute.name === 'id') {
                _value = _ids.get(attribute.value);
            } else if (['href', 'xlink:href'].includes(attribute.name) && attribute.value.startsWith('#')) {
                const _id = attribute.value.slice(1);
                if (!_ids.has(_id)) {
                    throw new TypeError(`Native SVG has an unresolved internal link: ${_id}.`);
                }
                _value = `#${_ids.get(_id)}`;
            } else if (['for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns'].includes(attribute.name)) {
                _value = attribute.value
                    .split(/\s+/)
                    .map((id) => _ids.get(id) ?? id)
                    .join(' ');
            }
            element.setAttributeNS(attribute.namespaceURI, attribute.name, _value);
        }
        if (element.localName === 'style') {
            element.textContent = _reference(element.textContent).replace(/(^|[{}])([^{}]*)(?=\{)/g, (match, boundary, selector) => boundary + selector.replace(/#([A-Za-z_][A-Za-z0-9_-]*)/g, (identity, id) => (_ids.has(id) ? `#${_ids.get(id)}` : identity)));
        }
    }
    return _root;
}

/** Both branches contain complete native captures; CSS selects the reading theme. */
export function composeDualThemeSVG(light, dark, prefix = 'archify-dual') {
    if (!safeId.test(prefix) || light?.width !== dark?.width || light?.height !== dark?.height) {
        throw new TypeError('Dual-theme snapshots require matching dimensions and a safe ID prefix.');
    }
    const _light = xmlRoot(light, `${prefix}-light`);
    const _dark = xmlRoot(dark, `${prefix}-dark`);
    const _document = new DOMParser().parseFromString(`<svg xmlns="${svgNamespace}" width="${light.width}" height="${light.height}" viewBox="0 0 ${light.width} ${light.height}"/>`, 'image/svg+xml');
    const _root = _document.documentElement;
    const _style = _document.createElementNS(svgNamespace, 'style');
    _style.textContent = `.${prefix}-light{display:inline}.${prefix}-dark{display:none}@media(prefers-color-scheme:dark){.${prefix}-light{display:none}.${prefix}-dark{display:inline}}`;
    _root.appendChild(_style);
    for (const [theme, source] of [
        ['light', _light],
        ['dark', _dark]
    ]) {
        const _group = _document.createElementNS(svgNamespace, 'g');
        _group.setAttribute('class', `${prefix}-${theme}`);
        _group.appendChild(_document.importNode(source, true));
        _root.appendChild(_group);
    }
    return new XMLSerializer().serializeToString(_root);
}

function abortable(promise, signal) {
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
        const _abort = () => {
            signal.removeEventListener('abort', _abort);
            reject(signal.reason);
        };
        signal.addEventListener('abort', _abort, { once: true });
        promise.then(
            (value) => {
                signal.removeEventListener('abort', _abort);
                resolve(value);
            },
            (error) => {
                signal.removeEventListener('abort', _abort);
                reject(error);
            }
        );
    });
}

async function ready(root, connections, signal) {
    await abortable(root.ownerDocument.fonts.ready, signal);
    await abortable(Promise.all(Array.from(root.querySelectorAll('img')).map((image) => image.decode())), signal);
    await new Promise((resolve, reject) => {
        let _frame;
        let _previous;
        const _finish = (error) => {
            cancelAnimationFrame(_frame);
            clearTimeout(_timer);
            signal.removeEventListener('abort', _abort);
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        };
        const _abort = () => _finish(signal.reason);
        const _timer = setTimeout(() => _finish(new Error('Private native export geometry did not settle.')), 10000);
        const _check = () => {
            try {
                signal.throwIfAborted();
                if (!root.isConnected) {
                    throw new Error('Private export canvas was removed.');
                }
                const _paths = connections.map((connection) => globalThis.lychee.get(root, connection.id)?.path);
                if (root.offsetWidth > 0 && root.offsetHeight > 0 && _paths.every((path) => path?.isConnected && path.getTotalLength() > 0)) {
                    const _geometry = JSON.stringify([root.offsetWidth, root.offsetHeight, root.scrollWidth, root.scrollHeight, ..._paths.map((path) => path.getAttribute('d'))]);
                    if (_geometry === _previous) {
                        _finish();
                        return;
                    }
                    _previous = _geometry;
                }
                _frame = requestAnimationFrame(_check);
            } catch (error) {
                _finish(error);
            }
        };
        signal.addEventListener('abort', _abort, { once: true });
        _check();
    });
}

function recordingStops(stops, connections) {
    if (!Array.isArray(stops) || !stops.length || stops.length > 30) {
        throw new TypeError('Finite WebM requires 1–30 exact authored relationship steps.');
    }
    const _ids = new Set(connections.map((connection) => connection.id));
    let _count = 0;
    return stops.map((stop) => {
        const _group = Array.isArray(stop) ? stop : [stop];
        const _unique = new Set();
        return _group.map((step) => {
            const _step = typeof step === 'string' ? { id: step, direction: 'normal' } : step;
            if (!_step || !_ids.has(_step.id) || _unique.has(_step.id) || ++_count > 128 || !['normal', 'reverse'].includes(_step.direction ?? 'normal')) {
                throw new TypeError('WebM steps must resolve bounded unique current relationship IDs and directions.');
            }
            _unique.add(_step.id);
            return { id: _step.id, direction: _step.direction ?? 'normal' };
        });
    });
}

/** Exports an isolated native mount; it never changes the live viewer or camera. */
export async function exportDiagram(diagram, { format = 'png', card = false, darkMode = false, preset = 'classic', legend = [], signal, stops, selection } = {}) {
    if (!['png', 'jpeg', 'webp', 'svg', 'svg-current', 'webm'].includes(format) || (card && format !== 'png')) {
        throw new TypeError('Unsupported native diagram export format.');
    }
    if (selection && (!card || format !== 'png')) {
        throw new TypeError('Semantic cards are download-only PNG cards.');
    }
    signal?.throwIfAborted();
    if (typeof globalThis.jame !== 'function' || typeof globalThis.jam?.captureArtifact !== 'function' || typeof globalThis.jam?.exportArtifact !== 'function' || !globalThis.Styles?.layout?.connections) {
        throw new Error('Native diagram export runtime is unavailable.');
    }
    const _controller = new AbortController();
    const _abort = () => _controller.abort(signal?.reason);
    signal?.addEventListener('abort', _abort, { once: true });
    const _signal = _controller.signal;
    const _mounts = [];
    const _cleanups = [];
    const _prefix = `archify-export-${++exportSequence}`;
    let _timer;
    const _mount = async (mode, suffix) => {
        _signal.throwIfAborted();
        const _copy = createExportJaml(diagram, { prefix: `${_prefix}-${suffix}`, darkMode: mode, preset, legend, selection });
        const _host = document.createElement('div');
        _host.setAttribute('aria-hidden', 'true');
        _host.inert = true;
        Object.assign(_host.style, { position: 'fixed', left: '-100000px', top: '0', width: 'max-content', height: 'max-content', pointerEvents: 'none', contain: 'layout style paint' });
        document.body.appendChild(_host);
        const _mount = { host: _host, root: undefined };
        _mounts.push(_mount);
        _mount.root = globalThis.jame(_copy.canvas);
        _host.appendChild(_mount.root);
        for (const element of [_mount.root, ..._mount.root.querySelectorAll('*')]) {
            element.style.setProperty('transition', 'none', 'important');
            element.style.setProperty('animation', 'none', 'important');
        }
        _mount.root.darkMode = mode;
        await ready(_mount.root, _copy.connections, _signal);
        Object.assign(_mount.root.style, presetStyle(preset));
        return { ..._copy, root: _mount.root };
    };
    try {
        const _steps = format === 'webm' ? recordingStops(stops, diagram.connections) : [];
        const _duration = 60000;
        _timer = setTimeout(() => _controller.abort(new DOMException('Native export timed out.', 'TimeoutError')), (format === 'webm' ? _duration : 0) + 30000);
        if (format === 'webm') {
            const _reduced = matchMedia('(prefers-reduced-motion: reduce)');
            if (document.hidden || _reduced.matches || typeof globalThis.jam.recordArtifact !== 'function') {
                throw new Error('Finite WebM requires a visible document, enabled motion and native recording support.');
            }
            const _stopHidden = () => {
                if (document.hidden) {
                    _controller.abort(new Error('WebM interrupted by document hiding.'));
                }
            };
            const _stopReduced = () => {
                if (_reduced.matches) {
                    _controller.abort(new Error('WebM interrupted by reduced motion.'));
                }
            };
            const _stopPrint = () => _controller.abort(new Error('WebM interrupted by print.'));
            document.addEventListener('visibilitychange', _stopHidden);
            _reduced.addEventListener('change', _stopReduced);
            window.addEventListener('beforeprint', _stopPrint);
            _cleanups.push(
                () => document.removeEventListener('visibilitychange', _stopHidden),
                () => _reduced.removeEventListener('change', _stopReduced),
                () => window.removeEventListener('beforeprint', _stopPrint)
            );
        }
        if (format === 'svg') {
            const _light = await _mount(false, 'light');
            const _lightSnapshot = await globalThis.jam.captureArtifact(_light.root, { signal: _signal, exclude: '.jam-lychee-playback' });
            const _dark = await _mount(true, 'dark');
            const _darkSnapshot = await globalThis.jam.captureArtifact(_dark.root, { signal: _signal, exclude: '.jam-lychee-playback' });
            _signal.throwIfAborted();
            return new Blob([composeDualThemeSVG(_lightSnapshot, _darkSnapshot, `${_prefix}-dual`)], { type: 'image/svg+xml;charset=utf-8' });
        }
        const _private = await _mount(darkMode, 'current');
        const _background = getComputedStyle(_private.root).backgroundColor;
        if (format === 'webm') {
            let _started = false;
            let _finished = false;
            let _playError;
            const _play = async () => {
                for (const group of _steps) {
                    _signal.throwIfAborted();
                    if (!group.length) {
                        let _dwell;
                        try {
                            await abortable(
                                new Promise((resolve) => {
                                    _dwell = setTimeout(resolve, 900);
                                }),
                                _signal
                            );
                        } finally {
                            clearTimeout(_dwell);
                        }
                        continue;
                    }
                    const _handles = group.map(({ id, direction }) => {
                        const _line = globalThis.lychee.get(_private.root, _private.edgeIdMap.get(id));
                        if (!_line) {
                            throw new Error(`Private recording relationship disappeared: ${id}.`);
                        }
                        return _line.play({ effect: 'token', direction, duration: 900, signal: _signal });
                    });
                    const _results = await Promise.all(_handles.map((handle) => handle.finished));
                    if (_results.some((result) => result !== 'finished')) {
                        throw new Error('A private recording relationship did not finish.');
                    }
                }
                _finished = true;
            };
            const _blob = await globalThis.jam.recordArtifact(_private.root, {
                duration: _duration,
                fps: 15,
                signal: _signal,
                background: _background,
                onstart() {
                    if (_started) {
                        throw new Error('Native recording start was delivered more than once.');
                    }
                    _started = true;
                    return _play()
                        .then(async () => {
                            let _hold;
                            try {
                                await abortable(
                                    new Promise((resolve) => {
                                        _hold = setTimeout(resolve, 1200);
                                    }),
                                    _signal
                                );
                            } finally {
                                clearTimeout(_hold);
                            }
                        })
                        .catch((error) => {
                            _playError = error;
                            throw error;
                        });
                }
            });
            if (!_started) {
                throw new Error('Native recording runtime lacks the explicit onstart lifecycle hook.');
            }
            if (_playError || !_finished) {
                throw _playError ?? new Error('Recording ended before its finite relationship sequence completed.');
            }
            _signal.throwIfAborted();
            return _blob;
        }
        const _snapshot = await globalThis.jam.captureArtifact(_private.root, { signal: _signal, exclude: '.jam-lychee-playback' });
        _signal.throwIfAborted();
        const _blob = await abortable(globalThis.jam.exportArtifact(_snapshot, { format: format === 'svg-current' ? 'svg' : format, background: _background, ...(card ? { width: 1200, height: 630, padding: 24 } : {}) }), _signal);
        _signal.throwIfAborted();
        return _blob;
    } finally {
        clearTimeout(_timer);
        _controller.abort(new DOMException('Private export closed.', 'AbortError'));
        signal?.removeEventListener('abort', _abort);
        _cleanups.forEach((cleanup) => cleanup());
        let _disposeError;
        for (const { root, host } of _mounts.reverse()) {
            try {
                if (root) {
                    for (const element of [...root.querySelectorAll('*')].reverse().concat(root)) {
                        try {
                            if (typeof element.destroy === 'function') {
                                element.destroy();
                            }
                        } catch (error) {
                            _disposeError ??= error;
                        }
                    }
                }
            } finally {
                host.remove();
            }
        }
        if (_disposeError) {
            throw _disposeError;
        }
    }
}
