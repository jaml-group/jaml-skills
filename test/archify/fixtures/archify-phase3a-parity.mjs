import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { archBoundary, archNode, computeArchitectureBoundaries, dataflowStageColumn, computeDataflowLayout, lifecycleState, computeLifecycleLayout, workflowPhaseHeader, workflowGroupBox, workflowLane, computeWorkflowLayout, computeSequenceLayout, connectionVariantOption, edgeLabel } from '../../../jam-archify/assets/diagram-builders.mjs';

// 1. Dataflow: 4 vertical stage columns + classifications + dynamic CJK/detail height + reader cards
const dfLayout = computeDataflowLayout({
    stages: [
        { id: 'ingest', label: 'Ingest', subtitle: 'Edge capture' },
        { id: 'enrich', label: 'Enrich', subtitle: 'Identity join' },
        { id: 'govern', label: 'Govern', subtitle: 'PII redaction' },
        { id: 'serve', label: 'Serve', subtitle: 'Analytics' }
    ],
    nodes: [
        { id: 'sdk', label: 'Client Telemetry SDK', kind: 'frontend', stage: 'ingest', icon: 'mobile', tag: 'EDGE', detail: 'Batches checkout & latency events every 5s.' },
        { id: 'webhook', label: 'PSP Webhook Collector', kind: 'external', stage: 'ingest', icon: 'webhook', tag: 'WEBHOOK', detail: 'Signed Stripe & Adyen settlement callbacks.' },
        { id: 'kafka', label: 'Event Bus · 实时事件总线', kind: 'messagebus', stage: 'enrich', icon: 'kafka', tag: 'STREAM', detail: 'Partitioned by tenantId with 7-day compaction & schema checks.' },
        { id: 'vault', label: 'PII Tokenization Vault', kind: 'security', stage: 'govern', icon: 'lock', tag: 'KMS', detail: 'Replaces email & PAN tokens before warehouse load.' },
        { id: 'lake', label: 'Iceberg Analytics Lake', kind: 'database', stage: 'serve', icon: 'database', tag: 'WAREHOUSE', detail: 'Columnar parquet tables partitioned by event date.' }
    ],
    flows: [
        {
            id: 'df1',
            from: 'sdk',
            to: 'kafka',
            label: 'Clickstream',
            classification: 'stream',
            detail: 'Protobuf batch over mTLS with gzip compression.',
            citations: [{ label: 'Collector', path: 'services/ingest/collector.ts', line: 42 }]
        },
        {
            id: 'df2',
            from: 'webhook',
            to: 'kafka',
            label: 'Settlement Hook',
            classification: 'PII',
            variant: 'security',
            detail: 'HMAC-SHA256 verified webhook containing customer billing email.',
            citations: [{ label: 'Webhook', path: 'services/ingest/psp.ts', line: 88 }]
        },
        {
            id: 'df3',
            from: 'kafka',
            to: 'vault',
            label: 'Raw Envelope',
            classification: 'PII',
            variant: 'security',
            detail: 'Encrypted in transit; tokenized before downstream fan-out.'
        },
        {
            id: 'df4',
            from: 'vault',
            to: 'lake',
            label: 'Redacted Parquet',
            classification: 'audit',
            variant: 'emphasis',
            detail: 'Append-only snapshot committed every 60 seconds.'
        }
    ]
});

