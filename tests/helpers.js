'use strict';

const request = require('supertest');
const { createApp } = require('../src/app');

/** An app with a clock that only moves when a test moves it. */
function setup(options = {}) {
  const clock = {
    time: Date.parse('2025-06-01T10:00:00.000Z'),
    now() { return this.time; },
    advance(seconds) { this.time += seconds * 1000; },
  };
  const api = request(createApp({ clock, config: { baseUrl: 'https://sho.rt' }, ...options }));
  const shorten = async (body) => (await api.post('/api/links').send(body)).body;
  return { api, clock, shorten };
}

module.exports = { setup };
