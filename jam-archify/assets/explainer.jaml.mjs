import { createDiagramViewer } from './viewer.jaml.mjs';
import { nativeDefinition, label, box, row, button } from './viewer-ui.mjs';

export const EXPLAINER_STYLES = Object.freeze(['clean', 'editorial', 'product', 'swiss']);

const STYLE_TOKENS = {
    clean: {
        label: { en: 'Clean', 'zh-CN': '简约' },
        fontBody: 'var(--jam-typography-font-family-ui)',
        fontHead: 'var(--jam-typography-font-family-ui)',
        radius: 'var(--jam-border-radius-l)',
        heroBorder: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
        cardShadow: 'var(--jam-shadow-xs)',
        accent: 'var(--jam-color-primary-default)'
    },
    editorial: {
        label: { en: 'Editorial', 'zh-CN': '期刊' },
        fontBody: 'Georgia, "Times New Roman", "Songti SC", serif',
        fontHead: 'Georgia, "Times New Roman", "Songti SC", serif',
        radius: 'var(--jam-border-radius-xs)',
        heroBorder: 'var(--jam-border-width-s) solid var(--jam-color-fg-strong)',
        cardShadow: 'none',
        accent: 'var(--jam-color-tertiary-default)'
    },
    product: {
        label: { en: 'Product', 'zh-CN': '产品' },
        fontBody: 'var(--jam-typography-font-family-ui)',
        fontHead: 'var(--jam-typography-font-family-ui)',
        radius: 'var(--jam-border-radius-xl)',
        heroBorder: 'calc(var(--jam-border-width-xs) * 1.5) solid color-mix(in srgb, var(--jam-color-primary-default) 45%, var(--jam-color-outline-subtle))',
        cardShadow: 'var(--jam-shadow-m)',
        accent: 'var(--jam-color-primary-default)'
    },
    swiss: {
        label: { en: 'Swiss', 'zh-CN': '瑞士网格' },
        fontBody: 'var(--jam-typography-font-family-ui)',
        fontHead: 'var(--jam-typography-font-family-ui)',
        radius: '0px',
        heroBorder: 'var(--jam-border-width-m) solid var(--jam-color-fg-strong)',
        cardShadow: 'none',
        accent: 'var(--jam-color-quaternary-default)'
    }
};

const TONE_BADGES = {
    good: { color: 'success', fg: 'var(--jam-color-fg-primary)', bg: 'color-mix(in srgb, var(--jam-color-primary-default) 14%, transparent)', border: 'color-mix(in srgb, var(--jam-color-primary-default) 45%, transparent)' },
    caution: { color: 'warn', fg: 'var(--jam-color-fg-primary)', bg: 'color-mix(in srgb, var(--jam-color-primary-default) 14%, transparent)', border: 'color-mix(in srgb, var(--jam-color-primary-default) 45%, transparent)' },
    bad: { color: 'error', fg: 'var(--jam-color-fg-primary)', bg: 'color-mix(in srgb, var(--jam-color-primary-default) 14%, transparent)', border: 'color-mix(in srgb, var(--jam-color-primary-default) 45%, transparent)' }
};

