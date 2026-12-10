const form = document.getElementById("shortenForm");
const input = document.getElementById("urlInput");
const expirySelect = document.getElementById("expirySelect");
const btn = document.getElementById("shortenBtn");
const errorMsg = document.getElementById("errorMsg");
const result = document.getElementById("result");
const shortUrl = document.getElementById("shortUrl");
const expiryNote = document.getElementById("expiryNote");
const copyBtn = document.getElementById("copyBtn");

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
}

function clearMessages() {
  errorMsg.hidden = true;
  errorMsg.textContent = "";
  result.hidden = true;
}

// Quick check in the browser so the user gets instant feedback.
// The server still checks again, because browser checks can be bypassed.
function looksLikeUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessages();

  const url = input.value.trim();
  if (!url) return showError("Please enter a URL.");
  if (!looksLikeUrl(url)) return showError("Enter a full link that starts with http:// or https://");

  const body = { url };
  if (expirySelect.value) body.expiresInDays = Number(expirySelect.value);

  btn.disabled = true; // stop double-clicks from creating two links
  btn.textContent = "Shortening…";

  try {
    const response = await fetch(`${CONFIG.API_URL}/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();

    if (!response.ok) return showError(data.error || "Something went wrong.");

    shortUrl.href = data.short_url;
    shortUrl.textContent = data.short_url; // textContent, never innerHTML, so it can't run code
    expiryNote.textContent = data.expires_at
      ? `Expires ${new Date(data.expires_at).toLocaleDateString()}`
      : "";
    result.hidden = false;
    input.value = "";
  } catch (err) {
    showError("Can't reach the server. Make sure the API is running on port 3000.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Shorten";
  }
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(shortUrl.href);
    copyBtn.textContent = "Copied!";
  } catch {
    // Fallback: select the link text so the user can copy it by hand
    const range = document.createRange();
    range.selectNodeContents(shortUrl);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyBtn.textContent = "Press Cmd+C";
  }
  setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
});
