'use strict';

const { Router } = require('express');
const createLinkController = require('../controllers/linkController');

module.exports = (linkService) => {
  const router = Router();
  router.get('/:code', createLinkController(linkService).follow);
  return router;
};
