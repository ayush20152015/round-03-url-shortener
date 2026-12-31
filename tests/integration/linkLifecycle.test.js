'use strict';

const { setup } = require('../helpers');

describe('link lifecycle', () => {
  test('every visit is counted', async () => {
    const { api, shorten } = setup();
    const { code } = await shorten({ url: 'https://example.com' });
    for (let visit = 0; visit < 3; visit += 1) await api.get(`/${code}`);
    expect((await api.get(`/api/links/${code}`)).body.visits).toBe(3);
  });

  test('looking at a link does not count as a visit', async () => {
    const { api, shorten } = setup();
    const { code } = await shorten({ url: 'https://example.com' });
    await api.get(`/api/links/${code}`);
    expect((await api.get(`/api/links/${code}`)).body).toMatchObject({ visits: 0, lastVisitedAt: null });
  });

  test('visits are grouped by day', async () => {
    const { api, clock, shorten } = setup();
    const { code } = await shorten({ url: 'https://example.com' });
    await api.get(`/${code}`);
    await api.get(`/${code}`);
    clock.advance(24 * 60 * 60);
    await api.get(`/${code}`);
    expect((await api.get(`/api/links/${code}/stats`)).body).toEqual({
      code, visits: 3, visitsByDay: { '2025-06-01': 2, '2025-06-02': 1 },
    });
  });

  test('two URLs never share a code', async () => {
    const generate = (url, attempt) => `code${attempt}`;
    const { api, shorten } = setup({ generate });
    const first = await shorten({ url: 'https://example.com/a' });
    const second = await shorten({ url: 'https://example.com/b' });
    expect(second.code).not.toBe(first.code);
    expect((await api.get(`/api/links/${first.code}`)).body.url).toBe('https://example.com/a');
  });

  test('a deleted link stops redirecting', async () => {
    const { api, shorten } = setup();
    const { code } = await shorten({ url: 'https://example.com' });
    await api.get(`/${code}`);
    expect((await api.delete(`/api/links/${code}`)).status).toBe(204);
    expect((await api.get(`/${code}`)).status).toBe(404);
  });

  test('deleting an unknown link answers 404', async () => {
    expect((await setup().api.delete('/api/links/nothing')).status).toBe(404);
  });
});
