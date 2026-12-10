const { getDb } = require("../db/connection");

const CODE_LENGTH = 6;
const MAX_ATTEMPTS = 5;

// nanoid v5 only ships as an ES module, so load it with a dynamic import.
let nanoidPromise = null;
function getNanoid() {
  if (!nanoidPromise) nanoidPromise = import("nanoid").then((m) => m.nanoid);
  return nanoidPromise;
}

async function createShortUrl(req, res, next) {
  try {
    const nanoid = await getNanoid();
    const url = req.cleanUrl; // already checked by validateUrl middleware
    const now = new Date();
    const expiresAt = req.expiresInDays
      ? new Date(now.getTime() + req.expiresInDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

    const insert = getDb().prepare(`
      INSERT INTO urls (short_code, original_url, created_at, expires_at)
      VALUES (?, ?, ?, ?)
    `);

    // Random codes can collide. If the code is already taken, try a new one.
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const shortCode = nanoid(CODE_LENGTH);
      try {
        insert.run(shortCode, url, now.toISOString(), expiresAt);
        const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
        return res.status(201).json({
          short_url: `${baseUrl}/${shortCode}`,
          short_code: shortCode,
          original_url: url,
          expires_at: expiresAt,
        });
      } catch (err) {
        if (err.code !== "SQLITE_CONSTRAINT_UNIQUE") throw err;
      }
    }
    return res.status(503).json({ error: "Could not create a unique short code, please try again" });
  } catch (err) {
    next(err);
  }
}

module.exports = { createShortUrl };
