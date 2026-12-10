const MAX_URL_LENGTH = 2048;
const MAX_EXPIRY_DAYS = 365;

// Runs before createShortUrl. Rejects bad input so it never reaches the database.
function validateUrl(req, res, next) {
  const { url, expiresInDays } = req.body || {};

  if (typeof url !== "string" || !url.trim()) {
    return res.status(400).json({ error: "URL is required" });
  }
  if (url.length > MAX_URL_LENGTH) {
    return res.status(400).json({ error: `URL must be under ${MAX_URL_LENGTH} characters` });
  }

  let parsed;
  try {
    parsed = new URL(url.trim());
  } catch (err) {
    return res.status(400).json({ error: "Invalid URL format" });
  }

  // Only allow real web links. Blocks things like javascript: or file: links
  // that could run code or open local files when someone clicks the short link.
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return res.status(400).json({ error: "Only http and https links are allowed" });
  }

  if (expiresInDays !== undefined && expiresInDays !== null && expiresInDays !== "") {
    const days = Number(expiresInDays);
    if (!Number.isInteger(days) || days < 1 || days > MAX_EXPIRY_DAYS) {
      return res.status(400).json({ error: `expiresInDays must be a whole number from 1 to ${MAX_EXPIRY_DAYS}` });
    }
    req.expiresInDays = days;
  }

  req.cleanUrl = parsed.href; // normalized version of the URL
  next();
}

module.exports = { validateUrl };
