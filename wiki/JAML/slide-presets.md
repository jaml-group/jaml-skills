# Slide presets and recipes

Slide-calibrated aesthetic packs, `zest*` block patterns, and motion recipes for `StarfruitStage` (`layout: 'deck'`). Consult the owning guides for complete parameter tables: [`stage`](../JAM-UI/stage.md), [`animation`](../Styles/animation.md), [`table`](../Styles/table-style.md), [`steps`](../JAM-UI/steps.md), and [reply demos](./reply-demos.md).

## Curated aesthetic packs

Combine Jam-UI themes, semantic skins, and token-derived accents to establish a consistent deck identity across Light and Dark modes. When the visual direction is open, generate a 3-slide preview of Slide 1 across one balanced pack, one bold pack, and one editorial pack so the user selects visually.

| Pack                | Best for                                               | Jam-UI theme + mode                    | `stage` `density`           | Signature `stage-slide` skins                                                                                                                                             | Structural cue                                                                                                     |
| :------------------ | :----------------------------------------------------- | :------------------------------------- | :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------- |
| **Electric Studio** | Engineering talks, architecture, live product demos    | `Studio` (Dark primary + Light toggle) | `'balanced'` or `'keynote'` | `background.crystal()` (cover) · `background.dots()` / `background.grid()` (body) · `background.mesh()` + `layer.background.wave(variant:horizon;opacity:0.32)` (divider) | Tight `-0.03em` headlines, tabular slide counters, `0.0625rem` hairline rules, tinted icon medallions              |
| **Bold Signal**     | Opinionated theses, stark contrasts, executive pitches | `Studio` Dark                          | `'keynote'`                 | `background.lowest` + `background.gradient.corner()` + `polarity: 'negative' \| 'positive'`                                                                               | Oversized `4rem+` anchor stats (`60%–70%` weight), high-contrast verdict cards, generous negative space            |
| **Editorial Paper** | Executive memos, strategy decks, async reading         | `Minimalism` or `Broadsheet` Light     | `'brief'` or `'balanced'`   | `background.default` · `background.tint(intense:0.02)` · `layer.background.wave(variant:topo;opacity:0.16)`                                                               | Strict left-aligned axis, hairline column dividers, calm surface contrast                                          |
| **Swiss Modern**    | Metric reviews, benchmarks, dense comparisons          | `Minimalism` (Light or Dark)           | `'balanced'`                | `background.grid()` · `background.default`                                                                                                                                | Crisp grid alignment, explicit-height `zestTable` (`table.stretchrow`), numbered badges (`01` / `02` / `03`)       |
| **Ink Notes**       | Workshops, system walkthroughs, live drawings          | `Studio` Light                         | `'keynote'`                 | `background.dots()` + embedded `{ type: 'graph', look: 'sketch', viewBox: '...' }` inside slide bodies                                                                    | Hand-drawn vector diagrams inside clean slide frames (`stage-scene` belongs in `winding`/`panorama`/`grid` stages) |

## Slide-calibrated block recipes (JAMLL)

### Manual speaker-led deck root

Manual deck mode (`presenter: false` + silent `@beat` cues) lands directly on Slide 1 (`1 / N`), steps non-destructively with `Space` / `ArrowRight` / `ArrowLeft`, and keeps every slide visible in the `O` / `G` Spatial Light Table.

```text
@vars { subCost: 200, savedHours: 20, hourlyRate: 100 }
{ type: 'stage', id: 'keynote-deck', title: 'Architecture & Roles · 30 min', layout: 'deck', density: 'keynote', autoFocus: true, autoStagger: 70, presenter: false, spotlight: true, style: { width: '100%', height: 'calc(100vh - 4.75rem)', minHeight: '34rem' } }
```

### Asymmetric 2-column cover with hairline footer strip

```text
  @beat s01
  { type: 'stage-slide', ref: 's01', preset: 'cover', badge: 'LAUNCH BRIEF · 30 MIN', meta: '01 / 10', title: 'Systems That Scale Cleanly.', subtitle: 'Live metrics, interactive what-if models, and theme-adaptive slides on one runtime.', styles: ['background.crystal()'] }
    { type: 'container', styles: ['layout.grid(columns:2;gap:m)'] }
      { type: 'zestTile', icon: 'bolt', tone: 'primary', cap: '14 ms', desc: 'Edge consensus latency.', watermark: true }
      { type: 'zestTile', icon: 'shield-halved', tone: 'success', cap: '99.98%', desc: 'Verified uptime SLA.', watermark: true }
      { type: 'zestTile', icon: 'chart-line', tone: 'info', cap: '+62%', desc: 'Commit throughput gain.', watermark: true }
      { type: 'zestTile', icon: 'lock', tone: 'warning', cap: '0 Drift', desc: 'Deterministic pre-tool gates.', watermark: true }
    { type: 'container', attrs: { 'jam-slide-band': 'footer' }, styles: ['layout.grid(columns:3;gap:l)'] }
      { type: 'zestTile', icon: 'keyboard', tone: 'info', cap: 'Shortcuts', desc: 'Space / Arrows · O / G Light Table · Shift+F Fullscreen' }
      { type: 'zestTile', icon: 'cubes', tone: 'primary', cap: 'Live Blocks', desc: 'Shared zest* charts, KPIs, and forms.' }
      { type: 'zestTile', icon: 'palette', tone: 'success', cap: 'Token Skins', desc: 'Automatic Light and Dark polarity.' }
```