export const p3aDataflowDiagram = {
    id: 'p3a-dataflow',
    label: 'Dataflow (Stage Columns)',
    type: 'dataflow',
    cards: [
        { title: 'Zero-PII Warehouse Guarantee', badge: 'GOVERNANCE', tone: 'success', body: 'All PII fields are tokenized inside the Govern stage before reaching Iceberg.' },
        { title: 'Ingestion SLO', badge: 'p99 < 450ms', tone: 'primary', body: 'Edge SDK and webhook payloads land in Kafka within 450ms end-to-end.' },
        { title: 'Audit Retention', badge: '365 DAYS', tone: 'neutral', body: 'Redacted parquet snapshots remain immutable for financial reconciliation.' }
    ],
    connections: dfLayout.connections,
    canvas: {
        type: 'container',
        id: 'p3a-dataflow-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections: dfLayout.connections,
                lineOption: { path: 'orthogonal', cornerRadius: 8, stubLength: 18, color: 'var(--jam-color-fg-subtle)', width: 2, endSymbol: 'arrow' },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.df-node' }
            })
        ],
        style: { position: 'relative', width: `${dfLayout.canvasWidth}px`, height: `${dfLayout.canvasHeight}px`, overflow: 'hidden' },
        components: [{ type: 'label', cap: 'Telemetry & Settlement Dataflow — 4 Stage Columns & Classifications', style: { position: 'absolute', left: '40px', top: '22px', fontSize: '19px', fontWeight: 700, padding: '0' } }, ...dfLayout.stages.map((s) => dataflowStageColumn(s)), ...dfLayout.nodes.map((n) => archNode({ ...n, className: 'df-node' })), ...dfLayout.edgeLabels]
    }
};

// 2. Lifecycle: mainPath spine + upper return loop + lower exception terminals + step badges + groups
const lcLayout = computeLifecycleLayout({
    mainPath: ['draft', 'authorized', 'captured', 'settled'],
    groups: [{ id: 'funds-held', label: 'Settlement Window', states: ['authorized', 'captured'] }],
    states: [
        { id: 'draft', label: 'Draft Intent', kind: 'start', step: '01', detail: 'Cart locked with idempotency key.' },
        { id: 'authorized', label: 'Authorized', kind: 'active', step: '02', group: 'PSP Hold', detail: 'Issuer reserve approved for 7d.' },
        { id: 'captured', label: 'Captured', kind: 'waiting', step: '03', group: 'Clearing', detail: 'Queued for nightly batch payout.' },
        { id: 'settled', label: 'Settled', kind: 'success', step: '04', detail: 'Funds posted to merchant ledger.' },
        { id: 'declined', label: 'Declined', kind: 'failure', detail: 'Risk or issuer hard decline.' },
        { id: 'refunded', label: 'Refunded', kind: 'neutral', detail: 'Full reversal posted to card.' }
    ],
    transitions: [
        { id: 'lc1', from: 'draft', to: 'authorized', label: 'authorize()', variant: 'emphasis', detail: 'Calls PSP 3DS + auth endpoint.', citations: [{ path: 'src/payments/state.ts', line: 61 }] },
        { id: 'lc2', from: 'authorized', to: 'captured', label: 'capture()', variant: 'emphasis', detail: 'Triggered on order fulfillment.' },
        { id: 'lc3', from: 'captured', to: 'settled', label: 'batch_settle', variant: 'emphasis', detail: 'Clearing file reconciled.' },
        { id: 'lc4', from: 'authorized', to: 'draft', label: 'reauthorize', variant: 'dashed', note: 'Hold expired after 7 days; rebuild intent.' },
        { id: 'lc5', from: 'draft', to: 'declined', label: 'risk_reject', variant: 'security', note: 'Fraud score > 0.85.' },
        { id: 'lc6', from: 'captured', to: 'refunded', label: 'issue_refund', variant: 'dashed', note: 'Customer cancellation prior to payout.' }
    ]
});

export const p3aLifecycleDiagram = {
    id: 'p3a-lifecycle',
    label: 'Lifecycle (mainPath + Loops)',
    type: 'lifecycle',
    cards: [
        { title: 'Happy Path Spine', badge: '4 STATES', tone: 'primary', body: 'Draft → Authorized → Captured → Settled progresses left-to-right with step badges.' },
        { title: 'Auto-Terminal Detection', badge: '3 TERMINALS', tone: 'warn', body: 'Settled, Declined, and Refunded carry zero out-degree and receive double-border cues.' }
    ],
    connections: lcLayout.connections,
    canvas: {
        type: 'container',
        id: 'p3a-lifecycle-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections: lcLayout.connections,
                lineOption: { path: 'orthogonal', cornerRadius: 8, stubLength: 18, color: 'var(--jam-color-fg-subtle)', width: 2, endSymbol: 'arrow' },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.lifecycle-node' }
            })
        ],
        style: { position: 'relative', width: `${lcLayout.canvasWidth}px`, height: `${lcLayout.canvasHeight}px`, overflow: 'hidden' },
        components: [{ type: 'label', cap: 'Payment Settlement Lifecycle — mainPath Spine, Return Loop & Terminals', style: { position: 'absolute', left: '44px', top: '22px', fontSize: '19px', fontWeight: 700, padding: '0' } }, ...lcLayout.groups.map((g) => workflowGroupBox(g)), ...lcLayout.states.map((s) => lifecycleState(s)), ...lcLayout.edgeLabels]
    }
};

