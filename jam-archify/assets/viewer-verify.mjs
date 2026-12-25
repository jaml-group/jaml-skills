// Verification helpers for live export integrity and cross-diagram geometry inspection.

export async function verifyViewerInstance(controller, formats = ['png', 'jpeg', 'webp', 'svg', 'card']) {
    await controller.ready;
    await new Promise(requestAnimationFrame);
    const _before = JSON.stringify(controller.snapshot());
    const _theme = jam.isDarkMode();
    const _privateBefore = document.querySelectorAll('[id^="archify-export-"]').length;
    const _formats = {};
    for (const format of formats) {
        const _isCard = ['card', 'semantic-card'].includes(format);
        const _blob = await controller.encode(_isCard ? 'png' : format, _isCard, format === 'semantic-card');
        if (_blob.size < 500) {
            throw new Error(`Empty ${format} export`);
        }
        const _bytes = await _blob.arrayBuffer();
        const _hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', _bytes))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
        _formats[format] = { bytes: _blob.size, type: _blob.type, sha256: _hash };
        if (format === 'webm') {
            const _video = document.createElement('video');
            const _url = URL.createObjectURL(_blob);
            try {
                await new Promise((resolve, reject) => {
                    const _timer = setTimeout(() => reject(new Error('Video decode timed out.')), 10000);
                    _video.onloadeddata = () => {
                        clearTimeout(_timer);
                        resolve();
                    };
                    _video.onerror = () => {
                        clearTimeout(_timer);
                        reject(new Error('Video decode failed.'));
                    };
                    _video.src = _url;
                    _video.load();
                });
                _formats[format].dimensions = [_video.videoWidth, _video.videoHeight];
                const _samples = document.createElement('canvas');
                _samples.width = 320;
                _samples.height = Math.round((320 * _video.videoHeight) / _video.videoWidth);
                const _context = _samples.getContext('2d', { willReadFrequently: true });
                const _hashes = [];
                try {
                    for (const time of [0.15, 0.45, 0.85, 1.25]) {
                        await new Promise((resolve, reject) => {
                            const _timer = setTimeout(() => reject(new Error('Video frame seeking timed out.')), 5000);
                            _video.onseeked = () => {
                                clearTimeout(_timer);
                                resolve();
                            };
                            _video.currentTime = time;
                        });
                        _context.drawImage(_video, 0, 0, _samples.width, _samples.height);
                        const _pixels = _context.getImageData(0, 0, _samples.width, _samples.height).data;
                        _hashes.push([...new Uint8Array(await crypto.subtle.digest('SHA-256', _pixels))].map((byte) => byte.toString(16).padStart(2, '0')).join(''));
                    }
                } finally {
                    _samples.width = _samples.height = 0;
                }
                _formats[format].distinctFrames = new Set(_hashes).size;
                const _moving = controller.recordingSteps()?.some((step) => !Array.isArray(step) || step.length > 0);
                if (_moving && _formats[format].distinctFrames < 2) {
                    throw new Error('The decoded recording does not show distinct motion frames.');
                }
            } finally {
                _video.removeAttribute('src');
                _video.load();
                URL.revokeObjectURL(_url);
            }
        } else {
            const _image = new Image();
            const _url = URL.createObjectURL(_blob);
            try {
                _image.src = _url;
                await _image.decode();
                _formats[format].dimensions = [_image.naturalWidth, _image.naturalHeight];
            } finally {
                URL.revokeObjectURL(_url);
            }
            const _expected = _isCard ? [1200, 630] : [controller.canvas.offsetWidth, controller.canvas.offsetHeight];
            if (String(_formats[format].dimensions) !== String(_expected)) {
                throw new Error(`Wrong ${format} dimensions.`);
            }
            if (format === 'svg') {
                const _text = await _blob.text();
                const _xml = new DOMParser().parseFromString(_text, 'image/svg+xml');
                const _backgrounds = [..._xml.querySelectorAll('foreignObject')].map((element) => element.firstElementChild?.style?.backgroundColor);
                _formats[format].distinctThemes = _backgrounds.length === 2 && !!_backgrounds[0] && _backgrounds[0] !== _backgrounds[1];
                if (!_formats[format].distinctThemes) {
                    throw new Error('Dual-theme SVG branches do not retain distinct theme surfaces.');
                }
                if (!_text.includes('@media(prefers-color-scheme:dark)')) {
                    throw new Error('Missing dual-theme SVG selector.');
                }
            }
        }
    }
    if (_before !== JSON.stringify(controller.snapshot()) || jam.isDarkMode() !== _theme) {
        throw new Error('Private export mutated the live viewer.');
    }
    if (document.querySelectorAll('[id^="archify-export-"]').length !== _privateBefore) {
        throw new Error('Private export leaked native elements.');
    }
    const _geometry = controller.diagram.index.edges.length === 0 ? { status: 'not-applicable', complete: true, diagnostics: [] } : lychee.inspect(controller.canvas);
    return { state: controller.snapshot(), formats: _formats, bounds: [controller.canvas.offsetWidth, controller.canvas.offsetHeight], geometry: _geometry, cameraHooks: controller.restoreInput.length };
}

