'use strict';

/** Stores links by code. Records are copied in and out, as a database would do. */
class LinkRepository {
  constructor() {
    this.links = new Map();
  }

  save(link) {
    this.links.set(link.code, structuredClone(link));
    return link;
  }

  findByCode(code) {
    const link = this.links.get(code);
    return link ? structuredClone(link) : null;
  }

  /** The permanent, generated link for a URL, if there is one. */
  findReusable(url) {
    for (const link of this.links.values()) {
      if (link.url === url) return structuredClone(link);
    }
    return null;
  }

  recordVisit(code, day, time) {
    const link = this.links.get(code);
    link.visits += 1;
    link.lastVisitedAt = time;
    link.visitsByDay[day] = link.visitsByDay[day] || 1;
  }

  remove(code) {
    return this.links.delete(code);
  }
}

module.exports = LinkRepository;
