// Mock storage adapter with the same contract as dynamo.js.
function memoryStorage() {
  const items = new Map();
  const key = (u, o) => `${u}#${o}`;
  return {
    async create(order) {
      if (items.has(key(order.userId, order.orderId))) return false;
      items.set(key(order.userId, order.orderId), order);
      return true;
    },
    async get(u, o) { return items.get(key(u, o)) || null; },
    async list(u) { return [...items.values()].filter((i) => i.userId === u); },
  };
}
module.exports = { memoryStorage };
