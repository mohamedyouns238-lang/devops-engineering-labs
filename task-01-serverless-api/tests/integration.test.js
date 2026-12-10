// Needs a DynamoDB-compatible endpoint (DynamoDB Local) and `npm run create-table`.
const { test } = require('node:test');
const assert = require('node:assert');
const { storage } = require('../src/dynamo');

test('conditional write, read and query against the local endpoint', async () => {
  const order = { userId: 'it', orderId: `o-${Date.now()}`, item: 'monitor', quantity: 1 };
  assert.equal(await storage.create(order), true);
  assert.equal(await storage.create(order), false);
  assert.deepEqual(await storage.get(order.userId, order.orderId), order);
  assert.ok((await storage.list(order.userId)).some((o) => o.orderId === order.orderId));
  assert.equal(await storage.get(order.userId, 'missing'), null);
});
