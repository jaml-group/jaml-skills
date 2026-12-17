import { buildSemanticIndex } from './semantics.mjs';
import { ViewerController } from './viewer-controller.mjs';
import { box, row, label, nativeDefinition } from './viewer-ui.mjs';

/** Wrap authored native canvases; this function does not lay out nodes or route edges. */
export function createDiagramViewer({ id = 'archify-viewer', title, diagrams, locale = 'en', supporting = [], parentHref, repository, showThemeToggle }) {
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
        ...box(
            [
                row([row([], { gap: '0.375rem', flex: 'none' }, { 'data-viewer-part': 'back', 'jam-artifact-exclude': '' }), row([box([], { width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: 'var(--jam-color-fg-primary)', flex: 'none' }, { 'aria-hidden': 'true' }), label(title, { fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-.025em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })], { gap: '0.5rem', flexWrap: 'nowrap', flex: '1', minWidth: '10rem' }), row([], { gap: '0.375rem', flex: 'none', flexWrap: 'nowrap' }, { 'data-viewer-part': 'toolbar' })], { justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'nowrap', paddingBottom: '0.125rem' }),
                row([row([], { gap: '0.1875rem', flex: 'none', flexWrap: 'nowrap' }, { 'data-viewer-part': 'diagrams', 'jam-artifact-exclude': '' }), row([], { gap: '0.25rem', flex: '0 1 auto', marginLeft: 'auto', flexWrap: 'nowrap', justifyContent: 'flex-end', maxWidth: '100%' }, { 'data-viewer-part': 'director', 'jam-artifact-exclude': '' })], { justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem 0.75rem', flexWrap: 'wrap', minHeight: '2.25rem' }),
                box(
                    [
                        box(
                            _diagrams.map((diagram, i) => {
                                const _native = nativeDefinition(diagram.canvas);
                                return { ..._native, attrs: { ..._native.attrs, 'data-viewer-canvas': diagram.id }, style: { ..._native.style, background: 'transparent', display: i ? 'none' : 'block' } };
                            }),
                            { display: 'block', position: 'absolute', inset: '0', overflow: 'hidden' },
                            { 'data-viewer-part': 'viewport' }
                        ),
                        row(
                            [],
                            {
                                position: 'absolute',
                                right: '0.875rem',
                                bottom: '0.875rem',
                                padding: '0.25rem 0.375rem',
                                gap: '0.1875rem',
                                flexWrap: 'nowrap',
                                borderRadius: 'var(--jam-border-radius-l)',
                                zIndex: 9,
                                boxShadow: 'var(--jam-shadow-m)',
                                background: 'color-mix(in srgb, var(--jam-color-surface-higher) 94%, transparent)',
                                backdropFilter: 'blur(0.625rem)',
                                border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                                maxWidth: 'calc(100% - 1.75rem)'
                            },
                            { 'data-viewer-part': 'navigation', 'jam-artifact-exclude': '' }
                        )
                    ],
                    {
                        display: 'block',
                        position: 'relative',
                        height: 'max(36rem, calc(100vh - 11.75rem))',
                        minHeight: '36rem',
                        borderRadius: 'var(--jam-border-radius-l)',
                        border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                        background: 'var(--jam-color-surface-higher)',
                        boxShadow: 'var(--jam-shadow-s)',
                        overflow: 'hidden'
                    },
                    { 'data-viewer-part': 'stage' }
                ),
                label('', { fontSize: '0.75rem', opacity: 0.72, minHeight: '1.125rem' }, { 'data-viewer-part': 'status', role: 'status', 'aria-live': 'polite', 'jam-artifact-exclude': '' }),
                box([...supporting, ...(_diagrams[0].supporting || [])], { gap: '0.625rem', paddingTop: '0.125rem' }, { 'data-viewer-part': 'supporting' })
            ],
            { width: '100%', minHeight: '100vh', boxSizing: 'border-box', maxWidth: '100%', padding: '0.875rem 1.25rem 1.25rem', gap: '0.5rem' }
        ),
        id,
        styles: ['color.default', 'background.default', 'interact.keyScope(ring:false)'],
        attrs: { 'data-archify-viewer': '', lang: locale, tabindex: '-1' },
        methods: {
            getViewerState() {
                return this.archifyViewer?.snapshot();
            },
            async verifyViewer(formats) {
                return this.archifyViewer?.verify(formats);
            },
            async verifyDiagrams() {
                return this.archifyViewer?.verifyDiagrams();
            }
        },
        onmount() {
            if (this.archifyViewer && !this.archifyViewer.disposed && this.archifyViewer.root === this) {
                return;
            }
            this.archifyViewer?.dispose();
            this.archifyViewer = new ViewerController(this, { title, diagrams: _diagrams, locale, supporting, showThemeToggle });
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
