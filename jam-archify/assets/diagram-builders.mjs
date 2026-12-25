// Pure static JAML component factory helpers for all 10 native diagram types.
// These helpers emit plain, inspectable JAML definitions — never a hidden renderer,
// runtime JSON IR, or second layout engine.

const baseFont = { fontFamily: 'var(--jam-typography-font-family-ui)' };
const monoFont = { fontFamily: 'var(--jam-typography-font-family-mono)' };

const CJK_FULLWIDTH_RE = /[\u1100-\u115f\u2e80-\u303e\u3041-\u33ff\u3400-\u4dbf\u4e00-\u9fff\ua000-\ua4cf\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/;
const NARROW_ASCII_RE = /[ilI1|.,:;'!`]/;
const WIDE_ASCII_RE = /[WM@%&]/;

/** Pure CJK + ASCII text width estimator shared across diagram builders. */
export function estimateTextWidth(text, { fontPx = 12, mono = false } = {}) {
    const _str = String(text ?? '');
    let _width = 0;
    for (const ch of _str) {
        if (CJK_FULLWIDTH_RE.test(ch)) {
            _width += fontPx * 1.02;
        } else if (ch === ' ') {
            _width += fontPx * (mono ? 0.6 : 0.34);
        } else if (mono) {
            _width += fontPx * 0.62;
        } else if (NARROW_ASCII_RE.test(ch)) {
            _width += fontPx * 0.38;
        } else if (WIDE_ASCII_RE.test(ch)) {
            _width += fontPx * 0.82;
        } else {
            _width += fontPx * 0.58;
        }
    }
    return _width;
}

/** Pure text wrapping & bounding-box estimator handling CJK, ASCII, and explicit newlines. */
export function measureTextBox(text, { fontPx = 12, maxWidth = Infinity, mono = false, lineHeight = 1.35 } = {}) {
    const _raw = String(text ?? '');
    if (!_raw) {
        return { width: 0, height: 0, lines: [], lineCount: 0 };
    }
    const _limit = Number.isFinite(maxWidth) && maxWidth > 0 ? maxWidth : Infinity;
    const _lines = [];
    for (const para of _raw.split('\n')) {
        if (!para) {
            _lines.push('');
            continue;
        }
        if (estimateTextWidth(para, { fontPx, mono }) <= _limit) {
            _lines.push(para);
            continue;
        }
        let _cur = '';
        let _curW = 0;
        const _tokens = para.match(/[\u1100-\u115f\u2e80-\u303e\u3041-\u33ff\u3400-\u4dbf\u4e00-\u9fff\ua000-\ua4cf\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\s+|[^\s\u1100-\u115f\u2e80-\u303e\u3041-\u33ff\u3400-\u4dbf\u4e00-\u9fff\ua000-\ua4cf\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]+/g) || [para];
        for (const tok of _tokens) {
            const _tokW = estimateTextWidth(tok, { fontPx, mono });
            if (!_cur) {
                if (_tokW <= _limit) {
                    _cur = tok.trimStart();
                    _curW = estimateTextWidth(_cur, { fontPx, mono });
                } else {
                    for (const ch of tok) {
                        const _cw = estimateTextWidth(ch, { fontPx, mono });
                        if (_cur && _curW + _cw > _limit) {
                            _lines.push(_cur);
                            _cur = ch;
                            _curW = _cw;
                        } else {
                            _cur += ch;
                            _curW += _cw;
                        }
                    }
                }
            } else if (_curW + _tokW <= _limit) {
                _cur += tok;
                _curW += _tokW;
            } else {
                _lines.push(_cur.trimEnd());
                const _trimmed = tok.trimStart();
                if (!_trimmed) {
                    _cur = '';
                    _curW = 0;
                } else if (estimateTextWidth(_trimmed, { fontPx, mono }) <= _limit) {
                    _cur = _trimmed;
                    _curW = estimateTextWidth(_trimmed, { fontPx, mono });
                } else {
                    _cur = '';
                    _curW = 0;
                    for (const ch of _trimmed) {
                        const _cw = estimateTextWidth(ch, { fontPx, mono });
                        if (_cur && _curW + _cw > _limit) {
                            _lines.push(_cur);
                            _cur = ch;
                            _curW = _cw;
                        } else {
                            _cur += ch;
                            _curW += _cw;
                        }
                    }
                }
            }
        }
        if (_cur) {
            _lines.push(_cur.trimEnd());
        }
    }
    const _maxLineW = _lines.reduce((max, line) => Math.max(max, estimateTextWidth(line, { fontPx, mono })), 0);
    const _linePx = Math.ceil(fontPx * lineHeight);
    return {
        width: Math.ceil(_maxLineW),
        height: _lines.length * _linePx,
        lines: _lines,
        lineCount: _lines.length
    };
}

// 6-hue non-status semantic tone ramp (never mixes error/warn/success into service or domain hues).
// Tones 5–6 fall back cleanly via OKLab color-mix on 4-color themes (e.g. Island).
export const SERVICE_TONE_PALETTE = Object.freeze([
    Object.freeze({
        key: 'tone-1',
        solid: 'var(--jam-color-primary-default)',
        accent: 'var(--jam-color-fg-primary)'
    }),
    Object.freeze({
        key: 'tone-2',
        solid: 'var(--jam-color-secondary-default)',
        accent: 'var(--jam-color-fg-secondary)'
    }),
    Object.freeze({
        key: 'tone-3',
        solid: 'var(--jam-color-tertiary-default)',
        accent: 'var(--jam-color-fg-tertiary)'
    }),
    Object.freeze({
        key: 'tone-4',
        solid: 'var(--jam-color-quaternary-default)',
        accent: 'var(--jam-color-fg-quaternary)'
    }),
    Object.freeze({
        key: 'tone-5',
        solid: 'var(--jam-ac-color-05, color-mix(in oklab, var(--jam-color-primary-default) 52%, var(--jam-color-tertiary-default)))',
        accent: 'var(--jam-ac-text-05, color-mix(in oklab, var(--jam-color-fg-primary) 52%, var(--jam-color-fg-tertiary)))'
    }),
    Object.freeze({
        key: 'tone-6',
        solid: 'var(--jam-ac-color-06, color-mix(in oklab, var(--jam-color-secondary-default) 52%, var(--jam-color-quaternary-default)))',
        accent: 'var(--jam-ac-text-06, color-mix(in oklab, var(--jam-color-fg-secondary) 52%, var(--jam-color-fg-quaternary)))'
    })
]);

const WATERFALL_KIND_TONE_INDEX = Object.freeze({
    request: 0,
    service: 1,
    cache: 2,
    database: 3,
    queue: 4,
    span: 5
});

function hashToneIndex(text) {
    const _s = String(text ?? '');
    let _h = 0;
    for (let i = 0; i < _s.length; i++) {
        _h = (_h * 31 + _s.charCodeAt(i)) >>> 0;
    }
    return _h % SERVICE_TONE_PALETTE.length;
}

/** Resolve theme-adaptive Jam-UI token paint for any waterfall span (status > service > kind). */
export function resolveWaterfallTone({ kind = 'span', service, serviceIndex, status, critical = false, open = false } = {}) {
    if (status === 'error' || critical || kind === 'critical') {
        return {
            color: 'error',
            solid: 'var(--jam-color-primary-default)',
            accent: 'var(--jam-color-fg-primary)',
            isError: true,
            isOpen: false,
            isCancelled: false
        };
    }
    if (status === 'incomplete' || open) {
        return {
            color: 'warn',
            solid: 'var(--jam-color-primary-default)',
            accent: 'var(--jam-color-fg-primary)',
            isError: false,
            isOpen: true,
            isCancelled: false
        };
    }
    if (status === 'cancelled') {
        return {
            solid: 'var(--jam-color-fg-muted)',
            accent: 'var(--jam-color-fg-subtle)',
            isError: false,
            isOpen: false,
            isCancelled: true
        };
    }
    if (Number.isInteger(serviceIndex) && serviceIndex >= 0) {
        const _tone = SERVICE_TONE_PALETTE[serviceIndex % SERVICE_TONE_PALETTE.length];
        return { ..._tone, isError: false, isOpen: false, isCancelled: false };
    }
    if (typeof service === 'string' && service.trim()) {
        const _tone = SERVICE_TONE_PALETTE[hashToneIndex(service.trim())];
        return { ..._tone, isError: false, isOpen: false, isCancelled: false };
    }
    if (kind === 'external') {
        return {
            solid: 'var(--jam-color-fg-muted)',
            accent: 'var(--jam-color-fg-subtle)',
            isError: false,
            isOpen: false,
            isCancelled: false
        };
    }
    const _idx = WATERFALL_KIND_TONE_INDEX[kind] ?? 5;
    return { ...SERVICE_TONE_PALETTE[_idx], isError: false, isOpen: false, isCancelled: false };
}

export function resolveWaterfallUnit(totalMs = 500, unit = 'auto') {
    if (unit === 'us' || unit === 'ms' || unit === 's') {
        return unit;
    }
    if (totalMs >= 10000) {
        return 's';
    }
    if (totalMs > 0 && totalMs < 2) {
        return 'us';
    }
    return 'ms';
}

function formatCompactNumber(value) {
    if (!Number.isFinite(value)) {
        return '0';
    }
    const _abs = Math.abs(value);
    if (_abs === 0) {
        return '0';
    }
    if (Math.abs(value - Math.round(value)) < 1e-6) {
        return String(Math.round(value));
    }
    if (_abs >= 10) {
        return Number(value.toFixed(1)).toString();
    }
    return Number(value.toFixed(2)).toString();
}

export function formatWaterfallValue(ms, unit = 'ms') {
    const _n = Number(ms) || 0;
    if (unit === 's') {
        return `${formatCompactNumber(_n / 1000)} s`;
    }
    if (unit === 'us') {
        return `${formatCompactNumber(_n * 1000)} µs`;
    }
    return `${formatCompactNumber(_n)} ms`;
}

export function formatWaterfallDuration(durationMs, unit = 'ms', { open = false, locale = 'en' } = {}) {
    const _hasDur = Number.isFinite(durationMs) && durationMs > 0;
    if (open) {
        if (_hasDur) {
            return `≥ ${formatWaterfallValue(durationMs, unit)}`;
        }
        return locale === 'zh-CN' ? '进行中 · 未知' : 'incomplete';
    }
    return formatWaterfallValue(Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0, unit);
}

function niceWaterfallStep(totalMs, targetTicks = 6) {
    const _raw = Math.max(totalMs, 1) / Math.max(2, targetTicks);
    const _pow = Math.pow(10, Math.floor(Math.log10(_raw)));
    const _norm = _raw / _pow;
    const _factor = _norm <= 1 ? 1 : _norm <= 2 ? 2 : _norm <= 2.5 ? 2.5 : _norm <= 5 ? 5 : 10;
    return _factor * _pow;
}

/** Shared visibility symbol mapper for UML Class attributes & methods. */
const VISIBILITY_SYMBOLS = Object.freeze({
    public: '+',
    protected: '#',
    package: '~',
    private: '-'
});

export function normalizeVisibilitySymbol(visibility, fallback = '+') {
    if (visibility === undefined || visibility === null || visibility === '') {
        return fallback;
    }
    const _str = String(visibility);
    if (_str === ' ') {
        return ' ';
    }
    return VISIBILITY_SYMBOLS[_str.toLowerCase()] ?? _str;
}

export function formatClassMethodSignature(method) {
    if (typeof method === 'string') {
        return method;
    }
    const _vis = normalizeVisibilitySymbol(method.visibility, '+');
    const _name = String(method.name || '');
    const _rawParams = method.parameters !== undefined ? method.parameters : method.params;
    const _paramsText = Array.isArray(_rawParams)
        ? _rawParams
              .map((p) => (typeof p === 'string' ? p : p?.name ? `${p.name}${p.type ? `: ${p.type}` : ''}` : String(p ?? '')))
              .filter(Boolean)
              .join(', ')
        : _rawParams !== undefined && _rawParams !== null
          ? String(_rawParams)
          : '';
    const _hasParens = _name.includes('(');
    const _call = _hasParens ? _name : `${_name}(${_paramsText})`;
    const _ret = method.returns && !_call.includes(`: ${method.returns}`) ? `: ${method.returns}` : '';
    return `${_vis === ' ' ? '' : `${_vis} `}${_call}${_ret}`.trim();
}

export function formatClassAttributeSignature(attr) {
    if (typeof attr === 'string') {
        return attr;
    }
    const _vis = normalizeVisibilitySymbol(attr.visibility, '+');
    const _type = attr.previousType ? `${attr.previousType} → ${attr.type || ''}`.trim() : attr.type || '';
    const _suffix = _type ? `: ${_type}` : '';
    return `${_vis === ' ' ? '' : `${_vis} `}${attr.name}${_suffix}`.trim();
}

/** Reusable rectangular domain band for ERD / Architecture / Class diagrams (never rounded pills). */
export function domainBand({ id, label, left, top, width, height, subtitle = '' }) {
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-boundary': id, 'data-archify-domain': id },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            border: 'calc(var(--jam-border-width-xs) * 1.5) dashed var(--jam-color-outline-muted)',
            borderRadius: '0',
            background: 'color-mix(in oklab, var(--jam-color-surface-default) 52%, transparent)',
            boxSizing: 'border-box',
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'label',
                cap: subtitle ? `${label} · ${subtitle}` : label,
                style: {
                    position: 'absolute',
                    left: '0.875rem',
                    top: '0.5rem',
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--jam-color-fg-muted)',
                    padding: '0',
                    ...baseFont
                }
            }
        ]
    };
}

