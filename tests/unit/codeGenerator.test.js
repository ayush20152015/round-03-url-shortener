'use strict';

const { generateCode } = require('../../src/utils/codeGenerator');

describe('generateCode', () => {
  test('gives letters and digits of the requested length', () => {
    expect(generateCode('https://example.com', 0, 7)).toMatch(/^[0-9A-Za-z]{7}$/);
  });

  test('gives another code for another attempt', () => {
    expect(generateCode('https://example.com', 1, 7)).not.toBe(generateCode('https://example.com', 0, 7));
  });
});
