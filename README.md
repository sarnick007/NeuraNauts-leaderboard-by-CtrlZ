# NeuraNauts POTD Leaderboard

A responsive, monthly Problem of the Day leaderboard for **NeuraNauts**, presented with **CtrlZ Community** branding. The site reads the published Google Sheets CSV, combines each participant's points, ranks the current month's submissions and refreshes automatically.

## Live project

- Website: https://neuranauts-leaderboard-by-ctrlz.vercel.app/
- Repository: https://github.com/sarnick007/NeuraNauts-leaderboard-by-CtrlZ
- Data source: [Published Google Sheets CSV](https://docs.google.com/spreadsheets/d/e/2PACX-1vRZDC7_zU1q5OmH5DaBADrjb0U0KXR3bDwqyBzYiQtFkVA-VrkrV9VqIO_t-D-ihD-Ikwc8anZ3UV9o/pub?output=csv)

## Features

- Dribbble-inspired dark teal leaderboard presentation with a soft mint outer background.
- CtrlZ Community logo and clickable Instagram, X, WhatsApp and LinkedIn links.
- Live Google Sheets CSV fetch, refreshed every 15 seconds and when the tab becomes visible or the browser reconnects.
- Monthly standings using the Asia/Kolkata time zone.
- Scores aggregated per participant (case-insensitive), sorted by total points and then earliest latest-submission time.
- Search, responsive horizontal table scrolling, top-three styling, and loading/empty/error states.
- Vanilla HTML, CSS and JavaScript. No build step, API key or server-side database required.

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

From the project root, run a local static server:

    python -m http.server 8000

Then open http://localhost:8000.

## Deploy

The repository is configured for Vercel static hosting. Import this repository into Vercel with the **Other** framework preset, repository root as the Root Directory, and no Build or Install command. A push to the connected production branch will trigger a new deployment.

## Project structure

- index.html — page structure and branding.
- style.css — responsive visual design.
- script.js — published CSV fetch, monthly scoring, sorting and rendering.
- images/ — CtrlZ logo and social media icons copied from the original public CtrlZ leaderboard repository.
- vercel.json — static-site configuration.

## CtrlZ Community links

- Instagram: https://www.instagram.com/ctrlz.community/
- X: https://x.com/ctrlz1234
- WhatsApp: https://chat.whatsapp.com/BSXdz7ED716FVBBLQwoffE?mode=wwt
- LinkedIn: https://www.linkedin.com/company/ctrlz-community/posts/

---

Built for the curious minds of **NeuraNauts**. Think. Solve. Repeat.