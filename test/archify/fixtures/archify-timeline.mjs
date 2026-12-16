import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { timelineAxis, timelineLane, timelineEventCard } from '../../../jam-archify/assets/diagram-builders.mjs';

const connections = [
    { id: 'tl-deploy-spike', from: '#ev-deploy', to: '#ev-spike', startAnchor: 'right', endAnchor: 'left', archify: { variant: 'triggers' } },
    { id: 'tl-spike-page', from: '#ev-spike', to: '#ev-page', startAnchor: 'bottom', endAnchor: 'top', archify: { variant: 'triggers' } },
    { id: 'tl-page-rollback', from: '#ev-page', to: '#ev-rollback', startAnchor: 'right', endAnchor: 'left', archify: { variant: 'causal' } },
    { id: 'tl-rollback-recover', from: '#ev-rollback', to: '#ev-recover', startAnchor: 'top', endAnchor: 'bottom', archify: { variant: 'emphasis' } }
];

export const timelineDiagram = {
    id: 'incident-timeline',
    label: 'Incident Chronology (Timeline)',
    type: 'timeline',
    connections,
    chapters: [
        { id: 'mttr', label: 'Detection to recovery', summary: 'Canary rollout spiked errors at 09:12; on-call rolled back by 09:28 and service stabilized at 09:38.', stops: ['deploy', 'spike', 'page', 'rollback', 'recover'] }
    ],
    canvas: {
        type: 'container',
        id: 'timeline-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections,
                lineOption: { path: 'orthogonal', cornerRadius: 10, stubLength: 20, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 8 },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.timeline-node' }
            })
        ],
        style: { position: 'relative', width: '1320px', height: '500px', overflow: 'hidden' },
        components: [
            { type: 'label', cap: 'Checkout 5xx Incident Timeline (UTC)', style: { position: 'absolute', left: '40px', top: '24px', fontSize: '20px', fontWeight: 700, padding: '0' } },
            timelineAxis({
                left: 190,
                top: 72,
                width: 1050,
                ticks: [
                    { ratio: 0, label: '09:00' },
                    { ratio: 0.25, label: '09:10' },
                    { ratio: 0.5, label: '09:20' },
                    { ratio: 0.75, label: '09:30' },
                    { ratio: 1, label: '09:40' }
                ]
            }),
            timelineLane({ id: 'lane-edge', label: 'Edge & API', left: 36, top: 120, width: 1240, height: 146 }),
            timelineLane({ id: 'lane-ops', label: 'Ops & On-Call', left: 36, top: 288, width: 1240, height: 146 }),
            timelineEventCard({
                id: 'ev-deploy',
                semId: 'deploy',
                label: 'Canary v2.14.0 Live',
                kind: 'release',
                at: '09:02',
                lane: 'lane-edge',
                left: 190,
                top: 148,
                width: 220,
                height: 90,
                detail: '10% traffic shifted to new pool',
                explanation: 'Automated rollout enabled connection pool v2 in us-east.'
            }),
            timelineEventCard({
                id: 'ev-spike',
                semId: 'spike',
                label: '5xx Spike (4.8%)',
                kind: 'incident',
                at: '09:12',
                lane: 'lane-edge',
                left: 510,
                top: 148,
                width: 220,
                height: 90,
                detail: 'Checkout timeouts exceed SLO',
                explanation: 'Pool exhaustion triggered gateway 504s on /checkout.'
            }),
            timelineEventCard({
                id: 'ev-page',
                semId: 'page',
                label: 'PagerDuty Ack',
                kind: 'action',
                at: '09:15',
                lane: 'lane-ops',
                left: 510,
                top: 316,
                width: 220,
                height: 90,
                detail: 'Primary SRE joins incident',
                explanation: 'Correlated error rate jump with v2.14.0 release SHA.'
            }),
            timelineEventCard({
                id: 'ev-rollback',
                semId: 'rollback',
                label: 'Traffic Rollback',
                kind: 'decision',
                at: '09:28',
                lane: 'lane-ops',
                left: 960,
                top: 316,
                width: 220,
                height: 90,
                detail: 'Reverted to v2.13.9',
                explanation: 'Executed automated helm rollback across all availability zones.'
            }),
            timelineEventCard({
                id: 'ev-recover',
                semId: 'recover',
                label: 'SLO Restored',
                kind: 'milestone',
                at: '09:38',
                lane: 'lane-edge',
                left: 960,
                top: 148,
                width: 220,
                height: 90,
                detail: 'Error rate < 0.05%',
                explanation: 'Steady-state latency and success rate verified for 10 minutes.'
            })
        ]
    }
};

export const diagrams = [timelineDiagram];
export default createDiagramViewer({ id: 'archify-timeline-viewer', title: 'Incident Chronology (Timeline)', diagrams });
