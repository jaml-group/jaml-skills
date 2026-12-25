// Diagram-specific Live choreographies, Semantic Lens animated flow, and Hover Intent Trace.
// Lychee owns every path animation; this module schedules & cleans up handles without duplicating geometry.

export const STATIC_AMBIENT_TYPES = new Set(['erd', 'class', 'tree']);
export const AMBIENT_TIME_SCALE = 1 / 0.55;

function isEligibleEdge(canvas, edge) {
    if (!edge || edge.change === 'removed') {
        return false;
    }
    const _line = typeof lychee !== 'undefined' ? lychee.get(canvas, edge.id) : null;
    if (!_line || typeof _line.play !== 'function' || _line.isVisible === false) {
        return false;
    }
    return true;
}

export function planAmbientRelay(controller) {
    const _canvas = controller.canvas;
    const _edges = controller.index.edges;
    const _records = [];
    for (let i = 0; i < _edges.length; i++) {
        const _edge = _edges[i];
        if (!isEligibleEdge(_canvas, _edge)) {
            continue;
        }
        const _line = lychee.get(_canvas, _edge.id);
        let _len = 240;
        try {
            const _measured = _line.path?.getTotalLength?.();
            if (Number.isFinite(_measured) && _measured > 0) {
                _len = _measured;
            }
        } catch {}
        const _travel = Math.min(1050, Math.max(460, Math.round((_len / 340) * 1000)));
        _records.push({ index: i, edge: _edge, line: _line, from: _edge.from, to: _edge.to, travel: _travel, depart: 0 });
    }
    if (!_records.length) {
        return { records: [], cycle: 5400 };
    }
    const _handoff = 120;
    if (controller.diagram.type === 'sequence') {
        let _clock = 0;
        for (const rec of _records) {
            rec.depart = _clock;
            _clock += rec.travel + _handoff;
        }
    } else {
        const _arrive = new Map();
        const _seeded = new Set();
        const _targets = new Set(_records.filter((r) => r.from !== r.to).map((r) => r.to));
        const _seed = (id) => {
            if (!_arrive.has(id)) {
                _arrive.set(id, 0);
                _seeded.add(id);
            }
        };
        const _relax = () => {
            for (let pass = 0; pass < _records.length; pass++) {
                let _changed = false;
                for (const rec of _records) {
                    if (!_arrive.has(rec.from)) {
                        continue;
                    }
                    const _depart = _arrive.get(rec.from) + (_seeded.has(rec.from) ? 0 : _handoff);
                    const _land = _depart + rec.travel;
                    if (!_arrive.has(rec.to) || _land < _arrive.get(rec.to)) {
                        _arrive.set(rec.to, _land);
                        _changed = true;
                    }
                }
                if (!_changed) {
                    break;
                }
            }
        };
        for (const rec of _records) {
            if (!_targets.has(rec.from)) {
                _seed(rec.from);
            }
        }
        _relax();
        for (const rec of _records) {
            if (!_arrive.has(rec.from)) {
                _seed(rec.from);
                _relax();
            }
        }
        for (const rec of _records) {
            rec.depart = (_arrive.get(rec.from) ?? 0) + (_seeded.has(rec.from) ? 0 : _handoff);
        }
    }
    let _span = _records.reduce((max, rec) => Math.max(max, rec.depart + rec.travel), 0);
    const _maxSpan = 5200;
    if (_span > _maxSpan) {
        const _scale = _maxSpan / _span;
        for (const rec of _records) {
            rec.depart = Math.round(rec.depart * _scale);
            rec.travel = Math.max(320, Math.round(rec.travel * _scale));
        }
        _span = _maxSpan;
    }
    const _cycle = Math.max(5400, Math.round(_span + 1200));
    return {
        records: _records.map((rec) => ({
            ...rec,
            depart: Math.round(rec.depart * AMBIENT_TIME_SCALE),
            travel: Math.round(rec.travel * AMBIENT_TIME_SCALE)
        })),
        cycle: Math.round(_cycle * AMBIENT_TIME_SCALE)
    };
}

