const express = require("express");
const urlRoutes = require("./routes/urlRoutes");
const { getDb } = require("./db/connection");

const app = express(); 

getDb();

app.use(express.json());
app.get("/health", (req, res) => { 
 res.json({ status: "ok" });
});
