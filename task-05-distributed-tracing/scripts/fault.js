// Usage: npm run fault -- none|delay|error
const mode = process.argv[2];
fetch(`http://127.0.0.1:3001/admin/fault/${mode}`, { method: 'POST' })
  .then((r) => r.json())
  .then(console.log)
  .catch(() => { console.error('Is the backend running?'); process.exit(1); });
