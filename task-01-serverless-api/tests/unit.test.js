const { test } = require('node:test');
const assert = require('node:assert');
const { createHandler } = require('../src/handler');
const { memoryStorage } = require('../src/memory');

const post = (body, userId = 'u1') => ({ httpMethod: 'POST', pathParameters: { userId }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const get = (orderId, userId = 'u1') => ({ httpMethod: 'GET', pathParameters: { userId, orderId } });
const good = { orderId: 'o1', item: 'mouse', quantity: 1 };

test('create then read', async () => {
  const h = createHandler(memoryStorage());
  assert.equal((await h(post(good))).statusCode, 201);
  assert.equal(JSON.parse((await h(get('o1'))).body).item, 'mouse');
});
test('duplicate key returns 409 and keeps the original', async () => {
  const h = createHandler(memoryStorage());
  await h(post(good));
  assert.equal((await h(post({ ...good, item: 'other' }))).statusCode, 409);
  assert.equal(JSON.parse((await h(get('o1'))).body).item, 'mouse');
});
test('missing record returns 404', async () => {
  assert.equal((await createHandler(memoryStorage())(get('nope'))).statusCode, 404);
});
test('another user cannot read the order', async () => {
  const h = createHandler(memoryStorage());
  await h(post(good));
  assert.equal((await h(get('o1', 'u2'))).statusCode, 404);
});
for (const [name, body] of Object.entries({
  'bad JSON': '{x', 'array body': [], 'missing item': { orderId: 'o1', quantity: 1 },
  'zero quantity': { ...good, quantity: 0 }, 'string quantity': { ...good, quantity: '1' },
  'unknown field': { ...good, price: 0 }, 'bad id': { ...good, orderId: 'a#b' },
})) {
  test(`rejects ${name}`, async () => {
    assert.equal((await createHandler(memoryStorage())(post(body))).statusCode, 400);
  });
}
test('storage failure returns 500 without details', async () => {
  const h = createHandler({ get: async () => { throw new Error('secret detail'); } });
  const res = await h(get('o1'));
  assert.equal(res.statusCode, 500);
  assert.ok(!res.body.includes('secret'));
});