/** Physical database table card for ERD diagrams with PK/FK/UK badges (including composite key arrays) and typed columns. */
export function erdTableCard({ id, semId, label, kind = 'table', domain, row, col, left, top, width, columns = [], explanation, evidence, change, emphasis, className = 'erd-node' }) {
    const _rowHeight = 26;
    const _headerHeight = 40;
    const _height = _headerHeight + Math.max(1, columns.length) * _rowHeight + 12;

    const _normalizedCols = columns.map((colItem) => {
        const _keys = Array.isArray(colItem.key) ? colItem.key.filter(Boolean).map((k) => String(k).toUpperCase()) : colItem.key ? [String(colItem.key).toUpperCase()] : [];
        const _typeText = colItem.previousType ? `${colItem.previousType} → ${colItem.type || ''}`.trim() : colItem.type || '';
        return { ...colItem, _keys, _typeText };
    });

    const _measuredWidth = (() => {
        if (width !== undefined && width !== 'auto') {
            return width;
        }
        const _hdrW = estimateTextWidth(label, { fontPx: 14 }) + estimateTextWidth(kind.toUpperCase(), { fontPx: 10 }) + 48;
        let _maxRowW = _hdrW;
        for (const colItem of _normalizedCols) {
            const _badgesW = colItem._keys.length ? colItem._keys.length * 26 + (colItem._keys.length - 1) * 4 + 6 : 0;
            const _nameW = estimateTextWidth(colItem.name, { fontPx: 12 });
            const _typeW = estimateTextWidth(colItem._typeText, { fontPx: 11, mono: true });
            _maxRowW = Math.max(_maxRowW, _badgesW + _nameW + _typeW + 40);
        }
        return Math.min(380, Math.max(220, Math.ceil(_maxRowW)));
    })();

    const _rows = _normalizedCols.map((colItem, idx) => {
        const _isPk = colItem._keys.includes('PK');
        const _badges = colItem._keys.map((badge) => {
            const _badgeColor = badge === 'PK' ? 'var(--jam-color-fg-tertiary)' : badge === 'FK' ? 'var(--jam-color-fg-primary)' : badge === 'UK' ? 'var(--jam-color-fg-secondary)' : 'var(--jam-color-fg-muted)';
            return {
                type: 'label',
                cap: badge,
                style: {
                    fontSize: '9.5px',
                    fontWeight: 800,
                    color: _badgeColor,
                    background: `color-mix(in oklab, ${_badgeColor} 12%, transparent)`,
                    borderRadius: 'var(--jam-border-radius-xs)',
                    letterSpacing: '0.04em',
                    padding: '1px 4px',
                    lineHeight: 1.2,
                    flex: 'none',
                    ...baseFont
                }
            };
        });
        return {
            type: 'container',
            id: `${id}-col-${idx}`,
            attrs: { 'data-erd-row': String(idx) },
            style: {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                height: `${_rowHeight}px`,
                padding: '0 12px',
                borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)',
                boxSizing: 'border-box'
            },
            components: [
                {
                    type: 'container',
                    attrs: { 'data-erd-col-name-group': '' },
                    style: { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '4px', flex: '1 1 auto', minWidth: '0', overflow: 'hidden' },
                    components: [
                        ..._badges,
                        {
                            type: 'label',
                            cap: colItem.name,
                            attrs: { 'data-erd-col-name': '' },
                            style: {
                                fontSize: '12px',
                                fontWeight: _isPk ? 700 : 500,
                                padding: '0',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                minWidth: '0',
                                flex: '1 1 auto',
                                ...baseFont
                            }
                        }
                    ]
                },
                {
                    type: 'label',
                    cap: colItem._typeText,
                    attrs: { 'data-archify-detail': '', 'data-erd-col-type': '' },
                    style: {
                        fontSize: '11px',
                        color: 'var(--jam-color-fg-muted)',
                        padding: '0',
                        whiteSpace: 'nowrap',
                        flex: '0 0 auto',
                        textAlign: 'right',
                        ...monoFont
                    }
                }
            ]
        };
    });

    return {
        type: 'container',
        id,
        class: className,
        styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.s'],
        archify: {
            id: semId || id,
            label,
            kind,
            ...(domain ? { domain } : {}),
            ...(Number.isInteger(row) ? { row } : {}),
            ...(Number.isInteger(col) ? { col } : {}),
            attributes: columns.map((colItem) => ({
                name: colItem.name,
                type: colItem.type || '',
                ...(colItem.key ? { key: colItem.key } : {}),
                ...(colItem.references ? { references: colItem.references } : {}),
                ...(colItem.previousType ? { previousType: colItem.previousType } : {}),
                ...(colItem.change ? { change: colItem.change } : {})
            })),
            ...(explanation ? { explanation } : {}),
            ...(evidence ? { evidence } : {}),
            ...(change ? { change } : {}),
            ...(emphasis ? { emphasis } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${_measuredWidth}px`,
            height: `${_height}px`,
            boxSizing: 'border-box',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
        },
        components: [
            {
                type: 'container',
                style: {
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    height: `${_headerHeight}px`,
                    padding: '0 12px',
                    background: 'var(--jam-color-surface-lower)',
                    boxSizing: 'border-box',
                    flex: 'none'
                },
                components: [
                    { type: 'label', cap: label, style: { fontSize: '14px', fontWeight: 700, padding: '0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: '0', flex: '1 1 auto', ...baseFont } },
                    { type: 'label', cap: kind.toUpperCase(), attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--jam-color-fg-muted)', padding: '0', flex: 'none', ...baseFont } }
                ]
            },
            ..._rows
        ]
    };
}

/** UML-style class/interface/abstract/enum/record card with stereotype, attributes, and typed methods compartments. */
export function classTypeCard({ id, semId, label, kind = 'class', stereotype, left, top, width, attributes = [], methods = [], explanation, evidence, change, emphasis, className = 'class-node' }) {
    const _stereo = stereotype || (kind !== 'class' ? `«${kind}»` : '');
    const _headerHeight = _stereo ? 52 : 38;
    const _lineHeight = 20;
    const _rowPitch = 22;

    const _attrItems = attributes.map((attr) => ({
        raw: attr,
        text: formatClassAttributeSignature(attr),
        isStatic: Boolean(typeof attr === 'object' && attr?.static),
        isAbstract: Boolean(typeof attr === 'object' && attr?.abstract)
    }));
    const _methodItems = methods.map((method) => ({
        raw: method,
        text: formatClassMethodSignature(method),
        isStatic: Boolean(typeof method === 'object' && method?.static),
        isAbstract: Boolean(typeof method === 'object' && method?.abstract)
    }));

    const _cardWidth = (() => {
        if (width !== undefined && width !== 'auto') {
            return width;
        }
        let _maxW = Math.max(estimateTextWidth(label, { fontPx: 14 }) + 28, estimateTextWidth(_stereo, { fontPx: 10 }) + 28);
        for (const item of [..._attrItems, ..._methodItems]) {
            _maxW = Math.max(_maxW, estimateTextWidth(item.text, { fontPx: 11.5, mono: true }) + 28);
        }
        return Math.min(340, Math.max(220, Math.ceil(_maxW)));
    })();

    const _innerMaxW = Math.max(120, _cardWidth - 24);
    const _attrLines = _attrItems.reduce((sum, item) => sum + Math.max(1, measureTextBox(item.text, { fontPx: 11.5, maxWidth: _innerMaxW, mono: true, lineHeight: 1.5 }).lineCount), 0);
    const _methodLines = _methodItems.reduce((sum, item) => sum + Math.max(1, measureTextBox(item.text, { fontPx: 11.5, maxWidth: _innerMaxW, mono: true, lineHeight: 1.5 }).lineCount), 0);
    const _attrBlockHeight = _attrItems.length ? _attrItems.length * _rowPitch + (_attrLines - _attrItems.length) * _lineHeight + 14 : 0;
    const _methodBlockHeight = _methodItems.length ? _methodItems.length * _rowPitch + (_methodLines - _methodItems.length) * _lineHeight + 14 : 0;
    const _height = _headerHeight + _attrBlockHeight + _methodBlockHeight + 8;

    const _components = [
        {
            type: 'container',
            style: {
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '2px',
                height: `${_headerHeight}px`,
                padding: '6px 12px',
                background: 'var(--jam-color-surface-lower)',
                boxSizing: 'border-box',
                flex: 'none'
            },
            components: [...(_stereo ? [{ type: 'label', cap: _stereo, attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--jam-color-fg-muted)', padding: '0', ...baseFont } }] : []), { type: 'label', cap: label, style: { fontSize: '14px', fontWeight: 700, fontStyle: kind === 'abstract' ? 'italic' : 'normal', padding: '0', ...baseFont } }]
        }
    ];

    if (_attrItems.length) {
        _components.push({
            type: 'container',
            attrs: { 'data-archify-detail': '' },
            style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                padding: '6px 12px',
                borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)',
                boxSizing: 'border-box'
            },
            components: _attrItems.map((item) => ({
                type: 'label',
                cap: item.text,
                style: {
                    fontSize: '11.5px',
                    lineHeight: `${_lineHeight}px`,
                    padding: '0',
                    ...monoFont,
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                    ...(item.isStatic ? { textDecoration: 'underline' } : {}),
                    ...(item.isAbstract ? { fontStyle: 'italic' } : {})
                }
            }))
        });
    }

    if (_methodItems.length) {
        _components.push({
            type: 'container',
            attrs: { 'data-archify-detail': '' },
            style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                padding: '6px 12px',
                borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)',
                boxSizing: 'border-box'
            },
            components: _methodItems.map((item) => ({
                type: 'label',
                cap: item.text,
                style: {
                    fontSize: '11.5px',
                    lineHeight: `${_lineHeight}px`,
                    padding: '0',
                    ...monoFont,
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                    ...(item.isStatic ? { textDecoration: 'underline' } : {}),
                    ...(item.isAbstract ? { fontStyle: 'italic' } : {})
                }
            }))
        });
    }

    return {
        type: 'container',
        id,
        class: className,
        styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.s'],
        archify: {
            id: semId || id,
            label,
            kind,
            ...(_stereo ? { stereotype: _stereo } : {}),
            ...(attributes.length ? { attributes } : {}),
            ...(methods.length ? { methods } : {}),
            ...(explanation ? { explanation } : {}),
            ...(evidence ? { evidence } : {}),
            ...(change ? { change } : {}),
            ...(emphasis ? { emphasis } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${_cardWidth}px`,
            height: `${_height}px`,
            ...(kind === 'abstract' ? { borderStyle: 'dashed' } : {}),
            boxSizing: 'border-box',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
        },
        components: _components
    };
}