export function stopAmbientChoreography(controller) {
    controller.ambientGen = (controller.ambientGen || 0) + 1;
    controller.ambientKey = null;
    for (const handle of controller.ambientHandles || []) {
        handle?.cancel?.();
    }
    controller.ambientHandles = [];
    if (controller.choreoTimers) {
        for (const timer of controller.choreoTimers) {
            clearTimeout(timer);
        }
        controller.choreoTimers.clear();
    }
    if (controller.choreoFrame) {
        cancelAnimationFrame(controller.choreoFrame);
        controller.choreoFrame = 0;
    }
    if (controller.choreoPlayhead) {
        controller.choreoPlayhead.remove();
        controller.choreoPlayhead = null;
    }
    if (controller.choreoCleanups) {
        for (const fn of controller.choreoCleanups) {
            try {
                fn();
            } catch {}
        }
        controller.choreoCleanups = [];
    }
    const _canvas = controller.canvas;
    if (_canvas?.querySelectorAll) {
        for (const el of _canvas.querySelectorAll('[data-archify-choreo-active]')) {
            el.removeAttribute('data-archify-choreo-active');
        }
    }
}

function startLifecycleWalk(controller, gen) {
    const _canvas = controller.canvas;
    const _edges = controller.index.edges.filter((edge) => isEligibleEdge(_canvas, edge));
    if (!_edges.length) {
        return;
    }
    controller.choreoTimers = controller.choreoTimers || new Set();
    const _wait = (ms) =>
        new Promise((resolve) => {
            const _id = setTimeout(() => {
                controller.choreoTimers.delete(_id);
                resolve();
            }, ms);
            controller.choreoTimers.add(_id);
        });
    const _setActiveNode = (nodeId) => {
        if (_canvas?.querySelectorAll) {
            for (const el of _canvas.querySelectorAll('[data-archify-choreo-active]')) {
                el.removeAttribute('data-archify-choreo-active');
            }
        }
        const _el = nodeId ? controller.node(nodeId) : null;
        if (_el) {
            _el.setAttribute('data-archify-choreo-active', 'true');
        }
    };
    const _loop = async () => {
        let _idx = 0;
        while (controller.ambientGen === gen && !controller.disposed) {
            const _edge = _edges[_idx % _edges.length];
            _idx++;
            const _line = lychee.get(_canvas, _edge.id);
            if (!_line || _line.isVisible === false) {
                await _wait(400);
                continue;
            }
            _setActiveNode(_edge.from);
            await _wait(320);
            if (controller.ambientGen !== gen || controller.disposed) {
                return;
            }
            try {
                const _handle = _line.play({
                    effect: 'comet',
                    duration: Math.round(820 * AMBIENT_TIME_SCALE),
                    easing: 'easeInOut',
                    glow: true,
                    arrivalPulse: true,
                    targetImpact: true
                });
                controller.ambientHandles = [_handle];
                const _res = await _handle.finished;
                if (controller.ambientGen !== gen || controller.disposed || _res !== 'finished') {
                    return;
                }
            } catch {
                return;
            }
            _setActiveNode(_edge.to);
            await _wait(680);
        }
    };
    void _loop();
}

function startDataflowStream(controller) {
    const _canvas = controller.canvas;
    const _edges = controller.index.edges.filter((edge) => isEligibleEdge(_canvas, edge));
    for (let i = 0; i < _edges.length; i++) {
        const _line = lychee.get(_canvas, _edges[i].id);
        try {
            const _handle = _line.play({
                effect: 'packet',
                count: 3,
                loop: true,
                duration: Math.round(2200 * AMBIENT_TIME_SCALE),
                phase: (i * 0.17) % 1,
                glow: true
            });
            controller.ambientHandles.push(_handle);
        } catch {}
    }
}

