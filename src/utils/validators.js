'use strict';

const { badRequest } = require('./errors');

const MAX_URL_LENGTH = 2048;
const MAX_LIFETIME_SECONDS = 365 * 24 * 60 * 60;

function validateUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') throw badRequest('url is required');
  const url = value.trim();
  if (url.length > MAX_URL_LENGTH) throw badRequest(`url can have at most ${MAX_URL_LENGTH} characters`);
  if (!url.includes(':')) throw badRequest('url must be a complete web address');
  return url;
}

function validateAlias(alias) {
  if (alias === undefined) return undefined;
  if (typeof alias !== 'string') throw badRequest('alias must be text');
  return alias;
}

function validateLifetime(seconds) {
  if (seconds === undefined) return undefined;
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > MAX_LIFETIME_SECONDS) {
    throw badRequest(`expiresInSeconds must be a whole number from 1 to ${MAX_LIFETIME_SECONDS}`);
  }
  return seconds;
}

module.exports = { validateUrl, validateAlias, validateLifetime };