/** Hierarchical tree node card with explicit parentId and depth metadata. */
export function treeNodeCard({ id, semId, label, kind = 'branch', parentId, depth = 0, left, top, width = 210, height = 76, detail = '', explanation, evidence, change, emphasis, className = 'tree-node' }) {
    return {
        type: 'container',
        id,
        class: className,
        styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.s'],
        archify: {
            id: semId || id,
            label,
            kind,
            ...(parentId !== undefined ? { parentId } : {}),
            depth,
            ...(explanation ? { explanation } : {}),
            ...(evidence ? { evidence } : {}),
            ...(change ? { change } : {}),
            ...(emphasis ? { emphasis } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            padding: '10px 14px',
            ...(kind === 'root' ? { boxShadow: 'inset 0 0 0 calc(var(--jam-border-width-xs) * 1.5) var(--jam-color-primary-default)' } : {}),
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '4px'
        },
        components: [{ type: 'label', cap: kind.toUpperCase(), attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--jam-color-fg-muted)', padding: '0', ...baseFont } }, { type: 'label', cap: label, style: { fontSize: '14px', fontWeight: 700, padding: '0', lineHeight: 1.25, ...baseFont } }, ...(detail ? [{ type: 'label', cap: detail, attrs: { 'data-archify-detail': '' }, style: { fontSize: '11.5px', color: 'var(--jam-color-fg-subtle)', padding: '0', lineHeight: 1.3, ...baseFont } }] : [])]
    };
}

/** Proportional timeline clock axis + tick labels. */
export function timelineAxis({ id = 'timeline-axis', left = 180, top = 76, width = 1040, ticks = [] }) {
    const _components = [
        {
            type: 'container',
            style: {
                position: 'absolute',
                left: '0px',
                top: '22px',
                width: `${width}px`,
                height: '2px',
                background: 'var(--jam-color-outline-subtle)'
            }
        }
    ];
    for (let i = 0; i < ticks.length; i++) {
        const _tick = ticks[i];
        const _x = Math.round(_tick.ratio * width);
        _components.push(
            {
                type: 'container',
                style: {
                    position: 'absolute',
                    left: `${_x}px`,
                    top: '16px',
                    width: '2px',
                    height: '12px',
                    background: 'var(--jam-color-outline-subtle)'
                }
            },
            {
                type: 'label',
                cap: _tick.label,
                style: {
                    position: 'absolute',
                    left: `${Math.max(0, _x - 28)}px`,
                    top: '0px',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--jam-color-fg-muted)',
                    padding: '0',
                    whiteSpace: 'nowrap',
                    ...monoFont
                }
            }
        );
    }
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-axis': 'timeline' },
        style: { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${width}px`, height: '32px', pointerEvents: 'none' },
        components: _components
    };
}

/** Horizontal source lane for timeline diagrams. */
export function timelineLane({ id, label, left = 40, top, width = 1200, height = 136 }) {
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-lane': id },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)',
            borderBottom: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)',
            background: 'color-mix(in srgb, var(--jam-color-surface-lower) 45%, transparent)',
            boxSizing: 'border-box',
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'label',
                cap: label,
                style: {
                    position: 'absolute',
                    left: '10px',
                    top: '14px',
                    width: '120px',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    color: 'var(--jam-color-fg-muted)',
                    padding: '0',
                    ...baseFont
                }
            }
        ]
    };
}

/** Timestamped event card for timeline diagrams. */
export function timelineEventCard({ id, semId, label, kind = 'milestone', at, lane, left, top, width = 200, height = 88, detail = '', explanation, evidence, change, emphasis, className = 'timeline-node' }) {
    const _accent = kind === 'incident' ? 'var(--jam-color-quaternary-default)' : kind === 'release' ? 'var(--jam-color-secondary-default)' : kind === 'decision' ? 'var(--jam-color-tertiary-default)' : 'var(--jam-color-outline-subtle)';
    return {
        type: 'container',
        id,
        class: className,
        styles: ['color.default', 'background.higher', 'border(radius:m)', 'shadow.xs'],
        archify: {
            id: semId || id,
            label,
            kind,
            at,
            ...(lane ? { lane } : {}),
            ...(explanation ? { explanation } : {}),
            ...(evidence ? { evidence } : {}),
            ...(change ? { change } : {}),
            ...(emphasis ? { emphasis } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            padding: '10px 12px',
            border: `calc(var(--jam-border-width-xs) * 1.5) solid ${_accent}`,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '3px'
        },
        components: [{ type: 'label', cap: `${at} · ${kind.toUpperCase()}`, attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--jam-color-fg-muted)', padding: '0', ...monoFont } }, { type: 'label', cap: label, style: { fontSize: '13.5px', fontWeight: 700, padding: '0', lineHeight: 1.25, ...baseFont } }, ...(detail ? [{ type: 'label', cap: detail, attrs: { 'data-archify-detail': '' }, style: { fontSize: '11px', color: 'var(--jam-color-fg-subtle)', padding: '0', lineHeight: 1.25, ...baseFont } }] : [])]
    };
}

/** Waterfall header strip with optional title, colored measured/illustrative evidence pill, and wall-clock summary. */
export function waterfallHeader({ id = 'waterfall-header', left = 40, top = 20, width = 1000, title = '', evidence, totalMs, unit = 'auto', locale = 'en' } = {}) {
    const _zh = locale === 'zh-CN';
    const _unit = resolveWaterfallUnit(totalMs, unit);
    const _components = [];
    if (title) {
        _components.push({
            type: 'label',
            cap: title,
            style: {
                fontSize: '1.125rem',
                fontWeight: 700,
                padding: '0',
                lineHeight: 1.25,
                ...baseFont
            }
        });
    }
    if (evidence === 'measured' || evidence === 'illustrative') {
        const _isMeasured = evidence === 'measured';
        _components.push({
            type: 'container',
            id: `${id}-evidence`,
            color: _isMeasured ? 'success' : 'warn',
            attrs: { 'data-archify-evidence': evidence },
            style: {
                display: 'inline-flex',
                flexDirection: 'row',
                alignItems: 'center',
                padding: '0.125rem 0.5rem',
                borderRadius: 'var(--jam-border-radius-s)',
                border: 'var(--jam-border-width-xs) solid color-mix(in oklab, var(--jam-color-fg-primary) 42%, var(--jam-color-outline-subtle))',
                background: 'color-mix(in oklab, var(--jam-color-primary-default) 14%, var(--jam-color-surface-higher))',
                flex: 'none'
            },
            components: [
                {
                    type: 'label',
                    cap: _isMeasured ? (_zh ? '实测耗时' : 'Measured') : _zh ? '示意时长' : 'Illustrative',
                    style: {
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        letterSpacing: '0.03em',
                        color: 'var(--jam-color-fg-primary)',
                        padding: '0',
                        whiteSpace: 'nowrap',
                        ...baseFont
                    }
                }
            ]
        });
    }
    if (Number.isFinite(totalMs) && totalMs > 0) {
        const _totalText = formatWaterfallValue(totalMs, _unit);
        const _zeroText = formatWaterfallValue(0, _unit);
        _components.push({
            type: 'label',
            cap: _zh ? `总耗时 ${_totalText} · ${_zeroText} → ${_totalText}` : `Wall clock ${_totalText} · ${_zeroText} → ${_totalText}`,
            attrs: { 'data-archify-wall-clock': '' },
            style: {
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--jam-color-fg-muted)',
                padding: '0',
                whiteSpace: 'nowrap',
                ...monoFont
            }
        });
    }
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-header': 'waterfall' },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.625rem',
            boxSizing: 'border-box',
            pointerEvents: 'none'
        },
        components: _components
    };
}

/** Timeline header strip with optional title, colored observed/illustrative evidence pill, and timezone caption. */
export function timelineHeader({ id = 'timeline-header', left = 40, top = 20, width = 1000, title = '', evidence, timezone = '', locale = 'en' } = {}) {
    const _zh = locale === 'zh-CN';
    const _components = [];
    if (title) {
        _components.push({
            type: 'label',
            cap: title,
            style: { fontSize: '1.125rem', fontWeight: 700, padding: '0', lineHeight: 1.25, ...baseFont }
        });
    }
    if (evidence === 'observed' || evidence === 'measured' || evidence === 'illustrative') {
        const _isObserved = evidence !== 'illustrative';
        _components.push({
            type: 'container',
            id: `${id}-evidence`,
            color: _isObserved ? 'success' : 'warn',
            attrs: { 'data-archify-evidence': evidence },
            style: {
                display: 'inline-flex',
                flexDirection: 'row',
                alignItems: 'center',
                padding: '0.125rem 0.5rem',
                borderRadius: 'var(--jam-border-radius-s)',
                border: 'var(--jam-border-width-xs) solid color-mix(in oklab, var(--jam-color-fg-primary) 42%, var(--jam-color-outline-subtle))',
                background: 'color-mix(in oklab, var(--jam-color-primary-default) 14%, var(--jam-color-surface-higher))',
                flex: 'none'
            },
            components: [
                {
                    type: 'label',
                    cap: _isObserved ? (_zh ? '实测时间' : 'Observed') : _zh ? '示意时间' : 'Illustrative',
                    style: { fontSize: '0.6875rem', fontWeight: 700, color: 'var(--jam-color-fg-primary)', padding: '0', whiteSpace: 'nowrap', ...baseFont }
                }
            ]
        });
    }
    if (timezone) {
        _components.push({
            type: 'label',
            cap: timezone,
            style: { fontSize: '0.75rem', fontWeight: 600, color: 'var(--jam-color-fg-muted)', padding: '0', whiteSpace: 'nowrap', ...monoFont }
        });
    }
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-header': 'timeline' },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.625rem',
            boxSizing: 'border-box',
            pointerEvents: 'none'
        },
        components: _components
    };
}

/** Compute dynamic waterfall label column, right gutter, and compact canvas dimensions so zero spans or labels overflow. */
export function computeWaterfallLayout({ spans = [], totalMs, axisWidth = 680, labelLeft = 40, minLabelW = 160, maxLabelW = 320, rowH = 28, rowStep = 33, topOffset = 94, unit = 'auto', locale = 'en', rightPad = 24, bottomPad = 60 } = {}) {
    const _safeTotal = Math.max(1, Number.isFinite(totalMs) && totalMs > 0 ? totalMs : spans.reduce((max, s) => Math.max(max, (Number(s.startMs) || 0) + (Number(s.durationMs) || 0)), 1));
    const _unit = resolveWaterfallUnit(_safeTotal, unit);
    const _serviceOrder = new Map();
    const _parentChildren = new Set();
    for (const s of spans) {
        if (s.parentId || s.parent) {
            _parentChildren.add(s.parentId || s.parent);
        }
    }

    let _maxLabelNeed = minLabelW;
    let _maxRightNeed = 48;
    const _rows = spans.map((raw, idx) => {
        const _indent = Math.max(0, Number.isFinite(raw.indent) ? raw.indent : Number.isFinite(raw.depth) ? raw.depth : 0);
        const _service = typeof raw.service === 'string' && raw.service.trim() ? raw.service.trim() : undefined;
        let _serviceIndex;
        if (_service) {
            if (!_serviceOrder.has(_service)) {
                _serviceOrder.set(_service, _serviceOrder.size);
            }
            _serviceIndex = _serviceOrder.get(_service);
        }
        const _isOpen = Boolean(raw.open || raw.status === 'incomplete' || raw.durationMs === null || raw.durationMs === undefined);
        const _durMs = Number.isFinite(raw.durationMs) ? Math.max(0, raw.durationMs) : 0;
        const _startMs = Math.max(0, Math.min(_safeTotal, Number(raw.startMs) || 0));
        const _durText = formatWaterfallDuration(_durMs, _unit, { open: _isOpen, locale });
        const _durW = Math.ceil(estimateTextWidth(_durText, { fontPx: 11, mono: true })) + 8;

        const _nameW = _indent * 18 + 14 + Math.ceil(estimateTextWidth(raw.label || raw.id, { fontPx: 12.5 })) + 14;
        _maxLabelNeed = Math.max(_maxLabelNeed, Math.min(maxLabelW, _nameW));

        const _x0 = Math.round((_startMs / _safeTotal) * axisWidth);
        const _x1 = _isOpen && _durMs === 0 ? Math.min(axisWidth, _x0) + 18 : Math.min(axisWidth, Math.max(_x0 + 2, Math.round((Math.min(_safeTotal, _startMs + _durMs) / _safeTotal) * axisWidth)));
        const _pastAxis = Math.max(0, _x1 - axisWidth) + 7 + _durW;
        _maxRightNeed = Math.max(_maxRightNeed, _pastAxis);

        const _hasChildren = raw.hasChildren !== undefined ? Boolean(raw.hasChildren) : _parentChildren.has(raw.semId || raw.id);
        return {
            ...raw,
            rowIndex: idx,
            indent: _indent,
            service: _service,
            serviceIndex: _serviceIndex,
            hasChildren: _hasChildren,
            open: _isOpen,
            top: topOffset + idx * rowStep,
            height: rowH
        };
    });

    const _labelW = Math.ceil(Math.max(minLabelW, Math.min(maxLabelW, _maxLabelNeed)));
    const _axisLeft = labelLeft + _labelW + 12;
    const _rightGutter = Math.ceil(_maxRightNeed + rightPad);
    const _canvasWidth = _axisLeft + axisWidth + _rightGutter;
    const _axisHeight = Math.max(80, spans.length * rowStep + 26);
    const _canvasHeight = topOffset + spans.length * rowStep + bottomPad;

    return {
        unit: _unit,
        totalMs: _safeTotal,
        labelLeft,
        labelW: _labelW,
        axisLeft: _axisLeft,
        axisWidth,
        axisTop: topOffset - 24,
        axisHeight: _axisHeight,
        rightGutter: _rightGutter,
        rowH,
        rowStep,
        canvasWidth: _canvasWidth,
        canvasHeight: _canvasHeight,
        rows: _rows
    };
}

/** Waterfall shared time axis + vertical gridlines with unit scaling, tick overlap culling, and right-edge clamping. */
export function waterfallAxis({ id = 'waterfall-axis', left = 290, top = 74, width = 940, height = 430, totalMs = 500, stepMs, unit = 'auto', minTickPx = 80 }) {
    const _safeTotal = Math.max(1, Number(totalMs) || 1);
    const _unit = resolveWaterfallUnit(_safeTotal, unit);
    const _step = Number.isFinite(stepMs) && stepMs > 0 ? stepMs : niceWaterfallStep(_safeTotal, Math.max(3, Math.floor(width / Math.max(80, minTickPx))));

    const _rawTicks = [];
    for (let ms = 0; ms < _safeTotal; ms += _step) {
        _rawTicks.push(ms);
        if (_rawTicks.length > 64) {
            break;
        }
    }
    if (!_rawTicks.length || Math.abs(_rawTicks.at(-1) - _safeTotal) > _step * 0.01) {
        _rawTicks.push(_safeTotal);
    }

    const _ticks = _rawTicks.map((ms) => {
        const _x = Math.min(width, Math.max(0, Math.round((ms / _safeTotal) * width)));
        const _text = formatWaterfallValue(ms, _unit);
        const _labelW = Math.ceil(estimateTextWidth(_text, { fontPx: 11, mono: true })) + 4;
        return { ms, x: _x, text: _text, labelW: _labelW, showLabel: false };
    });

    // Overlap culling: always keep first (0) and last (totalMs); keep intermediates with >= minTickPx spacing.
    if (_ticks.length > 0) {
        _ticks[0].showLabel = true;
        if (_ticks.length > 1) {
            const _last = _ticks[_ticks.length - 1];
            const _firstRight = _ticks[0].labelW;
            const _lastLeft = Math.max(0, width - _last.labelW);
            if (_lastLeft - _firstRight >= 12) {
                _last.showLabel = true;
            }
            let _prevRight = _firstRight;
            let _prevX = _ticks[0].x;
            for (let i = 1; i < _ticks.length - 1; i++) {
                const _t = _ticks[i];
                const _candLeft = Math.max(0, Math.min(width - _t.labelW, Math.round(_t.x - _t.labelW / 2)));
                const _candRight = _candLeft + _t.labelW;
                const _clearsPrev = _t.x - _prevX >= minTickPx && _candLeft >= _prevRight + 10;
                const _clearsLast = !_last.showLabel || (_last.x - _t.x >= minTickPx && _candRight + 10 <= _lastLeft);
                if (_clearsPrev && _clearsLast) {
                    _t.showLabel = true;
                    _prevX = _t.x;
                    _prevRight = _candRight;
                }
            }
        }
    }

    const _components = [];
    for (let i = 0; i < _ticks.length; i++) {
        const _t = _ticks[i];
        _components.push({
            type: 'container',
            style: {
                position: 'absolute',
                left: `${_t.x}px`,
                top: '20px',
                width: '1px',
                height: `${Math.max(0, height - 20)}px`,
                background: 'var(--jam-color-outline-faint)'
            }
        });
        if (_t.showLabel) {
            const _isFirst = i === 0;
            const _isLast = i === _ticks.length - 1;
            const _clampedLeft = _isFirst ? 0 : _isLast ? Math.max(0, width - _t.labelW) : Math.max(0, Math.min(width - _t.labelW, Math.round(_t.x - _t.labelW / 2)));
            _components.push({
                type: 'label',
                cap: _t.text,
                attrs: { 'data-archify-axis-tick': String(_t.ms) },
                style: {
                    position: 'absolute',
                    left: `${_clampedLeft}px`,
                    top: '0px',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--jam-color-fg-muted)',
                    padding: '0',
                    whiteSpace: 'nowrap',
                    ...monoFont
                }
            });
        }
    }
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-axis': 'waterfall' },
        style: { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, pointerEvents: 'none' },
        components: _components
    };
}

/** Waterfall span row (compact height, real pixel indent + tree guide, proportional bar, external right duration label, full token color model). */
export function waterfallSpanRow({ id, semId, label, kind = 'span', startMs = 0, durationMs = 0, totalMs = 500, labelLeft = 40, axisLeft = 290, axisWidth = 940, top = 100, height = 28, indent = 0, parentId, hasChildren = false, service, serviceIndex, status, open = false, unit = 'auto', locale = 'en', rowIndex, rowWidth, critical = false, detail = '', explanation, evidence, change, emphasis, className = 'waterfall-node' }) {
    const _safeTotal = Math.max(1, Number(totalMs) || 1);
    const _safeStart = Math.max(0, Math.min(_safeTotal, Number(startMs) || 0));
    const _isOpen = Boolean(open || status === 'incomplete' || durationMs === null || durationMs === undefined);
    const _safeDur = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
    const _unit = resolveWaterfallUnit(_safeTotal, unit);
    const _tone = resolveWaterfallTone({ kind, service, serviceIndex, status, critical, open: _isOpen });

    const _rawStartX = Math.round((_safeStart / _safeTotal) * axisWidth);
    const _rawEndX = Math.round((Math.min(_safeTotal, _safeStart + _safeDur) / _safeTotal) * axisWidth);
    let _barLeft;
    let _barWidth;
    if (_isOpen && _safeDur === 0) {
        _barLeft = axisLeft + Math.min(axisWidth, _rawStartX);
        _barWidth = 18;
    } else {
        _barLeft = axisLeft + Math.min(Math.max(0, axisWidth - 2), _rawStartX);
        const _maxAvail = Math.max(2, axisLeft + axisWidth - _barLeft);
        _barWidth = Math.max(2, Math.min(_maxAvail, _rawEndX - _rawStartX));
    }

    const _barHeight = Math.min(18, Math.max(14, height - 10));
    const _barTop = top + Math.round((height - _barHeight) / 2);
    const _indentDepth = Math.max(0, Number.isFinite(indent) ? indent : 0);
    const _indentPx = _indentDepth * 18;
    const _dotLeft = labelLeft + _indentPx;
    const _titleLeft = _dotLeft + 14;
    const _titleWidth = Math.max(48, axisLeft - _titleLeft - 12);

    const _barBg = _tone.isOpen ? 'color-mix(in oklab, var(--jam-color-primary-default) 14%, var(--jam-color-surface-higher))' : hasChildren ? `color-mix(in oklab, ${_tone.solid} 18%, var(--jam-color-surface-higher))` : `color-mix(in oklab, ${_tone.accent} 65%, ${_tone.solid})`;
    const _barBorder = _tone.isOpen ? 'calc(var(--jam-border-width-xs) * 1.5) dashed var(--jam-color-fg-primary)' : hasChildren ? `calc(var(--jam-border-width-xs) * 1.5) solid ${_tone.accent}` : `var(--jam-border-width-xs) solid color-mix(in oklab, ${_tone.accent} 75%, ${_tone.solid})`;

    const _durationText = formatWaterfallDuration(_safeDur, _unit, { open: _isOpen, locale });
    const _parts = [];

    if (Number.isInteger(rowIndex) && rowIndex % 2 === 1) {
        const _stripeLeft = Math.max(0, labelLeft - 8);
        const _stripeWidth = rowWidth || axisLeft + axisWidth - _stripeLeft + 12;
        _parts.push({
            type: 'container',
            id: `${id}-row-stripe`,
            attrs: { 'data-waterfall-stripe': id },
            style: {
                position: 'absolute',
                left: `${_stripeLeft}px`,
                top: `${top}px`,
                width: `${_stripeWidth}px`,
                height: `${height}px`,
                borderRadius: 'var(--jam-border-radius-xs)',
                background: 'color-mix(in oklab, var(--jam-color-surface-lower) 58%, transparent)',
                pointerEvents: 'none'
            }
        });
    }

    if (_indentDepth > 0) {
        const _guideLeft = labelLeft + (_indentDepth - 1) * 18 + 3;
        _parts.push({
            type: 'container',
            id: `${id}-tree-guide`,
            attrs: { 'data-waterfall-guide': id },
            style: {
                position: 'absolute',
                left: `${_guideLeft}px`,
                top: `${top - 6}px`,
                width: '12px',
                height: `${Math.round(height / 2) + 6}px`,
                borderLeft: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                borderBottom: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                borderBottomLeftRadius: 'var(--jam-border-radius-xs)',
                boxSizing: 'border-box',
                pointerEvents: 'none'
            }
        });
    }

    _parts.push(
        {
            type: 'container',
            id: `${id}-row-dot`,
            ...(_tone.color ? { color: _tone.color } : {}),
            attrs: { 'data-waterfall-dot': id },
            style: {
                position: 'absolute',
                left: `${_dotLeft}px`,
                top: `${top + Math.round((height - 7) / 2)}px`,
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: _tone.isOpen ? 'transparent' : _tone.solid,
                border: _tone.isOpen ? 'var(--jam-border-width-xs) dashed var(--jam-color-fg-primary)' : `var(--jam-border-width-xs) solid ${_tone.accent}`,
                boxSizing: 'border-box',
                pointerEvents: 'none'
            }
        },
        {
            type: 'label',
            id: `${id}-row-title`,
            cap: label,
            attrs: { title: detail ? `${label} — ${detail}` : label, 'data-waterfall-title': id },
            style: {
                position: 'absolute',
                left: `${_titleLeft}px`,
                top: `${top + Math.max(0, Math.round((height - 18) / 2))}px`,
                width: `${_titleWidth}px`,
                height: '18px',
                lineHeight: '18px',
                fontSize: '12px',
                fontWeight: hasChildren || critical || status === 'error' ? 700 : 550,
                color: 'var(--jam-color-fg-default)',
                padding: '0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                ...baseFont
            }
        },
        {
            type: 'container',
            id,
            class: className,
            ...(_tone.color ? { color: _tone.color } : {}),
            styles: ['border(radius:xs)'],
            attrs: {
                'data-waterfall-bar': id,
                title: detail ? `${label} — ${detail}` : label,
                ...(hasChildren ? { 'data-waterfall-parent': 'true' } : {}),
                ...(_isOpen ? { 'data-waterfall-open': 'true' } : {}),
                ...(status ? { 'data-waterfall-status': status } : {}),
                ...(service ? { 'data-waterfall-service': service } : {})
            },
            archify: {
                id: semId || id,
                label,
                kind: critical ? 'critical' : kind,
                startMs: _safeStart,
                durationMs: _safeDur,
                totalMs: _safeTotal,
                unit: _unit,
                ...(service ? { service } : {}),
                ...(status ? { status } : {}),
                ...(_isOpen ? { open: true } : {}),
                ...(hasChildren ? { hasChildren: true } : {}),
                ...(parentId !== undefined ? { parentId } : {}),
                ...(_indentDepth > 0 ? { depth: _indentDepth } : {}),
                ...(detail ? { detail } : {}),
                ...(explanation ? { explanation } : {}),
                ...(evidence ? { evidence } : {}),
                ...(change ? { change } : {}),
                ...(emphasis ? { emphasis } : {})
            },
            style: {
                position: 'absolute',
                left: `${_barLeft}px`,
                top: `${_barTop}px`,
                width: `${_barWidth}px`,
                height: `${_barHeight}px`,
                border: _barBorder,
                borderRadius: 'var(--jam-border-radius-xs)',
                background: _barBg,
                boxSizing: 'border-box',
                cursor: 'pointer'
            }
        },
        {
            type: 'label',
            id: `${id}-duration`,
            cap: _durationText,
            attrs: { 'data-waterfall-duration': id },
            style: {
                position: 'absolute',
                left: `${_barLeft + _barWidth + 7}px`,
                top: `${top + Math.max(0, Math.round((height - 16) / 2))}px`,
                height: '16px',
                lineHeight: '16px',
                fontSize: '11px',
                fontWeight: critical || status === 'error' ? 700 : 550,
                color: 'var(--jam-color-fg-subtle)',
                padding: '0',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
                ...monoFont
            }
        }
    );

    return _parts;
}

// Semantic roles aligned strictly with Jam-UI's own color contract (wiki/color.md):
// - Traffic-light status roles (`success`, `waiting`, `failure`, `security`) bind Jam-UI's native
//   element `color` (`'success' | 'warn' | 'error'`) and consume `var(--jam-color-fg-primary)` so
//   they stay green/amber/red across every global accent and ColorScheme while harmonizing in OKLCH.
// - Structural diagram roles (`frontend`, `backend`, `database`, `cloud`, `messagebus`, `external`)
//   consume the active theme's global accent and ColorSet foreground tokens directly.
const SEMANTIC_ROLES = Object.freeze({
    frontend: { accent: 'var(--jam-color-fg-primary)', glyph: '◻' },
    backend: { accent: 'var(--jam-ac-text-09, var(--jam-color-fg-secondary))', glyph: '⟨⟩' },
    database: { accent: 'var(--jam-color-fg-quaternary)', glyph: '⛁' },
    cloud: { accent: 'var(--jam-color-fg-tertiary)', glyph: '☁' },
    security: { color: 'error', accent: 'var(--jam-color-fg-primary)', glyph: '◈' },
    messagebus: { accent: 'var(--jam-ac-text-06, color-mix(in oklab, var(--jam-color-fg-secondary) 52%, var(--jam-color-fg-quaternary)))', glyph: '⇄' },
    external: { accent: 'var(--jam-color-fg-subtle)', glyph: '↗' },
    start: { accent: 'var(--jam-color-fg-primary)', glyph: '◉' },
    active: { accent: 'var(--jam-color-fg-primary)', glyph: '▶' },
    waiting: { color: 'warn', accent: 'var(--jam-color-fg-primary)', glyph: '◷' },
    decision: { accent: 'var(--jam-color-fg-quaternary)', glyph: '◇' },
    success: { color: 'success', accent: 'var(--jam-color-fg-primary)', glyph: '✓' },
    failure: { color: 'error', accent: 'var(--jam-color-fg-primary)', glyph: '×' },
    neutral: { accent: 'var(--jam-color-fg-subtle)', glyph: '○' }
});

export function semanticRoleStyle(kind = 'backend') {
    const _role = SEMANTIC_ROLES[kind] || SEMANTIC_ROLES.backend;
    return {
        ...(_role.color ? { color: _role.color } : {}),
        accent: _role.accent,
        glyph: _role.glyph,
        border: `calc(var(--jam-border-width-xs) * 1.5) solid color-mix(in srgb, ${_role.accent} 62%, var(--jam-color-outline-subtle))`,
        background: `color-mix(in srgb, ${_role.accent} 10%, var(--jam-color-surface-higher))`
    };
}

/** High-contrast, theme-reactive Lychee connection style options using Jam-UI semantic colors. */
export function connectionVariantOption(variant = 'default', { sequence = false } = {}) {
    const _seqStart = sequence && variant !== 'return' ? { startSymbol: 'dot', startSymbolSize: 5 } : {};
    if (variant === 'inheritance') {
        return { color: 'var(--jam-color-fg-default)', width: 2, hitWidth: 14, startSymbol: 'none', endSymbol: 'hollowArrow', endSymbolSize: 10 };
    }
    if (variant === 'realization') {
        return { color: 'var(--jam-color-fg-default)', width: 2, hitWidth: 14, type: 'dashed', startSymbol: 'none', endSymbol: 'hollowArrow', endSymbolSize: 10 };
    }
    if (variant === 'emphasis') {
        return { color: 'primary', width: 2.5, hitWidth: 14, ..._seqStart, endSymbol: 'arrow', endSymbolSize: 9 };
    }
    if (variant === 'success') {
        return { color: 'success', width: 2.5, hitWidth: 14, ..._seqStart, endSymbol: 'arrow', endSymbolSize: 9 };
    }
    if (variant === 'warning' || variant === 'warn') {
        return { color: 'warn', width: 2, hitWidth: 14, type: 'dashed', ..._seqStart, endSymbol: 'arrow', endSymbolSize: 8 };
    }
    if (variant === 'security' || variant === 'error' || variant === 'failure') {
        return { color: 'error', width: 2, hitWidth: 14, type: 'dashed', ..._seqStart, endSymbol: 'arrow', endSymbolSize: 8 };
    }
    if (variant === 'dashed') {
        return { color: 'quaternary', width: 2, hitWidth: 14, type: 'dashed', ..._seqStart, endSymbol: 'arrow', endSymbolSize: 8 };
    }
    if (variant === 'return') {
        return { color: 'var(--jam-color-fg-subtle)', width: 1.75, hitWidth: 14, type: 'dashed', startSymbol: 'none', endSymbol: 'arrow', endSymbolSize: 8 };
    }
    return { color: 'var(--jam-color-fg-subtle)', width: 2, hitWidth: 14, ..._seqStart, endSymbol: 'arrow', endSymbolSize: 8 };
}

/** Theme-adaptive legend swatch style shared by live [data-viewer-legend] and static exportLegend(). */
export function legendSwatchSpec(entry, diagramType = 'architecture') {
    const _key = entry?.key || 'default';
    const _cat = entry?.category || 'node';
    if (_cat === 'change') {
        if (_key === 'added') {
            return { color: 'success', background: 'var(--jam-color-primary-default)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)', shape: 'dot' };
        }
        if (_key === 'modified') {
            return { color: 'warn', background: 'var(--jam-color-primary-default)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)', shape: 'dot' };
        }
        if (_key === 'removed') {
            return { color: 'error', background: 'color-mix(in oklab, var(--jam-color-primary-default) 24%, var(--jam-color-surface-higher))', border: 'var(--jam-border-width-xs) dashed var(--jam-color-fg-primary)', shape: 'dot' };
        }
        return { background: 'var(--jam-color-outline-subtle)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-muted)', shape: 'dot' };
    }
    if (_cat === 'relationship') {
        if (_key === 'emphasis') {
            return { background: 'var(--jam-color-primary-default)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)', shape: 'line' };
        }
        if (_key === 'security') {
            return { color: 'error', background: 'var(--jam-color-primary-default)', border: 'var(--jam-border-width-xs) dashed var(--jam-color-fg-primary)', shape: 'line' };
        }
        if (_key === 'dashed') {
            return { background: 'var(--jam-color-quaternary-default)', border: 'var(--jam-border-width-xs) dashed var(--jam-color-fg-quaternary)', shape: 'line' };
        }
        if (_key === 'return') {
            return { background: 'var(--jam-color-fg-muted)', border: 'var(--jam-border-width-xs) dashed var(--jam-color-fg-subtle)', shape: 'line' };
        }
        return { background: 'var(--jam-color-fg-subtle)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-subtle)', shape: 'line' };
    }
    if (diagramType === 'waterfall') {
        const _tone = resolveWaterfallTone({ kind: _key });
        return {
            ...(_tone.color ? { color: _tone.color } : {}),
            background: _tone.solid,
            border: `var(--jam-border-width-xs) solid ${_tone.accent}`,
            shape: 'bar'
        };
    }
    if (SEMANTIC_ROLES[_key]) {
        const _role = SEMANTIC_ROLES[_key];
        return {
            ...(_role.color ? { color: _role.color } : {}),
            background: _role.accent,
            border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_role.accent} 65%, var(--jam-color-outline-subtle))`,
            shape: 'dot'
        };
    }
    if (_key === 'incident' || _key === 'alert') {
        return { color: 'error', background: 'var(--jam-color-primary-default)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)', shape: 'dot' };
    }
    if (_key === 'recovery' || _key === 'release') {
        return { color: 'success', background: 'var(--jam-color-primary-default)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)', shape: 'dot' };
    }
    if (_key === 'action' || _key === 'change') {
        return { color: 'warn', background: 'var(--jam-color-primary-default)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)', shape: 'dot' };
    }
    const _explicitKindTone = {
        class: 0,
        abstract: 1,
        interface: 2,
        enum: 3,
        record: 4,
        struct: 5,
        module: 4,
        table: 0,
        entity: 0,
        junction: 2,
        view: 3,
        root: 0,
        branch: 1,
        leaf: 2,
        group: 3,
        capability: 5,
        milestone: 0,
        decision: 3,
        note: 5
    };
    const _idx = Object.prototype.hasOwnProperty.call(_explicitKindTone, _key) ? _explicitKindTone[_key] : hashToneIndex(_key);
    const _fallbackTone = SERVICE_TONE_PALETTE[_idx];
    return {
        background: `color-mix(in oklab, ${_fallbackTone.accent} 65%, ${_fallbackTone.solid})`,
        border: `var(--jam-border-width-xs) solid ${_fallbackTone.accent}`,
        shape: 'dot'
    };
}

