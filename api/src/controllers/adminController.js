const crypto = require("crypto");
const { getDb } = require("../db/connection");

// Compares keys in constant time, so an attacker can't guess the key
// one character at a time by measuring how long the check takes.
function keysMatch(given, expected) {
  const a = Buffer.from(String(given));
  const b = Buffer.from(String(expected));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function listUrls(req, res, next) {
  try {
    const expected = process.env.ADMIN_API_KEY;
    // Fail closed: if no key is configured, nobody gets in.
    // Before, a missing key meant undefined === undefined, so anyone could get in.
    if (!expected) {
      return res.status(503).json({ error: "Admin access is not configured" });
    }
    const given = req.get("x-api-key");
    if (!given || !keysMatch(given, expected)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const rows = getDb()
      .prepare(`
        SELECT u.short_code, u.original_url, u.created_at, u.expires_at,
               COUNT(c.id) AS click_count
        FROM urls u
        LEFT JOIN clicks c ON c.short_code = u.short_code
        GROUP BY u.id
        ORDER BY u.created_at DESC
      `)
      .all();
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { listUrls };
