// PapayaPopup panel renderers, radar map (scoped AbortController), route picking/journey UI,
// separate SVG Light/Dark export rows, and bidirectional node outline rail.

import { presets, presetMeta, label, box, row, button, replace, roleLabel, formatProviderSourceUrl, menuSection, menuItem, kbdBadge } from './viewer-ui.mjs';
import { formatClassMethodSignature, formatWaterfallValue, formatWaterfallDuration, resolveWaterfallUnit } from './diagram-builders.mjs';

function listenScoped(target, signal, name, handler, options = {}) {
    target.addEventListener(name, handler, { ...options, signal });
}

export function renderPresetMenu(controller) {
    controller.panel(
        controller.w.preset,
        [
            menuSection(
                controller.w.preset,
                presets.map((preset) => {
                    const [_name, _hint] = presetMeta[preset]?.[controller.locale] || [preset, ''];
                    return menuItem({
                        title: _name,
                        hint: _hint,
                        active: controller.preset === preset,
                        action: () => {
                            controller.preset = preset;
                            controller.applyPreset();
                            controller.renderPanel();
                        },
                        attrs: { 'data-preset-option': preset }
                    });
                })
            )
        ],
        { width: '16.5rem', compact: true }
    );
}

export function renderChaptersMenu(controller) {
    const _chapters = controller.index.chapters;
    controller.panel(
        controller.w.chapters,
        [
            menuSection(
                controller.w.chapters,
                _chapters.map((chapter, i) =>
                    menuItem({
                        title: `${String(i + 1).padStart(2, '0')} ${chapter.label}`,
                        hint: chapter.note || `${chapter.stops.length} stops`,
                        active: i === controller.chapter,
                        action: () => controller.chooseChapter(i),
                        attrs: { 'data-chapter-option': chapter.id }
                    })
                )
            )
        ],
        { width: '21rem', compact: true }
    );
}

