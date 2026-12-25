import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { domainBand, erdTableCard, erdConnectionOption, classTypeCard, connectionVariantOption, timelineHeader, timelineAxis, timelineLane, timelineEventItem, computeTimelineLayout, treeNodeCard, computeTreeLayout } from '../../../jam-archify/assets/diagram-builders.mjs';

const labelPill = (id, cap) => ({
    type: 'label',
    id,
    cap,
    styles: ['color.default', 'background.higher', 'border.subtle', 'border(radius:s)'],
    style: {
        fontSize: '10.5px',
        fontWeight: 700,
        padding: '2px 7px',
        whiteSpace: 'nowrap',
        zIndex: 4
    }
});

// 1. ERD: Multi-domain with 4-table wrapped domain, composite ['pk', 'fk'] junction, previousType, and true crow's-foot markers
const erdConnections = [
    {
        id: 'erd-orders-users',
        from: '#p2b-tbl-users',
        to: '#p2b-tbl-orders',
        startAnchor: 'right',
        endAnchor: 'left',
        labelTarget: '#p2b-lbl-ou',
        ...erdConnectionOption({ fromCardinality: 'one', toCardinality: 'many', fromOptional: false, toOptional: true, identifying: true }),
        archify: { label: '1 : 0..N places', variant: 'one-to-many', fromCardinality: 'one', toCardinality: 'many', toOptional: true }
    },
    {
        id: 'erd-orders-items',
        from: '#p2b-tbl-orders',
        to: '#p2b-tbl-items',
        startAnchor: 'right',
        endAnchor: 'left',
        labelTarget: '#p2b-lbl-oi',
        ...erdConnectionOption({ fromCardinality: 'one', toCardinality: 'many', fromOptional: false, toOptional: false, identifying: true }),
        archify: { label: '1 : 1..N contains', variant: 'identifying', fromCardinality: 'one', toCardinality: 'many' }
    },
    {
        id: 'erd-orders-refunds',
        from: '#p2b-tbl-orders',
        to: '#p2b-tbl-refunds',
        startAnchor: 'bottom',
        endAnchor: 'top',
        labelTarget: '#p2b-lbl-or',
        ...erdConnectionOption({ fromCardinality: 'one', toCardinality: 'one', fromOptional: false, toOptional: true, identifying: false }),
        archify: { label: '1 : 0..1 refund', variant: 'non-identifying', fromCardinality: 'one', toCardinality: 'one', toOptional: true, identifying: false }
    },
    {
        id: 'erd-items-tags',
        from: '#p2b-tbl-items',
        to: '#p2b-tbl-tags',
        startAnchor: 'bottom',
        endAnchor: 'top',
        labelTarget: '#p2b-lbl-it',
        ...erdConnectionOption({ fromCardinality: 'many', toCardinality: 'many', fromOptional: true, toOptional: true, identifying: false }),
        archify: { label: '0..N : 0..N tagged', variant: 'many-to-many', fromCardinality: 'many', toCardinality: 'many', fromOptional: true, toOptional: true, identifying: false }
    }
];

