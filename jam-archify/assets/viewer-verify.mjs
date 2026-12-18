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
    return { state: controller.snapshot(), formats: _formats, bounds: [controller.canvas.offsetWidth, controller.canvas.offsetHeight], geometry: lychee.inspect(controller.canvas), cameraHooks: controller.restoreInput.length };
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
            const _viewport = controller.part('viewport').getBoundingClientRect();
            const _nodes = [...controller.canvas.querySelectorAll('[data-archify-node]')];
            const _outside = _nodes
                .filter((node) => {
                    const _rect = node.getBoundingClientRect();
                    return _rect.left < _viewport.left - 1 || _rect.top < _viewport.top - 1 || _rect.right > _viewport.right + 1 || _rect.bottom > _viewport.bottom + 1;
                })
                .map((node) => node.id);
            const _clipped = _nodes
                .filter((node) => {
                    const _magnets = [...node.querySelectorAll(':scope > [jam-magnet]')];
                    const _prev = _magnets.map((m) => [m, m.style.display]);
                    for (const m of _magnets) {
                        m.style.display = 'none';
                    }
                    const _overflow = node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1;
                    for (const [m, disp] of _prev) {
                        m.style.display = disp;
                    }
                    return _overflow;
                })
                .map((node) => node.id);
            const _inspection = lychee.inspect(controller.canvas);
            _results.push({ diagram: diagram.id, nodes: _nodes.length, edges: diagram.index.edges.length, outside: _outside, clipped: _clipped, geometry: { status: _inspection.status, complete: _inspection.complete, diagnostics: _inspection.diagnostics }, scale: pear.getViewport(controller.canvas).scale });
        }
    } finally {
        await controller.showDiagram(_original);
    }
    const _horizontalOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    return { passed: !_horizontalOverflow && _results.every((result) => !result.outside.length && !result.clipped.length && result.geometry.complete && result.geometry.status === 'passed'), theme: jam.isDarkMode() ? 'dark' : 'light', viewport: [innerWidth, innerHeight], horizontalOverflow: _horizontalOverflow, cameraHooks: controller.restoreInput.length, diagrams: _results };
}