### Compare & pillar cards (`zestTile` + `desc` + `zestKv` + `compact`)

`zestTile.desc` renders strictly below the tile header and above nested `zestKv` rows. Use `compact: true` for tight 3-card vertical stacks inside `split` / `split-reverse` rails.

```text
  @beat s02
  { type: 'stage-slide', ref: 's02', preset: 'compare', badge: '02 · ARCHITECTURE', meta: '02 / 10', title: 'Single-Writer Lock vs Multi-Worktree Swarm', subtitle: 'Optimize for clean history per token spent.', takeaway: 'One UUID-fenced writer per repo keeps git linear while 4 repos run concurrently.', styles: ['background.dots()'] }
    { type: 'zestTile', icon: 'lock', tone: 'success', badge: 'PRODUCTION', highlight: true, watermark: true, cap: 'Single-Writer per Repo', desc: 'Deterministic lock fencing with zero rebase thrash.' }
      { type: 'zestKv' }
        { type: 'indicator', cap: 'Lock Owner', value: 'roles MCP activeWriters[repo]' }
        { type: 'indicator', cap: 'Cache Hit', value: '93.6% across domain seats' }
    { type: 'zestTile', icon: 'fire', tone: 'warning', badge: 'THEORETICAL CEILING', watermark: true, cap: 'Multi-Worktree Swarm', desc: 'Maximum wall-clock parallelism at high merge and token cost.' }
      { type: 'zestKv' }
        { type: 'indicator', cap: 'Merge Tax', value: 'Frequent 3-way semantic conflicts' }
        { type: 'indicator', cap: 'Budget', value: 'Requires unbounded token spend' }
```

### Split chart + framed KPI / Verdict rail

Give ECharts containers an explicit slide-calibrated height (`21rem–23rem`) so axes, legends, and labels breathe cleanly. Standalone `zestKpi` and `zestVerdict` tiles inside `layout: 'deck'` receive matching elevated surfaces automatically.

```text
  @beat s03
  { type: 'stage-slide', ref: 's03', preset: 'split', badge: '03 · TELEMETRY', meta: '03 / 10', title: 'Measured Fleet Efficiency', subtitle: 'Right-sized seats outperform a single mega-chat on every axis.', styles: ['background.gradient.corner()'] }
    { type: 'zestBars', ref: 'fleet_bars', cap: 'Single Chat vs Roles Fleet Index', style: { height: '22rem' } }
      | ["Metric","Single Chat","Roles Fleet"]
      | ["Cache Hit (%)",54,93.6]
      | ["Throughput",100,162]
      | ["Turns / Commit",100,59]
    { type: 'container', styles: ['layout.grid(columns:2;gap:m)'] }
      { type: 'zestKpi-percent', icon: '⚡', cap: 'Worker Cache Hit', value: 0.936, decimalPos: 1 }
      { type: 'zestKpi', icon: '💎', cap: 'Review Cost', value: 6.7, decimalPos: 1, unit: '× cheaper' }
      { type: 'zestKpi', icon: '🚀', cap: 'Throughput', value: 62, unit: '% higher' }
        { type: 'zestDelta', value: 0.62 }
      { type: 'zestKpi', icon: '🎯', cap: 'Turns / Commit', value: 41, unit: '% fewer' }
        { type: 'zestDelta', better: 'down', value: -0.41 }
```

### Live What-If calculator (`@vars` + `input-number` / `input-range` + `zestVerdict`)