// 3. Workflow: phases + groups + regular lanes + rose exception lane (flat canvas coordinates!)
const wfLayout = computeWorkflowLayout({
    phases: [
        { id: 'detect', label: 'Detect', subtitle: 'Alerts' },
        { id: 'triage', label: 'Triage', subtitle: 'Diagnosis' },
        { id: 'remediate', label: 'Remediate', subtitle: 'Close' }
    ],
    lanes: [
        { id: 'lane-sre', label: 'Edge SRE', variant: 'default' },
        { id: 'lane-plat', label: 'Platform Eng', variant: 'default' },
        { id: 'lane-exc', label: 'Escalation & Rollback', variant: 'exception' }
    ],
    groups: [{ id: 'triage-pair', label: 'Root-Cause Sync', steps: ['inspect', 'patch'] }],
    steps: [
        { id: 'page', label: 'SLO Burn Page', kind: 'security', lane: 'lane-sre', phase: 'detect', icon: 'alert', tag: 'PAGER', detail: '5xx > 1% triggers P1.' },
        { id: 'inspect', label: 'Trace & Metric Diff', kind: 'backend', lane: 'lane-sre', phase: 'triage', icon: 'metrics', tag: 'OBSERVE', detail: 'Correlate release sha.' },
        { id: 'patch', label: 'Config Hotfix PR', kind: 'backend', lane: 'lane-plat', phase: 'triage', icon: 'service', tag: 'CODE', detail: 'Raise DB pool cap.' },
        { id: 'verify', label: 'SLO Green Check', kind: 'cloud', lane: 'lane-plat', phase: 'remediate', icon: 'monitor', tag: 'VERIFY', detail: '15m error-free window.' },
        { id: 'rollback', label: 'Emergency Rollback', kind: 'security', lane: 'lane-exc', phase: 'remediate', icon: 'shield', tag: 'ABORT', detail: 'Helm revert to v3.3.9.' }
    ],
    edges: [
        { id: 'w1', from: 'page', to: 'inspect', label: 'ack 2m', variant: 'emphasis' },
        { id: 'w2', from: 'inspect', to: 'patch', label: 'pinpoint', variant: 'default' },
        { id: 'w3', from: 'patch', to: 'verify', label: 'rollout', variant: 'emphasis' },
        { id: 'w4', from: 'verify', to: 'rollback', label: 'blast > 5%', variant: 'security', detail: 'Immediate fallback if post-rollout error budget burn exceeds 5%.' }
    ]
});

export const p3aWorkflowDiagram = {
    id: 'p3a-workflow',
    label: 'Workflow (Phases + Exception Lane)',
    type: 'workflow',
    connections: wfLayout.connections,
    canvas: {
        type: 'container',
        id: 'p3a-workflow-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections: wfLayout.connections,
                lineOption: { path: 'orthogonal', cornerRadius: 8, stubLength: 16, color: 'var(--jam-color-fg-subtle)', width: 2, endSymbol: 'arrow' },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.wf-step' }
            })
        ],
        style: { position: 'relative', width: `${wfLayout.canvasWidth}px`, height: `${wfLayout.canvasHeight}px`, overflow: 'hidden' },
        components: [{ type: 'label', cap: 'Incident Response Workflow — Phases, Groups & Exception Lane', style: { position: 'absolute', left: '40px', top: '22px', fontSize: '19px', fontWeight: 700, padding: '0' } }, ...wfLayout.phases.map((p) => workflowPhaseHeader(p)), ...wfLayout.lanes.map((l) => workflowLane(l)), ...wfLayout.groups.map((g) => workflowGroupBox(g)), ...wfLayout.steps.map((s) => archNode({ ...s, className: 'wf-step' })), ...wfLayout.edgeLabels]
    }
};

