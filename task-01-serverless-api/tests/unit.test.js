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

test('replay all seven API Gateway samples against one isolated store', async () => {
  const handle = createHandler(memoryStorage());
  const cases = [
    ['01-create-valid', 201], ['02-create-duplicate', 409],
    ['03-create-invalid', 400], ['04-create-bad-json', 400],
    ['05-read-existing', 200], ['06-read-missing', 404], ['07-list', 200],
  ];
  let created;
  for (const [name, status] of cases) {
    const response = await handle(require('../events/' + name + '.json'));
    assert.strictEqual(response.statusCode, status, name);
    const body = JSON.parse(response.body);
    if (status === 201) created = body;
    if (status >= 400) assert.ok(body.error, name);
    if (name === '05-read-existing') assert.deepStrictEqual(body, created);
    if (name === '07-list') assert.deepStrictEqual(body.orders, [created]);
  }
});

test('same sort key is independent across users and listings', async () => {
  const handle = createHandler(memoryStorage());
  const list = userId => handle({ httpMethod: 'GET', pathParameters: { userId } });
  for (const userId of ['u1', 'u2']) {
    assert.strictEqual((await handle(post({ ...good, item: userId }, userId))).statusCode, 201);
  }
  for (const userId of ['u1', 'u2', 'u3']) {
    const { orders } = JSON.parse((await list(userId)).body);
    assert.deepStrictEqual(orders.map(o => o.item), userId === 'u3' ? [] : [userId]);
  }
});

test('only one concurrent create wins for a given key in the mock', async () => {
  const handle = createHandler(memoryStorage());
  const replies = await Promise.all(Array.from({ length: 10 }, () => handle(post(good))));
  assert.strictEqual(replies.filter(r => r.statusCode === 201).length, 1);
  assert.strictEqual(replies.filter(r => r.statusCode === 409).length, 9);
});
