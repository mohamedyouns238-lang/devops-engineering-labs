// Container-free option: run the handler on sample API Gateway events with mock storage.
const fs = require('node:fs');
const path = require('node:path');
const { createHandler } = require('../src/handler');
const { memoryStorage } = require('../src/memory');

(async () => {
  const handler = createHandler(memoryStorage());
  const dir = path.join(__dirname, '..', 'events');
  for (const file of fs.readdirSync(dir).sort()) {
    const res = await handler(JSON.parse(fs.readFileSync(path.join(dir, file))));
    console.log(`${file.padEnd(24)} -> ${res.statusCode} ${res.body}`);
  }
})();