function renderChartSvg(chart) {
    const _width = 560;
    const _height = 240;
    const _esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const _palette = ['var(--jam-color-primary-default)', 'var(--jam-color-secondary-default)', 'var(--jam-color-tertiary-default)', 'var(--jam-color-quaternary-default)', 'var(--jam-color-primary-strong)', 'var(--jam-color-secondary-strong)'];

    if (chart.chartType === 'pie') {
        const _total = chart.values.reduce((acc, v) => acc + Math.max(0, Number(v) || 0), 0) || 1;
        let _angle = -Math.PI / 2;
        const _cx = 110;
        const _cy = 120;
        const _r = 84;
        const _slices = [];
        const _legend = [];
        chart.labels.forEach((lbl, idx) => {
            const _val = Math.max(0, Number(chart.values[idx]) || 0);
            const _sweep = (_val / _total) * Math.PI * 2;
            const _end = _angle + _sweep;
            const _x1 = _cx + _r * Math.cos(_angle);
            const _y1 = _cy + _r * Math.sin(_angle);
            const _x2 = _cx + _r * Math.cos(_end);
            const _y2 = _cy + _r * Math.sin(_end);
            const _large = _sweep > Math.PI ? 1 : 0;
            const _color = _palette[idx % _palette.length];
            const _pct = Math.round((_val / _total) * 100);
            _slices.push(`<path d="M${_cx},${_cy} L${_x1.toFixed(1)},${_y1.toFixed(1)} A${_r},${_r} 0 ${_large},1 ${_x2.toFixed(1)},${_y2.toFixed(1)} Z" fill="${_color}" stroke="var(--jam-color-surface-default)" stroke-width="2"/>`);
            _legend.push(`<g transform="translate(230,${36 + idx * 28})"><rect width="12" height="12" rx="3" fill="${_color}"/><text x="20" y="10" font-size="12" fill="currentColor">${_esc(lbl)} · ${_esc(_val)}${_esc(chart.unit || '')} (${_pct}%)</text></g>`);
            _angle = _end;
        });
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${_width} ${_height}" style="width:100%;max-width:560px;height:auto;display:block;">${_slices.join('')}${_legend.join('')}</svg>`;
    }

    const _series = Array.isArray(chart.series) && chart.series.length ? chart.series : [{ name: chart.unit || 'Value', values: chart.values || [] }];
    const _allVals = _series.flatMap((s) => s.values.map((v) => Number(v) || 0));
    const _max = Math.max(1, chart.yMax || Math.max(..._allVals, 1));
    const _padL = 48;
    const _padR = 20;
    const _padT = 34;
    const _padB = 38;
    const _plotW = _width - _padL - _padR;
    const _plotH = _height - _padT - _padB;
    const _cats = chart.labels || [];
    const _groupW = _plotW / Math.max(1, _cats.length);
    const _parts = [];

    for (let g = 0; g <= 4; g++) {
        const _gy = _padT + (_plotH * g) / 4;
        const _gv = Math.round(_max * (1 - g / 4));
        _parts.push(`<line x1="${_padL}" y1="${_gy.toFixed(1)}" x2="${_width - _padR}" y2="${_gy.toFixed(1)}" stroke="currentColor" stroke-opacity="0.12"/>`);
        _parts.push(`<text x="${_padL - 8}" y="${(_gy + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="currentColor" opacity="0.65">${_gv}</text>`);
    }

    _series.forEach((serie, sIdx) => {
        const _color = _palette[sIdx % _palette.length];
        _parts.push(`<g transform="translate(${_padL + sIdx * 110},10)"><rect width="10" height="10" rx="2" fill="${_color}"/><text x="15" y="9" font-size="11" font-weight="600" fill="currentColor">${_esc(serie.name)}</text></g>`);
        if (chart.chartType === 'line') {
            const _pts = serie.values.map((v, cIdx) => {
                const _px = _padL + _groupW * (cIdx + 0.5);
                const _py = _padT + _plotH * (1 - Math.max(0, Number(v) || 0) / _max);
                return `${_px.toFixed(1)},${_py.toFixed(1)}`;
            });
            _parts.push(`<polyline fill="none" stroke="${_color}" stroke-width="2.5" points="${_pts.join(' ')}"/>`);
            serie.values.forEach((v, cIdx) => {
                const _px = _padL + _groupW * (cIdx + 0.5);
                const _py = _padT + _plotH * (1 - Math.max(0, Number(v) || 0) / _max);
                _parts.push(`<circle cx="${_px.toFixed(1)}" cy="${_py.toFixed(1)}" r="3.5" fill="${_color}"/>`);
            });
        } else {
            const _barW = Math.min(34, (_groupW * 0.72) / Math.max(1, _series.length));
            const _totalBarW = _barW * _series.length + 4 * (_series.length - 1);
            serie.values.forEach((v, cIdx) => {
                const _num = Math.max(0, Number(v) || 0);
                const _bh = (_num / _max) * _plotH;
                const _bx = _padL + _groupW * cIdx + (_groupW - _totalBarW) / 2 + sIdx * (_barW + 4);
                const _by = _padT + _plotH - _bh;
                _parts.push(`<rect x="${_bx.toFixed(1)}" y="${_by.toFixed(1)}" width="${_barW.toFixed(1)}" height="${Math.max(2, _bh).toFixed(1)}" rx="3" fill="${_color}"/>`);
                _parts.push(`<text x="${(_bx + _barW / 2).toFixed(1)}" y="${Math.max(14, _by - 4).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">${_esc(_num)}</text>`);
            });
        }
    });

    _cats.forEach((cat, cIdx) => {
        const _cx = _padL + _groupW * (cIdx + 0.5);
        _parts.push(`<text x="${_cx.toFixed(1)}" y="${_height - 12}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">${_esc(cat)}</text>`);
    });

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${_width} ${_height}" style="width:100%;max-width:560px;height:auto;display:block;">${_parts.join('')}</svg>`;
}

