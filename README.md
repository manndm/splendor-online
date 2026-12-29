# splendor-online

Online & local Splendor tabletop game powered by PeerJS, externalized into clean HTML, CSS, JS, and reusable assets for GitHub Pages parity.

## Run Locally

Serve the repository over HTTP so `assets/manifest.json` and all media paths match GitHub Pages:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Project Structure

- `index.html` — Minimal markup shell (links to `styles.css`, PeerJS CDN, and `game.js`).
- `styles.css` — Slate-navy tabletop gradients, antique-gold borders, layout, and animations.
- `game.js` — Complete game rules, PeerJS multiplayer, bot AI, animations, and manifest-driven asset rendering with `onerror` fallbacks.
- `assets/manifest.json` — Single manifest mapping all UI badges, gem chips, card backs, card scene art, noble portraits, and player avatars.
- `assets/ui/`, `assets/chips/`, `assets/nobles/`, `assets/cards/backs/`, `assets/cards/art/`, `assets/portraits/` — Reusable external assets. Swap any painterly `.svg` placeholder for a final `.webp` file in `assets/manifest.json` without modifying game logic.
