/*
 * NeuraNauts POTD Leaderboard
 * Reads the CtrlZ Google Sheet's first tab directly as CSV.
 * Summary tables keep their sheet order; submission feeds are aggregated
 * and ranked by total points.
 */
const SHEET_URL = "https://docs.google.com/spreadsheets/d/1aFRA-Kwxzyr-ZY6W5RDLGmOATqo3wOdbLgj4s-GZHic/gviz/tq?tqx=out:csv&gid=0";
const START_DATE = new Date("2026-12-22T00:00:00+05:30");
const REFRESH_INTERVAL_MS = 15000;
const TIME_ZONE = "Asia/Kolkata";
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const $ = id => document.getElementById(id);
const els = {
  body: $("leaderboardBody"),
  month: $("monthDisplay"),
  updated: $("lastUpdated"),
  sync: $("syncMessage"),
  solvers: $("solverCount"),
  points: $("pointTotal"),
  leader: $("leaderName"),
  search: $("searchInput"),
  refresh: $("refreshButton"),
  empty: $("emptyState"),
  emptyTitle: $("emptyTitle"),
  emptyMessage: $("emptyMessage")
};

let leaderboardData = [];
let isFetching = false;
let latestError = "";
let dataMode = "sorted";

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function parseCSV(text) {
  const input = String(text).replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < input.length; i++) {
    const character = input[i];
    const next = input[i + 1];

    if (character === '"' && quoted && next === '"') {
      cell += '"';
      i++;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter(values => values.some(value => String(value).trim() !== ""));
}

function getISTDateParts(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric"
  }).formatToParts(date);

  return {
    year: Number(parts.find(part => part.type === "year").value),
    month: Number(parts.find(part => part.type === "month").value),
    day: Number(parts.find(part => part.type === "day").value)
  };
}

function getActiveWindow(now = new Date()) {
  const { year, month } = getISTDateParts(now);
  const startOfMonth = new Date(Date.UTC(year, month - 1, 1) - IST_OFFSET_MS);
  const endOfMonth = new Date(Date.UTC(year, month, 1) - IST_OFFSET_MS - 1);
  const start = startOfMonth < START_DATE ? START_DATE : startOfMonth;
  const label = new Intl.DateTimeFormat("en-IN", {
    timeZone: TIME_ZONE,
    month: "long",
    year: "numeric"
  }).format(now);

  return { start, end: endOfMonth, label };
}

/*
 * Google Forms timestamps usually arrive as DD/MM/YYYY or MM/DD/YYYY.
 * Time-only values inherit the previous valid row's date in IST.
 */
function parseTimestamp(raw, fallbackDate = START_DATE) {
  const value = String(raw ?? "").trim();
  if (!value) return new Date(NaN);

  const timeOnly = value.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(am|pm))?$/i);
  if (timeOnly) {
    let hour = Number(timeOnly[1]);
    const minute = Number(timeOnly[2]);
    const second = Number(timeOnly[3] || "0");
    const meridiem = (timeOnly[4] || "").toLowerCase();

    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;

    const dateParts = getISTDateParts(fallbackDate);
    return new Date(Date.UTC(
      dateParts.year, dateParts.month - 1, dateParts.day, hour, minute, second
    ) - IST_OFFSET_MS);
  }

  const direct = value.includes("/") ? new Date(NaN) : new Date(value);
  if (!Number.isNaN(direct.getTime())) return direct;

  const dateMatch = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?$/i);
  if (dateMatch) {
    const first = Number(dateMatch[1]);
    const secondPart = Number(dateMatch[2]);
    const year = Number(dateMatch[3]);
    const isDayFirst = first > 12 || secondPart > 12 ? first > 12 : true;
    const month = isDayFirst ? secondPart : first;
    const day = isDayFirst ? first : secondPart;
    let hour = Number(dateMatch[4] || "0");
    const minute = Number(dateMatch[5] || "0");
    const seconds = Number(dateMatch[6] || "0");
    const meridiem = (dateMatch[7] || "").toLowerCase();

    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;

    return new Date(Date.UTC(year, month - 1, day, hour, minute, seconds) - IST_OFFSET_MS);
  }

  return new Date(NaN);
}

