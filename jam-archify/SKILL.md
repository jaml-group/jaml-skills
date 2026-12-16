---
name: jam-archify
description: "Create and refine architecture, workflow, sequence, data-flow, lifecycle/state, ERD, class, tree, timeline, and waterfall diagrams directly in native JAML using Jam-UI elements, Lychee connections, Pear pan/zoom, and ArtifactExport. Also delivers 4-style One-Page Explainers (.archify.md), multi-view Story choreography (dual-theme SVGs and Stage player), PR review walkthrough packs (jam-archify-pr), and offline static Code Analysis workbenches."
metadata:
  version: "2.0.0"
  upstream_archify_baseline: "3.3.5 (3383334)"
---

# Jam Archify

Produce editable `.mjs` files exporting ordinary native JAML objects. Nodes, boundaries, tables, UML cards, and connection labels are ordinary Jam-UI elements; `Styles.layout.connections` (Lychee) owns edges and finite path motion; `Styles.interact.panNZoom` (Pear) owns camera navigation; `jam.captureArtifact` / `jam.exportArtifact` / `jam.recordArtifact` own canonical exports. The JAML file is the delivered single source of truth — never a hidden JSON IR or second graph renderer.

Load the `jaml` skill for JAML syntax, elements, themes, and runtime tools. Before writing connections, read [connections.md](references/connections.md).

## Choose the artifact

1. **Native diagrams (10 types)** — `architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline`, `waterfall`.
   - Use pure JAML factory helpers in `assets/diagram-builders.mjs` (`archBoundary`, `archNode`, `seqParticipant`, `seqPort`, `seqActivation`, `seqSegment`, `lifecycleState`, `edgeLabel`, `connectionVariantOption`, `domainBand`, `erdTableCard`, `classTypeCard`, `treeNodeCard`, `timelineAxis`, `timelineLane`, `timelineEventCard`, `waterfallAxis`, `waterfallSpanRow`) and wrap one or more views with `createDiagramViewer` from `assets/viewer.jaml.mjs`.
   - Run `node bin/jam-archify.mjs check <source.mjs> [--deployment] --json` and `node bin/jam-archify.mjs package <source.mjs> <out.html> --browser-check --json` from the skill directory (or resolve `bin/jam-archify.mjs` relative to this `SKILL.md`).
2. **One-Page Explainer (4 styles: `clean`, `editorial`, `product`, `swiss`)** — author one `.archify.md` draft with conclusion first, up to 4 reasons, compact native diagrams (`@sequence`, `@workflow`, `@architecture`, `@tree`, `@timeline`, `@erd`), `@steps` synced beside sticky diagrams, tables with `{good:}`/`{caution:}`/`{bad:}` badges, charts, `@code` (Git-pinned), and interactive checklists.
   - Deliver via `node bin/jam-archify.mjs explainer finalize <draft.archify.md> <out.html> [--repo-root <dir>] [--browser-check] --json`.
   - Patch a single panel via `node bin/jam-archify.mjs explainer patch <draft.archify.md> <panel-id> <replacement.md> <out.archify.md>`.
3. **Story choreography & Stage player** — `story scan <diagram.mjs>`, `story draft <diagram.mjs> <brief.json>`, `story validate <choreography.json>`, `story svg <choreography.json> <out-stem> --theme both [--still]`, `story stage <choreography.json> <out.html> [--browser-check]`, and `story attach <diagram.mjs> <brief.json> <out.html>`.
   - Static structural types (`erd`, `class`, `tree`) require `allowStructuralTrace: true` for live trace tokens; removed elements never accept live tokens; pinned Git code excerpts enforce a 20-line ceiling.
4. **PR Review walkthroughs (`jam-archify-pr`)** — three-dot diff preflight, merged-superset change-marked views (`archify.change`: `added`/`modified`/`removed`/`unchanged`, `emphasis`, `previousType`, `payload`), zero-risk-verdict validation, dual-theme Camo-safe SVGs, collapsed `<details>` Markdown, and `--dry-run` / `gh` attach:
   - `pr preflight --repo-root <repo> --base <base> --head <head> --init <pack-dir> --json`
   - `pr validate <pr-pack.json> --repo-root <repo> --json`
   - `pr build <pr-pack.json> --out-dir <out> --repo-root <repo> --json`
   - `pr attach <pr> --manifest <out>/pr-pack.receipt.json --target body|comment --dry-run --json`
