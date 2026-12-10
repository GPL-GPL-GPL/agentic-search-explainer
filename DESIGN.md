# Design

## Theme

**Sonar room.** A dark instrument at night — phosphor-green traces on green-black glass. The 3D scene carries the mood; all reading happens on paper-white cards floating above it. One world, five camera framings ("pages"), never a second diagram.

## Color

OKLCH tokens (hex mirrors used inside the three.js scene):

| Role | Value | Use |
|---|---|---|
| `--bg` | `oklch(0.13 0.015 160)` / `#0B1210` | stage, page background |
| `--paper` | `oklch(0.975 0.004 140)` / `#F2F5F0` | reading cards, node labels |
| `--ink` / `--ink-2` | `oklch(0.23 0.012 160)` / `oklch(0.44 0.012 160)` | body text on paper |
| `--green` | `oklch(0.70 0.150 152)` / `#2FC875` | **the loop** — agent nodes, torus, packets |
| `--green-deep` | `oklch(0.46 0.115 152)` / `#177A4A` | green text/fills on paper, primary buttons (white text) |
| `--green-bright` | `oklch(0.84 0.150 152)` / `#7FEBAF` | green text on dark |
| `--amber` | `oklch(0.80 0.130 80)` / `#E9B44C` | **the answer** — answer node, flash, verdict tags |
| gray | `#6E7D75` / `#8FA096` | **the single pass** — deliberately plain |
| `--rose-deep` | `oklch(0.46 0.13 25)` | quiz "wrong" only |

Color semantics are fixed: green = the agent's loop, gray = the one-pass line, amber = the answer/payoff. Never decorate with them.

## Typography

- **Bricolage Grotesque** — display + body. Weights 400/600/700/800.
- **Spline Sans Mono** — labels, tags, queries, hints. Never body copy.
- Body on paper: 15px/1.6, max 62ch. Captions ≥13px. Contrast ≥4.5:1 everywhere.

## Components

- **Paper card** — radius 14, `--shadow-panel`, padding 20–26. The only reading surface.
- **Tag** — small mono uppercase chip (green/plain/amber) opening a card. One per card, not per section.
- **Dark pill controls** — translucent `--dark-panel` + blur; active state = green tint at 14–16% alpha with `--green-bright` text.
- **Primary button** — `--green-deep` fill, white text.
- **3D vocabulary** — AI node: green icosahedron + wireframe cage + glow. Plain node: matte gray sphere. IO node: paper box. Answer: amber octahedron. Packets: paper/green/amber cards flowing along tubes. Labels: canvas-sprite paper chips (drawn 2×, `document.fonts.ready` first).

## Motion

- Ease: `cubic-bezier(.19,1,.22,1)`; UI transitions 300–450ms; no bounce.
- Scene motion is semantic: a packet = a retrieval, an orbit = a reasoning pass, the periodic DECIDE→ANSWER exit + amber flash = "enough".
- `prefers-reduced-motion` or no WebGL → full static story (stacked sections + SVG diagram), same content.

## Layout

- **Reading pane + workspace.** Left: a solid paper article column (`--col-w: min(46vw, 680px)`) scrolling normally. Right: the fixed 3D stage; `camera.setViewOffset` shifts the composition into the uncovered half.
- Scroll drives the stage: each `section[data-scene]` maps to a camera preset + world mode + chip spawns via IntersectionObserver (rootMargin −42%).
- Stage chrome: reset/motion buttons top-right, legend + hint bottom-right, node inspector card fixed top-right.
- ≤900px: stage pins to the top 42vh **above** the article (z-index 15); article scrolls beneath it; hint/legend hidden.
- Static mode (reduced-motion, no WebGL, or skip link): stage hidden, article centers at 760px, SVG diagram unhides, stage-referencing copy swaps via `data-static` / `data-static-hide`.