function renderCell(cell) {
    if (typeof cell === 'string') {
        return label(cell, { fontSize: '13px', lineHeight: 1.45 });
    }
    const _tone = TONE_BADGES[cell.badgeTone] || null;
    return row(
        [
            ...(cell.text ? [label(cell.text, { fontSize: '13px', lineHeight: 1.45 })] : []),
            ...(_tone
                ? [
                      {
                          ...label(cell.badgeText, {
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '999px',
                              color: _tone.fg,
                              background: _tone.bg,
                              border: `var(--jam-border-width-xs) solid ${_tone.border}`
                          }),
                          color: _tone.color
                      }
                  ]
                : [])
        ],
        { gap: '6px' }
    );
}

function buildBlockJaml(block, ctx) {
    switch (block.kind) {
        case 'prose':
            return label(block.text, { fontSize: '14px', lineHeight: 1.65 }, block.id ? { id: block.id, 'data-explainer-block': block.id } : {});

        case 'list':
            return box(
                block.items.map((item, idx) => label(`${block.ordered ? `${idx + 1}.` : '•'} ${item}`, { fontSize: '13.5px', lineHeight: 1.55 })),
                { gap: '6px' },
                block.id ? { id: block.id, 'data-explainer-block': block.id } : {}
            );

        case 'checklist':
            return box(
                block.items.map((item, idx) => {
                    const _key = `${ctx.docId}:${block.id || 'check'}:${idx}`;
                    return row(
                        [
                            {
                                type: 'checkbox',
                                attrs: { 'data-explainer-check': _key, 'aria-label': item.text },
                                checked: Boolean(item.checked)
                            },
                            label(item.text, { fontSize: '13.5px', lineHeight: 1.5, flex: '1' })
                        ],
                        { gap: '8px', alignItems: 'flex-start', flexWrap: 'nowrap' }
                    );
                }),
                { gap: '8px' },
                block.id ? { id: block.id, 'data-explainer-block': block.id } : {}
            );

        case 'callout': {
            const _calloutColor = block.level === 'warning' ? 'warn' : block.level === 'open-question' ? 'info' : undefined;
            const _tone = 'var(--jam-color-primary-default)';
            const _toneFg = 'var(--jam-color-fg-primary)';
            return {
                ...box(
                    [label(block.title || block.level.toUpperCase(), { fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: _toneFg }), ...block.paragraphs.map((p) => label(p, { fontSize: '13.5px', lineHeight: 1.6 }))],
                    {
                        padding: '12px 14px',
                        borderLeft: `var(--jam-border-width-m) solid ${_tone}`,
                        borderRadius: 'var(--jam-border-radius-s)',
                        background: `color-mix(in srgb, ${_tone} 9%, transparent)`,
                        gap: '6px'
                    },
                    block.id ? { id: block.id } : {}
                ),
                ...(_calloutColor ? { color: _calloutColor } : {})
            };
        }

        case 'facts':
            return box(
                block.rows.map(([k, v]) => row([label(k, { fontSize: '12px', fontWeight: 700, color: 'var(--jam-color-fg-muted)', minWidth: '130px' }), label(v, { fontSize: '13.5px', flex: '1' })], { justifyContent: 'space-between', padding: '6px 0', borderBottom: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)' })),
                { gap: '2px' },
                block.id ? { id: block.id } : {}
            );

        case 'metric': {
            const _ratio = block.value && block.limit && Number(block.limit) > 0 ? Math.min(100, Math.round((Number(block.value) / Number(block.limit)) * 100)) : null;
            return box(
                [
                    row([label(block.label, { fontSize: '12.5px', fontWeight: 700, color: 'var(--jam-color-fg-subtle)' }), label(`${block.value ?? ''}${block.unit ? ` ${block.unit}` : ''}${block.limit ? ` / ${block.limit}${block.unit ? ` ${block.unit}` : ''}` : ''}`, { fontSize: '18px', fontWeight: 800 })], { justifyContent: 'space-between' }),
                    ...(_ratio !== null
                        ? [
                              {
                                  type: 'container',
                                  style: { width: '100%', height: '8px', borderRadius: '999px', background: 'var(--jam-color-outline-faint)', overflow: 'hidden' },
                                  components: [{ type: 'container', style: { width: `${_ratio}%`, height: '100%', background: _ratio >= 90 ? 'var(--jam-color-quaternary-default)' : 'var(--jam-color-primary-default)' } }]
                              }
                          ]
                        : []),
                    ...(block.note ? [label(block.note, { fontSize: '12px', color: 'var(--jam-color-fg-muted)' })] : [])
                ],
                { padding: '12px 14px', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', borderRadius: 'var(--jam-border-radius-m)', background: 'var(--jam-color-surface-lower)', gap: '8px' },
                block.id ? { id: block.id } : {}
            );
        }

        case 'table':
            return box(
                [
                    row(
                        block.headers.map((h) => label(h, { fontSize: '12px', fontWeight: 700, flex: '1', minWidth: '90px', color: 'var(--jam-color-fg-subtle)' })),
                        { padding: '8px 10px', borderBottom: 'calc(var(--jam-border-width-xs) * 1.5) solid var(--jam-color-outline-subtle)', background: 'var(--jam-color-surface-lower)', flexWrap: 'nowrap', gap: '10px' }
                    ),
                    ...block.rows.map((cells) =>
                        row(
                            cells.map((cell) => box([renderCell(cell)], { flex: '1', minWidth: '90px', gap: '0' })),
                            { padding: '8px 10px', borderBottom: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)', flexWrap: 'nowrap', gap: '10px', alignItems: 'center' }
                        )
                    )
                ],
                { gap: '0', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', borderRadius: 'var(--jam-border-radius-m)', overflow: 'hidden' }
            );

        case 'code':
        case 'diff':
            return box(
                [
                    ...(block.title || block.language
                        ? [
                              row(
                                  [
                                      label(block.title || block.language || 'Code', { fontSize: '11.5px', fontWeight: 700, opacity: 0.72 }),
                                      button(
                                          ctx.isZh ? '复制' : 'Copy',
                                          function () {
                                              navigator.clipboard?.writeText(block.code).catch(() => {});
                                          },
                                          { 'jam-artifact-exclude': '' }
                                      )
                                  ],
                                  { justifyContent: 'space-between', padding: '6px 10px', borderBottom: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }
                              )
                          ]
                        : []),
                    {
                        type: 'label',
                        cap: block.code,
                        style: {
                            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                            fontSize: '12px',
                            lineHeight: 1.5,
                            whiteSpace: 'pre',
                            overflowX: 'auto',
                            padding: '10px 12px',
                            display: 'block'
                        }
                    }
                ],
                { border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', borderRadius: 'var(--jam-border-radius-m)', background: 'color-mix(in srgb, var(--jam-color-fg-default) 4%, transparent)', gap: '0', overflow: 'hidden' }
            );

        case 'chart': {
            const _svgMarkup = renderChartSvg(block);
            return box(
                [
                    ...(block.title ? [label(block.title, { fontSize: '13px', fontWeight: 700 })] : []),
                    {
                        type: 'container',
                        attrs: { 'data-explainer-chart': block.id || 'chart' },
                        style: { width: '100%', minHeight: '220px', overflow: 'hidden' },
                        onmount() {
                            this.innerHTML = _svgMarkup;
                        }
                    }
                ],
                { gap: '8px', padding: '10px 12px', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', borderRadius: 'var(--jam-border-radius-m)' }
            );
        }

        case 'diagram': {
            const _diagram = block.diagram;
            const _hydrate = (list, omitPanZoom = false) =>
                (Array.isArray(list) ? list : []).flatMap((entry) => {
                    if (entry && typeof entry === 'object' && Array.isArray(entry.path) && entry.path.length === 2) {
                        if (omitPanZoom && entry.path[0] === 'interact' && entry.path[1] === 'panNZoom') {
                            return [];
                        }
                        const _fn = globalThis.Styles?.[entry.path[0]]?.[entry.path[1]];
                        if (typeof _fn === 'function') {
                            return [_fn(entry.args)];
                        }
                    }
                    return [entry];
                });
            const _modalDiagram = {
                ..._diagram,
                canvas: { ..._diagram.canvas, styles: _hydrate(_diagram.canvas?.styles, false) }
            };
            const _inlineCanvas = {
                ..._diagram.canvas,
                styles: _hydrate(_diagram.canvas?.styles, true)
            };
            const _canvasWidth = parseFloat(_diagram.canvas?.style?.width || '760');
            const _canvasHeight = parseFloat(_diagram.canvas?.style?.height || '420');
            return box(
                [
                    row(
                        [
                            label(_diagram.label || _diagram.id, { fontSize: '13px', fontWeight: 700 }),
                            button(
                                ctx.isZh ? '全屏探索' : 'Explore',
                                function () {
                                    ctx.openDiagramModal?.(_modalDiagram);
                                },
                                { 'data-explainer-explore': _diagram.id, 'jam-artifact-exclude': '' }
                            )
                        ],
                        { justifyContent: 'space-between' }
                    ),
                    {
                        type: 'container',
                        attrs: { 'data-explainer-diagram-host': _diagram.id },
                        style: {
                            width: '100%',
                            minHeight: `${_canvasHeight + 18}px`,
                            overflowX: 'auto',
                            border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                            borderRadius: 'var(--jam-border-radius-m)',
                            padding: '8px',
                            boxSizing: 'border-box'
                        },
                        components: [
                            {
                                ...nativeDefinition(_inlineCanvas),
                                style: {
                                    ..._inlineCanvas.style,
                                    width: `${_canvasWidth}px`,
                                    height: `${_canvasHeight}px`,
                                    margin: '0 auto'
                                }
                            }
                        ]
                    }
                ],
                { gap: '8px' },
                { 'data-explainer-diagram-card': _diagram.id }
            );
        }

        case 'steps':
            return box(
                block.steps.map((step, idx) =>
                    box(
                        [
                            row(
                                [
                                    label(String(idx + 1), {
                                        fontSize: '11px',
                                        fontWeight: 800,
                                        width: '22px',
                                        height: '22px',
                                        lineHeight: '22px',
                                        textAlign: 'center',
                                        borderRadius: '999px',
                                        background: 'color-mix(in srgb, var(--jam-color-fg-default) 12%, transparent)',
                                        flex: 'none'
                                    }),
                                    label(step.title, { fontSize: '13.5px', fontWeight: 700, flex: '1' })
                                ],
                                { gap: '8px', flexWrap: 'nowrap' }
                            ),
                            ...(step.detail ? [label(step.detail, { fontSize: '13px', opacity: 0.82, paddingLeft: '30px', lineHeight: 1.5 })] : [])
                        ],
                        {
                            padding: '10px 12px',
                            borderRadius: 'var(--jam-border-radius-m)',
                            border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                            cursor: step.diagramId ? 'pointer' : 'default',
                            gap: '4px'
                        },
                        {
                            'data-explainer-step': step.id,
                            ...(step.diagramId ? { 'data-step-diagram': step.diagramId } : {}),
                            ...(step.node ? { 'data-step-node': step.node } : {}),
                            tabindex: step.diagramId ? '0' : undefined
                        }
                    )
                ),
                { gap: '8px' },
                block.id ? { id: block.id } : {}
            );

        default:
            return label('', { display: 'none' });
    }
}

/**
 * Create a self-contained native Jam-UI One-Page Explainer supporting 4 visual styles
 * (clean, editorial, product, swiss), dark/light toggle, sticky diagram + steps sync,
 * full-screen native Diagram Viewer exploration modal, and long-image PNG/WebP export.
 */
export function createExplainerPage(model) {
    const _locale = model.meta?.locale === 'zh-CN' ? 'zh-CN' : 'en';
    const _isZh = _locale === 'zh-CN';
    const _initialStyle = EXPLAINER_STYLES.includes(model.meta?.style) ? model.meta.style : 'clean';
    const _docId = model.id || 'explainer';

    const _ctx = {
        docId: _docId,
        isZh: _isZh,
        openDiagramModal: null
    };

    const _panelComponents = (model.panels || []).map((panel) => {
        const _hasDiagramAndSteps = panel.blocks.some((b) => b.kind === 'diagram') && panel.blocks.some((b) => b.kind === 'steps');
        const _span = _hasDiagramAndSteps ? 12 : Math.max(1, Math.min(12, panel.span || 12));

        let _body;
        if (_hasDiagramAndSteps) {
            const _diagramBlocks = panel.blocks.filter((b) => b.kind === 'diagram');
            const _otherBlocks = panel.blocks.filter((b) => b.kind !== 'diagram');
            _body = [
                {
                    type: 'container',
                    attrs: { 'data-explainer-split': '' },
                    style: {
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1.35fr) minmax(260px, 0.85fr)',
                        gap: '16px',
                        alignItems: 'start'
                    },
                    components: [
                        box(
                            _diagramBlocks.map((b) => buildBlockJaml(b, _ctx)),
                            { position: 'sticky', top: '16px', gap: '12px' }
                        ),
                        box(
                            _otherBlocks.map((b) => buildBlockJaml(b, _ctx)),
                            { gap: '10px' }
                        )
                    ]
                }
            ];
        } else {
            _body = panel.blocks.map((b) => buildBlockJaml(b, _ctx));
        }

        return box(
            [label(panel.title, { fontSize: '18px', fontWeight: 700, letterSpacing: '-0.01em' }), ..._body],
            {
                gridColumn: `span ${_span}`,
                padding: '18px 20px',
                borderRadius: 'var(--explainer-radius, var(--jam-border-radius-l))',
                border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                background: 'var(--jam-color-surface-higher)',
                boxShadow: 'var(--explainer-shadow, none)',
                gap: '12px',
                boxSizing: 'border-box'
            },
            { id: panel.id, 'data-explainer-panel': panel.id }
        );
    });

    const _sourcesFooter = Array.isArray(model.sources) && model.sources.length ? [box([label(_isZh ? '参考来源' : 'Sources', { fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--jam-color-fg-muted)' }), ...model.sources.map((src, idx) => label(`[${idx + 1}] ${src.title}${src.url ? ` — ${src.url}` : src.path ? ` — ${src.path}${src.lines ? `:${src.lines}` : ''}` : ''}`, { fontSize: '12.5px', color: 'var(--jam-color-fg-subtle)' }))], { padding: '14px 18px', borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', gap: '6px', marginTop: '8px' }, { 'data-explainer-sources': '' })] : [];

    const _sourceNum = new Map((model.sources || []).map((s, idx) => [s.id, idx + 1]));
    const _cleanInline = (text) =>
        String(text || '')
            .replace(/\[([^\]]*)\]\(source:([A-Za-z0-9_-]+)\)/g, (_, lbl, sid) => {
                const _n = _sourceNum.get(sid);
                return `${lbl}${_n ? ` [${_n}]` : ''}`;
            })
            .replace(/\*\*([^*]+)\*\*/g, '$1');

    return {
        type: 'container',
        id: `explainer-${_docId}`,
        styles: ['color.default', 'background.default'],
        attrs: { 'data-archify-explainer': _docId, 'data-explainer-style': _initialStyle, lang: _locale },
        style: {
            width: '100%',
            minHeight: '100vh',
            boxSizing: 'border-box',
            padding: '22px 26px 40px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            maxWidth: '1280px',
            margin: '0 auto',
            fontFamily: STYLE_TOKENS[_initialStyle].fontBody
        },
        components: [
            row(
                [
                    label(model.answer?.scope || (_isZh ? '一页读懂' : 'One-Page Explainer'), { fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--jam-color-fg-muted)' }),
                    row(
                        [
                            ...EXPLAINER_STYLES.map((styleKey) =>
                                button(
                                    STYLE_TOKENS[styleKey].label[_locale],
                                    function () {
                                        this.closest('[data-archify-explainer]')?.setExplainerStyle?.(styleKey);
                                    },
                                    { 'data-style-btn': styleKey, 'aria-pressed': String(styleKey === _initialStyle) }
                                )
                            ),
                            button(_isZh ? '深浅主题' : 'Theme', function () {
                                jam.setDarkMode(!jam.isDarkMode());
                            }),
                            button(_isZh ? '导出长图 PNG' : 'Export PNG', function () {
                                this.closest('[data-archify-explainer]')?.exportLongImage?.('png');
                            }),
                            button(_isZh ? '打印 / PDF' : 'Print / PDF', function () {
                                window.print();
                            })
                        ],
                        { gap: '6px' }
                    )
                ],
                { justifyContent: 'space-between', alignItems: 'center' },
                { 'data-explainer-toolbar': '', 'jam-artifact-exclude': '' }
            ),

            box(
                [
                    label(model.title, { fontSize: '28px', fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.02em' }),
                    label(_cleanInline(model.conclusion), { fontSize: '16px', lineHeight: 1.65, fontWeight: 500 }),
                    ...(Array.isArray(model.reasons) && model.reasons.length
                        ? [
                              box(
                                  model.reasons.map((reason) => label(`• ${_cleanInline(reason)}`, { fontSize: '14px', lineHeight: 1.55, color: 'var(--jam-color-fg-subtle)' })),
                                  { gap: '6px', paddingTop: '4px' }
                              )
                          ]
                        : [])
                ],
                {
                    padding: '22px 24px',
                    borderRadius: 'var(--explainer-radius, var(--jam-border-radius-l))',
                    border: STYLE_TOKENS[_initialStyle].heroBorder,
                    background: 'var(--jam-color-surface-higher)',
                    gap: '10px'
                },
                { 'data-explainer-hero': '' }
            ),

            {
                type: 'container',
                attrs: { 'data-explainer-board': '' },
                style: {
                    display: 'grid',
                    gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
                    gap: '16px',
                    width: '100%'
                },
                components: _panelComponents
            },
            ..._sourcesFooter,
            {
                type: 'container',
                attrs: { 'data-explainer-modal': '', hidden: 'true', 'jam-artifact-exclude': '' },
                style: {
                    position: 'fixed',
                    inset: '0',
                    zIndex: 999,
                    background: 'color-mix(in srgb, var(--jam-color-fg-strong) 55%, transparent)',
                    padding: '24px',
                    boxSizing: 'border-box',
                    display: 'none',
                    flexDirection: 'column'
                }
            }
        ],
        methods: {
            setExplainerStyle(styleKey) {
                const _tok = STYLE_TOKENS[styleKey];
                if (!_tok) {
                    return;
                }
                this.dataset.explainerStyle = styleKey;
                this.style.fontFamily = _tok.fontBody;
                this.style.setProperty('--explainer-radius', _tok.radius);
                this.style.setProperty('--explainer-shadow', _tok.cardShadow);
                const _hero = this.querySelector('[data-explainer-hero]');
                if (_hero) {
                    _hero.style.border = _tok.heroBorder;
                }
                for (const btn of this.querySelectorAll('[data-style-btn]')) {
                    btn.setAttribute('aria-pressed', String(btn.dataset.styleBtn === styleKey));
                }
            },
            async exportLongImage(format = 'png') {
                if (typeof jam?.captureArtifact !== 'function' || typeof jam?.exportArtifact !== 'function') {
                    return null;
                }
                const _snap = await jam.captureArtifact(this, { exclude: '[jam-artifact-exclude], [data-artifact-exclude]' });
                const _blob = await jam.exportArtifact(_snap, { format, background: getComputedStyle(this).backgroundColor });
                const _url = URL.createObjectURL(_blob);
                const _a = document.createElement('a');
                _a.href = _url;
                _a.download = `${_docId}.${format}`;
                _a.click();
                setTimeout(() => URL.revokeObjectURL(_url), 1000);
                return _blob;
            },
            getExplainerState() {
                return {
                    id: _docId,
                    style: this.dataset.explainerStyle,
                    panels: this.querySelectorAll('[data-explainer-panel]').length,
                    diagrams: this.querySelectorAll('[data-explainer-diagram-host]').length,
                    steps: this.querySelectorAll('[data-explainer-step]').length,
                    charts: this.querySelectorAll('[data-explainer-chart]').length
                };
            }
        },
        onmount() {
            this.setExplainerStyle(_initialStyle);
            const _root = this;
            const _modal = this.querySelector('[data-explainer-modal]');

            _ctx.openDiagramModal = (diagram) => {
                if (!_modal) {
                    return;
                }
                _modal.removeAttribute('hidden');
                _modal.style.display = 'flex';
                const _card = jame(
                    box(
                        [
                            row(
                                [
                                    label(diagram.label || diagram.id, { fontSize: '15px', fontWeight: 700 }),
                                    button(_isZh ? '关闭' : 'Close', () => {
                                        for (const c of [..._modal.children]) {
                                            c.destroy?.();
                                            c.remove();
                                        }
                                        _modal.setAttribute('hidden', 'true');
                                        _modal.style.display = 'none';
                                    })
                                ],
                                { justifyContent: 'space-between', padding: '10px 14px', borderBottom: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }
                            ),
                            createDiagramViewer({ id: `modal-${diagram.id}`, title: diagram.label || diagram.id, diagrams: [diagram], locale: _locale })
                        ],
                        {
                            width: '100%',
                            height: '100%',
                            borderRadius: 'var(--jam-border-radius-l)',
                            background: 'var(--jam-color-surface-default)',
                            overflow: 'auto',
                            gap: '0'
                        }
                    )
                );
                _modal.replaceChildren(_card);
            };

            const _highlightStep = (stepEl) => {
                const _diagId = stepEl.dataset.stepDiagram;
                const _nodeId = stepEl.dataset.stepNode;
                if (!_diagId) {
                    return;
                }
                const _host = _root.querySelector(`[data-explainer-diagram-host="${CSS.escape(_diagId)}"]`);
                if (!_host) {
                    return;
                }
                for (const node of _host.querySelectorAll('[data-archify-node]')) {
                    const _match = _nodeId && node.dataset.archifyNode === _nodeId;
                    node.style.outline = _match ? 'var(--jam-border-width-m) solid var(--jam-color-fg-default)' : '';
                    node.style.outlineOffset = _match ? 'var(--jam-border-width-m)' : '';
                    node.style.opacity = !_nodeId || _match ? '' : '0.42';
                }
            };

            this.addEventListener('click', (event) => {
                const _step = event.target?.closest?.('[data-explainer-step]');
                if (_step) {
                    _highlightStep(_step);
                }
            });

            // Restore and persist checklist state in localStorage.
            for (const cb of this.querySelectorAll('[data-explainer-check]')) {
                const _key = `jam-archify:check:${cb.dataset.explainerCheck}`;
                try {
                    const _saved = localStorage.getItem(_key);
                    if (_saved !== null) {
                        cb.checked = _saved === '1';
                    }
                } catch {
                    /* ignore */
                }
                cb.addEventListener('change', () => {
                    try {
                        localStorage.setItem(_key, cb.checked ? '1' : '0');
                    } catch {
                        /* ignore */
                    }
                });
            }
        }
    };
}
