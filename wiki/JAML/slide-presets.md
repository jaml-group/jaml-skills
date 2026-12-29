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

### Zero-placeholder FLIP builds (`buildStep: 1..N`), automatic slide-header Magic Move (`magicId`), and Speaker Notes (`notes`)

Attach `buildStep: 1..N` to slide children or nested rail/row children (with optional `notes` and `buildCues` on `stage-slide`): `StarfruitStage` auto-wires `animation.flipchild` on every container holding `[jam-build-step]` children, auto-applies smooth default entry/exit motion (`appear`/`frombottom` + `fadeout`) unless overridden, and switches `preset: 'pillars'` to center-out FLIP expansion so Pillar 1 starts centered and glides left as Pillars 2 and 3 arrive. Under `transition: 'magic'`, `stage-slide` badges and titles FLIP-morph automatically across adjacent slides (`magicHeader: true` by default), and body elements sharing `magicId` morph smoothly too (such as a KPI morphing into a blueprint card across Slides 2 and 3). SVG `<g>` layers inside `graph` also accept `buildStep: 1..N` and animate in smoothly on the active slide.

```text
  @beat s_builds
  { type: 'stage-slide', ref: 's_builds', preset: 'pillars', badge: '02 · FLIP BUILDS', badgeIcon: 'layer-group', meta: '02 / 10', title: 'Three pillars revealed live on Space', notes: 'Start with Pillar 1 centered, then press Space to FLIP-glide Pillars 2 and 3 into place.', buildCues: ['Reveal Pillar 2: Machine verification', 'Reveal Pillar 3: Source-of-truth tests'] }
    { type: 'zestTile', surface: 'card', iconSize: 'lg', magicId: 'pillar-lead', icon: 'compass', tone: 'info', badge: 'PILLAR 01', cap: 'Living Domain Brief', desc: 'One concise index separating verified reality from pending design.', watermark: true }
      { type: 'indicator', icon: '⚡', cap: 'Key advantage', value: 'Single', unit: 'SSOT' }
    { type: 'zestTile', surface: 'hairline', iconSize: 'lg', buildStep: 1, icon: 'check-double', tone: 'warning', badge: 'BUILD 01 · FLIP', cap: 'Executable Feature Map', desc: 'Checked in under 15s on every verify run.', tags: ['Today: Manual audit', 'Next: Auto gate'] }
    { type: 'zestTile', surface: 'accent', iconSize: 'lg', buildStep: 2, icon: 'terminal', tone: 'success', badge: 'BUILD 02 · FLIP', cap: 'Source & Tests', desc: 'Real code and passing tests always win.' }
```

### Real reactive on-stage scenario switcher (`@declare` + `@vars` + `options-radio` + live `zestBars` & KPIs)

Bind `zestBars` `data` to a `@declare` lookup helper driven by `@vars` (`{{...}}`) so clicking **Conservative / Base Case / Stretch** updates the ECharts bars, KPI, YoY delta, and note live without leaving Fullscreen (`clickAdvance` ignores `<jam-options>` clicks automatically). Because `| [...]` pipe rows are static JSON, always use `data: '{{...}}'` for reactive charts.

