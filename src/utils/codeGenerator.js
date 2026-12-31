'use strict';

const crypto = require('crypto');

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function toBase62(number) {
  let value = number;
  let text = '';
  while (value > 0n) {
    text = ALPHABET[Number(value % 62n)] + text;
    value /= 62n;
  }
  return text;
}

/** The same URL and attempt always give the same code. A new attempt gives a different one. */
function generateCode(url, attempt, length) {
  const digest = crypto.createHash('sha256').update(`${attempt}:${url}`).digest('hex');
  return toBase62(BigInt(`0x${digest}`)).slice(0, length);
}

module.exports = { generateCode };
