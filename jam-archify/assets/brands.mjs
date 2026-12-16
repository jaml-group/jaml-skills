// Offline brand mark catalog and explicit provenance helpers for native JAML nodes.
// Built-in marks are clean-room geometric emblems licensed under this skill's MIT license.
const builtInCatalog = Object.freeze({
    react: { label: 'React', short: 'Re', color: '#087ea4', shape: 'orbit' },
    vue: { label: 'Vue', short: 'Vu', color: '#42b883', shape: 'chevron' },
    svelte: { label: 'Svelte', short: 'Sv', color: '#ff3e00', shape: 'hex' },
    typescript: { label: 'TypeScript', short: 'TS', color: '#3178c6', shape: 'square' },
    nodejs: { label: 'Node.js', short: 'Nd', color: '#3c873a', shape: 'hex' },
    python: { label: 'Python', short: 'Py', color: '#3776ab', shape: 'pill' },
    go: { label: 'Go', short: 'Go', color: '#00add8', shape: 'pill' },
    rust: { label: 'Rust', short: 'Rs', color: '#c4512b', shape: 'hex' },
    java: { label: 'Java', short: 'Jv', color: '#d97706', shape: 'square' },
    postgres: { label: 'PostgreSQL', short: 'PG', color: '#336791', shape: 'cylinder' },
    postgresql: { label: 'PostgreSQL', short: 'PG', color: '#336791', shape: 'cylinder' },
    mysql: { label: 'MySQL', short: 'My', color: '#00758f', shape: 'cylinder' },
    sqlite: { label: 'SQLite', short: 'Sq', color: '#0f766e', shape: 'cylinder' },
    mongodb: { label: 'MongoDB', short: 'Mg', color: '#10aa50', shape: 'cylinder' },
    redis: { label: 'Redis', short: 'Rd', color: '#dc382d', shape: 'diamond' },
    kafka: { label: 'Kafka', short: 'Kf', color: '#1f2937', shape: 'orbit' },
    rabbitmq: { label: 'RabbitMQ', short: 'MQ', color: '#ff6600', shape: 'square' },
    docker: { label: 'Docker', short: 'Dk', color: '#2496ed', shape: 'square' },
    kubernetes: { label: 'Kubernetes', short: 'K8', color: '#326ce5', shape: 'hex' },
    aws: { label: 'AWS', short: 'AW', color: '#ff9900', shape: 'cloud' },
    gcp: { label: 'Google Cloud', short: 'GC', color: '#4285f4', shape: 'cloud' },
    azure: { label: 'Azure', short: 'Az', color: '#0078d4', shape: 'cloud' },
    cloudflare: { label: 'Cloudflare', short: 'CF', color: '#f38020', shape: 'cloud' },
    github: { label: 'GitHub', short: 'GH', color: '#24292f', shape: 'circle' },
    gitlab: { label: 'GitLab', short: 'GL', color: '#fc6d26', shape: 'diamond' },
    nginx: { label: 'NGINX', short: 'Nx', color: '#009639', shape: 'hex' },
    graphql: { label: 'GraphQL', short: 'GQ', color: '#e10098', shape: 'hex' },
    grpc: { label: 'gRPC', short: 'gR', color: '#244c5a', shape: 'pill' },
    electron: { label: 'Electron', short: 'El', color: '#47848f', shape: 'orbit' },
    openai: { label: 'OpenAI', short: 'OA', color: '#10a37f', shape: 'orbit' },
    deepseek: { label: 'DeepSeek', short: 'DS', color: '#4d6bfe', shape: 'circle' },
    anthropic: { label: 'Anthropic', short: 'An', color: '#c96442', shape: 'square' },
    gemini: { label: 'Gemini', short: 'Gm', color: '#4285f4', shape: 'diamond' },
    stripe: { label: 'Stripe', short: 'St', color: '#635bff', shape: 'square' },
    elasticsearch: { label: 'Elasticsearch', short: 'ES', color: '#005571', shape: 'circle' },
    prometheus: { label: 'Prometheus', short: 'Pr', color: '#e6522c', shape: 'circle' },
    grafana: { label: 'Grafana', short: 'Gf', color: '#f46800', shape: 'orbit' },
    s3: { label: 'Amazon S3', short: 'S3', color: '#569a31', shape: 'cylinder' },
    lambda: { label: 'AWS Lambda', short: 'λ', color: '#ff9900', shape: 'diamond' },
    jaml: { label: 'Jam-UI', short: 'JM', color: '#6d28d9', shape: 'hex' }
});

const escapeXml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

function toBase64Utf8(text) {
    if (typeof Buffer !== 'undefined') {
        return Buffer.from(text, 'utf8').toString('base64');
    }
    const _bytes = new TextEncoder().encode(text);
    let _bin = '';
    for (const byte of _bytes) {
        _bin += String.fromCharCode(byte);
    }
    return btoa(_bin);
}

