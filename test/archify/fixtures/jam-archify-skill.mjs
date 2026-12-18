import diagram from '../../../jam-archify/assets/architecture.jaml.mjs';

const nodeIDs = ['browser', 'service', 'database', 'worker'];
const labelIDs = ['request', 'response', 'query', 'dispatch', 'retry'];
const endpoints = { request: ['browser', 'service'], response: ['service', 'browser'], query: ['service', 'database'], dispatch: ['service', 'worker'], retry: ['worker'] };
const expect = (condition, message) => {
    if (!condition) {
        throw new Error(message);
    }
};
const settle = async () => {
    for (let i = 0; i < 4; i++) {
        await new Promise(requestAnimationFrame);
    }
};

export default {
    ...diagram,
    methods: {
        async verify() {
            await settle();
            const _canvas = this.querySelector('#archify-canvas');
            const _paths = [..._canvas.querySelectorAll('path.jam-lychee-line')];
            expect(_paths.length === 5, 'Expected five visible connections');
            for (const magnet of _canvas.querySelectorAll('[jam-magnet]')) {
                const _rect = magnet.getBoundingClientRect();
                expect(_rect.width === 0 && _rect.height === 0, 'Theme padding displaced an endpoint magnet');
            }
            const _nodes = new Map(nodeIDs.map((id) => [id, this.querySelector(`#archify-${id}`).getBoundingClientRect()]));
            for (const [id, rect] of _nodes) {
                for (const label of this.querySelectorAll(`#archify-${id} > jam-label`)) {
                    const _labelRect = label.getBoundingClientRect();
                    expect(_labelRect.left >= rect.left && _labelRect.right <= rect.right && _labelRect.top >= rect.top && _labelRect.bottom <= rect.bottom, `Node text overflows ${id}`);
                }
            }
            for (const path of _paths) {
                const _length = path.getTotalLength();
                expect(_length > 0 && path.ownerSVGElement.clientWidth > 0 && path.ownerSVGElement.clientHeight > 0, 'Connection has no painted geometry');
                const _transform = path.getScreenCTM();
                for (let at = 0; at <= _length; at += 4) {
                    const _point = path.getPointAtLength(at).matrixTransform(_transform);
                    for (const [id, rect] of _nodes) {
                        const _edgeId = path.getAttribute('jam-lychee-connection');
                        if (!endpoints[_edgeId].includes(id)) {
                            expect(!(_point.x > rect.left + 1 && _point.x < rect.right - 1 && _point.y > rect.top + 1 && _point.y < rect.bottom - 1), `Edge ${_edgeId} crosses ${id}`);
                        }
                    }
                }
            }
            for (const id of labelIDs) {
                const _label = this.querySelector(`#archify-${id}`);
                const _rect = _label.getBoundingClientRect();
                expect(_rect.width > 0 && _rect.height > 0 && getComputedStyle(_label).visibility === 'visible', `Hidden label: ${id}`);
                for (const [nodeID, rect] of _nodes) {
                    expect(!(_rect.left < rect.right && _rect.right > rect.left && _rect.top < rect.bottom && _rect.bottom > rect.top), `Label ${id} overlaps ${nodeID}`);
                }
            }
            const _lengths = _paths.map((path) => path.getTotalLength());
            const _labelPositions = labelIDs.map((id) => this.querySelector(`#archify-${id}`).style.left);
            pear.zoom(_canvas, 0.8, 1);
            await settle();
            expect(Math.abs(_canvas.getBoundingClientRect().width / _canvas.offsetWidth - 0.8) < 0.01, 'Zoom action failed');
            _paths.forEach((path, index) => expect(Math.abs(path.getTotalLength() - _lengths[index]) < 0.2, 'Zoom changed local routing'));
            labelIDs.forEach((id, index) => expect(Math.abs(parseFloat(this.querySelector(`#archify-${id}`).style.left) - parseFloat(_labelPositions[index])) < 0.2, 'Zoom displaced a label'));
            pear.recover(_canvas, 1);
            await settle();
            expect(Math.abs(_canvas.getBoundingClientRect().width / _canvas.offsetWidth - 1) < 0.01, 'Reset action failed');
            return { nodes: _nodes.size, connections: _paths.length, labels: labelIDs.length, unrelatedNodeCrossings: 0, nodeLabelOverlaps: 0, zoomAndReset: true };
        }
    }
};
