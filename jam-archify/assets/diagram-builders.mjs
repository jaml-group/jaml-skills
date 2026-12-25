// Pure static JAML component factory helpers for all 10 native diagram types.
// These helpers emit plain, inspectable JAML definitions — never a hidden renderer,
// runtime JSON IR, or second layout engine.

const baseFont = { fontFamily: 'var(--jam-typography-font-family-ui)' };
const monoFont = { fontFamily: 'var(--jam-typography-font-family-mono)' };

/** Deepen semantic accent text toward --jam-color-fg-default so 10–12px labels clear WCAG AA (>=4.5:1) in Light mode and stay crisp in Dark mode. */
function readableAccentText(accent) {
    return `color-mix(in oklab, ${accent} 62%, var(--jam-color-fg-default))`;
}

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

/** Resolve non-status domain/subtree tone from 6-hue Jam-UI token ramp (OKLab fallback for 4-color themes). */
export function resolveDomainTone(key, toneIndex) {
    if (Number.isInteger(toneIndex) && toneIndex >= 0) {
        return SERVICE_TONE_PALETTE[toneIndex % SERVICE_TONE_PALETTE.length];
    }
    if (typeof key === 'string' && key.trim()) {
        return SERVICE_TONE_PALETTE[hashToneIndex(key.trim())];
    }
    return null;
}

const CLASS_KIND_META = Object.freeze({
    class: { toneIndex: 0, badge: 'C' },
    abstract: { toneIndex: 0, badge: 'A' },
    interface: { toneIndex: 1, badge: 'I' },
    enum: { toneIndex: 2, badge: 'E' },
    record: { toneIndex: 3, badge: 'R' },
    struct: { toneIndex: 4, badge: 'S' },
    module: { toneIndex: 5, badge: 'M' },
    external: { toneIndex: -1, badge: 'X' }
});

/** Resolve theme-adaptive Jam-UI token paint for timeline events (upstream + legacy kinds). */
export function resolveTimelineTone(kind = 'default') {
    if (kind === 'alert' || kind === 'incident') {
        return { color: 'error', solid: 'var(--jam-color-primary-default)', accent: 'var(--jam-color-fg-primary)' };
    }
    if (kind === 'recovery' || kind === 'release') {
        return { color: 'success', solid: 'var(--jam-color-primary-default)', accent: 'var(--jam-color-fg-primary)' };
    }
    if (kind === 'action') {
        return { color: 'warn', solid: 'var(--jam-color-primary-default)', accent: 'var(--jam-color-fg-primary)' };
    }
    if (kind === 'change' || kind === 'milestone') {
        return { solid: SERVICE_TONE_PALETTE[0].solid, accent: SERVICE_TONE_PALETTE[0].accent };
    }
    if (kind === 'decision') {
        return { solid: SERVICE_TONE_PALETTE[3].solid, accent: SERVICE_TONE_PALETTE[3].accent };
    }
    return { solid: 'var(--jam-color-fg-muted)', accent: 'var(--jam-color-fg-subtle)' };
}