export const p2bErdDiagram = {
    id: 'p2b-erd',
    label: 'Commerce ERD (Crow-Foot + Domains)',
    type: 'erd',
    connections: erdConnections,
    canvas: {
        type: 'container',
        id: 'p2b-erd-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections: erdConnections,
                lineOption: { path: 'orthogonal', cornerRadius: 10, stubLength: 24, color: 'var(--jam-color-fg-subtle)', width: 2, startSymbol: 'none', endSymbol: 'none' },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.erd-node' }
            })
        ],
        style: { position: 'relative', width: '1320px', height: '660px', overflow: 'hidden' },
        components: [
            { type: 'label', cap: 'Commerce Schema — Domain Hues & Crow-Foot Notation', style: { position: 'absolute', left: '40px', top: '22px', fontSize: '19px', fontWeight: 700, padding: '0' } },
            domainBand({ id: 'dom-core', label: 'Core Commerce', subtitle: '4-table wrapped domain', left: 32, top: 68, width: 830, height: 520, toneIndex: 0 }),
            domainBand({ id: 'dom-catalog', label: 'Catalog Metadata', subtitle: 'Tagging', left: 900, top: 68, width: 388, height: 520, toneIndex: 2 }),
            erdTableCard({
                id: 'p2b-tbl-users',
                semId: 'users',
                label: 'users',
                domain: 'dom-core',
                toneIndex: 0,
                row: 0,
                col: 0,
                left: 52,
                top: 118,
                width: 240,
                columns: [
                    { name: 'id', type: 'uuid', key: 'pk' },
                    { name: 'email', type: 'text', key: 'uk' },
                    { name: 'tier', type: 'text' },
                    { name: 'created_at', type: 'timestamptz' }
                ]
            }),
            erdTableCard({
                id: 'p2b-tbl-orders',
                semId: 'orders',
                label: 'orders',
                domain: 'dom-core',
                toneIndex: 0,
                row: 0,
                col: 1,
                left: 448,
                top: 118,
                width: 274,
                columns: [
                    { name: 'id', type: 'uuid', key: 'pk' },
                    { name: 'user_id', type: 'uuid', key: 'fk', references: 'users.id' },
                    { name: 'total_cents', type: 'bigint', previousType: 'int' },
                    { name: 'status', type: 'text' }
                ]
            }),
            erdTableCard({
                id: 'p2b-tbl-refunds',
                semId: 'refunds',
                label: 'order_refunds',
                domain: 'dom-core',
                toneIndex: 0,
                row: 1,
                col: 0,
                left: 448,
                top: 378,
                width: 274,
                columns: [
                    { name: 'id', type: 'uuid', key: 'pk' },
                    { name: 'order_id', type: 'uuid', key: ['fk', 'uk'], references: 'orders.id' },
                    { name: 'reason', type: 'text' }
                ]
            }),
            erdTableCard({
                id: 'p2b-tbl-items',
                semId: 'items',
                label: 'order_items',
                kind: 'junction',
                domain: 'dom-catalog',
                toneIndex: 2,
                row: 0,
                col: 2,
                left: 924,
                top: 118,
                width: 332,
                columns: [
                    { name: 'order_id', type: 'uuid', key: ['pk', 'fk'], references: 'orders.id' },
                    { name: 'sku_code', type: 'text', key: 'pk' },
                    { name: 'unit_price_cents', type: 'bigint' },
                    { name: 'quantity', type: 'int' }
                ]
            }),
            erdTableCard({
                id: 'p2b-tbl-tags',
                semId: 'tags',
                label: 'sku_tags',
                domain: 'dom-catalog',
                toneIndex: 2,
                row: 1,
                col: 2,
                left: 924,
                top: 378,
                width: 332,
                columns: [
                    { name: 'id', type: 'uuid', key: 'pk' },
                    { name: 'slug', type: 'text', key: 'uk' },
                    { name: 'category', type: 'text' }
                ]
            }),
            labelPill('p2b-lbl-ou', '1 : 0..N places'),
            labelPill('p2b-lbl-oi', '1 : 1..N contains'),
            labelPill('p2b-lbl-or', '1 : 0..1 refund'),
            labelPill('p2b-lbl-it', '0..N : 0..N tagged')
        ]
    }
};

