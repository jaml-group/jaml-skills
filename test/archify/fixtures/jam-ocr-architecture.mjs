import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { ocrDiagrams } from './jam-ocr-diagrams.mjs';
import { extraDiagrams } from './jam-ocr-extra-diagrams.mjs';

const viewer = createDiagramViewer({
    id: 'ocr-architecture',
    title: 'Jam OCR · Review architecture',
    diagrams: [...ocrDiagrams, ...extraDiagrams],
    supporting: [{ type: 'label', cap: 'Source snapshot · Jam OCR 0.3.4 · 18 September 2026. This viewer explains the application; it does not run code reviews.', style: { fontSize: '12px', opacity: .65 } }]
});

// Candidate acceptance stays on the real JAML fixture, not in the generic testground route.
viewer.methods.verifyDiagrams = async function () {
    const _viewer = this.archifyViewer;
    await _viewer.ready;
    const _results = [];
    const _original = _viewer.diagram.id;
    try {
        for (const diagram of _viewer.options.diagrams) {
            await _viewer.showDiagram(diagram.id);
            await _viewer.fit();
            await new Promise(requestAnimationFrame);
            await new Promise(requestAnimationFrame);
            const _viewport = _viewer.part('viewport').getBoundingClientRect();
            const _nodes = [..._viewer.canvas.querySelectorAll('[data-archify-node]')];
            const _outside = _nodes.filter((node) => { const _rect = node.getBoundingClientRect(); return _rect.left < _viewport.left - 1 || _rect.top < _viewport.top - 1 || _rect.right > _viewport.right + 1 || _rect.bottom > _viewport.bottom + 1; }).map((node) => node.id);
            const _clipped = _nodes.filter((node) => node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1).map((node) => node.id);
            const _inspection = lychee.inspect(_viewer.canvas);
            _results.push({ diagram: diagram.id, nodes: _nodes.length, edges: diagram.index.edges.length, outside: _outside, clipped: _clipped, geometry: { status: _inspection.status, complete: _inspection.complete, diagnostics: _inspection.diagnostics }, scale: pear.getViewport(_viewer.canvas).scale });
        }
    } finally { await _viewer.showDiagram(_original); }
    const _horizontalOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    return { passed: !_horizontalOverflow && _results.every((result) => !result.outside.length && !result.clipped.length && result.geometry.complete && result.geometry.status === 'passed'), theme: jam.isDarkMode() ? 'dark' : 'light', viewport: [innerWidth, innerHeight], horizontalOverflow: _horizontalOverflow, cameraHooks: _viewer.restoreInput.length, diagrams: _results };
};
export default viewer;
