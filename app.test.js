const test = require('node:test');
const assert = require('node:assert/strict');
const { selectMeme, CACHE_KEY, CACHE_DURATION_MS } = require('./app.js');

function createStorage(initial = {}) {
  return {
    data: { ...initial },
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = value; },
  };
}

test('keeps a valid cached meme for 30 minutes', () => {
  const now = 1_000_000;
  const storage = createStorage({
    [CACHE_KEY]: JSON.stringify({ index: 7, expiresAt: now + CACHE_DURATION_MS }),
  });

  assert.equal(selectMeme({ storage, now, random: () => 0.99, count: 20 }), 7);
});

test('chooses and stores a random meme when cache is missing', () => {
  const storage = createStorage();
  const now = 1_000_000;

  assert.equal(selectMeme({ storage, now, random: () => 0.5, count: 20 }), 10);
  assert.deepEqual(JSON.parse(storage.data[CACHE_KEY]), {
    index: 10,
    expiresAt: now + 30 * 60 * 1000,
  });
});

test('replaces the meme after exactly 30 minutes', () => {
  const now = 1_000_000;
  const storage = createStorage({
    [CACHE_KEY]: JSON.stringify({ index: 7, expiresAt: now }),
  });

  assert.equal(selectMeme({ storage, now, random: () => 0, count: 20 }), 0);
});

test('recovers from invalid cached data', () => {
  const storage = createStorage({ [CACHE_KEY]: '{broken' });

  assert.equal(selectMeme({ storage, now: 1_000_000, random: () => 0.25, count: 20 }), 5);
});
