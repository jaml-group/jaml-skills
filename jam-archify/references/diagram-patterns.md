# Diagram patterns

Choose the structure that explains the user's question. These are composition guidelines for native JAML, not new runtime element types. Read the relevant section and keep the others out of the output unless the user needs multiple views.

## Architecture

Arrange the main request or control path in one reading direction. Use plain native containers as components; use buttons only for nodes with an actual action. Nest nodes inside meaningful system, ownership, or trust boundaries. Keep optional infrastructure in a secondary row. Relationship text should identify the action or protocol that endpoints alone cannot communicate.

The starter illustrates an external browser, a service boundary, database access, asynchronous work, a response, and a retry. Those are example facts, not defaults to add to an arbitrary system.

## Workflow

Use columns or lanes for genuine participants or ownership. Put ordered steps on a clear progression and label branches with their conditions. Include join points, failure exits, or approval waits only when the process contains them. Use native rounded containers and semantic text for decisions; a custom diamond renderer is unnecessary. Route long returns around the outside of the main progression.

## Sequence

Put participants in fixed columns and messages in ordered rows. A participant header alone is not a message endpoint: repeated connections to the header collapse time. Author small native `container` or `element` ports at each message row on the participant's lifeline, and connect those ports with stable message IDs. Give each port nonzero dimensions. Lifelines can be native vertical elements with token-backed dashed borders.

Connect each message's sending/receiving ports with `path: 'polyline'` for a straight horizontal message, named sides, and a native label above it. Use separate rows for returns and explicitly mark asynchronous messages. Draw self-calls between two ports at different times using orthogonal routing around that participant's lane. Show activations and loop/alternative regions as ordinary containers when the source supplies those semantics. Keep ports discoverable to Lychee: `display: none` removes their geometry.

## Data flow

Make sources, transformations, stores, and consumers distinct through wording and layout. Edge labels name the data, protocol, or transformation; carry direction from the source evidence. Enclose sensitive or ownership boundaries only when known. If lineage and operational dependencies answer different questions, provide separate views rather than making one arrow imply both.

## Lifecycle / state

Nodes are states and edges are event-triggered transitions. Name entry, waiting, terminal, cancellation, and retry behavior from the specification. Keep the normal progression simple and give recovery loops their own visible corridors. Multiple transitions between the same states need separate edge IDs and ports. A self-loop stays on its state; it is not a separate retry service.

## Refinement

Keep semantic IDs stable. Reposition a node or label locally, preserve directions and conditions, and recheck affected connections. When an unrelated node blocks a route, make space or route around it; deleting the relationship changes the system explanation. A tooltip or secondary detail region can hold supporting prose, but essential topology and conditions remain visible.