function formatDate(date, includeSeconds = false) {
  if (!date || Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    ...(includeSeconds ? { second: "2-digit" } : {})
  }).format(date);
}

function getInitials(name) {
  return String(name).trim().split(/\s+/).slice(0, 2)
    .map(part => part[0] || "").join("").toUpperCase();
}

function findColumn(headers, matcher) {
  return headers.findIndex(header => matcher.test(header));
}

function buildStandings(csv) {
  const rows = parseCSV(csv);
  if (!rows.length) throw new Error("The Google Sheet returned no CSV rows.");

  const headers = rows.shift().map(header =>
    header.trim().toLowerCase().replace(/[_-]+/g, " ")
  );

  const timestampIndex = findColumn(headers, /timestamp|submitted at|submission time|^date$|^time$/);
  const latestSubmissionIndex = findColumn(headers, /latest submission|last submission|latest time/);
  const rankIndex = findColumn(headers, /\b(rank|position|place)\b/);
  const nameIndex = findColumn(headers, /\b(name|full name|participant|student|solver|username)\b/);
  const scoreIndex = findColumn(headers, /\b(total points?|points?|total score|score|marks?)\b/);

  if (nameIndex < 0 || scoreIndex < 0) {
    throw new Error("The sheet must contain a Name/Participant column and a Total Points/Score column.");
  }

  const window = getActiveWindow();

  /*
   * A pre-computed standings table is authoritative: keep its exact row
   * order instead of re-sorting or combining rows. An optional Latest
   * Submission column is shown when present.
   */
  if (timestampIndex < 0 || rankIndex >= 0) {
    const standings = [];

    for (const row of rows) {
      const name = String(row[nameIndex] ?? "").replace(/\s+/g, " ").trim();
      const scoreText = String(row[scoreIndex] ?? "").replace(/,/g, "").trim();
      const score = Number(scoreText);
      if (!name || /^(grand total|overall total|total)$/i.test(name)) continue;
      if (scoreText === "" || !Number.isFinite(score)) continue;

      const displayTimeIndex = latestSubmissionIndex >= 0 ? latestSubmissionIndex : timestampIndex;
      const lastTime = displayTimeIndex >= 0
        ? parseTimestamp(row[displayTimeIndex], window.start)
        : new Date(NaN);

      standings.push({
        name,
        key: name.toLocaleLowerCase(),
        totalScore: score,
        lastTime
      });
    }

    return { standings, submissionCount: standings.length, window, mode: "sorted" };
  }

  // Raw submission feeds are still supported for sheets with one row per solve.
  let lastValidDate = window.start;
  const entries = [];

  for (const row of rows) {
    const name = String(row[nameIndex] ?? "").replace(/\s+/g, " ").trim();
    const scoreText = String(row[scoreIndex] ?? "").replace(/,/g, "").trim();
    const score = Number(scoreText);
    const timestamp = parseTimestamp(row[timestampIndex], lastValidDate);

    if (!Number.isNaN(timestamp.getTime())) lastValidDate = timestamp;
    if (!name || scoreText === "" || !Number.isFinite(score) || Number.isNaN(timestamp.getTime())) continue;
    if (timestamp < window.start || timestamp > window.end) continue;

    entries.push({ name, key: name.toLocaleLowerCase(), score, timestamp });
  }

  const players = new Map();
  for (const entry of entries) {
    if (!players.has(entry.key)) {
      players.set(entry.key, {
        name: entry.name,
        totalScore: entry.score,
        lastTime: entry.timestamp
      });
    } else {
      const player = players.get(entry.key);
      player.totalScore += entry.score;
      if (entry.timestamp > player.lastTime) player.lastTime = entry.timestamp;
    }
  }

  const standings = Array.from(players.values());
  standings.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    return a.lastTime - b.lastTime;
  });

  return { standings, submissionCount: entries.length, window, mode: "submissions" };
}