```text
  @beat s04
  { type: 'stage-slide', ref: 's04', preset: 'split-reverse', badge: '04 · LIVE ROI', meta: '04 / 10', title: 'Price Subscriptions by Marginal Leverage', subtitle: 'Adjust assumptions live on stage; inputs stay isolated from deck shortcuts.', styles: ['background.grid()'] }
    { type: 'zestTile', icon: 'sliders', tone: 'warning', badge: 'LIVE INPUTS', cap: 'Monthly Compute Model', desc: 'Drag sliders or edit numbers to update net output immediately.' }
      { type: 'container', styles: ['layout.flex(direction:column;gap:s)'] }
        { type: 'input-number', cap: 'Monthly Subscription (USD)', min: 20, max: 1000, step: 20, value: '{{subCost}}' }
        { type: 'input-range', cap: 'Reclaimed Hours: {{savedHours}} h', min: 4, max: 60, step: 2, value: '{{savedHours}}' }
        { type: 'input-number', cap: 'Hourly Leverage (USD/h)', min: 25, max: 300, step: 10, value: '{{hourlyRate}}' }
    { type: 'container', styles: ['layout.flex(direction:column;gap:m;align:stretch)'] }
      { type: 'zestKpi', variant: 'neutral', icon: '💰', cap: 'Monthly Reclaimed Value', value: '{{(savedHours || 0) * (hourlyRate || 0)}}', unit: 'USD / mo' }
        { type: 'zestSub', cap: 'Effective compute cost ≈ ${{Math.round((subCost || 0) / Math.max(1, savedHours || 1))}} / h' }
      { type: 'zestVerdict', cap: 'Return Multiple', value: '{{Math.round(((savedHours || 0) * (hourlyRate || 0)) / Math.max(1, subCost || 1) * 10) / 10}}', decimalPos: 1, unit: '× ROI', stamp: 'KEEP SUB', color: 'success' }
```

### Height-stretched comparison matrix (`zestTable` + `table.stretchrow`)

`zestTable` includes `table.stretchrow` by default. Pair an explicit `style: { height: '21rem' }` on sparse 3–5 row tables so rows distribute evenly across the vertical zone, and keep column copy concise so wrapped cells stay balanced in `layout: 'deck'`.

```text
  @beat s05
  { type: 'stage-slide', ref: 's05', preset: 'canvas', badge: '05 · MATRIX', meta: '05 / 10', title: 'Reasoning Effort Sweet-Spot Map', subtitle: 'Match test-time thinking budget to cognitive load.', styles: ['background.lower'] }
    { type: 'zestTable', cap: 'Effort Tier Pairing', style: { height: '21rem' }, dataDef: [{ key: 'tier', cap: 'Effort', align: 'center', width: '7rem' }, { key: 'model', cap: 'Model Tier', align: 'left', width: '14rem' }, { key: 'jobs', cap: 'Best-Fit Jobs', align: 'left' }] }
      | [{"value":"Low","color":"blue"},"Helium Low","Triage, seat dispatch, lock bookkeeping, formatting"]
      | [{"value":"Medium","color":"green"},"Helium Medium","Packaging, doc sync, scripted runs"]
      | [{"value":"High","color":"yellow"},"Neon / Carbon / Astra","Multi-file coding, contracts, debugging, reviews"]
      | [{"value":"xhigh","color":"red"},"Carbon / Astra xhigh","Rare concurrency races and one-way architecture forks"]
```

### Horizontal pipeline (`steps.horizontal`) & dramatic `divider`

```text
  @beat s06
  { type: 'stage-slide', ref: 's06', preset: 'canvas', badge: '06 · FLOW', meta: '06 / 10', title: 'Ticket to Verified Push', styles: ['background.dots()'] }
    { type: 'steps', cap: '5-Stage Deterministic Pipeline', current: 'push', showStatus: false, styles: ['steps.horizontal', 'css(width:100%)'] }
      | {"id":"capture","name":"1. Capture","prose":"Screenshot → Backlog","status":"finish"}
      | {"id":"dispatch","name":"2. Dispatch","prose":"UUID lock + pointer","status":"finish"}
      | {"id":"build","name":"3. Build","prose":"TDD + <15s verify","status":"finish"}
      | {"id":"review","name":"4. Review","prose":"Diff + real pixels","status":"finish"}
      | {"id":"push","name":"5. Ship","prose":"Sole git push","status":"process"}
```

```text
  @beat s07
  { type: 'stage-slide', ref: 's07', preset: 'divider', badge: 'STEP 0 · PREREQUISITE', meta: '07 / 10', title: 'Get a Mac.', subtitle: 'Native POSIX locks, instant screenshot capture, clickable OS deep links, and unified memory.', styles: ['background.mesh()', 'layer.background.wave(variant:horizon;opacity:0.32)'] }
```

## Animations in code

### 1. Stage-owned zero-reflow slide entrances (`enter` + `@reveal`)

Use stage-owned `enter` (`'rise' | 'pop' | 'slide-left' | 'fade'`, plus `'draw'` for SVG/Lychee strokes) for slides and progressive single-slide builds. `[jam-stage-revealable]` respects `prefers-reduced-motion: reduce` automatically.

