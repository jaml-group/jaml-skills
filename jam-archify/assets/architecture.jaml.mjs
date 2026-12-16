if (typeof Styles === 'undefined' || typeof Styles.layout?.connections !== 'function') {
    throw new Error('Jam Archify requires a Jam-UI runtime with Styles.layout.connections and orthogonal Lychee paths.');
}

const connections = [
    { id: 'request', from: '#archify-browser', to: '#archify-service', startAnchor: '100% 30%', endAnchor: '0% 30%', labelTarget: '#archify-request', labelAt: 0.5, labelOffsetY: -18 },
    { id: 'response', from: '#archify-service', to: '#archify-browser', startAnchor: '0% 75%', endAnchor: '100% 75%', type: 'dashed', labelTarget: '#archify-response', labelAt: 0.5, labelOffsetY: 18 },
    { id: 'query', from: '#archify-service', to: '#archify-database', startAnchor: 'right', endAnchor: 'left', labelTarget: '#archify-query', labelAt: 0.3, labelOffsetY: -18 },
    { id: 'dispatch', from: '#archify-service', to: '#archify-worker', startAnchor: 'bottom', endAnchor: 'left', labelTarget: '#archify-dispatch', labelAt: 0.65, labelOffsetY: -18 },
    { id: 'retry', from: '#archify-worker', to: '#archify-worker', startAnchor: 'top', endAnchor: 'right', labelTarget: '#archify-retry', labelAt: 'middle', labelOffsetY: -18 }
];
const nodeStyles = ['layout.flex(direction:column;wrap:nowrap)', 'color.default', 'with.elevation', 'border.subtle', 'border(radius:m)', 'shadow.s'];
const labelStyles = ['color.default', 'border(radius:s)'];
const labelStyle = { width: 'max-content', maxWidth: '160px', padding: '0.25rem 0.5rem', zIndex: 2 };

export default {
    type: 'container',
    id: 'archify-example',
    styles: ['layout.flex(direction:column)', 'color.default'],
    style: { gap: '1rem', width: '100%', padding: '1.5rem' },
    components: [
        {
            type: 'container', styles: ['layout.flex'], style: { gap: '1rem', alignItems: 'center' },
            components: [
                { type: 'label', cap: 'Request processing', style: { fontSize: '1.5rem', fontWeight: 650, flex: '1' } },
                { type: 'button', cap: 'Zoom out', onclick() { pear.zoom(this.closest('#archify-example').querySelector('#archify-canvas'), 0.8); } },
                { type: 'button', cap: 'Reset view', onclick() { pear.recover(this.closest('#archify-example').querySelector('#archify-canvas')); } }
            ]
        },
        {
            type: 'container', stylize: 'panel', styles: ['border.subtle', 'border(radius:m)'],
            style: { display: 'block', position: 'relative', width: '100%', height: '560px', overflow: 'auto' },
            components: [{
                type: 'container', id: 'archify-canvas',
                styles: [
                    'interact.panNZoom(minScale:0.5;maxScale:2)',
                    Styles.layout.connections({
                        connections,
                        lineOption: { path: 'orthogonal', cornerRadius: 12, stubLength: 28, color: 'currentColor', width: 2, hitWidth: 12, endSymbol: 'arrow', endSymbolSize: 8 }
                    })
                ],
                style: { display: 'block', position: 'relative', width: '1120px', height: '540px', flex: 'none' },
                components: [
                    {
                        type: 'container', id: 'archify-browser', styles: nodeStyles,
                        style: { position: 'absolute', left: '60px', top: '210px', width: '180px', height: '92px', padding: '0.75rem', gap: '0.25rem' },
                        components: [
                            { type: 'label', cap: 'Browser', style: { fontWeight: 650 } },
                            { type: 'label', cap: 'External client', style: { fontSize: '0.8rem', opacity: 0.7 } }
                        ]
                    },
                    {
                        type: 'container', id: 'archify-boundary', styles: ['border.subtle', 'border(radius:m)'],
                        style: { display: 'block', position: 'absolute', left: '400px', top: '60px', width: '680px', height: '440px' },
                        components: [
                            { type: 'label', cap: 'APPLICATION', style: { position: 'absolute', left: '24px', top: '20px', fontSize: '0.75rem', letterSpacing: '0.08em', opacity: 0.7 } },
                            {
                                type: 'container', id: 'archify-service', styles: nodeStyles,
                                style: { position: 'absolute', left: '25px', top: '150px', width: '200px', height: '92px', padding: '0.75rem', gap: '0.25rem' },
                                components: [
                                    { type: 'label', cap: 'API service', style: { fontWeight: 650 } },
                                    { type: 'label', cap: 'Request coordination', style: { fontSize: '0.8rem', opacity: 0.7 } }
                                ]
                            },
                            {
                                type: 'container', id: 'archify-database', styles: nodeStyles,
                                style: { position: 'absolute', left: '400px', top: '50px', width: '180px', height: '92px', padding: '0.75rem', gap: '0.25rem' },
                                components: [
                                    { type: 'label', cap: 'Database', style: { fontWeight: 650 } },
                                    { type: 'label', cap: 'Application records', style: { fontSize: '0.8rem', opacity: 0.7 } }
                                ]
                            },
                            {
                                type: 'container', id: 'archify-worker', styles: nodeStyles,
                                style: { position: 'absolute', left: '400px', top: '300px', width: '180px', height: '92px', padding: '0.75rem', gap: '0.25rem' },
                                components: [
                                    { type: 'label', cap: 'Worker', style: { fontWeight: 650 } },
                                    { type: 'label', cap: 'Background processing', style: { fontSize: '0.8rem', opacity: 0.7 } }
                                ]
                            }
                        ]
                    },
                    { type: 'label', id: 'archify-request', cap: 'HTTPS request', styles: labelStyles, style: labelStyle },
                    { type: 'label', id: 'archify-response', cap: 'Response', styles: labelStyles, style: labelStyle },
                    { type: 'label', id: 'archify-query', cap: 'Read / write', styles: labelStyles, style: labelStyle },
                    { type: 'label', id: 'archify-dispatch', cap: 'Dispatch job', styles: labelStyles, style: labelStyle },
                    { type: 'label', id: 'archify-retry', cap: 'Retry', styles: labelStyles, style: labelStyle }
                ]
            }]
        },
        { type: 'label', cap: 'Solid arrows show requests or work. The dashed arrow shows the response.', style: { fontSize: '0.85rem', opacity: 0.75 } }
    ]
};
