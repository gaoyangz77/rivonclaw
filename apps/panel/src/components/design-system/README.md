# TK Copilot Design System v1

**Status:** Adopted — structural rollout complete (canonical cross-surface Design System)
**Version:** 1.2.0
**Last updated:** 2026-12-06
**Product surfaces:** Desktop Panel and desktop-class web Panel (canonical tokens also shared with `easyclaw-server/web`, browser extension, and Partner/CRM)

This document supersedes the previous "Calm Tech Command Center" specification. The previous
specification made gradient buttons, lifted cards, glass, and glow default treatments. That
created visual richness, but it also made hierarchy depend on decoration. The first flat-style
experiment removed much of that decoration without replacing its hierarchy, producing a weak,
unfinished result.

V1 keeps dimensionality. It makes depth intentional.

**1.1 — Quiet surfaces (2026-12).** Customers read the 1.0 product as rough and dated: every block
was a card with a gradient, an inset highlight and a three-layer shadow, page titles sat inside
cards, and labels, headers and dates were set in uppercase monospace. 1.1 keeps the layer model and
removes the decoration that flattened it: surfaces are solid with one hairline border and at most a
faint shadow, page titles sit on the canvas, one sans family covers Latin and CJK, and monospace is
reserved for code-like values. Legacy `--color-*` aliases resolve into these tokens once, in
`styles/foundation.css`; accent themes define only accent-derived tokens.

**1.2 — Style 1 (2026-12).** The values below come from the TK匠 UI v2 "Style 1" design
handoff: T Blue `#0754AD` as the default accent with AI Teal `#086B74` for AI
state, a `#F4F6FA` canvas, a denser 18px page title and 14px body, soft semantic tints
(`--tk-v1-*-soft`), a quiet 12px-radius white card for `TkPageHeader` (see 6.0), and Radix
primitives with Lucide icons. The 1.1 structure stays: solid surfaces, one sans family
(`Inter` + system CJK), aliases resolved once in `styles/foundation.css`, accent-only themes.
Cross-surface brand tokens (light/dark palettes, semantic statuses, radii, elevation, and motion)
originate here; marketing surfaces (`easyclaw-server/web/DESIGN.md`) inherit these tokens and
only add an editorial display-serif layer for top-level headlines.

## 1. Product position

### Brand direction: Precision Intelligence

TK Copilot is an operational AI workspace, not a generic SaaS dashboard and not a consumer AI
chat toy. It should feel:

- precise rather than sterile;
- dimensional rather than ornamental;
- calm under high information density;
- alive when agents are working;
- trustworthy when money, customers, campaigns, and inventory are involved.

### Visual grammar: Refined Optical Depth

The memorable signature is a quiet, engineered surface system with a thin signal line. Depth,
light, and motion communicate state. They are not page decoration.

## 2. Design principles

1. **Hierarchy before decoration.** Position, size, contrast, and containment establish priority.
2. **Depth has meaning.** A raised object must be interactive, transient, dragged, or selected.
3. **Content stays calm.** Operational data gets neutral surfaces and dependable geometry.
4. **Signals may be expressive.** Primary actions, live agent activity, and selected states may
   use controlled gradients, highlights, and motion.
5. **Density is a feature.** Desktop users should scan quickly without navigating card mazes.
6. **Consistency is not uniformity.** Shared primitives stay consistent; workflows may compose
   them differently.
7. **Light and Dark are designed independently.** Dark is not an inverted Light palette.
8. **Accessibility is part of the component contract.** It is not a release cleanup step.

### Product shell hierarchy

The desktop composition has four structural levels. They must remain visually and spatially
distinct:

1. **Global shell navigation** owns the full application height and the product's primary
   destinations. A page header must never cover or visually replace it.
2. **Page header** belongs to the main-content column. It provides current-page context, status,
   and page-level actions; it never spans across the global navigation.
3. **In-page navigation** is optional, subordinate to the page header, and usually rendered as a
   horizontal section rail. It must not resemble a second sidebar.
4. **Page content** contains workflow sections and uses the layer model below.

Only an intentional L3 application modal may interrupt both the shell and page. Popovers,
drawers, sticky headers, and signals otherwise stay inside the region that owns them.

The 4px layout grid is a construction rule, not a visible product texture. Visible grid lines are
allowed only inside a bounded measurement, canvas, editor, or Design Lab specimen. They are never
the default background of an operational page.

## 3. Layer model

Every surface belongs to exactly one layer.

| Layer      | Purpose                              | Treatment                                             | Examples                                     |
| ---------- | ------------------------------------ | ----------------------------------------------------- | -------------------------------------------- |
| L0 Canvas  | Stable workspace                     | Opaque, atmospheric light, no cast shadow             | Page background, table body                  |
| L1 Surface | Group related content                | Tonal separation, optical edge, low ambient elevation | Section, interactive tile                    |
| L2 Raised  | Temporary or actively manipulated UI | Clear shadow, raised surface, stronger edge           | Menu, popover, command palette, dragged item |
| L3 Modal   | Interrupting decision layer          | Backdrop plus strongest elevation                     | Dialog, approval, destructive confirmation   |
| Signal     | State overlay; not a physical layer  | Accent line, restrained gradient, pulse               | Live agent, selected nav item, primary CTA   |

Rules:

- L0 never casts a shadow. A low-contrast, accent-aware ambient light field is allowed, but it
  cannot read as a decorative blob or visible grid.
- L1 static sections use a solid surface, a hairline border and `elevation.surface`. They never change elevation
  on hover.
- L1 interactive tiles may use elevation 1 at rest and elevation 2 on hover.
- L2 and L3 are the only general-purpose glass-capable layers.
- Signal effects never cover large reading surfaces.

## 4. Token architecture

The implementation has three token layers:

1. **Primitive:** raw scales such as neutral color, spacing, type size, and duration.
2. **Semantic:** mode-aware roles such as `bg.canvas`, `fg.muted`, and `border.default`.
3. **Component:** private mappings such as `button.primary.bg` and `menu.shadow`.

Raw values are allowed only where primitive tokens are declared. Product code must never consume
primitive color values directly.

```text
primitive.blue.600
        ↓
semantic.accent.default
        ↓
component.button.primary.background
```

### Naming

- CSS primitive: `--tk-v1-neutral-900`
- CSS semantic: `--tk-v1-bg-canvas`
- CSS component-private: `--_tk-button-bg`
- React primitive: `TkButton`, `TkIconButton`, `TkComposer`, `TkField`, `TkSection`
- CSS class: `.tk-v1-button`, `.tk-v1-field`, `.tk-v1-section`

## 5. Foundations

### 5.1 Typography

| Role          | Font           | Size / line height |  Weight |
| ------------- | -------------- | -----------------: | ------: |
| Display       | Inter          |            34 / 40 |     600 |
| Page title    | Inter          |            20 / 28 |     600 |
| Section title | Inter          |            15 / 22 |     600 |
| Body          | Inter          |            14 / 20 |     400 |
| Control       | Inter          |            13 / 18 |     500 |
| Supporting    | Inter          |            13 / 18 |     400 |
| Micro label   | Inter          |            12 / 16 |     500 |
| Data / ID     | JetBrains Mono |            12 / 18 | 400–500 |

Guidance:

- Sentence case is the default.
- Do not set labels, table headers, eyebrows or status in uppercase or monospace. Monospace is
  only for code-like values: IDs, SKUs, order numbers, tokens, code.
- Weights are 400, 500 and 600 only.
- Numeric data uses tabular figures.
- Use weight and space before color to create text hierarchy.
- Inter carries Latin; Chinese falls back to PingFang SC on macOS and Microsoft YaHei on Windows.
  The legacy `--font-sans` alias resolves to the same stack, so the product has one sans family.

### 5.2 Spacing and density

All layout uses a 4px base grid.

| Token | Value | Common use                |
| ----- | ----: | ------------------------- |
| 1     |   4px | Tight icon gap            |
| 2     |   8px | Inline control gap        |
| 3     |  12px | Compact padding           |
| 4     |  16px | Default component padding |
| 5     |  20px | Section rhythm            |
| 6     |  24px | Page rhythm               |
| 8     |  32px | Major separation          |
| 12    |  48px | Editorial separation      |

Control heights are 28px compact, 34px default, and 40px prominent. Table rows are 36px compact
or 44px default. Nothing user-visible is set below 13px except the 12px micro label (eyebrows,
counts, keycaps), which is always weight 500 or more. Touch-first 48px targets are not required for the desktop shell, but all small
icon targets need a minimum 32px hit area.

### 5.3 Shape

| Token    | Value | Use                                 |
| -------- | ----: | ----------------------------------- |
| radius.1 |   2px | Small tags, code                    |
| radius.2 |   4px | Small inline controls               |
| radius.3 |   6px | Badges, tabs, nav items             |
| radius.4 |   8px | Buttons, inputs, menus              |
| radius.5 |  12px | Cards, panels, page header, dialogs |
| round    | 999px | Status badge, avatar, switch only   |

Do not use pills as general buttons or tabs. Nested radii decrease inward: an 8px section owns
4px controls. The reduced scale is part of the product's precise, engineered character; round is
reserved for components whose shape communicates state or identity.

### 5.4 Color

Neutral colors own the interface. Accent is a signal.

| Role           | Light     | Dark                    |
| -------------- | --------- | ----------------------- |
| Canvas         | `#EFF2F7` | `#0F131A`               |
| Surface        | `#FFFFFF` | `#161B24`               |
| Raised         | `#FFFFFF` | `#1E2532`               |
| Sidebar        | `#F7F9FC` | `#12161F`               |
| Text           | `#1F2329` | `#F1F5F9`               |
| Secondary text | `#4E5969` | `#CBD5E1`               |
| Muted text     | `#5C6B7F` | `#94A3B8`               |
| Border         | `rgba(226,232,240,.9)` | `rgba(148,163,184,.2)` |

Default brand signal is T Blue; AI Teal marks AI state and switches. Cyan is a secondary operational signal, not a second general
accent. User accent themes may remap the brand signal, but semantic success, warning, danger, and
information colors never change with theme choice.

Accent coverage should remain below roughly 8% of a typical operational screen.

### 5.5 Gradient and highlight

Gradients are allowed when they communicate energy or optical material:

- primary CTA: subtle same-family gradient;
- active AI state: T Blue-to-cyan signal gradient;
- L0 canvas: a full-page, nonrepeating ambient field with no visible edge or hotspot;
- L1 optical surface: vertical luminance delta no greater than approximately 4% in Light or 8% in
  Dark;
- skeleton or progress motion.

Large decorative gradients are not allowed as default page backgrounds, every-card decoration,
text fill, or semantic status color. Canvas atmosphere stays below content contrast and must never
tile. Large purple blobs and decorative cyan glows are prohibited.

Since 1.1 the optical tokens (`--tk-v1-*-optical`, `--tk-v1-highlight`, `--tk-v1-surface-highlight`)
resolve to solid fills and no highlight; they remain as names so components keep one contract. The
one exception is `--tk-v1-primary-optical`: a same-family sheen (white 10% to 0%, 12% in Dark)
layered over the primary button's accent fill, so hover and press still change only the fill.
Historical note — an optical top highlight could be used on L1–L3 surfaces. It had to be a 1px inset or edge highlight,
not a visible white stripe.

### 5.6 Elevation

| Token             | Light                                   | Dark                                 | Use                    |
| ----------------- | --------------------------------------- | ------------------------------------ | ---------------------- |
| elevation.0       | none                                    | none                                 | Canvas, table body     |
| elevation.1       | `0 1px 2px rgba(15,23,42,.06), 0 2px 8px -2px rgba(15,23,42,.06)` | `inset 0 1px 0 rgba(255,255,255,.04), 0 1px 2px rgba(0,0,0,.32), 0 2px 8px -2px rgba(0,0,0,.36)` | Tactile control |
| elevation.surface | `0 1px 2px rgba(15,23,42,.03)`          | `0 1px 2px rgba(0,0,0,.25)`          | Static L1 section      |
| elevation.2       | `0 10px 28px -6px rgba(15,23,42,.12)`   | `0 12px 28px -6px rgba(0,0,0,.45)`   | Menu, hover card       |
| elevation.3       | `0 24px 56px -12px rgba(15,23,42,.22)`  | `0 24px 56px -12px rgba(0,0,0,.60)`  | Modal, command palette |

No component may choose an arbitrary shadow. Dark surfaces primarily use edge contrast; shadows
alone cannot communicate hierarchy.

### 5.7 Motion

| Token | Duration | Use                     |
| ----- | -------: | ----------------------- |
| fast  |    120ms | Hover, press, toggle    |
| base  |    180ms | Tab and component state |
| slow  |    240ms | Panel, menu, modal      |

Standard easing is `cubic-bezier(.2, 0, 0, 1)`. Emphasized entry uses
`cubic-bezier(.16, 1, .3, 1)`.

- Top-level navigation fades; it does not slide the whole workspace.
- Hover does not translate static cards.
- Agent activity may pulse opacity or move a signal trace.
- `prefers-reduced-motion` removes decorative motion and preserves instantaneous state feedback.

**Tokens.** `--tk-v1-ease-standard` (`cubic-bezier(.2, 0, 0, 1)`), `--tk-v1-ease-emphasized`
(`cubic-bezier(.16, 1, .3, 1)`), `--tk-v1-ease-spring` (`cubic-bezier(.34, 1.45, .64, 1)`, a light
overshoot for a pressed control coming back and a switch thumb landing; never a container),
`--tk-v1-duration-fast` / `-base` / `-slow` (120 / 180 / 240ms). The shorthands `--tk-v1-fast`,
`--tk-v1-base` and `--tk-v1-slow` are a duration plus the standard curve and read those tokens.
Named moments have their own: `--tk-v1-duration-press` (90ms, a control going down),
`--tk-v1-duration-row` (80ms, a table row's hover fill), `--tk-v1-duration-route` (180ms, a
workspace tab coming in from 0.55 opacity and 5px below on the emphasized curve),
`--tk-v1-duration-settle` (900ms, how long "complete" stays green), `--tk-v1-duration-graduate`
(600ms, the one onboarding finish sweep) and `--tk-v1-duration-shimmer` (1.4s, one skeleton sweep).
`--tk-v1-press-scale` (0.97) is how far a pressed control gives.

**Budget.** Nothing a person waits on runs longer than 300ms. Each screen has at most one motion
that keeps running, and it belongs to AI or live state (a `TkSignalTrace`, a live `TkStatus`, a
skeleton while it loads). Only small indicators and toggles may overshoot; containers, cards and
table rows never do.

**Where motion lives.** About four fifths of it is CSS on those tokens: press, the switch, a tab
fading in, `TkCollapsible`, `TkSkeleton`, `TkSignalTrace`. The `motion` package (`m` from
`motion/react-m`, under the shell's `<LazyMotion features={domMax} strict>` and
`<MotionConfig reducedMotion="user">`) is used only where CSS cannot do the job well: a shared
indicator that slides between tabs (`layoutId`), something leaving the screen (`AnimatePresence`),
and a short queue closing a gap (`layout`, at most 30 items: never a table row). Its presets are in
`motion.ts`: `TK_DURATION`, `TK_EASE_STANDARD`, `TK_EASE_EMPHASIZED`, and two springs.
`TK_SPRING_SNAPPY` (`bounce: 0`, `visualDuration: 0.18`) never overshoots and can be interrupted
mid-way; queues, toasts and anything with a surface use it. `TK_SPRING_LIVELY` (`bounce: 0.16`,
`visualDuration: 0.22`) is for small indicators only: the `TkTabs` and `TkSegmented` indicator and
the sidebar's current-page marker. Each workspace tab renders inside its own `LayoutGroup`, and so
does each `TkHierarchicalNav`, so an indicator never measures or flies to its twin elsewhere. Product code never imports `motion`
(architecture rule `motion-boundary`); tests run with `MotionGlobalConfig.skipAnimations`.
A design-system part mounted above the shell (the toast viewport, which `ToastProvider` renders
from `main.tsx`) brings its own `LazyMotion features={domMax} strict`: an `m` element with no
`LazyMotion` above it keeps its `initial` style and never animates. Its tests mount it empty and add
the item afterwards, because `AnimatePresence initial={false}` skips the entry of an item present on
the first render.

**Touch.** `TkButton`, `TkIconButton` and `TkChoiceCards` scale to `--tk-v1-press-scale` while
pressed (`TkButton` goes down in 90ms and comes back over 180ms on `--tk-v1-ease-spring`); a scale
moves nothing around them. A hovered `TkButton` tints its edge and fill with a trace of the accent.
A table row's hover fill fades in over `--tk-v1-duration-row`. Static cards never
move. A loading `TkButton` keeps its width and its colour: the label fades out and a centred
spinner fades in over it. A `TkSwitch` thumb stretches 2px while pressed, and a switch the person
turns on (not one that renders on) closes one ring of `--tk-v1-signal` at 14% around its track, once,
over 240ms; its thumb lands on the spring curve. An active workspace tab fades in from 0.55 opacity
and 5px below over 180ms, and keeps its scroll position.

## 6. Component contracts

### 6.0 Page composition

Every standard product page is composed from shared layout primitives. Pages provide content;
they do not own shell or header geometry.

| Owner          | Component                     | Geometry contract                                  | Token                                                |
| -------------- | ----------------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| Application    | App Shell                     | 16px top, 20px inline, 20px bottom desktop inset   | `--tk-v1-shell-content-*`                            |
| Page           | `TkPageFrame`                 | 16px vertical rhythm; no page-local outer padding  | `--tk-v1-page-gap`                                   |
| Page context   | `TkPageHeader`                | white card, 12px radius; 12px block, 16px inline   | `--tk-v1-page-header-block` / `-inline`              |
| Content group  | `TkPanel`                     | 12px radius and semantic L1/L2 surface variants    | `--tk-v1-panel-padding-*` classes on the space scale |
| Group heading  | `TkPanelHeader` / `TkSection` | 12px block, 16px inline padding                    | `--tk-v1-panel-header-block` / `-inline`             |
| Group content  | `TkPanelBody` / `TkSection`   | 16px block, 16px inline padding                    | `--tk-v1-panel-body-block` / `-inline`               |
| Modal heading  | `TkModalHeader`               | 20px block, 24px inline padding                    | `--tk-v1-modal-header-block` / `-inline`             |
| Local controls | `TkToolbar`                   | 8px control gap; open or framed composition        | `--tk-v1-space-2`                                    |
| Record set     | `TkTableFrame`                | shared overflow, header, row density, and boundary | `--tk-v1-row-*`                                      |