// 4. Architecture: nested region + security-group boundaries[] with FLAT canvas-direct node coordinates
const archNodeSpecs = [
    { id: 'arch-client', semId: 'client', label: 'Web Checkout App', kind: 'external', icon: 'browser', tag: 'BROWSER', detail: 'Public browser session', left: 48, top: 186, width: 210, height: 96 },
    { id: 'arch-waf', semId: 'waf', label: 'Edge WAF & Auth', kind: 'security', icon: 'firewall', tag: 'ZERO TRUST', detail: 'JWT & rate-limit guard', left: 382, top: 186, width: 214, height: 96 },
    { id: 'arch-api', semId: 'api', label: 'Checkout API', kind: 'backend', icon: 'api', tag: 'SERVICE', detail: 'Idempotent order orchestration', left: 716, top: 186, width: 214, height: 96 },
    { id: 'arch-db', semId: 'db', label: 'Ledger Postgres', kind: 'database', icon: 'sql', tag: 'PRIMARY DB', detail: 'Encrypted RDS cluster', left: 1050, top: 186, width: 214, height: 96 }
];

const archBoundaryLayout = computeArchitectureBoundaries({
    nodes: archNodeSpecs,
    boundaries: [
        { id: 'sg-private', kind: 'security-group', tone: 'security', label: 'Private Data SG', subtitle: 'mTLS only', wraps: ['api', 'db'] },
        { id: 'region-us', kind: 'region', toneIndex: 0, label: 'us-east-1 Production Region', subtitle: 'AWS VPC', wraps: ['waf', 'api', 'db'] }
    ]
});

const archConnections = [
    {
        id: 'ae1',
        from: '#arch-client',
        to: '#arch-waf',
        startAnchor: 'right',
        endAnchor: 'left',
        ...connectionVariantOption('security'),
        labelTarget: '#ae1-lbl',
        archify: { variant: 'security', detail: 'TLS 1.3 ingress inspected by edge WAF rules.', citations: [{ label: 'Ingress', path: 'infra/waf/rules.tf', line: 19 }] }
    },
    {
        id: 'ae2',
        from: '#arch-waf',
        to: '#arch-api',
        startAnchor: 'right',
        endAnchor: 'left',
        ...connectionVariantOption('emphasis'),
        labelTarget: '#ae2-lbl',
        archify: { variant: 'emphasis', detail: 'Verified identity header forwarded over mTLS.' }
    },
    {
        id: 'ae3',
        from: '#arch-api',
        to: '#arch-db',
        startAnchor: 'right',
        endAnchor: 'left',
        ...connectionVariantOption('default'),
        labelTarget: '#ae3-lbl',
        archify: { variant: 'default', detail: 'Serializable ledger write transaction.' }
    }
];

export const p3aArchitectureDiagram = {
    id: 'p3a-architecture',
    label: 'Architecture (Flat Boundaries)',
    type: 'architecture',
    connections: archConnections,
    canvas: {
        type: 'container',
        id: 'p3a-architecture-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections: archConnections,
                lineOption: { path: 'orthogonal', cornerRadius: 8, stubLength: 16, color: 'var(--jam-color-fg-subtle)', width: 2, endSymbol: 'arrow' },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.arch-node' }
            })
        ],
        style: { position: 'relative', width: '1340px', height: '420px', overflow: 'hidden' },
        components: [{ type: 'label', cap: 'Checkout Production Architecture — Nested Flat Boundaries', style: { position: 'absolute', left: '48px', top: '24px', fontSize: '19px', fontWeight: 700, padding: '0' } }, ...archBoundaryLayout.boundaries.map((b) => archBoundary(b)), ...archNodeSpecs.map((n) => archNode({ ...n, boundaries: archBoundaryLayout.nodeBoundaries.get(n.semId) || [] })), edgeLabel({ id: 'ae1-lbl', text: 'HTTPS / JWT', variant: 'security' }), edgeLabel({ id: 'ae2-lbl', text: 'mTLS gRPC', variant: 'emphasis' }), edgeLabel({ id: 'ae3-lbl', text: 'SQL Write', variant: 'default' })]
    }
};