// 2. Class: 5 UML kinds (class, abstract, interface, enum, record) + all 6 UML relationships
const classConnections = [
    {
        id: 'p2b-cls-inh',
        from: '#p2b-cls-stripe',
        to: '#p2b-cls-base',
        startAnchor: 'top',
        endAnchor: 'bottom',
        labelTarget: '#p2b-clbl-inh',
        ...connectionVariantOption('inheritance'),
        archify: { label: 'extends', variant: 'inheritance' }
    },
    {
        id: 'p2b-cls-real',
        from: '#p2b-cls-base',
        to: '#p2b-cls-iface',
        startAnchor: 'right',
        endAnchor: 'left',
        labelTarget: '#p2b-clbl-real',
        ...connectionVariantOption('realization'),
        archify: { label: 'implements', variant: 'realization' }
    },
    {
        id: 'p2b-cls-comp',
        from: '#p2b-cls-service',
        to: '#p2b-cls-record',
        startAnchor: 'bottom',
        endAnchor: 'top',
        labelTarget: '#p2b-clbl-comp',
        ...connectionVariantOption('composition'),
        archify: { label: 'owns', variant: 'composition' }
    },
    {
        id: 'p2b-cls-agg',
        from: '#p2b-cls-service',
        to: '#p2b-cls-base',
        startAnchor: 'right',
        endAnchor: 'left',
        labelTarget: '#p2b-clbl-agg',
        ...connectionVariantOption('aggregation'),
        archify: { label: 'delegates', variant: 'aggregation' }
    },
    {
        id: 'p2b-cls-assoc',
        from: '#p2b-cls-record',
        to: '#p2b-cls-enum',
        startAnchor: 'right',
        endAnchor: 'left',
        labelTarget: '#p2b-clbl-assoc',
        ...connectionVariantOption('association'),
        archify: { label: 'status', variant: 'association' }
    },
    {
        id: 'p2b-cls-dep',
        from: '#p2b-cls-stripe',
        to: '#p2b-cls-enum',
        startAnchor: 'left',
        endAnchor: 'right',
        labelTarget: '#p2b-clbl-dep',
        ...connectionVariantOption('dependency'),
        archify: { label: 'maps', variant: 'dependency' }
    }
];

export const p2bClassDiagram = {
    id: 'p2b-class',
    label: 'Settlement Types (UML Class)',
    type: 'class',
    connections: classConnections,
    canvas: {
        type: 'container',
        id: 'p2b-class-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections: classConnections,
                lineOption: { path: 'orthogonal', cornerRadius: 10, stubLength: 24, color: 'var(--jam-color-fg-subtle)', width: 2, startSymbol: 'none', endSymbol: 'none' },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.class-node' }
            })
        ],
        style: { position: 'relative', width: '1340px', height: '640px', overflow: 'hidden' },
        components: [
            { type: 'label', cap: 'Settlement Domain — 5 UML Kinds & 6 Relationship Notations', style: { position: 'absolute', left: '40px', top: '22px', fontSize: '19px', fontWeight: 700, padding: '0' } },
            classTypeCard({
                id: 'p2b-cls-service',
                semId: 'service',
                label: 'SettlementService',
                kind: 'class',
                left: 44,
                top: 90,
                width: 280,
                attributes: [{ visibility: 'private', name: 'gateway', type: 'BaseGateway' }],
                methods: [
                    { visibility: 'public', name: 'settle', parameters: ['id: string'], returns: 'Receipt' },
                    { visibility: 'public', name: 'defaultInstance', returns: 'SettlementService', static: true }
                ]
            }),
            classTypeCard({
                id: 'p2b-cls-base',
                semId: 'base',
                label: 'BaseGateway',
                kind: 'abstract',
                left: 492,
                top: 93,
                width: 280,
                attributes: [{ visibility: 'protected', name: 'timeoutMs', type: 'number' }],
                methods: [
                    { visibility: 'public', name: 'authorize', parameters: ['req: AuthReq'], returns: 'AuthRes', abstract: true },
                    { visibility: 'protected', name: 'sign', parameters: ['body: string'], returns: 'string' }
                ]
            }),
            classTypeCard({
                id: 'p2b-cls-iface',
                semId: 'iface',
                label: 'PaymentGateway',
                kind: 'interface',
                left: 950,
                top: 111,
                width: 280,
                methods: [
                    { visibility: 'public', name: 'authorize', parameters: ['req: AuthReq'], returns: 'AuthRes' },
                    { visibility: 'public', name: 'capture', parameters: ['authId: string'], returns: 'void' }
                ]
            }),
            classTypeCard({
                id: 'p2b-cls-record',
                semId: 'record',
                label: 'Receipt',
                kind: 'record',
                left: 44,
                top: 374,
                width: 280,
                attributes: [
                    { visibility: 'public', name: 'id', type: 'uuid' },
                    { visibility: 'public', name: 'amountCents', type: 'bigint' },
                    { visibility: 'public', name: 'state', type: 'ChargeState' }
                ]
            }),
            classTypeCard({
                id: 'p2b-cls-enum',
                semId: 'status',
                label: 'ChargeState',
                kind: 'enum',
                left: 440,
                top: 374,
                width: 220,
                attributes: [
                    { visibility: ' ', name: 'AUTHORIZED' },
                    { visibility: ' ', name: 'SETTLED' },
                    { visibility: ' ', name: 'FAILED' }
                ]
            }),
            classTypeCard({
                id: 'p2b-cls-stripe',
                semId: 'stripe',
                label: 'StripeGateway',
                kind: 'class',
                left: 816,
                top: 385,
                width: 280,
                attributes: [{ visibility: 'private', name: 'apiKey', type: 'string' }],
                methods: [{ visibility: 'public', name: 'authorize', parameters: ['req: AuthReq'], returns: 'AuthRes' }]
            }),
            labelPill('p2b-clbl-inh', 'extends'),
            labelPill('p2b-clbl-real', 'implements'),
            labelPill('p2b-clbl-comp', 'owns'),
            labelPill('p2b-clbl-agg', 'delegates'),
            labelPill('p2b-clbl-assoc', 'status'),
            labelPill('p2b-clbl-dep', 'maps')
        ]
    }
};