The App Shell is the only owner of distance from the sidebar and viewport. It applies that inset once,
on each workspace tab's scroll container (`.workspace-page`), not on `<main>` — padding the scroller keeps
the scrollbar on the window edge and lets the responsive values reach every tab. A full-bleed tab (chat,
the design lab) zeroes `--tk-v1-shell-content-*` on its own `.workspace-page`; it never cancels the inset
with negative margins, which silently break whenever the inset changes. `TkPageHeader` is the
only owner of title, description, and page-action alignment. A workflow may choose which sections
appear and in what order, but it may not redefine these measurements. Responsive shell insets are
24px at medium widths and 16px at compact widths.

`TkPageFrame` fills the scroll viewport when content is short and grows to its intrinsic content height
without shrinking when content is long. This keeps the App Shell's bottom inset after the final section;
pages must not add their own bottom padding to compensate for overflow. A bounded workbench that owns
internal scrolling declares `layout="workspace"`; the shared modifier then constrains the frame to the
available viewport with `flex: 1` and `min-height: 0`.

Composite panels use `TkPanelHeader`, `TkPanelBody`, and `TkPanelFooter` for internal geometry.
When an embedded table or media surface reaches a panel edge, `TkPanel` uses `clip` and remains the
only owner of the outer radius.

**The inset lives on the element that scrolls — at every level.** The App Shell pads each
`.workspace-page`, the modal pads its one body region, and a panel that needs to scroll does it
through exactly one `TkPanelBody scroll` inside `TkPanel padding="none"`, with any header or footer
as its own primitive. The scroll box then carries the inset, so the scrollbar meets the surface edge.
Never put a scrolling element inside a padded panel or card: the padding sits outside the scroll box
and the scrollbar ends up floating in the gutter, pressed against the content.

Inside a padded content panel, siblings stack on a 16px rhythm. The panel's structure pieces —
header, body, table frame, footer — abut instead, and that exception applies only when both
neighbours are structure pieces, never merely because one of them is a design-system component.

**`padding="none"` transfers the inset, it does not remove it.** A `TkPanel` with `padding="none"`
has delegated its inset to its children, so every child must be a primitive that owns one:
`TkPanelHeader`, `TkPanelBody`, `TkPanelFooter`, or `TkTableFrame variant="embedded"`. A raw `div`
placed directly inside such a panel renders flush against the card edge. Product code must not
supply that inset from a feature stylesheet, and must not rely on the panel's default `padding="md"`
to space a hand-rolled header — that coupling breaks silently the moment the panel's padding changes.

The tokens in the table above are the single source for these insets. `.tk-v1-panel-header` and
`.tk-v1-section-header` read the same `--tk-v1-panel-header-*` pair, and `.tk-v1-panel-body` and
`.tk-v1-section-body` the same `--tk-v1-panel-body-*` pair, so a section and a panel can never
disagree about their geometry. Retune the token, never the call site.

### 6.1 Button

Variants are Primary, Secondary, Ghost, and Danger.

- Primary is solid or a restrained same-family gradient and appears once per decision region.
- Secondary uses a dimensional neutral surface with a border and optical highlight.
- Ghost is for low-priority toolbar actions.
- Danger never becomes the default action through position alone.
- Loading preserves button width, sets `aria-busy`, and prevents duplicate submission.
- Icon-only actions use `TkIconButton`; the accessible label and square control geometry are part of
  the component contract, never reconstructed with an unstyled page button.
- Link (`variant="link"`) is a text button for a low-key action inside a sentence, a header or a
  row: "skip for now", "refresh", "use the default name", "edit". It has no border, fill or fixed
  height; the label is underlined in the accent text colour and the hover takes the accent hover
  colour. `size="md"` (default) reads at the surrounding text size; `sm` is the supporting size and
  `lg` the body size. A link is never the primary way to finish a decision: that is a button. Do not
  restyle a native `<button>` into a link in a page stylesheet.
- With `href` the same part renders an anchor with the button look (any variant, including `link`),
  for going to another address. `target="_blank"` always gets `rel="noopener noreferrer"` (your own
  `rel` tokens are kept). A disabled link drops its `href`. An anchor has no `loading` state.
