const { getDb } = require("../db/connection");
const { logClick } = require("./clickController");

function redirectToUrl(req, res) {
const code = req.params.code;
 
const db = getDb();
const row = db.prepare(`
    SELECT original_url FROM urls WHERE short_code = ?
  `).get(code);
 
if (!row) {           
   return res.status(404).json({ error: "Short URL not found" }); 
  }

try {
 logClick(code, req);    
} catch (err) {
    console.error("click log failed:", err);      // if it fails, just log it and move on
  }
res.redirect(row.original_url);
}

module.exports = { redirectToUrl };

