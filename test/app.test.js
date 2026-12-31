const test = require('node:test');
const assert = require('node:assert');
const server = require('../server');

test('health et liste repondent 200', async () => {
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  try {
    for (const path of ['/health', '/produits']) {
      const res = await fetch(base + path);
      assert.strictEqual(res.status, 200);
    }
  } finally {
    server.close();
  }
});
