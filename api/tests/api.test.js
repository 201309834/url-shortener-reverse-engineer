// Integration tests: run these while the API server is running on port 3000.
//   node tests/api.test.js
const http = require("http");
const assert = require("assert");
const path = require("path");
const Database = require("better-sqlite3");

const DB_PATH = path.join(__dirname, "../../db/shortener.db");

// Sends an HTTP request to the running API and returns { status, headers, body }
function request(method, urlPath, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: "localhost", port: 3000, path: urlPath, method, headers: { "Content-Type": "application/json", ...headers } },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          let parsed = null;
          try { parsed = data ? JSON.parse(data) : null; } catch { parsed = data; }
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        });
      }
    );
    req.on("error", reject);
    if (body !== undefined) req.write(typeof body === "string" ? body : JSON.stringify(body));
    req.end();
  });
}

const tests = {
  "GET /health returns ok": async () => {
    const res = await request("GET", "/health");
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, "ok");
  },

  "POST /shorten creates a short URL (201)": async () => {
    const res = await request("POST", "/shorten", { url: "https://www.google.com" });
    assert.strictEqual(res.status, 201);
    assert.match(res.body.short_code, /^[A-Za-z0-9_-]{6}$/);
    assert.ok(res.body.short_url.endsWith(res.body.short_code));
  },

  "POST /shorten rejects a missing URL": async () => {
    const res = await request("POST", "/shorten", {});
    assert.strictEqual(res.status, 400);
  },

  "POST /shorten rejects an invalid URL": async () => {
    const res = await request("POST", "/shorten", { url: "not-a-url" });
    assert.strictEqual(res.status, 400);
  },

  "POST /shorten rejects javascript: links": async () => {
    const res = await request("POST", "/shorten", { url: "javascript:alert(1)" });
    assert.strictEqual(res.status, 400);
  },

  "POST /shorten rejects bad JSON": async () => {
    const res = await request("POST", "/shorten", "{not json");
    assert.strictEqual(res.status, 400);
  },

  "POST /shorten with expiresInDays sets an expiry": async () => {
    const res = await request("POST", "/shorten", { url: "https://example.com", expiresInDays: 7 });
    assert.strictEqual(res.status, 201);
    assert.ok(res.body.expires_at);
  },

  "GET /:code redirects (302) to the original URL": async () => {
    const created = await request("POST", "/shorten", { url: "https://example.com/redirect-test" });
    const res = await request("GET", `/${created.body.short_code}`);
    assert.strictEqual(res.status, 302);
    assert.strictEqual(res.headers.location, "https://example.com/redirect-test");
  },

  "GET /:code returns 404 for an unknown code": async () => {
    const res = await request("GET", "/unknowncode123");
    assert.strictEqual(res.status, 404);
  },

  "GET /:code returns 410 for an expired link": async () => {
    const db = new Database(DB_PATH);
    const code = "exp" + Date.now().toString(36).slice(-5);
    db.prepare("INSERT INTO urls (short_code, original_url, created_at, expires_at) VALUES (?, ?, ?, ?)")
      .run(code, "https://example.com/old", "2020-01-01T00:00:00.000Z", "2020-01-02T00:00:00.000Z");
    db.close();
    const res = await request("GET", `/${code}`);
    assert.strictEqual(res.status, 410);
  },

  "GET /admin/urls returns 401 without an API key": async () => {
    const res = await request("GET", "/admin/urls");
    assert.ok([401, 503].includes(res.status)); // 503 if no key is configured at all
  },

  "GET /admin/urls returns 401 with a wrong API key": async () => {
    const res = await request("GET", "/admin/urls", undefined, { "x-api-key": "wrong-key" });
    assert.ok([401, 503].includes(res.status));
  },
};

(async () => {
  let failed = 0;
  for (const [name, fn] of Object.entries(tests)) {
    try {
      await fn();
      console.log(`✓ ${name}`);
    } catch (err) {
      failed++;
      console.log(`✗ ${name}\n    ${err.message}`);
    }
  }
  console.log(failed ? `\n${failed} test(s) failed` : "\nAll tests passed!");
  process.exit(failed ? 1 : 0);
})();
