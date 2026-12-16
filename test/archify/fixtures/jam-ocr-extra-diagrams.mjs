// Additional views of the Jam OCR 0.3.4 review contract used by the architecture fixture.
// Source: src/preload/bridge.cts; src/main/{index,review,repository,command}.ts;
// src/renderer/controller.mjs. These definitions never invoke OCR or a provider.
const caption = (cap, style = {}) => ({
    type: 'label', cap,
    style: { padding: '0', fontSize: '13px', lineHeight: 1.4, whiteSpace: 'pre-line', ...style }
});

const diagramCanvas = (id, height, components, connections, routing = false) => ({
    type: 'container', id,
    style: { display: 'block', position: 'relative', width: '1400px', height: `${height}px`, flex: 'none' },
    styles: [
        'color.default', 'background.default', 
        Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
        Styles.layout.connections({
            connections,
            lineOption: { path: 'orthogonal', cornerRadius: 12, stubLength: 20, color: 'currentColor', width: 1.8, endSymbol: 'arrow', endSymbolSize: 8 },
            routing
        })
    ],
    components
});

const participant = (id, label, detail, x, evidence) => ({
    type: 'container', id: `ocr-seq-${id}`, class: 'ocr-sequence-participant',
    archify: { id: `ocr-seq-${id}`, label, detail, evidence },
    styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)'],
    style: { display: 'flex', flexDirection: 'column', position: 'absolute', left: `${x - 135}px`, top: '28px', width: '270px', height: '86px', padding: '15px', gap: '7px' },
    components: [caption(label, { fontSize: '18px', fontWeight: 650 }), caption(detail, { opacity: 0.78 })]
});

const lifeline = (x) => ({
    type: 'container',
    style: { display: 'block', position: 'absolute', left: `${x}px`, top: '126px', height: '462px', width: '1px', borderLeft: '1px dashed var(--jam-color-outline-subtle)', pointerEvents: 'none' }
});

const sequenceX = { workspace: 190, service: 700, cli: 1200 };
const message = (id, from, to, y, label, variant = 'default') => ({
    connection: {
        id: `ocr-seq-${id}`,
        from: `#ocr-seq-${id}-from`, to: `#ocr-seq-${id}-to`,
        startAnchor: sequenceX[from] < sequenceX[to] ? 'right' : 'left',
        endAnchor: sequenceX[from] < sequenceX[to] ? 'left' : 'right',
        labelTarget: `#ocr-seq-${id}-label`, labelOffsetY: -13,
        stubLength: 0, cornerRadius: 0,
        type: ['return', 'dashed'].includes(variant) ? 'dashed' : 'solid',
        archify: { variant }
    },
    components: [
        ...[['from', from], ['to', to]].map(([side, participantId]) => ({
            type: 'container', id: `ocr-seq-${id}-${side}`, class: 'ocr-sequence-port',
            archify: { participant: `ocr-seq-${participantId}` },
            style: { display: 'block', position: 'absolute', left: `${sequenceX[participantId] - 1}px`, top: `${y - 1}px`, width: '2px', height: '2px' }
        })),
        { ...caption(label, { fontSize: '14px', padding: '1px 6px', width: 'max-content', maxWidth: '455px', zIndex: 3 }), id: `ocr-seq-${id}-label`, styles: ['color.default', 'background.default'] }
    ]
});

const sequenceMessages = [
    message('preview-call', 'workspace', 'service', 162, '1  preview(options) · ocr:preview', 'emphasis'),
    message('preview-cli', 'service', 'cli', 196, '2  review / scan --preview'),
    message('preview-files', 'cli', 'service', 230, '3  selected files · preview JSON', 'return'),
    message('preview-result', 'service', 'workspace', 264, '4  preview ID + selected files', 'return'),
    message('start-call', 'workspace', 'service', 312, '5  start({previewId, options}) · ocr:start', 'emphasis'),
    message('revalidate-cli', 'service', 'cli', 346, '6  --preview again before execution'),
    message('revalidate-result', 'cli', 'service', 380, '7  preview JSON · verify unchanged', 'return'),
    message('start-cli', 'service', 'cli', 414, '8  spawn review / scan · argv', 'emphasis'),
    message('initial-job', 'service', 'workspace', 448, '9  return initial Job · process continues', 'return'),
    message('run-logs', 'cli', 'service', 492, '10  diagnostic lines during execution', 'dashed'),
    message('run-report', 'cli', 'service', 526, '11  process closes · stdout JSON report', 'return'),
    message('job-report', 'service', 'workspace', 560, '12  onJob() · ocr:job · report + phase', 'dashed')
];
const sequenceConnections = sequenceMessages.map(({ connection }) => connection);

const sequenceComponents = [
    participant('workspace', 'JAML workspace', 'Calls through window.ocr', sequenceX.workspace, ['src/renderer/controller.mjs', 'src/preload/bridge.cts']),
    participant('service', 'ReviewService', 'Electron main · validation + jobs', sequenceX.service, ['src/main/index.ts', 'src/main/review.ts']),
    participant('cli', 'OpenCodeReview', 'Bundled review / scan executable', sequenceX.cli, ['src/main/command.ts', 'src/main/review.ts']),
    ...Object.values(sequenceX).map(lifeline),
    caption('PREVIEW', { position: 'absolute', left: '28px', top: '133px', letterSpacing: '.08em', opacity: 0.65 }),
    caption('RUN', { position: 'absolute', left: '28px', top: '287px', letterSpacing: '.08em', opacity: 0.65 }),
    ...sequenceMessages.flatMap(({ components }) => components),
];

