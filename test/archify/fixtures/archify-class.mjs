import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { classTypeCard } from '../../../jam-archify/assets/diagram-builders.mjs';

const connections = [
    {
        id: 'rel-service-gateway',
        from: '#cls-service',
        to: '#cls-gateway',
        startAnchor: 'right',
        endAnchor: 'left',
        labelTarget: '#lbl-service-gateway',
        archify: { label: 'uses', variant: 'dependency' }
    },
    {
        id: 'rel-stripe-gateway',
        from: '#cls-stripe',
        to: '#cls-gateway',
        startAnchor: 'top',
        endAnchor: 'bottom',
        type: 'dashed',
        endSymbol: 'hollowArrow',
        endSymbolSize: 10,
        labelTarget: '#lbl-stripe-gateway',
        archify: { label: 'implements', variant: 'realization' }
    },
    {
        id: 'rel-service-ledger',
        from: '#cls-service',
        to: '#cls-ledger',
        startAnchor: 'bottom',
        endAnchor: 'top',
        labelTarget: '#lbl-service-ledger',
        archify: { label: 'composes', variant: 'composition' }
    },
    {
        id: 'rel-ledger-status',
        from: '#cls-ledger',
        to: '#cls-status',
        startAnchor: 'right',
        endAnchor: 'left',
        labelTarget: '#lbl-ledger-status',
        archify: { label: 'state', variant: 'association' }
    }
];

const labelPill = (id, cap) => ({
    type: 'label',
    id,
    cap,
    styles: ['color.default', 'background.default', 'border.subtle', 'border(radius:s)'],
    style: {
        fontSize: '11px',
        fontWeight: 700,
        padding: '3px 8px',
        whiteSpace: 'nowrap',
        zIndex: 3
    }
});

export const classDiagram = {
    id: 'payment-class',
    label: 'Payment Modules (Class)',
    type: 'class',
    connections,
    chapters: [{ id: 'charge-types', label: 'Charge abstraction and ledger', summary: 'PaymentService delegates to PaymentGateway and records ChargeStatus in LedgerEntry.', stops: ['service', 'gateway', 'ledger', 'status'] }],
    canvas: {
        type: 'container',
        id: 'class-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections,
                lineOption: { path: 'orthogonal', cornerRadius: 10, stubLength: 24, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 8 },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.class-node' }
            })
        ],
        style: { position: 'relative', width: '1180px', height: '620px', overflow: 'hidden' },
        components: [
            { type: 'label', cap: 'Payment Domain Types (UML Class)', style: { position: 'absolute', left: '40px', top: '24px', fontSize: '20px', fontWeight: 700, padding: '0' } },
            classTypeCard({
                id: 'cls-service',
                semId: 'service',
                label: 'PaymentService',
                kind: 'class',
                left: 60,
                top: 90,
                width: 290,
                explanation: 'Coordinates idempotent charge creation and double-entry ledger recording.',
                attributes: [
                    { visibility: '-', name: 'gateway', type: 'PaymentGateway' },
                    { visibility: '-', name: 'ledger', type: 'LedgerEntry[]' }
                ],
                methods: [
                    { visibility: '+', name: 'charge(orderId, cents)' },
                    { visibility: '+', name: 'refund(chargeId)' }
                ]
            }),
            classTypeCard({
                id: 'cls-gateway',
                semId: 'gateway',
                label: 'PaymentGateway',
                kind: 'interface',
                left: 520,
                top: 101,
                width: 280,
                explanation: 'Provider-agnostic settlement contract implemented by external PSP adapters.',
                methods: [
                    { visibility: '+', name: 'authorize(req)' },
                    { visibility: '+', name: 'capture(authId)' },
                    { visibility: '+', name: 'void(authId)' }
                ]
            }),
            classTypeCard({
                id: 'cls-stripe',
                semId: 'stripe',
                label: 'StripeAdapter',
                kind: 'class',
                left: 520,
                top: 340,
                width: 280,
                explanation: 'Stripe HTTP client adapter mapping idempotency keys and webhook signatures.',
                attributes: [{ visibility: '-', name: 'apiKey', type: 'string' }],
                methods: [
                    { visibility: '+', name: 'authorize(req)' },
                    { visibility: '+', name: 'capture(authId)' }
                ]
            }),
            classTypeCard({
                id: 'cls-ledger',
                semId: 'ledger',
                label: 'LedgerEntry',
                kind: 'struct',
                left: 60,
                top: 350,
                width: 290,
                explanation: 'Immutable accounting row appended for every state change.',
                attributes: [
                    { visibility: '+', name: 'entryId', type: 'uuid' },
                    { visibility: '+', name: 'amountCents', type: 'int' },
                    { visibility: '+', name: 'status', type: 'ChargeStatus' }
                ]
            }),
            classTypeCard({
                id: 'cls-status',
                semId: 'status',
                label: 'ChargeStatus',
                kind: 'enum',
                left: 880,
                top: 350,
                width: 230,
                explanation: 'Closed set of legal payment lifecycle states.',
                attributes: [
                    { visibility: ' ', name: 'PENDING' },
                    { visibility: ' ', name: 'CAPTURED' },
                    { visibility: ' ', name: 'REFUNDED' }
                ]
            }),
            labelPill('lbl-service-gateway', 'uses'),
            labelPill('lbl-stripe-gateway', 'implements'),
            labelPill('lbl-service-ledger', 'composes'),
            labelPill('lbl-ledger-status', 'state')
        ]
    }
};

export const diagrams = [classDiagram];
export default createDiagramViewer({ id: 'archify-class-viewer', title: 'Payment Modules (Class)', diagrams });
