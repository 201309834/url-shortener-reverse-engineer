const { getDb } = require("../db/connection");
const { logClick } = require("./clickController");

// nanoid codes only use these characters. Anything else can't be a real code.
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;

function redirectToUrl(req, res, next) {
  try {
    const code = req.params.code;
    if (!CODE_PATTERN.test(code)) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    // Select expires_at too. Before, only original_url was selected,
    // so the expiration check below could never work.
    const row = getDb()
      .prepare("SELECT original_url, expires_at FROM urls WHERE short_code = ?")
      .get(code);

    if (!row) {
      return res.status(404).json({ error: "Short URL not found" });
    }
    if (row.expires_at && new Date(row.expires_at) < new Date()) {
      return res.status(410).json({ error: "This link has expired" }); // 410 = Gone
    }

    try {
      logClick(code, req);
    } catch (err) {
      console.error("Click log failed:", err.message); // never block the redirect over analytics
    }

    res.redirect(302, row.original_url); // 302 so every click comes back to us and gets counted
  } catch (err) {
    next(err);
  }
}

module.exports = { redirectToUrl };