/** Halo-backed floating edge label that cleanly clears lines and dashed boundaries. */
export function edgeLabel({ id, text, variant = 'default', maxWidth = 176 }) {
    const _semanticColor = variant === 'security' || variant === 'error' || variant === 'failure' ? 'error' : variant === 'warning' || variant === 'warn' ? 'warn' : variant === 'success' ? 'success' : undefined;
    const _variantColor = _semanticColor || variant === 'emphasis' ? 'var(--jam-color-fg-primary)' : variant === 'dashed' ? 'var(--jam-color-fg-quaternary)' : 'var(--jam-color-fg-default)';
    return {
        type: 'container',
        id,
        ...(_semanticColor ? { color: _semanticColor } : {}),
        styles: ['color.default', 'border(radius:s)'],
        style: {
            position: 'absolute',
            padding: '3px 8px',
            background: 'var(--jam-color-surface-higher)',
            border: `var(--jam-border-width-xs) solid color-mix(in srgb, ${_variantColor} 32%, var(--jam-color-outline-subtle))`,
            borderRadius: 'var(--jam-border-radius-s)',
            boxShadow: '0 0 0 var(--jam-border-width-xs) var(--jam-color-surface-higher)',
            zIndex: 6,
            maxWidth: `${maxWidth}px`,
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'label',
                cap: text,
                style: {
                    fontSize: '10.5px',
                    fontWeight: variant === 'emphasis' ? 650 : 550,
                    lineHeight: 1.3,
                    textAlign: 'center',
                    whiteSpace: 'normal',
                    color: variant === 'default' || variant === 'return' ? 'var(--jam-color-fg-default)' : _variantColor,
                    padding: '0',
                    ...monoFont
                }
            }
        ]
    };
}