// 3. Timeline: ISO-8601 proportional + disclosed 6h axis break + above/below stems & haloed pins
const tlLayout = computeTimelineLayout({
    timezone: 'UTC',
    breaks: 'auto',
    axisWidth: 920,
    topOffset: 94,
    events: [
        { id: 'deploy', at: '2026-12-20T09:00:00Z', title: 'Canary v3.4 Deployed', kind: 'change', lane: 'Edge API', detail: '10% traffic shifted' },
        { id: 'spike', at: '2026-12-20T09:12:00Z', title: 'Checkout 5xx Alert', kind: 'alert', lane: 'Edge API', detail: '4.8% error budget burn' },
        { id: 'ack', at: '2026-12-20T09:15:00Z', title: 'On-Call Ack & Triage', kind: 'action', lane: 'Incident Ops', detail: 'Isolated pool exhaustion' },
        { id: 'rollback', at: '2026-12-20T09:26:00Z', title: 'Helm Rollback Complete', kind: 'action', lane: 'Incident Ops', detail: 'Reverted to v3.3.9' },
        { id: 'stable', at: '2026-12-20T09:38:00Z', title: 'SLO Recovered', kind: 'recovery', lane: 'Edge API', detail: 'Error rate < 0.05%' },
        { id: 'postmortem', at: '2026-12-20T15:40:00Z', title: 'Postmortem Action Items', kind: 'default', lane: 'Incident Ops', detail: 'Added pool cap guard' }
    ]
});

