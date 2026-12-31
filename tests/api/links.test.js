'use strict';

const { setup } = require('../helpers');

describe('POST /api/links', () => {
  test('creates a short link', async () => {
    const { api } = setup();
    const response = await api.post('/api/links').send({ url: 'https://example.com/docs' });
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      url: 'https://example.com/docs', shortUrl: `https://sho.rt/${response.body.code}`, expiresAt: null, expired: false, visits: 0,
    });
  });

  test('returns the existing link when a URL is shortened again', async () => {
    const { api, shorten } = setup();
    const first = await shorten({ url: 'https://example.com' });
    const response = await api.post('/api/links').send({ url: 'https://example.com' });
    expect(response.status).toBe(200);
    expect(response.body.code).toBe(first.code);
  });

  test('requires a url', async () => {
    const response = await setup().api.post('/api/links').send({});
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('uses the requested alias', async () => {
    const response = await setup().api.post('/api/links').send({ url: 'https://example.com', alias: 'summer-sale' });
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ code: 'summer-sale', shortUrl: 'https://sho.rt/summer-sale' });
  });

  test('refuses an alias that is in use', async () => {
    const { api, shorten } = setup();
    await shorten({ url: 'https://example.com/a', alias: 'sale' });
    const response = await api.post('/api/links').send({ url: 'https://example.com/b', alias: 'sale' });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('ALIAS_TAKEN');
  });
});

describe('GET /:code', () => {
  test('redirects to the original address', async () => {
    const { api, shorten } = setup();
    const { code } = await shorten({ url: 'https://example.com/docs' });
    const response = await api.get(`/${code}`);
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('https://example.com/docs');
  });

  test('answers 404 for an unknown code', async () => {
    expect((await setup().api.get('/nothing')).status).toBe(404);
  });

  test('answers 410 once the link has expired', async () => {
    const { api, clock, shorten } = setup();
    const { code } = await shorten({ url: 'https://example.com', expiresInSeconds: 60 });
    clock.advance(59);
    expect((await api.get(`/${code}`)).headers.location).toBe('https://example.com');
    clock.advance(1);
    const response = await api.get(`/${code}`);
    expect(response.status).toBe(410);
    expect(response.body.error.code).toBe('LINK_EXPIRED');
  });
});
