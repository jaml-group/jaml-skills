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

### Manual speaker-led deck root (with 3-Master backgrounds, Magic Move & Presenter Console)

Manual deck mode (`presenter: false` + silent `@beat` cues) lands directly on Slide 1 (`1 / N`), renders a hairline bottom progress bar, steps `buildStep` reveals and slides via `Space` / `ArrowRight` / `ArrowLeft` / stage click, opens the **Presenter Console** (`N`, docked notes + Up Next + talk timer + dual-screen pop-out), toggles polarity (`T`), resets (`R`), opens the `O` / `G` Spatial Light Table, and enters Fullscreen via `P` / `Shift+F`. Declare **at most 3 background masters** (`title`, `divider`, `content`) once on `stage`.

```text
@vars { subCost: 200, savedHours: 20, hourlyRate: 100 }
{ type: 'stage', id: 'keynote-deck', title: 'Architecture & Roles · 30 min', layout: 'deck', density: 'keynote', feel: 'editorial', transition: 'magic', timerBudgetMin: 30, masters: { title: ['background.crystal()'], divider: ['background.mesh()', 'layer.background.wave(variant:horizon;opacity:0.28)'], content: ['background.dots()'] }, autoFocus: true, autoStagger: 70, presenter: false, spotlight: true, style: { width: '100%', height: '100vh', minHeight: '34rem' } }
```

### Zero-placeholder FLIP builds (`buildStep: 1..N`), Magic Move (`magicId`), and Speaker Notes (`notes`)

Attach `buildStep: 1..N` to slide children (with optional `notes` and `buildCues` on `stage-slide`) so peers FLIP-glide smoothly on each click/Spacebar press without reserving empty gaps, and share `magicId` across adjacent slides to FLIP-morph key badges or titles under `transition: 'magic'`. SVG `<g>` layers inside `graph` also accept `buildStep: 1..N` and animate in smoothly on the active slide (skipped in Overview and under `prefers-reduced-motion: reduce`).

```text
  @beat s_builds
  { type: 'stage-slide', ref: 's_builds', preset: 'pillars', badge: '02 · FLIP BUILDS', meta: '02 / 10', title: 'Three pillars revealed live on Space', notes: 'Start with Pillar 1 centered, then press Space to FLIP-glide Pillars 2 and 3 into place.', buildCues: ['Reveal Pillar 2: Machine verification', 'Reveal Pillar 3: Source-of-truth tests'] }
    { type: 'zestTile', surface: 'hairline', magicId: 'pillar-lead', icon: 'compass', tone: 'info', cap: 'Living Domain Brief', desc: 'One concise index separating verified reality from pending design.' }
    { type: 'zestTile', surface: 'hairline', buildStep: 1, icon: 'check-double', tone: 'warning', cap: 'Executable Feature Map', desc: 'Checked in under 15s on every verify run.' }
    { type: 'zestTile', surface: 'accent', buildStep: 2, icon: 'terminal', tone: 'success', cap: 'Source & Tests', desc: 'Real code and passing tests always win.' }
```

### On-stage scenario switcher (`buttongroup-radio` + `@vars` + `zestBars`)

Switch live chart scenarios directly on stage without leaving Fullscreen; `clickAdvance` ignores `<jam-options>` (`buttongroup-radio`) clicks automatically.

