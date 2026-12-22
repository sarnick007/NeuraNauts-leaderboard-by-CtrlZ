# NeuraNauts POTD Leaderboard

A responsive, static leaderboard for the **NeuraNauts Problem of the Day (POTD)** challenge. It turns the community's published Google Sheet into a live ranking board with a top-three podium, searchable standings, participant totals and automatic refreshes.

- **Repository:** https://github.com/sarnick007/NeuraNauts-leaderboard-by-CtrlZ
- **Live data source:** [Published NeuraNauts leaderboard sheet (CSV)](https://docs.google.com/spreadsheets/d/e/2PACX-1vRZDC7_zU1q5OmH5DaBADrjb0U0KXR3bDwqyBzYiQtFkVA-VrkrV9VqIO_t-D-ihD-Ikwc8anZ3UV9o/pub?output=csv)

## Features

- Responsive dark interface with a top-three podium and searchable standings.
- Reads the published Google Sheets CSV directly in the browser; no API key or backend required.
- Aggregates scores by participant name (case-insensitive).
- Ranks participants by total points and displays their latest activity when a timestamp is available.
- Refreshes every 30 seconds, when the browser tab becomes active, and when the user clicks Refresh.
- Built with vanilla HTML, CSS and JavaScript. No framework, package manager or build step is required.

## How scoring works

Each valid row in the published CSV contributes its score to that participant's total. Rows with the same participant name (ignoring letter case and extra whitespace) are combined. Participants are sorted by total points in descending order. A timestamp/date column is optional and is used to show the participant's latest activity.

The parser recognises these common column names:

| Field | Recognised headers |
|---|---|
| Participant | Any header containing `Name`, `Participant`, `Student`, `Solver` or `Username` (for example, `Student Name`) |
| Score | Any header containing `Score`, `Point` or `Mark` (for example, `Total Score` or `POTD Points`) |
| Activity time (optional) | `Timestamp`, `Time`, `Date`, `Submitted At`, `Submission Time` |

The sheet must be published to the web as CSV and accessible without signing in. Avoid including private information such as email addresses or phone numbers in the public sheet.

## Google Sheets data source

The site is configured to read the NeuraNauts published CSV feed. Its URL is set in `script.js` as `SHEET_CSV_URL`. To change the data source later, replace that value with the new **Publish to web → CSV** URL.

## Run locally

No installation is required. From the repository root, run:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Deploy on Vercel

This is a static website and does not need a build command.

1. Sign in to [Vercel](https://vercel.com/) and select **Add New → Project**.
2. Import `sarnick007/NeuraNauts-leaderboard-by-CtrlZ` from GitHub.
3. Choose **Other** as the Framework Preset and keep the Root Directory at the repository root.
4. Leave the Build Command and Install Command empty. Use `.` as the Output Directory if Vercel asks for one.
5. Deploy. Connect the Git repository to the Vercel project so pushes to `main` trigger production deployments.

The included `vercel.json` provides minimal static-site configuration. There are no Vercel tokens, service keys or credentials in this repository.

## Project structure

```text
.
├── index.html   # Page structure and metadata
├── style.css    # Responsive dark visual design
├── script.js    # CSV loading, parsing, scoring and rendering
├── vercel.json  # Vercel static-site configuration
└── README.md
```

## Customisation

- Page content and metadata: `index.html`
- Colours, spacing and responsive layout: `style.css`
- CSV URL, column matching, scoring, sorting and refresh interval: `script.js`

---

Built for the curious minds of **NeuraNauts**. Think. Solve. Repeat.