// 5. Sequence: wrapped participant headers + explicit activations + wrapped message notes + rightmost self-call + openArrow/dot
const seqLayout = computeSequenceLayout({
    columnFit: 'fixed',
    participants: [
        { id: 'browser', label: 'Checkout Browser Client', sublabel: 'SPA · React', kind: 'frontend' },
        { id: 'gateway', label: 'Payment Orchestration Gateway', sublabel: 'Go · gRPC', kind: 'backend' },
        { id: 'risk', label: 'Real-Time Risk Scoring Engine', sublabel: 'ML · Low-Latency', kind: 'security' }
    ],
    messages: [
        {
            id: 'sm1',
            from: 'browser',
            to: 'gateway',
            label: 'POST /v2/authorize',
            variant: 'emphasis',
            detail: 'Submits tokenized card intent and device fingerprint.',
            citations: [{ label: 'Handler', path: 'services/gateway/auth.go', line: 112 }]
        },
        {
            id: 'sm2',
            from: 'gateway',
            to: 'risk',
            label: 'EvaluateFraudScore(ctx)',
            variant: 'security',
            note: 'Timeout budget capped at 120ms; fail-open only for repeat trusted tenants.'
        },
        {
            id: 'sm3',
            from: 'risk',
            to: 'risk',
            label: 'FeatureCacheLookup()',
            variant: 'dashed',
            detail: 'Checks in-memory velocity counters before calling model server.'
        },
        {
            id: 'sm4',
            from: 'risk',
            to: 'gateway',
            label: 'score: 0.08 (ALLOW)',
            variant: 'return'
        },
        {
            id: 'sm5',
            from: 'gateway',
            to: 'browser',
            label: '200 OK · auth_token',
            variant: 'return'
        }
    ],
    activations: [
        { id: 'act-gw', participant: 'gateway', fromMessage: 'sm1', toMessage: 'sm5' },
        { id: 'act-risk', participant: 'risk', fromMessage: 'sm2', toMessage: 'sm4' }
    ],
    segments: [{ id: 'seg-risk', label: 'alt [risk check within 120ms SLA]', fromMessage: 'sm2', toMessage: 'sm4' }]
});

export const p3aSequenceDiagram = {
    id: 'p3a-sequence',
    label: 'Sequence (Notes + Activations)',
    type: 'sequence',
    connections: seqLayout.connections,
    canvas: {
        type: 'container',
        id: 'p3a-sequence-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections: seqLayout.connections,
                lineOption: { path: 'orthogonal', cornerRadius: 4, stubLength: 14, color: 'var(--jam-color-fg-subtle)', width: 2 },
                routing: { avoidNodes: false }
            })
        ],
        style: { position: 'relative', width: `${seqLayout.canvasWidth}px`, height: `${seqLayout.canvasHeight}px`, overflow: 'hidden' },
        components: [{ type: 'label', cap: 'Payment Authorization Sequence — Wrapped Headers, Notes & Activations', style: { position: 'absolute', left: '44px', top: '22px', fontSize: '19px', fontWeight: 700, padding: '0' } }, ...seqLayout.segments, ...seqLayout.activations, ...seqLayout.participants, ...seqLayout.ports, ...seqLayout.notes, ...seqLayout.edgeLabels]
    }
};

export const diagrams = [p3aDataflowDiagram, p3aLifecycleDiagram, p3aWorkflowDiagram, p3aArchitectureDiagram, p3aSequenceDiagram];
export default createDiagramViewer({
    id: 'archify-phase3a-parity-viewer',
    title: 'Jam-Archify Phase 3A Parity (Dataflow · Lifecycle · Workflow · Arch · Sequence)',
    diagrams
});
