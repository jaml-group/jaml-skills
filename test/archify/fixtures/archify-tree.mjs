import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { treeNodeCard } from '../../../jam-archify/assets/diagram-builders.mjs';

const connections = [
    { id: 't-root-runtime', from: '#tree-root', to: '#tree-runtime', startAnchor: 'top', endAnchor: 'left', archify: { variant: 'contains' } },
    { id: 't-root-authoring', from: '#tree-root', to: '#tree-authoring', startAnchor: 'bottom', endAnchor: 'left', archify: { variant: 'contains' } },
    { id: 't-runtime-lychee', from: '#tree-runtime', to: '#tree-lychee', startAnchor: 'top', endAnchor: 'left', archify: { variant: 'contains' } },
    { id: 't-runtime-pear', from: '#tree-runtime', to: '#tree-pear', startAnchor: 'bottom', endAnchor: 'left', archify: { variant: 'contains' } },
    { id: 't-authoring-viewer', from: '#tree-authoring', to: '#tree-viewer', startAnchor: 'top', endAnchor: 'left', archify: { variant: 'contains' } },
    { id: 't-authoring-gates', from: '#tree-authoring', to: '#tree-gates', startAnchor: 'bottom', endAnchor: 'left', archify: { variant: 'contains' } }
];

export const treeDiagram = {
    id: 'platform-tree',
    label: 'Platform Capabilities (Tree)',
    type: 'tree',
    connections,
    chapters: [
        { id: 'runtime-branch', label: 'Core runtime branch', summary: 'Jam-UI core owns Lychee routing and Pear camera primitives.', stops: ['root', 'runtime', 'lychee'] }
    ],
    canvas: {
        type: 'container',
        id: 'tree-canvas',
        styles: [
            'color.default',
            'background.default',
            Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 }),
            Styles.layout.connections({
                connections,
                lineOption: { path: 'orthogonal', cornerRadius: 10, stubLength: 20, color: 'currentColor', width: 2, endSymbol: 'arrow', endSymbolSize: 7 },
                routing: { avoidNodes: true, spreadPorts: true, nodes: '.tree-node' }
            })
        ],
        style: { position: 'relative', width: '1160px', height: '560px', overflow: 'hidden' },
        components: [
            { type: 'label', cap: 'Jam-Archify Capability Tree', style: { position: 'absolute', left: '40px', top: '20px', fontSize: '20px', fontWeight: 700, padding: '0' } },
            treeNodeCard({
                id: 'tree-root',
                semId: 'root',
                label: 'Jam-Archify Platform',
                kind: 'root',
                depth: 0,
                left: 40,
                top: 230,
                width: 274,
                height: 108,
                detail: 'Native JAML diagram stack',
                explanation: 'Single-source native JAML diagram platform split into generic Jam-UI core and skill workflows.'
            }),
            treeNodeCard({
                id: 'tree-runtime',
                semId: 'runtime',
                label: 'Core Runtime',
                kind: 'branch',
                parentId: 'root',
                depth: 1,
                left: 416,
                top: 128,
                width: 244,
                height: 84,
                detail: 'Generic Jam-UI primitives',
                explanation: 'Framework-level connection, camera, and artifact export plugins.'
            }),
            treeNodeCard({
                id: 'tree-authoring',
                semId: 'authoring',
                label: 'Skill Workflows',
                kind: 'branch',
                parentId: 'root',
                depth: 1,
                left: 416,
                top: 356,
                width: 244,
                height: 84,
                detail: 'Archify semantics & delivery',
                explanation: 'Viewer shell, authoring gates, explainer, story, PR, and code-analysis workflows.'
            }),
            treeNodeCard({
                id: 'tree-lychee',
                semId: 'lychee',
                label: 'Lychee Connections',
                kind: 'leaf',
                parentId: 'runtime',
                depth: 2,
                left: 790,
                top: 69,
                width: 274,
                height: 78,
                detail: 'Orthogonal routing & inspection'
            }),
            treeNodeCard({
                id: 'tree-pear',
                semId: 'pear',
                label: 'Pear Pan & Zoom',
                kind: 'leaf',
                parentId: 'runtime',
                depth: 2,
                left: 790,
                top: 193,
                width: 274,
                height: 78,
                detail: 'Single viewport & locate camera'
            }),
            treeNodeCard({
                id: 'tree-viewer',
                semId: 'viewer',
                label: 'Interactive Viewer',
                kind: 'leaf',
                parentId: 'authoring',
                depth: 2,
                left: 790,
                top: 297,
                width: 274,
                height: 78,
                detail: 'Passport, lens, map, exports'
            }),
            treeNodeCard({
                id: 'tree-gates',
                semId: 'gates',
                label: 'Authoring & Chrome Gates',
                kind: 'leaf',
                parentId: 'authoring',
                depth: 2,
                left: 790,
                top: 421,
                width: 274,
                height: 78,
                detail: 'Static checks + CDP verification'
            })
        ]
    }
};

export const diagrams = [treeDiagram];
export default createDiagramViewer({ id: 'archify-tree-viewer', title: 'Platform Capabilities (Tree)', diagrams });
