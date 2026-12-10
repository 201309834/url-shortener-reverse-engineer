const express = require("express");
const cors = require("cors");
const urlRoutes = require("./routes/urlRoutes");
const { getDb } = require("./db/connection");

const app = express();

getDb(); // open the database and create tables once at startup

app.disable("x-powered-by"); // don't advertise that we run Express
app.use(cors());
app.use(express.json({ limit: "10kb" })); // reject huge request bodies

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use(urlRoutes);

// Anything that didn't match a route
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// One place to handle unexpected errors, so the server never crashes
// or leaks error details to the user.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

module.exports = app;
