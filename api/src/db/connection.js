const Database = require("better-sqlite3"); 
const fs = require("fs"); 
c≈onst path = require("path");

function getDb() {
 const db = new Database("../db/shortener.db");
 const schemaPath = path.join(__dirname, "../../../db/schema.sql");
 const schema = fs.readFileSync(schemaPath, "utf-8"); 
 db.exec(schema);
 return db;
}
module.exports = { getDb };   