function startTimelineSweep(controller, gen) {
    const _canvas = controller.canvas;
    if (!_canvas?.ownerDocument) {
        return;
    }
    const _axis = _canvas.querySelector?.('[data-archify-axis="timeline"]');
    const _left = _axis ? _axis.offsetLeft : 40;
    const _width = _axis ? _axis.offsetWidth : Math.max(200, (_canvas.offsetWidth || 800) - 80);
    const _top = _axis ? _axis.offsetTop : 40;
    const _height = Math.max(120, (_canvas.offsetHeight || 400) - _top - 24);
    const _playhead = _canvas.ownerDocument.createElement('div');
    _playhead.setAttribute('data-archify-playhead', '');
    _playhead.setAttribute('jam-artifact-exclude', '');
    _playhead.setAttribute('aria-hidden', 'true');
    Object.assign(_playhead.style, {
        position: 'absolute',
        left: `${_left}px`,
        top: `${_top}px`,
        width: '0.125rem',
        height: `${_height}px`,
        background: 'var(--jam-color-fg-primary)',
        boxShadow: '0 0 0.5rem color-mix(in srgb, var(--jam-color-fg-primary) 55%, transparent)',
        opacity: '0.72',
        pointerEvents: 'none',
        zIndex: '5',
        transform: 'translateX(0px)'
    });
    _canvas.appendChild(_playhead);
    controller.choreoPlayhead = _playhead;

    const _cards = controller.index.nodes
        .map((node) => {
            const _el = controller.node(node.id);
            return _el ? { el: _el, x: _el.offsetLeft + _el.offsetWidth / 2 } : null;
        })
        .filter(Boolean);
    const _duration = Math.round(5600 * AMBIENT_TIME_SCALE);
    const _start = performance.now();
    const _tick = (now) => {
        if (controller.ambientGen !== gen || controller.disposed) {
            return;
        }
        const _p = ((now - _start) % _duration) / _duration;
        const _x = _p * _width;
        _playhead.style.transform = `translateX(${_x.toFixed(1)}px)`;
        const _absX = _left + _x;
        for (const card of _cards) {
            const _near = Math.abs(card.x - _absX) < Math.max(48, _width * 0.08);
            if (_near) {
                card.el.setAttribute('data-archify-choreo-active', 'true');
            } else {
                card.el.removeAttribute('data-archify-choreo-active');
            }
        }
        controller.choreoFrame = requestAnimationFrame(_tick);
    };
    controller.choreoFrame = requestAnimationFrame(_tick);
}

function startWaterfallReplay(controller, gen) {
    const _bars = controller.index.nodes
        .filter((node) => Number.isFinite(node.startMs) && Number.isFinite(node.durationMs) && node.durationMs > 0)
        .map((node) => {
            const _nodeEl = controller.node(node.id);
            if (!_nodeEl) {
                return null;
            }
            const _el = _nodeEl.hasAttribute?.('data-waterfall-bar') ? _nodeEl : _nodeEl.querySelector?.('[data-waterfall-bar]') || _nodeEl;
            return {
                el: _el,
                startMs: node.startMs,
                durationMs: node.durationMs,
                prevTransform: _el.style.transform,
                prevOrigin: _el.style.transformOrigin
            };
        })
        .filter(Boolean);
    if (!_bars.length) {
        return;
    }
    const _maxEnd = Math.max(..._bars.map((b) => b.startMs + b.durationMs), 1);
    for (const bar of _bars) {
        bar.el.style.transformOrigin = 'left center';
    }
    controller.choreoCleanups = controller.choreoCleanups || [];
    controller.choreoCleanups.push(() => {
        for (const bar of _bars) {
            bar.el.style.transform = bar.prevTransform;
            bar.el.style.transformOrigin = bar.prevOrigin;
        }
    });

    const _sweepMs = Math.round(3400 * AMBIENT_TIME_SCALE);
    const _holdMs = Math.round(1200 * AMBIENT_TIME_SCALE);
    const _cycleMs = _sweepMs + _holdMs;
    const _start = performance.now();
    const _tick = (now) => {
        if (controller.ambientGen !== gen || controller.disposed) {
            return;
        }
        const _elapsed = (now - _start) % _cycleMs;
        const _cursorMs = Math.min(_maxEnd, (_elapsed / _sweepMs) * _maxEnd);
        for (const bar of _bars) {
            const _ratio = Math.max(0, Math.min(1, (_cursorMs - bar.startMs) / bar.durationMs));
            bar.el.style.transform = _ratio >= 0.999 ? bar.prevTransform || '' : `scaleX(${Math.max(0.02, _ratio).toFixed(3)})`;
        }
        controller.choreoFrame = requestAnimationFrame(_tick);
    };
    controller.choreoFrame = requestAnimationFrame(_tick);
}