function renderRow(player, index) {
  const rank = index + 1;
  const topClass = rank <= 3 ? " top-" + rank : "";
  const medal = rank === 1 ? "♛" : rank === 2 ? "♜" : rank === 3 ? "♟" : "";
  const medalMarkup = medal
    ? '<span class="rank-medal" aria-hidden="true">' + medal + "</span>"
    : '<span class="rank-medal" aria-hidden="true"></span>';

  return '<tr class="' + topClass.trim() + '">' +
    '<td class="rank-cell"><span class="rank-wrap">' + medalMarkup +
      '<span class="rank-number">' + rank + "</span></span></td>" +
    "<td><div class=\"participant\"><span class=\"avatar\">" + escapeHTML(getInitials(player.name)) +
      '</span><span class="participant-name">' + escapeHTML(player.name) + "</span></div></td>" +
    '<td class="points-cell" style="--w:' + (player.totalScore / (leaderboardData[0].totalScore || 1) * 100) + '%">' + player.totalScore.toLocaleString("en-IN") + "</td>" +
    '<td class="time-cell">' + escapeHTML(formatDate(player.lastTime)) + "</td>" +
    '<td class="row-arrow" aria-hidden="true">→</td></tr>';
}

function render() {
  const query = els.search.value.trim().toLocaleLowerCase();
  const visible = leaderboardData.filter(player => player.name.toLocaleLowerCase().includes(query));
  const totalPoints = leaderboardData.reduce((sum, player) => sum + player.totalScore, 0);

  els.solvers.textContent = leaderboardData.length.toLocaleString("en-IN");
  els.points.textContent = totalPoints.toLocaleString("en-IN");
  els.leader.textContent = leaderboardData[0] ? leaderboardData[0].name : "Awaiting first solve";

  if (!visible.length) {
    els.body.innerHTML = "";
    els.empty.hidden = false;
    if (leaderboardData.length && query) {
      els.emptyTitle.textContent = "No matching participant.";
      els.emptyMessage.textContent = "Try a different name or clear your search to see the full board.";
    } else {
      els.emptyTitle.textContent = latestError ? "The live sheet could not be loaded." : "The leaderboard is warming up.";
      els.emptyMessage.textContent = latestError
        ? "Check that the sheet is shared as Anyone with the link – Viewer and includes Name/Participant and Total Points/Score columns."
        : "No participants are listed in the source sheet yet. Keep an eye on this space.";
    }
    return;
  }

  els.empty.hidden = true;
  els.body.innerHTML = visible.map(player => renderRow(player, leaderboardData.indexOf(player))).join("");
}

async function fetchLeaderboard() {
  if (isFetching) return;
  isFetching = true;
  els.refresh.disabled = true;
  els.refresh.classList.add("is-refreshing");
  els.sync.textContent = "Syncing with the Google Sheet…";

  try {
    const separator = SHEET_URL.includes("?") ? "&" : "?";
    const response = await fetch(SHEET_URL + separator + "_=" + Date.now(), { cache: "no-store" });
    if (!response.ok) throw new Error("Google Sheets returned HTTP " + response.status);

    const csv = await response.text();
    const result = buildStandings(csv);
    leaderboardData = result.standings;
    dataMode = result.mode;
    latestError = "";

    els.month.textContent = result.window.label;
    els.sync.textContent = result.mode === "sorted"
      ? "Up to date · " + result.standings.length.toLocaleString("en-IN") + " participants"
      : "Up to date · " + result.submissionCount.toLocaleString("en-IN") + " valid submissions";
    els.updated.textContent = "Last updated: " + formatDate(new Date(), true) + " IST";
    render();
  } catch (error) {
    console.error("NeuraNauts leaderboard sync failed:", error);
    latestError = error.message || "Unable to load the Google Sheet CSV";
    els.sync.textContent = "Connection issue · retrying automatically";
    els.updated.textContent = "Last updated: " + formatDate(new Date(), true) + " IST";
    render();
  } finally {
    isFetching = false;
    els.refresh.disabled = false;
    els.refresh.classList.remove("is-refreshing");
  }
}

els.month.textContent = getActiveWindow().label;
els.search.addEventListener("input", render);
els.refresh.addEventListener("click", fetchLeaderboard);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") fetchLeaderboard();
});
window.addEventListener("online", fetchLeaderboard);

fetchLeaderboard();
setInterval(fetchLeaderboard, REFRESH_INTERVAL_MS);
