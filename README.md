# PIXEL CLASH ARENA — v2.0 prototype

A browser-based 2.5D-inspired pixel platform fighter prototype using HTML Canvas, Node.js, Express and Socket.IO.

## Included
- Six selectable heroes: Chum, Reja, Alok, Axel, Agus, Asep.
- Three arenas: Rooftop, Moon Grove, Sky Temple.
- VS Bot and Training modes.
- Online room flow for 1v1 and 2v2 using Socket.IO.
- Keyboard and touch controls; landscape prompt on phones.
- Shaded pixel-style fighters, floor shadows, hit particles, health bars and victory overlay.

## Run locally
1. Extract the ZIP.
2. Open the `pixel-clash-rework` folder in VS Code.
3. Open a terminal in that folder.
4. Run `npm.cmd install` (PowerShell on Windows).
5. Run `npm.cmd start`.
6. Open `http://localhost:3000`.

## Online hosting
The project includes a Node.js + Socket.IO server and listens on `0.0.0.0` using `process.env.PORT`, so it can be deployed to a Node.js host that supports WebSockets. After deployment, share the public HTTPS URL with friends. The app is not automatically published by downloading this ZIP; hosting setup and deployment are still required. A free host may sleep when idle, depending on its current plan.

## Prototype limitations
This is an early playable foundation, not a finished commercial game. Online synchronization and hit handling are prototype-level; reconnects, authoritative combat validation, anti-cheat, matchmaking, persistence and production load testing are not implemented. 2v2 lobby/team assignment is present, but team combat balancing and full team victory rules still need refinement. Hero art is drawn procedurally in canvas and is not yet a set of final hand-crafted sprite sheets.
