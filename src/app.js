'use strict';

const express = require('express');
const defaults = require('./config');
const LinkRepository = require('./repositories/linkRepository');
const LinkService = require('./services/linkService');
const LruCache = require('./utils/lruCache');
const { generateCode } = require('./utils/codeGenerator');
const createLinkRoutes = require('./routes/linkRoutes');
const createRedirectRoutes = require('./routes/redirectRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

/**
 * clock: { now() } in milliseconds.
 * generate: (url, attempt, length) => code
 */
function createApp({ config: overrides = {}, clock = Date, generate = generateCode } = {}) {
  const config = { ...defaults, ...overrides };
  const linkService = new LinkService({
    links: new LinkRepository(),
    cache: new LruCache(config.cacheSize),
    clock,
    generate,
    config,
  });

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/links', createLinkRoutes(linkService));
  app.use('/', createRedirectRoutes(linkService));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