```text
@declare const SCENARIOS = { low: { arr: 1.8, growth: 0.24, note: 'Organic adoption only', bars: [['Quarter','Static','Live JAML'],['Q1',18,22],['Q2',20,31],['Q3',19,42],['Q4',21,56]] }, base: { arr: 3.4, growth: 0.48, note: 'Default engineering rollout', bars: [['Quarter','Static','Live JAML'],['Q1',18,28],['Q2',20,46],['Q3',19,68],['Q4',21,94]] }, high: { arr: 5.2, growth: 0.76, note: 'Company-wide offline bundles', bars: [['Quarter','Static','Live JAML'],['Q1',18,36],['Q2',20,64],['Q3',19,98],['Q4',21,138]] } };
@vars { scenario: 'base' }
  @beat s_scenario
  { type: 'stage-slide', ref: 's_scenario', preset: 'split', badge: '03 · LIVE SCENARIOS', badgeIcon: 'chart-column', title: 'Compare adoption curves on stage' }
    { type: 'container', styles: ['layout.flex(direction:column;gap:s)'] }
      { type: 'options-radio', value: '{{scenario}}', data: [{ name: 'Conservative', value: 'low' }, { name: 'Base Case', value: 'base' }, { name: 'Stretch', value: 'high' }] }
      { type: 'zestBars', cap: 'Quarterly Adoption Index', data: '{{SCENARIOS[scenario].bars}}' }
    { type: 'container', styles: ['layout.flex(direction:column;gap:m;align:stretch)'] }
      { type: 'zestKpi', variant: 'neutral', icon: '💎', cap: 'Projected Annual Value', value: '{{SCENARIOS[scenario].arr}}', decimalPos: 1, unit: 'M USD' }
        { type: 'zestDelta', cap: 'YoY acceleration', value: '{{SCENARIOS[scenario].growth}}' }
        { type: 'zestSub', cap: '{{SCENARIOS[scenario].note}}' }
      { type: 'zestCallout', buildStep: 1, color: 'info', icon: '✨', cap: 'Build 1 takeaway: One live scenario slide replaces three static appendix slides.' }
```

### Asymmetric featured bento (`bento-featured`), media split (`media-left`/`media-right`), top KPI strip (`hero-strip`), and 2×2 `matrix`

```text
  @beat s_featured
  { type: 'stage-slide', ref: 's_featured', preset: 'bento-featured', badge: '04 · SPOTLIGHT', title: 'One dominant architecture anchor plus three metrics' }
    { type: 'zestTile', surface: 'accent', iconSize: 'lg', icon: 'cubes', tone: 'primary', cap: 'Unified Runtime', desc: 'Charts, reactive forms, Lychee connectors, and Keynote builds share one single JAML tree.', watermark: true }
    { type: 'zestFigure', tone: 'info', value: '14 ms', cap: 'Dispatch latency', note: '01 · SPEED' }
    { type: 'zestFigure', tone: 'success', value: '0', unit: 'PNGs', cap: 'Stale screenshots', note: '02 · LIVE DATA' }
    { type: 'zestFigure', tone: 'warning', value: '1', unit: 'HTML', cap: 'Offline bundle', note: '03 · PORTABLE' }
```

```text
  @beat s_hero_strip
  { type: 'stage-slide', ref: 's_hero_strip', preset: 'hero-strip', badge: '05 · EXECUTIVE', title: 'Top summary strip above full-width breakdown' }
    { type: 'container', styles: ['layout.grid(columns:3;gap:m)'] }
      { type: 'zestFigure', tone: 'primary', value: '93.6%', cap: 'Cache hit ratio' }
      { type: 'zestFigure', tone: 'success', value: '1.62×', cap: 'Commit throughput' }
      { type: 'zestFigure', tone: 'info', value: '-41%', cap: 'Turns per commit' }
    { type: 'zestTrend', multi: true, cap: 'Weekly Efficiency Trajectory' }
      | ["Week","Single Chat","Roles Fleet"]
      | ["W1",54,78]
      | ["W4",56,93.6]
```

