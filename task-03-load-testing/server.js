// Report service. OPTIMIZED=1 enables the single targeted change: caching the report.
const http = require('node:http');
const crypto = require('node:crypto');

const OPTIMIZED = process.env.OPTIMIZED === '1';
const TTL_MS = 5000;
const cache = new Map();

// Bottleneck: synchronous CPU work that blocks the single event loop.
function buildReport(id) {
  const digest = crypto.pbkdf2Sync(`report-${id}`, 'lab-salt', 20000, 32, 'sha256').toString('hex');
  return JSON.stringify({ id, digest });
}

function report(id) {
  if (!OPTIMIZED) return buildReport(id);
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.body;
  const body = buildReport(id);
  cache.set(id, { body, at: Date.now() });
  return body;
}

http.createServer((req, res) => {
  const match = /^\/report\/([1-9]|[1-4]\d|50)$/.exec(req.url); // 50 ids, so the cache stays bounded
  if (!match) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(report(match[1]));
}).listen(3000, '127.0.0.1', () => console.log(`listening on :3000 optimized=${OPTIMIZED}`));