function buildEmblemSvg({ short, color, shape }) {
    const _bg = escapeXml(color);
    const _label = escapeXml(short);
    const _frame =
        shape === 'circle'
            ? `<circle cx="16" cy="16" r="14" fill="${_bg}"/>`
            : shape === 'diamond'
              ? `<polygon points="16,2 30,16 16,30 2,16" fill="${_bg}"/>`
              : shape === 'hex'
                ? `<polygon points="9,3 23,3 30,16 23,29 9,29 2,16" fill="${_bg}"/>`
                : shape === 'cylinder'
                  ? `<rect x="3" y="6" width="26" height="20" rx="5" fill="${_bg}"/><ellipse cx="16" cy="7" rx="13" ry="3.5" fill="${_bg}" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1"/>`
                  : shape === 'cloud'
                    ? `<rect x="2" y="8" width="28" height="17" rx="8.5" fill="${_bg}"/><circle cx="12" cy="10" r="6" fill="${_bg}"/><circle cx="20" cy="11" r="5" fill="${_bg}"/>`
                    : shape === 'orbit'
                      ? `<rect x="2" y="2" width="28" height="28" rx="8" fill="${_bg}"/><ellipse cx="16" cy="16" rx="11" ry="4.5" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1.2"/>`
                      : shape === 'chevron'
                        ? `<rect x="2" y="2" width="28" height="28" rx="7" fill="${_bg}"/><path d="M8 9 L16 23 L24 9" fill="none" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2"/>`
                        : shape === 'pill'
                          ? `<rect x="2" y="5" width="28" height="22" rx="11" fill="${_bg}"/>`
                          : `<rect x="2" y="2" width="28" height="28" rx="6" fill="${_bg}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">${_frame}<text x="16" y="20" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="700" fill="#ffffff">${_label}</text></svg>`;
}

export function normalizeBrandKey(brand) {
    if (typeof brand !== 'string') {
        return '';
    }
    return brand
        .trim()
        .toLowerCase()
        .replace(/^(aws|gcp|azure)\./, '')
        .replace(/[^a-z0-9]+/g, '');
}

export function listBrandCatalog() {
    return Object.freeze(
        Object.entries(builtInCatalog).map(([key, entry]) =>
            Object.freeze({
                key,
                label: entry.label,
                color: entry.color,
                provenance: 'built-in-clean-room',
                license: 'MIT'
            })
        )
    );
}

/**
 * Resolve a brand string or pinned brand object into a self-contained data URI and provenance record.
 * Returns null for unknown strings so callers never silently fetch external images.
 */
export function resolveBrandMark(brand) {
    if (!brand) {
        return null;
    }
    if (typeof brand === 'object' && !Array.isArray(brand)) {
        if (typeof brand.dataUri === 'string' && /^data:image\/(svg\+xml|png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/i.test(brand.dataUri)) {
            return Object.freeze({
                key: normalizeBrandKey(brand.name || brand.label || 'custom') || 'custom',
                label: String(brand.label || brand.name || 'Custom mark'),
                dataUri: brand.dataUri,
                provenance: brand.sourceUrl ? `pinned:${brand.sourceUrl}` : 'explicit-data-uri',
                license: String(brand.license || 'unspecified'),
                ...(brand.sha256 ? { sha256: String(brand.sha256) } : {})
            });
        }
        if (typeof brand.name === 'string') {
            return resolveBrandMark(brand.name);
        }
        return null;
    }
    const _key = normalizeBrandKey(brand);
    const _entry = builtInCatalog[_key];
    if (!_entry) {
        return null;
    }
    const _svg = buildEmblemSvg(_entry);
    return Object.freeze({
        key: _key,
        label: _entry.label,
        color: _entry.color,
        dataUri: `data:image/svg+xml;base64,${toBase64Utf8(_svg)}`,
        provenance: 'built-in-clean-room',
        license: 'MIT'
    });
}

/**
 * Build a pinned brand record from explicit offline bytes (Node or browser) without hidden network access.
 */
export function createPinnedBrandMark({ name, label, mediaType, bytes, sourceUrl, license = 'user-supplied', sha256 }) {
    if (typeof name !== 'string' || !name.trim()) {
        throw new TypeError('Pinned brand mark requires a non-empty name.');
    }
    if (!['image/svg+xml', 'image/png', 'image/webp', 'image/jpeg'].includes(mediaType)) {
        throw new TypeError(`Unsupported brand mediaType: ${mediaType}`);
    }
    if (sourceUrl !== undefined) {
        const _url = new URL(sourceUrl);
        if (!['https:', 'http:'].includes(_url.protocol) || _url.username || _url.password) {
            throw new TypeError('Brand provenance URL must be a credential-free HTTP(S) URL.');
        }
    }
    const _buf = typeof bytes === 'string' ? toBase64Utf8(bytes) : typeof Buffer !== 'undefined' ? Buffer.from(bytes).toString('base64') : btoa(String.fromCharCode(...new Uint8Array(bytes)));
    return Object.freeze({
        name: name.trim(),
        label: (label || name).trim(),
        dataUri: `data:${mediaType};base64,${_buf}`,
        ...(sourceUrl ? { sourceUrl } : {}),
        license,
        ...(sha256 ? { sha256 } : {})
    });
}