- `badges` puts small `TkBadge` counts after the label, inside the one button ("View the list
  ✓12 ✕2"): a single click target and a single `aria-expanded`, never a button with a row of badges
  beside it. The counts are decoration (`aria-hidden`), so the label or the button's `title` must say
  what they count. Use it for a toggle that shows a summary; a count beside a nav item is
  `TkCountPill`.

### 6.2 Field

Every field has a programmatic label. Hint, error, and unit occupy a stable support row. Focus uses
both border and focus ring. Error uses icon or text in addition to color.

**Hint and error show together.** `TkField`, `TkChoiceSelect` and `TkTextArea` print the error first, in the danger tone, and the hint under it in its usual tone, so
the seller keeps the format or the limit at the moment they got it wrong. `aria-describedby` names
both (and the counter of a text area). A read-only `TkField` or `TkTextArea` (`readOnly`) reads as
one: the subtle fill and no hover cue; its text stays selectable. `TkChoiceSelect` shows the error
and names it in its description, but the custom trigger has no `aria-invalid`.

A required field shows a mark after its label. The mark comes from the control itself (`required`
on `TkField` and `TkTextArea`; the `required` prop of `TkChoiceSelect`), so it can never
disagree with what the form enforces. Product code never types an asterisk into a label.

**A control is as wide as what it holds, never as wide as its card.** A form stack is a grid, so a
control without a width fills the row, and on a wide screen a two-digit number sits in a box a
metre long. `TkField` takes `width`: `xs` (96px) for a count of a few digits, `sm`
(160px) for a number with a unit or a date, `md` (280px) for a name or a choice, `lg` (440px) for
one line of text such as a title or an address, and `xl` (560px) for a long single line such as a name
template, and `full` (the default) for a search bar or a control whose width a surrounding grid
decides. `TkChoiceSelect` takes the same `width`. A number field (`TkField type="number"`) has no
browser spin arrows: they are drawn by the operating system, and a seller types the number. The width narrows the control only; the label and
the support text keep the row. A button placed straight into `TkFormStack` or `TkFormGroup` keeps
its own width. In `.tk-v1-form-action-row` a field with a width keeps it and the action sits beside
it; a field without one takes the row; the same holds in `TkToolbar`. An action beside a field sits on
the line of the field's control, never at the row's end: the row aligns to the start, and when the
field shows its label the action drops by `--tk-v1-field-label-offset` (the label's line plus the
label gap), so a hint or an error under the control never pushes the action down. `TkFilterBar`
places its buttons the same way. Support text keeps a reading
measure of 76ch however wide the card is. Multi-line text (`TkTextArea`) stays full width. Product code
never sets a control's width from a feature stylesheet.

`TkField` takes `prefix` and `suffix`, content inside the control's border at its leading and
trailing edge: an icon, a unit ("days"), or a clear button (`TkIconButton size="sm"
variant="ghost"`). `TkChoiceSelect` takes `hideLabel` like `TkField`: the label stays the control's
accessible name, for a filter row whose controls explain themselves. It also takes `labelInfo`: a
`TkInfoTip` right after the label, for a filter whose options need explaining (one line per option;
the tooltip keeps line breaks). The tip sits in a row one label line tall, so the control stays level
with its neighbours. `TkField` does not take it yet.

**Every choice from a list is `TkChoiceSelect` (or `Select`), never a `<select>`.** A native select
opens a list the operating system draws (grey on macOS, a system sheet on a phone) that no style
reaches, so the Design System has no native-select part and `native-control` in
`scripts/check-panel-architecture.mjs` rejects `<select>` everywhere, the Design System included.
A list longer than about ten choices (people, time zones, customers) is `searchable`.

`Select` owns `default` / `ghost` appearance and `default` / `compact` density. A page chooses a
variant through props; it never restyles `.custom-select-trigger`. The `custom-select*` class names are its structure hooks and `styles/controls.css` owns all of their rules (geometry, look, states); there is no legacy bridge for them. `TkComposer` owns the combined
textarea, focus boundary, keyboard submit, disabled state, and send action. Mixed field/action rows
use `.tk-v1-form-action-row` so every action shares the default control baseline.

`TkComposer` gives the draft the full row and places a compact, wrapping toolbar below it.
`TkComposer.tools` contains leading attachment/emoji tools; `secondaryActions` groups secondary
send actions with the primary Send at the trailing edge. The textarea grows with its content up
to its height cap, then scrolls; `textareaRef` lets input tools preserve
the selection. Customer-service and Affiliate replies share `MessageEmojiButton`, which lazily
opens a localized native emoji picker in `TkPopover` and edits the existing text draft.

Customer-service and Affiliate composers use `useMessageAttachmentDrafts` and
`MessageAttachmentPreviews` for clipboard images. Paste only stages an unsent draft;
removal, conversation changes and unmount revoke local preview URLs. Affiliate
staging reuses draft-asset upload; CS uploads and sends only when the operator clicks Send.

Sections of a page that share one wrapper (the content of a tab panel) go in `TkStack`: it keeps
the page's own gap (`--tk-v1-page-gap`) between them, so a wrapper never changes the rhythm. A page
does not set its own gap between sections, and a feature stylesheet never declares one.

Vertical settings and edit forms use `TkFormStack`; a titled subset of related fields uses
`TkFormGroup`. Framed composites use `TkPanelBody` for content padding and `TkPanelFooter` for
actions. Product code must not rely on an unrelated feature stylesheet to provide these spaces.

`TkFormGroup` is also the titled section of a wizard step. `description` is one short line under the
title. `actions` puts the group's own action (one or two `TkButton size="sm"`: "Refresh", "Open the
knowledge base") at the trailing end of the title row, on the title's line; it is not for the form's
save button. A group sets itself off from what is above it with a line; `divider={false}` drops it
for the first group of a column, and a group right after a `TkStepIntro` drops it by itself. In a
`TkFormStack` of the default gap the space is the stack gap on both sides of the line, so a page
never adds a margin between groups.

`TkSegmentedField` is a `TkSegmented` with the field contract: `label` (shown above, and the radio
group's accessible name), optional `labelInfo` (a `TkInfoTip` beside the label, one line per
option), `hint` under the control, `hideLabel` when a section title already names it. The control
keeps its own width. Use it for every mode choice in a form (a scope, a category, a limit, a
translation mode); never a hand-written label row in front of a bare `TkSegmented`. The `size`,
`items`, `value` and `onChange` are those of `TkSegmented`.

An editable value inside a table cell uses `.tk-v1-inline-input`: it reads as the cell's text until
hovered and becomes a field only while focused, so a column of editable values never turns the table
into a form. Its text sits on the column's content edge and its frame reaches into the cell padding.

Legacy page-level control bridges must exclude elements whose class contains `tk-v1-`. Once a
shared primitive is present, that primitive alone owns hover, focus, disabled, and loading states.

### 6.3 Hierarchical navigation

`TkHierarchicalNav` owns the product's two-level destination model. The first level is a stable
orientation rail; a parent discloses its second-level destinations in a portal flyout. A parent
never both navigates and discloses. Direct first-level destinations remain ordinary navigation
actions.

- Hover intent and focus open a temporary flyout; clicking a parent pins or unpins it.
- Arrow Right, Arrow Down, Enter, and Space open a parent and move focus into its first child.
  Arrow keys, Home, and End traverse children; Arrow Left and Escape close and restore focus.
- `aria-current="page"` belongs to the selected destination. A parent receives only a visual
  active-path signal when one of its children is current.
- One current-page marker (a 3px accent bar at the row's leading edge) sits on the current row, or
  on its parent while the destination is hidden in a flyout or a closed group. It slides between
  rows on `TK_SPRING_LIVELY` inside the nav's own `LayoutGroup`.
- A count pill's tone says how urgent the wait is: `attention` (red) only for urgent work such as an
  escalation, a bad review or an after-sale dispute; `warning` (amber) for something to check;
  `accent` (soft tint) for a routine queue or unread count. A group's sum takes its most urgent
  part's tone.
- Section labels inside a flyout are noninteractive scan aids. They never create a third
  interactive navigation level.
- A flyout holds four kinds of entry, told apart by `type`: a destination (the default, with an
  `href` it is a real link), a `separator`, an `action` and a `choice`. Actions and choices are
  for what is not a page (help, a guide, language, theme). They are never current and carry no
  `aria-current`; a choice shows its current `value` beside its label, discloses its options in
  place (`aria-expanded`, options as buttons with `aria-pressed`) and closes the flyout when one
  is picked. An action with an `href` stays a link: a plain click runs `onSelect`, a modified click
  is the browser's, and without `onSelect` it opens `href` itself (in a new tab if `external`).
  All focusable entries, options included, take part in the arrow-key traversal; the separator
  does not. After an action or choice finishes from the keyboard, focus returns to the parent row.
  An `action` may carry a `badge` too (unread updates): its pill sits at the row's trailing edge and
  its `label` joins the action's accessible name; the caller adds it to the group's count, since the
  component never sums (the sidebar builder does it for the account group's footer).
- An entry, a destination or a group, may carry a `badge` (`TkCountPill`): how many things wait
  behind it, red (`attention`) for work waiting for a person and amber (`warning`) for something
  that needs a look. Zero shows nothing and more than 99 reads "99+". The pill is `aria-hidden`; the
  badge's `label` ("To handle: 3", translated by the caller) joins the entry's accessible name and,
  on the collapsed rail, its `title`. A group's count is the caller's sum of its destinations (the
  component never adds them), shown on the group row and again on each destination in the flyout.
  In the collapsed icon rail the pill sits on the icon's corner.
- A group's row reads "Group · Page" while one of its destinations is open, in its visible text
  and in its accessible name and `title`, so the collapsed icon rail names the location as well.
  The parent still receives only the visual active-path signal, never `aria-current`.
- A flyout that holds anything besides destinations is one column; the two-column grid is only for
  six or more destinations and nothing else.
- A flyout never leaves the viewport: the popover clamps it, caps its height at the window (it
  scrolls inside itself, and a focused entry scrolls into view), and re-places it when its content
  grows. `flyoutAlign="end"` lines it up with its row's bottom edge so it grows upward; a list
  pinned to the bottom of the sidebar sets it.
- `disclosure` chooses how a parent shows its destinations: `"flyout"` (default) is everything
  above; `"inline"` expands them under the row instead, for the shell's main list. A parent
  expands inline only when the nav is not collapsed and every one of its entries is a destination;
  any parent that holds an action, a choice or a separator, and every parent on the icon rail,
  keeps its flyout, so one nav can mix both. Inline rules: each group expands on its own, and
  opening one never closes another; the group holding the current page is expanded at first, and
  again whenever the page moves into another group; clicking a row toggles it (no hover or focus opening); picking a destination
  navigates and leaves the group open. The row is a button with `aria-expanded` and `aria-controls`
  (the nested list, hidden while collapsed) and a chevron that points down while expanded. An
  expanded row is a heading: no "· Page" suffix, no count (each destination shows its own) and no
  current fill; if it holds the current page only its text turns to the active colour. A collapsed
  row looks as it does with a flyout. Destinations are 32px rows without icons whose text lines up
  with the group's label. Arrow Right expands a collapsed row, Arrow Left collapses an expanded
  one, and Arrow Left or Escape on a destination collapses its group and returns focus to the row;
  destinations stay in the normal Tab order.
  `defaultExpandedItemIds` lists the groups expanded at first (a group that joins the list later
  is expanded then, once; the group holding the current page is always expanded) and
  `onExpandedItemIdsChange` reports the expanded groups whenever they change. The component keeps
  nothing between visits: a shell that wants a choice remembered stores what it is told.
- In the "Group · Page" row the group name stays whole and the page part truncates first.
- Placement (which entries sit in the scrolling list and which are pinned to the bottom) is not
  the component's concern: the shell renders one `TkHierarchicalNav` per list, each its own
  `navigation` landmark with its own `label`.
- The collapsed icon rail preserves accessible names and the same flyout behavior. Hover is never
  the only path to a destination.
- Route metadata is the information-architecture source of truth. Pages may not insert their own
  shell navigation markup or override flyout geometry.

### 6.4 Tabs

`TkTabs` has two intentional variants: `line` for compact content switching and `rail` for richer
in-page navigation with optional icon, description, count, and semantic tone. Both are navigation
or content-section controls, use `tablist` semantics, and implement roving arrow-key focus. Use the
`scrollable` contract for constrained headers: it scrolls only on the inline axis, never creates a
vertical scrollbar, and keeps its scrollbar visually hidden while keyboard focus remains usable.

`TkSegmented` is reserved for mutually exclusive view, metric, time-window, and filter modes. It
uses radio semantics. Neither tabs nor segmented controls may be recreated as pill-button rows in
page code. A `TkSegmented` placed in a field (`.tk-v1-field`) keeps its own width; it never stretches
across the row.

### 6.5 Section and Card

`TkSection` is the default titled grouping primitive. `TkPanel` is the unopinionated content
surface for existing headings or custom composition. `TkCard` is reserved for independently
actionable, selectable, draggable, or summarized content.

Section and panel are one geometry contract, not two. `.tk-v1-section-header` and
`.tk-v1-panel-header` share the `--tk-v1-panel-header-*` inset and the section-title type ramp;
`.tk-v1-section-body` and `.tk-v1-panel-body` share `--tk-v1-panel-body-*`. The `open` section
variant spends that inset on the rule between header and body only; `framed` and `raised` spend it
on all four edges. Choosing between `TkSection` and `TkPanel` is therefore a composition decision,
never a spacing one.

Static cards do not react on hover. Interactive cards must expose the same selected and focus state
to keyboard users.

### 6.6 Table

Tables are the default for comparable operational records. `TkTableFrame` owns the boundary,
overflow, header density, and row rhythm. It is the containing block of anything absolutely positioned inside
the table (a visually hidden header label), so such content scrolls with the frame and never widens
the page. The `standalone` variant has a 6px frame. The `embedded`
variant is square and flush with its parent `TkPanel`; the parent alone owns outer clipping and its
8px radius. Never put a rounded table frame inside another rounded surface. Headers remain quiet,
numbers align on the decimal or right edge, IDs and metrics use mono type, row actions appear
consistently, and status never relies on color alone.

Column widths follow content. A column that holds one checkbox, an icon or a short status takes
`.tk-v1-table-cell-shrink` on its header and cells, so it is only as wide as it needs; a trailing
actions column takes `.tk-v1-table-cell-end`; a column of numbers that are compared takes
`.tk-v1-table-cell-numeric` (end-aligned, tabular figures). The header cell carries the same class
as its column. Feature stylesheets never align or size a column themselves.

`TkTableFrame busy` marks a table that is refreshing and whose rows are about to change (a filter
just applied, a page just turned): `aria-busy`, the body rows dim, and a thin bar moves along the
frame's top edge (static under `prefers-reduced-motion`). The rows stay in place, readable and
clickable. The first load is `TkLoadingState`, not this.

`TkTableFrame stickyEnd` pins the table's last column to the frame's right edge while the other
columns scroll sideways: the header cell and every body cell of that column, with an opaque ground
that matches the row (rest, hover, highlighted, pressed, keyboard-focused) and a hairline on the left
edge. Use it on a wide table, such as the workbench's sample queue, whose one trailing column — a
deadline, a status, the row actions — must stay in view without scrolling; put that column last and
let it hold everything that belongs at the edge (the deadline and the row's actions share one cell).
It combines with `stickyHeader`. The hairline is always drawn, not only while content scrolls under
the column. Do not use it on a table that fits its frame, to pin more than one column (only the last
column is pinned), or on a table with spanning rows: a cell with `colSpan` is left unpinned. The
table switches to separated borders so the row dividers move with the pinned cell. Design Lab
section 30.

Long secondary cell text — a list of regions, a path — stays on one line with `.tk-v1-table-truncate`
and carries the full value in `title`; it never wraps a row taller than its neighbours. Status cells
use `TkBadge`, whose label never wraps.

When opening a record is the row's primary action, use `TkInteractiveTableRow` instead of adding a
redundant View button. Click, Enter, and Space activate the row; hover and focus share the standard
table signal. Inputs, links, buttons, selects, and other nested controls remain independent and do
not trigger the row. Destructive or state-changing actions stay explicit in the actions column.

### 6.7 Badge and status

Badges communicate categorical state. A live status may add a dot or pulse. Pills are not used as
general decoration. Labels use explicit language such as `Running`, `Needs review`, and `Failed`.

Use `TkBadge` (tones `neutral`, `accent`, `info`, `success`, `warning`, `danger`). The legacy
`.badge` / `.badge-*` classes no longer map onto the contract: only Desktop-only code (the skills
card, the QR login and Feishu setup dialogs) still renders them, with the look of
`styles/legacy-shared.css`. Do not restyle a badge per feature, and do not add a `.badge` call site;
use `TkBadge`.

### 6.8 Overlay

Popovers and menus use elevation 2. Modals use elevation 3 and an opaque-enough backdrop. Frosted
material is allowed only when underlying content remains legible and does not become visual noise.

Overlays enter on the emphasized curve and leave faster than they came: a dialog comes in over 200ms
and leaves in 140ms (opacity, 0.98 scale and 4px down; its backdrop fades in 120ms); `TkPopover`,
`TkMenu` and `TkTooltip` come in over 180ms and leave in 100ms. A corner drawer
(`TkCornerDrawer`, README 6.45; the onboarding assistant) grows out of the bottom-right corner over 220ms
(14px, 0.98 scale) and tucks back in 150ms. `useTkExitPresence` (in
`MotionPrimitives.tsx`) keeps a closing overlay mounted with `data-state="closed"`, inert and hidden
from assistive technology, then unmounts it. A closing `Modal` replays its last open content, so a
caller that clears its record as it closes never shows an empty dialog. Under
`prefers-reduced-motion` or skipped animations (tests) the overlay unmounts in the same render.

- The dialog shell's markup keeps the hook classes `modal-backdrop`, `modal-content`, `modal-header`, `modal-header-main`, `modal-title`, `modal-close-btn` and `modal-scroll-region` (tests, `backdropClassName` and a few feature selectors address them); their geometry and look are in `styles/overlays.css`, with the zero-specificity `:where(.modal-backdrop)` / `:where(.modal-content)` base so a dialog's own `className` still sets its width or height.
- All overlays render through a document-level portal and reposition on resize, nested scroll, and
  viewport collision.
- The layer scale is semantic: shell, sticky content, ordinary popover, modal, modal-child popover,
  and toast. A portal opened from inside a modal is promoted automatically; an ordinary shell menu
  can never paint above a modal.
- Escape closes the top overlay and returns focus to its trigger. Pointer-down outside closes a
  nonmodal overlay without changing the active workflow.
- Menus use `menu` / `menuitem` semantics. Arrow keys, Home, and End move focus; Tab exits.
- Popovers add local information or controls. They never replace a modal decision or hide a major
  workflow.
- Modals trap focus, lock background scroll, and interrupt both shell and content only for a
  genuine decision or bounded task.
- Modal headers and navigation rails never own vertical scrolling. One explicit modal body region
  owns the workflow's vertical scroll.
- `TkModalHeader` is the only owner of modal header padding, at
  `--tk-v1-modal-header-block` / `--tk-v1-modal-header-inline`. Feature stylesheets must not
  declare padding or margin on a modal header. It mirrors `TkPanelHeader`'s API
  (`title`, `description`, `eyebrow`, `actions`, `headingLevel`) so the two read as one contract,
  and defaults to `headingLevel={2}` because a modal title is its dialog's top heading.
- `TkModalHeader` carries its own inset rather than bleeding through the modal's, so pair it with
  `TkModal padding="none"`; inside a padded modal the header would be inset twice. A modal that
  passes `title` to `TkModal` already has a header and does not need this primitive.

**Tooltips: never the browser's `title` bubble.** Every hover tip in the Panel is the shared portal
tooltip (`HoverTip.tsx`): it has the product's look, waits 450ms on hover, opens at once on keyboard
focus, closes on Escape, and is tied to its anchor with `aria-describedby`. The native `title`
attribute is not used on any element (the `native-title` check in
`scripts/check-panel-architecture.mjs` rejects a literal one; `test/setup-dom.ts` fails a test that
renders one). An `iframe`'s `title` is its accessible name, not a tip, and stays.

- `TkTooltip` gives a button a tip (`trigger` receives the anchor props).
- `TkHoverTip` is text with a tip (`as` picks the element; `onlyWhenClipped` opens it only when the
  text is cut off, for a tip that repeats the visible text).
- `useTkTooltip` returns `{ anchorProps, tooltip }` for a component that builds its own anchor;
  `mergeTooltipAnchor` combines those props with the component's own handlers and forwarded ref.
- `useTitleAsTooltip` is for a component that spreads HTML attributes onto one element: it takes the
  caller's `title` out of them and shows it in the tooltip. `TkButton`, `TkIconButton`, `TkText`,
  `TkBadge`, `TkTag`, `TkCopyChip`, `TkFactRow`, `TkRecordName`, `TkTableToggle`, `TkTimelineGap`,
  `TkImageSlot`, `TkCheckbox` and `TkPrivate` all accept `title` this way, so a page keeps writing
  `title=` on them. An icon-only button shows its `label` when it has no `title`.
- A tip that only repeats a name the screen already shows is dropped, not moved: an expanded
  navigation group, a thumbnail whose zoom badge says what a click does.

### 6.9 Feedback state

`TkAlert`, `TkLoadingState`, and `TkEmptyState` own generic feedback geometry and semantics.
Feature-specific states may add domain content, but pages must not recreate the generic
`error-alert`, `loading-state`, or `empty-state` wrappers. Danger alerts announce immediately;
loading states expose polite status; empty states use copy and a restrained signal mark rather
than decorative illustration.

- `TkAlert` takes a `badge` (a `TkBadge`: "Step 2 of 4", "Important") that sits before the title on
  one line, and `onDismiss` with `dismissLabel` (the name a screen reader says) for a close button
  that sits after `actions` (a ghost, small icon button). Use them for a guide or notice the seller
  can put away. The caller keeps whether it is shown (and any exit animation, for example
  `tk-v1-reveal` with `useTkExitPresence`); the alert only reports the click. A guide banner is one
  `TkAlert`, never a `TkPanel` around a borderless alert with its own row styles.
- `TkEmptyState` takes `busy` for a wait screen (waiting for the browser to finish authorising,
  for a link to be made): the state is centred, a ring turns around the mark, and it is announced as
  a polite status. `title` says what is being waited for, `description` what the seller does
  meanwhile, and `action` holds the way out ("Cancel", "Try again"). For the default size only. A
  wait inside a button is the button's own `loading`; a one-line wait in a list is `TkLoadingState`.

### 6.10 Choice cards

`TkChoiceCards` is a mutually exclusive choice whose options need a sentence of explanation: a
title and one line of description per card. It is a `radiogroup` named by `label`; the selected
card (or the first enabled one when nothing is selected) is the single tab stop, and arrow keys,
Home and End move and select, as in `TkSegmented`. Columns follow the available width
(`auto-fit`, 160px minimum), so three options stack on a narrow dialog without a media query.
Use `TkSegmented` for short mode labels and `TkChoiceSelect` for long option lists; never build
cards from `role="radio"` buttons in a feature.

An option may also carry three optional lines. `note` is a short secondary line at the foot of the
card (what choosing costs, who can use it), in the accent text colour, and is the button's
`aria-describedby`. `tip` is a help affordance, normally a `TkInfoTip`: it is rendered as a sibling
of the button in the card's top-right corner (a button cannot hold another button), so only an
option that has a tip is wrapped in `.tk-v1-choice-card-wrap`; options without one keep the original
markup. `disabled` with `disabledReason` greys the card and shows the reason in the note line instead
of the note; a disabled card that is also the selected one keeps its accent border. Three source
cards with a note each (and no small tags) replace a hand-drawn option list; four or more options or
options without a description are not choice-card material.

### 6.11 Selectable list and master-detail

`TkMasterDetail` owns the geometry of a narrow master column beside a wide detail column; they
stack (master first) at 900px. The master slot brings its own surface and landmark: a
`TkPanel role="navigation" aria-label` holding a `TkSelectableList`. A `TkSelectableListItem`
(title, status line, `selected`, `onSelect`) is a real button inside an `li`; the current row
carries `aria-current="true"`. This is the navigation-list pattern, not a listbox: the rows swap a
detail region instead of setting a form value, and each row stays a normal tab stop. A list
whose rows each carry their own action (pick, open) is `TkItemList` / `TkItemListRow` (title,
`badges` on the title's line, secondary line, a `footer` chip line, trailing `action`), not a
selectable list. Records of several lines (a member, a role, a contact) use `TkItemList divided`:
a line between rows, never a card per row and never rows that run together. When one master list holds two kinds
of entry, a `TkSelectableListLabel` names the second kind and a second `TkSelectableList` follows
it.

### 6.12 Multi-line field

`TkTextArea` follows the `TkField` contract: programmatic label (`hideLabel` keeps the name
without the row), error and hint in the support rows (both show, error first), `aria-invalid`.
`ref` reaches the `<textarea>` (to read the caret). `labelAction` puts one small control at the
trailing end of the label row (an "insert variable" menu, a "reset to default" link); it is not
drawn when the label is hidden. `readOnly` shows the subtle fill. The text is controlled so the
optional counter (`showCount` with `maxLength`, rendered as `length / max` in the corner) cannot
disagree with the field; the counter is part of the field's `aria-describedby`, not a live region.
The field owns its border, focus ring and minimum height: 160px by default, three lines with
`size="sm"` for a short message (a reminder, a reply template in a repeated row). Never set a
height from a feature stylesheet. The legacy field bridge excludes `.tk-v1-textarea`.

### 6.13 Text preview

`TkTextPreview` shows read-only text in labelled blocks inside one bounded, scrolling subtle
panel (for example, what an AI will receive). It is a `group` named by `label`; each section has a
label, an optional muted hint and its text in a `pre` that keeps line breaks and wraps long words.
An empty section shows `emptyText` (default "—") so a missing part is visible rather than absent.

### 6.14 Text, cluster and the actionable badge

`TkText` gives a run of text a semantic role (`default`, `secondary`, `muted`, optional
`supporting` size) and, as `as="p"`, owns its margin: it never inherits the legacy 16px paragraph
margin. `measure` caps the text at the reading measure (76ch), the same one a field hint and a
form group description keep: use it for a muted note or a paragraph that is read rather than scanned
and is not a field's own hint. Product stylesheets never hard-code `76ch`. `strong` is semibold for a
short title inside a card; `truncate` keeps one line with an ellipsis (a block, put the full text in
`title`). Product stylesheets never set `font-weight` or `text-overflow` themselves.
`TkList` is a short bulleted or numbered list of plain sentences (`ordered` for steps; `tone` default
`secondary`, `size` default `supporting`): it owns the indent and item gap, so a stylesheet never styles
a bare `ul` / `ol`. Children are `li`. For records with an action use `TkItemList`, for results with a
status `TkCheckList`.
`TkCluster` is a wrapping horizontal group (gap `sm`/`md`, `align`, `justify`) for buttons,
badges, or badges followed by a hint; it carries no surface. A status line is therefore
`TkCluster` + `TkBadge` + `TkText tone="muted"`. A plain badge takes `title` on its `span`, so a status can explain itself without a wrapper.
A badge that opens details is `TkBadge onClick`:
the badge itself renders as the button (`tk-v1-badge-action`), one focus target, with
`aria-expanded` / `aria-haspopup` saying what it opens; without `onClick` it is a `span`.
A table's one wide text column adds `.tk-v1-table-truncate-wide` (48ch instead of 32ch) to
`.tk-v1-table-truncate`. Lists inside a `TkAlert` body are indented and sit 8px from what follows.

### 6.15 Page header wrapping

`TkPageHeader` never squeezes its title to make room for actions. The copy keeps at least
`--tk-v1-page-header-copy-min` (320px); when the actions do not fit beside it they wrap below and
stay trailing-aligned, and the actions themselves wrap when they are wider than the header. That
minimum is an inline size (`min-inline-size`), never a flex basis, so a header stacked as a column
does not turn it into a height. The description wraps with `text-wrap: pretty`, so its last line is
never one character. At
compact width the header stacks as before.

### 6.16 Checkbox

`TkCheckbox` marks items for a later action: a row of a table, or "all rows" in its header
(`indeterminate` while only some are marked). A switch (`TkSwitch`, optional `status` badge after its label
when the setting is on but not doing its work, e.g. paused by the plan) applies a setting at once; a
checkbox never does. It is a native checkbox named by `label`; inside a table cell the name stays
with `hideLabel`. Its root carries `data-tk-row-action-exempt`, so a `TkInteractiveTableRow` does
not take its clicks. A header checkbox marks the rows shown; marking rows that are not shown is
the selection bar's job. `labelSensitive` masks the visible label in privacy mode (a shop
or a person's name), as a dialog's `titleSensitive` does. `description` adds a second, muted line under the label (what ticking it
means): the box stays on the label's first line, the checkbox is named by the label alone and
described by the line. It is ignored with `hideLabel`. `nested` marks a sub-option of the checkbox
above it (AI 达人's "send video reminders without review" under 主动跟进): it is indented so its box
lines up under the parent's label, and the caller shows it only while the parent is ticked.

### 6.17 Selection bar

`TkSelectionBar` appears above a table while rows are selected: a `region` named by `label`, a
`status` summary ("3 shops selected") and the actions on the selection, right-aligned in a
`TkCluster`. The actions include a way to select the rest ("Select all 120 shops") and to clear the
selection. The bar reports the page's selection state; it never owns it and never takes focus.

### 6.19 Page patterns

Pages are not laid out one by one. Every page is an instance of one of six patterns, and a
structure that recurs (a filter row, a table with paging, a record's facts, a form in a dialog) is
built from the pattern's part, never arranged again for the page at hand. A page that seems to need
its own layout is a signal to extend a pattern here, for every page, not to add a rule to that
page's stylesheet. (Founder, 2026-12-05: changes must not be case by case; the design is decided
top-down.)

| Pattern | What it is for | Built from, top to bottom |
|---|---|---|
| **List page** | Records to scan, filter and act on (conversations lists, after-sale requests, reviews, creators, workbench tabs, campaigns, shops, inventory, ads accounts, members) | `TkPageHeader` · optional notice · one `TkPanel padding="none"`: `TkPanelHeader` (title, count, the page's primary action) · `TkFilterBar` · `TkTableFrame variant="embedded"` (or `TkItemList`) · `TkPanelFooter` with `TkPagination` |
| **Settings page** | Rules and settings (Customer Service rules, Creator rules, account settings) | `TkPageHeader` · `TkMasterDetail`: the list of entries, and for the selected entry its account card and its exceptions table |
| **Workspace** | One record worked on at a time beside its queue (conversations, a creator's thread) | `TkPageHeader` with the search in its action slot · `TkTabs` for the queues · a split: queue list, the thread with `TkComposer`, facts beside it |
| **Dashboard** | Numbers over time (Customer Service analytics, Creator analytics, shop analytics, ads, experiments) | `TkPageHeader` · `TkFilterBar` · a `TkStatGrid` of `TkMetric` · chart cards (`TkPanel` + `TkPanelHeader` with `TkInfoTip` + `TkPanelBody`) on a grid · tables as in the list page |
| **Record detail** | Everything about one record, in a dialog or drawer (a shop, a BD, a campaign, a creator, a request) | `TkModalHeader` (name, `TkBadge` status, actions) · `TkTabs` when there is more than one subject · sections of `TkKeyValueList`, tables, and timelines |
| **Form dialog** | Creating or editing (new collaboration, add account, edit BD, a shop's own setting) | `TkModalHeader` · `TkFormStack` of fields with widths, grouped by `TkFormGroup` · `TkModalFooter`: cancel, then the one primary action, at the trailing edge |

**Parts every pattern shares.**

- **Filter bar (`TkFilterBar`).** Order: search (`lg`), then at most three filters, each at the
  width of what it holds (a shop picker `md`; a status, a rating or a type `sm`; a date range two
  `sm` fields), then a "more filters" disclosure for the rest; trailing: reset and a
  refresh `TkIconButton`. Filters apply as they change. Only a query that is slow or costly has one
  primary "search" button, at the trailing end. No filter bar is built from raw inputs or a grid of
  its own.
- **Table.** Column order: selection (`shrink`) · the record's name with a secondary line under it
  · attributes · compared numbers (`numeric`) · status (`TkBadge`, `shrink`) · time · actions
  (`end`). A metric's name lives in the column header, never repeated in each cell. At most two row
  actions show as `TkButton size="sm"`; the rest go in a `TkMenu`. A table wider than its frame
  scrolls inside the frame; the page never scrolls sideways.
- **Pagination (`TkPagination`).** One component everywhere, in the panel footer: the range and
  total at the start ("1–20 of 143"), previous and next at the end; page size and jump-to-page only
  where a list can be long.
- **Empty, loading, error.** `TkEmptyState` (icon, title, one sentence, at most one action;
  `size="compact"` is the dashed one-row note for a card section),
  `TkLoadingState`, `TkAlert` with a retry; inside `TkPanelBody`, placed the same on every page.
- **Facts (`TkKeyValueList`).** Label and value side by side with a fixed label column, two
  columns of pairs when the container is at least 960px wide. Never a label at one edge of a wide
  surface and its value at the other.
- **Numbers (`TkStatGrid` + `TkMetric`).** Cards of equal height on an auto-fit grid; the number
  on one baseline across the row; the note under it.
- **Repeated rows.** A list the user grows (stages, checks, proxies): one `.tk-v1-form-action-row`
  per entry with its remove action, and one secondary "add" button under the list.
- **Added parts and where they are used (6.25 to 6.30).** `TkSteps` / `TkModalSteps`: a form
  dialog with several steps. `TkModalPanes`: a record detail with context beside a long thread.
  `TkChipSelect`: a filter bar or a form, for any of a short list. `TkFormRow`: fields that share a
  line in a form. `TkProgress` and `TkMetric progress`: a dashboard tile showing a number against
  its limit. Chart colours: every chart on a dashboard. `TkTableFrame busy`: a list page while a
  filter or a page turn reloads.
- **Buttons.** `TkButton` only; no `btn` class in product code. Default size in headers and dialog
  footers, `sm` in table rows, toolbars and repeated rows. One primary per decision region.

**Which width a control takes** (so it is not chosen page by page):

| Holds | Width |
|---|---|
| A count, days, a percentage, a star rating | `xs` |
| Money, a number with a unit, a date, a time | `sm` |
| A name, a code, a phone number, one choice from a list, a shop picker | `md` |
| A title, an address, a link, an email, a search | `lg` |
| A template or another long single line | `xl` |
| Paragraphs | `TkTextArea`, full width |

**Wizard with a step rail (a form dialog with several steps the seller may revisit).** The dialog is
`TkModal size="2xl" padding="none" hideHeader`: `TkModalHeader` (title, status and shop in `meta`) ·
`TkModalPanes asideWidth="xs" fillHeight` with a `TkStepRail` in `aside` and the step in the work
column · `TkModalFooter`. A step is a `TkFormStack` that begins with a `TkStepIntro` (title and one
sentence), followed by `TkFormGroup`s; the first group of a second column takes `divider={false}`.
The rail shows a summary of what each step holds, so the step body never repeats a progress line or
a "01 / 02" heading. A new record locks the later steps (`state: "locked"`); an existing record
opens all of them and marks the one that blocks saving `attention`. `fillHeight` keeps the dialog
at one height from step to step (the viewport less the backdrop margin, at most 920px) and each
pane scrolls inside it, so the footer never jumps; design a step to fit the visible body at 1600 x
900 where it can, and let a long step scroll. Notices that must stay prominent (an authorisation
statement) are a `TkAlert` in the step body, not a footer sentence. The sizes a column holds: a
field is as wide as its content (README 6.2); two groups side by side use `TkFormRow`-style columns
and keep every control inside its column.

**Which width a dialog takes.** `TkModal size`: `sm` 440 (a confirmation), `md` 560 (a short form),
`lg` 760 (a form with two columns or a preview table), `xl` 960 (an editor), `2xl` 1200 (a record
detail). Product code does not pass a pixel `maxWidth`.

The pieces named here that did not exist before this section (`TkFilterBar`, `TkPagination`,
`TkKeyValueList`, `TkStatGrid`, `TkModalFooter`, `TkModal size`) are part of the contract: a page
that needs one uses it, and until a page has been moved over it is listed in the migration
register, not excused.

**Kept by the architecture check.** `scripts/check-panel-architecture.mjs` counts three leftovers per
file in `scripts/panel-legacy-controls-baseline.json`, and a count may only go down: a `btn` class in
product code (`legacy-btn-class`), a `maxWidth` prop on a dialog (`dialog-pixel-width`), and a
`modal-actions` row (`modal-actions-row`). `--controls-report` prints what is left;
`--update-controls-baseline` records a reduction. A dialog without a `size` is `md`.

### 6.20 Filter bar (`TkFilterBar`)

`TkFilterBar` is the filter row of a list page or a dashboard. It owns the slot order and its own
inset; product code passes controls into slots and never arranges them itself.

- Slots, in order: `search` (a `TkField type="search" width="lg"`), `filters` (at most three, each
  with its `width`; a fourth throws), `moreFilters` (a disclosure with `label`, `content`, an
  `activeCount` shown on the toggle so a set filter is never out of sight, and an optional
  controlled `open`/`onOpenChange`), then the trailing actions `reset`, `refresh` and `submit`,
  each `{ label, onClick, disabled?, loading? }`.
- Filters apply as they change. `submit` is only for a slow or costly query: it adds the one
  primary Search button and turns the bar into a form, so Enter in any field searches.
- Controls keep their width and never grow; the row wraps and the actions stay at the trailing
  edge of whichever line they land on.
- `variant="embedded"` (default) is a structure piece of `TkPanel padding="none"`, between
  `TkPanelHeader` and the table, and abuts both. `variant="standalone"` carries its own surface for
  a dashboard. Inset: `--tk-v1-filter-bar-block` / `-inline`.
- It is a `search` landmark named by `label`. Product code does not build a filter row from
  `TkToolbar`, raw inputs or a grid of its own, and adds no export or bulk action to it (those
  belong to the panel header).

### 6.21 Pagination (`TkPagination`)

`TkPagination` is the one paging control, placed in `TkPanelFooter` (which owns the inset): the
`summary` at the start, previous and next at the end.

- `summary` is formatted by the caller in the product language: "1–20 of 143", or "Showing 25" for
  a cursor list with no total. `paginationSummary` (`lib/pattern-labels.ts`) groups the numbers for
  the current language ("1,221–1,240 of 12,345"; "1.221–1.240 von 12.345").
- `page` counts from 1. Offset paging passes `pageCount`; cursor paging passes `hasNext` instead
  (when both are given `hasNext` wins). Missing both throws.
- `pageSize` (`label`, `value`, `options`, `formatOption`, `onChange`) and `jump` (`label`,
  `submitLabel`; needs `pageCount`) only where a list can be long. A jump past either end goes to
  that end.
- `loading` sets `aria-busy` and holds navigation so requests cannot interleave; `disabled` holds
  it too. Every control is named through props (`label`, `previousLabel`, `nextLabel`).
- An append-style "load more" list is not paging and keeps its own footer until it is moved to
  this component; product code does not build a pager of its own.

### 6.22 Facts (`TkKeyValueList`)

`TkKeyValueList` shows a record's facts as a description list: label beside value, with a fixed
label column (`labelWidth` `sm` 120px, `md` 160px; `--tk-v1-kv-label-*`).

- It measures its own container (a container query), not the window: two columns of pairs from
  960px of container width, one column below, label above value under 360px. `columns="single"`
  keeps one column; an item with `span: "full"` takes both columns (an address, a note).
- Long values wrap (`overflow="wrap"`, default) or stay on one line with the full text in `title`
  (`overflow="truncate"`, per list or per item).
- An item with `sensitive` is marked for privacy mode exactly as `TkPrivate` does, and its tooltip
  is suppressed while masked.
- `density="compact"` tightens the row pitch from 32px to 24px for a summary that sits beside
  others and must fit one screen (the wizard's review groups). `TkPanelHeader density="compact"`
  trims the band's top and bottom inset from 12px to 8px for the same case. Everywhere else keep
  the default.
- Product code never places a label at one edge of a wide surface and its value at the other, and
  never builds its own label/value rows.

### 6.23 Numbers (`TkStatGrid`)

`TkStatGrid` lays `TkMetric` children out as cards of equal height on an auto-fit grid
(`minItemWidth` `2xs` 112px, `xs` 150px, `sm` 180px, `md` 220px; `--tk-v1-stat-min-*`; `2xs` also takes the cards
a 12px inset and is for five short numbers in one row of a `lg` dialog). Each card takes four of the grid's
row tracks as a subgrid (label, number, `delta`, `note`), so a label that wraps lowers every number
in its row together and the numbers stay on one baseline. `TkMetric` gained `note`, a muted line
under the number, and `labelInfo`, a `TkInfoTip` after the label saying in one sentence what is
counted (never a hand-placed tip beside a metric). `delta` is the success-toned change unless `deltaTone` (`warning`, `danger`,
`neutral`) says it is not. `progress` draws a `TkProgress size="sm"` under the number (how far the
number is toward a limit); a grid with any bar gets a fifth row track between the change and the
note, so the bars of a row share one line. Grids without a bar keep four tracks. Product code does not wrap metrics in
cards or grids of its own. `value` is usually text; a number that updates live passes a
`TkNumberTicker`. On first load, `TkSkeleton variant="metric"` takes each card's place.

**Recipe: the shop diagnosis strip.** Five numbers with a heading, a "shop connected" line and a refresh
action are `TkPanel variant="framed" padding="none"` + `TkPanelHeader` (title, description, a ghost
refresh button) + `TkPanelBody` holding a `TkStatGrid minItemWidth="xs"` of `TkMetric` with a `note` each. In a
dialog the strip is the bare `TkStatGrid minItemWidth="2xs"` without notes. Because the strip carries
onboarding wording it is one application component, `components/onboarding/ShopSnapshot.tsx`
(`variant="compact" | "detailed"`), not a Design System part; the Design System part is the grid.

### 6.24 Dialog parts (`TkModal size`, `TkModalBody`, `TkModalFooter`)

- `TkModal size`: `sm` 440, `md` 560, `lg` 760, `xl` 960, `2xl` 1200 (`--tk-v1-modal-width-*`); see
  "Which width a dialog takes" in 6.19. When `size` is given, `maxWidth` is ignored. `maxWidth`
  is deprecated and kept only until every caller has moved.
- A dialog composed from parts uses `TkModal padding="none" hideHeader` with `TkModalHeader`,
  `TkModalBody` and `TkModalFooter`, each owning its inset (`--tk-v1-modal-body-*`,
  `--tk-v1-modal-footer-*`). `TkModalBody scroll` is the dialog's one scroll region: header and
  footer stay in place and the scrollbar meets the dialog's edge.
- `TkModalHeader meta` holds a record's status badges and copyable ids in one wrapping row under
  the title (each child one item; a label and its value in one element). `description` is for a
  sentence only.
- `TkModalHeader` draws the dialog's close button itself, after its `actions`, with the dialog's
  own `onClose` and `closeLabel` (it reads them from `Modal`); a dialog that passes
  `hideCloseButton` gets none. Product code never adds its own × to a header and never adds a
  footer "close" only so the dialog can be closed.
- `TkModalTabs` (the props of `TkTabs`) is the tab band of a record detail: its own row between
  `TkModalHeader` and `TkModalBody`, so the tabs stay while the body scrolls. A dialog's tabs never
  sit inside the scrolling body or in the header's actions.
- `TkModalFooter` fixes the order through slots: `start` (a note, or a destructive action set
  apart) at the leading edge; then `actions`, `cancel` and the one `primary` at the trailing edge.
  Product code does not hand-roll a footer row or put cancel after the primary.

### 6.25 Steps (`TkSteps`, `TkModalSteps`)

`TkSteps` shows where the seller is in a fixed sequence: an `ol` named by `label`, one numbered
circle and label per step, a thin line between steps. Steps before `current` show a check
(success tone), the current one a filled circle (accent) and `aria-current="step"`, later ones are
muted. Steps share the row equally; below 640px of its own width (a container query) only the
current step keeps its label. `current` must be one of the step ids; anything else throws.

- Without `onSelect` the steps are plain text: progress is shown, never chosen. With it every step
  is a `button` that reports its id, for a sequence the seller may jump around in (the Customer
  Service quick start).
- Not for peers (`TkTabs`), not for a quantity (`TkProgress`).
- `TkModalSteps` is the band that holds a `TkSteps` between `TkModalHeader` and `TkModalBody`: the
  same inset as `TkModalTabs`, a line of its own, and it does not scroll with the body. Used in a
  form dialog with several steps.

#### Step rail and step intro (`TkStepRail`, `TkStepIntro`)

`TkStepRail` is the steps of a wizard in a column, for a dialog the seller moves through and may
return to. An `ol` named by `label`; each step has a numbered marker, a `title` and a one-line
`summary` (what the step holds now, why it is locked, what needs attention). It is not a
`TkSteps` with a vertical layout: `TkSteps` derives done/current/upcoming from the order, the rail
takes each step's `state` from the caller, because a saved wizard can have a later step done and an
earlier one blocking.

- `steps`: `{ id, title, summary?, state? }`. `state` is `done` (a check), `todo` (the number, the
  default), `attention` (a "!" in the warning tone, and the summary in the same tone: this step
  stops the whole from being saved) or `locked` (a lock, dimmed, a disabled button).
- `current`: the step the seller is on; any state can be current. It gets the accent fill and
  `aria-current="step"` (the marker takes the accent unless the step is `attention`). It must be one
  of the ids, otherwise the part throws.
- `onSelect`: makes every step that is not `locked` a button that reports its id. Without it the
  steps are plain text. A new wizard passes it with later steps `locked`; editing an existing record
  has no locked step.
- `foot`: a note under the rail ("Saving keeps the step you are on").
- Wording (`title`, `summary`, `foot`, `label`) is the caller's; the part holds none. The part
  repeats the state in no text of its own, so a `locked` or `attention` step says why in its
  `summary`.
- Lives in the `aside` of `TkModalPanes asideWidth="xs"` (README 6.28); never on its own page. Below
  960px the panes stack and the rail becomes the first block of the scroll region.

`TkStepIntro` is the top of one step: `title` (an `h3`, `headingLevel` 2 or 3) and `children`, one
sentence about what the seller decides here. It replaces hand-drawn "01 / 02" headings, and it is
the first child of the step's `TkFormStack`; the `TkFormGroup` after it drops its divider.

### 6.26 Chip select (`TkChipSelect`)

"Any of these" for a short list of options, as pill toggles: a `group` named by `label`, each chip
a `button` with `aria-pressed`. Chips wrap and are as tall as a compact control; a selected chip
takes the accent-soft fill, accent border and text. `onChange` receives ids, in the order they were
chosen; the part never sees entities.

- `hint` sits under the label. In a filter bar, where a visible hint would push one group's chips
  down a line, use `labelInfo` instead: the same words behind a `TkInfoTip` beside the label.
- `summary` is one quiet line under the chips, worded by the caller ("matches all", "3 selected").
  `warning` is a line in the warning tone for selected ids that are no longer among the options;
  toggling another chip keeps those ids.
- `emptyLabel` replaces the chips when there are no options. `disabled` disables every chip.
- Not for one choice (`TkChoiceCards`, `TkSegmented`), not for a long or searchable list (a
  select), not for a yes/no setting (`TkSwitch`). Used in a filter bar or a form.

### 6.27 Form row (`TkFormRow`)

Fields that belong on one line (a minimum and a maximum, a start and an end, a pair of selects).
`columns` 2 (default) or 3; equal columns with the form stack's own gap. Each field takes the row's
three tracks as a subgrid (label, control, support), so labels share one line and controls share
one line: a hint or an error under one field never pushes its neighbour's control down, and a field
without support adds no space under its control. One column below 640px. A child's `width` step
still applies inside its column. Used in forms and form dialogs; never a grid of its own.

### 6.28 Modal panes (`TkModalPanes`)

A record detail with a context column beside a work column, each scrolling on its own. It takes
the place of `TkModalBody` in a dialog composed from parts (`TkModal padding="none" hideHeader`),
between `TkModalHeader` and `TkModalFooter`.

- `aside` and `asideLabel` (the column is an `<aside aria-label>`); `asideWidth` `xs` 248px (a
  wizard's `TkStepRail`), `sm` 320px or `md` 400px (default); `children` is the work column.
- `fillHeight` (default false): the dialog keeps one height whatever the panes hold, for a wizard
  that must not grow and shrink from step to step. It takes the viewport height less the backdrop's
  24px margin on each side (the dialog's own maximum), up to 920px; without it the dialog is as tall
  as its content up to that maximum.
- `asideTabs` and `tabs` are a `TkTabs` for each column, fixed above its scroll region (the look of
  `TkModalTabs`). Each scroll region carries the standard body inset; a divider separates the panes.
- `asideOpen` (default true): when false the aside is `hidden` and unreachable and the work column
  takes the full width. The part draws no toggle; the page keeps its own button in the dialog
  header.
- `scrollRef`: reaches the work column's scroll region, for a page that must move it (a
  conversation that opens at its newest message).
- Below 960px the panes stack, context first, and scroll together as one region; the header and
  the footer of the dialog stay in place.
- Used in a record detail whose context (who, facts, owner) stays in view beside a long thread.

### 6.29 Progress (`TkProgress`)

One determinate bar: a native `<progress>` named by `label` (visible above it unless `hideLabel`),
`value` of `max` (default 1; the value is kept inside the bar; a non-finite value or a `max` of 0
throws), `valueText` at the trailing end of the label row ("32 / 80") and `aria-valuetext`. `tone`
`accent` (default), `success`, `warning`, `danger`, or `neutral` for the baseline a toned bar is
compared with; `size` `md` (6px) or `sm` (4px). A bar whose end
is unknown is `TkLoadingState`; a split of a whole into shares is `TkSegmentedMeter`. Used in a
dashboard tile through `TkMetric progress`, or alone in a panel.

### 6.30 Chart colours (`Chart.tsx`, `--tk-v1-chart-*`)

The colours of chart marks. Eight categorical series tokens in a fixed order, validated for
colour-blind separation on the light (`#ffffff`) and dark (`#161b24`) surfaces; do not change the
values or the order.

| token | light | dark |
|---|---|---|
| `--tk-v1-chart-1` | `#0754ad` | `#4f8df9` |
| `--tk-v1-chart-2` | `#f47230` | `#e76624` |
| `--tk-v1-chart-3` | `#00b894` | `#00a888` |
| `--tk-v1-chart-4` | `#f2a600` | `#d28e05` |
| `--tk-v1-chart-5` | `#ee7fac` | `#e24d8b` |
| `--tk-v1-chart-6` | `#008a17` | `#0aac23` |
| `--tk-v1-chart-7` | `#6a4ce2` | `#9887ef` |
| `--tk-v1-chart-8` | `#ec4647` | `#eb6263` |

Plus `--tk-v1-chart-grid`, `--tk-v1-chart-axis`, `--tk-v1-chart-reference` (a comparison or baseline
series, drawn dashed) and `--tk-v1-chart-band` (a highlighted range).

- `TK_CHART_SERIES` lists the eight `var(...)` strings; `tkChartSeriesColor(index)` reads one and
  throws past the eighth: a ninth series is folded into "other" by the caller, never a recycled
  colour. `TK_CHART_COLOR` holds grid, axis, reference and band; `TK_CHART_STATUS` the status colours.
- `tkChartLegendText` is the formatter of a chart library's own legend: the series name keeps the
  text colour, the swatch carries the series colour.
- Series colours say which series. A state (good, late, failed) uses the status tokens
  (`--tk-v1-success` / `-warning` / `-danger`, as `TK_CHART_STATUS`) with a label, never a series
  slot. Text is never drawn in a series colour.
- `TkChartSwatch` (the small key beside a series name; `dashed` for a reference series) and
  `TkChartShareBar` (shares of a whole as one bar) are the shared SVG marks. Chart colours are SVG
  attributes, so a chart needs no stylesheet colour and no inline style.

### 6.31 Skeleton (`TkSkeleton`)

A structured placeholder for content on its first load: six geometry-matched presets (`metric`,
`table-row`, `thread`, `kv`, `card`, and `list`: an avatar beside a name and a preview line, for a
conversation inbox or a creator list) that mirror the real component's tracks and row height so
content arrives without layout shift. One sheen sweep takes `--tk-v1-duration-shimmer`. The sheen uses a low-contrast neutral gradient tuned for
Light and Dark independently and settles to a solid fill under `prefers-reduced-motion`. Passing
`label` exposes a polite `status` region; omitting it marks the skeleton decorative when a parent
control announces loading. Refreshing data that is already visible keeps its rows and uses
`TkTableFrame busy` (whose sticky top trace flows across the accent-to-signal range).

### 6.32 Signal trace (`TkSignalTrace`)

The canonical implementation of Section 7's six AI lifecycle states (`idle`, `thinking`, `acting`,
`awaiting_approval`, `complete`, `failed`). `thinking` draws a 2px `T Blue -> AI Teal -> Signal
Cyan` trace along its top edge with an explicit verb label; `acting` marks its leading edge with a
2px AI Teal rail and optional tabular `progress`; `awaiting_approval` uses warning containment and
decision `actions`; `complete` shows a brief success confirmation for 900ms (`autoCalmMs`) before
settling into a calm neutral surface; `failed` announces immediately (`role="alert"`) with cause
and recovery actions. Under reduced motion the trace stays static. Sparkles are never used.

### 6.33 Collapsible (`TkCollapsible`)

A region that opens and closes in place: a filter bar's "more filters", a navigation group expanded
inline, a folded step list. The caller keeps the trigger (`aria-expanded`, `aria-controls` naming the
region's `id`); the region carries `hidden` exactly while closed, so its content leaves the tab order
and the accessibility tree. Opening, it grows from nothing to its content's height
(`grid-template-rows: 0fr` to `1fr`) and fades in over the base duration; closing reverses it.
Nothing is measured and no timer runs: `display` transitions as a discrete property and
`@starting-style` gives the first frame its closed shape. The content is clipped while it grows,
with room left for focus rings. Under reduced motion it opens and closes at once. `TkFilterBar` and
the inline groups of `TkHierarchicalNav` use it; a feature never animates a height of its own.

`TkDisclosure` is the usual trigger for it: one button that owns the `aria-expanded` /
`aria-controls` pair, a chevron that turns and the `TkCollapsible` under it, so a "show more" is
never built from a native `<details>` (its triangle, snap-open and default styling are not part of
the system) or from a hand-written button. `label` is the trigger's text and may change with the
state; `hint` is a quiet phrase after it ("5 rules"); `count` is a short value (a number or "-")
shown as a `TkBadge` inside the same button, so there is one click target, not a button and a badge
beside it. The content is indented under the label. Uncontrolled by default (`defaultOpen`);
controlled with `open` + `onOpenChange` when the caller must close it (outside press, another
panel opening). Not for a choice between views (`TkTabs`) and not for a floating panel
(`TkPopover`).

### 6.34 Step transition and animated queue (`TkStepTransition`, `TkAnimatedQueue`)

Motion primitives built on `motion/react-m` inside the Design System so product pages stay behind
the `motion-boundary` guard:

- `TkStepTransition` transitions between sequential steps (`stepKey`, `direction`) with a 12px
  horizontal fade: 110ms out, then 180ms in over the emphasized entrance curve (zero overshoot).
- `TkAnimatedQueue` and `TkAnimatedQueueItem` handle enter, exit (`AnimatePresence mode="popLayout"`),
  restrained stagger (capped within 240ms) and `layout="position"` settling for short dynamic queues
  (at most 30 items, such as diagnostic strips, toasts and attention cards). Never wrap `TkTableFrame`
  rows in `layout` animation.

### 6.35 Toast notifications (`TkToastViewport`, `ToastProvider`)

`TkToastViewport` owns transient feedback at `--tk-v1-z-toast`: semantic icons across `success`,
`warning`, `error` and `ai` tones, optional `description` and single `action` button (Undo / View),
a 2px bottom countdown trace that pauses while hovered or keyboard-focused, and a maximum stack of
three visible toasts. `ToastProvider` stays backward-compatible with `showToast(message, type)` and
also accepts `showToast(message, { type, description, action, durationMs })`.

### 6.36 Keyboard badges, streaming motion and interactive surfaces

- `TkKbd` renders compact tabular monospace keycap hints (`subtle` for quiet chrome, automatic high-contrast
  adaptation inside primary `TkButton`s).
- `TkNumberTicker` counts smoothly via `requestAnimationFrame` with cubic ease-out and `tabular-nums`,
  snapping synchronously to its final value under `prefers-reduced-motion` or `MotionGlobalConfig.skipAnimations`.
  `TkTabs` counts roll through it (same integer text), and a live `TkMetric` value may be one.
- Motion utilities in `styles/interactive-surfaces.css`, for product surfaces whose stylesheet may
  only place things: `.tk-v1-transition-surface` (a selectable card or row fades its hover, selection
  and focus fills over `--tk-v1-fast`), `.tk-v1-reveal` (a guide banner or coach mark fades in and
  rises 4px; with `data-state="closed"` from `useTkExitPresence` it fades out) and `.tk-v1-graduate`
  (the one onboarding finish moment: a 3px top bar sweeps from AI Teal into success over
  `--tk-v1-duration-graduate`).
- `TkStaggerGroup` and `TkStaggerItem` provide restrained entrance rhythm (`40ms` per index, 8px of travel,
  `TK_EASE_EMPHASIZED`; the delay is capped so the whole group settles within 300ms).
- `TkStreamingText` reveals AI-drafted text progressively with an AI Teal vertical caret (`.tk-v1-stream-caret`)
  that disappears once complete; snaps instantly under reduced motion or skipped animations while still calling
  `onComplete`.
- `TkTriageStack` animates single-card approval/rejection decks (`approve` glides right, `reject` glides left,
  `skip` shifts subtly) using `TK_SPRING_SNAPPY` (`bounce: 0`).
- `styles/interactive-surfaces.css` owns the shared chat preview bubbles (`.tk-v1-chat-*`), triage card deck
  surfaces (`.tk-v1-triage-*`), and keyboard-focused workbench row highlight (`.tk-v1-row-keyboard-focus`) so
  feature stylesheets stay layout-only.

### 6.37 Command palette (`TkCommandPalette`, `TkCommandTrigger`)

`TkCommandPalette` renders a document-portaled command surface (`--tk-v1-z-modal-popover`) with a blurred
backdrop, crisp `TK_SPRING_SNAPPY` entrance, case-insensitive multi-token filtering across `label`,
`description`, `group` and `keywords`, wrapping `ArrowDown` / `ArrowUp` navigation, `Enter` activation,
`Escape` dismissal, and a sliding `layoutId` active-row pill. `TkCommandTrigger` provides the matching
expanded and collapsed-rail launcher button.

### 6.38 Media tile (`TkMediaTile`, `TkMediaGrid`)

A posted video or LIVE as a 9:16 cover with a metric on it. `TkMediaTile` has three kinds:

- `kind="video"`: the whole tile is one link (`href`, new tab, `rel="noopener noreferrer"`); hover and
  keyboard focus show an overlay with an external-link icon and `openLabel`. `cover` is loaded lazily,
  without a referrer, `object-fit: cover`. With no `cover`, or when the picture fails to load
  (`onError`, remembered per address), the tile becomes a neutral surface with a video icon and stays
  a link. `metric` is the already-formatted number shown with a play icon at the bottom. Without an
  `href` (the platform gave no page address) the tile is the same picture but static: a `group`, not
  a link, no overlay.
- `kind="live"`: a neutral surface with a `badge`, a `primary` and `secondary` line (date and time) and
  an optional `metric`. It has no link and is not interactive. `note` says why (no replay link): it shows
  in the shared tooltip on hover (`useTkTooltip`, never the native `title`) and is the tile's
  `aria-describedby` description. The tile is not a button and not a tab stop.
- `kind="more"`: a button with `+count` and `moreLabel`; `onClick` is typically "show all".

`label` is every tile's accessible name (kind and date). `size` is `strip` (fixed 112px, a row inside a
card) or `grid` (fills its `TkMediaGrid size="grid"` cell). All visible text comes in through props;
the part owns no strings. The picture is covered by `--tk-v1-media-scrim`, `--tk-v1-media-scrim-strong`
and `--tk-v1-media-on-scrim` (defined once in `tokens.css`, dark under light text in both themes,
because they sit on a photo, not on a surface).

`TkMediaGrid` renders a named `<ul>`, one `<li>` per child: `strip` wraps 112px columns, `grid` fills
the width with columns of at least 160px.

Robust inside feature cards: every element in the part carries its own class and every rule is two
classes deep, so a rule such as `.some-card span` (blanket block / muted / 13px spans) cannot restyle
the tile's text. Product code does not restyle tile internals or build its own cover tiles.

### 6.39 Media viewer (`TkMediaViewer`, `TkMediaPreviewButton`; `MediaGallery`, `MediaPreview`)

A picture or video in a conversation opens over the whole window. Every picture or video a seller can
read in a chat — the web chat, customer-service conversations, creator messages, and attachments
waiting in a reply box — goes through this part; no page links a picture to a new tab or builds its
own enlarged view.

- `TkMediaViewer` is the shared `Modal` made to cover the window (`hideHeader`, `padding="none"`), so
  focus trap, Escape, scroll lock and stacking over another open dialog are the modal's. Its backdrop
  is nearly opaque dark, its text `--tk-v1-media-on-scrim`. A picture fits the window; the wheel, a
  double-click or the toolbar zoom it from 100% to 800% about the pointer, a drag moves it once
  zoomed, and it rotates by quarter turns. ← → (or the side arrows, or the thumbnail strip) switch
  items; + − 0 zoom and reset. A video plays with its own controls and has no zoom. Zoom, rotation
  and a load failure belong to one item and reset on the next. The transform is drawn by the
  stylesheet from custom properties the component sets on the figure.
- Saving: an item with `onDownload` uses the caller's route (the web chat's authenticated download);
  a local object (`blob:` / `data:`) is saved directly under `downloadName`; any other address shows
  only "open original in a new tab", because a cross-origin address cannot be saved from the page.
- Items hold primitives and a callback only — never a store node. An item marked `sensitive` is not
  shown while privacy mode is on.
- `TkMediaPreviewButton` wraps the thumbnail the page already draws and keeps its size; it adds the
  zoom-in cursor, a hover badge, and for a video a play mark (the bubble shows the first frame; the
  video plays in the viewer).
- The part owns no strings (`TkMediaViewerLabels`). Product code uses the shared layer in
  `components/media/MediaGallery.tsx`: `MediaPreview` supplies the translated labels
  (`mediaViewer.*`); `MediaGallery` wraps one conversation's message list so its items switch in page
  order (read from the document when the viewer opens, so older messages loaded above keep their
  place). A `MediaPreview` outside a gallery opens just itself. `MediaGallery` renders no element.

### 6.40 Brand marks (`TkGoogleMark`)

`TkGoogleMark` is the one mark for "Continue with Google": a decorative 18px SVG (`size` changes
it, `aria-hidden` is always set; the button text names the action). Third-party brand colours are
theme-independent tokens (`--tk-v1-brand-google-*`, `--tk-v1-brand-whatsapp*`, `--tk-v1-qr-*` in
`tokens.css`): the mark keeps Google's published colours in Light and Dark, and `styles/brand.css`
paints its four paths from those tokens. Product code never carries a brand hex; it imports the
part. QR codes are drawn by the `qrcode` library, which needs hex strings, so `TK_QR_COLORS`
(`qr-colors.ts`) is the single place holding them; a test keeps it equal to `--tk-v1-qr-dark` and
`--tk-v1-qr-light`.

### 6.45 Corner drawer (`TkCornerDrawer`)

A floating, non-modal drawer in the viewport's bottom-right corner, beside its launcher: today only the
onboarding assistant. It is a raised `TkPanel` (`as="aside"`, `padding="none"`) of three pieces, so it
takes the panel contract and nothing is hand-drawn: a `TkPanelHeader` band (title, optional `badge`
beside it, `description`, and a ghost `TkIconButton` close when `onClose` and `closeLabel` are given), one
`TkPanelBody scroll` (children, stacked 12px apart) and an optional footer band (`footer`, a column
with 8px between rows). Size: 416px wide, shrinking to the viewport minus 32px on a narrow window; at
most 620px or 76% of the viewport tall; the body scrolls, the header and footer stay. It sits 24px from
the right and 76px from the bottom, clear of the guide launcher.

- `aria-label` is required (the drawer is a complementary landmark). No copy lives in the part.
- It grows out of the corner and tucks back (README 6.8). The owner sets `closing` while it leaves
  (`data-state="closed"`, `inert`), and unmounts it after `--tk-v1-duration-drawer-out`
  (`useTkExitPresence`). `innerRef` reaches the element for focus handling.
- Rows inside the body are `TkAlert` (a hand-off or graduation notice, buttons at the end of its
  text because the 416px width has no room for a side `actions` slot) and step cards. No page
  stylesheet places or colours the drawer.
- Not for a modal task (`TkModal`), for a detail that belongs beside a record (`TkModalPanes`), or for a
  second drawer: one drawer belongs in the corner.

### 6.46 Guided focus (`TkGuidedFocus`)

The highlight of a guided tour. While `active`, the wrapped control gets a 2px accent ring with a slow
glow (it holds still under `prefers-reduced-motion`), a pointer pill with an arrow and the `label`
above (`placement="top"`, arrow down) or below (`"bottom"`, arrow up) the control, lined up with its
start or `align="end"`; with `coach` it also shows a `TkAlert tone="info"` card under the control (progress
badge, title, description, and skip, previous and next buttons from `coach`). It never dims or covers the
page and never takes pointer events from the control, so the seller can use the control while it is
highlighted. The wrapper adds no padding: the ring is an outline, so the layout does not move when a tour
steps from one control to the next. Inactive, the children render in a plain wrapper (`inline` renders
no wrapper at all).

- Props: `active`, `label`, `placement`, `align`, `inline` (the wrapper hugs a button or chip),
  `autoScroll` (scroll into view when it becomes active or the label changes), `className` (layout
  only), `coach` (`TkGuidedCoachProps`: `progress`, `title`, `description`, `nextLabel`/`onNext`, and
  optional `prevLabel`/`onPrev`, `skipLabel`/`onSkip`). All text comes from the caller.
- Tests and tours find the active wrapper by `data-guided-focus="active"` and the card's buttons by
  `guided-coach-card`, `guided-coach-skip`, `guided-coach-prev`, `guided-coach-next`.
- One tour step is active at a time. The part is the look and the markup; which step is active, the
  labels and the step state stay with the caller (`GuidedCoach.tsx` in `components/onboarding/` today).
- Not for a hint that does not belong to a sequence (`TkAlert`) or a definition (`TkInfoTip`).

### 6.47 Action card (`TkActionCard`)

A card with an icon tile, a title, a description, an optional status badge (`status`, a `TkBadge`)
and ONE action in its foot (`children`, normally a single `TkButton`). Use it for a next step, a
setup choice or a guided-start card; several cards in a grid keep equal height and their foot buttons
line up at the bottom (`margin-top: auto`).

- A group of equal choices uses secondary buttons; the recommended card carries `emphasis="primary"`
  (accent border) and the primary button. There is one primary per decision group.
- `state="done"` is a finished card: quiet fill, no shadow; the status badge says so.
- `body` is content between the description and the foot (a short check list, a reassurance line).
- `headingLevel` is 3 by default; use 4 inside a section that already has a level-3 heading.
- `interactive` (with `onClick`) makes the whole card one button for a choice or an example the user
  tries: title, status and description with a chevron, no foot action and no heading (a button cannot
  hold one). `busy` disables it and sets `aria-busy`. The card never lifts; it gives under the pointer.
- Width comes from the grid that holds it (`repeat(auto-fit, minmax(240px, 1fr))` is typical); the
  card fills its cell. All text arrives through props. Not for a metric (`TkMetric`), a record row
  (`TkItemList`) or a selectable option in a form (`TkChoiceCards`).

### 6.48 Product parts (`TkProductCover`, `TkProductCard`, `TkProductChip`, `TkProductChipGrid`)

- `TkProductCover` is the square picture: `size` `sm` (40px) or `md` (64px). It is decorative
  (`aria-hidden`, empty `alt`); the title beside it names the product. With no `src`, a picture that
  fails to load, or privacy mode on, it shows a neutral placeholder (a package icon, or `placeholder`).
  While privacy mode is on the picture is neither requested nor painted.
- `TkProductCard` is a product shown on its own: cover, the title with a `status` badge, `meta` lines
  (one muted line each, truncated) and an `aside` slot aligned to the bottom edge. `size="sm"` is the
  tight 40px form for an attachment line.
- `TkProductChip` is a compact pick tile (a toggle button with `aria-pressed`; `pressed` marks the
  picked product) with a cover, a title and one meta line. Put chips in a `TkProductChipGrid` (named
  by `label`, columns of at least 210px) so the grid follows its container.
- The title is wrapped in `TkPrivate`, so privacy mode blurs it and drops its tooltip. Do not put
  the title in a native `title` attribute on the chip. Reuse `TkMediaTile` for a posted video, not a
  product cover; the cover here is for a catalogue product.

### 6.49 Recipient preview (`TkRecipientPreview`)

A message bubble with a caption: what the other side will actually receive. It is a `figure` named by
its caption (`label`, with an info icon), the bubble keeps line breaks, an optional `attachment`
(normally `<TkProductCard size="sm">`) follows the bubble, and `footnote` says in one line what the
preview does not show. Put it beside the editor that writes the message (a wizard step with a
`TkTextArea` on the left, the preview on the right) or use two of them for an example conversation
(a buyer message and the AI's reply). It is a preview, not a chat transcript: a real conversation
is the chat preview (README 6.36). All text arrives through props.

### 6.50 Tag picker (`TkTagPicker`)

"Any of these" from a long list of tags that can be searched: the chosen tags are removable chips
in a row above a search box; under it is a height-capped scroll region of `TkChipSelect` chips (the
chosen ones stay pressed). Three states: chosen tags plus all choices; a search that narrows the
choices (the chosen tags stay in view whatever the search says); a message in the choices area when
the search matches nothing (`noMatchLabel`) or no tag exists (`emptyLabel`, also what to show while
tags load).

- Props: `label`, `options` (`{ id, label }`), `selectedIds`, `onChange(ids)` (ids only, in the
  order chosen), `searchLabel` (the search box's name and placeholder), `selectedLabel`,
  `optionsLabel`, `removeLabel(name)`, `emptyLabel`, `noMatchLabel`, `disabled`.
- `onCreate(name)` with `createLabel(name)` adds a "Create tag “…”" row (and makes Enter in the
  search box create) when the search text matches no tag exactly. The caller adds the tag to
  `options` and selects it; the part only reports the trimmed name.
- The choices region is `TkPanel variant="subtle" padding="none"` + `TkPanelBody scroll`: the inset
  lives on the element that scrolls. The 168px cap is the part's own; callers never size it.
- The search box takes the full row: it is a search bar (6.2).
- Not for a short list (`TkChipSelect`), not for one choice (a select), not for free text.

### 6.51 Check list (`TkCheckList`, `TkCheckListItem`)

A short list of one-sentence statements, each with a state icon before it and an optional badge at
the end. `state`: `ok` (check, the default), `warning`, `fail`, `pending`. Use it for what the
seller can rely on (the same three guarantees on the first-run dialog and the onboarding page are
one list) and for the result of a review (a requirement and its verdict badge). The icon is
decorative: give `stateLabel` (the words a screen reader says, such as "Needs attention") when
neither the sentence nor the badge says the state.

- Rows that have a title, a second line and an action ("Edit") stay `TkItemList` /
  `TkItemListRow` (6.11): `badges` there is the status, `description` the second line, `action` the
  link button. The CS setup wizard's review rows are those, not this part.
- A bullet list in prose (`ul` with `li` and no state) is plain text, not a check list.

### 6.52 Funnel (`TkFunnel`, `TkFunnelStage`, `TkFunnelFacts`)

A funnel is a row of up to four stages joined by arrows, with smaller dashed stages below for what
dropped out at a step. `TkFunnel` owns the grid, the arrows and the drop lines: `steps` is the main
path, `branches` is a list of `{ id, under, stage, emphasized }` where `under` is the index of the
step the branch hangs below. Branches are dimmed until hovered or focused; `emphasized` draws one at
full strength. Under 820px every stage stacks and the arrows are dropped.

`TkFunnelStage` takes a `marker` ("01", "02A"), a `label`, a `value` (formatted by the caller, "—"
when unknown), a `tone` (`neutral`, `primary`, `success`, `warning`, `danger`) and `size` (`main` or
`branch`). Its children sit under the number: a note, `TkFunnelFacts` (a label and its value at the
row's end) or a `TkDisclosure` that holds the facts. With `actionLabel` and `onActivate` the whole
stage is one click target (the button's `::after` covers the card). Not for a ranked list of bars
(`TkMeter`) and not for numbers that are not a sequence (`TkStatGrid`).

### 6.53 Slide panes (`TkSlidePanes`)

Two views of one record in one frame, the second sliding in from the right: a list and what is
behind one of its rows. `view` is `first` or `second`; the pane that is not showing is
`aria-hidden` and `inert`. The frame is at most 820px (76dvh) tall and at least 520px. Each pane lays
itself out with design-system parts: a `TkPanelHeader` (its `actions` hold the link that goes to the
other pane, a `TkButton variant="link"`), optional `TkPanelBody` for filters, and a
`TkTableFrame variant="embedded"` that takes the rest of the height and scrolls on its own. Not for
the steps of a task (`TkStepTransition`) and not for tabs (`TkTabs`).

### 6.54 Table cell parts (`TkCellStack`, `TkPersonCell`)

`TkCellStack` is a cell of two or three lines: the value (semibold), then one or two quiet lines
(`secondary`, `tertiary`) for a unit, a breakdown or a reason. `TkPersonCell` is a person in a row:
a 36px avatar (the first letter of the name when the picture is missing or fails), the name and a
detail line. With `onOpen` and `openLabel` the whole cell is one button. A status is a `TkBadge`
inside `primary`. `TkInteractiveTableRow highlighted` tints a row the seller just created.
`.data-card-hover` (6.36) gives a custom data surface the card hover elevation.

### 6.55 Tree (`TkTreeList`, `TkTreeNode`, `TkTreeRow`, `TkTreeGroup`)

A hierarchy of people or things that each have a place in it: a lead and the BDs who report to them,
a category and its children. `TkTreeList` is one level, `TkTreeNode` one entry, and `nested` on a
list inside a node hangs it off a guide line, so a tree of any depth is the same two parts repeated.
`TkTreeRow` is the framed row of a node with three slots: `identity` (a role badge, a name over its
detail line as `TkCellStack`, status badges) takes the spare width; `controls` places the node in the
tree (a "Reports to" label and a compact select; its last child stretches); `actions` are the row's
own small ghost buttons at the trailing edge. The slots wrap onto a second line rather than squeeze
each other. `TkTreeGroup` is a titled set of nodes beside the tree ("Not under any lead") with a
quiet `count`. For a flat list with no placement use `TkItemList`; for a list of records use a table.

### 6.56 Drop zone (`TkDropZone`)

The area a file is dropped on, with a button for the other way in. `icon`, `title`, an optional
`description`, `action` (a secondary `TkButton`) and `hint` (the accepted formats). `dragging` raises
the accent while a file is over it; `busy` dims it and shows the progress cursor while the file is
read (`title` then says what is happening). The caller owns the drag handlers and the hidden file
input. A file field inside a form is a plain field, not a drop zone.

### 6.57 Option grid (`TkOptionGrid`)

A responsive grid of short options, mostly checkboxes: the shops of a region, the regions of a site.
As many columns as fit; `minWidth` `xs` (96px) for a short code such as a region, `md` (180px, the
default) for a name such as a shop. `as="ul"` when the options are list items. A choice between a
few explained alternatives is `TkChoiceCards`; chips are `TkChipSelect`.

### 6.58 Text value styles and panel dividers

`TkText` takes `mono` (a value the seller copies, such as a generated password), `breakAnywhere`
(a long address or code wraps instead of overflowing) and `selectAll` (one click selects the whole
value), and the `danger` tone for a short error or an irreversible-action note. `TkPanelBody`
takes `divided` (a hairline above, for a later row of a framed panel such as an account scope row)
and `tone="danger"` (the tinted zone for removing the thing the panel shows). `TkCluster as="ul"`
is a wrapping set of badges that a screen reader should count; `nowrap` keeps the actions of a table
row on one line.

### 6.59 Tag (`TkTag`, `TkBadge dashed`)

A short label stuck on a record: a creator's tags, the shops it works with, the tier it holds.
`tone` `accent` (default) a tag the seller or the AI put on, `warning` a system flag, `neutral` a
quiet empty state. `dashed` marks the tag that stands for the ones that did not fit ("+3"), with
the full list in `title`. With `onEdit` and `onRemove` the tag carries its own pencil and cross
buttons (name them with `editLabel` and `removeLabel`), so a list of tags is edited in place.
A status is `TkBadge` (`dashed` there is the same overflow outline); a toggle among options is
`TkChipSelect`; a pick from a long list is `TkTagPicker`.

### 6.60 Icon tile, figure badge and bar row (`TkIconTile`, `TkFigureBadge`, `TkBarRow`)

`TkIconTile` is a rounded square that holds one decorative icon (`tone` neutral, accent, success;
`size` sm 26px, md 34px); the tile sizes and strokes the child `svg`. `TkFigureBadge` is one big
result in a tinted badge (`value`, `caption`, `tone` success or danger), the figure a comparison
card leads with at the end of its `TkPanelHeader`. `TkBarRow` is one row of a head-to-head: tile,
label, `TkProgress` bar, figure. Give each row `share` (0 to 100) scaled against the longest of the
group, `tone="success"` for the row the card is about and `neutral` for the baseline. The row stacks
the bar under the label below 900px. A single quota is `TkProgress`; a split of a whole is
`TkSegmentedMeter`.

### 6.61 Decision bundle (`TkDecisionBundle`, `TkDecisionRow`, `TkDecisionCell`, `TkDecisionFacts`, `TkDecisionReason`)

Several items approved together, side by side. `TkDecisionBundle` is the bordered frame: `eyebrow`,
a one-line `summary`, a quiet `note` at the head's trailing end for what approving covers, and an
optional `lead` for facts that hold for every row. Each `TkDecisionRow` has the item's `index`, its
`identity` (name, `TkDecisionFacts` for ids and shop, stock) and up to three `TkDecisionCell`s
(`tone` `signal` for the figure the model's call rests on, `history` for past behaviour, `plain`).
A rejection's `reason` (`TkDecisionReason` with a `title` and an explanation) takes the full width
under the cells. Below 980px the cells wrap under the identity. A plain list of records is
`TkItemList`; a table to browse is `TkTableFrame`.

### 6.62 Device pairing (`TkQrPanel`, `TkQrCard`, `TkQrSuccess`, `TkLiveDot`)

The flow that links a phone to a channel. `TkQrPanel brand="whatsapp"` is the tinted surface that
holds a head, the card and any waiting or error state (a `TkAlert danger` with actions, or
`TkLoadingState inline`). `TkQrCard` puts the QR image beside the numbered `steps`, a `hint` of what
happens next, an optional pairing `code` and `actions`; the QR is always black on white so a phone
can read it, and it stacks under 720px. `TkQrSuccess` is the finished state: a brand tick, the
`title`, the `detail` of what was connected and an `action`. `TkLiveDot` pulses beside a head that
waits for the phone (reduced motion stops it). Brand colours are the `--tk-v1-brand-*` tokens.

### 6.63 Extensions added in ADR-169 phase 2

- `TkMetric`: `labelInfo` (an info tip after the label), `valueTone="success"`, `highlight` (the one
  card of a row the verdict rests on), `size="sm"` (supporting-size figure for a row of facts inside a
  list row), `notes` (several quiet lines), and a node as `value` (a badge instead of a number).
- `TkPanel`: `tone="accent" | "warning"` tints a `subtle` or `framed` panel for a suggestion or flag.
- `TkEmptyState`: `title` may be a node, for a masked name (`TkPrivate`).
- `TkSelectableList`: `layout="rail"` lays the rows out as a wrapping grid of cards; an item takes
  `icon` (a `TkIconTile`), `trailing` (a check or an info mark) and `muted` (nothing to show yet).
- `TkInfoTip`: `ariaLabel` for a button name that says what the tip is about.
- Avatar classes (`tkAvatarClass("lg")`, `tkAvatarFallbackClass`): the rounded-square avatar a
  `CreatorAvatarImage` wears (the photo, or the first letter when there is none).
- `TkChartLegend`, `TkChartHistogram`, `TkChartDonut`, `TkChartShareList` (6.30): the legend, the
  grouped histogram, the donut and the share list of a distribution; `TK_CHART_TONE` maps the tones
  `accent`, `success`, `muted`, `faint` to the chart tokens.

### 6.64 Record cards, insets and small record parts

- `TkRecordCard` (`as`, `interactive`, `flat`) is the card a record is shown in: a bordered surface
  with a hover state when it opens something. `TkRecordCardHead` is its quiet band (who it is about
  on the left, badges on the right); `TkRecordCardFoot` is the decision bar at the bottom.
- `TkRecordName` is the name on a card as a button that opens the record (semibold, one line, accent
  on hover); `disabled` keeps the look and opens nothing. `TkStackedBadge` is a badge of two lines
  (a status over its kind) for a card head; with no second line use `TkBadge`.
- `TkInset` (`as`, `tone`, `padding`, `dashed`) is a bordered box inside a panel or card, with no
  title. Tones: `surface` (card colour inside a subtle area), `subtle` (default), `accent` (a decision
  to review), `info` (a bundled message), `success`, `warning`, `danger`; `dashed` marks an area that
  is missing something. Use it for a message preview, a shop's state, a fact tile, an id row.
- `TkRoundAvatar` (`name`, `size="sm"` 34px or `"md"` 42px, `onOpen` + `openLabel`) is a person as a
  circle: the picture as `children`, or the first letter on an accent tint. With `onOpen` it is a
  button with a hover ring. The rounded-square avatar of 6.63 (`tkAvatarClass`) is a different
  contract.
- `TkCopyChip` (`tone="neutral" | "muted" | "accent"`) is a pill button with a copy icon for a
  platform id (accent) or a system id (muted).
- `tkTextRole.label | caption | copy | title | fine` are class lists for a text element whose tag
  matters (`h3`, `small`, a `div` a stylesheet places): `className={`${tkTextRole.label} my-slot`}`.
  `tkFocusRegionClass` marks a region the keyboard scrolls (`tabIndex={0}`); a `TkPanelBody scroll`
  with a tabIndex already has the inside focus ring. `TkModalBody tone="subtle"` puts a dialog body on
  the quiet page colour when its content is a set of cards.

### 6.65 Timeline and conversation

- `TkTimeline` (an `ol`) with `TkTimelineItem` (`meta`, `current`), `TkTimelineGap` (a "3 days later"
  divider, `as="li" | "div"`) and `TkTimelineDot` lists events on a rail. The event itself is usually
  a `TkInset`. A view that lays out its own rows (events on two sides of a centre rail) uses
  `TkTimelineDot` and `TkTimelineGap as="div"` directly.
- `TkChatThread` is the scroll area of a conversation read as a record; `TkChatMessage`
  (`side="start" | "end" | "center"`, `meta`, `text`) is one bubble; `TkChatRefStack` and
  `TkChatRefCard` (`tone="product" | "sample" | "collaboration"`, `leading` a 52px picture or letter)
  are the cards a message points at; `TkChatChips` is the quiet chip row (files, ids).

### 6.66 Product shown inside another record

- `TkProductSummary` (`label`, `cover`, `interactive`, `missing`, `bodyClassName`) names a product in
  another record: an 88px cover and the product's own lines. `TkProductSummaryCover` takes the picture
  as `children` (an empty one is a placeholder) and `onEnlarge` + `enlargeLabel` to make it a zoom
  button; `TkProductSummaryTitle` is the two-line title (masked in privacy mode unless `sensitive`
  is false). `TkProductGallery` (`primary`, `thumbs`, `onEnlarge`) is one large picture and a strip of
  thumbnails; `TkImagePreview` (`label`, `closeLabel`) shows a picture large in a dialog.
- `TkText` gained the elements `p`, `div`, `small`, `strong`, `time`, `h3`, `h4`, the sizes `micro`
  (12px), `lead` (16px) and `title` (18px), `lines` (2, 3 or 4 lines then an ellipsis),
  `preserveBreaks` (keep the writer's line breaks), `numeric` (tabular figures) and `dateTime`.

### 6.67 AI chat parts (`TkAiBubble`, `TkProse`, `TkCodeBlock`, `TkStatusDot`, `TkFileRow`, `TkEmbedFrame`, `TkSelectableRow`)

The parts the Panel's AI chat page (`pages/agent-chat/`) and the Markdown it shows are built from;
the page only places them. Design Lab section 24 (`ChatPartsLab`).

- `TkAiBubble` (`role="user" | "assistant"`) is one message: a tinted bubble, up to 75% of the thread
  (720px at most), 14px text, long words wrap. The page owns the row (which side). For the creator
  conversation of a record use `TkChatMessage`.
- `TkProse` (`streaming`) gives rendered Markdown one set of spacing, sizes, code, table, quote, link and
  picture styles. `streaming` adds the blinking caret after the last line. Wrap the output of
  `MarkdownMessage` in it.
- `TkCodeBlock` (`copyText`, `copyLabel`, `copiedLabel`) is a `pre` with a copy button in its corner,
  shown on hover and for keyboard focus. The labels come from the caller; `MarkdownMessage` uses it
  for every fenced block.
- `TkStatusDot` (`tone="success" | "danger" | "accent" | "muted"`) is an 8px round mark for a state
  (tool call done or failed, chat pinned, chat running). Give it an `aria-label` or put the meaning in
  the text beside it. A pulsing dot is `TkLiveDot`.
- `TkFileRow` shows a file: `variant="card"` (a file a message carries: name, size, actions; up to
  560px wide; a long name ends with an ellipsis), `"chip"` (a small row for a file about to be sent;
  `tone="danger"` outlines a failed upload) or `"tile"` (a pending upload: any `img` or `video` in
  `leading` takes 56px, `children` are the caption lines). `as="li"` inside a `TkCluster as="ul"`.
- `TkEmbedFrame` (`title`) is a borderless frame, full width and 65% of the window tall, for a document
  the browser draws itself (a PDF).
- `TkSelectableRow` (`selected`, `onSelect`, `actions`) is a row of a `TkSelectableList` that opens
  something and has its own controls (a chat and its menu). Its children go inside the main button:
  a `TkText truncate` takes the spare width, marks after it keep their size. Hover and the current
  row share one band. A whole-row button with a title and status line is `TkSelectableListItem`.
- `TkSelectableList` is now a single `minmax(0, 1fr)` column, so a long title in a row ends with an
  ellipsis instead of widening the list. `TkText` accepts `as="pre"`; `TkTableFrame` takes `nowrap`
  (cells keep one line, the frame scrolls sideways: a spreadsheet preview).

### 6.68 Media card and rich-text editor skin (`TkMediaCard`, `TK_RICH_EDITOR_CLASS`)

- `TkMediaCard` (`kind`, `thumb`, `name`, `meta`, `actionLabel`, `expanded`, `onToggle`, `children`) is a
  picture or video inside a rich-text document drawn as one compact row: a 40px thumbnail, the name,
  kind and size, and a button that opens the full-size media below. A missing media is a
  `TkInset dashed`, not a card.
- `TK_RICH_EDITOR_CLASS` and `TK_RICH_EDITOR_CONTENT_CLASS` are the class names to hand to
  `MDXEditor` (`className`, `contentEditableClassName`). They give it the Panel's colours, a sticky
  toolbar, a bounded scrolling editing area (the longer of 56vh and 560px at most) and the article
  type of the content. The Product Knowledge editor uses them.

### 6.69 Tag input, check group and emoji picker skin (`TkTagInput`, `TkCheckGroup`, `TkEmojiPickerFrame`)

- `TkTagInput` (`tags`, `onChange`, `placeholder`, `removeLabel(tag)`, `aria-label`) turns typed words into
  `TkTag`s: Enter or a comma adds one, leaving the field adds what is typed, Backspace on an empty
  field removes the last tag, a duplicate is ignored. To choose among known tags use `TkTagPicker`.
- `TkCheckGroup` (`label`, `count`, `checked`, `indeterminate`, `onCheckedChange`, `checkboxLabel`,
  `expanded`, `onExpandedChange`) with `TkCheckGroupItem` (`label`, `checked`, `onChange`, `title`,
  `unavailable`) is a titled set of options: the header checkbox ticks every item, the header name (a
  real button with `aria-expanded`) opens and closes the items, `count` reads "2/13". An
  `unavailable` item is struck through and quiet but can still be cleared. The tool selector uses it.
  For a flat set of options use `TkOptionGrid`.
- `TkEmojiPickerFrame` wraps `emoji-picker-react` so its surface, text, search box, hover and highlight
  read the design tokens and follow both themes. The popover around it sets the size.

### 6.71 Extensions added in ADR-169 phase 3 (affiliate workbench)

- `TkText`: tones `warning` and `accent`; elements `dt` and `dd` for a term list a stylesheet no
  longer styles.
- `TkIconTile`: tones `info` and `whatsapp` (the channel icon of a message source).
- `TkCellStack` `nowrap` keeps each line on one row, for a time or a count in a column that shrinks
  to fit (`tk-v1-table-cell-shrink`); without it the lines break anywhere.
- `TkPersonCell`: `avatar` (the picture as an element, for a caller that loads it its own way),
  `disabled` (the look of the opening button, opens nothing) and `className` (placement only).
- `TkDecisionLead` (`title`, `items`) is the strip under a decision bundle's head for facts that hold
  for every row (the creator's figures): a title, then each label beside its figure.
- `TkProductSummary` `bare` drops the box (border, padding, background) when the summary sits inside
  another card.
- `tkMediaFitClass` fits a picture or video inside its box without cropping (message attachments).

### 6.70 Conversation workspace parts (ADR-169 phase 3: customer service)

The customer-service conversation page and the after-sale review are built from these parts. They
follow the workspace pattern (6.19): a band of tabs and filters, a list and a detail side by side, and
layers that hang from the detail's buttons.

- `TkSplitWorkspace` is the shell: a list column, a draggable divider and a detail column.
  `--tk-v1-split-list-width` (set by the page from the remembered width) sets the list width; below
  960px the columns stack. `TkSplitWorkspaceList` (`footer`, `loadingLabel`) scrolls its rows and keeps
  the pager under them; with `loadingLabel` it dims while it reloads. `TkSplitResizer` is the divider,
  a keyboard-operable separator whose pointer and key handlers the page passes.
- `TkWorkspaceBar` / `TkWorkspaceBarControls` is the band above the workspace: tabs on the left, the
  filter controls on the right, an alert wrapping below. `TkBusyOverlay` (`title`, `description`) is a
  card over a dimmed, blurred pane that says the AI is working on what is underneath.
- `TkInboxRow` (`meta`, `time`, `dateTime`, `title`, `preview`, `active`, `onSelect`, `badges`) is one
  conversation in the list: the select button holds the shop, the time, the name and the last message;
  the badge strip sits beside it, so a badge that opens something is never nested in the button.
  `TkInboxRowButton` is the whole-row button for a row that holds no badge action (an order that has no
  conversation yet): `titleBadges`, `busy`, `error`.
- `TkSwitchPill` (`checked`, `label`, button props) is a labelled on/off pill for a state of the AI. Its
  on state is the AI teal.
- `TkAnchoredPopover` (`trigger`, `open`, `width` sm 300 / md 560 / lg 640) is a card that hangs under
  its trigger inside the detail pane and reaches to the bottom of the pane, so it never leaves it. The
  page owns the open state and closing (outside click, Escape); the part owns the look and the
  anchoring. `anchor` (`order`, `coupon` or `details`, required) picks the anchor name the popover
  hangs from. Every kind has its own `anchor-name` / `position-anchor` pair in
  `styles/anchored-popover.css`, because `anchor-scope` (Chrome and Edge 131, Firefox 147) is newer
  than anchor positioning (Chrome and Edge 125): with one shared name, Chrome 125 to 130 would hang a
  popover under another popover's button. Popovers that can be on one page at once use different
  kinds; a new kind means a new CSS pair. Put it in a `position: relative`
  pane. Parts: `TkAnchoredPopoverHead` (`title`, `actions`), `TkAnchoredPopoverBody` (the one
  scroll region), `TkAnchoredPopoverBar` (a control under the head), `TkAnchoredPopoverNote`,
  `TkAnchoredPopoverState` (loading, empty, `tone="error"`), `TkAnchoredPopoverSection` (`title`, or
  `head` and `actions`), `TkAnchoredPopoverAccordionItem` (`expanded`, `onToggle`, `label`,
  `regionId`, `actions`) and `TkAnchoredPopoverList` (rows with a rule between). For a menu of
  actions use `TkMenu`; for a short hint `TkPopover`.
- `TkFactRow` (`label`, `value`, `onCopy`, `copied`, `mono`, `multiline`, `variant` tile / outline /
  plain) is a label and its value in one row: the order id the seller copies, the phone, a tracking
  number. With `onCopy` the row is a button with a copy icon. `outline` is for a value inside a
  message bubble; `plain` for a fact that is only read. For the facts of one record use
  `TkKeyValueList`.
- `TkLineItemList`, `TkLineItem` (`thumb`, `trailing`, `as`) and `TkLineThumb` (`size` sm 32 / md 42 /
  lg 48) are the lines of an order or a request: a picture, the name (two lines, then an ellipsis),
  quiet lines under it (`small` / `span` children) and a price at the end.
- `TkEventList`, `TkEventItem` (`time`, `truncate`) and `TkEventLine` are events as rows of a time and
  what happened: carrier updates, a return's history. For a history with a rail use `TkTimeline`.
- `TkMediaThumb` (`as` a / button / span, `play`, `duration`, `placeholder`) is the 48px thumbnail of a
  photo or video a buyer sent. `TkMediaFrame` frames a picture or video inside a message (its size is
  the media's own, passed as the runtime `style`); `tkMediaLinkClass` is the class of the link around
  it and `tkMediaPlayerClass` the class of a `video` shown large in a dialog.
- `TkNoticeBody` (`tone` warning / danger, `icon`, `title`, children, `extra`) is the body of a
  confirmation dialog that needs more than one line: a round icon, the consequence in bold, the
  supporting sentence. Put it in a `TkModalBody` with a `TkModalFooter`.
- Extensions of existing parts. `TkBadge`: `size="lg"` (the head of a record), `aside` (a second
  phrase after the label, set off by a rule), `count` (a number in a small pill after the label) and
  `aria-label`. `TkCopyChip`: `tone="plain"` (an id as text with the icon after it, for a table cell)
  and `copied` (the icon becomes a check). `TkMetric`: `tone="danger"` tints the card and the figure.
  `TkDisclosureTrigger` is only the button of a disclosure; `TkDisclosureCard` (`expanded`,
  `onToggle`, `title`, `badge`, `figure`, `meta`) is a bordered card whose summary line opens its
  details. `TkChatThread` `bare` fills a framed panel; `TkChatMessage` takes `tone` (default, routine,
  summary, note), `fit` (fill, content, card, media), `heading`, `headingMeta` and `foot`;
  `TkChatTranslation` is the translation under a message.

### 6.72 App shell and banner (`TkBanner`, `tk-v1-shell-*`, ADR-169 phase 5)

The shell's look is the design system's; `layout/Layout.css` only places things.

- `TkBanner` (`tone` neutral / info / warning / danger, `title`, `actions`, `emphasis`) is the
  full-width strip at the top of the shell for news or a problem that concerns the whole account
  (credits running low, an update, a device warning). Content is centred and wraps: `title` leads,
  the children follow, `actions` (small `TkButton`s, a `TkIconButton` to dismiss) close the line.
  `emphasis` is the louder form (larger text, a thick edge in the tone) for the one state that
  outranks the page. It is not for a message inside a page (`TkAlert`) and has no close button of
  its own. Give it `role="alert"` when it appears without the person asking.
- Shell classes, applied by `layout/Layout.tsx` and `components/office/OfficeShutter.tsx` next to
  their placement classes (`styles/app-shell.css`): `tk-v1-shell-sidebar` (`is-drawer`, `is-open`
  for the narrow-screen drawer), `tk-v1-shell-drawer-backdrop`, `tk-v1-shell-resize-handle`,
  `tk-v1-shell-brand`, `tk-v1-shell-version`, `tk-v1-shell-nav-scroll` (thin scrollbar on the
  navigation's own scroll region), `tk-v1-shell-nav-pinned` (hairline above the pinned entries),
  `tk-v1-shell-topbar` and `-title`, `tk-v1-shell-busy-veil` (dims the window while a tracked
  request runs), and for the pixel office `tk-v1-shell-door` (`-rolling`, `-dragging`),
  `tk-v1-shell-handle` (`is-hidden`), `-grip`, `-office-stage`, `-office`, `-office-frame`,
  `-office-message`. A page never uses them; only the shell does.
- `TkRoundAvatar` `size="xs"` (22px, a navigation icon) and `tone` `tint` / `solid` (the signed-in
  account) / `muted` (still loading).
- `TkMenu` `triggerIcon` turns the trigger into a `TkIconButton`; an item with `selected` is a
  checked radio item in the accent tint (the current language or theme).
- `TkIconLink` is the icon-only link: an `<a>` with the `TkIconButton` look. `TkButton` `floating`
  is the pill on a shadow for the one action that follows the reader ("Back to top").

### 6.73 Table rows, product lines, image slots, chart cards and steps (ADR-169 phase 5, commerce pages)

Parts the commerce pages (Ads, Inventory, Shop analytics, bad reviews, customer-service
performance, billing) share. Design Lab section 30.

- **Table rows** (`TableRows.tsx`, `styles/table-rows.css`), all inside a `TkTableFrame`:
  `TkTableToggle` (a turning chevron and the row's identity, `aria-expanded`), `TkTableGroupRow`
  (a heading row that spans the table and folds its group), `TkTableChildRow` (a row under its
  group, with a guide line down the first cell), `TkTableDetailRow` (the expanded detail of a row on
  a quiet tint; `indent` leaves the first column blank), `TkTableMoreRow` (one centred "load more").
  `TkTableFrame` takes `stickyHeader` so a header stays in view while a long list scrolls inside a
  height the page sets.
- **`TkProductLine`** is a product's identity in a table row or work queue: a bordered tile (`media`)
  and the lines beside it. `size="md"` is a 48px tile with a bold two-line title and a quiet meta
  line; `size="sm"` is a 32px tile with the SKU, a count and a name. The lines are elements the
  product code renders (a `TkPrivate`, a `strong`) with the `tkProductLineText` classes. For a
  product shown on its own use `TkProductCard`; inside another record `TkProductSummary`.
- **`TkImageSlot`** is where a seller's own picture appears: `status` is `empty`, `loading`,
  `loaded` or `failed`. `size="fill"` takes its parent's size and `size="thumb"` is a 48px square; both show a quiet outline until the
  picture is there; `size="lg"` is a framed 96px preview that says the state in words (a failed
  load is tinted warning).
- **`TkChartKey`** is a series key in a legend (swatch and a name cut with an ellipsis);
  **`TkChartTooltip`** is the card a chart shows on a point (title and one `label` / `value` row per
  series). Both live in `Chart.tsx`. The chart axis text and grid lines of every Recharts chart in
  the Panel take their colour and size from `styles/chart.css`, not from a page stylesheet.
- **`TkNumberedStep`** is one instruction of a short hand-off in a dialog ("1  Open the link");
  **`TkLinkBox`** is the address the seller opens or copies, in a quiet mono box with an `actions`
  row. The steps of a wizard stay `TkStepRail`.
- **`TkAccessCard`** is what a seller's paid service looks like in a record: the title with its
  state as badges, the facts as small label and value tiles, a sentence and the buttons. `variant`
  `card` (default) is a bordered card; `inline` is a left-edged strip in the warning tone for an
  offer inside another record. **`TkQrImage`** is a payment QR code, black on a tile that stays white
  in every theme, with a same-sized quiet box (`placeholder`) until it is there.
- **`TkTurnChevron`** is the arrow of anything that opens in place: it points right when closed,
  down when open, and turns between them. `TkTableToggle` and a "more filters" button use it.
  **`TkWorkspaceFilterBand`** is the second, quieter row of filters under a `TkWorkspaceBar`; put it
  in a `TkCollapsible` so it opens in place.
- `TkStack` `divided` puts a hairline between its children (a list of groups). `TkText` `wrap` lets
  a long message break anywhere inside a no-wrap cell. `TkFormActionRow` takes the class
  `tk-v1-form-action-row-wrap` when its fields should wrap onto more lines.

### 6.74 Row list, lane timeline and side drawer (ADR-169 phase 4, affiliate pages)

Parts the creator list and the creator and collaboration dialogs share. Design Lab section 31.

- **`TkRowList`, `TkRowListHeader`, `TkRowListRow`** (`RowList.tsx`, `styles/row-list.css`): records
  laid out as rows of columns under one header band. The part owns the surface, the header band
  (quiet 13px semibold labels, one line each), the divider between rows and, with `interactive`,
  the pointer cursor, the hover fill and the focus ring of a row that opens its record. The page
  places the columns: it gives the header and every row the same `grid-template-columns`. Use it
  when each record has several short facts and opens a dialog (the creator list); use
  `TkTableFrame` for a table the seller scans by column and `TkRecordCard` for a stack of cards.
- **`TkLaneTimeline`, `TkLaneRow`, `TkLaneLegend`** (`Timeline.tsx`, `styles/timeline.css`): the
  history of one relationship. The creator's events hang left of a centre spine, staff and AI
  events right, system and platform records centred (`lane` `creator`, `operator`, `system`). A
  row is a dot on the spine, a quiet `meta` line (who, when) and the event in a card tinted by its
  lane (green, accent, dashed neutral). `TkLaneLegend` is the sticky lane names above the rows,
  hidden from assistive technology because every event names who did it. `TkTimelineGap` between
  rows says how much time passed. Below 820px the lanes collapse to one rail. A single list of
  events is `TkTimeline`.
- **`TkSideDrawer`** (`SideDrawer.tsx`, `styles/side-drawer.css`): an editor that covers the
  trailing edge of the dialog it belongs to, at most 440px wide: a raised `TkPanel` of a
  `TkPanelHeader` (title, close button) and one scrolling `TkPanelBody`. It is placed absolutely
  against the nearest positioned ancestor and is not a modal of its own; the dialog keeps the focus
  trap. A drawer in the viewport corner is `TkCornerDrawer`.
- `TkDisclosureTrigger` carries the "show details" toggle of an agenda card and `TkDisclosure`
  `count` the proposal-history toggle; `TkInset` `dashed` the empty and error states of an agenda
  entity; `TkField` the contact inputs; `TkBadge` the contact-ready chips.

### 6.75 Swatch picker and shop-table rows (ADR-169 phase 5, settings and shops)

`TkSwatchPicker` (`SwatchPicker.tsx`, `styles/swatch-picker.css`) is a choice of one colour as a row
of 28px round swatches: the accent colour in Settings. It is a radio group named by `label`; each
`option` (`value`, `label`, `tone`) is a radio named by its colour, and `tone` selects the
`--tk-v1-accent-*` gradient. The chosen swatch carries the selection ring, so the choice is never
colour alone. `disabled` disables the whole group. For a choice between words use `TkSegmentedField`,
for options that need a sentence `TkChoiceCards`. `TkInset` forwards `ref`, for a box that code scrolls
(the diagnostics log). Design Lab section 32.

Shop-table rows extend 6.73: `TkTableSummaryRow` is a group row that is a row of the table (the
collection's toggle and count in the first cell, an aggregate such as "2/3 authorised" in each other
column); `TkTableSpacerRow colSpan` is the 8px gap between two groups; `TkInteractiveTableRow child`
is a clickable row under its group with the guide line of `TkTableChildRow`; `TkTableSortLabel`
is a column title with the sort arrow (the `th` carries `aria-sort`).

### 6.76 Billing tiles (`TkFactTile`, `TkActionZone`, `TkActionTile`, `TkNestedGroup`, ADR-169 phase 5)

Parts of the billing page and its dialogs (`Tiles.tsx`, `styles/tiles.css`), Design Lab section 32.

- **`TkFactTile`** `label`, `value`: one fact as a quiet tile, the label (12px muted) over the value
  (13px medium); an empty value shows "-". The page lays tiles on its own auto-fit grid.
- **`TkActionZone`** `tone` (`accent` default, `danger`), `title`, `description`, `action`: a tinted
  band in a dialog that offers one action with its explanation ("Extend the plan", "Cancel the
  subscription"). Text left, button right; under 480px the button drops below.
- **`TkActionTile`** `active`, `onActivate`: a tile that opens something when pressed (a shop's
  service with its badge and dates). A `div role="button"` that can hold badges; Enter and Space
  activate it. `active` tints it accent.
- **`TkNestedGroup`**: rows that belong to the row above, set in 32px under a guide line (the shops of
  a collection). For a table use `TkTableChildRow`.

Inside a panel the billing page also uses `TkFormGroup headingLevel={3}` for its titled sections,
`TkInset` for a usage allowance (a `TkProgress` inside), `TkChoiceCards` for plan choice and
`TkSegmentedField` for the payment method.

### 6.77 Design Lab chrome (`styles/design-lab.css`, ADR-169 phase 6)

The Design Lab (`pages/design-system/`) shows the system itself, so the look of its own frames is a
Design System concern. `styles/design-lab.css` holds it: page canvas and type, the hero and its signal
line, section numbers and headings, the section nav, the reference plane and layer samples, colour
swatches, type and radius samples, the navigation prototype (toolbar, shell, sidebar, brand, canvas,
principles), the specimen tables (contract, operational), rule cards and the workbench frame. The
classes are `.tk-design-lab-*`; the page sheet `DesignSystemPage.css` carries only their placement
(grids, gaps, sizes, scroll) under the same names, like any feature stylesheet.

Rules for new specimens: a frame that needs a colour, border, radius, shadow or type is added to
`design-lab.css` with tokens only (swatches use a modifier class, never an inline colour); a frame that
only places parts stays in `DesignSystemPage.css`. A specimen that wants a look the system already has
uses the part, not a copy. The Lab names no `.tk-v1-*` class in the page sheet: to space a part, give it
a `tk-design-lab-*` class through its `className` prop.

### 6.78 Guide image (`TkGuideImage`)

A screenshot that shows the seller where to click on another site, for example the account-type choice
on TikTok's authorize page. `src`, `alt`, `enlargeLabel` and `closeLabel` are worded by the caller.

- The picture sits in a button with a subtle border, `--tk-v1-radius-3` and the surface background. It
  is as wide as its container up to 480px and keeps its own height, so it does not grow in a wide
  dialog. Click, Enter or Space opens it large in `TkImagePreview` (6.66); the button's name and
  tooltip are `enlargeLabel`, never a native `title`.
- Put it under the text it illustrates, inside the `TkAlert` that carries the instruction (in a
  `TkStack gap="sm"`). Redraw the third-party page: show only the labels the seller must find, never a
  raw screenshot with personal data.

## 7. AI interaction patterns

AI state is expressed with a signal system rather than sparkles.

| State                | Visual behavior                                        |
| -------------------- | ------------------------------------------------------ |
| Idle                 | Neutral icon and text                                  |
| Thinking             | Moving signal trace plus explicit label                |
| Acting               | Accent rail, tool/action label, progress if measurable |
| Waiting for approval | Warning containment and clear decision buttons         |
| Complete             | Brief success confirmation, then calm state            |
| Failed               | Error containment, cause, and recovery action          |

The user must always be able to distinguish observation, proposal, approval, execution, and
completion.

## 8. Accessibility

- Meet WCAG 2.2 AA contrast: 4.5:1 text, 3:1 large text and interactive boundaries.
- Every interactive element is keyboard reachable and has a visible focus state.
- Color is never the sole carrier of status.
- Respect reduced motion, increased contrast, and browser zoom to 200%.
- Avoid important information in hover-only UI.
- Validate both English and long translated labels.

## 9. Governance

### Required artifacts

- this specification;
- a Design Lab rendering every primitive, variant, state, density, and theme;
- visual-regression baselines for Light and Dark;
- usage examples and component API tests;
- a migration ledger listing remaining legacy components.

### Change process

1. Add or change a token/component in the Design Lab.
2. Review Light, Dark, compact, default, disabled, error, focus, and loading states.
3. Approve the visual and interaction contract.
4. Implement or update the shared component.
5. Migrate business pages without page-local clones or overrides of shared components.

The binding implementation rules live in `apps/panel/AGENTS.md`. `styles.css` and `tk-v1.css` are
import-only cascade manifests. Design System contracts are owned by the responsibility files under
`design-system/styles/`; product styling is colocated and scoped to its component or feature.
`pnpm css:check` rejects CSS rules with no live caller, and the architecture guard prevents either
manifest or a new monolithic stylesheet from accumulating declarations.

### Feature stylesheets are layout-only

A feature stylesheet may position and size (display, flex/grid, gap, margin, padding, sizing,
position, overflow, container queries); it may not declare colour, background, border, radius,
shadow, font, text styling, opacity, cursor or motion. Needing one means a component contract is
missing: add or extend it here (with README section, test and demo entry) and compose it. The
rule `feature-css-layout-only` enforces this in `pnpm lint` with a decreasing baseline; see
`apps/panel/src/styles/README.md`.

### Prohibited in migrated product code

- raw hex, RGB, shadow, radius, duration, or z-index values;
- page-local clones of shared controls;
- styling through inline `style` props except runtime geometry or data visualization;
- `!important` as normal component composition;
- decorative gradients or glow without a documented semantic role.

## 10. Migration gates

V1 migration proceeds by shared product archetype after Design Lab approval. Page-by-page visual
approval is not required once an archetype is approved; a batch pauses only for information
architecture, interaction-model, or brand-direction decisions.

1. **Foundation:** tokens, typography, focus, density, theme contract.
2. **Primitives:** button, field, tabs, badge, section, card, table, overlay.
3. **Archetypes:** Settings, operational list/workbench, Chat.
4. **Shell:** navigation, command surface, notification and account chrome.
5. **Feature migration:** one workflow family per batch with before/after screenshots.
6. **Enforcement:** lint or architecture checks reject new raw visual values.

Settings and the Affiliate attention workbench are the approved reference archetypes. Settings
defines preference and form composition; the workbench defines dense operational composition.
Feature families now migrate through their shared page frame and primitives, with representative
Light and Dark review at each batch milestone. This is mechanical integration, not page-level
visual design: any requested page-local spacing or control clone is treated as a missing component
contract and resolved in the library first.

### Migration ledger

| Area                                          | Status   | Next gate                                        |
| --------------------------------------------- | -------- | ------------------------------------------------ |
| Foundation tokens and Light/Dark mapping      | Approved | Reuse without page-local visual values           |
| Button, field, choice select, switch, tabs    | Adopted  | Guard against page-local clones                  |
| Alert, loading, empty, badge, status, metrics | Adopted  | Extend only through component contracts          |
| Page frame, header, panel, toolbar, table     | Adopted  | Structural CI guard active                       |
| Popover, menu, modal contract                 | Adopted  | Continue keyboard and collision regression QA    |
| Tooltip and info-tip contract                 | Adopted  | Use the shared portal implementation             |
| Settings                                      | Approved | Reference archetype for preference pages         |
| Affiliate attention workbench                 | Approved | Reference archetype for operational pages        |
| Affiliate shared business-page frame          | Adopted  | Preserve domain-specific dense composites        |
| Commerce operations                           | Adopted  | Representative Light/Dark visual regression      |
| Choice cards, selectable list, master-detail, text area and preview, cluster, text | Adopted | Features compose these; no feature-local clones |
| Remaining product families                    | Adopted  | Continue replacing nonstructural legacy controls |

The chat session tab bar remains an intentional composite exception: it manages closable,
reorderable sessions rather than page navigation. It must keep the shared tokens and accessibility
contract, but it should not be forced into `TkTabs` until a dedicated document-tab primitive is
specified.

### Human reply translation

Customer-service and Affiliate composers share `MessageTranslationPreview` and `useMessageTranslation`: a secondary Translate & send action prepares an editable preview using Desktop's default model. Only explicit confirmation invokes the existing delivery path; cancellation preserves the original draft and attachments. Language decisions live in volatile Panel MST memory and are isolated by account, conversation and reply route. Only already-loaded inbound text is used; no history or Performance query is added. See `apps/desktop/src/messaging/README.md` for the local API and cache policy.

### 6.82 Visually hidden text (`TkVisuallyHidden`, `tkVisuallyHiddenClass`, ADR-169 phase 6)

`TkVisuallyHidden` (`VisuallyHidden.tsx`, `styles/visually-hidden.css`) is text that a screen reader
reads and the eye does not see: the name of an icon-only control, the "Actions" title of a table
column that holds only buttons, the page title of a screen whose header is a graphic. It is 1px,
absolutely positioned and clipped, so it takes no room and keeps its place in the accessibility tree.
`as` is `span` (default), `small`, `div`, `p`, `h1`, `h2` or `h3`; the tag keeps its meaning (a page
title that only a screen reader reads is an `h1`). For an element that is not a `TkVisuallyHidden`
(a file `input` that a button opens, a label that is hidden in one mode) use the class string
`tkVisuallyHiddenClass`. It replaces the global `.sr-only`. Never use it for what nobody should read:
that is the `hidden` attribute. Design Lab section 37.

### 6.83 Page entry and loading screen (`TkPageEnter`, `TkLoadingScreen`, ADR-169 phase 6)

`TkPageEnter` (`Entry.tsx`, `styles/entry.css`) is the wrapper a page-level placeholder sits in so it
fades in the way a page does: opacity only, 250ms, full width. `TkPageFrame` already carries the same
motion (`tkPageEnterClass`), so a page built on it needs no wrapper. The fade is opacity only on
purpose: a `transform` on an element that keeps its final animation state makes it the containing
block of its `position: fixed` children (dropdowns, drawers) in Chromium. `TkLoadingScreen` is the
whole window before the app shell exists: a muted line, or nothing, centred at `min-height: 100vh`,
shown while the app decides what to render and while a page chunk loads. Inside a page, use
`TkEmptyState busy`. Design Lab section 37.

### 6.84 Global banner (`TkGlobalBanner`, `styles/global-banner.css`)

`TkGlobalBanner` (`icon`, `title`, children, `actionLabel`, `onAction`) is the loudest strip of the
shell: a solid accent bar (`--tk-v1-accent`, text `--tk-v1-on-accent`, 13px) across the whole window,
above the sidebar and the page, with the icon, a bold lead plus message, and one button in the
inverted colours. It has `role="status"` and no close button: it is for news every open window must
act on (a new release is out) and stays until the person does. Put it first in
`GlobalBannerStack`. `TkBanner` (6.72) is the quieter, tone-coloured strip for everything else.

### 6.85 Item list groups and reading measure (`TkItemListGroup`, `TkItemList measure`)

A list of records that belong under headings (the changelog's entries by release day) is one
`TkItemListGroup` per heading, each holding a `TkItemList divided`. The group is a `section` named by
its own heading (`h4`, `aria-labelledby`): `title` is the heading text, `aside` a quiet word after it
(the weekday), `trailing` a short run after that (a `TkCountPill` and its words, "3 unread"). Groups
stack 24px apart; a group never draws a surface of its own, so it sits directly in a `TkPanelBody`
(or any padded container). `TkItemList measure` caps each row's line at a readable 760px, for rows
that are prose (a title and one to three sentences); without it a row spans its container. List-page
pattern (6.19) with a grouped feed: `TkPageHeader` · `TkPanel padding="none"` with `TkPanelHeader` ·
`TkFilterBar` · `TkPanelBody` of `TkItemListGroup`s · `TkPanelFooter align="center"` holding one
`TkButton` ("Show earlier") when the feed pages by appending instead of by page number.

### 6.86 Specialist persona (`TkPersonaBadge`, `TkPersonaCard`, `TkPersonaNote`, `styles/persona.css`)

The onboarding speaks through four AI specialists, each a zero-text editorial portrait (256px WebP
under `src/assets/onboarding/personas/`). The portrait ring follows the Dual-Agency Color Rule:
`agency="ai"` (default) AI Teal, `agency="seller"` T Blue. Portraits are decorative (`alt=""`,
`aria-hidden`); the visible name is what a screen reader hears.

- `TkPersonaBadge`: portrait, name, job title and an optional `status` badge in one row; `sm` 28px
  (a drawer hint), `md` 40px (a panel head), `lg` 56px (a hero).
- `TkPersonaCard`: a whole-card toggle (`aria-pressed`) with a 56px portrait, name, title, one
  sentence and an optional status row. A group of them is a goal picker the page names with a
  `role="group"` label; the chosen card gets an AI Teal ring and tint.
- `TkPersonaNote`: the specialist speaking: a 40px portrait beside a tinted note (the assistant
  bubble tint) with at most one action. Used for a guide's next-step hint and a welcome line.

### 6.87 Practice run (`TkSandboxStage`, `TkSandboxStep`, `styles/sandbox.css`)

A zero-setup tryout on sample data: `TkSandboxStage` frames a head row (normally a
`TkPersonaBadge` and a status badge), a column of steps and an optional `aside` (a `TkGuideImage`
of the real screen) that drops under the steps below 960px. `TkSandboxStep` is one step with a
short `label`, an optional `status` badge and content; its left rail says who acts: `input`
neutral (a buyer or creator), `ai` AI Teal (what the AI found), `seller` T Blue (the seller's
decision), `outcome` success (how it ended). Steps appear in order as the seller decides; the page
announces the outcome step with `aria-live="polite"`. Nothing in a stage touches a real shop, and the
header says it is sample data.

### 6.10 Segmented meter

`TkSegmentedMeter` shows one allowance spent in a few named parts (credits by category). The bar is
one SVG whose segments are `rect`s sized by attributes, so it carries no inline style; colours live
in `styles/meter.css` and come from the categorical series `1` (accent), `2` (AI teal) and `3`
(neutral). The bar is a `role="meter"` with `aria-valuetext` supplied by the caller (its children
are presentational to assistive technology), and a legend beside it repeats every segment's label
and value as text, so colour never carries a part alone.

- `total` is what the whole bar stands for; if the segments add up to more, the bar scales to them
  instead of overflowing.
- `state` is `normal`, `warning` or `danger`: it outlines the bar and never replaces the words
  (pair it with a `TkAlert` that says what to do).
- Values are formatted by the caller, in the product language.

### 6.18 Usage card

`TkUsageCard` is a small link card that sums up one allowance: a title ("Credits this month") with
a short fact beside it (the plan's name), a thin `TkSegmentedMeter` and the measure in words under
it ("Used 2,640 / 4,000"). The shell uses it to keep the allowance in view and to lead to the page
that explains it. It is a real link (`href`); a plain click runs `onSelect` (client-side
navigation) and a modified click is the browser's.

- `state` is `normal`, `warning` or `danger`; `warning` and `danger` colour the card's edge and the
  fact, and set the meter's state. The numbers are always printed, so colour never carries the
  state alone.
- `compact` is the meter alone, for a collapsed rail. The link is then named and titled by
  `compactLabel`, which must carry the same numbers the full card prints. The meter's legend is
  never shown inside the card.
- Values are formatted by the caller, in the product language.

### 6.11 Plan row

`TkPlanRow` is a row of a plan or pricing table inside `TkTableFrame`; the frame still owns cell
geometry. `state="current"` tints the row a step stronger than the hover tint, adds an accent edge
and sets `aria-current="true"`; `state="unavailable"` quiets the row's text. A state is never told
by paint alone: the row also says it in a cell (a `TkBadge` for the current plan, a note for an
unavailable level).