```text
{ type: 'stage', layout: 'deck', reveal: 'manual', ghost: true, autoStagger: 90, presenter: false }
  @beat b1
  { type: 'stage-slide', ref: 's1', preset: 'compare', title: 'Progressive Build on One Slide' }
    { type: 'zestTile', ref: 'before_tile', enter: 'slide-left', icon: 'clock', cap: 'Before', desc: '15-minute manual response.' }
    { type: 'zestTile', ref: 'after_tile', enter: 'pop', icon: 'bolt', highlight: true, cap: 'After', desc: '14 ms autonomous consensus.' }
  @beat b2
  @reveal after_tile
```

### 2. Reactive sibling-reflow FLIP builds (`animation.flipchild` + `showIf`)

Use `animation.flipchild` together with `animation.entry.*` / `animation.exit.*` strictly on live interactive mutations (`showIf` driven by `@vars` + button, or `@insert` patches). Card 1 starts centered and glides smoothly left as Cards 2 and 3 appear.

```text
@vars { buildStep: 1 }
  @beat s_flip
  { type: 'stage-slide', ref: 's_flip', preset: 'canvas', title: 'Interactive FLIP Build' }
    { type: 'container', styles: ['css(position:relative;display:flex;justify-content:center;gap:1.25rem;width:100%)', 'animation.flipchild(duration:460;easing:velvet;fill:backwards;delay:seq(30))'] }
      { type: 'zestTile', icon: 'chart-line', cap: 'Pillar 1 · Live Data', desc: 'Real ECharts bound to state.', style: { flex: '0 0 20rem' }, styles: ['animation.entry.appear(duration:420;easing:velvet)', 'animation.exit.fadeout(duration:200;easing:easeOut)'] }
      { type: 'zestTile', showIf: '{{buildStep >= 2}}', icon: 'sliders', cap: 'Pillar 2 · Interactive', desc: 'Run what-ifs on stage.', style: { flex: '0 0 20rem' }, styles: ['animation.entry.frombottom(duration:380;distance:2;easing:velvet)', 'animation.exit.fadeout(duration:200;easing:easeOut)'] }
      { type: 'zestTile', showIf: '{{buildStep >= 3}}', icon: 'rocket', cap: 'Pillar 3 · Portable', desc: 'Ship one offline HTML file.', style: { flex: '0 0 20rem' }, styles: ['animation.entry.frombottom(duration:380;distance:2;easing:velvet)', 'animation.exit.fadeout(duration:200;easing:easeOut)'] }
    { type: 'button', cap: 'Reveal Next Pillar ({{buildStep}} / 3)', styles: ['button.solid(bg:primary)'], onclick() { this.model.vars.buildStep = this.model.vars.buildStep >= 3 ? 1 : this.model.vars.buildStep + 1; } }
```

### 3. Direct-child `stage-edge`, `stage-mark`, and `stage-callout` on a deck

Mount `stage-edge`, `stage-trail`, `stage-mark`, and `stage-callout` as **direct children of `stage`** (2-space indent, targeting child `ref`s inside slides) so their coordinates resolve cleanly in `stageWorld` space across every slide.

```text
  @beat s_arch
  { type: 'stage-slide', ref: 's_arch', preset: 'pillars', title: 'Live Annotated Pipeline' }
    { type: 'zestTile', ref: 'node_op', icon: 'compass', tone: 'info', cap: 'Operator', desc: 'Routes work and owns locks.' }
    { type: 'zestTile', ref: 'node_spec', icon: 'bolt', tone: 'primary', cap: 'Specialist', desc: 'Implements, tests, commits locally.' }
    { type: 'zestTile', ref: 'node_rev', icon: 'shield-halved', tone: 'success', cap: 'Reviewer', desc: 'Audits diff + pixels, runs git push.' }
  { type: 'stage-edge', ref: 'edge_op_spec', from: 'node_op', to: 'node_spec', label: 'dispatch', variant: 'emphasis', path: 'orthogonal', enter: 'draw', duration: 550 }
  { type: 'stage-edge', ref: 'edge_spec_rev', from: 'node_spec', to: 'node_rev', label: '[DONE]', variant: 'success', path: 'orthogonal', enter: 'draw', duration: 550 }
  { type: 'stage-mark', ref: 'mark_rev', target: 'node_rev', shape: 'box', tone: 'forest' }
```

### 4. Reduced-motion helper for standalone `javascript jaml-*` entry presets

In `javascript jaml-*` modules using `animation.entry.*` outside `StarfruitStage`'s native `[jam-stage-revealable]`, pair a finite `1ms` reduced-motion override (`Styles.stylesheet` is JavaScript-module-only; `StarfruitStage` `enter` handles reduced motion automatically):

```javascript
export default {
    type: 'label',
    cap: 'Reduced-motion safe entry',
    styles: ['animation.entry.frombottom(duration:360;distance:1.5;easing:velvet)', Styles.stylesheet('@media (prefers-reduced-motion: reduce) { & { animation-duration:1ms!important;animation-delay:0s!important;opacity:var(--jam-opacity,1)!important;transform:none!important; } }')]
};
```
