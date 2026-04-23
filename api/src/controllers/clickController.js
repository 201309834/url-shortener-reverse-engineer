const { getDb } = require("../db/connection");
const crypto = require("crypto"); 

function logClick(code, req) {
 const userAgent = req.headers["user-agent"] || null;

 const ip = req.ip || req.connection.remoteAddress || null;
 
let ipHash = null;
 if (ip) {
ipHash = crypto.createHash("sha256").update(ip).digest("hex");  

 const db = getDb(); 
 db.prepare(`
    INSERT INTO clicks (short_code, clicked_at, user_agent, ip_hash)
    VALUES (?, ?, ?, ?)
  `).run(code, new Date().toISOString(), userAgent, ipHash);
}

module.exports = { logClick };

