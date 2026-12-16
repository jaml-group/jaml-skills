---
name: jam-archify-pr
description: "Explain and visualize pull requests, branch diffs, and git commits as change-marked native JAML merged-superset diagrams and multi-view PR walkthrough packs with dual-theme Camo-safe SVGs, collapsed Markdown details, and optional animated story walkthroughs. Runs locally against git and gh without external services. Never grades or emits risk verdicts."
---

# Jam-Archify PR Review Walkthroughs

Use this companion skill whenever the user asks to explain a pull request, visualize a `git diff` / branch change, or attach change diagrams to a PR/MR.

## Rules

1. **Code is the authority**: inspect the real three-dot diff (`baseSha..headSha`) before authoring any view.
2. **Never grade the change**: report objective file/line counts, changed symbols, and diagrams only. Never write `SAFE`, `LOW RISK`, `MERGEABLE`, `NO IMPACT`, or `VERIFIED PR` (`pr-pack/risk-verdict` fails closed).
3. **Merged superset with one hop of context**: author the union of before and after in a single native JAML diagram per layer (`erd`, `lifecycle`, `architecture`, `workflow`, `sequence`, `dataflow`, `class`, `tree`, `timeline`, `waterfall`). Mark changed elements with `archify.change` (`added`, `modified`, `removed`, `unchanged`) and keep `emphasis: true` only on unchanged elements that anchor the review.
4. **Slice by dependency**: draw only touched layers (storage shape -> boundaries/state -> interaction/payloads). Put deep reference views in `collapsed: true` `<details>`.

## Command loop

```sh
# 1. Preflight three-dot diff & initialize pr-pack.json
node ../jam-archify/bin/jam-archify.mjs pr preflight \
  --repo-root <repo> --base origin/<base> --head HEAD --init <pack-dir> --json

# 2. Validate change-marked views, pinned SHAs, and zero-verdict policy
node ../jam-archify/bin/jam-archify.mjs pr validate \
  <pack-dir>/pr-pack.json --repo-root <repo> --json

# 3. Build dual-theme SVGs, optional animated hero walkthrough SVG, pr-pack.md, and receipt
node ../jam-archify/bin/jam-archify.mjs pr build \
  <pack-dir>/pr-pack.json --out-dir <out-dir> --repo-root <repo> --json

# 4. Preview then attach (replacing only <!-- archify-pr-pack:start/end -->)
node ../jam-archify/bin/jam-archify.mjs pr attach <pr> \
  --manifest <out-dir>/pr-pack.receipt.json --target body --dry-run --json
```
