# NeuraNauts POTD Leaderboard

A responsive Problem of the Day leaderboard for **NeuraNauts**, presented with **CtrlZ Community** branding.

## Live project

- Website: https://neuranauts-leaderboard-by-ctrlz.vercel.app/

## Design and interface

The interface follows a clean, light editorial direction inspired by Aside: generous whitespace, crisp sans-serif typography, a soft sky-blue/aqua pastel gradient hero, restrained borders, and a clear leaderboard table. A theme switch lets visitors choose Light or Dark mode, with their preference saved locally.

## Features

- CtrlZ Community logo and social links.
- Light and dark themes.
- Reads the committed `leaderboard.csv` data file.
- Preserves the source ordering for pre-sorted standings.
- Refreshes the displayed data periodically and when the tab becomes visible.
- Asia/Kolkata time-zone handling, participant search, responsive table, top-three rank treatments, and loading/empty/error states.
- Lightweight vanilla HTML, CSS and JavaScript; no API key, install command or build step required.

## Updating the leaderboard

Replace `leaderboard.csv` with the latest approved standings export, keeping the columns `Timestamp`, `Name`, `POTD`, `Poll`, `Explanation`, and `Score`. Keep rows in the intended leaderboard order (highest score first). Commit the updated CSV to the production branch; the connected Vercel project will deploy the change.

The website reads the repository's CSV snapshot and does not expose a spreadsheet URL or depend on public spreadsheet permissions.

## Run locally

From the project root, run:

    python -m http.server 8000

Then open http://localhost:8000.

## Deploy

The repository is configured for Vercel static hosting. Use the repository root as the Root Directory with no Build or Install command. Pushes to the connected production branch trigger deployments.

## Project structure

- `index.html` — page structure, brand assets and theme control.
- `style.css` — responsive light/dark visual design.
- `script.js` — CSV loading, standings parsing and rendering.
- `leaderboard.csv` — current leaderboard data snapshot.
- `theme.js` — theme switching and local preference persistence.
- `images/` — CtrlZ logo and social media icons.

## CtrlZ Community links

- Instagram: https://www.instagram.com/ctrlz.community/
- X: https://x.com/ctrlz1234
- WhatsApp: https://chat.whatsapp.com/BSXdz7ED716FVBBLQwoffE?mode=wwt
- LinkedIn: https://www.linkedin.com/company/ctrlz-community/posts/

---

Built for the curious minds of **NeuraNauts**. Think. Solve. Repeat.