```text
  @beat s_matrix
  { type: 'stage-slide', ref: 's_matrix', preset: 'matrix', badge: '06 · QUADRANT', title: 'Effort vs. Leverage 2×2 Matrix' }
    { type: 'zestTile', surface: 'hairline', tone: 'success', badge: 'DO FIRST', cap: 'High Leverage · Low Effort', desc: 'Static lint gates and 0-token pre-tool hooks.' }
    { type: 'zestTile', surface: 'hairline', tone: 'primary', badge: 'INVEST', cap: 'High Leverage · High Effort', desc: 'Native StarfruitStage transitions and Lychee routing.' }
    { type: 'zestTile', surface: 'hairline', tone: 'slate', badge: 'DELEGATE', cap: 'Low Leverage · Low Effort', desc: 'Routine formatting and changelog sync.' }
    { type: 'zestTile', surface: 'hairline', tone: 'danger', badge: 'AVOID', cap: 'Low Leverage · High Effort', desc: 'Hand-patching static HTML exports per deck.' }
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

### Live What-If calculator (`@vars` + quick-fill presets + state-mapped `progress` + `zestVerdict`)

```text
  @beat s04
  { type: 'stage-slide', ref: 's04', preset: 'split-reverse', badge: '04 · LIVE ROI', badgeIcon: 'sliders', meta: '04 / 10', title: 'Price Subscriptions by Marginal Leverage', subtitle: 'Adjust assumptions live on stage; inputs stay isolated from deck shortcuts.', styles: ['background.grid()'] }
    { type: 'zestTile', icon: 'sliders', tone: 'warning', badge: 'LIVE INPUTS', cap: 'Monthly Compute Model', desc: 'Click a preset or drag sliders to update net output immediately.' }
      { type: 'container', styles: ['layout.flex(direction:column;gap:s)'] }
        { type: 'input-number', cap: 'Monthly Subscription (USD)', min: 20, max: 1000, step: 20, value: '{{subCost}}' }
        { type: 'input-range', cap: 'Reclaimed Hours: {{savedHours}} h', min: 4, max: 60, step: 2, value: '{{savedHours}}' }
        { type: 'input-number', cap: 'Hourly Leverage (USD/h)', min: 25, max: 300, step: 10, value: '{{hourlyRate}}' }
        { type: 'container', styles: ['layout.flex(direction:row;wrap:wrap;gap:xs)'] }
          { type: 'button', icon: 'seedling', cap: 'Solo (10h)', onclick() { this.model.vars.subCost = 40; this.model.vars.savedHours = 10; } }
          { type: 'button', icon: 'building', cap: 'Team (24h)', onclick() { this.model.vars.subCost = 200; this.model.vars.savedHours = 24; } }
          { type: 'button', icon: 'city', cap: 'Scale (48h)', onclick() { this.model.vars.subCost = 400; this.model.vars.savedHours = 48; } }
    { type: 'container', styles: ['layout.flex(direction:column;gap:m;align:stretch)'] }
      { type: 'zestKpi', variant: 'neutral', icon: '💰', cap: 'Monthly Reclaimed Value', value: '{{(savedHours || 0) * (hourlyRate || 0)}}', unit: 'USD / mo' }
        { type: 'zestSub', cap: 'Effective compute cost ≈ ${{Math.round((subCost || 0) / Math.max(1, savedHours || 1))}} / h' }
      { type: 'progress', cap: 'Utilization ({{Math.min(100, Math.round((savedHours || 0) / 60 * 100))}}%)', value: '{{Math.min(1, (savedHours || 0) / 60)}}', valueStates: { low: 'value<0.4', mid: 'value<0.75', high: 'value>=0.75' }, styles: ['color.stateMap(low:warn;mid:primary;high:success)'] }
      { type: 'zestVerdict', buildStep: 1, cap: 'Return Multiple', value: '{{Math.round(((savedHours || 0) * (hourlyRate || 0)) / Math.max(1, subCost || 1) * 10) / 10}}', decimalPos: 1, unit: '× ROI', stamp: 'KEEP SUB', color: 'success' }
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

### 2. Zero-placeholder FLIP builds (`buildStep`) & reactive `animation.flipchild`

For click-to-reveal incremental builds inside a `stage-slide`, prefer native **`buildStep: 1..N`** on any direct slide child or nested container child (never `build`). `StarfruitStage` hides unrevealed steps cleanly, renders footer build dots, auto-attaches `animation.flipchild` on every owning container (including center-out `preset: 'pillars'` and nested rails), and applies default entry/exit motion automatically:

```text
  @beat s_flip
  { type: 'stage-slide', ref: 's_flip', preset: 'pillars', title: 'Native Zero-Placeholder FLIP Build', buildCues: ['Reveal Pillar 2 (Interactive)', 'Reveal Pillar 3 (Portable)'] }
    { type: 'zestTile', icon: 'chart-line', cap: 'Pillar 1 · Live Data', desc: 'Real ECharts bound to state.' }
    { type: 'zestTile', buildStep: 1, icon: 'sliders', cap: 'Pillar 2 · Interactive', desc: 'Run what-ifs on stage.' }
    { type: 'zestTile', buildStep: 2, surface: 'accent', icon: 'rocket', cap: 'Pillar 3 · Portable', desc: 'Ship one offline HTML file.' }
```