/** Semantic Architecture trust/ownership boundary with an obstacle-marked header pill. */
export function archBoundary({ id, label, subtitle = '', kind = 'trust-boundary', tone = 'default', left, top, width, height }) {
    const _semanticColor = tone === 'security' ? 'error' : tone === 'external' || tone === 'edge' ? 'warn' : undefined;
    const _accent = _semanticColor ? 'var(--jam-color-fg-primary)' : 'var(--jam-color-outline-subtle)';
    const _dashed = tone === 'security' || kind === 'vpc' || kind === 'subnet' || kind === 'security-group';
    return {
        type: 'container',
        id,
        ...(_semanticColor ? { color: _semanticColor } : {}),
        attrs: { 'data-archify-boundary': kind },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            border: `calc(var(--jam-border-width-xs) * 1.5) ${_dashed ? 'dashed' : 'solid'} color-mix(in srgb, ${_accent} 52%, var(--jam-color-outline-subtle))`,
            borderRadius: 'var(--jam-border-radius-l)',
            background: `color-mix(in srgb, ${_accent} 4%, transparent)`,
            boxSizing: 'border-box',
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'container',
                id: `${id}-hdr`,
                attrs: { 'jam-lychee-obstacle': '' },
                style: {
                    position: 'absolute',
                    left: '14px',
                    top: '10px',
                    padding: '2px 8px',
                    borderRadius: 'var(--jam-border-radius-s)',
                    background: `color-mix(in srgb, ${_accent} 12%, var(--jam-color-surface-higher))`,
                    border: `var(--jam-border-width-xs) solid color-mix(in srgb, ${_accent} 32%, var(--jam-color-outline-subtle))`
                },
                components: [
                    {
                        type: 'label',
                        cap: subtitle ? `${label} · ${subtitle}` : label,
                        style: {
                            fontSize: '10px',
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            color: tone === 'default' ? 'var(--jam-color-fg-subtle)' : _accent,
                            padding: '0',
                            whiteSpace: 'nowrap',
                            ...monoFont
                        }
                    }
                ]
            }
        ]
    };
}

