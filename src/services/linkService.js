'use strict';

const { AppError, notFound } = require('../utils/errors');
const { validateAlias, validateLifetime, validateUrl } = require('../utils/validators');

const toIso = (time) => (time === null ? null : new Date(time).toISOString());

class LinkService {
  constructor({ links, cache, clock, generate, config }) {
    this.links = links;
    this.cache = cache;
    this.clock = clock;
    this.generate = generate;
    this.config = config;
  }

  isExpired(link) {
    return link.expiresAt !== null && this.clock.now() > link.expiresAt;
  }

  /** Returns { link, created }. A plain URL that already has a permanent link gets that link again. */
  create(input) {
    const url = validateUrl(input.url);
    const alias = validateAlias(input.alias);
    const lifetime = validateLifetime(input.expiresInSeconds);
    if (alias === undefined && lifetime === undefined) {
      const existing = this.links.findReusable(url);
      if (existing) return { link: this.view(existing), created: false };
    }
    const code = this.availableCode(url);
    const now = this.clock.now();
    const link = this.links.save({
      code,
      url,
      custom: alias !== undefined,
      createdAt: now,
      expiresAt: lifetime === undefined ? null : now + lifetime,
      visits: 0,
      lastVisitedAt: null,
      visitsByDay: {},
    });
    return { link: this.view(link), created: true };
  }

  availableCode(url) {
    return this.generate(url, 0, this.config.codeLength);
  }

  find(code) {
    const link = this.links.findByCode(code);
    if (!link) throw notFound(`No link uses the code "${code}"`);
    return link;
  }

  /** Looks up the target of a short link and counts the visit. */
  resolve(code) {
    let target = this.cache.get(code);
    if (!target) {
      const link = this.find(code);
      if (this.isExpired(link)) throw new AppError(410, 'LINK_EXPIRED', 'This link has expired');
      target = { url: link.url, expiresAt: link.expiresAt };
      this.cache.set(code, target);
      const now = this.clock.now();
      this.links.recordVisit(code, new Date(now).toISOString().slice(0, 10), now);
    }
    return target.url;
  }

  view(link) {
    return {
      code: link.code,
      shortUrl: `${this.config.baseUrl}/${link.code}`,
      url: link.url,
      createdAt: toIso(link.createdAt),
      expiresAt: toIso(link.expiresAt),
      expired: this.isExpired(link),
      visits: link.visits,
      lastVisitedAt: toIso(link.lastVisitedAt),
    };
  }

  get(code) {
    return this.view(this.find(code));
  }

  stats(code) {
    const { visits, visitsByDay } = this.find(code);
    return { code, visits, visitsByDay };
  }

  remove(code) {
    this.find(code);
    this.links.remove(code);
  }
}

module.exports = LinkService;
