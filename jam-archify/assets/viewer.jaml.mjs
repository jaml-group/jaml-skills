import { buildSemanticIndex } from './semantics.mjs';
import { ViewerController } from './viewer-controller.mjs';
import { box, row, label, nativeDefinition } from './viewer-ui.mjs';

/** Wrap authored native canvases; this function does not lay out nodes or route edges. */
export function createDiagramViewer({ id = 'archify-viewer', title, diagrams, locale = 'en', supporting = [], parentHref, repository }) {
    if (!title || !Array.isArray(diagrams) || !diagrams.length) {
        throw new Error('A viewer needs a title and at least one native diagram.');
    }
    const _ids = new Set();
    const _diagrams = diagrams.map((diagram) => {
        if (!diagram.id || _ids.has(diagram.id)) {
            throw new Error(`Duplicate or missing diagram ID: ${diagram.id}`);
        }
        _ids.add(diagram.id);
        return {
            ...diagram,
            repository: diagram.repository ?? repository,
            parentHref: diagram.parentHref ?? parentHref,
            index: buildSemanticIndex(diagram.canvas, diagram.connections, diagram.chapters ?? [], { type: diagram.type })
        };
    });
    const _viewer = {
        ...box([
            row([
                row([], { gap: '6px' }, { 'data-viewer-part': 'back', 'jam-artifact-exclude': '' }),
                label(title, { fontSize: '20px', fontWeight: 650, letterSpacing: '-.025em', flex: '1' }),
                row([], {}, { 'data-viewer-part': 'toolbar' })
            ], { justifyContent: 'space-between' }),
            row([], { gap: '8px' }, { 'data-viewer-part': 'diagrams', 'jam-artifact-exclude': '' }),
            box([], { gap: '7px', padding: '10px 0 12px' }, { 'data-viewer-part': 'director', 'jam-artifact-exclude': '' }),
            box([
                box(_diagrams.map((diagram, i) => {
                    const _native = nativeDefinition(diagram.canvas);
                    return { ..._native, attrs: { ..._native.attrs, 'data-viewer-canvas': diagram.id }, style: { ..._native.style, display: i ? 'none' : 'block' } };
                }), { display: 'block', position: 'absolute', inset: '0', overflow: 'auto' }, { 'data-viewer-part': 'viewport' }),
                box([], { position: 'absolute', inset: '0', pointerEvents: 'none', overflow: 'hidden', zIndex: 4 }, { 'data-viewer-part': 'ambient', 'jam-artifact-exclude': '', 'aria-hidden': 'true' }),
                box([], { position: 'absolute', inset: '0', pointerEvents: 'none', overflow: 'hidden', zIndex: 5 }, { 'data-viewer-part': 'highlights', 'jam-artifact-exclude': '', 'aria-hidden': 'true' }),
                box([], { display: 'none', position: 'absolute', right: '16px', top: '16px', width: 'min(360px, calc(100% - 32px))', maxHeight: 'calc(100% - 88px)', overflow: 'auto', padding: '18px', borderRadius: 'var(--jam-border-radius-l)', zIndex: 8, boxShadow: 'var(--jam-shadow-l)', background: 'var(--jam-color-surface-higher)', border: '1px solid var(--jam-color-outline-subtle)' }, { 'data-viewer-part': 'panel', 'jam-artifact-exclude': '', role: 'region' }),
                row([], { position: 'absolute', right: '14px', bottom: '14px', padding: '6px', borderRadius: 'var(--jam-border-radius-m)', zIndex: 9, boxShadow: 'var(--jam-shadow-m)', background: 'var(--jam-color-surface-higher)', border: '1px solid var(--jam-color-outline-subtle)', maxWidth: 'calc(100% - 28px)' }, { 'data-viewer-part': 'navigation', 'jam-artifact-exclude': '' })
            ], { display: 'block', position: 'relative', height: 'max(600px, calc(100vh - 270px))', minHeight: '600px', borderRadius: 'var(--jam-border-radius-l)', border: '1px solid var(--jam-color-outline-subtle)', overflow: 'hidden' }, { 'data-viewer-part': 'stage' }),
            label('', { fontSize: '12px', opacity: .72, minHeight: '18px' }, { 'data-viewer-part': 'status', role: 'status', 'aria-live': 'polite', 'jam-artifact-exclude': '' }),
            box([...supporting, ...(_diagrams[0].supporting || [])], { gap: '10px', paddingTop: '4px' }, { 'data-viewer-part': 'supporting' })
        ], { width: '100%', minHeight: '100vh', boxSizing: 'border-box', maxWidth: '100%', padding: '18px 22px', gap: '8px' }),
        id,
        styles: ['color.default', 'background.default', 'interact.keyScope(ring:false)'],
        attrs: { 'data-archify-viewer': '', lang: locale, tabindex: '-1' },
        methods: {
            getViewerState() { return this.archifyViewer?.snapshot(); },
            async verifyViewer(formats) { return this.archifyViewer?.verify(formats); },
            async verifyDiagrams() { return this.archifyViewer?.verifyDiagrams(); }
        },
        onmount() {
            if (this.archifyViewer && !this.archifyViewer.disposed && this.archifyViewer.root === this) {
                return;
            }
            this.archifyViewer?.dispose();
            this.archifyViewer = new ViewerController(this, { title, diagrams: _diagrams, locale, supporting });
            this.archifyViewer.mount();
        },
        onunmount() {
            if (this.isConnected) {
                return;
            }
            this.archifyViewer?.dispose();
            this.archifyViewer = undefined;
        },
        ondestroy() {
            this.archifyViewer?.dispose();
            this.archifyViewer = undefined;
        }
    };
    Object.defineProperty(_viewer, '__archifyDiagrams', { value: diagrams, enumerable: false });
    return _viewer;
}