/** Semantic Architecture component card with tinted fill, role glyph, optional brand mark, and structured detail. */
export function archNode({ id, semId, label, kind = 'backend', tag = '', detail = '', brand, context, explanation, evidence, change, emphasis, drilldown, drilldowns, left, top, width = 236, height = 104, className = 'arch-node' }) {
    const _role = semanticRoleStyle(kind);
    return {
        type: 'container',
        id,
        class: className,
        ...(_role.color ? { color: _role.color } : {}),
        styles: ['color.default', 'border(radius:m)'],
        archify: {
            id: semId || id,
            label,
            kind,
            ...(tag ? { tag } : {}),
            ...(detail ? { detail } : {}),
            ...(brand ? { brand } : {}),
            ...(context ? { context } : {}),
            ...(explanation ? { explanation } : {}),
            ...(evidence ? { evidence } : {}),
            ...(change ? { change } : {}),
            ...(emphasis ? { emphasis } : {}),
            ...(drilldown ? { drilldown } : {}),
            ...(drilldowns ? { drilldowns } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            padding: brand ? '11px 36px 11px 14px' : '11px 14px',
            border: _role.border,
            borderRadius: 'var(--jam-border-radius-m)',
            background: _role.background,
            boxShadow: 'var(--jam-shadow-xs)',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '3px',
            cursor: 'pointer'
        },
        components: [
            ...(tag
                ? [
                      {
                          type: 'label',
                          cap: `${_role.glyph}  ${tag}`,
                          attrs: { 'data-archify-kicker': '' },
                          style: {
                              fontSize: '10px',
                              fontWeight: 700,
                              letterSpacing: '0.04em',
                              color: _role.accent,
                              padding: '0',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              ...monoFont
                          }
                      }
                  ]
                : []),
            {
                type: 'label',
                cap: label,
                style: { fontSize: '13px', fontWeight: 700, lineHeight: 1.25, padding: '0', ...baseFont }
            },
            ...(detail
                ? [
                      {
                          type: 'label',
                          cap: detail,
                          attrs: { 'data-archify-detail': '' },
                          style: { fontSize: '11px', lineHeight: 1.35, color: 'var(--jam-color-fg-subtle)', padding: '0', ...baseFont }
                      }
                  ]
                : [])
        ]
    };
}

/** Sequence participant header card + centered vertical dashed lifeline. */
export function seqParticipant({ id, semId, label, kind = 'backend', tag = '', brand, left, top = 74, width = 186, height = 64, lifelineHeight = 640 }) {
    const _role = semanticRoleStyle(kind);
    const _centerX = Math.round(left + width / 2);
    return [
        {
            type: 'container',
            id: `${id}-lifeline`,
            style: {
                position: 'absolute',
                left: `${_centerX - 1}px`,
                top: `${top + height}px`,
                width: '2px',
                height: `${lifelineHeight}px`,
                borderLeft: 'calc(var(--jam-border-width-xs) * 1.5) dashed var(--jam-color-outline-subtle)',
                pointerEvents: 'none'
            }
        },
        {
            type: 'container',
            id,
            class: 'seq-participant',
            ...(_role.color ? { color: _role.color } : {}),
            styles: ['color.default', 'border(radius:m)'],
            archify: { id: semId || id, label, kind, ...(tag ? { tag } : {}), ...(brand ? { brand } : {}) },
            style: {
                position: 'absolute',
                left: `${left}px`,
                top: `${top}px`,
                width: `${width}px`,
                height: `${height}px`,
                padding: brand ? '8px 34px 8px 12px' : '8px 12px',
                border: _role.border,
                borderRadius: 'var(--jam-border-radius-m)',
                background: _role.background,
                boxShadow: 'var(--jam-shadow-xs)',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                gap: '2px',
                cursor: 'pointer'
            },
            components: [
                {
                    type: 'label',
                    cap: label,
                    style: { fontSize: '12.5px', fontWeight: 700, lineHeight: 1.2, padding: '0', whiteSpace: 'nowrap', ...baseFont }
                },
                ...(tag
                    ? [
                          {
                              type: 'label',
                              cap: tag,
                              attrs: { 'data-archify-kicker': '' },
                              style: { fontSize: '10px', fontWeight: 600, color: _role.accent, padding: '0', whiteSpace: 'nowrap', ...monoFont }
                          }
                      ]
                    : [])
            ]
        }
    ];
}

/** Invisible 2×2 semantic sequence message port so arrows attach crisply without dot overlap. */
export function seqPort({ id, participant, left, top }) {
    return {
        type: 'container',
        id,
        archify: { participant },
        style: {
            position: 'absolute',
            left: `${left - 1}px`,
            top: `${top - 1}px`,
            width: '2px',
            height: '2px',
            background: 'transparent',
            pointerEvents: 'none'
        }
    };
}

/** Sequence activation bar along a participant lifeline. */
export function seqActivation({ id, participant, left, top, height, kind = 'backend' }) {
    const _role = semanticRoleStyle(kind);
    return {
        type: 'container',
        id,
        ...(_role.color ? { color: _role.color } : {}),
        attrs: { 'data-archify-activation-for': participant },
        style: {
            position: 'absolute',
            left: `${left - 5}px`,
            top: `${top}px`,
            width: '10px',
            height: `${height}px`,
            borderRadius: 'var(--jam-border-radius-xs)',
            background: `color-mix(in srgb, ${_role.accent} 24%, var(--jam-color-surface-higher))`,
            border: `calc(var(--jam-border-width-xs) * 1.5) solid ${_role.accent}`,
            boxSizing: 'border-box',
            zIndex: 1,
            pointerEvents: 'none'
        }
    };
}

/** Sequence segment / alt frame with obstacle-safe corner caption. */
export function seqSegment({ id, label, left, top, width, height }) {
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-segment': label },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            border: 'calc(var(--jam-border-width-xs) * 1.5) dashed var(--jam-color-outline-subtle)',
            borderRadius: 'var(--jam-border-radius-m)',
            background: 'color-mix(in srgb, var(--jam-color-surface-lower) 18%, transparent)',
            boxSizing: 'border-box',
            zIndex: 2,
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'container',
                id: `${id}-cap`,
                style: {
                    position: 'absolute',
                    left: '10px',
                    top: '-10px',
                    padding: '1px 8px',
                    borderRadius: 'var(--jam-border-radius-xs)',
                    background: 'var(--jam-color-surface-higher)',
                    border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                    zIndex: 4
                },
                components: [
                    {
                        type: 'label',
                        cap: label,
                        style: { fontSize: '10px', fontWeight: 650, color: 'var(--jam-color-fg-subtle)', padding: '0', whiteSpace: 'nowrap', ...monoFont }
                    }
                ]
            }
        ]
    };
}

