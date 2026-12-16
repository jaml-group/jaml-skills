import { createHash } from 'node:crypto';

export class NativeArchitectureError extends Error {
    constructor(code, message, subject = {}) {
        super(message);
        this.name = 'NativeArchitectureError';
        this.code = code;
        this.subject = subject;
    }
}

export function fail(code, message, subject) {
    throw new NativeArchitectureError(code, message, subject);
}

export function staticData(value, budget = { items: 0, bytes: 0 }) {
    const _seen = new Set();
    const _copy = (value, depth) => {
        if (++budget.items > 40000 || depth > 64) {
            fail('native/input-budget', 'Native facts exceed the bounded input budget.');
        }
        if (typeof value === 'string') {
            budget.bytes += Buffer.byteLength(value);
            if (budget.bytes > 4 * 1024 * 1024) {
                fail('native/input-budget', 'Native facts exceed the bounded text budget.');
            }
            return value;
        }
        if (value === null || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) {
            return value;
        }
        if (!value || typeof value !== 'object' || (!Array.isArray(value) && ![Object.prototype, null].includes(Object.getPrototypeOf(value))) || _seen.has(value)) {
            fail('native/static-data-required', 'Compared facts must be finite, acyclic static data.');
        }
        _seen.add(value);
        const _descriptors = Object.getOwnPropertyDescriptors(value);
        if (Object.values(_descriptors).some((descriptor) => descriptor.get || descriptor.set)) {
            fail('native/static-data-required', 'Compared facts cannot contain accessors.');
        }
        const _result = Array.isArray(value)
            ? value.map((item) => _copy(item, depth + 1))
            : Object.fromEntries(Object.keys(value).sort().filter((key) => value[key] !== undefined).map((key) => [key, _copy(value[key], depth + 1)]));
        _seen.delete(value);
        return Object.freeze(_result);
    };
    return _copy(value, 0);
}

export const canonical = (value) => JSON.stringify(staticData(value));
export const digest = (value) => createHash('sha256').update(value).digest('hex');
export const dataDigest = (value) => digest(canonical(value));
export const identityPattern = /^[A-Za-z_][A-Za-z0-9_-]{0,127}$/;

export function requireIndex(index) {
    if (index?.type !== 'architecture' || !Array.isArray(index.nodes) || !Array.isArray(index.edges)) {
        fail('native/architecture-required', 'An architecture semantic index is required.');
    }
    if (!index.nodes.length || index.nodes.length > 2048 || index.edges.length > 8192) {
        fail('native/input-budget', 'Architecture supports 1–2048 semantic nodes and at most 8192 relationships.');
    }
    const _nodes = new Set();
    const _edges = new Set();
    for (const node of index.nodes) {
        if (!identityPattern.test(node?.id ?? '') || _nodes.has(node.id)) {
            fail('native/stable-id-required', 'Semantic node IDs must be unique, stable and selector-safe.');
        }
        if (typeof node.label !== 'string' || !node.label.trim() || !['frontend', 'backend', 'database', 'cloud', 'security', 'messagebus', 'external'].includes(node.kind)) {
            fail('native/node-facts-invalid', 'Architecture nodes require readable labels and supported component kinds.', { nodeId: node.id });
        }
        _nodes.add(node.id);
    }
    for (const edge of index.edges) {
        if (!identityPattern.test(edge?.id ?? '') || _edges.has(edge.id)) {
            fail('native/stable-id-required', 'Relationship IDs must be unique, stable and selector-safe.');
        }
        if (!_nodes.has(edge.from) || !_nodes.has(edge.to)) {
            fail('native/endpoint-missing', 'Every relationship must resolve to existing semantic nodes.', { edgeId: edge.id });
        }
        _edges.add(edge.id);
    }
}

export function semanticFacts(index) {
    requireIndex(index);
    const _select = (item, fields) => Object.fromEntries(fields.filter((field) => item[field] !== undefined).map((field) => [field, item[field]]));
    const _sort = (items) => items.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    const _facts = staticData({
        type: 'architecture',
        nodes: _sort(index.nodes.map((node) => _select(node, ['id', 'nativeId', 'label', 'kind', 'detail', 'brand', 'evidence', 'context', 'tag']))),
        edges: _sort(index.edges.map((edge) => _select(edge, ['id', 'from', 'to', 'fromSelector', 'toSelector', 'label', 'variant'])))
    });
    return staticData({ ..._facts, nodes: _facts.nodes.map((node) => ({ ...node, ...(Array.isArray(node.evidence) ? { evidence: [...node.evidence].sort((a, b) => canonical(a) < canonical(b) ? -1 : canonical(a) > canonical(b) ? 1 : 0) } : {}) })) });
}
