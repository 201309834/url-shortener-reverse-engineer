const { getDb } = require("../db/connection"); 
const { nanoid } = require("nanoid");

function createShortUrl(req, res) {
const { url } = req.body;
 if (!url) {  
   return res.status(400).json({ error: "URL is required" });
}
  const shortCode = nanoid(6);
 
  const db = getDb();
  db.prepare(`
     INSERT INTO urls (short_code, original_url, created_at)
     VALUES (?, ?, ?)
  `).run(shortCode, url, new Date().toISOString());


res.json({ 
 short_url: `${process.env.BASE_URL}/${shortCode}`, 
 short_code: shortCode,
 original_url: url
  });
}
module.exports = { createShortUrl }; 
                         