export const p2bTimelineDiagram = {
    id: 'p2b-timeline',
    label: 'Incident Timeline (ISO-8601 + Break)',
    type: 'timeline',
    connections: [],
    canvas: {
        type: 'container',
        id: 'p2b-timeline-canvas',
        styles: ['color.default', 'background.default', Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 })],
        style: { position: 'relative', width: `${tlLayout.canvasWidth}px`, height: `${tlLayout.canvasHeight}px`, overflow: 'hidden' },
        components: [
            timelineHeader({
                id: 'p2b-tl-hdr',
                left: tlLayout.labelLeft,
                top: 20,
                width: tlLayout.canvasWidth - tlLayout.labelLeft * 2,
                title: 'Checkout 5xx Incident — Proportional ISO-8601 Timeline',
                evidence: 'observed',
                timezone: 'UTC'
            }),
            timelineAxis({
                id: 'p2b-tl-axis',
                left: tlLayout.axisLeft,
                top: tlLayout.axisTop,
                width: tlLayout.axisWidth,
                ticks: tlLayout.ticks,
                breaks: tlLayout.breaks
            }),
            ...tlLayout.lanes.map((lane) => timelineLane(lane)),
            ...tlLayout.items.flatMap((item) => timelineEventItem(item))
        ]
    }
};

// 4. Tree: Subtree hues + compact vertical stacked leaf list (>=3 leaves) + initial collapsed branch
const treeLayout = computeTreeLayout({
    direction: 'down',
    leafStackThreshold: 3,
    topOffset: 86,
    nodes: [
        { id: 'root', label: 'Jam-Archify v3.4', kind: 'root', sublabel: 'Native JAML diagram system' },
        { id: 'rt', label: 'Core Runtime', parent: 'root', kind: 'branch', sublabel: 'Jam-UI plugins' },
        { id: 'l1', label: 'Lychee Routing', parent: 'rt', kind: 'leaf', sublabel: 'Orthogonal + markers' },
        { id: 'l2', label: 'Pear Camera', parent: 'rt', kind: 'leaf', sublabel: 'Pan / zoom / fit' },
        { id: 'l3', label: 'Papaya Popups', parent: 'rt', kind: 'leaf', sublabel: 'Passport & menus' },
        { id: 'l4', label: 'Artifact Export', parent: 'rt', kind: 'leaf', sublabel: 'PNG / SVG / WebM' },
        { id: 'wf', label: 'Skill Workflows', parent: 'root', kind: 'branch', sublabel: 'Initially collapsed', collapsed: true },
        { id: 'w1', label: 'Explainer Mode', parent: 'wf', kind: 'leaf' },
        { id: 'w2', label: 'Story Player', parent: 'wf', kind: 'leaf' },
        { id: 'qa', label: 'Quality Gates', parent: 'root', kind: 'branch', sublabel: 'Verification' },
        { id: 'q1', label: 'Native Authoring', parent: 'qa', kind: 'leaf' },
        { id: 'q2', label: 'Chrome Geometry', parent: 'qa', kind: 'leaf' }
    ]
});

export const p2bTreeDiagram = {
    id: 'p2b-tree',
    label: 'Platform Tree (Stacked Leaves + Collapsed)',
    type: 'tree',
    connections: treeLayout.connections,
    canvas: {
        type: 'container',
        id: 'p2b-tree-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections: treeLayout.connections,
                lineOption: { path: 'orthogonal', cornerRadius: 10, stubLength: 16, color: 'var(--jam-color-fg-subtle)', width: 2, startSymbol: 'none', endSymbol: 'none' },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.tree-node' }
            })
        ],
        style: { position: 'relative', width: `${treeLayout.canvasWidth}px`, height: `${treeLayout.canvasHeight}px`, overflow: 'hidden' },
        components: [{ type: 'label', cap: 'Platform Capabilities — Subtree Hues, Stacked Leaves & Initial Collapse', style: { position: 'absolute', left: '40px', top: '22px', fontSize: '19px', fontWeight: 700, padding: '0' } }, ...treeLayout.nodes.map((node) => treeNodeCard(node))]
    }
};

export const diagrams = [p2bErdDiagram, p2bClassDiagram, p2bTimelineDiagram, p2bTreeDiagram];
export default createDiagramViewer({
    id: 'archify-phase2b-parity-viewer',
    title: 'Jam-Archify Phase 2B Parity (ERD · Class · Timeline · Tree)',
    diagrams
});