```text
@vars { scenario: 'base' }
  @beat s_scenario
  { type: 'stage-slide', ref: 's_scenario', preset: 'split', badge: '03 · LIVE SCENARIOS', title: 'Compare adoption curves on stage' }
    { type: 'container', styles: ['layout.flex(direction:column;gap:s)'] }
      { type: 'options-radio', value: '{{scenario}}', data: [{ name: 'Conservative', value: 'low' }, { name: 'Base', value: 'base' }, { name: 'Stretch', value: 'high' }] }
      { type: 'zestBars', cap: 'Quarterly Adoption Index', style: { height: '19.5rem' } }
        | ["Quarter","Static","Live JAML"]
        | ["Q1",18,28]
        | ["Q4",21,94]
    { type: 'zestFigure', tone: 'primary', value: '3.4×', cap: 'Forecast multiplier', note: 'CLICK SCENARIO PILLS LIVE' }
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

### Editorial surfaces (`zestTile` `surface: 'hairline' | 'rail' | 'accent'` and portrait `avatar`)

Vary surface chrome instead of repeating bordered cards: `'hairline'` uses a `0.125rem` top accent rule with zero outer box, `'rail'` uses a `0.1875rem` left bar with a soft tint wash, and `'accent'` fills the panel with a contrast-verified semantic accent background for a single decisive callout. For people, founders, or character portraits, pass `avatar: '<src>'` (with optional `avatarSize: 'sm' | 'md' | 'lg'`, defaulting to `3.5rem` or `3.75rem` in `keynote` density) or slot a `<jam-image slot="icon">` child directly—`zestTile` preserves `display: inline-grid` framing with zero inline styles.

For offline standalone HTML exports containing multiple Retina photos, keep the `.jamll` source lean by placing raster base64 data URIs (`png`, `jpeg`, `webp`, `gif`, `avif`; `image/svg+xml` is disallowed, up to `8 MiB` total) in the exporter's `assets` sidecar manifest and referencing them via `'asset://<key>'` or `window.__JAM_STANDALONE_ASSETS__.<key>`, paired with `fullBleed: true` and `deckPrint: true`:

```text
  @beat s_portraits
  { type: 'stage-slide', ref: 's_portraits', preset: 'pillars', badge: '02 · TEAM', title: 'Offline portraits from the raster sidecar manifest' }
    { type: 'zestTile', surface: 'hairline', avatar: 'asset://founder_01', avatarSize: 'lg', cap: 'Maya Lin', desc: 'Declarative asset:// URI resolved before mount.' }
    { type: 'zestTile', surface: 'rail', avatar: window.__JAM_STANDALONE_ASSETS__.founder_02, avatarSize: 'lg', cap: 'Kenji Sato', desc: 'Direct lookup on the frozen global asset manifest.' }
```

```text
  @beat s_surfaces
  { type: 'stage-slide', ref: 's_surfaces', preset: 'pillars', badge: '02 · SURFACES', meta: '02 / 10', title: 'Three editorial surfaces without card fatigue', styles: ['background.default'] }
    { type: 'zestTile', surface: 'hairline', tone: 'primary', badge: '01 · HAIRLINE', cap: 'Top-rule column', desc: 'Zero outer box. A clean top rule and negative space carry the column.' }
    { type: 'zestTile', surface: 'rail', tone: 'info', badge: '02 · RAIL', cap: 'Left-rail emphasis', desc: 'A vertical accent bar anchors supporting points without heavy rounded chrome.' }
    { type: 'zestTile', surface: 'accent', tone: 'primary', badge: '03 · PAYOFF', cap: 'Solid accent panel', desc: 'Reserve full accent fill for the single decisive recommendation on the slide.' }
```

### Top-rule hero stats (`zestFigure`) and balanced `bento` / chart ergonomics

Use `zestFigure` (based on `indicator-number`, supporting `-percent` / `-text` subtypes and verbatim display strings like `'150K+'` or `'10×'`) for flat number-first statements. `preset: 'bento'` automatically balances 3, 5 (2+3 on a 6-track grid), and 6 visible (`:not(.jam-hide)`) items, or accepts explicit `columns: 2 | 3 | 4`. Use `zestRank` with `rankOrder: 'desc'` to list `#1` first (top-down with Gold/Silver/Bronze medals at the top), `zestTrend` / `zestBars` with `dualAxis: true` (`leftUnit`, `rightUnit`) for mixed-unit series, and `stage-device` (`device: 'window' | 'terminal'`, optional `status` footer) for app frames or monospace `pre-wrap` terminal logs.

```text
  @beat s_figures
  { type: 'stage-slide', ref: 's_figures', preset: 'bento', badge: '03 · METRICS', meta: '03 / 10', title: 'Four scaling limits in one glance', styles: ['background.dots()'] }
    { type: 'zestFigure', tone: 'danger', value: '150K+', unit: 'Tokens', cap: 'Context saturation limit', note: '01 · INSTRUCTION DRIFT' }
    { type: 'zestFigure', tone: 'warning', value: '10×', cap: 'Compaction cost spike', note: '02 · CACHE MISS TAX' }
    { type: 'zestFigure', tone: 'violet', value: '59', unit: 'Nodes', cap: 'Unreviewed bypasses', note: '03 · SELF-REVIEW BLIND SPOT' }
    { type: 'zestFigure', tone: 'info', value: '6', unit: 'Tabs', cap: 'Concurrent edit collisions', note: '04 · UNLOCKED WORKTREES' }
```