Use manual `animation.flipchild` + `showIf` (or `@insert` patches) only when an interactive control inside the slide (like a toggle button or scenario filter) mutates sibling visibility independently of slide stepping.

### 3. Slide-scoped Lychee diagrams (`stage-edge` vs. `Styles.layout.connections`)

For node-and-arrow architecture or workflow diagrams inside a `layout: 'deck'` slide, indent `stage-edge`, `stage-trail`, `stage-mark`, and `stage-callout` **directly inside the `stage-slide`** (4-space indent, targeting child `ref`s on that slide). `StarfruitStage` routes them into the slide's own overlay layer so arrows travel with Keynote transitions (`magic`, `push`, `dissolve`, `scale`), inherit slide light/dark polarity, re-route automatically after `buildStep` FLIP reflow, and never pollute the slide body's CSS Grid tracks. Use 2-space indent (direct child of `stage`) only when connecting elements across different slides.

`stage-edge` supports `path: 'orthogonal' | 'smooth' | 'polyline' | 'catmullRom'`, `lineType: 'solid' | 'dashed' | 'dotted'`, `animation: true | 'reverse'` (animated signal flow, auto-paused under `prefers-reduced-motion: reduce`), `routing: false` (disable obstacle detours for orbital/radial spokes), `startGap`, `endGap`, and `width`. Drop down to container-level `Styles.layout.connections({ routing: false, lineOption, connections })` only when you need custom per-edge SVG stroke labels (`labelStroke: true`) or legacy `anchors: 'rl'` shorthand on a standalone container.

```text
  @beat s_arch
  { type: 'stage-slide', ref: 's_arch', preset: 'pillars', badge: '07 · PIPELINE', badgeIcon: 'diagram-project', title: 'Live Annotated Pipeline with Lychee' }
    { type: 'zestTile', ref: 'node_op', icon: 'compass', iconSize: 'md', tone: 'info', cap: 'Operator', desc: 'Routes work and owns locks.' }
    { type: 'zestTile', ref: 'node_spec', icon: 'bolt', iconSize: 'md', tone: 'primary', cap: 'Specialist', desc: 'Implements, tests, commits locally.' }
    { type: 'zestTile', ref: 'node_rev', icon: 'shield-halved', iconSize: 'md', tone: 'success', cap: 'Reviewer', desc: 'Audits diff + pixels, runs git push.' }
    { type: 'stage-edge', ref: 'edge_op_spec', from: 'node_op', to: 'node_spec', label: 'dispatch', variant: 'emphasis', path: 'orthogonal', animation: true, enter: 'draw', duration: 550 }
    { type: 'stage-edge', ref: 'edge_spec_rev', from: 'node_spec', to: 'node_rev', label: '[DONE]', variant: 'success', path: 'orthogonal', enter: 'draw', duration: 550 }
    { type: 'stage-mark', ref: 'mark_rev', target: 'node_rev', shape: 'box', tone: 'forest' }
```

### 4. Appending or editing slides live via `text jamll-patch`

Instead of regenerating an entire deck artifact, append a new slide or update an existing tile in place with `text jamll-patch`:

```text
@insert into deck last
  @beat s_next
  { type: 'stage-slide', ref: 's_next', preset: 'divider', badge: 'BONUS', title: 'Appended Live via jamll-patch', subtitle: 'Prior slides stay mounted with zero reset.' }
```

### 5. Reduced-motion helper for standalone `javascript jaml-*` entry presets

In `javascript jaml-*` modules using `animation.entry.*` outside `StarfruitStage`'s native `[jam-stage-revealable]`, pair a finite `1ms` reduced-motion override (`Styles.stylesheet` is JavaScript-module-only; `StarfruitStage` `enter` handles reduced motion automatically):

```javascript
export default {
    type: 'label',
    cap: 'Reduced-motion safe entry',
    styles: ['animation.entry.frombottom(duration:360;distance:1.5;easing:velvet)', Styles.stylesheet('@media (prefers-reduced-motion: reduce) { & { animation-duration:1ms!important;animation-delay:0s!important;opacity:var(--jam-opacity,1)!important;transform:none!important; } }')]
};
```