function isExcludedOrHidden(el, canvas) {
    let _cur = el;
    while (_cur && _cur !== canvas) {
        if (_cur.hasAttribute?.('jam-artifact-exclude') || _cur.hasAttribute?.('data-artifact-exclude') || _cur.getAttribute?.('data-archify-collapsed-descendant') === 'true' || _cur.hasAttribute?.('data-viewer-legend')) {
            return true;
        }
        const _cs = getComputedStyle(_cur);
        if (_cs.display === 'none' || _cs.visibility === 'hidden') {
            return true;
        }
        _cur = _cur.parentElement;
    }
    return false;
}

function rectsOverlapHorizontally(a, b, tolerance = 1) {
    return a.right > b.left + tolerance && b.right > a.left + tolerance && a.bottom > b.top + tolerance && b.bottom > a.top + tolerance;
}

export async function verifyViewerDiagrams(controller) {
    await controller.ready;
    const _results = [];
    const _original = controller.diagram.id;
    try {
        for (const diagram of controller.options.diagrams) {
            await controller.showDiagram(diagram.id);
            await controller.fit();
            await new Promise(requestAnimationFrame);
            await new Promise(requestAnimationFrame);
            const _canvas = controller.canvas;
            const _canvasRect = _canvas.getBoundingClientRect();
            const _viewport = controller.part('viewport').getBoundingClientRect();
            const _nodes = [..._canvas.querySelectorAll('[data-archify-node]')].filter((el) => !isExcludedOrHidden(el, _canvas));
            const _outside = _nodes
                .filter((node) => {
                    const _rect = node.getBoundingClientRect();
                    return _rect.left < _viewport.left - 1 || _rect.top < _viewport.top - 1 || _rect.right > _viewport.right + 1 || _rect.bottom > _viewport.bottom + 1;
                })
                .map((node) => node.id);

            // Check ALL visible positioned canvas children (nodes, row titles, external durations, axis ticks, headers, edge labels) against canvasRect.
            const _boundTargets = new Set(_nodes);
            for (const el of _canvas.querySelectorAll('[data-waterfall-duration], [data-waterfall-title], [id$="-row-title"], [data-archify-axis-tick], [data-archify-header], :scope > jam-label, :scope > jam-container')) {
                if (!isExcludedOrHidden(el, _canvas)) {
                    _boundTargets.add(el);
                }
            }
            for (const edge of diagram.index.edges) {
                const _lbl = controller.edgeLabelEl?.(_canvas, edge, diagram);
                if (_lbl && !isExcludedOrHidden(_lbl, _canvas)) {
                    _boundTargets.add(_lbl);
                }
            }
            const _canvasOutside = [];
            for (const el of _boundTargets) {
                const _rect = el.getBoundingClientRect();
                if (_rect.width <= 0 && _rect.height <= 0) {
                    continue;
                }
                if (_rect.left < _canvasRect.left - 1.5 || _rect.top < _canvasRect.top - 1.5 || _rect.right > _canvasRect.right + 1.5 || _rect.bottom > _canvasRect.bottom + 1.5) {
                    _canvasOutside.push(el.id || el.getAttribute('data-archify-node') || el.getAttribute('data-waterfall-duration') || el.getAttribute('data-archify-axis-tick') || el.tagName.toLowerCase());
                }
            }

            // Text overflow check across nodes, external durations, axis ticks, and edge labels.
            const _clipTargets = new Set(_nodes);
            for (const el of _canvas.querySelectorAll('[data-waterfall-duration], [data-archify-axis-tick]')) {
                if (!isExcludedOrHidden(el, _canvas)) {
                    _clipTargets.add(el);
                }
            }
            for (const edge of diagram.index.edges) {
                const _lbl = controller.edgeLabelEl?.(_canvas, edge, diagram);
                if (_lbl && !isExcludedOrHidden(_lbl, _canvas)) {
                    _clipTargets.add(_lbl);
                }
            }
            const _clipped = [];
            for (const el of _clipTargets) {
                const _ignored = [...el.querySelectorAll(':scope > [jam-magnet], :scope > [jam-artifact-exclude]')];
                const _prev = _ignored.map((m) => [m, m.style.display]);
                for (const m of _ignored) {
                    m.style.display = 'none';
                }
                const _cs = getComputedStyle(el);
                const _intentionalEllipsis = _cs.textOverflow === 'ellipsis' && _cs.whiteSpace === 'nowrap' && el.clientWidth >= 96;
                const _overflow = !_intentionalEllipsis && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
                for (const [m, disp] of _prev) {
                    m.style.display = disp;
                }
                if (_overflow) {
                    _clipped.push(el.id || el.getAttribute('data-archify-node') || el.getAttribute('data-waterfall-duration') || el.tagName.toLowerCase());
                }
            }

            // Pairwise sibling collision checks (axis ticks, waterfall row titles vs axis, ERD column name vs type).
            const _colliding = [];
            for (const axis of _canvas.querySelectorAll('[data-archify-axis="waterfall"], [data-archify-axis="timeline"]')) {
                const _tickEls = [...axis.querySelectorAll('[data-archify-axis-tick]')].filter((el) => !isExcludedOrHidden(el, _canvas));
                const _tickRects = _tickEls.map((el) => ({ id: el.getAttribute('data-archify-axis-tick') || el.textContent, rect: el.getBoundingClientRect() })).sort((a, b) => a.rect.left - b.rect.left);
                for (let i = 1; i < _tickRects.length; i++) {
                    if (rectsOverlapHorizontally(_tickRects[i - 1].rect, _tickRects[i].rect, 1)) {
                        _colliding.push(`axis-tick:${_tickRects[i - 1].id}~${_tickRects[i].id}`);
                    }
                }
                if (axis.getAttribute('data-archify-axis') === 'waterfall') {
                    const _axisRect = axis.getBoundingClientRect();
                    for (const titleEl of _canvas.querySelectorAll('[data-waterfall-title], [id$="-row-title"]')) {
                        if (!isExcludedOrHidden(titleEl, _canvas) && titleEl.getBoundingClientRect().right > _axisRect.left + 1) {
                            _colliding.push(`wf-title:${titleEl.id}`);
                        }
                    }
                }
            }
            for (const rowEl of _canvas.querySelectorAll('[data-erd-row]')) {
                const _nameEl = rowEl.querySelector('[data-erd-col-name-group]');
                const _typeEl = rowEl.querySelector('[data-erd-col-type]');
                if (_nameEl && _typeEl && !isExcludedOrHidden(_nameEl, _canvas) && !isExcludedOrHidden(_typeEl, _canvas)) {
                    if (rectsOverlapHorizontally(_nameEl.getBoundingClientRect(), _typeEl.getBoundingClientRect(), 1)) {
                        _colliding.push(`erd-row:${rowEl.id}`);
                    }
                }
            }

            const _savedCollapsed = diagram.type === 'tree' ? [...(controller.collapsedTrees?.get(diagram.id) || [])] : [];
            if (_savedCollapsed.length) {
                controller.collapsedTrees.get(diagram.id).clear();
                controller.applyTreeVisibility(diagram);
                await new Promise(requestAnimationFrame);
                await new Promise(requestAnimationFrame);
            }
            const _hasEdges = diagram.index.edges.length > 0;
            const _inspection = _hasEdges ? lychee.inspect(_canvas) : { status: 'not-applicable', complete: true, diagnostics: [] };
            if (_savedCollapsed.length) {
                const _set = controller.collapsedTrees.get(diagram.id);
                for (const id of _savedCollapsed) {
                    _set.add(id);
                }
                controller.applyTreeVisibility(diagram);
            }
            _results.push({
                diagram: diagram.id,
                nodes: _nodes.length,
                edges: diagram.index.edges.length,
                outside: _outside,
                canvasOutside: _canvasOutside,
                clipped: _clipped,
                colliding: _colliding,
                geometry: { status: _inspection.status, complete: _inspection.complete, diagnostics: _inspection.diagnostics },
                scale: pear.getViewport(_canvas).scale
            });
        }
    } finally {
        await controller.showDiagram(_original);
    }
    const _horizontalOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    return {
        passed: !_horizontalOverflow && _results.every((result) => !result.outside.length && !result.canvasOutside.length && !result.clipped.length && !result.colliding.length && (result.edges === 0 || (result.geometry.complete && result.geometry.status === 'passed'))),
        theme: jam.isDarkMode() ? 'dark' : 'light',
        viewport: [innerWidth, innerHeight],
        horizontalOverflow: _horizontalOverflow,
        cameraHooks: controller.restoreInput.length,
        diagrams: _results
    };
}
