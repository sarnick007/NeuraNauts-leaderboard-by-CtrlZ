# NeuraNauts POTD Leaderboard

A responsive, monthly Problem of the Day leaderboard for **NeuraNauts**, presented with **CtrlZ Community** branding. It reads the CtrlZ Google Sheet directly, reflects the order of a pre-sorted standings table, and refreshes automatically.

## Live project

- Website: https://neuranauts-leaderboard-by-ctrlz.vercel.app/
- Data source: [CtrlZ NeuraNauts Google Sheet](https://docs.google.com/spreadsheets/d/1aFRA-Kwxzyr-ZY6W5RDLGmOATqo3wOdbLgj4s-GZHic/edit?gid=0#gid=0)
- CSV endpoint: the first tab (`gid=0`) is fetched using Google's CSV export endpoint.

## Design and interface

The interface follows a clean, light editorial direction inspired by Aside: generous whitespace, crisp sans-serif typography, a soft sky-blue/aqua pastel gradient hero, restrained borders, and a clear leaderboard table. A theme switch in the header lets visitors choose Light or Dark mode. Their choice is saved in local storage and restored on their next visit.

The implementation stays lightweight with vanilla HTML, CSS and JavaScript. The static leaderboard does not need a React build, charting dependency or server-side database.

## Features

- CtrlZ Community logo and clickable Instagram, X, WhatsApp and LinkedIn links.
- Light theme by default, plus persistent dark theme toggle.
- Direct Google Sheets CSV fetch, refreshed every 15 seconds and when the tab becomes visible or the browser reconnects.
- Pre-sorted standings tables retain the exact row order from the sheet.
- Raw submission feeds are also supported: monthly points are aggregated per participant (case-insensitive), then ranked by total points and earliest submission time for tied scores.
- Asia/Kolkata time-zone handling, participant search, responsive table scrolling, top-three rank treatments, and loading/empty/error states.
- Vanilla HTML, CSS and JavaScript. No API key, install command or build step required.

## Google Sheets access and format

The spreadsheet must be viewable by the public website. Set **General access** to **Anyone with the link** and the role to **Viewer**. Do not grant Editor access to the public.

For a pre-computed standings table, include a participant column such as `Name` or `Participant`, and a score column such as `Total Points` or `Score`. The website preserves the rows' existing order, so keep the sheet sorted in the order you want visitors to see.

An optional `Latest Submission` column is displayed when present. If the tab instead contains one row per submission, include `Timestamp`, `Name` and `Score`; the website aggregates monthly scores in IST.

The leaderboard window starts on **22 December 2026** for the initial month. From the following month onward, raw submission feeds reset at the start of each calendar month in IST.

## Run locally

From the project root, run:

    python -m http.server 8000

Then open http://localhost:8000.

## Deploy

The repository is configured for Vercel static hosting. Import this repository using the **Other** framework preset, repository root as the Root Directory, and no Build or Install command. Pushes to the connected production branch trigger new deployments.

## Project structure

- index.html — page structure, brand assets and theme control.
- style.css — responsive light/dark visual design.
- script.js — Google Sheets CSV fetch, standings parsing, sorting and rendering.
- theme.js — accessible theme switching and local preference persistence.
- images/ — CtrlZ logo and social media icons.
- vercel.json — static-site configuration.

## CtrlZ Community links

- Instagram: https://www.instagram.com/ctrlz.community/
- X: https://x.com/ctrlz1234
- WhatsApp: https://chat.whatsapp.com/BSXdz7ED716FVBBLQwoffE?mode=wwt
- LinkedIn: https://www.linkedin.com/company/ctrlz-community/posts/

---

Built for the curious minds of **NeuraNauts**. Think. Solve. Repeat.
