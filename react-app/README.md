# Trello Mermaid React Power-Up

React + Vite rewrite of the Trello Mermaid renderer. It loads the Trello Power-Up iframe context, reads Mermaid fenced code blocks from the card description, and renders them with pan/zoom controls. Outside Trello, it falls back to a demo description so you can iterate locally.

## Quick start

1. `npm install`
2. `npm run dev` – opens a local dev server with HMR. Without Trello the page renders a demo Mermaid diagram.
3. `npm run build` – produces a static bundle in `dist/` suitable for hosting (e.g., GitHub Pages or the existing Power-Up hosting location).
4. `npm run preview` – preview the production build locally.

## SwiftUI-style preview shortcut

- Open `http://localhost:5173/?preview=1` (or the hosted URL with `?preview=1`) to force a preview with dummy data, without needing Trello. This mirrors a SwiftUI Preview experience and renders multiple sample diagrams (flowchart, sequence, state).

## Using inside Trello

- Point your Power-Up manifest URLs to the built `dist` assets (e.g., `dist/index.html` for the card-back section). The app automatically loads `https://p.trellocdn.com/power-up.min.js` if Trello injects it.
- The card-back section honors `?collapsed=1` in the URL (same as the original implementation) to skip rendering when the iframe is minimized.

## Code highlights

- **React 19 + Vite 7** for a modern, fast build.
- **Mermaid 11** and **svg-pan-zoom** bundled locally (no CDN required by default).
- Graceful demo mode when Trello is not present, so you can build UI without being inside Trello.