5. **Code Analysis workbench** — static TS/JS AST + Python/Go/Rust/Java/C/C++ dependency graph, Tarjan SCC cycle detection, coupling/complexity hotspots, layer violations, immutable Git-blob diff mode (`--base`/`--head`), and offline native Jam-UI workbench (Atlas, Radial Star Map, File Browser, copyable AI tasks, `.md` export):
   - `code-analysis prepare <repo-root> --out <dir> [--include <subdir>] [--language ts|py|go|rust|java|c|cpp] [--base <ref> --head <ref>] [--locale en|zh-CN] [--browser-check] --json`

## Unified CLI reference

Run commands using `bin/jam-archify.mjs` inside this skill directory (set `--runtime <path/to/jam-ui.js>` or `JAM_UI_RUNTIME` if the Jam-UI runtime is not in `dist/jam-ui.js` or `node_modules/@jam/jam-ui/dist/jam-ui.js`):

```sh
node bin/jam-archify.mjs doctor [--json]
node bin/jam-archify.mjs check <source.mjs> [--deployment] [--json]
node bin/jam-archify.mjs package <source.mjs> <out.html> [--browser-check] [--screenshots <dir>] [--json]
node bin/jam-archify.mjs compare <before.mjs> <after.mjs> [--out <compare.html>] [--json]
node bin/jam-archify.mjs watch <source.mjs> <out.html> [--port 4177] [--browser-check]
node bin/jam-archify.mjs import <input.json|input.mmd> <output.mjs>
node bin/jam-archify.mjs demo [out-dir] [--browser-check]
```

## Architecture invariants

- **Editable JAML is the source of truth**: nodes, labels, cards, legends, and controls are ordinary Jam-UI components.
- **Jam-UI theme tokens everywhere**: style cards, panels, pills, badges, charts, and snippets with Jam-UI presets (`color.default`, `background.higher`, `background.default`, `border.subtle`, `border(radius:m)`, `shadow.s`) and real system tokens (`--jam-color-surface-{default,lower,higher,highest}`, `--jam-color-fg-{strong,default,subtle,muted}`, `--jam-color-outline-{subtle,muted,faint}`, `--jam-color-{primary,secondary,tertiary,quaternary}-default`, `--jam-color-fg-{primary,secondary,tertiary,quaternary}`, `--jam-color-on-{primary,secondary,tertiary,quaternary}`, `--jam-typography-font-family-{ui,mono}`, `--jam-border-radius-*`, `--jam-shadow-*`) — never hardcoded hex colors — so every artifact adapts cleanly across all Jam-UI themes and swatches.
- **Self-contained skill boundary**: Jam-UI provides the generic runtime primitives (`Styles.layout.connections`, `Styles.interact.panNZoom`, `interact.keyScope`, `jam.captureArtifact`/`exportArtifact`/`recordArtifact`). All diagram builders, viewer chrome, authoring gates, CLI, packaging, explainer, story, PR, and code-analysis tooling live self-contained inside this skill (`bin/`, `assets/`, `scripts/`, `references/`).
- **Viewer defaults**: starts in `Still` motion unless the reader opts into `Live` (persisted in `jam-archify:motion`); respects `prefers-reduced-motion: reduce`, `document.hidden`, and `?embed=static`; exposes `MAP`/`READ`/`FULL` reading depth, offline brand catalog (`assets/brands.mjs`), same-directory drilldowns (`href`/`drilldowns` + Back control), commit-pinned GitHub/Gitee `SRC` links, fail-closed `data-reading-link-template` copy, localized `en`/`zh-CN` errors, and isolated exports (`PNG`, `JPEG`, `WebP`, dual-theme `SVG`, `1200×630` Share Card, `Route/Reach Card`, finite `WebM`).
- **Truthful verification**: distinguish static authoring checks (`check`), automated headless Chrome checks (`--browser-check` running `verifyDiagrams()` + `verifyViewer()` in light & dark), and human visual screenshot inspection. Never claim visual quality without inspecting captured screenshots.

## References

- [Upstream parity ledger (v3.3.5)](references/upstream-parity.md)
- [Native viewer contract](references/native-viewer.md)
- [Authoring contract](references/authoring-contract.md)
- [Delivery contract](references/delivery-contract.md)
- [Connections & Lychee API](references/connections.md)
- Companion PR skill: [jam-archify-pr](../jam-archify-pr/SKILL.md)

Adapted from [Archify](https://github.com/tt-a1i/archify) (`v3.3.5`) with its [MIT notice retained](UPSTREAM-LICENSE.txt). Native JAML is the authoring and rendering implementation.
