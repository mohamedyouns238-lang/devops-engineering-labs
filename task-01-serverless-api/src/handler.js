const ID = /^[A-Za-z0-9_-]{1,40}$/;
const FIELDS = ['orderId', 'item', 'quantity'];

const reply = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

function validate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return ['body must be a JSON object'];
  const errors = Object.keys(input).filter((k) => !FIELDS.includes(k)).map((k) => `unknown field: ${k}`);
  if (typeof input.orderId !== 'string' || !ID.test(input.orderId)) errors.push('orderId: 1-40 letters, digits, _ or -');
  if (typeof input.item !== 'string' || !input.item.trim() || input.item.length > 100) errors.push('item: non-empty string, max 100');
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 1000) errors.push('quantity: integer 1-1000');
  return errors;
}

// Storage is injected so the same logic runs against DynamoDB or an in-memory mock.
function createHandler(storage) {
  return async (event) => {
    const { userId, orderId } = event.pathParameters || {};
    if (!userId || !ID.test(userId)) return reply(400, { error: 'invalid userId' });
    try {
      if (event.httpMethod === 'POST') {
        let input;
        try { input = JSON.parse(event.body); } catch { return reply(400, { error: 'body is not valid JSON' }); }
        const errors = validate(input);
        if (errors.length) return reply(400, { error: 'validation failed', details: errors });
        const order = { userId, orderId: input.orderId, item: input.item.trim(), quantity: input.quantity, createdAt: new Date().toISOString() };
        const created = await storage.create(order);
        return created ? reply(201, order) : reply(409, { error: 'order already exists' });
      }
      if (event.httpMethod === 'GET') {
        if (orderId === undefined) return reply(200, { orders: await storage.list(userId) });
        if (!ID.test(orderId)) return reply(400, { error: 'invalid orderId' });
        const order = await storage.get(userId, orderId);
        return order ? reply(200, order) : reply(404, { error: 'order not found' });
      }
      return reply(405, { error: 'method not allowed' });
    } catch (err) {
      console.error('Order storage operation failed');
      return reply(500, { error: 'internal error' });
    }
  };
}

module.exports = { createHandler };