/** Semantic Lifecycle state card with start-dot entry cue and double-bordered terminal states. */
export function lifecycleState({ id, semId, label, kind = 'active', tag = '', detail = '', left, top, width = 224, height = 98, terminal = false, className = 'lifecycle-node' }) {
    const _role = semanticRoleStyle(kind);
    const _isTerminal = terminal || kind === 'success';
    return {
        type: 'container',
        id,
        class: className,
        ...(_role.color ? { color: _role.color } : {}),
        styles: ['color.default', 'border(radius:m)'],
        archify: { id: semId || id, label, kind, ...(tag ? { tag } : {}), ...(detail ? { detail } : {}) },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            padding: '11px 14px',
            border: `calc(var(--jam-border-width-xs) * 1.5) solid ${_role.accent}`,
            borderRadius: 'var(--jam-border-radius-l)',
            background: _role.background,
            boxShadow: _isTerminal ? `inset 0 0 0 var(--jam-border-width-m) var(--jam-color-surface-higher), inset 0 0 0 calc(var(--jam-border-width-m) + var(--jam-border-width-xs) * 1.5) color-mix(in srgb, ${_role.accent} 65%, transparent), var(--jam-shadow-xs)` : 'var(--jam-shadow-xs)',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '3px',
            cursor: 'pointer'
        },
        components: [
            {
                type: 'label',
                cap: `${_role.glyph}  ${tag || kind.toUpperCase()}`,
                attrs: { 'data-archify-kicker': '' },
                style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: _role.accent, padding: '0', ...monoFont }
            },
            {
                type: 'label',
                cap: label,
                style: { fontSize: '13.5px', fontWeight: 700, lineHeight: 1.25, padding: '0', ...baseFont }
            },
            ...(detail
                ? [
                      {
                          type: 'label',
                          cap: detail,
                          attrs: { 'data-archify-detail': '' },
                          style: { fontSize: '11px', lineHeight: 1.35, color: 'var(--jam-color-fg-subtle)', padding: '0', ...baseFont }
                      }
                  ]
                : [])
        ]
    };
}
