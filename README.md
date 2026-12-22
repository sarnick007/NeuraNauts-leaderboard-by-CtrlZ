# NeuraNauts POTD Leaderboard

A responsive, monthly Problem of the Day leaderboard for **NeuraNauts**, presented with **CtrlZ Community** branding. It reads the published Google Sheets CSV, combines each participant's points, ranks the current month's submissions and refreshes automatically.

## Live project

- Website: https://neuranauts-leaderboard-by-ctrlz.vercel.app/
- Repository: https://github.com/sarnick007/NeuraNauts-leaderboard-by-CtrlZ
- Data source: [Published Google Sheets CSV](https://docs.google.com/spreadsheets/d/e/2PACX-1vRZDC7_zU1q5OmH5DaBADrjb0U0KXR3bDwqyBzYiQtFkVA-VrkrV9VqIO_t-D-ihD-Ikwc8anZ3UV9o/pub?output=csv)

## Design and interface

The interface follows a clean, light editorial direction inspired by Aside: generous whitespace, crisp sans-serif typography, a soft sky-blue/aqua pastel gradient hero, restrained borders, and a clear leaderboard table. A theme switch in the header lets visitors choose Light or Dark mode. Their choice is saved in local storage and restored on their next visit.

The implementation stays lightweight with vanilla HTML, CSS and JavaScript. The static leaderboard does not need a React build, charting dependency or server-side database.

## Features

- CtrlZ Community logo and clickable Instagram, X, WhatsApp and LinkedIn links.
- Light theme by default, plus persistent dark theme toggle.
- Live Google Sheets CSV fetch, refreshed every 15 seconds and when the tab becomes visible or the browser reconnects.
- Monthly standings using the Asia/Kolkata time zone.
- Scores aggregated per participant (case-insensitive), sorted by total points and then earliest submission time for tied scores.
- Participant search, responsive table scrolling, top-three rank treatments, and loading/empty/error states.
- Vanilla HTML, CSS and JavaScript. No API key, install command or build step required.

## Google Sheets format

The published CSV must include these columns:

| Required field | Example header |
|---|---|
| Submission time | Timestamp |
| Participant name | Name |
| Points earned | Score |

Google Forms-style time-only values are interpreted using the previous row's date in IST. Standard timestamp strings are also accepted. The site ignores invalid rows and submissions outside the active monthly window.

The leaderboard window starts on **22 December 2026** for the initial month. From the following month onward, the window resets at the start of each calendar month in IST.

## Run locally

From the project root, run:

    python -m http.server 8000

Then open http://localhost:8000.

## Deploy

The repository is configured for Vercel static hosting. Import this repository using the **Other** framework preset, repository root as the Root Directory, and no Build or Install command. Pushes to the connected production branch trigger new deployments.

## Project structure

- index.html — page structure, brand assets and theme control.
- style.css — responsive light/dark visual design.
- script.js — published CSV fetch, monthly scoring, sorting and rendering.
- theme.js — accessible theme switching and local preference persistence.
- images/ — CtrlZ logo and social media icons copied from the original public CtrlZ leaderboard repository.
- vercel.json — static-site configuration.

## CtrlZ Community links

- Instagram: https://www.instagram.com/ctrlz.community/
- X: https://x.com/ctrlz1234
- WhatsApp: https://chat.whatsapp.com/BSXdz7ED716FVBBLQwoffE?mode=wwt
- LinkedIn: https://www.linkedin.com/company/ctrlz-community/posts/

---

Built for the curious minds of **NeuraNauts**. Think. Solve. Repeat.