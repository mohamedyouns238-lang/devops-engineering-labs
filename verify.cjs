// Offline review of the checked-in lab evidence. No cloud or network calls.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
process.chdir(__dirname);
const read = path => fs.readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));

execFileSync(process.execPath, ['--test', 'tests/unit.test.js'], {
  cwd: 'task-01-serverless-api', stdio: 'inherit',
});

const tf = 'task-02-terraform/';
const log = read(tf + 'test-output.txt');
for (const moduleName of ['database', 'network']) {
  const tests = read(tf + 'tests/' + moduleName + '.tftest.hcl');
  assert.match(tests, /mock_provider "aws"/);
  const runs = [...tests.matchAll(/^run "([^"]+)" \{\s*command\s*=\s*plan/gm)];
  assert.equal(runs.length, 2);
  assert.equal(runs.length, tests.match(/^run /gm).length);
  for (const [, name] of runs) assert.ok(log.includes('run "' + name + '"... pass'), name);
}
assert.match(log, /4 passed, 0 failed/);
console.log('Terraform: four plan-only cases matched the saved test log.');

const base = 'task-03-load-testing/results/';
const table = read(base + 'summary.md').split('\n');
for (const profile of ['smoke', 'ramp', 'burst']) {
  for (const variant of ['before', 'after']) {
    const label = variant + ' ' + profile;
    const m = json(base + variant + '-' + profile + '.json').metrics;
    const row = table.find(line => line.startsWith('| ' + label + ' |'));
    const p95 = m.http_req_duration['p(95)'], p99 = m.http_req_duration['p(99)'];
    const fields = [Math.round(m.http_reqs.rate), +p95.toFixed(1), +p99.toFixed(1),
      +(100 * m.http_req_failed.value).toFixed(2), m.dropped_iterations?.count ?? 0];
    assert.deepEqual(row.split('|').slice(2, 7).map(Number), fields, label);
    const passed = p95 < 200 && p99 < 500 && m.http_req_failed.value < .01 && m.checks.value > .99;
    assert.equal(passed, label !== 'before burst', label);
  }
}
console.log('k6: six summaries match the recorded metrics. Only the baseline burst missed thresholds.');

const recovery = read('task-04-backup-dr/evidence/run-output.txt');
for (const file of ['app/orders.csv', 'config/app.conf']) assert.ok(recovery.includes(file + ': OK'));
assert.match(recovery, /no errors were found/);
assert.match(recovery, /3 \/ 3 snapshots/);
console.log('Recovery: both checksums and the repository integrity check appear in the log.');

const traces = 'task-05-distributed-tracing/';
const { requests, summary } = json(traces + 'evidence/results.json');
const report = read(traces + 'INCIDENT_ANALYSIS.md');
assert.equal(requests.length, 80);
assert.equal(new Set(requests.map(r => r.traceId)).size, 80);
for (const phase of ['healthy', 'delay', 'error', 'recovered']) {
  for (const route of ['/checkout', '/products']) {
    const rows = requests.filter(r => r.phase === phase && r.route === route);
    assert.equal(rows.length, 10);
    const failure = phase === 'error' && route === '/checkout';
    for (const r of rows) {
      assert.equal(r.status, failure ? 502 : 200);
      assert.match(r.traceId, /^[0-9a-f]{32}$/);
    }
    const ms = rows.map(r => r.ms).sort((a,b) => a-b);
    const item = summary.find(s => s.scenario === phase + ' ' + route);
    assert.equal(item.median_ms, Math.round((ms[4]+ms[5])/2));
    assert.equal(item.failed, failure ? 10 : 0);
    assert.ok(rows.some(r => r.traceId === item.example_trace_id));
    const line = report.split('\n').find(l => l.includes(item.example_trace_id));
    assert.ok(line.includes('| ' + item.median_ms + ' ms | ' + item.failed + '/10 |'));
  }
}
console.log('Tracing: 80 requests match the eight incident report rows.');
