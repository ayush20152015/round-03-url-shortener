'use strict';

module.exports = (linkService) => ({
  create(req, res) {
    const { link, created } = linkService.create(req.body);
    res.status(created ? 201 : 200).json(link);
  },

  get(req, res) {
    res.json(linkService.get(req.params.code));
  },

  stats(req, res) {
    res.json(linkService.stats(req.params.code));
  },

  remove(req, res) {
    linkService.remove(req.params.code);
    res.status(204).end();
  },

  follow(req, res) {
    res.redirect(301, linkService.resolve(req.params.code));
  },
});
