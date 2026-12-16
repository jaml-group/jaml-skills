// Jam OCR 0.3.4 source snapshot, 2026-09-18. This diagram never invokes OCR or a model API.
// Evidence: src/renderer/{main,controller,diff}.mjs, views/app.jaml.mjs;
// src/preload/bridge.cts; src/main/{index,review,command,repository,settings}.ts;
// src/shared/contracts.ts. Projects/tasks are verified at f24c3fcce06e0cf9dbce75a163ec3c5628eaa70f (src/main/workspace.ts).
const nodeKinds = { workspace: 'frontend', diff: 'frontend', bridge: 'security', service: 'backend', repository: 'backend', cli: 'backend', provider: 'external', scope: 'frontend', preview: 'frontend', run: 'backend', inspect: 'frontend', compare: 'frontend', continue: 'frontend', running: 'active', finished: 'success', cancelling: 'waiting', cancelled: 'neutral', failed: 'failure', 'config-note': 'neutral', 'history-note': 'neutral', 'future-note': 'external' };
const sourceEvidence = { workspace: ['src/renderer/controller.mjs', 'src/renderer/views/app.jaml.mjs'], diff: ['src/renderer/diff.mjs'], bridge: ['src/preload/bridge.cts'], service: ['src/main/review.ts', 'src/main/workspace.ts'], repository: ['src/main/repository.ts'], cli: ['src/main/command.ts'], provider: ['src/main/settings.ts'] };
const text = (cap, style = {}, attrs = {}) => ({ type: 'label', cap, attrs, style: { padding: '0', whiteSpace: 'pre-line', lineHeight: 1.45, ...style } });
const node = (id, kicker, title, detail, x, y, width = 260, height = 140) => ({
    type: 'container',
    id: `ocr-${id}`,
    class: 'ocr-diagram-node',
    archify: { id, label: title, detail, kind: nodeKinds[id], context: kicker, ...(sourceEvidence[id] ? { evidence: sourceEvidence[id].map((path) => ({ path })) } : {}) },
    styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:m)', 'shadow.s'],
    style: { display: 'flex', flexDirection: 'column', position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`, padding: '15px', gap: '5px' },
    components: [text(kicker, { fontSize: '10px', letterSpacing: '.09em', opacity: 0.65 }, { 'data-archify-kicker': '' }), text(title, { fontSize: '18px', fontWeight: 650 }), text(detail, { fontSize: '13px', opacity: 0.82 }, { 'data-archify-detail': '' })]
});
const label = (id, cap) => ({ type: 'label', id: `ocr-edge-${id}`, cap, styles: ['color.default', 'background.default', 'border(radius:s)'], style: { fontSize: '12px', padding: '4px 7px', width: 'max-content', maxWidth: '230px', whiteSpace: 'pre-line', zIndex: 3 } });
const boundary = (title, x, y, width, height, children, id, boundaryKind = 'trust-boundary') => ({ type: 'container', ...(id ? { id } : {}), attrs: { 'data-archify-boundary': boundaryKind }, styles: ['border(radius:m)'], style: { display: 'block', position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`, outline: '1px solid var(--jam-color-outline-subtle)' }, components: [text(title, { position: 'absolute', left: '24px', top: '20px', fontSize: '11px', letterSpacing: '.1em', opacity: 0.65 }), ...children] });
const lane = (id, title, x, y, width, height, children) => ({ type: 'container', id, attrs: { 'data-archify-lane': title }, styles: ['border(radius:m)'], style: { display: 'block', position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`, outline: '1px dashed var(--jam-color-outline-subtle)' }, components: [text(title, { position: 'absolute', left: '16px', top: '12px', fontSize: '11px', letterSpacing: '.1em', opacity: 0.65 }), ...children] });
const heading = (number, title, detail) => [text(`${number} / JAM OCR`, { position: 'absolute', left: '40px', top: '26px', fontSize: '11px', opacity: 0.6, letterSpacing: '.14em' }), text(title, { position: 'absolute', left: '40px', top: '44px', fontSize: '24px', fontWeight: 650 }), text(detail, { position: 'absolute', left: '40px', top: '80px', fontSize: '14px', opacity: 0.7 })];
const edge = (id, from, to, startAnchor, endAnchor, extra = {}) => ({ id, from: `#ocr-${from}`, to: `#ocr-${to}`, startAnchor, endAnchor, labelTarget: `#ocr-edge-${id}`, ...extra });
const architectureEdges = [edge('invoke', 'workspace', 'bridge', '100% 25%', '0% 25%', { labelOffsetY: -20 }), edge('ipc', 'bridge', 'service', '100% 25%', '0% 25%', { labelOffsetY: -20 }), edge('spawn', 'service', 'cli', '100% 25%', '0% 25%', { labelOffsetY: -20 }), edge('output', 'cli', 'service', '0% 75%', '100% 75%', { type: 'dashed', labelOffsetY: 22 }), edge('events', 'service', 'bridge', '0% 75%', '100% 75%', { type: 'dashed', labelOffsetY: 22 }), edge('render', 'bridge', 'workspace', '0% 75%', '100% 75%', { type: 'dashed', labelOffsetY: 22 }), edge('read', 'service', 'repository', 'bottom', 'top', { labelOffsetX: 105 }), edge('pairs', 'repository', 'diff', 'left', 'right', { labelOffsetY: -20 }), edge('request', 'cli', 'provider', '40% 100%', '40% 0%', { labelOffsetX: -100 }), edge('answer', 'provider', 'cli', '65% 0%', '65% 100%', { type: 'dashed', labelOffsetX: 100 })];
const workflowEdges = [edge('scope', 'scope', 'preview', 'right', 'left', { labelOffsetY: -22 }), edge('dispatch', 'preview', 'run', 'right', 'left', { labelOffsetY: -22 }), edge('findings', 'run', 'inspect', 'bottom', 'top', { labelOffsetX: 100 }), edge('compare', 'inspect', 'compare', 'left', 'right', { labelOffsetY: -22 }), edge('continue', 'compare', 'continue', 'left', 'right', { labelOffsetY: -22 }), edge('again', 'continue', 'scope', 'top', 'bottom', { labelOffsetX: 100 })];
const stateEdges = [edge('finish', 'running', 'finished', '100% 20%', 'left', { labelOffsetY: -24 }), edge('cancel', 'running', 'cancelling', '100% 50%', 'left', { labelOffsetY: -22 }), edge('cancelled', 'cancelling', 'cancelled', 'right', 'left', { labelOffsetY: -22 }), edge('fail', 'running', 'failed', '100% 80%', 'left', { labelOffsetY: 24 })];
const canvasStyles = (connections) => ['color.default', 'background.default', Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }), Styles.layout.connections({ connections, lineOption: { path: 'orthogonal', cornerRadius: 14, stubLength: 24, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 8 }, routing: { avoidNodes: true, spreadPorts: true, nodes: '.ocr-diagram-node' } })];
const canvasStyle = (height, display = 'none') => ({ display, position: 'relative', width: '1480px', height: `${height + 60}px`, flex: 'none' });
const canvases = [
                {
                    type: 'container',
                    id: 'ocr-canvas-architecture',
                    styles: canvasStyles(architectureEdges),
                    style: canvasStyle(580, 'block'),
                    components: [
                        ...heading('01', 'A desktop client around the OCR executable', 'Native JAML owns the screen. Electron main owns local access. OCR owns model execution.'),
                        boundary('SANDBOXED RENDERER', 24, 108, 288, 410, [node('workspace', 'PRESENTATION', 'JAML workspace', 'Goals, scope, findings, history\ncontroller.mjs + app.jaml.mjs', 14, 45, 260, 135), node('diff', 'READ-ONLY SOURCE VIEW', 'CodeMirror Merge', 'Before / after or full source\nHistorical excerpts stay explicit', 14, 235, 260, 145)], 'ocr-boundary-renderer', 'trust-boundary'),
                        node('bridge', 'ISOLATED PRELOAD', 'window.ocr', 'Named calls + onJob()\nUnsubscribe on teardown', 380, 153, 225, 135),
                        boundary('ELECTRON MAIN', 660, 108, 288, 410, [node('service', 'APPLICATION OWNER', 'ReviewService', 'Preview, validate, run, cancel\nOne active operation per task', 14, 45, 260, 135), node('repository', 'LOCAL ADAPTER', 'Git + readPair()', 'Resolved revisions / working copy\nAllowed paths + source snapshots', 14, 235, 260, 145)], 'ocr-boundary-main', 'trust-boundary'),
                        node('cli', 'BUNDLED SUBPROCESS', 'OpenCodeReview', 'review / scan / session commands\nArgument array; shell disabled', 1120, 153, 290, 135),
                        node('provider', 'EXTERNAL SERVICE', 'Configured model', 'DeepSeek, OpenAI or another\nprovider selected for this run', 1120, 373, 290, 145),
                        label('invoke', 'invoke'),
                        label('ipc', 'ocr:* IPC'),
                        label('spawn', 'spawn / argv'),
                        label('output', 'stdout JSON · stderr log'),
                        label('events', 'ocr:job'),
                        label('render', 'update UI'),
                        label('read', 'read selected files'),
                        label('pairs', 'source snapshots via IPC'),
                        label('request', 'review / scan\nmodel request'),
                        label('answer', 'model response'),
                        text('Boundary: renderer has no Node access. Main validates the sender, repository paths and review membership before returning source.', { position: 'absolute', left: '40px', top: '550px', fontSize: '14px', opacity: 0.8 })
                    ]
                },
                {
                    type: 'container',
                    id: 'ocr-canvas-workflow',
                    styles: canvasStyles(workflowEdges),
                    style: canvasStyle(600),
                    components: [
                        ...heading('02', 'From review intent to evidence of improvement', 'Four review scopes share one execution path; resume and comparison are separate user goals.'),
                        lane('ocr-lane-prepare', 'PREPARE & EXECUTE', 24, 118, 1406, 206, [
                            node('scope', '01 / CHOOSE', 'Define the scope', 'Current changes · branch range\nOne commit · full-file audit', 16, 42, 280, 145),
                            node('preview', '02 / PREVIEW', 'Inspect selected files', 'No model call at this stage\nEmpty scope ends here', 546, 42, 300, 145),
                            node('run', '03 / EXECUTE', 'Run review or scan', 'Revalidate preview + options\nApply model and cost limits', 1096, 42, 290, 145)
                        ]),
                        lane('ocr-lane-inspect', 'INSPECT & FOLLOW UP', 24, 374, 1406, 200, [
                            node('inspect', '04 / UNDERSTAND', 'Inspect the result', 'Findings + actual coverage\nFix code externally, then rerun', 1096, 41, 290, 145),
                            node('compare', '05 / COMPARE', 'Compare two sessions', 'New · persisting · resolved\nNot reviewed is a separate bucket', 546, 41, 300, 145),
                            node('continue', '06 / FOLLOW UP', 'Resume or start again', 'Range / commit / scan may resume\nWorkspace changes must rerun', 16, 41, 280, 145)
                        ]),
                        label('scope', 'context + review options'),
                        label('dispatch', 'explicit Run\nchanged scope → re-preview'),
                        label('findings', 'JSON report\n+ coverage'),
                        label('compare', 'choose before / after'),
                        label('continue', 'decide next action'),
                        label('again', 'compatible stored scope\nor new changes'),
                        text('Cancellation and failure may retain useful findings. A finished process can still report incomplete coverage.', { position: 'absolute', left: '405px', top: '342px', width: '620px', fontSize: '15px', textAlign: 'center', opacity: 0.7 }),
                        text('“Resolved” means absent in the later reviewed file. It is not proof of correctness; legacy sessions may lack coverage metadata.', { position: 'absolute', left: '40px', top: '582px', fontSize: '14px', opacity: 0.8 })
                    ]
                },
                {
                    type: 'container',
                    id: 'ocr-canvas-lifecycle',
                    styles: canvasStyles(stateEdges),
                    style: canvasStyle(600),
                    components: [
                        ...heading('03', 'Job state stays separate from review coverage', 'Source snapshot: each task has a ReviewService that owns its operation.'),
                        node('running', 'ACTIVE', 'running', 'Subprocess alive\nLogs streamed as job events', 50, 245, 280, 145),
                        node('finished', 'TERMINAL', 'finished', 'Successful process / parsed report\nInspect manifest for partial coverage', 1090, 130, 330, 140),
                        node('cancelling', 'INTERRUPTING', 'cancelling', 'Request process termination\nWait for child close', 570, 245, 290, 145),
                        node('cancelled', 'TERMINAL', 'cancelled', 'Retain any returned report\nCompatible sessions can resume', 1090, 290, 330, 140),
                        node('failed', 'TERMINAL', 'failed', 'Exit error, invalid JSON or failed report\nReturned findings remain available', 1090, 450, 330, 140),
                        label('finish', 'successful completion'),
                        label('cancel', 'Cancel'),
                        label('cancelled', 'child closes'),
                        label('fail', 'execution / report failure'),

                    ]
                }
            ];

export const ocrDiagrams = [
    { id: 'architecture', label: 'Architecture', type: 'architecture', canvas: canvases[0], connections: architectureEdges, chapters: [
        { id: 'request', label: 'Review request', stops: ['workspace', 'bridge', 'service', 'cli', 'provider'], note: 'From the sandboxed UI to the configured model.' },
        { id: 'evidence', label: 'Source evidence', stops: ['service', 'repository', 'diff'], note: 'Main validates access before returning source snapshots.' },
        { id: 'result', label: 'Result delivery', stops: ['cli', 'service', 'bridge', 'workspace'], note: 'Process output and job events return to the UI.' }
    ] },
    { id: 'workflow', label: 'Review workflow', type: 'workflow', canvas: canvases[1], connections: workflowEdges, chapters: [
        { id: 'review', label: 'Run a review', stops: ['scope', 'preview', 'run', 'inspect'], note: 'Preview is local; execution needs an explicit Run.' },
        { id: 'improve', label: 'Compare & continue', stops: ['inspect', 'compare', 'continue', 'scope'], note: 'Coverage and compatible scope constrain interpretation.' }
    ] },
    { id: 'lifecycle', label: 'Job lifecycle', type: 'lifecycle', supporting: [text('Data ownership · SettingsStore owns provider/model defaults. OCR owns JSONL session history. TaskWorkspace persists projects, task drafts, bookmarks and run references in workspace.json; each task owns its ReviewService.', { fontSize: '13px', opacity: .8 })], canvas: canvases[2], connections: stateEdges, chapters: [
        { id: 'complete', label: 'Successful completion', stops: ['running', 'finished'], note: 'Process completion does not prove complete review coverage.' },
        { id: 'cancel', label: 'Cancellation', stops: ['running', 'cancelling', 'cancelled'], note: 'Wait for child close; retain any returned findings.' }
    ] }
];
