const statusEl = document.getElementById("status");
const table = document.getElementById("topTable");
const tbody = document.getElementById("topBody");

async function getJson(path) {
  const response = await fetch(`${CONFIG.ANALYTICS_URL}${path}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

// Builds each row with textContent instead of innerHTML.
// Before, a URL containing HTML or a <script> tag would run on this page (XSS).
function renderRows(rows) {
  tbody.replaceChildren();
  rows.forEach((row) => {
    const tr = document.createElement("tr");

    const codeCell = document.createElement("td");
    const link = document.createElement("a");
    link.href = `${CONFIG.API_URL}/${encodeURIComponent(row.short_code)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = row.short_code;
    codeCell.appendChild(link);

    const urlCell = document.createElement("td");
    urlCell.className = "url-cell";
    urlCell.textContent = row.original_url;
    urlCell.title = row.original_url;

    const clicksCell = document.createElement("td");
    clicksCell.className = "num";
    clicksCell.textContent = row.click_count;

    tr.append(codeCell, urlCell, clicksCell);
    tbody.appendChild(tr);
  });
}

async function loadDashboard() {
  statusEl.textContent = "Loading…";
  try {
    // Load both endpoints at the same time instead of one after the other
    const [summary, top] = await Promise.all([
      getJson("/analytics/summary"),
      getJson("/analytics/top"),
    ]);

    document.getElementById("totalUrls").textContent = summary.total_urls;
    document.getElementById("totalClicks").textContent = summary.total_clicks;
    document.getElementById("recentClicks").textContent = summary.clicks_last_24h;

    if (top.length === 0) {
      table.hidden = true;
      statusEl.textContent = "No links yet. Shorten one to see it here.";
      return;
    }
    renderRows(top);
    table.hidden = false;
    statusEl.textContent = "";
  } catch (err) {
    table.hidden = true;
    statusEl.textContent = "Can't load analytics. Make sure the analytics service is running on port 5001.";
  }
}

document.getElementById("refreshBtn").addEventListener("click", loadDashboard);
loadDashboard();
