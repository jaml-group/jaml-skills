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

const vectorGlyphs = Object.freeze({
    react: (c) => `<circle cx="16" cy="16" r="2.4" fill="${c}"/><ellipse cx="16" cy="16" rx="10.5" ry="4.2" fill="none" stroke="${c}" stroke-width="1.7"/><ellipse cx="16" cy="16" rx="10.5" ry="4.2" transform="rotate(60 16 16)" fill="none" stroke="${c}" stroke-width="1.7"/><ellipse cx="16" cy="16" rx="10.5" ry="4.2" transform="rotate(120 16 16)" fill="none" stroke="${c}" stroke-width="1.7"/>`,
    cloudflare: (c) => `<path d="M9.5 21.5h13.5a3.5 3.5 0 0 0 .4-6.98 5.2 5.2 0 0 0-9.95-1.52 3.8 3.8 0 0 0-3.95 8.5Z" fill="${c}"/><path d="M21 15.2h4.2a2.2 2.2 0 0 1 0 4.4H21" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>`,
    redis: (c) => `<polygon points="16,6.5 26,11.5 16,16.5 6,11.5" fill="${c}"/><polyline points="6,16 16,21 26,16" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/><polyline points="6,20.5 16,25.5 26,20.5" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16" cy="11.5" r="1.6" fill="#ffffff"/>`,
    postgresql: (c) => `<ellipse cx="16" cy="9.5" rx="8.5" ry="3.4" fill="${c}"/><path d="M7.5 9.5v13c0 1.9 3.8 3.4 8.5 3.4s8.5-1.5 8.5-3.4v-13" fill="none" stroke="${c}" stroke-width="2.1"/><path d="M7.5 15.8c0 1.9 3.8 3.4 8.5 3.4s8.5-1.5 8.5-3.4" fill="none" stroke="${c}" stroke-width="1.8"/>`,
    postgres: (c) => `<ellipse cx="16" cy="9.5" rx="8.5" ry="3.4" fill="${c}"/><path d="M7.5 9.5v13c0 1.9 3.8 3.4 8.5 3.4s8.5-1.5 8.5-3.4v-13" fill="none" stroke="${c}" stroke-width="2.1"/><path d="M7.5 15.8c0 1.9 3.8 3.4 8.5 3.4s8.5-1.5 8.5-3.4" fill="none" stroke="${c}" stroke-width="1.8"/>`,
    kafka: (c) => `<line x1="12" y1="8.5" x2="12" y2="23.5" stroke="${c}" stroke-width="2.1"/><line x1="12" y1="16" x2="21.5" y2="10.5" stroke="${c}" stroke-width="1.9"/><line x1="12" y1="16" x2="21.5" y2="21.5" stroke="${c}" stroke-width="1.9"/><circle cx="12" cy="8.5" r="2.4" fill="#ffffff" stroke="${c}" stroke-width="1.9"/><circle cx="12" cy="16" r="2.8" fill="${c}"/><circle cx="12" cy="23.5" r="2.4" fill="#ffffff" stroke="${c}" stroke-width="1.9"/><circle cx="21.5" cy="10.5" r="2.4" fill="#ffffff" stroke="${c}" stroke-width="1.9"/><circle cx="21.5" cy="21.5" r="2.4" fill="#ffffff" stroke="${c}" stroke-width="1.9"/>`,
    stripe: (c) => `<rect x="5.5" y="5.5" width="21" height="21" rx="5" fill="${c}"/><path d="M19.8 12.2c0-1.5-1.3-2.3-3.5-2.3-2.3 0-4.1 1-4.1 2.9 0 3.7 5.3 2.5 5.3 4.8 0 .8-.8 1.2-2.1 1.2-1.5 0-3-.6-4-1.3v2.9c1.2.6 2.6 1 4.1 1 2.7 0 4.6-1.1 4.6-3.2 0-3.9-5.3-2.7-5.3-4.9 0-.7.6-1.1 1.7-1.1 1.3 0 2.5.4 3.3 1v-1Z" fill="#ffffff"/>`,
    docker: (c) => `<rect x="8.5" y="13.5" width="3.5" height="3.2" rx="0.5" fill="${c}"/><rect x="13" y="13.5" width="3.5" height="3.2" rx="0.5" fill="${c}"/><rect x="17.5" y="13.5" width="3.5" height="3.2" rx="0.5" fill="${c}"/><rect x="13" y="9.5" width="3.5" height="3.2" rx="0.5" fill="${c}"/><path d="M6.5 18h18.5c-.7 4.4-4 6.8-9.2 6.8-5.4 0-9-2.4-9.3-6.8Z" fill="${c}"/>`,
    kubernetes: (c) => `<polygon points="16,5.5 25.5,11 25.5,21 16,26.5 6.5,21 6.5,11" fill="none" stroke="${c}" stroke-width="2"/><circle cx="16" cy="16" r="3" fill="${c}"/><line x1="16" y1="6.5" x2="16" y2="12.5" stroke="${c}" stroke-width="1.6"/><line x1="24" y1="19.5" x2="18.6" y2="17" stroke="${c}" stroke-width="1.6"/><line x1="8" y1="19.5" x2="13.4" y2="17" stroke="${c}" stroke-width="1.6"/>`,
    github: (c) => `<circle cx="16" cy="16" r="9.5" fill="${c}"/><circle cx="12.6" cy="14.5" r="1.4" fill="#ffffff"/><circle cx="19.4" cy="14.5" r="1.4" fill="#ffffff"/><path d="M12.5 20.5c1.5 1.3 5.5 1.3 7 0" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/>`,
    graphql: (c) => `<polygon points="16,6.5 24.5,11.5 24.5,20.5 16,25.5 7.5,20.5 7.5,11.5" fill="none" stroke="${c}" stroke-width="1.6"/><polygon points="16,6.5 24.5,20.5 7.5,20.5" fill="none" stroke="${c}" stroke-width="1.4"/><circle cx="16" cy="6.5" r="2" fill="${c}"/><circle cx="24.5" cy="11.5" r="2" fill="${c}"/><circle cx="24.5" cy="20.5" r="2" fill="${c}"/><circle cx="16" cy="25.5" r="2" fill="${c}"/><circle cx="7.5" cy="20.5" r="2" fill="${c}"/><circle cx="7.5" cy="11.5" r="2" fill="${c}"/>`
});

function buildEmblemSvg({ short, color, shape }, key = '') {
    const _bg = escapeXml(color);
    const _label = escapeXml(short);
    const _glyph = Object.hasOwn(vectorGlyphs, key) ? vectorGlyphs[key] : undefined;
    if (_glyph) {
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32"><rect x="1" y="1" width="30" height="30" rx="7" fill="#ffffff" fill-opacity="0.96" stroke="#0f172a" stroke-opacity="0.1" stroke-width="1"/>${_glyph(_bg)}</svg>`;
    }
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
    const _entry = Object.hasOwn(builtInCatalog, _key) ? builtInCatalog[_key] : undefined;
    if (!_entry) {
        return null;
    }
    const _svg = buildEmblemSvg(_entry, _key);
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
