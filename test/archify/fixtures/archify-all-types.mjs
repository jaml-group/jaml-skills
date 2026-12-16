import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { erdDiagram } from './archify-erd.mjs';
import { classDiagram } from './archify-class.mjs';
import { treeDiagram } from './archify-tree.mjs';
import { timelineDiagram } from './archify-timeline.mjs';
import { waterfallDiagram } from './archify-waterfall.mjs';

const diagrams = [erdDiagram, classDiagram, treeDiagram, timelineDiagram, waterfallDiagram];

export default createDiagramViewer({
    id: 'archify-all-new-types-viewer',
    title: 'Jam-Archify Extended Diagram Types (ERD · Class · Tree · Timeline · Waterfall)',
    diagrams
});