const dataNode = (id, label, detail, kind, x, y, evidence) => ({
    type: 'container', id: `ocr-data-${id}`, class: 'ocr-data-node',
    archify: { id: `ocr-data-${id}`, label, detail, ...(kind ? { kind } : {}), evidence },
    styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)'],
    style: { display: 'flex', flexDirection: 'column', position: 'absolute', left: `${x}px`, top: `${y}px`, width: '240px', height: '145px', padding: '17px', gap: '10px' },
    components: [caption(label, { fontSize: '18px', fontWeight: 650 }), caption(detail, { fontSize: '14px', opacity: 0.8 })]
});

const flow = (id, from, to, startAnchor, endAnchor, label, extra = {}) => ({
    connection: {
        id: `ocr-data-${id}`, from: `#ocr-data-${from}`, to: `#ocr-data-${to}`,
        startAnchor, endAnchor, labelTarget: `#ocr-data-${id}-label`, ...extra
    },
    label: { ...caption(label, { fontSize: '13px', width: 'max-content', maxWidth: '108px', textAlign: 'center', padding: '3px 4px', zIndex: 3 }), id: `ocr-data-${id}-label`, styles: ['color.default', 'background.default', 'border(radius:s)'] }
});

const dataFlows = [
    flow('scope', 'source', 'runner', 'right', 'left', 'repository cwd\n+ review scope'),
    flow('json', 'runner', 'report', 'right', 'left', 'stdout JSON', { archify: { variant: 'emphasis' } }),
    flow('present', 'report', 'findings', 'right', 'left', 'ocr:job\nreport'),
    flow('store', 'runner', 'history', 'bottom', 'top', 'OCR-owned\nJSONL records', { labelOffsetX: 112, archify: { variant: 'dashed' }, type: 'dashed' }),
    flow('read', 'history', 'reader', 'right', 'left', 'session CLI\nJSON results'),
    flow('replay', 'reader', 'history-view', 'right', 'left', 'parsed saved\nreport')
];
const dataConnections = dataFlows.map(({ connection }) => connection);
const dataComponents = [
    caption('CURRENT REVIEW', { position: 'absolute', left: '40px', top: '82px', letterSpacing: '.09em', opacity: 0.65 }),
    dataNode('source', 'Repository inputs', 'Git revisions / working copy\nSelected paths + source content', undefined, 40, 145, ['src/main/repository.ts', 'src/main/review.ts']),
    dataNode('runner', 'OpenCodeReview', 'review / scan subprocess\nScope validated by ReviewService', 'backend', 400, 145, ['src/main/review.ts', 'src/main/command.ts']),
    dataNode('report', 'Report + coverage', 'parseReport(stdout)\nComments + run manifest', undefined, 760, 145, ['src/main/review.ts', 'src/shared/contracts.ts']),
    dataNode('findings', 'Current findings', 'JAML renders findings and\nactual reviewed-file coverage', 'frontend', 1120, 145, ['src/renderer/controller.mjs']),
    caption('SAVED HISTORY', { position: 'absolute', left: '40px', top: '403px', letterSpacing: '.09em', opacity: 0.65 }),
    dataNode('history', 'Session JSONL', 'OCR-owned file store\nFiles, not a database', undefined, 400, 440, ['src/main/review.ts']),
    dataNode('reader', 'Read a saved session', 'session list / show / comments\nReviewService.loadSession()', 'backend', 760, 440, ['src/main/review.ts']),
    dataNode('history-view', 'Historical findings', 'Saved comments + coverage\nLegacy coverage may be unknown', 'frontend', 1120, 440, ['src/renderer/controller.mjs', 'src/main/review.ts']),
    ...dataFlows.map(({ label }) => label),
];

export const extraDiagrams = [
    {
        id: 'sequence', label: 'IPC roundtrip', type: 'sequence',
        supporting: [caption('Run returns an initial job; later events carry logs and the report. Scope changes require another preview. Preview makes no model call; this diagram executes none.')],
        canvas: diagramCanvas('ocr-canvas-sequence', 640, sequenceComponents, sequenceConnections),
        connections: sequenceConnections,
        chapters: [
            { id: 'ipc-outbound', label: 'Caller → execution', stops: ['ocr-seq-workspace', 'ocr-seq-service', 'ocr-seq-cli'], note: 'Each participant pair has several authored messages. Read their numbered rows; the chapter does not collapse them into one call.' },
            { id: 'ipc-return', label: 'Results → workspace', stops: ['ocr-seq-cli', 'ocr-seq-service', 'ocr-seq-workspace'], note: 'Preview replies, start acknowledgement and later job events are distinct messages with their original directions.' }
        ]
    },
    {
        id: 'dataflow', label: 'Report lineage', type: 'dataflow',
        supporting: [caption('OCR history is file-backed. App-local triage is separate; a completed process does not prove complete review coverage.')],
        canvas: diagramCanvas('ocr-canvas-dataflow', 660, dataComponents, dataConnections, { avoidNodes: true, spreadPorts: true, nodes: '.ocr-data-node' }),
        connections: dataConnections,
        chapters: [
            { id: 'current-report', label: 'Current report', stops: ['ocr-data-source', 'ocr-data-runner', 'ocr-data-report', 'ocr-data-findings'], note: 'Data carried by the current review path; repository and report artifacts are not given fictional database roles.' },
            { id: 'saved-report', label: 'Saved report', stops: ['ocr-data-runner', 'ocr-data-history', 'ocr-data-reader', 'ocr-data-history-view'], note: 'OCR-owned session files are read through its session commands; the main process parses the returned report.' },
            { id: 'two-contexts', label: 'Current / historical', stops: ['ocr-data-findings', 'ocr-data-history-view'], note: 'Grouped reading comparison only. No direct data flow is authored between these two views.' }
        ]
    }
];
