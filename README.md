OMEGABLOX STAGE 2 — UNIQUE PLAYABLE EXPERIENCES

WHAT THIS UPDATE DOES
- Replaces the one shared Stage 1 movement demo with eight separate game pages.
- Adds unique objectives and game logic for Skybound Obby, City Life RP, Pet World,
  Neon Rush, Wild Island, Dungeon Quest, Tower of Trials, and Ocean Life.
- Keeps your existing homepage, catalog, CSS, and games.js unchanged.
- Updates app.js so each Play button opens its matching games/<id>/index.html page.

HOW TO INSTALL USING GITHUB ON A CHROMEBOOK
1. Open https://github.com/Kyntric-GIT/OmegaBlox
2. Open app.js, click the pencil (Edit), replace ALL its contents with the app.js
   from this Stage 2 package, then Commit changes.
3. Return to the repository Code page. Choose Add file -> Upload files.
4. Open the games folder from this package and upload its contents while keeping
   the folder structure exactly like this:
      games/runtime.js
      games/game.css
      games/skybound/index.html
      games/city-life/index.html
      games/pet-world/index.html
      games/neon-rush/index.html
      games/wild-island/index.html
      games/dungeon-quest/index.html
      games/obby-tower/index.html
      games/ocean-life/index.html
   GitHub's upload page accepts folders dragged into the file area. If your
   Chromebook's file picker does not preserve folders, upload each folder's
   files by opening the matching folder path in GitHub and using Add file.
5. Commit the uploaded files to main.
6. Wait for GitHub Pages to update, then reload OmegaBlox.

IMPORTANT
- Do not replace index.html, style.css, or games.js for this update.
- This is a set of original, small browser games, not the Roblox client or a
  multiplayer game service.
- Scores are temporary for the current play session. Accounts, cloud saves,
  creator publishing, multiplayer, and OmegaBlox Studio are later-stage work.
- Controls: WASD or arrow keys. Space or Up jumps in platform games. R restarts.