/** Reusable rectangular domain band for ERD / Architecture / Class diagrams (never rounded pills). */
export function domainBand({ id, label, left, top, width, height, subtitle = '', toneIndex }) {
    const _tone = toneIndex === 'auto' ? resolveDomainTone(id) : Number.isInteger(toneIndex) ? resolveDomainTone(id, toneIndex) : null;
    const _borderColor = _tone ? `color-mix(in oklab, ${_tone.accent} 48%, var(--jam-color-outline-muted))` : 'var(--jam-color-outline-muted)';
    const _bandBg = _tone ? `color-mix(in oklab, ${_tone.solid} 5%, var(--jam-color-surface-default))` : 'color-mix(in oklab, var(--jam-color-surface-default) 52%, transparent)';
    const _headerNode = _tone
        ? {
              type: 'container',
              id: `${id}-hdr`,
              attrs: { 'data-archify-domain-pill': id },
              style: {
                  position: 'absolute',
                  left: '0.75rem',
                  top: '0.5rem',
                  padding: '0.125rem 0.5rem',
                  borderRadius: 'var(--jam-border-radius-xs)',
                  border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_tone.accent} 38%, var(--jam-color-outline-subtle))`,
                  background: `color-mix(in oklab, ${_tone.solid} 13%, var(--jam-color-surface-higher))`
              },
              components: [
                  {
                      type: 'label',
                      cap: subtitle ? `${label} · ${subtitle}` : label,
                      style: {
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                          letterSpacing: '0.07em',
                          textTransform: 'uppercase',
                          color: readableAccentText(_tone.accent),
                          padding: '0',
                          whiteSpace: 'nowrap',
                          ...baseFont
                      }
                  }
              ]
          }
        : {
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
          };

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
            border: `calc(var(--jam-border-width-xs) * 1.5) dashed ${_borderColor}`,
            borderRadius: '0',
            background: _bandBg,
            boxSizing: 'border-box',
            pointerEvents: 'none'
        },
        components: [_headerNode]
    };
}

/** Physical database table card for ERD diagrams with domain hue cap/tint, zebra rows, PK/FK/UK badges (including composite key arrays), and typed columns. */
export function erdTableCard({ id, semId, label, kind = 'table', domain, toneIndex, row, col, left, top, width, columns = [], explanation, evidence, change, emphasis, className = 'erd-node' }) {
    const _rowHeight = 26;
    const _headerHeight = 40;
    const _height = _headerHeight + Math.max(1, columns.length) * _rowHeight + 12;
    const _tone = resolveDomainTone(domain, toneIndex);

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
        const _zebraBg = idx % 2 === 1 ? (_tone ? `color-mix(in oklab, ${_tone.solid} 6%, transparent)` : 'color-mix(in oklab, var(--jam-color-surface-lower) 48%, transparent)') : undefined;
        const _badges = colItem._keys.map((badge) => {
            const _badgeColor = badge === 'PK' ? 'var(--jam-color-fg-tertiary)' : badge === 'FK' ? 'var(--jam-color-fg-primary)' : badge === 'UK' ? 'var(--jam-color-fg-secondary)' : 'var(--jam-color-fg-muted)';
            return {
                type: 'label',
                cap: badge,
                style: {
                    fontSize: '9.5px',
                    fontWeight: 800,
                    color: readableAccentText(_badgeColor),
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
                ...(_zebraBg ? { background: _zebraBg } : {}),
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
                        color: 'var(--jam-color-fg-subtle)',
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
            ...(_tone ? { borderTop: `calc(var(--jam-border-width-xs) * 2.5) solid ${_tone.accent}` } : {}),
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
                    background: _tone ? `color-mix(in oklab, ${_tone.solid} 11%, var(--jam-color-surface-lower))` : 'var(--jam-color-surface-lower)',
                    boxSizing: 'border-box',
                    flex: 'none'
                },
                components: [
                    { type: 'label', cap: label, style: { fontSize: '14px', fontWeight: 700, padding: '0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: '0', flex: '1 1 auto', ...baseFont } },
                    { type: 'label', cap: kind.toUpperCase(), attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em', color: _tone ? readableAccentText(_tone.accent) : 'var(--jam-color-fg-muted)', padding: '0', flex: 'none', ...baseFont } }
                ]
            },
            ..._rows
        ]
    };
}

/** UML-style class/interface/abstract/enum/record card with kind-keyed hue cap, letter badge, zebra rows, and wrapped typed signatures. */
export function classTypeCard({ id, semId, label, kind = 'class', stereotype, left, top, width, attributes = [], methods = [], explanation, evidence, change, emphasis, className = 'class-node' }) {
    const _stereo = stereotype || (kind !== 'class' ? `«${kind}»` : '');
    const _headerHeight = _stereo ? 52 : 38;
    const _lineHeight = 20;
    const _rowPitch = 22;
    const _meta = CLASS_KIND_META[kind] || CLASS_KIND_META.class;
    const _tone = _meta.toneIndex >= 0 ? SERVICE_TONE_PALETTE[_meta.toneIndex] : null;
    const _accent = _tone ? _tone.accent : 'var(--jam-color-fg-subtle)';
    const _solid = _tone ? _tone.solid : 'var(--jam-color-fg-muted)';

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
        let _maxW = Math.max(estimateTextWidth(label, { fontPx: 14 }) + 56, estimateTextWidth(_stereo, { fontPx: 10 }) + 56);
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

    const _kindBadge = {
        type: 'container',
        attrs: { 'data-class-kind-badge': kind, 'aria-hidden': 'true' },
        style: {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '1.25rem',
            height: '1.25rem',
            borderRadius: 'var(--jam-border-radius-xs)',
            background: `color-mix(in oklab, ${_solid} 16%, var(--jam-color-surface-higher))`,
            border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_accent} 45%, var(--jam-color-outline-subtle))`,
            flex: 'none'
        },
        components: [
            {
                type: 'label',
                cap: _meta.badge,
                style: { fontSize: '10px', fontWeight: 800, color: readableAccentText(_accent), padding: '0', lineHeight: 1, ...monoFont }
            }
        ]
    };

    const _components = [
        {
            type: 'container',
            style: {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                height: `${_headerHeight}px`,
                padding: '6px 12px',
                background: `color-mix(in oklab, ${_solid} 10%, var(--jam-color-surface-lower))`,
                boxSizing: 'border-box',
                flex: 'none'
            },
            components: [
                {
                    type: 'container',
                    style: { display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2px', minWidth: '0', flex: '1 1 auto' },
                    components: [...(_stereo ? [{ type: 'label', cap: _stereo, attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', color: readableAccentText(_accent), padding: '0', ...baseFont } }] : []), { type: 'label', cap: label, style: { fontSize: '14px', fontWeight: 700, fontStyle: kind === 'abstract' ? 'italic' : 'normal', padding: '0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...baseFont } }]
                },
                _kindBadge
            ]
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
            components: _attrItems.map((item, idx) => ({
                type: 'label',
                cap: item.text,
                style: {
                    fontSize: '11.5px',
                    lineHeight: `${_lineHeight}px`,
                    padding: '0 2px',
                    borderRadius: 'var(--jam-border-radius-xxs)',
                    ...(idx % 2 === 1 ? { background: `color-mix(in oklab, ${_solid} 5%, transparent)` } : {}),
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
            components: _methodItems.map((item, idx) => ({
                type: 'label',
                cap: item.text,
                style: {
                    fontSize: '11.5px',
                    lineHeight: `${_lineHeight}px`,
                    padding: '0 2px',
                    borderRadius: 'var(--jam-border-radius-xxs)',
                    ...(idx % 2 === 1 ? { background: `color-mix(in oklab, ${_solid} 5%, transparent)` } : {}),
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
            borderTop: `calc(var(--jam-border-width-xs) * 2.5) solid ${_accent}`,
            ...(kind === 'abstract' ? { borderStyle: 'dashed' } : {}),
            boxSizing: 'border-box',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
        },
        components: _components
    };
}

/** Hierarchical tree node card with subtree hue inheritance, stacked-leaf accent spine, root emphasis, and collapsed metadata. */
export function treeNodeCard({ id, semId, label, kind = 'branch', parentId, depth = 0, left, top, width = 210, height = 76, detail = '', sublabel = '', collapsed = false, subtreeToneIndex, stackedLeaf = false, explanation, evidence, change, emphasis, className = 'tree-node' }) {
    const _subtitle = detail || sublabel || '';
    const _tone = Number.isInteger(subtreeToneIndex) && subtreeToneIndex >= 0 ? SERVICE_TONE_PALETTE[subtreeToneIndex % SERVICE_TONE_PALETTE.length] : null;
    const _isRoot = kind === 'root' || depth === 0;
    const _border = _isRoot ? 'calc(var(--jam-border-width-xs) * 2) solid var(--jam-color-fg-primary)' : _tone ? `calc(var(--jam-border-width-xs) * 1.5) solid color-mix(in oklab, ${_tone.accent} 52%, var(--jam-color-outline-subtle))` : undefined;
    const _bg = _isRoot ? 'color-mix(in oklab, var(--jam-color-primary-default) 14%, var(--jam-color-surface-higher))' : _tone && !stackedLeaf && kind !== 'leaf' ? `color-mix(in oklab, ${_tone.solid} 10%, var(--jam-color-surface-higher))` : undefined;

    return {
        type: 'container',
        id,
        class: className,
        styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.s'],
        attrs: {
            ...(stackedLeaf ? { 'data-tree-stacked-leaf': 'true' } : {}),
            ...(Number.isInteger(subtreeToneIndex) ? { 'data-tree-tone': String(subtreeToneIndex % SERVICE_TONE_PALETTE.length) } : {})
        },
        archify: {
            id: semId || id,
            label,
            kind,
            ...(parentId !== undefined ? { parentId } : {}),
            depth,
            ...(_subtitle ? { sublabel: _subtitle } : {}),
            ...(collapsed ? { collapsed: true } : {}),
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
            padding: stackedLeaf ? '7px 12px' : '10px 14px',
            ...(_border ? { border: _border } : {}),
            ...(_bg ? { background: _bg } : {}),
            ...(stackedLeaf && _tone ? { borderLeft: `calc(var(--jam-border-width-xs) * 3) solid ${_tone.accent}` } : {}),
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: stackedLeaf ? '2px' : '4px'
        },
        components: [
            ...(!stackedLeaf
                ? [
                      {
                          type: 'label',
                          cap: kind.toUpperCase(),
                          attrs: { 'data-archify-kicker': '' },
                          style: {
                              fontSize: '10px',
                              fontWeight: 700,
                              letterSpacing: '0.07em',
                              color: _isRoot ? readableAccentText('var(--jam-color-fg-primary)') : _tone ? readableAccentText(_tone.accent) : 'var(--jam-color-fg-muted)',
                              padding: '0',
                              ...baseFont
                          }
                      }
                  ]
                : []),
            { type: 'label', cap: label, style: { fontSize: stackedLeaf ? '12.5px' : '14px', fontWeight: stackedLeaf ? 650 : 700, padding: '0', lineHeight: 1.25, ...baseFont } },
            ...(_subtitle ? [{ type: 'label', cap: _subtitle, attrs: { 'data-archify-detail': '' }, style: { fontSize: '11px', color: 'var(--jam-color-fg-subtle)', padding: '0', lineHeight: 1.3, ...baseFont } }] : [])
        ]
    };
}

/** Compute balanced Tree layout with subtree hue inheritance, dynamic wrapped card sizes, and compact vertical stacked leaf lists (>=3 leaves). */
export function computeTreeLayout({ nodes = [], direction = 'down', leafStackThreshold = 3, topOffset = 84, leftPad = 40, rightPad = 40, bottomPad = 66, colGap = 28, levelGap = 54, leafStackGap = 10, leafIndent = 20 } = {}) {
    const _isHorizontal = direction === 'right' || direction === 'LR';
    const _flat = [];
    const _pushNode = (raw, inferredParent) => {
        const _id = raw.semId || raw.id;
        const _parent = raw.parentId !== undefined ? raw.parentId : raw.parent !== undefined ? raw.parent : inferredParent;
        _flat.push({
            id: raw.id && raw.id !== _id ? raw.id : `tree-${_id}`,
            semId: _id,
            label: raw.label || _id,
            kind: raw.kind,
            parentId: _parent,
            detail: raw.detail || raw.sublabel || '',
            collapsed: Boolean(raw.collapsed),
            explanation: raw.explanation,
            evidence: raw.evidence,
            change: raw.change,
            emphasis: raw.emphasis
        });
        for (const child of raw.children || []) {
            _pushNode(child, _id);
        }
    };
    for (const raw of nodes) {
        _pushNode(raw, undefined);
    }
    const _byId = new Map(_flat.map((n) => [n.semId, n]));
    const _children = new Map(_flat.map((n) => [n.semId, []]));
    const _roots = [];
    for (const n of _flat) {
        if (n.parentId && _byId.has(n.parentId) && n.parentId !== n.semId) {
            _children.get(n.parentId).push(n);
        } else {
            _roots.push(n);
        }
    }

    const _meta = new Map();
    const _walkMeta = (node, depth, toneIndex) => {
        const _kids = _children.get(node.semId) || [];
        const _kind = node.kind || (depth === 0 ? 'root' : _kids.length ? 'branch' : 'leaf');
        const _allLeaves = !_isHorizontal && _kids.length >= leafStackThreshold && _kids.every((k) => (_children.get(k.semId) || []).length === 0);
        const _subtitle = node.detail;
        const _w = Math.min(248, Math.max(168, Math.ceil(Math.max(estimateTextWidth(node.label, { fontPx: 14 }) * 1.12, estimateTextWidth(_subtitle, { fontPx: 11 })) + 40)));
        const _lblLines = Math.max(1, measureTextBox(node.label, { fontPx: 14, maxWidth: _w - 28, lineHeight: 1.25 }).lineCount);
        const _subLines = _subtitle ? Math.max(1, measureTextBox(_subtitle, { fontPx: 11, maxWidth: _w - 28, lineHeight: 1.3 }).lineCount) : 0;
        const _h = Math.max(66, 36 + _lblLines * 18 + (_subLines ? _subLines * 15 + 4 : 0));
        _meta.set(node.semId, {
            node,
            depth,
            kind: _kind,
            toneIndex,
            stackChildren: _allLeaves,
            stackedLeaf: false,
            width: _w,
            height: _h
        });
        _kids.forEach((kid, idx) => {
            const _childTone = depth === 0 ? idx % SERVICE_TONE_PALETTE.length : toneIndex;
            _walkMeta(kid, depth + 1, _childTone);
            if (_allLeaves) {
                const _km = _meta.get(kid.semId);
                _km.stackedLeaf = true;
                const _kw = Math.min(220, Math.max(150, Math.ceil(Math.max(estimateTextWidth(kid.label, { fontPx: 12.5 }), estimateTextWidth(kid.detail, { fontPx: 11 })) + 32)));
                const _kl = Math.max(1, measureTextBox(kid.label, { fontPx: 12.5, maxWidth: _kw - 24, lineHeight: 1.25 }).lineCount);
                const _ks = kid.detail ? Math.max(1, measureTextBox(kid.detail, { fontPx: 11, maxWidth: _kw - 24, lineHeight: 1.25 }).lineCount) : 0;
                _km.width = _kw;
                _km.height = Math.max(38, 16 + _kl * 16 + (_ks ? _ks * 14 + 2 : 0));
            }
        });
        if (!_isHorizontal && !_allLeaves && _kids.length >= 2) {
            const _maxKidH = Math.max(..._kids.map((k) => _meta.get(k.semId).height));
            for (const kid of _kids) {
                _meta.get(kid.semId).height = _maxKidH;
            }
        }
    };
    _roots.forEach((root, rIdx) => _walkMeta(root, 0, rIdx % SERVICE_TONE_PALETTE.length));

    const _placed = new Map();
    if (!_isHorizontal) {
        const _measureW = (id) => {
            const _m = _meta.get(id);
            const _kids = _children.get(id) || [];
            if (!_kids.length) {
                _m.subW = _m.width;
                return _m.subW;
            }
            if (_m.stackChildren) {
                const _railPad = _kids.length * 14 + 22;
                const _dynIndent = Math.max(leafIndent, 24);
                const _maxKidW = Math.max(..._kids.map((k) => _meta.get(k.semId).width));
                _m.stackRailPad = _railPad;
                _m.stackIndent = _dynIndent;
                _m.subW = _railPad + Math.max(_m.width, _dynIndent + _maxKidW);
                return _m.subW;
            }
            const _sumW = _kids.reduce((acc, k, idx) => acc + _measureW(k.semId) + (idx ? colGap : 0), 0);
            _m.subW = Math.max(_m.width, _sumW);
            return _m.subW;
        };
        const _placeDown = (id, x, y) => {
            const _m = _meta.get(id);
            const _railPad = _m.stackRailPad || 0;
            const _left = _m.stackChildren ? Math.round(x + _railPad) : Math.round(x + (_m.subW - _m.width) / 2);
            _placed.set(id, { ..._m, left: _left, top: Math.round(y) });
            const _kids = _children.get(id) || [];
            if (!_kids.length) {
                return;
            }
            if (_m.stackChildren) {
                let _cy = y + _m.height + 24;
                const _stackLeft = _left + (_m.stackIndent || leafIndent);
                _kids.forEach((kid, idx) => {
                    const _km = _meta.get(kid.semId);
                    _placed.set(kid.semId, { ..._km, left: Math.round(_stackLeft), top: Math.round(_cy), stackIndex: idx, stackTotal: _kids.length });
                    _cy += _km.height + leafStackGap;
                });
                return;
            }
            const _childrenTotalW = _kids.reduce((acc, k, idx) => acc + _meta.get(k.semId).subW + (idx ? colGap : 0), 0);
            let _cx = x + (_m.subW - _childrenTotalW) / 2;
            const _dynLevelGap = Math.max(levelGap, _kids.length >= 3 ? 66 : levelGap);
            const _childY = y + _m.height + _dynLevelGap;
            for (const kid of _kids) {
                _placeDown(kid.semId, _cx, _childY);
                _cx += _meta.get(kid.semId).subW + colGap;
            }
        };
        let _rootX = leftPad;
        for (const root of _roots) {
            _measureW(root.semId);
            _placeDown(root.semId, _rootX, topOffset);
            _rootX += _meta.get(root.semId).subW + colGap * 1.5;
        }
    } else {
        const _rowGap = 20;
        const _measureH = (id) => {
            const _m = _meta.get(id);
            const _kids = _children.get(id) || [];
            if (!_kids.length) {
                _m.subH = _m.height;
                return _m.subH;
            }
            const _sumH = _kids.reduce((acc, k, idx) => acc + _measureH(k.semId) + (idx ? _rowGap : 0), 0);
            _m.subH = Math.max(_m.height, _sumH);
            return _m.subH;
        };
        const _placeRight = (id, x, y) => {
            const _m = _meta.get(id);
            const _top = Math.round(y + (_m.subH - _m.height) / 2);
            _placed.set(id, { ..._m, left: Math.round(x), top: _top });
            const _kids = _children.get(id) || [];
            if (!_kids.length) {
                return;
            }
            const _childrenTotalH = _kids.reduce((acc, k, idx) => acc + _meta.get(k.semId).subH + (idx ? _rowGap : 0), 0);
            let _cy = y + (_m.subH - _childrenTotalH) / 2;
            const _childX = x + _m.width + levelGap + 18;
            for (const kid of _kids) {
                _placeRight(kid.semId, _childX, _cy);
                _cy += _meta.get(kid.semId).subH + _rowGap;
            }
        };
        let _rootY = topOffset;
        for (const root of _roots) {
            _measureH(root.semId);
            _placeRight(root.semId, leftPad, _rootY);
            _rootY += _meta.get(root.semId).subH + _rowGap * 2;
        }
    }

    const _outNodes = _flat.map((n) => {
        const _p = _placed.get(n.semId);
        return {
            ...n,
            kind: _p.kind,
            depth: _p.depth,
            subtreeToneIndex: _p.depth === 0 ? undefined : _p.toneIndex,
            stackedLeaf: _p.stackedLeaf,
            left: _p.left,
            top: _p.top,
            width: _p.width,
            height: _p.height
        };
    });

    const _connections = [];
    const _siblingOrder = new Map();
    for (const n of _outNodes) {
        if (n.parentId && _byId.has(n.parentId)) {
            const _parent = _outNodes.find((x) => x.semId === n.parentId);
            const _tone = Number.isInteger(n.subtreeToneIndex) ? SERVICE_TONE_PALETTE[n.subtreeToneIndex % SERVICE_TONE_PALETTE.length] : null;
            const _pMeta = _placed.get(n.semId);
            const _sibIdx = _siblingOrder.get(n.parentId) ?? 0;
            _siblingOrder.set(n.parentId, _sibIdx + 1);
            const _sibTotal = (_children.get(n.parentId) || []).length;
            let _startAnchor = _isHorizontal ? 'right' : 'bottom';
            let _endAnchor = _isHorizontal || n.stackedLeaf ? 'left' : 'top';
            let _stubLength;
            if (n.stackedLeaf && Number.isInteger(_pMeta?.stackIndex)) {
                const _total = Math.max(1, _pMeta.stackTotal || 1);
                // Topmost leaf exits lowest on parent's left edge with shortest stub; bottommost leaf exits highest with longest stub -> zero crossings/corridors.
                const _pctY = Math.round(82 - (_pMeta.stackIndex / Math.max(1, _total - 1)) * 64);
                _startAnchor = `0% ${_pctY}%`;
                _stubLength = 18 + _pMeta.stackIndex * 14;
            } else if (!_isHorizontal && _sibTotal >= 2) {
                const _parentCenterX = _parent.left + _parent.width / 2;
                const _childCenterX = n.left + n.width / 2;
                if (_sibTotal >= 3 && _sibIdx === 0 && _childCenterX < _parent.left) {
                    _startAnchor = 'left';
                    _stubLength = 22;
                } else if (_sibTotal >= 3 && _sibIdx === _sibTotal - 1 && _childCenterX > _parent.left + _parent.width) {
                    _startAnchor = 'right';
                    _stubLength = 22;
                } else if (Math.abs(_childCenterX - _parentCenterX) < 20) {
                    const _alignedPct = Math.max(15, Math.min(85, Math.round(((_childCenterX - _parent.left) / Math.max(1, _parent.width)) * 100)));
                    _startAnchor = `${_alignedPct}% 100%`;
                    _stubLength = 20;
                } else {
                    const _pctX = Math.round(((_sibIdx + 1) / (_sibTotal + 1)) * 100);
                    _startAnchor = `${_pctX}% 100%`;
                    _stubLength = 22;
                }
            }
            _connections.push({
                id: `tree-${n.parentId}-${n.semId}`,
                from: `#${_parent.id}`,
                to: `#${n.id}`,
                startAnchor: _startAnchor,
                endAnchor: _endAnchor,
                ...(_stubLength !== undefined ? { stubLength: _stubLength } : {}),
                ...(n.stackedLeaf ? { cornerRadius: 0 } : _stubLength !== undefined ? { cornerRadius: 6 } : {}),
                ...(_tone ? { color: _tone.accent } : {}),
                archify: { variant: 'contains' }
            });
        }
    }

    const _maxRight = _outNodes.reduce((max, n) => Math.max(max, n.left + n.width), 600);
    const _maxBottom = _outNodes.reduce((max, n) => Math.max(max, n.top + n.height), 400);

    return {
        nodes: _outNodes,
        connections: _connections,
        canvasWidth: Math.ceil(_maxRight + rightPad),
        canvasHeight: Math.ceil(_maxBottom + bottomPad)
    };
}

function parseTimelineTimestamp(at) {
    if (typeof at === 'number' && Number.isFinite(at)) {
        return at;
    }
    const _str = String(at ?? '').trim();
    if (!_str) {
        return null;
    }
    const _iso = Date.parse(_str);
    if (Number.isFinite(_iso)) {
        return _iso;
    }
    const _hm = _str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (_hm) {
        const _h = Number(_hm[1]);
        const _m = Number(_hm[2]);
        const _s = Number(_hm[3] || 0);
        return Date.UTC(2026, 0, 1, _h, _m, _s);
    }
    return null;
}

function formatTimelineGap(ms) {
    const _sec = Math.max(1, Math.round(ms / 1000));
    if (_sec >= 86400) {
        const _d = _sec / 86400;
        return `≈ ${_d >= 10 ? Math.round(_d) : Number(_d.toFixed(1))}d`;
    }
    if (_sec >= 3600) {
        const _h = _sec / 3600;
        return `≈ ${_h >= 10 ? Math.round(_h) : Number(_h.toFixed(1))}h`;
    }
    if (_sec >= 60) {
        return `≈ ${Math.round(_sec / 60)}m`;
    }
    return `≈ ${_sec}s`;
}

function formatTimelineTick(epochMs, spanMs, timezone = 'UTC', locale = 'en') {
    const _date = new Date(epochMs);
    const _fmtOpts = spanMs >= 86400000 * 3 ? { timeZone: timezone, month: 'short', day: '2-digit' } : spanMs >= 86400000 ? { timeZone: timezone, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false } : { timeZone: timezone, hour: '2-digit', minute: '2-digit', hour12: false };
    try {
        return new Intl.DateTimeFormat(locale === 'zh-CN' ? 'zh-CN' : 'en-US', _fmtOpts).format(_date);
    } catch {
        return new Intl.DateTimeFormat('en-US', { ..._fmtOpts, timeZone: 'UTC' }).format(_date);
    }
}

/** Compute proportional ISO-8601 Timeline layout with disclosed axis breaks, timezone ticks, and above/below alternating card packing. */
export function computeTimelineLayout({ events = [], lanes, axisLeft, axisWidth = 960, labelLeft = 40, timezone = 'UTC', breaks = 'auto', locale = 'en', cardWidth = 204, topOffset = 108, rightPad = 48, bottomPad = 66 } = {}) {
    const _parsed = events.map((ev, idx) => ({
        raw: ev,
        idx,
        id: ev.id && String(ev.id).startsWith('ev-') ? ev.id : `ev-${ev.id || idx}`,
        semId: ev.semId || ev.id || `ev${idx}`,
        label: ev.title || ev.label || ev.id || `Event ${idx + 1}`,
        kind: ev.kind || 'default',
        lane: ev.lane || 'Timeline',
        at: ev.at ?? ev.timestamp ?? '',
        detail: ev.detail || '',
        ts: parseTimelineTimestamp(ev.at ?? ev.timestamp)
    }));

    const _hasTime = _parsed.length > 0 && _parsed.every((e) => e.ts !== null);
    const _sortedTs = _hasTime ? [...new Set(_parsed.map((e) => e.ts))].sort((a, b) => a - b) : [];
    const _minTs = _sortedTs.length ? _sortedTs[0] : 0;
    const _maxTs = _sortedTs.length ? _sortedTs[_sortedTs.length - 1] : Math.max(1, _parsed.length - 1);
    const _totalSpan = Math.max(1, _maxTs - _minTs);

    const _gapBreaks = [];
    if (_hasTime && breaks !== 'none' && _sortedTs.length >= 3) {
        const _gaps = [];
        for (let i = 1; i < _sortedTs.length; i++) {
            _gaps.push({ start: _sortedTs[i - 1], end: _sortedTs[i], len: _sortedTs[i] - _sortedTs[i - 1] });
        }
        const _nonZero = _gaps
            .map((g) => g.len)
            .filter((l) => l > 0)
            .sort((a, b) => a - b);
        const _median = _nonZero.length ? _nonZero[Math.floor(_nonZero.length / 2)] : 0;
        for (const g of _gaps) {
            if (g.len / _totalSpan >= 0.45 && (_median === 0 || g.len >= _median * 3.5)) {
                _gapBreaks.push(g);
            }
        }
    }

    const _breakFrac = _gapBreaks.length ? Math.min(0.14, 64 / Math.max(400, axisWidth)) : 0;
    const _activeFrac = Math.max(0.2, 1 - _gapBreaks.length * _breakFrac);
    const _segments = [];
    if (_hasTime) {
        let _segStart = _minTs;
        for (const br of _gapBreaks) {
            _segments.push({ start: _segStart, end: br.start, span: Math.max(1, br.start - _segStart) });
            _segStart = br.end;
        }
        _segments.push({ start: _segStart, end: _maxTs, span: Math.max(1, _maxTs - _segStart) });
    }
    const _activeTimeTotal = _segments.reduce((s, seg) => s + seg.span, 0) || 1;
    const _minSegFrac = _segments.length > 1 ? Math.min(0.08, _activeFrac / (_segments.length * 2)) : 0;
    const _rawWeights = _segments.map((seg) => Math.max(_minSegFrac, (seg.span / _activeTimeTotal) * _activeFrac));
    const _weightSum = _rawWeights.reduce((s, w) => s + w, 0) || 1;
    let _cursorFrac = 0;
    const _mappedBreaks = [];
    for (let i = 0; i < _segments.length; i++) {
        const _seg = _segments[i];
        const _wFrac = (_rawWeights[i] / _weightSum) * _activeFrac;
        _seg.r0 = _cursorFrac;
        _seg.r1 = _cursorFrac + _wFrac;
        _cursorFrac = _seg.r1;
        if (i < _gapBreaks.length) {
            const _br = _gapBreaks[i];
            _mappedBreaks.push({
                startRatio: _cursorFrac,
                endRatio: _cursorFrac + _breakFrac,
                ratio: _cursorFrac + _breakFrac / 2,
                label: formatTimelineGap(_br.len)
            });
            _cursorFrac += _breakFrac;
        }
    }

    const _ratioFor = (item) => {
        if (!_hasTime) {
            return _parsed.length <= 1 ? 0.5 : item.idx / (_parsed.length - 1);
        }
        if (_minTs === _maxTs) {
            return 0.5;
        }
        for (const seg of _segments) {
            if (item.ts <= seg.end || seg === _segments[_segments.length - 1]) {
                const _t = seg.end === seg.start ? 0.5 : Math.max(0, Math.min(1, (item.ts - seg.start) / (seg.end - seg.start)));
                return seg.r0 + _t * (seg.r1 - seg.r0);
            }
        }
        return 1;
    };

    const _ticks = [];
    if (_hasTime) {
        for (const seg of _segments) {
            if (seg.start === seg.end) {
                _ticks.push({ ratio: (seg.r0 + seg.r1) / 2, label: formatTimelineTick(seg.start, _totalSpan, timezone, locale) });
                continue;
            }
            const _segPx = (seg.r1 - seg.r0) * axisWidth;
            const _count = Math.max(2, Math.min(6, Math.floor(_segPx / 120) + 1));
            for (let k = 0; k < _count; k++) {
                const _f = _count === 1 ? 0 : k / (_count - 1);
                const _ts = seg.start + _f * (seg.end - seg.start);
                const _r = seg.r0 + _f * (seg.r1 - seg.r0);
                _ticks.push({ ratio: _r, label: formatTimelineTick(_ts, _totalSpan, timezone, locale) });
            }
        }
    } else {
        for (const item of _parsed) {
            _ticks.push({ ratio: _ratioFor(item), label: String(item.at || item.idx) });
        }
    }

    const _laneNames = Array.isArray(lanes) && lanes.length ? lanes.map((l) => (typeof l === 'string' ? l : l.label || l.id)) : [...new Set(_parsed.map((e) => e.lane))];
    const _laneLabelW = Math.min(176, Math.max(108, Math.ceil(Math.max(..._laneNames.map((n) => estimateTextWidth(n, { fontPx: 11 }))) + 24)));
    const _axisLeft = axisLeft ?? labelLeft + _laneLabelW + 18;

    const _laneBoxes = [];
    const _items = [];
    let _laneTop = topOffset + 42;
    const _stemBase = 24;
    const _tierGap = 10;

    for (let li = 0; li < _laneNames.length; li++) {
        const _laneName = _laneNames[li];
        const _laneEvents = _parsed
            .filter((e) => e.lane === _laneName)
            .map((e) => {
                const _ratio = _ratioFor(e);
                const _pinX = _axisLeft + Math.round(_ratio * axisWidth);
                const _titleH = measureTextBox(e.label, { fontPx: 13, maxWidth: cardWidth - 26, lineHeight: 1.25 }).height;
                const _detailH = e.detail ? measureTextBox(e.detail, { fontPx: 11, maxWidth: cardWidth - 26, lineHeight: 1.25 }).height + 4 : 0;
                const _cardH = Math.max(66, 36 + _titleH + _detailH);
                const _displayAt = e.ts !== null && /T|\d{4}-/.test(String(e.at)) ? formatTimelineTick(e.ts, _totalSpan, timezone, locale) : String(e.at);
                return { ...e, ratio: _ratio, pinX: _pinX, cardWidth, cardHeight: _cardH, displayAt: _displayAt };
            })
            .sort((a, b) => a.pinX - b.pinX);

        const _aboveTiers = [];
        const _belowTiers = [];
        const _packed = [];

        for (let ei = 0; ei < _laneEvents.length; ei++) {
            const _ev = _laneEvents[ei];
            const _side = ei % 2 === 0 ? 'above' : 'below';
            const _tiers = _side === 'above' ? _aboveTiers : _belowTiers;
            const _cardLeft = Math.max(_axisLeft, Math.min(_axisLeft + axisWidth - _ev.cardWidth, Math.round(_ev.pinX - _ev.cardWidth / 2)));
            const _cardRight = _cardLeft + _ev.cardWidth;
            let _tierIdx = _tiers.findIndex((tier) => tier.every((r) => _cardRight + 12 <= r.left || _cardLeft >= r.right + 12));
            if (_tierIdx === -1) {
                _tierIdx = _tiers.length;
                _tiers.push([]);
            }
            _tiers[_tierIdx].push({ left: _cardLeft, right: _cardRight, height: _ev.cardHeight });
            _packed.push({ ..._ev, side: _side, tierIdx: _tierIdx, cardLeft: _cardLeft });
        }

        const _tierHeights = (tiers) => tiers.map((tier) => Math.max(...tier.map((r) => r.height)));
        const _aboveH = _tierHeights(_aboveTiers);
        const _belowH = _tierHeights(_belowTiers);
        const _topExtent = _aboveH.length ? _stemBase + _aboveH.reduce((s, h, i) => s + h + (i ? _tierGap : 0), 0) + 14 : 36;
        const _botExtent = _belowH.length ? _stemBase + _belowH.reduce((s, h, i) => s + h + (i ? _tierGap : 0), 0) + 14 : 36;
        const _laneHeight = Math.max(124, _topExtent + _botExtent);
        const _centerlineY = _laneTop + _topExtent;

        _laneBoxes.push({
            id: `lane-${li}-${String(_laneName)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')}`,
            label: _laneName,
            left: labelLeft,
            top: _laneTop,
            width: _axisLeft + axisWidth - labelLeft + 16,
            height: _laneHeight,
            centerlineY: _centerlineY - _laneTop,
            axisLeft: _axisLeft,
            axisWidth,
            labelWidth: _laneLabelW
        });

        for (const p of _packed) {
            let _cardTop;
            if (p.side === 'above') {
                const _offset = _stemBase + _aboveH.slice(0, p.tierIdx).reduce((s, h) => s + h + _tierGap, 0);
                _cardTop = _centerlineY - _offset - p.cardHeight;
            } else {
                const _offset = _stemBase + _belowH.slice(0, p.tierIdx).reduce((s, h) => s + h + _tierGap, 0);
                _cardTop = _centerlineY + _offset;
            }
            _items.push({
                id: p.id,
                semId: p.semId,
                label: p.label,
                kind: p.kind,
                at: p.displayAt,
                rawAt: p.at,
                lane: p.lane,
                left: p.cardLeft,
                top: Math.round(_cardTop),
                width: p.cardWidth,
                height: p.cardHeight,
                detail: p.detail,
                explanation: p.raw.explanation,
                evidence: p.raw.evidence,
                change: p.raw.change,
                emphasis: p.raw.emphasis,
                ratio: p.ratio,
                pinX: p.pinX,
                centerlineY: Math.round(_centerlineY),
                side: p.side
            });
        }
        _laneTop += _laneHeight + 16;
    }

    const _canvasWidth = _axisLeft + axisWidth + rightPad;
    const _canvasHeight = Math.max(360, _laneTop + bottomPad);

    return {
        axisLeft: _axisLeft,
        axisTop: topOffset,
        axisWidth,
        labelLeft,
        labelWidth: _laneLabelW,
        ticks: _ticks,
        breaks: _mappedBreaks,
        lanes: _laneBoxes,
        items: _items,
        canvasWidth: _canvasWidth,
        canvasHeight: _canvasHeight
    };
}

/** Proportional timeline clock axis + tick labels (with overlap culling, right-edge clamping, and hatched axis breaks). */
export function timelineAxis({ id = 'timeline-axis', left = 180, top = 76, width = 1040, ticks = [], breaks = [], minTickPx = 76 }) {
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
    for (let i = 0; i < breaks.length; i++) {
        const _br = breaks[i];
        const _bx0 = Math.round((_br.startRatio ?? Math.max(0, _br.ratio - 0.03)) * width);
        const _bx1 = Math.round((_br.endRatio ?? Math.min(1, _br.ratio + 0.03)) * width);
        const _bw = Math.max(44, _bx1 - _bx0);
        const _bLeft = Math.max(0, Math.min(width - _bw, Math.round((_bx0 + _bx1) / 2 - _bw / 2)));
        _components.push({
            type: 'container',
            id: `${id}-break-${i}`,
            attrs: { 'data-timeline-break': _br.label || 'break' },
            style: {
                position: 'absolute',
                left: `${_bLeft}px`,
                top: '13px',
                width: `${_bw}px`,
                height: '18px',
                borderRadius: 'var(--jam-border-radius-xs)',
                border: 'var(--jam-border-width-xs) dashed var(--jam-color-outline-subtle)',
                background: 'repeating-linear-gradient(-45deg, color-mix(in oklab, var(--jam-color-outline-subtle) 22%, var(--jam-color-surface-higher)) 0 4px, var(--jam-color-surface-higher) 4px 8px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box'
            },
            components: [
                {
                    type: 'label',
                    cap: _br.label || '…',
                    style: { fontSize: '9.5px', fontWeight: 700, color: 'var(--jam-color-fg-muted)', background: 'var(--jam-color-surface-higher)', padding: '0 3px', borderRadius: 'var(--jam-border-radius-xxs)', whiteSpace: 'nowrap', ...monoFont }
                }
            ]
        });
    }

    const _sorted = [...ticks]
        .map((t) => ({
            ...t,
            x: Math.max(0, Math.min(width, Math.round((t.ratio ?? 0) * width))),
            labelW: Math.ceil(estimateTextWidth(t.label, { fontPx: 11, mono: true })) + 6
        }))
        .sort((a, b) => a.x - b.x);

    let _prevRight = -Infinity;
    let _prevX = -Infinity;
    for (let i = 0; i < _sorted.length; i++) {
        const _tick = _sorted[i];
        const _isFirst = i === 0;
        const _isLast = i === _sorted.length - 1;
        const _clampedLeft = _isFirst ? 0 : _isLast ? Math.max(0, width - _tick.labelW) : Math.max(0, Math.min(width - _tick.labelW, Math.round(_tick.x - _tick.labelW / 2)));
        const _clampedRight = _clampedLeft + _tick.labelW;
        const _fits = _isFirst || (_tick.x - _prevX >= minTickPx && _clampedLeft >= _prevRight + 8);
        if (!_fits && !_isLast) {
            continue;
        }
        if (_isLast && _clampedLeft < _prevRight + 8 && _components.length >= 3) {
            continue;
        }
        _prevRight = _clampedRight;
        _prevX = _tick.x;
        _components.push(
            {
                type: 'container',
                style: {
                    position: 'absolute',
                    left: `${_tick.x}px`,
                    top: '16px',
                    width: '2px',
                    height: '12px',
                    background: 'var(--jam-color-outline-subtle)'
                }
            },
            {
                type: 'label',
                cap: _tick.label,
                attrs: { 'data-archify-axis-tick': _tick.label },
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

/** Horizontal source lane for timeline diagrams (supports optional centerline rail + dynamic labelWidth). */
export function timelineLane({ id, label, left = 40, top, width = 1200, height = 136, centerlineY, axisLeft, axisWidth, labelWidth = 120 }) {
    const _components = [
        {
            type: 'label',
            cap: label,
            style: {
                position: 'absolute',
                left: '10px',
                top: centerlineY !== undefined ? `${Math.max(10, Math.round(centerlineY - 8))}px` : '14px',
                width: `${labelWidth}px`,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                color: 'var(--jam-color-fg-muted)',
                padding: '0',
                ...baseFont
            }
        }
    ];
    if (centerlineY !== undefined && axisLeft !== undefined && axisWidth !== undefined) {
        _components.push({
            type: 'container',
            id: `${id}-centerline`,
            attrs: { 'data-timeline-centerline': id },
            style: {
                position: 'absolute',
                left: `${Math.max(0, axisLeft - left)}px`,
                top: `${Math.round(centerlineY)}px`,
                width: `${axisWidth}px`,
                height: '2px',
                background: 'color-mix(in oklab, var(--jam-color-outline-subtle) 65%, transparent)',
                pointerEvents: 'none'
            }
        });
    }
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
        components: _components
    };
}

/** Routed vertical stem + haloed pin dot anchoring a timeline card to its exact instant on a lane centerline. */
export function timelineEventPin({ id, pinX, centerlineY, top, height, kind = 'default', side = 'above' }) {
    const _tone = resolveTimelineTone(kind);
    const _edgeY = side === 'above' ? top + height : top;
    const _stemTop = Math.min(_edgeY, centerlineY);
    const _stemHeight = Math.max(2, Math.abs(centerlineY - _edgeY));
    return [
        {
            type: 'container',
            id: `${id}-stem`,
            ...(_tone.color ? { color: _tone.color } : {}),
            attrs: { 'data-timeline-stem': id },
            style: {
                position: 'absolute',
                left: `${Math.round(pinX) - 1}px`,
                top: `${Math.round(_stemTop)}px`,
                width: '2px',
                height: `${Math.round(_stemHeight)}px`,
                background: `color-mix(in oklab, ${_tone.accent} 62%, var(--jam-color-outline-subtle))`,
                pointerEvents: 'none',
                zIndex: 1
            }
        },
        {
            type: 'container',
            id: `${id}-pin`,
            ...(_tone.color ? { color: _tone.color } : {}),
            attrs: { 'data-timeline-pin': id },
            style: {
                position: 'absolute',
                left: `${Math.round(pinX) - 5}px`,
                top: `${Math.round(centerlineY) - 5}px`,
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: _tone.accent,
                border: 'var(--jam-border-width-s) solid var(--jam-color-surface-higher)',
                boxShadow: `0 0 0 var(--jam-border-width-xs) ${_tone.accent}`,
                boxSizing: 'border-box',
                pointerEvents: 'none',
                zIndex: 3
            }
        }
    ];
}

/** Timestamped event card for timeline diagrams with upstream + legacy event tones and 3px colored leading accent bar. */
export function timelineEventCard({ id, semId, label, title, kind = 'milestone', at, lane, left, top, width = 200, height, detail = '', explanation, evidence, change, emphasis, className = 'timeline-node' }) {
    const _heading = title || label || id;
    const _tone = resolveTimelineTone(kind);
    const _computedH = height !== undefined ? height : Math.max(72, 38 + measureTextBox(_heading, { fontPx: 13.5, maxWidth: width - 26, lineHeight: 1.25 }).height + (detail ? measureTextBox(detail, { fontPx: 11, maxWidth: width - 26, lineHeight: 1.25 }).height + 4 : 0));

    return {
        type: 'container',
        id,
        class: className,
        ...(_tone.color ? { color: _tone.color } : {}),
        styles: ['color.default', 'border(radius:m)', 'shadow.xs'],
        archify: {
            id: semId || id,
            label: _heading,
            kind,
            at,
            ...(lane ? { lane } : {}),
            ...(detail ? { detail } : {}),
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
            height: `${_computedH}px`,
            padding: '8px 12px',
            border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_tone.accent} 45%, var(--jam-color-outline-subtle))`,
            borderLeft: `calc(var(--jam-border-width-xs) * 3) solid ${_tone.accent}`,
            borderRadius: 'var(--jam-border-radius-m)',
            background: `color-mix(in oklab, ${_tone.solid} 8%, var(--jam-color-surface-higher))`,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '3px'
        },
        components: [{ type: 'label', cap: `${at} · ${kind.toUpperCase()}`, attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', color: readableAccentText(_tone.accent), padding: '0', ...monoFont } }, { type: 'label', cap: _heading, style: { fontSize: '13px', fontWeight: 700, padding: '0', lineHeight: 1.25, color: 'var(--jam-color-fg-default)', ...baseFont } }, ...(detail ? [{ type: 'label', cap: detail, attrs: { 'data-archify-detail': '' }, style: { fontSize: '11px', color: 'var(--jam-color-fg-subtle)', padding: '0', lineHeight: 1.25, ...baseFont } }] : [])]
    };
}

/** Composite timeline event entry emitting routed stem + haloed centerline pin dot + event card. */
export function timelineEventItem(item) {
    const _card = timelineEventCard(item);
    if (item.pinX !== undefined && item.centerlineY !== undefined) {
        return [
            ...timelineEventPin({
                id: item.id,
                pinX: item.pinX,
                centerlineY: item.centerlineY,
                top: item.top,
                height: item.height ?? Number.parseFloat(_card.style.height),
                kind: item.kind,
                side: item.side || 'above'
            }),
            _card
        ];
    }
    return [_card];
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
                        color: readableAccentText('var(--jam-color-fg-primary)'),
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
                    style: { fontSize: '0.6875rem', fontWeight: 700, color: readableAccentText('var(--jam-color-fg-primary)'), padding: '0', whiteSpace: 'nowrap', ...baseFont }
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
                ...(Number.isInteger(serviceIndex) ? { serviceIndex } : {}),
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

function crowSymbolFor(cardinality, optional = false) {
    if (cardinality === 'many') {
        return optional ? 'crowManyOptional' : 'crowMany';
    }
    return optional ? 'crowOneOptional' : 'crowOne';
}

/** Explicit dual-symbol Lychee crow's-foot connection option for ERD relationships (always sets BOTH startSymbol & endSymbol). */
export function erdConnectionOption({ variant, fromCardinality, toCardinality, fromOptional = false, toOptional = false, identifying = true } = {}) {
    let _fromCard = fromCardinality;
    let _toCard = toCardinality;
    let _fromOpt = Boolean(fromOptional);
    let _toOpt = Boolean(toOptional);
    let _identifying = identifying !== false;

    if (variant === 'one-to-one') {
        _fromCard ??= 'one';
        _toCard ??= 'one';
    } else if (variant === 'one-to-many') {
        _fromCard ??= 'one';
        _toCard ??= 'many';
    } else if (variant === 'many-to-one') {
        _fromCard ??= 'many';
        _toCard ??= 'one';
    } else if (variant === 'many-to-many') {
        _fromCard ??= 'many';
        _toCard ??= 'many';
    } else if (variant === 'identifying') {
        _fromCard ??= 'many';
        _toCard ??= 'one';
        _identifying = true;
    } else if (variant === 'non-identifying') {
        _fromCard ??= 'many';
        _toCard ??= 'one';
        _fromOpt = true;
        _toOpt = true;
        _identifying = false;
    }

    return {
        color: 'var(--jam-color-fg-subtle)',
        width: 2,
        hitWidth: 14,
        ...(_identifying ? {} : { type: 'dashed' }),
        startSymbol: crowSymbolFor(_fromCard || 'one', _fromOpt),
        startSymbolSize: 10,
        endSymbol: crowSymbolFor(_toCard || 'many', _toOpt),
        endSymbolSize: 10
    };
}

/** High-contrast, theme-reactive Lychee connection style options using Jam-UI semantic colors (UML + ERD + Sequence + Flow). */
export function connectionVariantOption(variant = 'default', { sequence = false, fromCardinality, toCardinality, fromOptional, toOptional, identifying } = {}) {
    const _seqStart = sequence && variant !== 'return' ? { startSymbol: 'dot', startSymbolSize: 5 } : {};
    if (fromCardinality || toCardinality || ['one-to-one', 'one-to-many', 'many-to-one', 'many-to-many', 'identifying', 'non-identifying'].includes(variant)) {
        return erdConnectionOption({ variant, fromCardinality, toCardinality, fromOptional, toOptional, identifying });
    }
    if (variant === 'inheritance') {
        return { color: 'var(--jam-color-fg-default)', width: 2, hitWidth: 14, startSymbol: 'none', endSymbol: 'hollowArrow', endSymbolSize: 10 };
    }
    if (variant === 'realization') {
        return { color: 'var(--jam-color-fg-default)', width: 2, hitWidth: 14, type: 'dashed', startSymbol: 'none', endSymbol: 'hollowArrow', endSymbolSize: 10 };
    }
    if (variant === 'composition') {
        return { color: 'var(--jam-color-fg-default)', width: 2, hitWidth: 14, startSymbol: 'diamond', startSymbolSize: 10, endSymbol: 'none' };
    }
    if (variant === 'aggregation') {
        return { color: 'var(--jam-color-fg-default)', width: 2, hitWidth: 14, startSymbol: 'hollowDiamond', startSymbolSize: 10, endSymbol: 'none' };
    }
    if (variant === 'association') {
        return { color: 'var(--jam-color-fg-subtle)', width: 2, hitWidth: 14, startSymbol: 'none', endSymbol: 'openArrow', endSymbolSize: 9 };
    }
    if (variant === 'dependency') {
        return { color: 'var(--jam-color-fg-subtle)', width: 2, hitWidth: 14, type: 'dashed', startSymbol: 'none', endSymbol: 'openArrow', endSymbolSize: 9 };
    }
    if (variant === 'emphasis') {
        return { color: 'primary', width: 2.5, hitWidth: 14, ..._seqStart, endSymbol: sequence ? 'openArrow' : 'arrow', endSymbolSize: 9 };
    }
    if (variant === 'success') {
        return { color: 'success', width: 2.5, hitWidth: 14, ..._seqStart, endSymbol: 'arrow', endSymbolSize: 9 };
    }
    if (variant === 'warning' || variant === 'warn') {
        return { color: 'warn', width: 2, hitWidth: 14, type: 'dashed', ..._seqStart, endSymbol: 'arrow', endSymbolSize: 8 };
    }
    if (variant === 'security' || variant === 'error' || variant === 'failure') {
        return { color: 'error', width: 2, hitWidth: 14, type: 'dashed', ..._seqStart, endSymbol: sequence ? 'openArrow' : 'arrow', endSymbolSize: 8 };
    }
    if (variant === 'dashed') {
        return { color: 'quaternary', width: 2, hitWidth: 14, type: 'dashed', ..._seqStart, endSymbol: sequence ? 'openArrow' : 'arrow', endSymbolSize: 8 };
    }
    if (variant === 'return') {
        return { color: 'var(--jam-color-fg-subtle)', width: 1.75, hitWidth: 14, type: 'dashed', startSymbol: 'none', endSymbol: sequence ? 'openArrow' : 'arrow', endSymbolSize: 8 };
    }
    return { color: 'var(--jam-color-fg-subtle)', width: 2, hitWidth: 14, ..._seqStart, endSymbol: sequence ? 'openArrow' : 'arrow', endSymbolSize: 8 };
}

/** Theme-adaptive legend swatch style shared by live [data-viewer-legend] and static exportLegend(). */
export function legendSwatchSpec(entry, diagramType = 'architecture') {
    const _key = entry?.key || 'default';
    const _cat = entry?.category || 'node';
    if (_cat === 'key') {
        const _keyColor = _key === 'pk' ? 'var(--jam-color-fg-tertiary)' : _key === 'fk' ? 'var(--jam-color-fg-primary)' : 'var(--jam-color-fg-secondary)';
        return {
            background: `color-mix(in oklab, ${_keyColor} 78%, var(--jam-color-surface-higher))`,
            border: `var(--jam-border-width-xs) solid ${_keyColor}`,
            shape: 'bar'
        };
    }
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
        if (_key === 'emphasis' || _key === 'inheritance' || _key === 'one') {
            return { background: 'var(--jam-color-primary-default)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)', shape: 'line' };
        }
        if (_key === 'realization' || _key === 'dependency' || _key === 'optional') {
            return { background: 'var(--jam-color-secondary-default)', border: 'var(--jam-border-width-xs) dashed var(--jam-color-fg-secondary)', shape: 'line' };
        }
        if (_key === 'composition' || _key === 'many') {
            return { background: 'var(--jam-color-tertiary-default)', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-tertiary)', shape: 'line' };
        }
        if (_key === 'aggregation') {
            return { background: 'color-mix(in oklab, var(--jam-color-quaternary-default) 28%, var(--jam-color-surface-higher))', border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-quaternary)', shape: 'line' };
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
        if (_cat === 'service') {
            const _tone = resolveWaterfallTone({ service: _key, serviceIndex: entry?.serviceIndex });
            return {
                background: `color-mix(in oklab, ${_tone.accent} 65%, ${_tone.solid})`,
                border: `var(--jam-border-width-xs) solid ${_tone.accent}`,
                shape: 'bar'
            };
        }
        if (_key === 'incomplete' || _key === 'open') {
            return {
                color: 'warn',
                background: 'color-mix(in oklab, var(--jam-color-primary-default) 16%, var(--jam-color-surface-higher))',
                border: 'var(--jam-border-width-xs) dashed var(--jam-color-fg-primary)',
                shape: 'bar'
            };
        }
        if (_key === 'error' || _key === 'critical') {
            return {
                color: 'error',
                background: 'color-mix(in oklab, var(--jam-color-fg-primary) 65%, var(--jam-color-primary-default))',
                border: 'var(--jam-border-width-xs) solid var(--jam-color-fg-primary)',
                shape: 'bar'
            };
        }
        const _tone = resolveWaterfallTone({ kind: _key });
        return {
            ...(_tone.color ? { color: _tone.color } : {}),
            background: `color-mix(in oklab, ${_tone.accent} 65%, ${_tone.solid})`,
            border: `var(--jam-border-width-xs) solid ${_tone.accent}`,
            shape: 'bar'
        };
    }
    if (diagramType === 'timeline') {
        const _tone = resolveTimelineTone(_key);
        return {
            ...(_tone.color ? { color: _tone.color } : {}),
            background: _tone.solid,
            border: `var(--jam-border-width-xs) solid ${_tone.accent}`,
            shape: 'dot'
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
                    color: variant === 'default' || variant === 'return' ? 'var(--jam-color-fg-default)' : readableAccentText(_variantColor),
                    padding: '0',
                    ...monoFont
                }
            }
        ]
    };
}

/** 50 clean semantic icon glyphs aligned with Archify nodeIcon enum (theme-reactive via currentColor, zero raw SVG bloat). */
export const NODE_ICON_GLYPHS = Object.freeze({
    user: '◉',
    users: '◎',
    browser: '◻',
    mobile: '▯',
    desktop: '▭',
    globe: '⊕',
    server: '▤',
    service: '⟨⟩',
    api: '⇄',
    gateway: '⫘',
    router: '⤮',
    loadbalancer: '⥂',
    proxy: '⇆',
    cdn: '✦',
    firewall: '❖',
    shield: '◈',
    lock: '⚿',
    key: '⚷',
    auth: '⛨',
    database: '⛁',
    sql: '⛁',
    nosql: '⛃',
    cache: '⚡',
    redis: '⚡',
    storage: '◫',
    bucket: '⛀',
    file: '▤',
    folder: '◰',
    queue: '≡',
    broker: '⇄',
    kafka: '≋',
    stream: '≈',
    event: '✧',
    webhook: '↪',
    worker: '⚙',
    function: 'ƒ',
    lambda: 'λ',
    container: '▣',
    docker: '▣',
    kubernetes: '☸',
    cloud: '☁',
    network: '⌬',
    dns: '⌖',
    monitor: '◔',
    metrics: '◴',
    log: '☰',
    alert: '▲',
    ai: '✦',
    model: '❖',
    search: '⌕'
});

/** Semantic Architecture trust/ownership boundary with an obstacle-marked header pill and flat-canvas wraps support. */
export function archBoundary({ id, label, subtitle = '', kind = 'trust-boundary', tone = 'default', toneIndex, wraps, left, top, width, height }) {
    const _semanticColor = tone === 'security' ? 'error' : tone === 'external' || tone === 'edge' ? 'warn' : undefined;
    const _indexedTone = Number.isInteger(toneIndex) ? SERVICE_TONE_PALETTE[toneIndex % SERVICE_TONE_PALETTE.length] : null;
    const _accent = _semanticColor ? 'var(--jam-color-fg-primary)' : _indexedTone ? _indexedTone.accent : 'var(--jam-color-outline-subtle)';
    const _dashed = tone === 'security' || kind === 'vpc' || kind === 'subnet' || kind === 'security-group';
    const _wrapList = Array.isArray(wraps) ? wraps.filter(Boolean) : [];
    return {
        type: 'container',
        id,
        ...(_semanticColor ? { color: _semanticColor } : {}),
        attrs: {
            'data-archify-boundary': kind,
            ...(_wrapList.length ? { 'data-archify-wraps': _wrapList.join(',') } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            border: `calc(var(--jam-border-width-xs) * 1.5) ${_dashed ? 'dashed' : 'solid'} color-mix(in oklab, ${_accent} 52%, var(--jam-color-outline-subtle))`,
            borderRadius: 'var(--jam-border-radius-l)',
            background: `color-mix(in oklab, ${_accent} 4%, transparent)`,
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
                    background: `color-mix(in oklab, ${_accent} 12%, var(--jam-color-surface-higher))`,
                    border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_accent} 32%, var(--jam-color-outline-subtle))`
                },
                components: [
                    {
                        type: 'label',
                        cap: subtitle ? `${label} · ${subtitle}` : label,
                        style: {
                            fontSize: '10px',
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            color: tone === 'default' && !_indexedTone ? 'var(--jam-color-fg-subtle)' : readableAccentText(_accent),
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

/** Compute enclosing flat-canvas bounding boxes for nested architecture boundaries while keeping every node at canvas-direct coordinates. */
export function computeArchitectureBoundaries({ boundaries = [], nodes = [], padX = 22, padTop = 44, padBottom = 22 } = {}) {
    const _nodeBoxes = new Map();
    for (const n of nodes) {
        const _id = n.semId || n.id;
        const _box = { left: n.left, top: n.top, right: n.left + (n.width ?? 236), bottom: n.top + (n.height ?? 104) };
        _nodeBoxes.set(_id, _box);
        if (n.id) {
            _nodeBoxes.set(n.id, _box);
        }
    }
    const _defs = boundaries.map((b, idx) => ({
        ...b,
        id: b.id || `boundary-${idx + 1}`,
        kind: b.kind || 'trust-boundary',
        wraps: Array.isArray(b.wraps) ? b.wraps.filter(Boolean) : []
    }));
    const _byId = new Map(_defs.map((b) => [b.id, b]));
    const _resolved = new Map();

    const _resolve = (b, visiting = new Set()) => {
        if (_resolved.has(b.id)) {
            return _resolved.get(b.id);
        }
        if (visiting.has(b.id)) {
            return null;
        }
        const _nextVisit = new Set([...visiting, b.id]);
        const _rects = [];
        const _leafNodeIds = new Set();
        for (const targetId of b.wraps) {
            if (_nodeBoxes.has(targetId)) {
                _rects.push(_nodeBoxes.get(targetId));
                _leafNodeIds.add(targetId);
            } else if (_byId.has(targetId)) {
                const _child = _resolve(_byId.get(targetId), _nextVisit);
                if (_child) {
                    _rects.push({ left: _child.left, top: _child.top, right: _child.left + _child.width, bottom: _child.top + _child.height });
                    for (const cid of _child.wraps) {
                        _leafNodeIds.add(cid);
                    }
                }
            }
        }
        // Also expand if another boundary is wholly wrapped inside this boundary's node set (nested region -> security-group).
        for (const other of _defs) {
            if (other.id === b.id || !other.wraps.length || other.wraps.length >= b.wraps.length) {
                continue;
            }
            if (other.wraps.every((id) => _leafNodeIds.has(id))) {
                const _inner = _resolve(other, _nextVisit);
                if (_inner) {
                    _rects.push({ left: _inner.left, top: _inner.top, right: _inner.left + _inner.width, bottom: _inner.top + _inner.height });
                }
            }
        }
        if (!_rects.length) {
            return null;
        }
        const _minL = Math.min(..._rects.map((r) => r.left));
        const _minT = Math.min(..._rects.map((r) => r.top));
        const _maxR = Math.max(..._rects.map((r) => r.right));
        const _maxB = Math.max(..._rects.map((r) => r.bottom));
        const _out = {
            ...b,
            wraps: [..._leafNodeIds],
            left: Math.round(_minL - padX),
            top: Math.round(_minT - padTop),
            width: Math.round(_maxR - _minL + padX * 2),
            height: Math.round(_maxB - _minT + padTop + padBottom)
        };
        _resolved.set(b.id, _out);
        return _out;
    };

    const _boxes = _defs.map((b) => _resolve(b)).filter(Boolean);
    // Outer (larger area) first so nested boundaries render cleanly on top of outer boundaries.
    _boxes.sort((a, b) => b.width * b.height - a.width * a.height);
    const _nodeBoundaries = new Map();
    for (const box of _boxes) {
        for (const nid of box.wraps) {
            if (!_nodeBoundaries.has(nid)) {
                _nodeBoundaries.set(nid, []);
            }
            _nodeBoundaries.get(nid).push(box.id);
        }
    }
    return { boundaries: _boxes, nodeBoundaries: _nodeBoundaries };
}

/** Semantic Architecture / Dataflow / Workflow component card with tinted fill, role/icon glyph, optional brand mark, and dynamic auto-height. */
export function archNode({ id, semId, label, kind = 'backend', tag = '', detail = '', icon, brand, context, lane, boundaries, stage, explanation, evidence, change, emphasis, drilldown, drilldowns, left, top, width = 236, height, className = 'arch-node' }) {
    const _role = semanticRoleStyle(kind);
    const _glyph = (typeof icon === 'string' && NODE_ICON_GLYPHS[icon.toLowerCase()]) || _role.glyph;
    const _innerW = Math.max(80, width - (brand ? 50 : 28));
    const _tagH = tag ? 16 : 0;
    const _labelH = measureTextBox(label, { fontPx: 13, maxWidth: _innerW, lineHeight: 1.25 }).height;
    const _detailH = detail ? measureTextBox(detail, { fontPx: 11, maxWidth: _innerW, lineHeight: 1.35 }).height : 0;
    const _gaps = (tag ? 3 : 0) + (detail ? 3 : 0);
    const _autoHeight = Math.max(76, Math.ceil(22 + _tagH + _labelH + _detailH + _gaps));
    const _computedHeight = height !== undefined ? height : _autoHeight;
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
            ...(icon ? { icon } : {}),
            ...(brand ? { brand } : {}),
            ...(context ? { context } : {}),
            ...(lane ? { lane } : {}),
            ...(Array.isArray(boundaries) && boundaries.length ? { boundaries } : {}),
            ...(stage ? { stage } : {}),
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
            height: `${_computedHeight}px`,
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
                          cap: `${_glyph}  ${tag}`,
                          attrs: { 'data-archify-kicker': '' },
                          style: {
                              fontSize: '10px',
                              fontWeight: 700,
                              letterSpacing: '0.04em',
                              color: readableAccentText(_role.accent),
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
                style: { fontSize: '13px', fontWeight: 700, lineHeight: 1.25, padding: '0', whiteSpace: 'normal', overflowWrap: 'anywhere', ...baseFont }
            },
            ...(detail
                ? [
                      {
                          type: 'label',
                          cap: detail,
                          attrs: { 'data-archify-detail': '' },
                          style: { fontSize: '11px', lineHeight: 1.35, color: 'var(--jam-color-fg-subtle)', padding: '0', whiteSpace: 'normal', overflowWrap: 'anywhere', ...baseFont }
                      }
                  ]
                : [])
        ]
    };
}

/** Vertical dataflow stage column frame (`01 / Stage`) with soft theme-token tint and obstacle-marked header. */
export function dataflowStageColumn({ id, index = 0, label, subtitle = '', left, top, width, height, toneIndex }) {
    const _tone = SERVICE_TONE_PALETTE[(Number.isInteger(toneIndex) ? toneIndex : index) % SERVICE_TONE_PALETTE.length];
    const _num = String(index + 1).padStart(2, '0');
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-stage': label },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            border: `var(--jam-border-width-xs) dashed color-mix(in oklab, ${_tone.accent} 42%, var(--jam-color-outline-subtle))`,
            borderTop: `calc(var(--jam-border-width-xs) * 2.5) solid ${_tone.accent}`,
            borderRadius: 'var(--jam-border-radius-l)',
            background: `color-mix(in oklab, ${_tone.solid} 4%, var(--jam-color-surface-lower))`,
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
                    top: '12px',
                    right: '14px',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: '8px',
                    pointerEvents: 'none'
                },
                components: [
                    {
                        type: 'container',
                        style: {
                            padding: '1px 6px',
                            borderRadius: 'var(--jam-border-radius-xs)',
                            background: `color-mix(in oklab, ${_tone.solid} 16%, var(--jam-color-surface-higher))`,
                            border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_tone.accent} 42%, var(--jam-color-outline-subtle))`,
                            flex: 'none'
                        },
                        components: [
                            {
                                type: 'label',
                                cap: _num,
                                style: { fontSize: '10px', fontWeight: 800, color: readableAccentText(_tone.accent), padding: '0', ...monoFont }
                            }
                        ]
                    },
                    {
                        type: 'label',
                        cap: subtitle ? `${label} · ${subtitle}` : label,
                        style: {
                            fontSize: '11px',
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            textTransform: 'uppercase',
                            color: 'var(--jam-color-fg-subtle)',
                            padding: '0',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            ...baseFont
                        }
                    }
                ]
            }
        ]
    };
}

/** Compute vertical stage-column Dataflow layout with flat canvas-direct node coordinates and classification badges. */
export function computeDataflowLayout({ stages = [], nodes = [], flows = [], topOffset = 82, leftPad = 40, rightPad = 40, bottomPad = 66, stageGap = 112, nodeGap = 24, nodeWidth = 228, stagePadX = 18, stagePadTop = 52, stagePadBottom = 22 } = {}) {
    const _stageDefs = (stages.length ? stages : [{ id: 'stage-1', label: 'Pipeline' }]).map((s, idx) => (typeof s === 'string' ? { id: `stage-${idx + 1}`, key: s, label: s, subtitle: '', index: idx } : { id: s.id || `stage-${idx + 1}`, key: s.id || s.label || `stage-${idx + 1}`, label: s.label || s.id || `Stage ${idx + 1}`, subtitle: s.subtitle || '', index: idx }));
    const _stageBuckets = new Map(_stageDefs.map((s) => [s.id, []]));
    const _findStageId = (rawStage) => {
        if (!rawStage) {
            return _stageDefs[0].id;
        }
        const _match = _stageDefs.find((s) => s.id === rawStage || s.key === rawStage || s.label === rawStage);
        return _match ? _match.id : _stageDefs[0].id;
    };

    const _normalizedNodes = nodes.map((n, idx) => {
        const _semId = n.semId || n.id || `df${idx + 1}`;
        const _nativeId = n.id && n.id !== _semId ? n.id : `df-${_semId}`;
        const _stageId = _findStageId(n.stage);
        const _innerW = Math.max(80, nodeWidth - (n.brand ? 50 : 28));
        const _tagH = n.tag ? 16 : 0;
        const _labelH = measureTextBox(n.label || _semId, { fontPx: 13, maxWidth: _innerW, lineHeight: 1.25 }).height;
        const _detailH = n.detail ? measureTextBox(n.detail, { fontPx: 11, maxWidth: _innerW, lineHeight: 1.35 }).height : 0;
        const _h = n.height ?? Math.max(80, Math.ceil(24 + _tagH + _labelH + _detailH + (n.tag ? 3 : 0) + (n.detail ? 3 : 0)));
        const _entry = { ...n, id: _nativeId, semId: _semId, label: n.label || _semId, stage: _stageId, width: n.width ?? nodeWidth, height: _h };
        _stageBuckets.get(_stageId).push(_entry);
        return _entry;
    });

    const _maxFlowLabelW = flows.reduce((max, f, fi) => {
        const _cap = f.classification ? `${f.label || `df-flow-${fi + 1}`} · [${f.classification}]` : f.label || '';
        return Math.max(max, Math.min(176, Math.ceil(estimateTextWidth(_cap, { fontPx: 10.5, mono: true }) + 22)));
    }, 0);
    const _effectiveStageGap = Math.max(stageGap, _maxFlowLabelW + 36 - stagePadX * 2);

    const _colWidth = nodeWidth + stagePadX * 2;
    const _maxBucketHeight = Math.max(
        140,
        ..._stageDefs.map((s) => {
            const _list = _stageBuckets.get(s.id);
            return _list.reduce((sum, item, idx) => sum + item.height + (idx ? nodeGap : 0), 0);
        })
    );
    const _stageHeight = stagePadTop + _maxBucketHeight + stagePadBottom;

    const _placedStages = [];
    const _placedNodes = [];
    const _nodeBySemId = new Map();

    for (let si = 0; si < _stageDefs.length; si++) {
        const _s = _stageDefs[si];
        const _colLeft = leftPad + si * (_colWidth + _effectiveStageGap);
        _placedStages.push({
            id: `df-stage-${_s.id}`,
            index: si,
            label: _s.label,
            subtitle: _s.subtitle,
            left: _colLeft,
            top: topOffset,
            width: _colWidth,
            height: _stageHeight,
            toneIndex: si
        });
        const _bucket = _stageBuckets.get(_s.id);
        const _bucketH = _bucket.reduce((sum, item, idx) => sum + item.height + (idx ? nodeGap : 0), 0);
        let _y = topOffset + stagePadTop + Math.round((_maxBucketHeight - _bucketH) / 2);
        for (const item of _bucket) {
            const _placed = { ...item, left: _colLeft + stagePadX, top: _y, stageIndex: si };
            _placedNodes.push(_placed);
            _nodeBySemId.set(_placed.semId, _placed);
            _y += item.height + nodeGap;
        }
    }

    const _incomingTotals = new Map();
    const _incomingSeen = new Map();
    for (const f of flows) {
        _incomingTotals.set(f.to, (_incomingTotals.get(f.to) ?? 0) + 1);
    }

    const _connections = [];
    const _edgeLabels = [];
    for (let fi = 0; fi < flows.length; fi++) {
        const _f = flows[fi];
        const _from = _nodeBySemId.get(_f.from);
        const _to = _nodeBySemId.get(_f.to);
        if (!_from || !_to) {
            continue;
        }
        const _eid = _f.id || `df-flow-${fi + 1}`;
        const _variant = _f.variant || (_f.classification === 'PII' || _f.classification === 'restricted' ? 'security' : 'default');
        const _sameStage = _from.stageIndex === _to.stageIndex;
        const _forward = _from.stageIndex < _to.stageIndex;
        const _startAnchor = _sameStage ? (_from.top <= _to.top ? 'bottom' : 'top') : _forward ? 'right' : 'left';
        let _endAnchor = _sameStage ? (_from.top <= _to.top ? 'top' : 'bottom') : _forward ? 'left' : 'right';
        const _inTotal = _incomingTotals.get(_f.to) ?? 1;
        const _inIdx = _incomingSeen.get(_f.to) ?? 0;
        _incomingSeen.set(_f.to, _inIdx + 1);
        if (!_sameStage && _inTotal >= 2) {
            const _pctY = Math.round(28 + (_inIdx / (_inTotal - 1)) * 44);
            _endAnchor = `${_forward ? '0%' : '100%'} ${_pctY}%`;
        }
        const _caption = _f.classification ? `${_f.label || _eid} · [${_f.classification}]` : _f.label || _eid;
        const _labelId = `${_eid}-lbl`;
        _edgeLabels.push(edgeLabel({ id: _labelId, text: _caption, variant: _variant, maxWidth: 176 }));
        _connections.push({
            id: _eid,
            from: `#${_from.id}`,
            to: `#${_to.id}`,
            startAnchor: _startAnchor,
            endAnchor: _endAnchor,
            ...(_inTotal >= 2 ? { cornerRadius: 0 } : {}),
            ...connectionVariantOption(_variant),
            labelTarget: `#${_labelId}`,
            archify: {
                variant: _variant,
                ...(_f.classification ? { classification: _f.classification } : {}),
                ...(_f.detail ? { detail: _f.detail } : {}),
                ...(_f.citations ? { citations: _f.citations } : {}),
                ...(_f.evidence ? { evidence: _f.evidence } : {})
            }
        });
    }

    const _canvasWidth = leftPad + _stageDefs.length * _colWidth + Math.max(0, _stageDefs.length - 1) * _effectiveStageGap + rightPad;
    const _canvasHeight = topOffset + _stageHeight + bottomPad;
    return {
        stages: _placedStages,
        nodes: _placedNodes,
        connections: _connections,
        edgeLabels: _edgeLabels,
        canvasWidth: Math.ceil(_canvasWidth),
        canvasHeight: Math.ceil(_canvasHeight)
    };
}

/** Workflow phase column header (`01 · INTAKE`) sitting above swimlanes. */
export function workflowPhaseHeader({ id, index = 0, label, subtitle = '', left, top, width, height = 34, toneIndex }) {
    const _tone = SERVICE_TONE_PALETTE[(Number.isInteger(toneIndex) ? toneIndex : index) % SERVICE_TONE_PALETTE.length];
    const _num = String(index + 1).padStart(2, '0');
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-phase': label, 'jam-lychee-obstacle': '' },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            padding: '4px 12px',
            borderRadius: 'var(--jam-border-radius-m)',
            border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_tone.accent} 38%, var(--jam-color-outline-subtle))`,
            borderBottom: `calc(var(--jam-border-width-xs) * 2) solid ${_tone.accent}`,
            background: `color-mix(in oklab, ${_tone.solid} 9%, var(--jam-color-surface-higher))`,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'label',
                cap: _num,
                style: { fontSize: '10px', fontWeight: 800, color: readableAccentText(_tone.accent), padding: '0', ...monoFont }
            },
            {
                type: 'label',
                cap: subtitle ? `${label} · ${subtitle}` : label,
                style: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--jam-color-fg-default)', padding: '0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...baseFont }
            }
        ]
    };
}

/** Dashed sub-step grouping box for workflow & lifecycle diagrams with obstacle-marked corner label. */
export function workflowGroupBox({ id, label, wraps, left, top, width, height, toneIndex }) {
    const _tone = Number.isInteger(toneIndex) ? SERVICE_TONE_PALETTE[toneIndex % SERVICE_TONE_PALETTE.length] : null;
    const _accent = _tone ? _tone.accent : 'var(--jam-color-outline-subtle)';
    const _wrapList = Array.isArray(wraps) ? wraps.filter(Boolean) : [];
    return {
        type: 'container',
        id,
        attrs: {
            'data-archify-group': label,
            ...(_wrapList.length ? { 'data-archify-wraps': _wrapList.join(',') } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            border: `var(--jam-border-width-xs) dashed color-mix(in oklab, ${_accent} 55%, var(--jam-color-outline-subtle))`,
            borderRadius: 'var(--jam-border-radius-m)',
            background: _tone ? `color-mix(in oklab, ${_tone.solid} 4%, transparent)` : 'color-mix(in oklab, var(--jam-color-surface-lower) 30%, transparent)',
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
                    left: '10px',
                    top: '-10px',
                    padding: '1px 7px',
                    borderRadius: 'var(--jam-border-radius-xs)',
                    background: 'var(--jam-color-surface-higher)',
                    border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_accent} 42%, var(--jam-color-outline-subtle))`
                },
                components: [
                    {
                        type: 'label',
                        cap: label,
                        style: {
                            fontSize: '10px',
                            fontWeight: 700,
                            letterSpacing: '0.04em',
                            color: _tone ? readableAccentText(_accent) : 'var(--jam-color-fg-subtle)',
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

/** Workflow ownership swimlane supporting standard and rose-tinted exception lanes with flat-canvas `data-archify-wraps`. */
export function workflowLane({ id, label, variant = 'default', wraps, left, top, width, height, labelWidth = 148 }) {
    const _isException = variant === 'exception';
    const _wrapList = Array.isArray(wraps) ? wraps.filter(Boolean) : [];
    const _titleH = measureTextBox(String(label || '').toUpperCase(), { fontPx: 11.5, maxWidth: Math.max(60, labelWidth - 20), lineHeight: 1.35 }).height;
    return {
        type: 'container',
        id,
        ...(_isException ? { color: 'error' } : {}),
        attrs: {
            'data-archify-lane': label,
            ...(_isException ? { 'data-archify-lane-variant': 'exception' } : {}),
            ...(_wrapList.length ? { 'data-archify-wraps': _wrapList.join(',') } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            border: _isException ? 'calc(var(--jam-border-width-xs) * 1.5) dashed color-mix(in oklab, var(--jam-color-fg-primary) 58%, var(--jam-color-outline-subtle))' : 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)',
            borderLeft: _isException ? 'calc(var(--jam-border-width-xs) * 3) solid var(--jam-color-fg-primary)' : 'calc(var(--jam-border-width-xs) * 2.5) solid var(--jam-color-outline-subtle)',
            borderRadius: 'var(--jam-border-radius-m)',
            background: _isException ? 'color-mix(in oklab, var(--jam-color-primary-default) 7%, var(--jam-color-surface-lower))' : 'color-mix(in oklab, var(--jam-color-surface-lower) 48%, transparent)',
            boxSizing: 'border-box',
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'label',
                cap: label,
                attrs: { 'data-archify-lane-title': label },
                style: {
                    position: 'absolute',
                    left: '14px',
                    top: '14px',
                    width: `${labelWidth - 20}px`,
                    fontSize: '11px',
                    fontWeight: 750,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: _isException ? readableAccentText('var(--jam-color-fg-primary)') : 'var(--jam-color-fg-subtle)',
                    padding: '0',
                    whiteSpace: 'normal',
                    lineHeight: 1.3,
                    ...baseFont
                }
            },
            ...(_isException
                ? [
                      {
                          type: 'label',
                          cap: 'EXCEPTION PATH',
                          style: {
                              position: 'absolute',
                              left: '14px',
                              top: `${18 + _titleH}px`,
                              fontSize: '9.5px',
                              fontWeight: 700,
                              letterSpacing: '0.06em',
                              color: readableAccentText('var(--jam-color-fg-primary)'),
                              padding: '0',
                              ...monoFont
                          }
                      }
                  ]
                : [])
        ]
    };
}

/** Dedicated rose-tinted exception swimlane helper for Workflow diagrams. */
export function exceptionLane(options) {
    return workflowLane({ ...options, variant: 'exception' });
}

/** Compute flat-canvas Workflow layout with phases, swimlanes (including exception lanes), groups, and edges. */
export function computeWorkflowLayout({ lanes = [], phases = [], groups = [], steps = [], edges = [], topOffset = 82, leftPad = 40, rightPad = 40, bottomPad = 66, colGap = 104, laneGap = 24, stepWidth = 216, labelWidth = 148 } = {}) {
    const _laneDefs = (lanes.length ? lanes : [{ id: 'lane-main', label: 'Workflow', variant: 'default' }]).map((l, idx) => (typeof l === 'string' ? { id: `lane-${idx + 1}`, label: l, variant: 'default' } : { id: l.id || `lane-${idx + 1}`, label: l.label || l.id || `Lane ${idx + 1}`, variant: l.variant || 'default' }));
    const _phaseDefs = phases.map((p, idx) => (typeof p === 'string' ? { id: `phase-${idx + 1}`, label: p, subtitle: '', index: idx } : { id: p.id || `phase-${idx + 1}`, label: p.label || p.id || `Phase ${idx + 1}`, subtitle: p.subtitle || '', index: idx }));
    const _findLane = (val) => _laneDefs.find((l) => l.id === val || l.label === val) || _laneDefs[0];
    const _findPhaseIdx = (val, fallbackIdx) => {
        if (val === undefined || val === null) {
            return fallbackIdx;
        }
        const _idx = _phaseDefs.findIndex((p) => p.id === val || p.label === val);
        return _idx >= 0 ? _idx : Number.isInteger(val) ? val : fallbackIdx;
    };

    const _laneCursor = new Map(_laneDefs.map((l) => [l.id, 0]));
    const _normalized = steps.map((s, idx) => {
        const _semId = s.semId || s.id || `wf${idx + 1}`;
        const _nativeId = s.id && s.id !== _semId ? s.id : `wf-${_semId}`;
        const _laneObj = _findLane(s.lane);
        const _fallbackCol = _laneCursor.get(_laneObj.id);
        const _col = Number.isInteger(s.col) ? s.col : _phaseDefs.length ? _findPhaseIdx(s.phase, _fallbackCol) : _fallbackCol;
        _laneCursor.set(_laneObj.id, Math.max(_fallbackCol + 1, _col + 1));
        const _innerW = Math.max(80, stepWidth - 28);
        const _tagH = s.tag ? 16 : 0;
        const _labelH = measureTextBox(s.label || _semId, { fontPx: 13, maxWidth: _innerW, lineHeight: 1.25 }).height;
        const _detailH = s.detail ? measureTextBox(s.detail, { fontPx: 11, maxWidth: _innerW, lineHeight: 1.35 }).height : 0;
        const _h = s.height ?? Math.max(78, Math.ceil(24 + _tagH + _labelH + _detailH + (s.tag ? 3 : 0) + (s.detail ? 3 : 0)));
        return { ...s, id: _nativeId, semId: _semId, label: s.label || _semId, lane: _laneObj.id, laneLabel: _laneObj.label, col: _col, width: s.width ?? stepWidth, height: _h };
    });

    const _numCols = Math.max(_phaseDefs.length, ..._normalized.map((s) => s.col + 1), 1);
    const _gridLeft = leftPad + labelWidth + 16;
    const _phaseHeaderY = topOffset;
    const _lanesStartY = _phaseDefs.length ? topOffset + 48 : topOffset;

    const _placedPhases = _phaseDefs.map((p, idx) => ({
        id: `wf-phase-${p.id}`,
        index: idx,
        label: p.label,
        subtitle: p.subtitle,
        left: _gridLeft + idx * (stepWidth + colGap),
        top: _phaseHeaderY,
        width: stepWidth,
        height: 34,
        toneIndex: idx
    }));

    const _placedLanes = [];
    const _placedSteps = [];
    const _stepBySemId = new Map();
    const _laneWidth = labelWidth + 16 + _numCols * stepWidth + Math.max(0, _numCols - 1) * colGap + 24;
    let _laneY = _lanesStartY;

    for (const laneObj of _laneDefs) {
        const _members = _normalized.filter((s) => s.lane === laneObj.id);
        const _byCol = new Map();
        for (const m of _members) {
            if (!_byCol.has(m.col)) {
                _byCol.set(m.col, []);
            }
            _byCol.get(m.col).push(m);
        }
        const _colStackH = Math.max(90, ...[..._byCol.values()].map((list) => list.reduce((sum, item, idx) => sum + item.height + (idx ? 16 : 0), 0)));
        const _laneH = Math.max(122, _colStackH + 40);
        _placedLanes.push({
            id: laneObj.id,
            label: laneObj.label,
            variant: laneObj.variant,
            wraps: _members.map((m) => m.semId),
            left: leftPad,
            top: _laneY,
            width: _laneWidth,
            height: _laneH,
            labelWidth
        });
        for (const [col, list] of _byCol.entries()) {
            const _stackH = list.reduce((sum, item, idx) => sum + item.height + (idx ? 16 : 0), 0);
            let _sy = _laneY + Math.round((_laneH - _stackH) / 2);
            for (const item of list) {
                const _placed = { ...item, left: _gridLeft + col * (stepWidth + colGap), top: _sy };
                _placedSteps.push(_placed);
                _stepBySemId.set(_placed.semId, _placed);
                _sy += item.height + 16;
            }
        }
        _laneY += _laneH + laneGap;
    }

    const _placedGroups = [];
    for (let gi = 0; gi < groups.length; gi++) {
        const _g = groups[gi];
        const _gMembers = (_g.steps || _g.wraps || []).map((id) => _stepBySemId.get(id)).filter(Boolean);
        if (!_gMembers.length) {
            continue;
        }
        const _minL = Math.min(..._gMembers.map((m) => m.left));
        const _minT = Math.min(..._gMembers.map((m) => m.top));
        const _maxR = Math.max(..._gMembers.map((m) => m.left + m.width));
        const _maxB = Math.max(..._gMembers.map((m) => m.top + m.height));
        _placedGroups.push({
            id: _g.id || `wf-group-${gi + 1}`,
            label: _g.label || `Group ${gi + 1}`,
            wraps: _gMembers.map((m) => m.semId),
            left: _minL - 12,
            top: _minT - 14,
            width: _maxR - _minL + 24,
            height: _maxB - _minT + 26,
            toneIndex: gi
        });
    }

    const _connections = [];
    const _edgeLabels = [];
    for (let ei = 0; ei < edges.length; ei++) {
        const _e = edges[ei];
        const _from = _stepBySemId.get(_e.from);
        const _to = _stepBySemId.get(_e.to);
        if (!_from || !_to) {
            continue;
        }
        const _eid = _e.id || `wf-edge-${ei + 1}`;
        const _variant = _e.variant || 'default';
        const _sameCol = _from.col === _to.col;
        const _startAnchor = _sameCol ? (_from.top <= _to.top ? 'bottom' : 'top') : _from.col < _to.col ? 'right' : 'left';
        const _endAnchor = _sameCol ? (_from.top <= _to.top ? 'top' : 'bottom') : _from.col < _to.col ? 'left' : 'right';
        let _labelTarget;
        if (_e.label) {
            const _lid = `${_eid}-lbl`;
            _edgeLabels.push(edgeLabel({ id: _lid, text: _e.label, variant: _variant, maxWidth: 150 }));
            _labelTarget = `#${_lid}`;
        }
        _connections.push({
            id: _eid,
            from: `#${_from.id}`,
            to: `#${_to.id}`,
            startAnchor: _startAnchor,
            endAnchor: _endAnchor,
            ...connectionVariantOption(_variant),
            ...(_labelTarget ? { labelTarget: _labelTarget } : {}),
            archify: {
                variant: _variant,
                ...(_e.detail ? { detail: _e.detail } : {}),
                ...(_e.citations ? { citations: _e.citations } : {}),
                ...(_e.evidence ? { evidence: _e.evidence } : {})
            }
        });
    }

    return {
        phases: _placedPhases,
        lanes: _placedLanes,
        groups: _placedGroups,
        steps: _placedSteps,
        connections: _connections,
        edgeLabels: _edgeLabels,
        canvasWidth: Math.ceil(leftPad + _laneWidth + rightPad),
        canvasHeight: Math.ceil(_laneY + bottomPad)
    };
}

/** Sequence participant header card + centered vertical dashed lifeline (supports wrapping, sublabel, and corner semantic sigil). */
export function seqParticipant({ id, semId, label, sublabel = '', kind = 'backend', tag = '', brand, left, top = 74, width = 186, height, lifelineHeight = 640 }) {
    const _role = semanticRoleStyle(kind);
    const _subtitle = sublabel || tag || '';
    const _innerW = Math.max(80, width - (brand ? 50 : 52));
    const _labelH = measureTextBox(label, { fontPx: 12.5, maxWidth: _innerW, lineHeight: 1.2 }).height;
    const _subH = _subtitle ? measureTextBox(_subtitle, { fontPx: 10, maxWidth: _innerW, mono: true, lineHeight: 1.2 }).height + 3 : 0;
    const _computedHeight = height !== undefined ? height : Math.max(64, Math.ceil(22 + _labelH + _subH));
    const _centerX = Math.round(left + width / 2);
    return [
        {
            type: 'container',
            id: `${id}-lifeline`,
            style: {
                position: 'absolute',
                left: `${_centerX - 1}px`,
                top: `${top + _computedHeight}px`,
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
            archify: { id: semId || id, label, kind, ...(_subtitle ? { tag: _subtitle, sublabel: _subtitle } : {}), ...(brand ? { brand } : {}) },
            style: {
                position: 'absolute',
                left: `${left}px`,
                top: `${top}px`,
                width: `${width}px`,
                height: `${_computedHeight}px`,
                padding: brand ? '10px 36px 10px 14px' : '10px 26px',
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
                    cap: _role.glyph,
                    attrs: { 'aria-hidden': 'true' },
                    style: {
                        position: 'absolute',
                        right: '9px',
                        top: '7px',
                        fontSize: '9.5px',
                        fontWeight: 700,
                        color: readableAccentText(_role.accent),
                        opacity: 0.88,
                        padding: '0',
                        lineHeight: 1,
                        pointerEvents: 'none',
                        ...monoFont
                    }
                },
                {
                    type: 'label',
                    cap: label,
                    style: { fontSize: '12.5px', fontWeight: 700, lineHeight: 1.2, padding: '0', whiteSpace: 'normal', overflowWrap: 'anywhere', ...baseFont }
                },
                ...(_subtitle
                    ? [
                          {
                              type: 'label',
                              cap: _subtitle,
                              attrs: { 'data-archify-kicker': '' },
                              style: { fontSize: '10px', fontWeight: 600, color: readableAccentText(_role.accent), padding: '0', whiteSpace: 'normal', overflowWrap: 'anywhere', ...monoFont }
                          }
                      ]
                    : [])
            ]
        }
    ];
}

/** Wrapped message / participant note callout for sequence diagrams. */
export function seqNote({ id, text, left, top, width = 196, height, tone = 'default' }) {
    const _semanticColor = tone === 'warn' ? 'warn' : tone === 'error' ? 'error' : tone === 'success' ? 'success' : undefined;
    const _accent = _semanticColor ? 'var(--jam-color-fg-primary)' : 'var(--jam-color-fg-tertiary)';
    const _textH = measureTextBox(text, { fontPx: 10.5, maxWidth: Math.max(60, width - 20), lineHeight: 1.3 }).height;
    const _computedH = height !== undefined ? height : Math.max(30, Math.ceil(12 + _textH));
    return {
        type: 'container',
        id,
        ...(_semanticColor ? { color: _semanticColor } : {}),
        attrs: { 'data-archify-seq-note': id, 'jam-lychee-obstacle': '' },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${_computedH}px`,
            padding: '5px 9px',
            borderRadius: 'var(--jam-border-radius-s)',
            border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_accent} 42%, var(--jam-color-outline-subtle))`,
            borderLeft: `calc(var(--jam-border-width-xs) * 3) solid ${_accent}`,
            background: `color-mix(in oklab, ${_accent} 8%, var(--jam-color-surface-higher))`,
            boxShadow: 'var(--jam-shadow-xs)',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            zIndex: 5,
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'label',
                cap: text,
                style: {
                    fontSize: '10.5px',
                    fontWeight: 550,
                    lineHeight: 1.3,
                    color: 'var(--jam-color-fg-default)',
                    padding: '0',
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                    ...baseFont
                }
            }
        ]
    };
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

/** Compute Sequence diagram layout with wrapped headers, explicit activations, wrapped message notes, rightmost self-call margin, and clipped lifelines. */
export function computeSequenceLayout({ participants = [], messages = [], activations = [], segments = [], notes = [], columnFit = 'fixed', targetWidth = 1040, topOffset = 74, leftPad = 44, rightPad = 56, bottomPad = 72, minColGap = 228, baseRowStep = 64 } = {}) {
    const _partWidth = 186;
    const _colStep = columnFit === 'spread' && participants.length > 1 ? Math.max(minColGap, Math.floor((targetWidth - leftPad - rightPad - _partWidth) / (participants.length - 1))) : minColGap;
    const _measuredParts = participants.map((p, idx) => {
        const _semId = p.semId || p.id || `p${idx + 1}`;
        const _nativeId = p.id && p.id !== _semId ? p.id : `seq-${_semId}`;
        const _sub = p.sublabel || p.tag || '';
        const _innerW = Math.max(80, _partWidth - (p.brand ? 50 : 52));
        const _labelH = measureTextBox(p.label || _semId, { fontPx: 12.5, maxWidth: _innerW, lineHeight: 1.2 }).height;
        const _subH = _sub ? measureTextBox(_sub, { fontPx: 10, maxWidth: _innerW, mono: true, lineHeight: 1.2 }).height + 3 : 0;
        const _h = p.height ?? Math.max(64, Math.ceil(22 + _labelH + _subH));
        const _left = leftPad + idx * _colStep;
        return { ...p, id: _nativeId, semId: _semId, label: p.label || _semId, sublabel: _sub, index: idx, left: _left, top: topOffset, width: _partWidth, height: _h, centerX: Math.round(_left + _partWidth / 2) };
    });
    const _headerH = _measuredParts.length ? Math.max(..._measuredParts.map((p) => p.height)) : 64;
    for (const p of _measuredParts) {
        p.height = _headerH;
    }
    const _byId = new Map(_measuredParts.map((p) => [p.semId, p]));

    const _ports = [];
    const _connections = [];
    const _edgeLabels = [];
    const _noteItems = [];
    const _msgRowY = new Map();
    let _y = topOffset + _headerH + 46;
    let _hasRightmostSelfCall = false;
    let _maxRightmostSelfW = 0;
    const _lastIdx = _measuredParts.length - 1;

    for (let mi = 0; mi < messages.length; mi++) {
        const _m = messages[mi];
        const _from = _byId.get(_m.from);
        const _to = _byId.get(_m.to);
        if (!_from || !_to) {
            continue;
        }
        const _mid = _m.id || `m${mi + 1}`;
        const _isSelf = _from.semId === _to.semId;
        const _labelText = _m.label || _mid;
        const _labelBox = measureTextBox(_labelText, { fontPx: 10.5, maxWidth: 176, mono: true, lineHeight: 1.3 });
        if (_isSelf && _from.index === _lastIdx) {
            _hasRightmostSelfCall = true;
            _maxRightmostSelfW = Math.max(_maxRightmostSelfW, _labelBox.width + 24);
        }
        const _rowY = _y;
        const _endY = _isSelf ? _rowY + 34 : _rowY;
        _msgRowY.set(_mid, { startY: _rowY, endY: _endY, index: mi });

        const _pFromId = `${_mid}-from`;
        const _pToId = `${_mid}-to`;
        _ports.push(seqPort({ id: _pFromId, participant: _from.semId, left: _from.centerX, top: _rowY }));
        _ports.push(seqPort({ id: _pToId, participant: _to.semId, left: _to.centerX, top: _endY }));

        const _variant = _m.variant || 'default';
        const _lblId = `${_mid}-lbl`;
        _edgeLabels.push(edgeLabel({ id: _lblId, text: _labelText, variant: _variant, maxWidth: 184 }));
        _connections.push({
            id: _mid,
            from: `#${_pFromId}`,
            to: `#${_pToId}`,
            startAnchor: _isSelf ? 'right' : _from.centerX < _to.centerX ? 'right' : 'left',
            endAnchor: _isSelf ? 'right' : _from.centerX < _to.centerX ? 'left' : 'right',
            ...(_isSelf ? { stubLength: 42, cornerRadius: 6, labelOffsetX: Math.round((_labelBox.width + 20) / 2 + 16) } : {}),
            ...connectionVariantOption(_variant, { sequence: true }),
            labelTarget: `#${_lblId}`,
            archify: {
                variant: _variant,
                ...(_m.detail ? { detail: _m.detail } : {}),
                ...(_m.note ? { note: _m.note } : {}),
                ...(_m.citations ? { citations: _m.citations } : {}),
                ...(_m.evidence ? { evidence: _m.evidence } : {})
            }
        });

        let _noteExtraH = 0;
        if (_m.note) {
            const _noteW = 196;
            const _noteBox = measureTextBox(_m.note, { fontPx: 10.5, maxWidth: _noteW - 20, lineHeight: 1.3 });
            const _noteH = Math.max(30, Math.ceil(12 + _noteBox.height));
            const _anchorX = _isSelf ? _from.centerX + 54 : Math.round((_from.centerX + _to.centerX) / 2 - _noteW / 2);
            const _noteLeft = Math.max(leftPad, _anchorX);
            const _noteTop = _endY + 14;
            _noteItems.push(seqNote({ id: `${_mid}-note`, text: _m.note, left: _noteLeft, top: _noteTop, width: _noteW, height: _noteH, tone: _m.noteTone || 'default' }));
            _noteExtraH = _noteH + 22;
        }
        const _stepDelta = Math.max(baseRowStep, 34 + _labelBox.height + (_isSelf ? 34 : 0) + _noteExtraH);
        _y += _stepDelta;
    }

    for (let ni = 0; ni < notes.length; ni++) {
        const _n = notes[ni];
        const _target = _byId.get(_n.participant);
        const _row = _msgRowY.get(_n.afterMessage) || _msgRowY.get(_n.message);
        if (!_target) {
            continue;
        }
        const _noteW = _n.width ?? 196;
        const _noteY = _n.top ?? (_row ? _row.endY + 14 : topOffset + _headerH + 24);
        _noteItems.push(seqNote({ id: _n.id || `seq-note-${ni + 1}`, text: _n.text, left: Math.max(leftPad, Math.round(_target.centerX - _noteW / 2)), top: _noteY, width: _noteW, tone: _n.tone || 'default' }));
    }

    const _activationItems = [];
    for (let ai = 0; ai < activations.length; ai++) {
        const _a = activations[ai];
        const _p = _byId.get(_a.participant);
        if (!_p) {
            continue;
        }
        const _startInfo = _a.fromMessage ? _msgRowY.get(_a.fromMessage) : messages[_a.fromRow] ? _msgRowY.get(messages[_a.fromRow].id || `m${_a.fromRow + 1}`) : null;
        const _endInfo = _a.toMessage ? _msgRowY.get(_a.toMessage) : messages[_a.toRow] ? _msgRowY.get(messages[_a.toRow].id || `m${_a.toRow + 1}`) : _startInfo;
        if (!_startInfo || !_endInfo) {
            continue;
        }
        const _top = _startInfo.startY - 8;
        const _bottom = Math.max(_startInfo.endY, _endInfo.endY) + 12;
        _activationItems.push(seqActivation({ id: _a.id || `act-${ai + 1}`, participant: _p.semId, left: _p.centerX, top: _top, height: Math.max(24, _bottom - _top), kind: _p.kind || 'backend' }));
    }

    const _segmentItems = [];
    for (let si = 0; si < segments.length; si++) {
        const _seg = segments[si];
        const _startInfo = _seg.fromMessage ? _msgRowY.get(_seg.fromMessage) : null;
        const _endInfo = _seg.toMessage ? _msgRowY.get(_seg.toMessage) : _startInfo;
        if (!_startInfo || !_endInfo) {
            continue;
        }
        const _minX = _measuredParts.length ? _measuredParts[0].left - 12 : leftPad;
        const _maxX = _measuredParts.length ? _measuredParts[_measuredParts.length - 1].left + _partWidth + 12 : leftPad + 400;
        const _top = _startInfo.startY - 24;
        const _bottom = Math.max(_startInfo.endY, _endInfo.endY) + 26;
        _segmentItems.push(seqSegment({ id: _seg.id || `seg-${si + 1}`, label: _seg.label, left: _minX, top: _top, width: _maxX - _minX, height: Math.max(56, _bottom - _top) }));
    }

    const _lifelineHeight = Math.max(120, _y - (topOffset + _headerH) + 12);
    const _participantComponents = _measuredParts.flatMap((p) => seqParticipant({ ...p, lifelineHeight: _lifelineHeight }));
    const _maxNoteRight = _noteItems.reduce((max, item) => Math.max(max, Number.parseFloat(item.style.left) + Number.parseFloat(item.style.width)), 0);
    const _baseRight = _measuredParts.length ? _measuredParts[_measuredParts.length - 1].left + _partWidth : 400;
    const _selfExtra = _hasRightmostSelfCall ? Math.max(110, Math.ceil(_maxRightmostSelfW + 64)) : 0;
    const _canvasWidth = Math.max(_baseRight + _selfExtra + rightPad, _maxNoteRight + rightPad);
    const _canvasHeight = topOffset + _headerH + _lifelineHeight + bottomPad;

    return {
        participants: _participantComponents,
        ports: _ports,
        activations: _activationItems,
        segments: _segmentItems,
        notes: _noteItems,
        connections: _connections,
        edgeLabels: _edgeLabels,
        canvasWidth: Math.ceil(_canvasWidth),
        canvasHeight: Math.ceil(_canvasHeight)
    };
}

/** Semantic Lifecycle state card with optional step badge, group context, auto-height, and double-bordered terminal states. */
export function lifecycleState({ id, semId, label, kind = 'active', tag = '', detail = '', step, group = '', left, top, width = 224, height, terminal = false, className = 'lifecycle-node' }) {
    const _role = semanticRoleStyle(kind);
    const _isTerminal = terminal || kind === 'success';
    const _innerW = Math.max(80, width - 28);
    const _labelH = measureTextBox(label, { fontPx: 13.5, maxWidth: _innerW, lineHeight: 1.25 }).height;
    const _detailH = detail ? measureTextBox(detail, { fontPx: 11, maxWidth: _innerW, lineHeight: 1.35 }).height : 0;
    const _groupH = group ? 15 : 0;
    const _computedHeight = height !== undefined ? height : Math.max(84, Math.ceil(36 + _labelH + _detailH + _groupH + (detail ? 3 : 0)));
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
            ...(step !== undefined ? { step } : {}),
            ...(group ? { group } : {}),
            ...(_isTerminal ? { terminal: true } : {})
        },
        style: {
            position: 'absolute',
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${_computedHeight}px`,
            padding: '11px 14px',
            border: `calc(var(--jam-border-width-xs) * 1.5) solid ${_role.accent}`,
            borderRadius: 'var(--jam-border-radius-l)',
            background: _role.background,
            boxShadow: _isTerminal ? `inset 0 0 0 var(--jam-border-width-m) var(--jam-color-surface-higher), inset 0 0 0 calc(var(--jam-border-width-m) + var(--jam-border-width-xs) * 1.5) color-mix(in oklab, ${_role.accent} 65%, transparent), var(--jam-shadow-xs)` : 'var(--jam-shadow-xs)',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '3px',
            cursor: 'pointer'
        },
        components: [
            ...(step !== undefined
                ? [
                      {
                          type: 'container',
                          attrs: { 'data-lifecycle-step': String(step), 'aria-hidden': 'true' },
                          style: {
                              position: 'absolute',
                              right: '10px',
                              top: '8px',
                              padding: '1px 6px',
                              borderRadius: '999rem',
                              background: `color-mix(in oklab, ${_role.accent} 16%, var(--jam-color-surface-higher))`,
                              border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_role.accent} 45%, var(--jam-color-outline-subtle))`
                          },
                          components: [
                              {
                                  type: 'label',
                                  cap: String(step),
                                  style: { fontSize: '9.5px', fontWeight: 800, color: readableAccentText(_role.accent), padding: '0', lineHeight: 1.2, ...monoFont }
                              }
                          ]
                      }
                  ]
                : []),
            {
                type: 'label',
                cap: `${_role.glyph}  ${tag || kind.toUpperCase()}${_isTerminal ? ' · FINAL' : ''}`,
                attrs: { 'data-archify-kicker': '' },
                style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: readableAccentText(_role.accent), padding: '0', ...monoFont }
            },
            {
                type: 'label',
                cap: label,
                style: { fontSize: '13.5px', fontWeight: 700, lineHeight: 1.25, padding: '0', whiteSpace: 'normal', overflowWrap: 'anywhere', ...baseFont }
            },
            ...(detail
                ? [
                      {
                          type: 'label',
                          cap: detail,
                          attrs: { 'data-archify-detail': '' },
                          style: { fontSize: '11px', lineHeight: 1.35, color: 'var(--jam-color-fg-subtle)', padding: '0', whiteSpace: 'normal', overflowWrap: 'anywhere', ...baseFont }
                      }
                  ]
                : []),
            ...(group
                ? [
                      {
                          type: 'label',
                          cap: group,
                          attrs: { 'data-lifecycle-group': group },
                          style: { fontSize: '10px', fontWeight: 600, color: 'var(--jam-color-fg-subtle)', padding: '0', ...monoFont }
                      }
                  ]
                : [])
        ]
    };
}

/** Compute mainPath spine + upper return loops + lower exception/terminal branches for Lifecycle diagrams. */
export function computeLifecycleLayout({ states = [], transitions = [], mainPath = [], groups = [], topOffset = 92, leftPad = 44, rightPad = 44, bottomPad = 66, colGap = 112, rowGap = 86, cardWidth = 220 } = {}) {
    const _outDeg = new Map(states.map((s) => [s.semId || s.id, 0]));
    for (const tr of transitions) {
        if (_outDeg.has(tr.from)) {
            _outDeg.set(tr.from, _outDeg.get(tr.from) + 1);
        }
    }
    const _mainIds = mainPath.length ? mainPath : states.map((s) => s.semId || s.id);
    const _mainIdx = new Map(_mainIds.map((id, idx) => [id, idx]));

    const _maxHorizLabelW = transitions.reduce((max, tr) => {
        if (_mainIdx.has(tr.from) && _mainIdx.has(tr.to) && _mainIdx.get(tr.from) < _mainIdx.get(tr.to)) {
            return Math.max(max, Math.min(160, Math.ceil(estimateTextWidth(tr.label || '', { fontPx: 10.5, mono: true }) + 22)));
        }
        return max;
    }, 0);
    const _effectiveColGap = Math.max(colGap, _maxHorizLabelW + 34);

    const _returnLoops = transitions.filter((tr) => _mainIdx.has(tr.from) && _mainIdx.has(tr.to) && _mainIdx.get(tr.from) >= _mainIdx.get(tr.to));
    const _returnHeadroom = _returnLoops.length ? 68 + _returnLoops.length * 32 : 0;

    const _measured = states.map((s, idx) => {
        const _semId = s.semId || s.id || `st${idx + 1}`;
        const _nativeId = s.id && s.id !== _semId ? s.id : `lc-${_semId}`;
        const _terminal = s.terminal !== undefined ? Boolean(s.terminal) : _outDeg.get(_semId) === 0 || s.kind === 'success';
        const _innerW = Math.max(80, cardWidth - 28);
        const _labelH = measureTextBox(s.label || _semId, { fontPx: 13.5, maxWidth: _innerW, lineHeight: 1.25 }).height;
        const _detailH = s.detail ? measureTextBox(s.detail, { fontPx: 11, maxWidth: _innerW, lineHeight: 1.35 }).height : 0;
        const _h = s.height ?? Math.max(88, Math.ceil(36 + _labelH + _detailH + (s.group ? 15 : 0) + (s.detail ? 3 : 0)));
        return { ...s, id: _nativeId, semId: _semId, label: s.label || _semId, terminal: _terminal, width: s.width ?? cardWidth, height: _h };
    });
    const _byId = new Map(_measured.map((s) => [s.semId, s]));

    const _mainStates = _mainIds.map((id) => _byId.get(id)).filter(Boolean);
    const _mainH = _mainStates.length ? Math.max(..._mainStates.map((s) => s.height)) : 96;
    const _mainY = topOffset + _returnHeadroom;
    const _placed = new Map();

    for (let i = 0; i < _mainStates.length; i++) {
        const _s = _mainStates[i];
        _placed.set(_s.semId, { ..._s, left: leftPad + i * (cardWidth + _effectiveColGap), top: _mainY, col: i, row: 0 });
    }

    const _branchStates = _measured.filter((s) => !_mainIdx.has(s.semId));
    const _branchY = _mainY + _mainH + rowGap;
    const _usedBranchCols = new Set();
    for (const s of _branchStates) {
        const _incoming = transitions.find((tr) => tr.to === s.semId && _mainIdx.has(tr.from));
        let _col = _incoming ? _mainIdx.get(_incoming.from) : 0;
        while (_usedBranchCols.has(_col)) {
            _col += 1;
        }
        _usedBranchCols.add(_col);
        _placed.set(s.semId, { ...s, left: leftPad + _col * (cardWidth + _effectiveColGap), top: _branchY, col: _col, row: 1 });
    }

    const _placedList = [..._placed.values()];
    const _placedGroups = [];
    for (let gi = 0; gi < groups.length; gi++) {
        const _g = groups[gi];
        const _members = (_g.states || _g.wraps || []).map((id) => _placed.get(id)).filter(Boolean);
        if (!_members.length) {
            continue;
        }
        const _minL = Math.min(..._members.map((m) => m.left));
        const _minT = Math.min(..._members.map((m) => m.top));
        const _maxR = Math.max(..._members.map((m) => m.left + m.width));
        const _maxB = Math.max(..._members.map((m) => m.top + m.height));
        _placedGroups.push({
            id: _g.id || `lc-group-${gi + 1}`,
            label: _g.label || `Group ${gi + 1}`,
            wraps: _members.map((m) => m.semId),
            left: _minL - 14,
            top: _minT - 18,
            width: _maxR - _minL + 28,
            height: _maxB - _minT + 32,
            toneIndex: gi
        });
    }

    const _connections = [];
    const _edgeLabels = [];
    let _loopIndex = 0;
    for (let ti = 0; ti < transitions.length; ti++) {
        const _tr = transitions[ti];
        const _from = _placed.get(_tr.from);
        const _to = _placed.get(_tr.to);
        if (!_from || !_to) {
            continue;
        }
        const _tid = _tr.id || `lc-tr-${ti + 1}`;
        const _variant = _tr.variant || 'default';
        const _isReturn = _from.row === 0 && _to.row === 0 && _from.col >= _to.col;
        let _startAnchor = 'right';
        let _endAnchor = 'left';
        let _stubLength;
        if (_isReturn) {
            _startAnchor = '72% 0%';
            _endAnchor = '50% 0%';
            _stubLength = 54 + _loopIndex * 26;
            _loopIndex += 1;
        } else if (_from.row === 0 && _to.row === 1) {
            _startAnchor = 'bottom';
            _endAnchor = 'top';
            _stubLength = 24;
        } else if (_from.row === 1 && _to.row === 0) {
            _startAnchor = 'top';
            _endAnchor = 'bottom';
            _stubLength = 24;
        } else if (_from.col > _to.col) {
            _startAnchor = 'left';
            _endAnchor = 'right';
        }
        const _lid = `${_tid}-lbl`;
        _edgeLabels.push(edgeLabel({ id: _lid, text: _tr.label || _tid, variant: _variant, maxWidth: 152 }));
        _connections.push({
            id: _tid,
            from: `#${_from.id}`,
            to: `#${_to.id}`,
            startAnchor: _startAnchor,
            endAnchor: _endAnchor,
            ...(_stubLength !== undefined ? { stubLength: _stubLength, cornerRadius: 8 } : {}),
            ...connectionVariantOption(_variant),
            labelTarget: `#${_lid}`,
            archify: {
                variant: _variant,
                ...(_tr.note ? { note: _tr.note } : {}),
                ...(_tr.detail ? { detail: _tr.detail } : {}),
                ...(_tr.citations ? { citations: _tr.citations } : {}),
                ...(_tr.evidence ? { evidence: _tr.evidence } : {})
            }
        });
    }

    const _maxRight = _placedList.reduce((max, s) => Math.max(max, s.left + s.width), 500);
    const _maxBottom = _placedList.reduce((max, s) => Math.max(max, s.top + s.height), 320);
    return {
        states: _placedList,
        groups: _placedGroups,
        connections: _connections,
        edgeLabels: _edgeLabels,
        canvasWidth: Math.ceil(_maxRight + rightPad),
        canvasHeight: Math.ceil(_maxBottom + bottomPad)
    };
}

/** Structured 1–3 column reader context cards rendered in the viewer `supporting` slot using Jam-UI tokens. */
export function readerCardStrip(cards = [], { id = 'archify-reader-cards' } = {}) {
    const _list = Array.isArray(cards) ? cards.filter((c) => c && (c.title || c.body)) : [];
    if (!_list.length) {
        return [];
    }
    const _toneMeta = (tone) => {
        if (tone === 'success') {
            return { color: 'success', accent: 'var(--jam-color-fg-primary)', solid: 'var(--jam-color-primary-default)' };
        }
        if (tone === 'warn' || tone === 'warning') {
            return { color: 'warn', accent: 'var(--jam-color-fg-primary)', solid: 'var(--jam-color-primary-default)' };
        }
        if (tone === 'error' || tone === 'danger') {
            return { color: 'error', accent: 'var(--jam-color-fg-primary)', solid: 'var(--jam-color-primary-default)' };
        }
        if (tone === 'primary' || tone === 'info') {
            return { accent: 'var(--jam-color-fg-primary)', solid: 'var(--jam-color-primary-default)' };
        }
        return { accent: 'var(--jam-color-outline-subtle)', solid: 'var(--jam-color-surface-lower)' };
    };

    return [
        {
            type: 'container',
            id,
            attrs: { 'data-archify-cards': String(_list.length) },
            style: {
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fit, minmax(min(15rem, 100%), 1fr))`,
                gap: '0.625rem',
                width: '100%',
                boxSizing: 'border-box'
            },
            components: _list.map((card, idx) => {
                const _t = _toneMeta(card.tone);
                return {
                    type: 'container',
                    id: `${id}-${idx + 1}`,
                    ...(_t.color ? { color: _t.color } : {}),
                    styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.xs'],
                    attrs: { 'data-archify-card': String(idx + 1) },
                    style: {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.3125rem',
                        padding: '0.75rem 0.875rem',
                        borderTop: `calc(var(--jam-border-width-xs) * 2.5) solid ${_t.accent}`,
                        boxSizing: 'border-box',
                        minWidth: '0'
                    },
                    components: [
                        {
                            type: 'container',
                            style: {
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.5rem',
                                minWidth: '0'
                            },
                            components: [
                                ...(card.title
                                    ? [
                                          {
                                              type: 'label',
                                              cap: String(card.title),
                                              style: { fontSize: '0.8125rem', fontWeight: 700, lineHeight: 1.3, color: 'var(--jam-color-fg-default)', padding: '0', ...baseFont }
                                          }
                                      ]
                                    : []),
                                ...(card.badge
                                    ? [
                                          {
                                              type: 'container',
                                              attrs: { 'data-archify-card-badge': '' },
                                              style: {
                                                  padding: '0.0625rem 0.4375rem',
                                                  borderRadius: '999rem',
                                                  background: `color-mix(in oklab, ${_t.solid} 16%, var(--jam-color-surface-lower))`,
                                                  border: `var(--jam-border-width-xs) solid color-mix(in oklab, ${_t.accent} 42%, var(--jam-color-outline-subtle))`,
                                                  flex: 'none'
                                              },
                                              components: [
                                                  {
                                                      type: 'label',
                                                      cap: String(card.badge),
                                                      style: {
                                                          fontSize: '0.625rem',
                                                          fontWeight: 700,
                                                          letterSpacing: '0.04em',
                                                          color: card.tone && card.tone !== 'neutral' ? readableAccentText(_t.accent) : 'var(--jam-color-fg-subtle)',
                                                          padding: '0',
                                                          whiteSpace: 'nowrap',
                                                          ...monoFont
                                                      }
                                                  }
                                              ]
                                          }
                                      ]
                                    : [])
                            ]
                        },
                        ...(card.body
                            ? [
                                  {
                                      type: 'label',
                                      cap: String(card.body),
                                      style: { fontSize: '0.75rem', lineHeight: 1.5, color: 'var(--jam-color-fg-subtle)', padding: '0', whiteSpace: 'normal', overflowWrap: 'anywhere', ...baseFont }
                                  }
                              ]
                            : [])
                    ]
                };
            })
        }
    ];
}
