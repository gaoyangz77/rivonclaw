# Panel CSS ownership

Panel CSS is organized by ownership, not by visual coincidence. A table frame belongs to the
Design System; a campaign conversion column belongs to the campaign feature even though both render
inside a table.

## Cascade entry points

- `../styles.css` is the application compatibility manifest. It imports the mechanically migrated
  foundation, component, and feature files in their pre-migration cascade order.
- `../components/design-system/tk-v1.css` is the Design System manifest. Its responsibility files
  live in `../components/design-system/styles/`.
- Both manifests are import-only. New product CSS is imported by the component that owns it rather
  than appended to either manifest.

The compatibility manifest deliberately preserves the old cascade while ownership is made
explicit. This avoids turning a file-organization refactor into an uncontrolled visual redesign.
Vite still produces optimized CSS for production.

## Ownership layers

1. `foundation.css` owns reset, root typography, base elements, and global accessibility behavior.
2. `components/design-system/styles/` owns reusable component contracts and semantic tokens.
3. Shared application chrome belongs beside its component or provider, such as `layout/Layout.css`
   and `components/Toast.css`.
4. Business composition belongs under the owning `pages/<feature>/` directory. Cross-feature reuse
   is promoted to `components/` or the Design System before a second copy is introduced.

## Legacy policy

Files containing `Legacy` (`components/modals/ModalLegacy.css`, `components/inputs/SelectLegacy.css`, ...)
are compatibility bridges, not destinations. Do not add rules to them. When touching a rule:

1. identify the rendered component and its semantic responsibility;
2. move shared behavior into the relevant Design System responsibility file;
3. otherwise move it to a prefixed stylesheet beside the owning component;
4. preserve Light/Dark and responsive states with the rule;
5. run `pnpm css:check`, `pnpm lint`, `pnpm test`, and `pnpm build`.

Architecture checks keep both manifests declaration-free and reject any CSS file over 4,500 lines.
`pnpm css:check` also walks the complete TS/TSX-to-CSS import graph: every local import must resolve,
cycles are rejected, and every CSS file must be reachable from a real application entry. Together
with the selector-usage check, this catches both abandoned rules and migration files that exist on
disk but are no longer loaded. The size ceiling only prevents another monolith; normal component
stylesheets should remain much smaller.

## Feature stylesheets are layout-only

Rule `feature-css-layout-only` (in `scripts/check-panel-architecture.mjs`, run by `pnpm lint`)
allows a feature or component stylesheet to place things (display, flex/grid, gap, margin,
padding, sizing, position, z-index, overflow, container queries) but not to paint them: colour,
background, border, radius, shadow, outline, font, text styling, opacity, cursor, transition and
animation are violations. A visual pattern belongs in the design system. Custom properties may
carry layout values only (lengths, `auto`, `--tk-v1-space-*`-style tokens).

Out of scope (counted by the guards below instead): `components/design-system/`, `styles/`,
`theme-*.css` and any file whose name contains `legacy`. Existing violations are recorded per file in
`scripts/panel-feature-css-baseline.json` and may only go down: a file not in the baseline must
have zero, a file above its baseline fails, and a file below it fails until you run
`node scripts/check-panel-architecture.mjs --update-css-baseline` (it refuses to raise anything;
`--css-report` prints current counts). Commit the updated baseline with your change.

## Guards that end the page-local look (ADR-169)

The look of the Panel lives only in the Design System; page code lays things out. The target is a
baseline of 0 in every file below, no `.tk-v1-*` selector outside `components/design-system/`, and
no `styles/legacy-*.css`. Four more rules in `scripts/check-panel-architecture.mjs` hold the line
while the migration runs:

- `feature-css-ds-selector`: a stylesheet outside the design system may not name a Design System
  class (`.tk-v1-*`). Counted in selector lines per file, ratcheted.
- `legacy-bridge-css`: every declaration left in a compatibility bridge (`styles/legacy-*.css`, any
  `*Legacy*.css`) counts, ratcheted. A bridge only shrinks and is deleted at zero. Rule
  `feature-css-layout-only` does not cover bridges; this one does.
- `literal-colour`: a hex, `rgb()` or `hsl()` colour in any stylesheet or TS/TSX file fails outright
  (no baseline). Allowed only in `components/design-system/` and `theme-*.css`. A colour is a
  `var(--tk-v1-*)` token; a third-party brand colour is a `--tk-v1-brand-*` token owned by a
  design-system part.
- `css-phase-map`: every file a ratchet tracks is listed in `scripts/panel-css-phases.json` under
  one ADR-169 phase, or under `frozen` (Desktop-only, never migrated; `components/modals/AuthModal.css`
  and `ModalLegacy.css` are the only entries left).

The ratchet baselines are `scripts/panel-feature-css-baseline.json`,
`scripts/panel-css-ratchet-baseline.json` and `scripts/panel-legacy-controls-baseline.json`.
`node scripts/check-panel-architecture.mjs --update-css-baseline` lowers the first two (it refuses to
raise a number or add a file). Raising by hand is also caught on push: the pre-push hook runs
`node scripts/check-panel-css-ratchet.mjs --head <sha> --fetch`, which compares the three
baselines with their merge base on `origin/main` and fails on a larger number, a new file (a git
rename keeps its old number), or a deleted baseline.

`node scripts/check-panel-architecture.mjs --css-report` prints, per phase, the counts at the start
of the migration (the `start` snapshot in `panel-css-phases.json`) against today's counts;
`--css-report --json` prints the same as JSON. Each phase reports its before / after from this.
