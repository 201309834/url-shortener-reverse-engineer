const { getDb } = require("../db/connection");
function listUrls(req, res) {
 const apiKey = req.headers["x-api-key"];  
 if (apiKey !== process.env.ADMIN_API_KEY) {   
 return res.status(401).json({ error: "Unauthorized" }); 
}
 const db = getDb();     
const rows = db.prepare(`
  SELECT
      u.short_code,
      u.original_url,
      u.created_at,
      u.expires_at,
      (
        SELECT COUNT(*) FROM clicks c WHERE c.short_code = u.short_code
      ) AS click_count
    FROM urls u
    ORDER BY u.created_at DESC
  `).all();   
  res.json(rows);  
}
module.exports = { listUrls };   
