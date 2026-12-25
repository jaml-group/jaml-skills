import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { waterfallAxis, waterfallSpanRow } from '../../../jam-archify/assets/diagram-builders.mjs';

const connections = [
    { id: 'wf-auth-inv', from: '#span-auth', to: '#span-inventory', startAnchor: 'bottom', endAnchor: 'left', archify: { variant: 'causal' } },
    { id: 'wf-inv-charge', from: '#span-inventory', to: '#span-charge', startAnchor: 'bottom', endAnchor: 'left', archify: { variant: 'blocks' } },
    { id: 'wf-charge-receipt', from: '#span-charge', to: '#span-receipt', startAnchor: 'bottom', endAnchor: 'left', archify: { variant: 'dashed' } }
];

export const waterfallDiagram = {
    id: 'checkout-waterfall',
    label: 'Checkout Latency (Waterfall)',
    type: 'waterfall',
    connections,
    chapters: [{ id: 'critical-path', label: 'Checkout critical path', summary: 'Auth (55ms), Inventory Reserve (115ms), and Card Charge (210ms) account for 380ms of the 440ms request.', stops: ['auth', 'inventory', 'charge', 'receipt'] }],
    canvas: {
        type: 'container',
        id: 'waterfall-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections,
                lineOption: { path: 'orthogonal', cornerRadius: 8, stubLength: 16, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 7 },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.waterfall-node' }
            })
        ],
        style: { position: 'relative', width: '1320px', height: '540px', overflow: 'hidden' },
        components: [
            { type: 'label', cap: 'POST /v2/checkout Trace Waterfall (440ms total)', style: { position: 'absolute', left: '40px', top: '24px', fontSize: '20px', fontWeight: 700, padding: '0' } },
            waterfallAxis({ left: 290, top: 72, width: 960, height: 420, totalMs: 480, stepMs: 80 }),
            ...waterfallSpanRow({
                id: 'span-root',
                semId: 'root',
                label: 'POST /v2/checkout',
                kind: 'request',
                startMs: 0,
                durationMs: 440,
                totalMs: 480,
                axisLeft: 290,
                axisWidth: 960,
                top: 108,
                height: 48,
                hasChildren: true,
                detail: 'HTTP 200 · API Gateway',
                explanation: 'End-to-end synchronous checkout request envelope.'
            }),
            ...waterfallSpanRow({
                id: 'span-auth',
                semId: 'auth',
                label: 'Auth Token Verify',
                kind: 'cache',
                startMs: 10,
                durationMs: 55,
                totalMs: 480,
                axisLeft: 290,
                axisWidth: 960,
                top: 174,
                height: 48,
                indent: 1,
                detail: 'Redis JWKS hit',
                explanation: 'Validates JWT signature and session revocation cache.'
            }),
            ...waterfallSpanRow({
                id: 'span-inventory',
                semId: 'inventory',
                label: 'Inventory Reserve',
                kind: 'database',
                startMs: 75,
                durationMs: 115,
                totalMs: 480,
                axisLeft: 290,
                axisWidth: 960,
                top: 240,
                height: 48,
                indent: 1,
                critical: true,
                detail: 'Postgres row lock',
                explanation: 'Decrements available stock under SELECT FOR UPDATE.'
            }),
            ...waterfallSpanRow({
                id: 'span-tax',
                semId: 'tax',
                label: 'Tax Quote (Parallel)',
                kind: 'service',
                startMs: 75,
                durationMs: 70,
                totalMs: 480,
                axisLeft: 290,
                axisWidth: 960,
                top: 306,
                height: 48,
                indent: 1,
                detail: 'Runs alongside reserve',
                explanation: 'Non-blocking parallel RPC completing before card capture.'
            }),
            ...waterfallSpanRow({
                id: 'span-charge',
                semId: 'charge',
                label: 'PSP Card Charge',
                kind: 'critical',
                startMs: 205,
                durationMs: 190,
                totalMs: 480,
                axisLeft: 290,
                axisWidth: 960,
                top: 372,
                height: 48,
                indent: 1,
                critical: true,
                detail: 'Dominant critical span',
                explanation: 'External payment processor authorization + capture round-trip.'
            }),
            ...waterfallSpanRow({
                id: 'span-receipt',
                semId: 'receipt',
                label: 'Emit Receipt Event',
                kind: 'queue',
                startMs: 400,
                durationMs: 35,
                totalMs: 480,
                axisLeft: 290,
                axisWidth: 960,
                top: 438,
                height: 48,
                indent: 1,
                detail: 'Kafka ack',
                explanation: 'Publishes immutable receipt event for async email dispatch.'
            })
        ]
    }
};

export const diagrams = [waterfallDiagram];
export default createDiagramViewer({ id: 'archify-waterfall-viewer', title: 'Checkout Latency (Waterfall)', diagrams });
