'use strict';

const LruCache = require('../../src/utils/lruCache');

describe('LruCache', () => {
  test('drops the entry that was used least recently', () => {
    const cache = new LruCache(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a');
    cache.set('c', 3);
    expect([cache.get('a'), cache.get('b'), cache.get('c')]).toEqual([1, undefined, 3]);
  });
});
