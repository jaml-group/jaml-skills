import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createExportJaml, composeDualThemeSVG, exportDiagram, semanticCardSnapshot } from '../../jam-archify/assets/viewer-export.mjs';

const require = createRequire(import.meta.url);
function createMinimalXmlDom() {
    const _unescape = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const _escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    class XmlElement {
        constructor(tagName, ns) {
            this.tagName = tagName;
            this.localName = tagName.includes(':') ? tagName.split(':')[1] : tagName;
            this.namespaceURI = ns;
            this._attrs = [];
            this.children = [];
            this.childNodes = [];
            this.textContent = '';
        }
        get attributes() { return this._attrs; }
        hasAttribute(name) { return this._attrs.some((a) => a.name === name); }
        getAttribute(name) { return this._attrs.find((a) => a.name === name)?.value ?? null; }
        setAttribute(name, value) { this.setAttributeNS(null, name, value); }
        appendChild(child) {
            if (child && child.nodeType !== 3) { this.children.push(child); }
            this.childNodes.push(child);
            return child;
        }
        setAttributeNS(ns, name, value) {
            const _existing = this._attrs.find((a) => a.name === name);
            if (_existing) { _existing.value = String(value); _existing.namespaceURI = ns; }
            else { this._attrs.push({ name, value: String(value), namespaceURI: ns }); }
        }
        removeAttributeNode(attr) {
            const _idx = this._attrs.indexOf(attr);
            if (_idx !== -1) { this._attrs.splice(_idx, 1); }
        }
        getElementsByTagName(name) {
            const _res = [];
            const _walk = (node) => {
                for (const child of node.children) {
                    if (name === '*' || child.tagName === name || child.localName === name) { _res.push(child); }
                    _walk(child);
                }
            };
            _walk(this);
            return _res;
        }
    }
    class MinimalDOMParser {
        parseFromString(xml) {
            const _stack = [];
            let _root = null;
            let _error = false;
            const _re = /<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<(\/)?([A-Za-z_][\w:.-]*)((?:\s+[^<>]*?)?)(\/)?>|([^<]+)/g;
            let _m;
            let _pos = 0;
            while ((_m = _re.exec(xml)) !== null) {
                if (_m.index !== _pos) { _error = true; break; }
                _pos = _re.lastIndex;
                if (_m[0].startsWith('<?') || _m[0].startsWith('<!--')) { continue; }
                if (_m[5] !== undefined) {
                    if (_stack.length) {
                        const _txt = _unescape(_m[5]);
                        _stack[_stack.length - 1].childNodes.push({ nodeType: 3, textContent: _txt });
                        _stack[_stack.length - 1].textContent += _txt;
                    }
                    continue;
                }
                const [, isClose, tagName, rawAttrs, selfClose] = _m;
                if (isClose) {
                    if (!_stack.length || _stack[_stack.length - 1].tagName !== tagName) { _error = true; break; }
                    _stack.pop();
                    continue;
                }
                const _parent = _stack[_stack.length - 1] || null;
                let _ns = _parent?.namespaceURI ?? null;
                const _attrs = [];
                const _attrRe = /([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
                let _am;
                while ((_am = _attrRe.exec(rawAttrs || '')) !== null) {
                    const _name = _am[1];
                    const _val = _unescape(_am[2] ?? _am[3] ?? '');
                    if (_name === 'xmlns') { _ns = _val; }
                    _attrs.push({ name: _name, value: _val, namespaceURI: _name.startsWith('xlink:') ? 'http://www.w3.org/1999/xlink' : null });
                }
                const _el = new XmlElement(tagName, _ns);
                _el._attrs = _attrs;
                if (_parent) { _parent.children.push(_el); _parent.childNodes.push(_el); }
                else { _root = _el; }
                if (!selfClose) { _stack.push(_el); }
            }
            if (_stack.length || _pos !== xml.length || !_root) { _error = true; }
            return {
                documentElement: _error ? new XmlElement('parsererror', null) : _root,
                createElementNS: (ns, tagName) => new XmlElement(tagName, ns),
                importNode: (node) => node,
                getElementsByTagName: (name) => {
                    if (_error) { return name === 'parsererror' ? [new XmlElement('parsererror', null)] : []; }
                    const _list = name === '*' || _root.tagName === name || _root.localName === name ? [_root] : [];
                    return [..._list, ..._root.getElementsByTagName(name)];
                }
            };
        }
    }
    class MinimalXMLSerializer {
        serializeToString(node) {
            if (!node) { return ''; }
            if (node.nodeType === 3) { return _escape(node.textContent); }
            const _attrs = node._attrs.map((a) => ` ${a.name}="${_escape(a.value)}"`).join('');
            if (node.localName === 'style' && node.textContent) {
                return `<${node.tagName}${_attrs}>${node.textContent}</${node.tagName}>`;
            }
            if (!node.childNodes.length) {
                return `<${node.tagName}${_attrs}/>`;
            }
            return `<${node.tagName}${_attrs}>${node.childNodes.map((c) => this.serializeToString(c)).join('')}</${node.tagName}>`;
        }
    }
    return { DOMParser: MinimalDOMParser, XMLSerializer: MinimalXMLSerializer };
}
let _xmlDom;
try {
    _xmlDom = require('@xmldom/xmldom');
} catch {
    _xmlDom = createMinimalXmlDom();
}
const { DOMParser, XMLSerializer } = _xmlDom;
globalThis.DOMParser = DOMParser;
globalThis.XMLSerializer = XMLSerializer;
globalThis.Styles = { layout: { connections: (args) => ({ path: ['layout', 'connections'], args }) } };

function source() {
    const _connections = [{ id: 'request', from: '#client', to: '#server', labelTarget: '#request-label', startAnchor: 'right', endAnchor: 'left', archify: { variant: 'emphasis' }, onremove() { throw new Error('source behavior'); } }];
    const _nativeStyle = { path: ['background', 'higher'], args: {} };
    return {
        connections: _connections,
        canvas: {
            type: 'container', id: 'diagram',
            onmount() { throw new Error('source behavior'); },
            on: { resize() { throw new Error('source behavior'); } },
            once: { click: 'throw new Error("source behavior")' },
            methods: { save() { throw new Error('source behavior'); } },
            style: { width: '900px', height: '500px', display: 'none' },
            styles: [
                'color.default', _nativeStyle,
                { path: ['interact', 'panNZoom'], args: { minScale: 0.3 } },
                { path: ['layout', 'connections'], args: { connections: _connections, routing: { nodes: '#client, #server', avoidNodes: true }, lineOption: { path: 'orthogonal', cornerRadius: 12 } } }
            ],
            components: [
                { type: 'container', id: 'client', archify: { id: 'client', label: 'Client', kind: 'frontend' }, attrs: { onclick: 'throw new Error("source behavior")', 'aria-labelledby': 'request-label', 'data-archify-node': 'client', tabindex: '0', role: 'button' }, components: [{ type: 'label', cap: 'Client' }] },
                { type: 'container', id: 'server', archify: { id: 'server', label: 'Server', kind: 'backend' }, style: { left: '500px', top: '100px' }, styles: ['interact.panNZoom(minScale:0.4)'], onclick() { throw new Error('source behavior'); } },
                { type: 'label', id: 'request-label', cap: 'Request', style: { clipPath: 'url(#mask)' } },
                { type: 'container', id: 'mask' }
            ]
        }
    };
}

test('private native export remaps IDs and exact selectors, strips behavior and camera, and preserves authored source', () => {
    const _source = source();
    const _sourceConnection = _source.canvas.styles[3];
    const _copy = createExportJaml(_source, { prefix: 'export-one', darkMode: true, preset: 'blueprint', legend: [{ type: 'label', id: 'legend', cap: 'Frontend · 1' }] });
    assert.equal(_copy.canvas.id, 'export-one-diagram');
    assert.equal(_copy.canvas.darkMode, true);
    assert.equal(_copy.canvas.noBinder, true);
    assert.equal(_copy.canvas.style.width, '900px');
    assert.equal(_copy.canvas.style.height, '500px');
    assert.equal(_copy.canvas.style.display, 'block');
    assert.equal(_copy.canvas.style.backgroundSize, '20px 20px');
    assert.equal(_copy.canvas.onmount, undefined);
    assert.equal(_copy.canvas.on, undefined);
    assert.equal(_copy.canvas.once, undefined);
    assert.equal(_copy.canvas.methods, undefined);
    assert.equal(_copy.canvas.components[0].archify, undefined);
    assert.deepEqual(_copy.canvas.components[0].attrs, { 'aria-labelledby': 'export-one-request-label' });
    assert.equal(_copy.canvas.components[1].onclick, undefined);
    assert.deepEqual(_copy.canvas.components[1].styles, []);
    assert.deepEqual(_copy.canvas.components[1].style, _source.canvas.components[1].style);
    assert.equal(_copy.canvas.components[2].style.clipPath, 'url(#export-one-mask)');
    assert.equal(_copy.canvas.components.at(-1).id, 'export-one-legend');
    assert.equal(_copy.canvas.styles.length, 3);
    assert.equal(_copy.canvas.styles[1], _source.canvas.styles[1]);
    const _connections = _copy.canvas.styles.at(-1);
    assert.notEqual(_connections, _sourceConnection);
    assert.equal(_connections.args.connections, _copy.connections);
    assert.equal(_connections.args.routing.nodes, '#export-one-client, #export-one-server');
    assert.deepEqual(_copy.connections[0], { id: 'export-one-request', from: '#export-one-client', to: '#export-one-server', labelTarget: '#export-one-request-label', startAnchor: 'right', endAnchor: 'left' });
    assert.equal(_copy.edgeIdMap.get('request'), 'export-one-request');
    assert.equal(_source.connections[0].id, 'request');
    assert.equal(_sourceConnection.args.connections[0].from, '#client');
    assert.equal(_source.canvas.style.display, 'none');
    assert.equal(typeof _source.canvas.onmount, 'function');
    assert.equal(_source.canvas.components.length, 4);
});

test('independent private mounts have disjoint native/edge IDs without changing labels', () => {
    const _source = source();
    const _light = createExportJaml(_source, { prefix: 'capture-light' });
    const _dark = createExportJaml(_source, { prefix: 'capture-dark', darkMode: true });
    assert.ok([..._light.idMap.values()].every((id) => ![..._dark.idMap.values()].includes(id)));
    assert.notEqual(_light.connections[0].id, _dark.connections[0].id);
    assert.equal(_light.canvas.components[2].cap, 'Request');
    assert.equal(_dark.canvas.components[2].cap, 'Request');
});

test('private export rejects unresolved or contradictory native ownership instead of inventing a connection', () => {
    const _source = source();
    assert.throws(() => createExportJaml(_source, { prefix: 'unsafe prefix' }), /safe private ID/);
    assert.throws(() => createExportJaml(_source, { prefix: 'ok', legend: [{ type: 'button', cap: 'Find' }] }), /static native labels/);
    assert.throws(() => createExportJaml(_source, { prefix: 'ok', preset: 'fictional' }), /preset/);
    const _missingOwner = source();
    _missingOwner.canvas.styles.pop();
    assert.throws(() => createExportJaml(_missingOwner, { prefix: 'ok' }), /native connection owner/);
    const _conflict = source();
    _conflict.canvas.styles[3].args.connections = [{ ..._conflict.connections[0], to: '#client' }];
    assert.throws(() => createExportJaml(_conflict, { prefix: 'ok' }), /contradicts/);
    const _dangling = source();
    _dangling.connections[0].to = '#missing';
    assert.throws(() => createExportJaml(_dangling, { prefix: 'ok' }), /known native #ID/);
    const _dynamic = source();
    _dynamic.canvas.components[0].cap = () => 'dynamic';
    assert.throws(() => createExportJaml(_dynamic, { prefix: 'ok' }), /executable/);
    const _live = source();
    _live.canvas.components[0].element = {};
    assert.throws(() => createExportJaml(_live, { prefix: 'ok' }), /live native element/);
});

const snapshot = (name) => ({ width: 900, height: 500, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="500"><defs><marker id="arrow"><path d="M0 0 L1 1"/></marker><clipPath id="mask"><rect width="5" height="5"/></clipPath><style>#route{clip-path:url('#mask')}</style></defs><path id="route" marker-end="url(#arrow)" style="clip-path:url(&quot;#mask&quot;)" d="M0 0 L10 10"/><use xlink:href="#route"/><foreignObject width="900" height="500"><div xmlns="http://www.w3.org/1999/xhtml" id="label" onclick="alert(1)" aria-labelledby="label">${name}</div></foreignObject></svg>` });

test('dual-theme SVG contains two complete static captures and prefixes IDs, URL refs, links and selectors', () => {
    const _svg = composeDualThemeSVG(snapshot('Light content'), snapshot('Dark content'), 'test-dual');
    const _document = new DOMParser().parseFromString(_svg, 'image/svg+xml');
    const _all = Array.from(_document.getElementsByTagName('*'));
    const _ids = _all.filter((element) => element.hasAttribute('id')).map((element) => element.getAttribute('id'));
    assert.equal(_ids.length, 8);
    assert.equal(new Set(_ids).size, _ids.length);
    assert.ok(_ids.every((id) => /^test-dual-(light|dark)-/.test(id)));
    assert.match(_svg, /prefers-color-scheme:dark/);
    assert.match(_svg, /Light content/);
    assert.match(_svg, /Dark content/);
    assert.match(_svg, /url\(#test-dual-light-arrow\)/);
    assert.match(_svg, /url\(#test-dual-dark-mask\)/);
    assert.match(_svg, /xlink:href="#test-dual-light-route"/);
    assert.match(_svg, /#test-dual-light-route\{/);
    assert.match(_svg, /aria-labelledby="test-dual-dark-label"/);
    assert.doesNotMatch(_svg, /onclick=|<script|url\(#arrow\)|url\(#mask\)/);
    assert.equal(_document.documentElement.getAttribute('viewBox'), '0 0 900 500');
});

test('dual-theme SVG rejects mismatched bounds, active content, unresolved references and duplicate IDs', () => {
    assert.throws(() => composeDualThemeSVG(snapshot('light'), { ...snapshot('dark'), width: 100 }), /matching dimensions/);
    for (const svg of [
        snapshot('x').svg.replace('</svg>', '<script>alert(1)</script></svg>'),
        snapshot('x').svg.replace('url(#arrow)', 'url(#missing)'),
        snapshot('x').svg.replace('</svg>', '<rect id="route"/></svg>'),
        '<!DOCTYPE svg><svg xmlns="http://www.w3.org/2000/svg"/>',
        '<div xmlns="http://www.w3.org/1999/xhtml"/>',
        snapshot('x').svg.replace('</svg>', '<animate attributeName="x"/></svg>')
    ]) {
        assert.throws(() => composeDualThemeSVG({ width: 900, height: 500, svg }, snapshot('dark')));
    }
});

test('unsupported formats and pre-aborted requests fail before any private mount', async () => {
    await assert.rejects(exportDiagram(source(), { format: 'pdf' }), /Unsupported/);
    await assert.rejects(exportDiagram(source(), { format: 'jpeg', card: true }), /Unsupported/);
    const _controller = new AbortController();
    _controller.abort(new Error('cancelled earlier'));
    await assert.rejects(exportDiagram(source(), { signal: _controller.signal }), /cancelled earlier/);
});


test('semantic cards reject missing, stale and reversed route snapshots', () => {
    const _diagram = source();
    const _selection = { type: 'route', source: 'client', target: 'server', nodeIds: ['client', 'server'], edgeIds: ['request'] };
    const _snapshot = semanticCardSnapshot(_diagram, _selection);
    assert.equal(_snapshot.canonical, false);
    assert.deepEqual(_snapshot.edgeIds, ['request']);
    const _card = createExportJaml(_diagram, { prefix: 'card', selection: _selection });
    assert.equal(_card.canvas.style.height, '590px');
    assert.equal(_card.connections[0].width, 3);
    assert.equal(_diagram.canvas.style.height, '500px');
    assert.equal(_diagram.connections[0].width, undefined);
    assert.throws(() => semanticCardSnapshot(_diagram, null), /resolved/);
    assert.throws(() => semanticCardSnapshot(_diagram, { ..._selection, edgeIds: ['other'] }), /stale/);
    assert.throws(() => semanticCardSnapshot(_diagram, { ..._selection, source: 'server', target: 'client' }), /unreachable/);
});

test('reach cards retain query direction and never print a fabricated ordered path', () => {
    const _diagram = source();
    const _selection = { type: 'reach', id: 'server', direction: 'upstream', nodeIds: ['server', 'client'], edgeIds: ['request'] };
    const _snapshot = semanticCardSnapshot(_diagram, _selection);
    assert.equal(_snapshot.direction, 'upstream');
    const _card = createExportJaml(_diagram, { prefix: 'reach', selection: _selection });
    assert.match(_card.canvas.components.at(-1).cap, /Client, Server/);
    assert.doesNotMatch(_card.canvas.components.at(-1).cap, /Server → Client/);
    assert.throws(() => semanticCardSnapshot(_diagram, { ..._selection, edgeIds: [] }), /stale/);
});