### Editorial pull-quote (`zestQuote`), marker lists (`zestList`), and graduated tiers (`zestBands`)

`zestList` and `zestBands` take native `list` JSON object rows (`{"id","name","detail?","tag?"}`). `stage-slide` `preset: 'compare'` automatically inserts a center vertical hairline when its two children are flat/borderless lists or hairline tiles.

```text
  @beat s_compare_flat
  { type: 'stage-slide', ref: 's_compare_flat', preset: 'compare', badge: '04 · CONTRAST', meta: '04 / 10', title: 'Symptom patches vs. root-cause fixes', styles: ['background.default'] }
    { type: 'zestList', marker: 'cross', tone: 'danger', dividers: true, cap: 'Symptom Patches' }
      | {"id":"1","name":"Masking races","detail":"Wrapping flaky code in arbitrary timers or empty catches.","tag":"REJECT"}
      | {"id":"2","name":"Hidden defaults","detail":"Burying fallback guesses deep inside execution paths.","tag":"REJECT"}
    { type: 'zestList', marker: 'check', tone: 'success', dividers: true, cap: 'Owning-Layer Fixes' }
      | {"id":"1","name":"Reproduce first","detail":"Capture the exact failing state before editing code.","tag":"REQUIRED"}
      | {"id":"2","name":"Verify real pixels","detail":"Rerun the original reproduction in a real browser.","tag":"REQUIRED"}
```

```text
  @beat s_ladder
  { type: 'stage-slide', ref: 's_ladder', preset: 'split-reverse', badge: '05 · LADDER', meta: '05 / 10', title: 'Encode guardrails at the lowest token layer', styles: ['background.grid()'] }
    { type: 'zestQuote', tone: 'primary', mark: 'rail', cap: 'Whenever an error repeats, move the check one tier higher instead of adding another sentence to prose guidelines.', author: 'Engineering Principle', source: 'ZERO-TOKEN GUARDRAILS' }
    { type: 'zestBands', shape: 'pyramid', tone: 'success', enter: 'wipe' }
      | {"id":"1","name":"1. Architecture & API seams","detail":"Make illegal states unrepresentable.","tag":"0 TOKEN"}
      | {"id":"2","name":"2. Static types & lint gates","detail":"Deterministic rejection in under 2 seconds.","tag":"0 TOKEN"}
      | {"id":"3","name":"3. Real-dependency browser tests","detail":"Verify layout, contrast, and interaction.","tag":"CI GATE"}
      | {"id":"4","name":"4. Prose reminders","detail":"Paid every turn and forgotten at scale.","tag":"LAST RESORT"}
```

### Flow-safe terminal mockup (`stage-device` `device: 'terminal'` + `zestCode`) & fadelist (`zestList` `variant: 'fade'`)

```text
  @beat s_terminal
  { type: 'stage-slide', ref: 's_terminal', preset: 'split', badge: '06 · GUARD', meta: '06 / 10', title: 'Deterministic gate output alongside progression', styles: ['background.default'] }
    { type: 'stage-device', device: 'terminal', title: 'pretool_guard.py — 0 Token on Pass' }
      { type: 'zestCode', lang: 'text', value: '[BLOCKED] Blocking call denied in dispatcher seat.\nRoute investigation asynchronously instead.' }
    { type: 'zestList', variant: 'fade', tone: 'danger', cap: 'Unbounded review decay' }
      | {"id":"1","name":"Round 1 · Real defect"}
      | {"id":"2","name":"Round 6 · Nitpick spiral"}
      | {"id":"3","name":"Round 11 · Scope creep"}
```

### Compare & pillar cards (`zestTile` + `desc` + `zestKv` + `compact`)

`zestTile.desc` renders strictly below the tile header and above nested `zestKv` rows. Use `compact: true` for tight 3-card vertical stacks inside `split` / `split-reverse` rails.

