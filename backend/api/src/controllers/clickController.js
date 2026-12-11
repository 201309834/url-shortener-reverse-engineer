const crypto = require("crypto");
const { getDb } = require("../db/connection");

// A secret "salt" mixed into the hash. Without it, someone could hash every
// possible IP address and reverse our hashes back to real IPs.
const IP_SALT = process.env.IP_HASH_SALT || "change-me-in-env";

function hashIp(ip) {
  return crypto.createHash("sha256").update(IP_SALT + ip).digest("hex");
}

function logClick(code, req) {
  const userAgent = (req.get("user-agent") || "").slice(0, 512) || null;
  const ip = req.ip || req.socket.remoteAddress || null;
  const ipHash = ip ? hashIp(ip) : null;

  getDb()
    .prepare(`
      INSERT INTO clicks (short_code, clicked_at, user_agent, ip_hash)
      VALUES (?, ?, ?, ?)
    `)
    .run(code, new Date().toISOString(), userAgent, ipHash);
}

module.exports = { logClick };
