// Pure static JAML component factory helpers for all 10 native diagram types.
// These helpers emit plain, inspectable JAML definitions — never a hidden renderer,
// runtime JSON IR, or second layout engine.

const baseFont = { fontFamily: 'var(--jam-typography-font-family-ui)' };
const monoFont = { fontFamily: 'var(--jam-typography-font-family-mono)' };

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
            border: '1.5px dashed var(--jam-color-outline-subtle)',
            borderRadius: '0px',
            background: 'color-mix(in srgb, var(--jam-color-surface-lower) 55%, transparent)',
            boxSizing: 'border-box',
            pointerEvents: 'none'
        },
        components: [
            {
                type: 'label',
                cap: subtitle ? `${label} · ${subtitle}` : label,
                style: {
                    position: 'absolute',
                    left: '14px',
                    top: '8px',
                    fontSize: '11px',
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

/** Physical database table card for ERD diagrams with PK/FK/UK badges and typed columns. */
export function erdTableCard({
    id,
    semId,
    label,
    kind = 'table',
    domain,
    row,
    col,
    left,
    top,
    width = 250,
    columns = [],
    explanation,
    evidence,
    change,
    emphasis,
    className = 'erd-node'
}) {
    const _rowHeight = 26;
    const _headerHeight = 40;
    const _height = _headerHeight + Math.max(1, columns.length) * _rowHeight + 12;
    const _rows = columns.map((colItem, idx) => {
        const _badge = colItem.key ? colItem.key.toUpperCase() : '';
        const _badgeColor = _badge === 'PK' ? 'var(--jam-color-fg-tertiary)' : _badge === 'FK' ? 'var(--jam-color-fg-primary)' : _badge === 'UK' ? 'var(--jam-color-fg-secondary)' : 'transparent';
        return {
            type: 'container',
            id: `${id}-col-${idx}`,
            style: {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                height: `${_rowHeight}px`,
                padding: '0 12px',
                borderTop: '1px solid var(--jam-color-outline-faint)',
                boxSizing: 'border-box'
            },
            components: [
                {
                    type: 'container',
                    style: { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px', minWidth: '0' },
                    components: [
                        ...(_badge
                            ? [{
                                type: 'label',
                                cap: _badge,
                                style: {
                                    fontSize: '10px',
                                    fontWeight: 800,
                                    color: _badgeColor,
                                    letterSpacing: '0.04em',
                                    padding: '0',
                                    minWidth: '20px',
                                    ...baseFont
                                }
                            }]
                            : []),
                        {
                            type: 'label',
                            cap: colItem.name,
                            style: { fontSize: '12px', fontWeight: _badge === 'PK' ? 700 : 500, padding: '0', whiteSpace: 'nowrap', ...baseFont }
                        }
                    ]
                },
                {
                    type: 'label',
                    cap: colItem.type || '',
                    attrs: { 'data-archify-detail': '' },
                    style: { fontSize: '11px', color: 'var(--jam-color-fg-muted)', padding: '0', whiteSpace: 'nowrap', ...monoFont }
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
                ...(colItem.references ? { references: colItem.references } : {})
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
            width: `${width}px`,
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
                    height: `${_headerHeight}px`,
                    padding: '0 12px',
                    background: 'var(--jam-color-surface-lower)',
                    boxSizing: 'border-box',
                    flex: 'none'
                },
                components: [
                    { type: 'label', cap: label, style: { fontSize: '14px', fontWeight: 700, padding: '0', ...baseFont } },
                    { type: 'label', cap: kind.toUpperCase(), attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--jam-color-fg-muted)', padding: '0', ...baseFont } }
                ]
            },
            ..._rows
        ]
    };
}

/** UML-style class/interface/abstract/enum card with stereotype, attributes, and methods compartments. */
export function classTypeCard({
    id,
    semId,
    label,
    kind = 'class',
    stereotype,
    left,
    top,
    width = 250,
    attributes = [],
    methods = [],
    explanation,
    evidence,
    change,
    emphasis,
    className = 'class-node'
}) {
    const _stereo = stereotype || (kind !== 'class' ? `«${kind}»` : '');
    const _headerHeight = _stereo ? 52 : 38;
    const _lineHeight = 22;
    const _attrBlockHeight = attributes.length ? attributes.length * _lineHeight + 14 : 0;
    const _methodBlockHeight = methods.length ? methods.length * _lineHeight + 14 : 0;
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
            components: [
                ...(_stereo ? [{ type: 'label', cap: _stereo, attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--jam-color-fg-muted)', padding: '0', ...baseFont } }] : []),
                { type: 'label', cap: label, style: { fontSize: '14px', fontWeight: 700, fontStyle: kind === 'abstract' ? 'italic' : 'normal', padding: '0', ...baseFont } }
            ]
        }
    ];

    if (attributes.length) {
        _components.push({
            type: 'container',
            attrs: { 'data-archify-detail': '' },
            style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                padding: '6px 12px',
                borderTop: '1px solid var(--jam-color-outline-faint)',
                boxSizing: 'border-box'
            },
            components: attributes.map((attr) => ({
                type: 'label',
                cap: typeof attr === 'string' ? attr : `${attr.visibility || '+'} ${attr.name}${attr.type ? `: ${attr.type}` : ''}`,
                style: { fontSize: '11.5px', lineHeight: `${_lineHeight - 2}px`, padding: '0', ...monoFont, whiteSpace: 'nowrap' }
            }))
        });
    }

    if (methods.length) {
        _components.push({
            type: 'container',
            attrs: { 'data-archify-detail': '' },
            style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                padding: '6px 12px',
                borderTop: '1px solid var(--jam-color-outline-faint)',
                boxSizing: 'border-box'
            },
            components: methods.map((method) => ({
                type: 'label',
                cap: typeof method === 'string' ? method : `${method.visibility || '+'} ${method.name}`,
                style: { fontSize: '11.5px', lineHeight: `${_lineHeight - 2}px`, padding: '0', ...monoFont, whiteSpace: 'nowrap' }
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
            width: `${width}px`,
            height: `${_height}px`,
            ...(kind === 'interface' ? { borderStyle: 'dashed' } : {}),
            boxSizing: 'border-box',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
        },
        components: _components
    };
}

/** Hierarchical tree node card with explicit parentId and depth metadata. */
export function treeNodeCard({
    id,
    semId,
    label,
    kind = 'branch',
    parentId,
    depth = 0,
    left,
    top,
    width = 210,
    height = 76,
    detail = '',
    explanation,
    evidence,
    change,
    emphasis,
    className = 'tree-node'
}) {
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
            ...(kind === 'root' ? { boxShadow: 'inset 0 0 0 1.5px var(--jam-color-primary-default)' } : {}),
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '4px'
        },
        components: [
            { type: 'label', cap: kind.toUpperCase(), attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--jam-color-fg-muted)', padding: '0', ...baseFont } },
            { type: 'label', cap: label, style: { fontSize: '14px', fontWeight: 700, padding: '0', lineHeight: 1.25, ...baseFont } },
            ...(detail ? [{ type: 'label', cap: detail, attrs: { 'data-archify-detail': '' }, style: { fontSize: '11.5px', color: 'var(--jam-color-fg-subtle)', padding: '0', lineHeight: 1.3, ...baseFont } }] : [])
        ]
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
            borderTop: '1px solid var(--jam-color-outline-faint)',
            borderBottom: '1px solid var(--jam-color-outline-faint)',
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
export function timelineEventCard({
    id,
    semId,
    label,
    kind = 'milestone',
    at,
    lane,
    left,
    top,
    width = 200,
    height = 88,
    detail = '',
    explanation,
    evidence,
    change,
    emphasis,
    className = 'timeline-node'
}) {
    const _accent = kind === 'incident'
        ? 'var(--jam-color-quaternary-default)'
        : kind === 'release'
            ? 'var(--jam-color-secondary-default)'
            : kind === 'decision'
                ? 'var(--jam-color-tertiary-default)'
                : 'var(--jam-color-outline-subtle)';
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
            border: `1.5px solid ${_accent}`,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '3px'
        },
        components: [
            { type: 'label', cap: `${at} · ${kind.toUpperCase()}`, attrs: { 'data-archify-kicker': '' }, style: { fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--jam-color-fg-muted)', padding: '0', ...monoFont } },
            { type: 'label', cap: label, style: { fontSize: '13.5px', fontWeight: 700, padding: '0', lineHeight: 1.25, ...baseFont } },
            ...(detail ? [{ type: 'label', cap: detail, attrs: { 'data-archify-detail': '' }, style: { fontSize: '11px', color: 'var(--jam-color-fg-subtle)', padding: '0', lineHeight: 1.25, ...baseFont } }] : [])
        ]
    };
}

/** Waterfall shared millisecond axis + vertical gridlines. */
export function waterfallAxis({ id = 'waterfall-axis', left = 290, top = 74, width = 940, height = 430, totalMs = 500, stepMs = 100 }) {
    const _components = [];
    for (let ms = 0; ms <= totalMs; ms += stepMs) {
        const _x = Math.round((ms / totalMs) * width);
        _components.push(
            {
                type: 'label',
                cap: `${ms}ms`,
                style: {
                    position: 'absolute',
                    left: `${Math.max(0, _x - 16)}px`,
                    top: '0px',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--jam-color-fg-muted)',
                    padding: '0',
                    whiteSpace: 'nowrap',
                    ...monoFont
                }
            },
            {
                type: 'container',
                style: {
                    position: 'absolute',
                    left: `${_x}px`,
                    top: '20px',
                    width: '1px',
                    height: `${height - 20}px`,
                    background: 'var(--jam-color-outline-faint)'
                }
            }
        );
    }
    return {
        type: 'container',
        id,
        attrs: { 'data-archify-axis': 'waterfall' },
        style: { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, pointerEvents: 'none' },
        components: _components
    };
}

/** Waterfall span row (label column + proportional duration bar) emitting one semantic node on the span bar. */
export function waterfallSpanRow({
    id,
    semId,
    label,
    kind = 'span',
    startMs,
    durationMs,
    totalMs = 500,
    labelLeft = 40,
    axisLeft = 290,
    axisWidth = 940,
    top,
    height = 46,
    indent = 0,
    critical = false,
    detail = '',
    explanation,
    evidence,
    change,
    emphasis,
    className = 'waterfall-node'
}) {
    const _barLeft = axisLeft + Math.round((startMs / totalMs) * axisWidth);
    const _barWidth = Math.max(140, Math.round((durationMs / totalMs) * axisWidth));
    const _border = critical || kind === 'critical'
        ? 'var(--jam-color-quaternary-default)'
        : kind === 'database'
            ? 'var(--jam-color-primary-default)'
            : kind === 'cache'
                ? 'var(--jam-color-secondary-default)'
                : 'var(--jam-color-outline-subtle)';
    const _bg = critical || kind === 'critical'
        ? 'color-mix(in srgb, var(--jam-color-quaternary-default) 14%, var(--jam-color-surface-higher))'
        : 'var(--jam-color-surface-higher)';

    return [
        {
            type: 'label',
            id: `${id}-row-title`,
            cap: `${'  '.repeat(indent)}${label}`,
            style: {
                position: 'absolute',
                left: `${labelLeft}px`,
                top: `${top + 12}px`,
                width: `${axisLeft - labelLeft - 16}px`,
                fontSize: '12.5px',
                fontWeight: critical ? 700 : 600,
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
            styles: ['color.default', 'border(radius:s)', 'shadow.xs'],
            archify: {
                id: semId || id,
                label,
                kind: critical ? 'critical' : kind,
                startMs,
                durationMs,
                ...(explanation ? { explanation } : {}),
                ...(evidence ? { evidence } : {}),
                ...(change ? { change } : {}),
                ...(emphasis ? { emphasis } : {})
            },
            style: {
                position: 'absolute',
                left: `${_barLeft}px`,
                top: `${top}px`,
                width: `${_barWidth}px`,
                height: `${height}px`,
                padding: '6px 10px',
                border: `1.5px solid ${_border}`,
                borderRadius: '6px',
                background: _bg,
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '2px'
            },
            components: [
                {
                    type: 'label',
                    cap: `${startMs}–${startMs + durationMs}ms (${durationMs}ms)`,
                    style: { fontSize: '11px', fontWeight: 700, padding: '0', whiteSpace: 'nowrap', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }
                },
                ...(detail ? [{ type: 'label', cap: detail, attrs: { 'data-archify-detail': '' }, style: { fontSize: '10.5px', opacity: 0.72, padding: '0', whiteSpace: 'nowrap', ...baseFont } }] : [])
            ]
        }
    ];
}