```text
  @beat s02
  { type: 'stage-slide', ref: 's02', preset: 'compare', badge: '02 · ARCHITECTURE', meta: '02 / 10', title: 'Single-Writer Lock vs Multi-Worktree Swarm', subtitle: 'Optimize for clean history per token spent.', takeaway: 'One UUID-fenced writer per repo keeps git linear while 4 repos run concurrently.', styles: ['background.dots()'] }
    { type: 'zestTile', icon: 'lock', tone: 'success', badge: 'PRODUCTION', highlight: true, watermark: true, cap: 'Single-Writer per Repo', desc: 'Deterministic lock fencing with zero rebase thrash.' }
      { type: 'zestKv' }
        { type: 'indicator', cap: 'Lock Owner', value: 'Single writer lock per repo' }
        { type: 'indicator', cap: 'Cache Hit', value: '93.6% across domain workers' }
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

### Clean presentation table (`zestTable` `variant: 'presentation'` + aligned headers + semantic `pill: true` tags)

Use `variant: 'presentation'` on `zestTable` for slide decks: it renders clean horizontal rules only, hides `#` row numbers and sort buttons unless `sortable: true`, aligns `.jam-th` headers with `dataDef[i].align`, and renders semantic inline badges when `pill: true` is paired with `{"value":"...","color":"info|success|warn|error|primary"}`. Omit `cap` inside `split` slides when the slide title already names the table so top borders align flush.

```text
  @beat s05
  { type: 'stage-slide', ref: 's05', preset: 'canvas', badge: '05 · MATRIX', meta: '05 / 10', title: 'Reasoning Effort Sweet-Spot Map', subtitle: 'Match test-time thinking budget to cognitive load.', styles: ['background.lower'] }
    { type: 'zestTable', variant: 'presentation', style: { height: '21rem' }, dataDef: [{ key: 'tier', cap: 'Effort', align: 'left', width: '7.5rem', pill: true }, { key: 'model', cap: 'Model Tier', align: 'left', width: '14rem' }, { key: 'jobs', cap: 'Best-Fit Jobs', align: 'left' }] }
      | [{"value":"Low","color":"info"},"Fast Routing Tier","Triage, routing, lock bookkeeping, formatting"]
      | [{"value":"Medium","color":"success"},"Balanced Tier","Packaging, doc sync, scripted verification"]
      | [{"value":"High","color":"warn"},"Primary Engineering Tier","Multi-file coding, contracts, debugging, reviews"]
      | [{"value":"xhigh","color":"error"},"Deep Audit Tier","Rare concurrency races and one-way architecture forks"]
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

### 1. Stage-owned entrances (`feel`, `enter`, `@reveal`) & post-entrance `emphasis`

Set `feel: 'crisp' | 'editorial' | 'dramatic' | 'playful'` on `stage`, choose `enter: 'rise' | 'pop' | 'slide-left' | 'slide-right' | 'blur' | 'wipe' | 'fade' | 'draw'`, and pair each click-to-reveal step with its own `@beat bN focus=<slide>` + `@reveal <ref>`. For post-entrance attention redirects, set `emphasis: 'lift' | 'glow' | 'pulse'` and target the child with `@beat bN focus=<childRef>` (deck mode keeps the 16:9 slide framed while spotlighting `<childRef>`). `[jam-stage-revealable]` enforces `prefers-reduced-motion: reduce` automatically.

```text
{ type: 'stage', layout: 'deck', feel: 'editorial', reveal: 'manual', ghost: true, autoStagger: 90, presenter: false }
  @beat b1
  { type: 'stage-slide', ref: 's1', preset: 'compare', title: 'Progressive Build and Post-Entrance Emphasis' }
    { type: 'zestTile', ref: 'before_tile', surface: 'hairline', enter: 'slide-right', icon: 'clock', cap: 'Before', desc: '15-minute manual response.' }
    { type: 'zestTile', ref: 'after_tile', surface: 'accent', tone: 'success', enter: 'slide-left', emphasis: 'lift', icon: 'bolt', cap: 'After', desc: '14 ms autonomous consensus.' }
  @reveal s1, before_tile
  @beat b2 focus=s1
  @reveal after_tile
  @beat b3 focus=after_tile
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
