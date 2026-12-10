# Agentic search explainer

A single-page interactive explainer of how AI assistants answer a question by searching, reading and deciding whether they have enough to answer: the judgment loop. A scrolling article on the left tells the story. A live Three.js model on the right shows a question node and an answer node joined two ways, by a single retrieval pass and by the search, read and decide loop, and follows the reader's position in the article. The article draws three consequences for search visibility: query fan-out, fetchability and citations. It is written for SEO strategists and account teams.

Live page: https://gpl-gpl-gpl.github.io/agentic-search-explainer/

![The explainer: the article on the left, the live model on the right](docs/screenshot.png)

## What it does

- Seven article sections, each bound to a scene of the model: the question, the loop, the single-pass contrast, query fan-out, fetchability, citation, and a closing drill.
- A side-by-side run for three example questions. "Run both" streams a single-pass transcript next to a multi-pass agent transcript (search, read, fetch and planning steps, grouped by pass, with a tool-call count) and pulses the matching nodes in the model.
- Query fan-out: for each of three seed questions, eight sub-queries fly out of the question node and orbit the loop.
- Fetch and citation scenes: labelled chips show a readable page settling by the Read node while a gated page fades, and one cited source staying lit by the answer while two weaker candidates fade.
- A four-scenario quiz, "would the agent cite this page?", with feedback on each answer and a final score.
- A node inspector: hovering a node shows a card describing that step and its inputs and outputs, and clicking pins it.
- Three views of the same diagram. 3D Bold labels only the nodes the current section is about and dims the rest; 3D Full labels every node; 2D Flat replaces the model with an SVG schematic whose highlights follow the sections.
- Orbit and zoom within limited angles, a Reset view button, a Motion toggle and a scroll progress bar.

## How it works

- Everything is in `index.html`: inline CSS and one ES module. Three.js 0.160.0 and its `OrbitControls` addon load through an import map from jsDelivr; Bricolage Grotesque and Spline Sans Mono load from Google Fonts.
- The model is built from primitives. Agent steps are icosahedra with wireframe cages and additive-blended glow shells, the answer is an octahedron, the question a box and the single retrieval a sphere. The loop is a torus, the single pass a tube along a Catmull-Rom curve, and the entry and exit are quadratic Bezier tubes. Small packet meshes travel these curves with `getPointAt` and turn to face the camera; a periodic Decide-to-Answer exit ends in an expanding ring flash.
- Scroll drives the scene. On each scroll frame the active section is the last one whose top has passed 55% of the viewport height. Its scene sets target opacities and loop speed for the two paths, spawns any text chips, and moves the camera and orbit target toward a preset by interpolating a little each frame.
- `camera.setViewOffset` shifts the projection so the model sits in the part of the window the article column does not cover.
- Node labels are HTML elements positioned every frame by projecting each node's position to screen space; a label hides when it would fall behind the article column. Fan-out and demo chips are canvas-drawn textures on `THREE.Sprite` objects.
- A `Raycaster` against the node meshes handles hover and click. The render loop skips drawing while the tab is hidden and while the 2D view is shown.
- Static mode hides the stage, centers the article, shows an inline SVG diagram, and rewrites copy that refers to the model through `data-static` and `data-static-hide` attributes. It starts when `prefers-reduced-motion` is set, when WebGL is unavailable, when the model fails to start (for example when the CDN cannot be reached), or from the "Skip the 3D model" link.
- At 900 px wide and below, the model pins to the top 42% of the viewport above the article.
- `PRODUCT.md` and `DESIGN.md` record the audience, the design principles, the color semantics (green for the loop, gray for the single pass, amber for the answer), the type choices and the layout rules.

## Run it

There is no build step and nothing to install. Open `index.html` in a desktop browser with WebGL. The page loads Three.js and its fonts from CDNs, so it needs network access; without it the page falls back to the static article.

## Screenshots

There are no automated tests. `tools/shoot.mjs` captures a PNG of the page for visual review:

```
node tools/shoot.mjs <url> <out.png> [scrollToSelector] [preScript] [width] [height]
```

It starts headless Chrome with SwiftShader WebGL and a temporary profile, drives it over the Chrome DevTools Protocol using Node's built-in `fetch` and `WebSocket` (Node 22 or later), and waits seven seconds for CDN modules and fonts. It then optionally scrolls to a selector such as `#s4` (the fan-out section) and waits for the camera move, optionally evaluates a script, and writes the screenshot. The default size is 1600 by 900. Files written under `shots/` are ignored by git.

## Status and limits

- The transcripts, fan-out queries and quiz are scripted. The page calls no model, search engine or other service apart from the CDNs.
- The example questions, prices and scenarios are illustrative, not sourced data.
- Nodes can be inspected only with a pointer; there is no keyboard path to the node cards. Escape closes an open card.
- The 2D view animates only its section highlights.
- The narrow-screen layout works, but the view tabs and controls are tight on phones.
- `tools/shoot.mjs` launches Chrome from its default Windows install path and does not delete the temporary profile it creates.
