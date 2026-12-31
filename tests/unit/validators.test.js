'use strict';

const { validateAlias, validateLifetime, validateUrl } = require('../../src/utils/validators');

describe('validators', () => {
  test('a web address is accepted unchanged', () => {
    expect(validateUrl('https://example.com/a?b=1#c')).toBe('https://example.com/a?b=1#c');
  });

  test('only web addresses are accepted', () => {
    expect(() => validateUrl('javascript:alert(1)')).toThrow(/http/);
  });

  test('an alias cannot contain a slash', () => {
    expect(() => validateAlias('my/link')).toThrow(/alias/);
  });

  test('a lifetime must be positive', () => {
    expect(() => validateLifetime(0)).toThrow(/expiresInSeconds/);
  });
});
