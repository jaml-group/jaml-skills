# Upstream adaptation ledger (Archify v3.3.5)

Adapted from **[tt-a1i/archify](https://github.com/tt-a1i/archify)** (`v3.3.5`, MIT) for Jam-UI 2.0+.

## Scope decision

Adopt Archify v3.3.5's authoring, semantic, exploration, explainer, storytelling, PR-review, code-analysis, quality, and delivery contracts while keeping **editable native JAML (`.mjs`)** as the single source of truth. Native Jam-UI elements own nodes, cards, legends, and controls; Lychee owns edges and finite path motion; Pear owns camera navigation; `ArtifactExport` owns capture and media encoding. No Archify JSON runtime IR, second graph renderer, or duplicate camera store is introduced.

## Capability inventory

| Capability | Skill owner | Status | Notes |
|---|---|---|---|
| All 10 diagram types (`architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline`, `waterfall`) | `assets/semantics.mjs`, `assets/diagram-builders.mjs`, `assets/native-authoring.mjs` | **Present** | Static JAML factories, authoring gates, built-in `verifyDiagrams()` & `verifyViewer()` |
| 17 bilingual scenario recipes & recommender | `assets/scenario-recipes.mjs` | **Present** | Bilingual (`en`/`zh-CN`) recipes across all 10 diagram types |
| Reading depth `MAP` / `READ` / `FULL` disclosure | `assets/viewer-controller.mjs` (`installDepthStyles`, `updateReadingDepth`) | **Present** | Synced in `fit()`/`zoom()`/`scheduleGeometry()`, exposed in `snapshot()` |
| Ambient motion, `Still` default, `jam-archify:motion`, `?embed=static` | `assets/viewer-controller.mjs` (`syncAmbient`, `detectStaticEmbed`, `toggleMotion`) | **Present** | Respects `prefers-reduced-motion`, `document.hidden`, embed policy, and disposal |
| Localized `en`/`zh-CN` errors & UI copy | `assets/viewer-ui.mjs` (`localizeError`, `words`) | **Present** | Localized error reporting and viewer chrome |
| Commit-pinned `SRC` badges & GitHub/Gitee links | `assets/viewer-ui.mjs` (`formatProviderSourceUrl`), `assets/viewer-controller.mjs` (`renderPassport`) | **Present** | 40-hex SHA enforcement; local-only fallback when unpinned |
| Fail-closed `data-reading-link-template` | `assets/viewer-ui.mjs` (`resolveReadingLinkTemplate`), `assets/viewer-controller.mjs` (`copyLink`) | **Present** | Rejects non-HTTP(S)/file schemes, credentials, and missing/duplicate `{state}` without touching clipboard |
| Cross-diagram drilldowns (`href`/`drilldowns`, Back `?from=`/`parentHref`) | `assets/semantics.mjs` (`validateSameDirHref`), `assets/viewer-ui.mjs`, `assets/viewer-controller.mjs` | **Present** | Same-directory validation only; corner marks stripped from canonical export |
| Offline brand catalog + pinned brand provenance | `assets/brands.mjs` (40+ clean-room SVG data URIs, MIT) | **Present** | Retained in live view and isolated static exports |
| Deployment ownership profile gate + ERD/Tree authoring gates | `assets/native-authoring.mjs` | **Present** | `deployment/boundaries`, `erd/domain-not-drawn`, `tree/single-parent`, `tree/acyclic` |
| Compatibility importer (Archify JSON v1/v2 + Mermaid) | `scripts/archify-workflow-import.mjs`, `bin/jam-archify.mjs import` | **Present** | Emits editable native JAML `.mjs` |
| Before / Delta / After architecture comparison viewer | `scripts/archify-architecture-compare.mjs`, `assets/compare-viewer.jaml.mjs`, `bin/jam-archify.mjs compare` | **Present** | Stable-ID factual diff + native HTML comparison viewer |
| Last-good loopback live preview watcher | `scripts/archify-watch.mjs`, `bin/jam-archify.mjs watch` | **Present** | Loopback-only, coalesced builds, atomic last-valid HTML preservation on error |
| Unified CLI (`doctor`, `check`, `package`, `compare`, `watch`, `import`, `demo`) + update notice | `bin/jam-archify.mjs` | **Present** | Includes bounded offline-safe `checkUpdateNotice` |
| One-Page Explainer (4 styles: `clean`, `editorial`, `product`, `swiss`) | `scripts/archify-explainer.mjs`, `assets/explainer.jaml.mjs`, `bin/jam-archify.mjs explainer` | **Present** | `.archify.md` compiler, strict validator, panel patcher, sticky diagrams + `@steps`, charts, checklists |
| Story choreography, dual-theme Camo-safe SVG, Stage player | `scripts/archify-story.mjs`, `assets/story-stage.jaml.mjs`, `bin/jam-archify.mjs story` | **Present** | `scan`/`draft`/`attach`/`validate`/`svg`/`stage`, structural-trace & removed-element guardrails, pinned code excerpts (`<=20` lines) |
| PR Review walkthrough packs & `jam-archify-pr` | `scripts/archify-pr.mjs`, `../jam-archify-pr/SKILL.md`, `bin/jam-archify.mjs pr` | **Present** | Three-dot `preflight`, zero-risk-verdict `validate`, dual-theme SVGs + collapsed `<details>` `build`, `--dry-run`/`gh` `attach` |
| Code Analysis workbench | `scripts/archify-code-analysis.mjs`, `assets/code-analysis.jaml.mjs`, `bin/jam-archify.mjs code-analysis` | **Present** | TS/JS AST + Py/Go/Rust/Java/C/C++ extractors, Tarjan SCC cycles, hotspots, layer rules, immutable Git-blob diff mode |

## Known honest boundaries

- Browser clipboard write permissions and H.264 MP4 `MediaRecorder` codec availability remain dependent on the reader's browser environment (WebM VP9/VP8 fallback is always available).
- Static Code Analysis findings guide architectural investigation and never claim to prove runtime defects.
- Multi-file atomic publication guarantees generation-pointer swap atomicity on POSIX filesystems; full power-loss crash durability across separate filesystems is outside scope.
- Visual quality claims require inspecting actual screenshots captured by headless Chrome rather than relying solely on geometry metrics.
