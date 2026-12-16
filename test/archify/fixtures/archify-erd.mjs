import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { domainBand, erdTableCard } from '../../../jam-archify/assets/diagram-builders.mjs';

const connections = [
    {
        id: 'fk-orders-users',
        from: '#tbl-orders',
        to: '#tbl-users',
        startAnchor: 'left',
        endAnchor: 'right',
        labelTarget: '#lbl-orders-users',
        archify: { label: 'N:1 customer_id', cardinality: 'N:1', variant: 'many-to-one' }
    },
    {
        id: 'fk-items-orders',
        from: '#tbl-items',
        to: '#tbl-orders',
        startAnchor: 'left',
        endAnchor: 'right',
        labelTarget: '#lbl-items-orders',
        archify: { label: 'N:1 order_id', cardinality: 'N:1', variant: 'identifying' }
    },
    {
        id: 'fk-shipments-orders',
        from: '#tbl-shipments',
        to: '#tbl-orders',
        startAnchor: 'left',
        endAnchor: 'bottom',
        labelTarget: '#lbl-shipments-orders',
        archify: { label: '1:1 order_id', cardinality: '1:1', variant: 'one-to-one' }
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

export const erdDiagram = {
    id: 'commerce-erd',
    label: 'Commerce Schema (ERD)',
    type: 'erd',
    connections,
    chapters: [
        { id: 'order-keys', label: 'Order foreign-key chain', summary: 'Order items and shipments reference orders, which reference users.', stops: ['items', 'orders', 'users'] }
    ],
    canvas: {
        type: 'container',
        id: 'erd-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections,
                lineOption: { path: 'orthogonal', cornerRadius: 10, stubLength: 24, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 8 },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.erd-node' }
            })
        ],
        style: { position: 'relative', width: '1380px', height: '600px', overflow: 'hidden' },
        components: [
            { type: 'label', cap: 'Commerce Relational Schema (ERD)', style: { position: 'absolute', left: '40px', top: '24px', fontSize: '20px', fontWeight: 700, padding: '0' } },
            domainBand({ id: 'domain-commerce', label: 'Commerce Domain', subtitle: 'Accounts & Orders', left: 36, top: 68, width: 734, height: 470 }),
            domainBand({ id: 'domain-fulfillment', label: 'Fulfillment Domain', subtitle: 'Line Items & Shipping', left: 820, top: 68, width: 520, height: 470 }),
            erdTableCard({
                id: 'tbl-users',
                semId: 'users',
                label: 'users',
                kind: 'table',
                domain: 'domain-commerce',
                row: 0,
                col: 0,
                left: 56,
                top: 120,
                width: 256,
                explanation: 'Canonical account table owning login identity and billing email.',
                columns: [
                    { name: 'id', type: 'uuid', key: 'pk' },
                    { name: 'email', type: 'text', key: 'uk' },
                    { name: 'plan_tier', type: 'text' },
                    { name: 'created_at', type: 'timestamptz' }
                ]
            }),
            erdTableCard({
                id: 'tbl-orders',
                semId: 'orders',
                label: 'orders',
                kind: 'table',
                domain: 'domain-commerce',
                row: 0,
                col: 1,
                left: 482,
                top: 120,
                width: 264,
                explanation: 'Placed purchase header linking customer identity to currency totals.',
                columns: [
                    { name: 'id', type: 'uuid', key: 'pk' },
                    { name: 'customer_id', type: 'uuid', key: 'fk', references: 'users.id' },
                    { name: 'status', type: 'text' },
                    { name: 'total_cents', type: 'integer' }
                ]
            }),
            erdTableCard({
                id: 'tbl-items',
                semId: 'items',
                label: 'order_items',
                kind: 'junction',
                domain: 'domain-fulfillment',
                row: 0,
                col: 2,
                left: 910,
                top: 120,
                width: 276,
                explanation: 'Line-item junction connecting orders to immutable SKU snapshots.',
                columns: [
                    { name: 'id', type: 'uuid', key: 'pk' },
                    { name: 'order_id', type: 'uuid', key: 'fk', references: 'orders.id' },
                    { name: 'sku', type: 'text' },
                    { name: 'quantity', type: 'integer' }
                ]
            }),
            erdTableCard({
                id: 'tbl-shipments',
                semId: 'shipments',
                label: 'shipments',
                kind: 'table',
                domain: 'domain-fulfillment',
                row: 1,
                col: 2,
                left: 910,
                top: 344,
                width: 276,
                explanation: 'Physical carrier tracking record tied one-to-one with a fulfilled order.',
                columns: [
                    { name: 'id', type: 'uuid', key: 'pk' },
                    { name: 'order_id', type: 'uuid', key: 'fk', references: 'orders.id' },
                    { name: 'carrier', type: 'text' },
                    { name: 'tracking_no', type: 'text', key: 'uk' }
                ]
            }),
            labelPill('lbl-orders-users', 'N:1 customer_id'),
            labelPill('lbl-items-orders', 'N:1 order_id'),
            labelPill('lbl-shipments-orders', '1:1 order_id')
        ]
    }
};

export const diagrams = [erdDiagram];
export default createDiagramViewer({ id: 'archify-erd-viewer', title: 'Commerce Schema (ERD)', diagrams });
