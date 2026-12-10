// Runs healthy -> delay -> error -> recovered, and saves latency + trace IDs.
const fs = require('node:fs');
const GATEWAY = 'http://127.0.0.1:3000';
const BACKEND = 'http://127.0.0.1:3001';
const COUNT = 10;

const setFault = (mode) => fetch(`${BACKEND}/admin/fault/${mode}`, { method: 'POST' });

async function run(phase, route) {
  const rows = [];
  for (let i = 0; i < COUNT; i++) {
    const start = performance.now();
    const res = await fetch(GATEWAY + route);
    const body = await res.json();
    rows.push({ phase, route, status: res.status, ms: Math.round(performance.now() - start), traceId: body.traceId });
  }
  return rows;
}

(async () => {
  const rows = [];
  try {
    for (const [phase, mode] of [['healthy', 'none'], ['delay', 'delay'], ['error', 'error'], ['recovered', 'none']]) {
      await setFault(mode);
      rows.push(...await run(phase, '/checkout'));
      rows.push(...await run(phase, '/products'));
    }
  } finally {
    await setFault('none');
  }

  const summary = {};
  for (const r of rows) {
    const key = `${r.phase} ${r.route}`;
    (summary[key] ||= []).push(r);
  }
  const table = Object.entries(summary).map(([key, list]) => {
    const ms = list.map((r) => r.ms).sort((a, b) => a - b);
    return {
      scenario: key,
      requests: list.length,
      failed: list.filter((r) => r.status >= 400).length,
      median_ms: Math.round((ms[4] + ms[5]) / 2),
      example_trace_id: list.at(-1).traceId,
    };
  });
  console.table(table);
  fs.mkdirSync('evidence', { recursive: true });
  fs.writeFileSync('evidence/results.json', JSON.stringify({ summary: table, requests: rows }, null, 2));
})().catch((err) => { console.error('Scenario failed. Are both services running?', err.message); process.exit(1); });
