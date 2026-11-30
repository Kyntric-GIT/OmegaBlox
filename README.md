# OmegaBlox — Stage 1

A browser-only Roblox-inspired gaming platform foundation.

## Included
- Responsive homepage and sidebar navigation
- Searchable game catalog with genre filters and sorting
- Game detail pages
- Favorites and recently played lists saved in browser localStorage
- Demo profile display name
- Small built-in keyboard movement demo to test the Play flow
- Sample game catalog

## Run locally
Open `index.html` in a modern browser. For best results, use GitHub Pages or a local static web server. No build step or software installation is required.

## Publish with GitHub Pages
1. Create a new GitHub repository named `OmegaBlox`.
2. Upload **all four files** (`index.html`, `style.css`, `games.js`, `app.js`) and this README to the repository root.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish, then open the URL shown in Settings → Pages.

## Important implementation notes
This is Stage 1, not a complete Roblox replacement. The current game entries are sample listings; the built-in player is a small browser demo. The profile, favorites, and history are stored only in the current browser. There is no real account authentication, cloud database, creator publishing, marketplace checkout, chat, or live multiplayer yet.

The external thumbnail and font assets use public HTTPS services, so those visuals need an internet connection. The core site files are static and can be hosted on GitHub Pages.
