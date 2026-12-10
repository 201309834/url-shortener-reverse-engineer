const path = require("path");
// Load .env from the api/ folder, no matter which folder the server is started from
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });

const app = require("./app");
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
