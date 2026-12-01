// Local / any-host endpoint: http://localhost:3000/flow
// For Vercel, api/flow.js is used instead (same logic).
const http = require("http");
const handler = require("./api/flow");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  if (req.method === "POST" && !req.url.startsWith("/flow") && !req.url.startsWith("/api/flow")) {
    res.statusCode = 404;
    return res.end();
  }
  handler(req, res);
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Flow endpoint listening on :${PORT}/flow`));
}

module.exports = { server };
