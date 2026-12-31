'use strict';

require('dotenv').config({ quiet: true });

const port = Number(process.env.PORT) || 3003;

module.exports = {
  port,
  baseUrl: process.env.BASE_URL || `http://localhost:${port}`,
  codeLength: 7,
  maxCodeAttempts: 5,
  cacheSize: 1000,
};
