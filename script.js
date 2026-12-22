/*
 * NeuraNauts POTD Leaderboard
 * Reads a public Google Sheets CSV feed. Keep the published sheet read-only.
 */
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRZDC7_zU1q5OmH5DaBADrjb0U0KXR3bDwqyBzYiQtFkVA-VrkrV9VqIO_t-D-ihD-Ikwc8anZ3UV9o/pub?output=csv";
const REFRESH_INTERVAL_MS = 30_000;
const TIME_ZONE = "Asia/Kolkata";

const $ = id => document.getElementById(id);
const els = {
  body: $("leaderboardBody"), podium: $("podium"), month: $("monthDisplay"),
  updated: $("lastUpdated"), active: $("activeSolvers"), points: $("totalPoints"),
  leader: $("currentLeader"), leaderScore: $("leaderScore"), count: $("playerCount"),
  search: $("searchInput"), refresh: $("refreshButton"), empty: $("emptyState")
};
let players = [];
let fetching = false;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function parseCSV(csv) {
  const text = String(csv).replace(/^\uFEFF/, "");
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (ch === '"' && quoted && next === '"') { cell += '"'; i++; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) { row.push(cell); cell = ""; }
    else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(v => String(v).trim() !== ""));
}

function parseDate(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) return parsed;
  const m = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!m) return null;
  let month = Number(m[1]), day = Number(m[2]);
  if (month > 12) [day, month] = [month, day];
  const date = new Date(Number(m[3]), month - 1, day, Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(date) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE
  }).format(date);
}

function aggregateRows(rows) {
  if (!rows.length) return [];
  const headers = rows.shift().map(h => h.trim().toLowerCase().replace(/[_-]+/g, " "));
  const nameIndex = headers.findIndex(h => /^(name|participant|student|solver|username|user name|full name)$/.test(h));
  const scoreIndex = headers.findIndex(h => /^(score|points?|marks?|total points|total score)$/.test(h));
  const timeIndex = headers.findIndex(h => /^(timestamp|time|date|submitted at|submission time)$/.test(h));
  if (nameIndex < 0 || scoreIndex < 0) {
    throw new Error("The published sheet needs a Name/Participant and Score/Points column.");
  }
  const byName = new Map();
  for (const row of rows) {
    const name = String(row[nameIndex] ?? "").replace(/\s+/g, " ").trim();
    const scoreText = String(row[scoreIndex] ?? "").replace(/,/g, "").trim();
    const score = Number(scoreText);
    if (!name || scoreText === "" || !Number.isFinite(score)) continue;
    const date = timeIndex >= 0 ? parseDate(row[timeIndex]) : null;
    const key = name.toLocaleLowerCase();
    if (!byName.has(key)) byName.set(key, { name, score: 0, last: null });
    const player = byName.get(key);
    player.score += score;
    if (date && (!player.last || date > player.last)) player.last = date;
  }
  return [...byName.values()].sort((a, b) => b.score - a.score || (b.last?.getTime() ?? 0) - (a.last?.getTime() ?? 0));
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
}

function renderPodium() {
  const top = players.slice(0, 3);
  const ordered = top.length === 3 ? [top[1], top[0], top[2]] : top;
  const symbols = { 1: "Ⅱ", 2: "♛", 3: "Ⅲ" };
  els.podium.innerHTML = ordered.map(player => {
    const rank = players.indexOf(player) + 1;
    return `<article class="podium-card ${rank === 1 ? "first" : ""}">
      <div class="podium-top"><span>RANK 0${rank}</span><span class="podium-medal">${rank === 1 ? "♛" : rank === 2 ? "Ⅱ" : symbols[3]}</span></div>
      <div><div class="podium-name">${escapeHTML(player.name)}</div><div class="podium-score">${player.score.toLocaleString("en-IN")} POINTS</div></div>
    </article>`;
  }).join("");
}

function render() {
  const query = els.search.value.trim().toLocaleLowerCase();
  const visible = players.filter(p => p.name.toLocaleLowerCase().includes(query));
  els.count.textContent = String(players.length);
  els.active.textContent = players.length.toLocaleString("en-IN");
  els.points.textContent = players.reduce((sum, p) => sum + p.score, 0).toLocaleString("en-IN");
  els.leader.textContent = players[0]?.name ?? "—";
  els.leaderScore.textContent = players[0] ? `${players[0].score.toLocaleString("en-IN")} points earned` : "Waiting for the first solve";
  renderPodium();

  if (!players.length || !visible.length) {
    els.body.innerHTML = "";
    els.empty.hidden = false;
    els.empty.querySelector("h3").textContent = players.length ? "No matching solver." : "The race starts here.";
    els.empty.querySelector("p").textContent = players.length
      ? "Try another name or clear your search."
      : "No scored submissions are available yet. Check that the published sheet contains participant and score columns.";
    return;
  }
  els.empty.hidden = true;
  els.body.innerHTML = visible.map(player => {
    const rank = players.indexOf(player) + 1;
    return `<tr>
      <td class="rank-cell">#${String(rank).padStart(2, "0")}</td>
      <td><div class="participant-cell"><span class="avatar">${escapeHTML(initials(player.name))}</span><span>${escapeHTML(player.name)}</span></div></td>
      <td class="points-cell">${player.score.toLocaleString("en-IN")}</td>
      <td class="time-cell">${escapeHTML(formatDate(player.last))}</td>
    </tr>`;
  }).join("");
}

async function refreshLeaderboard() {
  if (fetching) return;
  fetching = true;
  els.refresh.disabled = true;
  els.refresh.classList.add("is-refreshing");
  try {
    const url = SHEET_CSV_URL + (SHEET_CSV_URL.includes("?") ? "&" : "?") + "_=" + Date.now();
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("Google Sheets HTTP " + response.status);
    const csv = await response.text();
    const freshPlayers = aggregateRows(parseCSV(csv));
    players = freshPlayers;
    render();
    els.updated.textContent = "Last synced: " + formatDate(new Date()) + " IST";
  } catch (error) {
    console.error("Leaderboard refresh failed:", error);
    els.updated.textContent = "Sync failed · check sheet access";
    if (!players.length) {
      els.body.innerHTML = '<tr><td colspan="4" class="loading-cell">Unable to load leaderboard. Please try again.</td></tr>';
    }
  } finally {
    fetching = false;
    els.refresh.disabled = false;
    els.refresh.classList.remove("is-refreshing");
  }
}

els.month.textContent = new Intl.DateTimeFormat("en-IN", {
  month: "long", year: "numeric", timeZone: TIME_ZONE
}).format(new Date());
els.search.addEventListener("input", render);
els.refresh.addEventListener("click", refreshLeaderboard);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") refreshLeaderboard();
});
window.addEventListener("online", refreshLeaderboard);
refreshLeaderboard();
setInterval(refreshLeaderboard, REFRESH_INTERVAL_MS);
