'use strict';

const { Router } = require('express');
const createLinkController = require('../controllers/linkController');

module.exports = (linkService) => {
  const router = Router();
  const controller = createLinkController(linkService);
  router.post('/', controller.create);
  router.get('/:code', controller.get);
  router.get('/:code/stats', controller.stats);
  router.delete('/:code', controller.remove);
  return router;
};