export function renderGuide(controller) {
    const _zh = controller.locale === 'zh-CN';
    const _quick = [
        ['01', controller.w.find, '/', () => controller.open('find')],
        ['02', controller.w.path, 'R', () => controller.open('path')],
        ['03', controller.w.lens, 'L', () => controller.open('lens')],
        ['04', controller.w.map, 'M', () => controller.open('map')],
        [
            '05',
            controller.w.outline,
            'O',
            () => {
                controller.close();
                controller.toggleOutline();
            }
        ],
        [
            '06',
            controller.w.fit,
            '0',
            () => {
                controller.close();
                controller.fit();
            }
        ]
    ];
    const _shortcutRows = [['P', _zh ? '播放 / 暂停导览' : 'Play / pause walkthrough'], ['[ / ]', _zh ? '切换上一章 / 下一章（关系模式下切换边）' : 'Prev / next chapter (or edge in relation)'], ['O', _zh ? '展开 / 折叠节点大纲侧栏' : 'Toggle node outline rail'], ['F', _zh ? '演示模式' : 'Presentation mode'], ...(controller.showPresetToggle ? [['S', _zh ? '切换画布风格' : 'Canvas preset menu']] : []), ...(controller.showThemeToggle ? [['T', _zh ? '切换深浅主题' : 'Toggle light / dark']] : []), ['E', _zh ? '导出菜单' : 'Export menu'], ['+ / −', _zh ? '放大 / 缩小' : 'Zoom in / out'], ['Esc', _zh ? '关闭弹窗 / 清除选择' : 'Close popup / clear selection']];
    controller.panel(controller.w.guide, [
        label(_zh ? '触控板滚动平移、捏合缩放；鼠标拖动平移、滚轮缩放（嵌入模式按住 ⌘/Ctrl 滚轮缩放）。' : 'Touchpad: scroll to pan, pinch to zoom. Mouse: drag to pan, wheel to zoom (hold ⌘/Ctrl when embedded).', { fontSize: '0.72rem', opacity: 0.78 }),
        menuSection(
            controller.w.quickActions,
            _quick.map(([num, title, key, action]) => {
                const _item = menuItem({ title: `${num}  ${title}`, badge: key, action });
                _item.style.padding = '0.28rem 0.5rem';
                return _item;
            })
        ),
        box([label(controller.w.shortcuts, { fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--jam-color-fg-muted)', padding: '0.125rem 0.25rem 0' }), ..._shortcutRows.map(([key, desc]) => row([label(desc, { fontSize: '0.72rem', flex: '1', opacity: 0.85 }), kbdBadge(key)], { justifyContent: 'space-between', flexWrap: 'nowrap', padding: '0.0625rem 0.25rem' }))], { gap: '0.125rem', borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-faint)', paddingTop: '0.3125rem' })
    ]);
}

export function renderFinder(controller) {
    controller.panel(controller.w.find, [
        {
            type: 'input-search',
            value: controller.query,
            placeholder: controller.w.search,
            attrs: { 'aria-label': controller.w.find },
            oninput() {
                controller.query = this.getContent();
                renderResults(controller);
            },
            onvaluechange() {
                controller.query = String(this.value ?? '');
                renderResults(controller);
            }
        },
        box([], { gap: '0.1875rem' }, { 'data-viewer-results': '' })
    ]);
    renderResults(controller);
}

export function renderResults(controller) {
    const _results = controller.popupContent?.querySelector('[data-viewer-results]');
    if (!_results) {
        return;
    }
    const _nodes = controller.index.search(controller.query);
    replace(
        _results,
        _nodes.length
            ? _nodes.map((node) =>
                  menuItem({
                      title: node.label,
                      hint: roleLabel(node.kind, controller.locale),
                      action: () => controller.focus(node.id),
                      attrs: { 'data-search-result': node.id }
                  })
              )
            : [label(controller.w.empty, { fontSize: '0.8125rem', opacity: 0.7, padding: '0.25rem 0.5rem' })]
    );
}

export function edgeButton(controller, edge) {
    return menuItem({
        title: `${controller.index.nodeById.get(edge.from).label} → ${controller.index.nodeById.get(edge.to).label}`,
        hint: edge.label || edge.id,
        action: () => controller.relationship(edge.id)
    });
}

function renderSourceRow(controller, source, ownerId) {
    const _repo = controller.diagram.repository;
    const _canOpenLocal = typeof controller.options.onOpenSource === 'function' || !controller.isStandalone;
    const _text = `${source.label ? source.label + ' · ' : ''}${source.path}${source.line ? ':' + source.line + (source.endLine ? '–' + source.endLine : '') : ''}`;
    const _href = formatProviderSourceUrl(_repo, source);
    if (_href) {
        return row([kbdBadge('SRC'), button(`${_text} ↗`, () => window.open(_href, '_blank', 'noopener,noreferrer'), { 'data-source-link': _href })], { gap: '0.375rem', flexWrap: 'nowrap' });
    }
    if (_canOpenLocal && source?.path) {
        return row([kbdBadge('SRC'), button(`${_text} ↗`, () => controller.openSourceEvidence(source, ownerId), { 'data-source-path': source.path, ...(source.line ? { 'data-source-line': String(source.line) } : {}), 'aria-label': `${controller.w.openInHost} · ${_text}` }, { textAlign: 'left', overflowWrap: 'anywhere', whiteSpace: 'normal', height: 'auto', minHeight: '1.625rem', padding: '0.1875rem 0.5rem' })], { gap: '0.375rem', flexWrap: 'nowrap' });
    }
    return row([kbdBadge('SRC'), label(_text, { fontSize: '0.75rem', overflowWrap: 'anywhere', flex: '1' })], { gap: '0.375rem', flexWrap: 'nowrap' });
}

export function renderPassport(controller) {
    const _id = controller.selection?.id;
    const _node = controller.index.nodeById.get(_id);
    if (!_node) {
        controller.close();
        return;
    }
    const _direct = controller.index.direct(_id);
    const _repo = controller.diagram.repository;
    const _canOpenLocal = typeof controller.options.onOpenSource === 'function' || !controller.isStandalone;
    const _treeHasChildren = controller.treeChildIds?.(_id)?.length > 0;
    const _treeCollapsed = controller.isBranchCollapsed?.(_id);

    const _timingBlocks = [];
    if (Number.isFinite(_node.startMs)) {
        const _wallTotal = Number.isFinite(_node.totalMs) && _node.totalMs > 0 ? _node.totalMs : controller.index.nodes.reduce((max, n) => Math.max(max, (Number(n.startMs) || 0) + (Number(n.durationMs) || 0)), 0);
        const _unit = resolveWaterfallUnit(_wallTotal || _node.startMs + (Number(_node.durationMs) || 0), _node.unit || 'auto');
        const _isOpen = Boolean(_node.open || _node.status === 'incomplete');
        const _durMs = Number.isFinite(_node.durationMs) ? Math.max(0, _node.durationMs) : 0;
        const _startText = formatWaterfallValue(_node.startMs, _unit);
        const _durText = formatWaterfallDuration(_durMs, _unit, { open: _isOpen, locale: controller.locale });
        const _rangeText = _isOpen ? `${_startText} → … · ${_durText}` : `${_startText} – ${formatWaterfallValue(_node.startMs + _durMs, _unit)} · ${_durText}`;
        const _shareText = !_isOpen && _wallTotal > 0 ? ` · ${((_durMs / _wallTotal) * 100).toFixed(1)}% ${controller.w.ofWall || 'of wall'}` : '';
        const _metaParts = [];
        if (_node.service) {
            _metaParts.push(`${controller.w.service || 'Service'}: ${_node.service}`);
        }
        if (_node.status) {
            _metaParts.push(`${controller.w.status || 'Status'}: ${_node.status}`);
        }
        _timingBlocks.push(
            box(
                [label(controller.w.timing || 'Timing', { fontSize: '0.75rem', fontWeight: 650 }), label(`${_rangeText}${_shareText}`, { fontSize: '0.75rem', fontFamily: 'var(--jam-typography-font-family-mono)' }), ...(_metaParts.length ? [label(_metaParts.join(' · '), { fontSize: '0.72rem', opacity: 0.82 })] : [])],
                {
                    padding: '0.5rem 0.625rem',
                    borderRadius: 'var(--jam-border-radius-m)',
                    border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                    background: 'var(--jam-color-surface-lower)',
                    gap: '0.1875rem'
                },
                { 'data-viewer-timing': '' }
            )
        );
    }
    const _timelineBlocks = [];
    if (_node.at !== undefined || _node.lane !== undefined) {
        const _parts = [_node.lane, _node.at !== undefined ? String(_node.at) : ''].filter(Boolean);
        if (_parts.length) {
            _timelineBlocks.push(label(_parts.join(' › '), { fontSize: '0.75rem', fontFamily: 'var(--jam-typography-font-family-mono)', opacity: 0.82 }));
        }
    }

    controller.panel(_node.label, [
        label(`${roleLabel(_node.kind, controller.locale)} · ${_node.id}${_node.change ? ` · ${roleLabel(_node.change, controller.locale)}` : ''}`, { fontSize: '0.75rem', opacity: 0.7 }),
        ..._timingBlocks,
        ..._timelineBlocks,
        ...(_node.detail ? [label(_node.detail, { fontSize: '0.8125rem' })] : []),
        ...(_node.explanation ? [box([label(controller.w.explain, { fontSize: '0.75rem', fontWeight: 650 }), label(_node.explanation, { fontSize: '0.8125rem', lineHeight: 1.55 })], { padding: '0.625rem 0.75rem', borderRadius: 'var(--jam-border-radius-m)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', background: 'var(--jam-color-surface-lower)', gap: '0.25rem' }, { 'data-viewer-explanation': '' })] : []),
        ...(Array.isArray(_node.attributes) && _node.attributes.length ? [label(controller.w.attributes, { fontSize: '0.75rem', fontWeight: 650 }), ..._node.attributes.map((attr) => label(typeof attr === 'string' ? attr : `${attr.name}: ${attr.type || ''}${attr.key ? ` [${Array.isArray(attr.key) ? attr.key.join(',') : attr.key}]` : ''}${attr.references ? ` → ${attr.references}` : ''}${attr.previousType ? ` (was ${attr.previousType})` : ''}`, { fontSize: '0.75rem', fontFamily: 'var(--jam-typography-font-family-mono)' }))] : []),
        ...(Array.isArray(_node.methods) && _node.methods.length ? [label(controller.w.methods, { fontSize: '0.75rem', fontWeight: 650 }), ..._node.methods.map((m) => label(formatClassMethodSignature(m), { fontSize: '0.75rem', fontFamily: 'var(--jam-typography-font-family-mono)' }))] : []),
        ...['context', 'tag', 'brand'].filter((key) => _node[key]).map((key) => label(`${controller.w[key]} · ${typeof _node[key] === 'string' ? _node[key] : _node[key].label || _node[key].name || JSON.stringify(_node[key])}`, { fontSize: '0.75rem', overflowWrap: 'anywhere' })),
        ...(_node.drilldowns?.length ? [label(controller.w.drilldown, { fontSize: '0.75rem', fontWeight: 650 }), ..._node.drilldowns.map((target) => button(`${target.label} ↗`, () => controller.navigateDrilldown(target), { ...(target.href ? { 'data-drilldown-href': target.href } : {}), ...(target.diagram ? { 'data-drilldown-diagram': target.diagram } : {}) }))] : []),
        ...(Array.isArray(_node.evidence) && _node.evidence.length ? [label(`${controller.w.evidence}${_repo?.linkMode === 'local-only' && !_canOpenLocal ? ` · ${controller.w.localOnly}` : ''}`, { fontSize: '0.75rem', fontWeight: 650 }), ..._node.evidence.map((source) => renderSourceRow(controller, source, _id))] : []),
        row([button(controller.w.upstream, () => controller.reach('upstream')), button(controller.w.downstream, () => controller.reach('downstream')), ...(_treeHasChildren ? [button(_treeCollapsed ? controller.w.expandBranch : controller.w.collapseBranch, () => controller.toggleBranch(_id))] : []), button(controller.w.copy, () => controller.copyLink())]),
        label(`${controller.w.relationships} · ${_direct.incoming.length} ← / ${_direct.outgoing.length} → / ${_direct.loops.length} ↺`, { fontSize: '0.75rem', fontWeight: 650 }),
        ..._direct.edges.map((edge) => edgeButton(controller, edge)),
        ...(controller.selection.type === 'reach' ? [label(`${controller.w.reach} · ${controller.selection.nodeIds.length} ${controller.w.selected}`, { fontSize: '0.75rem', fontWeight: 650 }), row(controller.selection.nodeIds.map((id) => button(controller.index.nodeById.get(id).label, () => controller.focus(id))))] : [])
    ]);
}

export function renderRelationship(controller) {
    const _edge = controller.index.edgeById.get(controller.selection?.id);
    if (!_edge) {
        controller.close();
        return;
    }
    const _edges = controller.index.edges;
    const _edgeIdx = _edges.findIndex((entry) => entry.id === _edge.id);
    const _payload = _edge.payload;
    const _payloadBlocks = [];
    if (_payload) {
        _payloadBlocks.push(label(`${controller.w.payload}${_payload.contentType ? ` · ${_payload.contentType}` : ''}`, { fontSize: '0.75rem', fontWeight: 650 }));
        if (_payload.summary) {
            _payloadBlocks.push(label(_payload.summary, { fontSize: '0.75rem', opacity: 0.82 }));
        }
        if (_payload.before !== undefined) {
            _payloadBlocks.push(label(`${controller.w.before}:\n${typeof _payload.before === 'string' ? _payload.before : JSON.stringify(_payload.before, null, 2)}`, { fontSize: '0.6875rem', fontFamily: 'var(--jam-typography-font-family-mono)', padding: '0.5rem', borderRadius: 'var(--jam-border-radius-s)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }));
        }
        if (_payload.after !== undefined) {
            _payloadBlocks.push(label(`${controller.w.after}:\n${typeof _payload.after === 'string' ? _payload.after : JSON.stringify(_payload.after, null, 2)}`, { fontSize: '0.6875rem', fontFamily: 'var(--jam-typography-font-family-mono)', padding: '0.5rem', borderRadius: 'var(--jam-border-radius-s)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }));
        }
        if (_payload.sample !== undefined) {
            _payloadBlocks.push(label(`${controller.w.sample}:\n${typeof _payload.sample === 'string' ? _payload.sample : JSON.stringify(_payload.sample, null, 2)}`, { fontSize: '0.6875rem', fontFamily: 'var(--jam-typography-font-family-mono)', padding: '0.5rem', borderRadius: 'var(--jam-border-radius-s)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }));
        }
    }
    const _citations = Array.isArray(_edge.citations) && _edge.citations.length ? _edge.citations : Array.isArray(_edge.evidence) && _edge.evidence.length ? _edge.evidence : [];
    const _citationBlocks = _citations.length ? [label(controller.w.citations || controller.w.evidence || 'Citations', { fontSize: '0.75rem', fontWeight: 650 }), ..._citations.map((source) => renderSourceRow(controller, source, _edge.id))] : [];
    controller.panel(_edge.label || _edge.id, [
        label(`${_edge.id}${_edge.change ? ` · ${roleLabel(_edge.change, controller.locale)}` : ''}${_edge.cardinality ? ` · ${_edge.cardinality}` : ''}${_edge.classification ? ` · ${_edge.classification}` : ''}${_edges.length > 1 ? ` · ${_edgeIdx + 1}/${_edges.length}` : ''}`, { fontSize: '0.75rem', opacity: 0.7 }),
        row([button(controller.index.nodeById.get(_edge.from).label, () => controller.focus(_edge.from)), label('→', { opacity: 0.6 }), button(controller.index.nodeById.get(_edge.to).label, () => controller.focus(_edge.to))]),
        ...(_edge.detail ? [label(_edge.detail, { fontSize: '0.8125rem' })] : []),
        ...(_edge.note && _edge.note !== _edge.detail ? [label(_edge.note, { fontSize: '0.78rem', opacity: 0.85 })] : []),
        ..._payloadBlocks,
        ..._citationBlocks,
        row([...(_edges.length > 1 ? [button('‹', () => controller.stepRelationship(-1), { 'aria-label': controller.w.previous, 'data-viewer-edge-prev': '' }), button('›', () => controller.stepRelationship(1), { 'aria-label': controller.w.next, 'data-viewer-edge-next': '' })] : []), button(`▶ ${controller.w.play}`, () => controller.playRelationship(_edge)), button(controller.w.copy, () => controller.copyLink())])
    ]);
}

export function renderLens(controller) {
    if (controller.diagram.type === 'sequence') {
        controller.panel(controller.w.lens, [label(controller.locale === 'zh-CN' ? '时序图的图例描述消息类型，不提供参与者角色筛选。' : 'Sequence legends describe message variants; participant role filtering is not available.', { fontSize: '0.8125rem' })]);
        return;
    }
    const _kinds = [...new Set(controller.index.nodes.map((node) => node.kind).filter(Boolean))];
    const _selection = controller.selection?.type === 'lens' ? controller.selection : null;
    controller.panel(controller.w.lens, [
        label(controller.locale === 'zh-CN' ? '选择一类查看相邻关系；选择两类只查看它们之间的直接连接。' : 'Choose one type for touching relationships, or two types for direct connections between them.', { fontSize: '0.75rem', opacity: 0.78 }),
        row(_kinds.map((kind) => button(roleLabel(kind, controller.locale), () => controller.toggleLens(kind), { 'aria-pressed': String(controller.lensKinds.includes(kind)) }))),
        ...(_selection ? [label(controller.locale === 'zh-CN' ? `${_selection.nodes.length} 个节点 · ${_selection.edges.length} 条关系` : `${_selection.nodes.length} nodes · ${_selection.edges.length} relationships`, { fontSize: '0.75rem', fontWeight: 650 }), ..._selection.directions.map((direction) => label(`${roleLabel(direction.from, controller.locale)} → ${roleLabel(direction.to, controller.locale)} · ${direction.count}`, { fontSize: '0.75rem', opacity: 0.8 })), ..._selection.edges.map((edge) => edgeButton(controller, edge)), button(controller.w.copy, () => controller.copyLink())] : []),
        button(controller.w.clear, () => {
            controller.clear();
            renderLens(controller);
        })
    ]);
}

export function renderRoute(controller) {
    const _route = controller.selection?.type === 'route' ? controller.selection : null;
    const _reachable = controller.routeSource ? controller.index.reach(controller.routeSource, 'downstream').nodeIds : [];
    const _stepIdx = _route && Number.isInteger(_route.stepIndex) ? _route.stepIndex : null;
    const _prompt = !controller.routeSource ? controller.w.fromPick : !_route ? controller.w.toPick : controller.w.routePick;
    controller.panel(controller.w.route, [
        label(_prompt, { fontSize: '0.75rem', opacity: 0.78 }),
        label(`${controller.w.source} · ${controller.routeSource ? controller.index.nodeById.get(controller.routeSource).label : '—'}`, { fontSize: '0.75rem', fontWeight: 650 }),
        row(controller.index.nodes.map((node) => button(node.label, () => controller.pickRouteSource(node.id), { 'aria-pressed': String(controller.routeSource === node.id), 'data-route-source': node.id }))),
        ...(controller.routeSource
            ? [
                  label(controller.w.target, { fontSize: '0.75rem', fontWeight: 650 }),
                  row(
                      _reachable
                          .filter((id) => id !== controller.routeSource)
                          .map((id) =>
                              button(controller.index.nodeById.get(id).label, () => controller.chooseRoute(controller.routeSource, id), {
                                  'aria-pressed': String(_route?.target === id),
                                  'data-route-target': id
                              })
                          )
                  )
              ]
            : []),
        ...(_route
            ? [
                  label(`${_route.nodeIds.map((id) => controller.index.nodeById.get(id).label).join(' → ')}`, { fontSize: '0.8125rem', fontWeight: 600 }),
                  row([button(`‹ ${controller.w.previous}`, () => controller.stepRouteJourney(-1), { 'data-route-journey-prev': '' }), button(controller.w.overview, () => controller.setRouteJourneyStep(null), { 'aria-pressed': String(_stepIdx === null), 'data-route-journey-overview': '' }), button(`${controller.w.next} ›`, () => controller.stepRouteJourney(1), { 'data-route-journey-next': '' })]),
                  row(_route.nodeIds.map((id, idx) => button(`${idx + 1}. ${controller.index.nodeById.get(id).label}`, () => controller.setRouteJourneyStep(idx), { 'aria-pressed': String(_stepIdx === idx), 'data-route-step': String(idx) }))),
                  ..._route.edges.map((edge) => edgeButton(controller, edge)),
                  row([
                      button(controller.playState === 'paused' ? controller.w.resume : controller.w.play, () => controller.playRoute()),
                      button(controller.w.pause, () => controller.pause()),
                      button(controller.w.replay, () => {
                          controller.stop();
                          controller.playRoute();
                      }),
                      button(controller.w.copy, () => controller.copyLink())
                  ])
              ]
            : controller.routeSource && _reachable.length <= 1
              ? [label(controller.w.noRoute, { fontSize: '0.8125rem' })]
              : []),
        button(controller.w.clear, () => {
            controller.clear();
            renderRoute(controller);
        })
    ]);
}

export function setupMap(controller) {
    controller.mapAbort?.abort();
    controller.mapAbort = null;
    const _map = controller.popupContent?.querySelector('[data-viewer-radar]');
    if (!_map) {
        return;
    }
    const _mapAbort = new AbortController();
    controller.mapAbort = _mapAbort;
    const _signal = _mapAbort.signal;
    const _locate = (event) => {
        controller.pause();
        const _rect = _map.getBoundingClientRect();
        pear.locate(controller.canvas, { x: Math.max(0, Math.min(1, (event.clientX - _rect.left) / _rect.width)) * controller.canvas.offsetWidth, y: Math.max(0, Math.min(1, (event.clientY - _rect.top) / _rect.height)) * controller.canvas.offsetHeight }, undefined, 0);
    };
    listenScoped(_map, _signal, 'pointerdown', (event) => {
        if (event.button === 0) {
            _map.setPointerCapture(event.pointerId);
            _locate(event);
        }
    });
    listenScoped(_map, _signal, 'pointermove', (event) => {
        if (_map.hasPointerCapture(event.pointerId)) {
            _locate(event);
        }
    });
    listenScoped(_map, _signal, 'pointerup', (event) => {
        if (_map.hasPointerCapture(event.pointerId)) {
            _map.releasePointerCapture(event.pointerId);
        }
    });
    listenScoped(_map, _signal, 'keydown', (event) => {
        const _delta = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -80], ArrowDown: [0, 80] }[event.key];
        const _visible = pear.getViewport(controller.canvas)?.visibleBounds;
        if (_delta && _visible) {
            event.preventDefault();
            controller.pause();
            pear.locate(controller.canvas, { x: _visible.left + _visible.width / 2 + _delta[0], y: _visible.top + _visible.height / 2 + _delta[1] }, undefined, 0);
        }
    });
}

export function renderMap(controller) {
    const _map = controller.popupContent?.querySelector('[data-viewer-radar]');
    if (!_map || !_map.clientWidth || !_map.clientHeight) {
        return;
    }
    const _canvasRect = controller.canvas.getBoundingClientRect();
    const _scale = _canvasRect.width / controller.canvas.offsetWidth;
    const _sx = _map.clientWidth / controller.canvas.offsetWidth;
    const _sy = _map.clientHeight / controller.canvas.offsetHeight;
    const _visible = pear.getViewport(controller.canvas)?.visibleBounds;
    replace(_map, [
        ...controller.index.nodes
            .filter((node) => !controller.isNodeHiddenByTree?.(node.id))
            .map((node) => {
                const _rect = controller.node(node.id).getBoundingClientRect();
                return box([], { position: 'absolute', left: `${((_rect.left - _canvasRect.left) / _scale) * _sx}px`, top: `${((_rect.top - _canvasRect.top) / _scale) * _sy}px`, width: `${(_rect.width / _scale) * _sx}px`, height: `${(_rect.height / _scale) * _sy}px`, borderRadius: 'var(--jam-border-radius-xxs)', background: 'var(--jam-color-fg-default)', opacity: 0.25, pointerEvents: 'none' });
            }),
        ...(_visible ? [box([], { position: 'absolute', left: `${_visible.left * _sx}px`, top: `${_visible.top * _sy}px`, width: `${_visible.width * _sx}px`, height: `${_visible.height * _sy}px`, border: 'var(--jam-border-width-s) solid var(--jam-color-fg-primary)', pointerEvents: 'none' }, { 'aria-label': controller.w.viewport })] : [])
    ]);
}

export function renderExport(controller) {
    const _zh = controller.locale === 'zh-CN';
    const _video = typeof MediaRecorder !== 'undefined' && ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].some((type) => MediaRecorder.isTypeSupported(type)) && !!HTMLCanvasElement.prototype.captureStream;
    const _steps = controller.recordingSteps();
    const _canCopy = Boolean(navigator.clipboard?.write && globalThis.ClipboardItem);
    const _hasSemantic = ['route', 'reach'].includes(controller.selection?.type);
    controller.panel(
        controller.w.export,
        [
            menuSection(controller.w.share, [menuItem({ title: controller.w.card, hint: _zh ? '1200×630 社交媒体卡片' : '1200×630 social preview card', action: () => controller.save('png', true) }), ...(_hasSemantic ? [menuItem({ title: _zh ? '路径 / 可达关系卡片' : 'Route / Reach Card', hint: _zh ? '仅突出当前选中路径' : 'Highlights active route or reach', action: () => controller.save('png', true, true) })] : []), menuItem({ title: controller.w.pngCopy, hint: _zh ? '复制完整图谱到剪贴板' : 'Copy full diagram to clipboard', disabled: !_canCopy, action: () => controller.copyPNG() }), menuItem({ title: _zh ? '复制分享卡片' : 'Copy Card', hint: _zh ? '复制 1200×630 卡片到剪贴板' : 'Copy 1200×630 card to clipboard', disabled: !_canCopy, action: () => controller.copyPNG(true) })]),
            box([], { height: 'var(--jam-border-width-xs)', background: 'var(--jam-color-outline-faint)', margin: '0.125rem 0' }),
            menuSection(controller.w.image, [menuItem({ title: 'PNG', hint: _zh ? '高清无损位图 · 含图例' : 'Lossless crisp raster with legend', action: () => controller.save('png') }), menuItem({ title: 'JPEG', hint: _zh ? '轻量压缩图片' : 'Compact photo-friendly export', action: () => controller.save('jpeg') }), menuItem({ title: 'WebP', hint: _zh ? '现代高压缩比位图' : 'Modern web-optimized raster', action: () => controller.save('webp') })]),
            box([], { height: 'var(--jam-border-width-xs)', background: 'var(--jam-color-outline-faint)', margin: '0.125rem 0' }),
            menuSection(controller.w.vectorMotion, [
                menuItem({ title: _zh ? 'SVG · 深浅双主题' : 'SVG · light + dark', hint: _zh ? '自适应系统深浅色矢量图' : 'Dual-theme responsive vector', action: () => controller.save('svg'), attrs: { 'data-export-format': 'svg' } }),
                menuItem({ title: controller.w.svgLight, hint: _zh ? '固定浅色主题矢量图' : 'Single-theme light vector', action: () => controller.save('svg-current', false, false, { darkMode: false, suffix: '-light', ext: 'svg' }), attrs: { 'data-export-format': 'svg-light' } }),
                menuItem({ title: controller.w.svgDark, hint: _zh ? '固定深色主题矢量图' : 'Single-theme dark vector', action: () => controller.save('svg-current', false, false, { darkMode: true, suffix: '-dark', ext: 'svg' }), attrs: { 'data-export-format': 'svg-dark' } }),
                menuItem({ title: 'WebM', hint: _steps ? (_zh ? '导览路径动画视频' : 'Animated walkthrough recording') : _zh ? '需要路径或章节才可录制' : 'Needs an active route or chapter', disabled: !_video || !_steps || controller.reduced?.matches, action: () => controller.save('webm'), attrs: { 'data-export-format': 'webm' } })
            ])
        ],
        { width: '17.5rem', compact: true }
    );
}

function buildTreeItems(nodes, activeIds, controller) {
    const _byId = new Map(nodes.map((node) => [node.id, node]));
    const _children = new Map();
    const _roots = [];
    for (const node of nodes) {
        if (node.parentId && _byId.has(node.parentId)) {
            if (!_children.has(node.parentId)) {
                _children.set(node.parentId, []);
            }
            _children.get(node.parentId).push(node);
        } else {
            _roots.push(node);
        }
    }
    const _rows = [];
    const _walk = (node, depth) => {
        const _kids = _children.get(node.id) || [];
        const _collapsed = controller.isBranchCollapsed?.(node.id);
        _rows.push(
            menuItem({
                title: `${'  '.repeat(depth)}${_kids.length ? (_collapsed ? '▸ ' : '▾ ') : '· '}${node.label}`,
                hint: roleLabel(node.kind, controller.locale),
                active: activeIds.has(node.id),
                action: () => controller.focus(node.id),
                attrs: { 'data-outline-node': node.id, ...(activeIds.has(node.id) ? { 'aria-current': 'true' } : {}) }
            })
        );
        for (const child of _kids) {
            _walk(child, depth + 1);
        }
    };
    for (const root of _roots) {
        _walk(root, 0);
    }
    return _rows;
}

export function renderOutline(controller) {
    const _host = controller.part('outline-body');
    if (!_host) {
        return;
    }
    const _activeIds = new Set(controller.selection?.nodeIds || []);
    const _nodes = controller.index.nodes;
    const _isTree = controller.diagram.type === 'tree' || _nodes.some((n) => n.parentId);
    const _items = _isTree
        ? buildTreeItems(_nodes, _activeIds, controller)
        : (() => {
              const _groups = new Map();
              for (const node of _nodes) {
                  const _key = node.domain || node.kind || 'node';
                  if (!_groups.has(_key)) {
                      _groups.set(_key, []);
                  }
                  _groups.get(_key).push(node);
              }
              return [..._groups.entries()].map(([groupKey, list]) =>
                  menuSection(
                      roleLabel(groupKey, controller.locale),
                      list.map((node) =>
                          menuItem({
                              title: node.label,
                              hint: node.tag || node.id,
                              active: _activeIds.has(node.id),
                              action: () => controller.focus(node.id),
                              attrs: { 'data-outline-node': node.id, ...activeIdsOr(activeIdsSet(_activeIds), node.id) }
                          })
                      )
                  )
              );
          })();
    replace(_host, _items.length ? _items : [label(controller.w.empty, { fontSize: '0.75rem', opacity: 0.7 })]);

    const _firstActive = _activeIds.values().next().value;
    if (_firstActive) {
        const _activeEl = _host.querySelector?.(`[data-outline-node="${CSS.escape(_firstActive)}"]`);
        _activeEl?.scrollIntoView?.({ block: 'nearest' });
    }
}

function activeIdsSet(set) {
    return set;
}

function activeIdsOr(set, id) {
    return set.has(id) ? { 'aria-current': 'true' } : {};
}