export function syncAmbientChoreography(controller) {
    const _baseEligible = controller.motion && !controller.embedStatic && !controller.reduced?.matches && !document.hidden && controller.playState === 'idle' && !controller.disposed;
    if (!_baseEligible) {
        stopAmbientChoreography(controller);
        return;
    }

    // #6 Semantic Lens Animated Flow: run looped 'flow' on matched lens edgeIds when Live.
    if (controller.selection?.type === 'lens') {
        const _canvas = controller.canvas;
        const _edgeIds = (controller.selection.edgeIds || []).filter((id) => isEligibleEdge(_canvas, controller.index.edgeById.get(id)));
        const _key = `lens:${controller.diagram.id}:${_edgeIds.join(',')}`;
        if (controller.ambientKey === _key && controller.ambientHandles.some((h) => h && h.state === 'running')) {
            return;
        }
        stopAmbientChoreography(controller);
        if (!_edgeIds.length) {
            return;
        }
        controller.ambientKey = _key;
        for (const edgeId of _edgeIds) {
            const _line = lychee.get(_canvas, edgeId);
            try {
                const _handle = _line.play({
                    effect: 'flow',
                    loop: true,
                    duration: 1400,
                    glow: true
                });
                controller.ambientHandles.push(_handle);
            } catch {}
        }
        return;
    }

    if (controller.selection) {
        stopAmbientChoreography(controller);
        return;
    }

    const _type = controller.diagram.type || 'architecture';
    // Strict SKILL.md:24 compliance: no ambient motion on static structural types (erd / class / tree).
    if (STATIC_AMBIENT_TYPES.has(_type)) {
        stopAmbientChoreography(controller);
        return;
    }

    const _key = `ambient:${controller.diagram.id}:${_type}`;
    if (controller.ambientKey === _key && (controller.ambientHandles.some((h) => h && h.state === 'running') || controller.choreoFrame || controller.choreoTimers?.size)) {
        return;
    }

    stopAmbientChoreography(controller);
    const _gen = controller.ambientGen;
    controller.ambientKey = _key;

    if (_type === 'lifecycle') {
        startLifecycleWalk(controller, _gen);
        return;
    }
    if (_type === 'dataflow') {
        startDataflowStream(controller);
        return;
    }
    if (_type === 'timeline') {
        startTimelineSweep(controller, _gen);
        return;
    }
    if (_type === 'waterfall') {
        startWaterfallReplay(controller, _gen);
        return;
    }

    if (!controller.index.edges.length) {
        return;
    }
    const { records: _records, cycle: _cycle } = planAmbientRelay(controller);
    for (const rec of _records) {
        try {
            const _handle = rec.line.play({
                effect: 'comet',
                loop: true,
                duration: rec.travel,
                delay: rec.depart,
                cycleDuration: _cycle,
                glow: true,
                arrivalPulse: true,
                targetImpact: true
            });
            controller.ambientHandles.push(_handle);
        } catch {}
    }
}

export function cancelHoverTrace(controller, rearmAmbient = false) {
    if (controller.hoverTraceTimer) {
        clearTimeout(controller.hoverTraceTimer);
        controller.hoverTraceTimer = 0;
    }
    for (const handle of controller.hoverTraceHandles || []) {
        handle?.cancel?.();
    }
    controller.hoverTraceHandles = [];
    controller.hoverTraceNodeId = null;
    if (rearmAmbient && !controller.disposed) {
        // Re-arm Live ambient relay after single-slot LycheeLine hover pulses exit.
        controller.ambientKey = null;
        syncAmbientChoreography(controller);
    }
}

export function scheduleHoverTrace(controller, nodeId) {
    cancelHoverTrace(controller, false);
    if (!nodeId || !controller.motion || controller.embedStatic || controller.reduced?.matches || document.hidden || controller.selection || controller.playState !== 'idle' || controller.disposed) {
        return;
    }
    if (typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches === false) {
        return;
    }
    controller.hoverTraceNodeId = nodeId;
    controller.hoverTraceTimer = setTimeout(() => {
        controller.hoverTraceTimer = 0;
        if (controller.hoverTraceNodeId !== nodeId || !controller.motion || controller.embedStatic || controller.reduced?.matches || document.hidden || controller.selection || controller.playState !== 'idle' || controller.disposed) {
            return;
        }
        const _canvas = controller.canvas;
        const _facts = controller.index.direct(nodeId);
        const _handles = [];
        for (const edge of _facts.edges) {
            if (!isEligibleEdge(_canvas, edge)) {
                continue;
            }
            const _line = lychee.get(_canvas, edge.id);
            try {
                // Always pulse along authored direction ('normal').
                const _handle = _line.play({
                    effect: 'packet',
                    direction: 'normal',
                    duration: 720,
                    easing: 'easeOut',
                    glow: true
                });
                _handles.push(_handle);
            } catch {}
        }
        controller.hoverTraceHandles = _handles;
    }, 90);
}
