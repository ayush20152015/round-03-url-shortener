# Link shortener

## Overview

Marketing uses this service to turn long web addresses into short ones and to see how often they are
opened. Campaign links are often temporary, and campaigns want readable names such as `/summer-sale`. The
numbers from this service go straight into campaign reports, so they have to be right.

Links are kept in memory. A small cache of recently used links sits in front of the store because most
traffic goes to a few popular links.

## What already works

- Shortening an address and getting the same link back for the same address
- Redirecting to the original address
- Link details, and deleting links

## Required changes

1. **Custom aliases.** `alias` in the create request must become the code of the link.
2. **Expiry.** Links created with `expiresInSeconds` must stop working at the right moment.
3. **Collisions.** Two links must never share a code, even when the code generator repeats itself.
4. **Statistics.** Totals, daily numbers and the last visit must agree with the actual visits.

## Bug reports

**LINK-31: A link opens somebody else's page.** Two customers received the same code. Since then both see
the page of the second one.

**LINK-34: Visits are far too low.** A newsletter link was opened thousands of times, but the report shows
a single visit. *To reproduce:* open a link three times and look at its details.

**LINK-36: Temporary links end at the wrong time.** Some stop almost immediately. Others go on working
long after they should have stopped.

**LINK-38: Deleted link still redirects.** We removed a link with a mistake in it. People could still open
it afterwards.

**LINK-41: Browsers skip us.** Our own testers' second and later visits never reach the service.

**LINK-42: Unsafe addresses.** The service shortens addresses that aren't web pages, such as
`javascript:alert(1)`.

**LINK-45: Permanent link expired.** A customer asked for an ordinary link and received one that stopped
working a day later. Somebody else had shortened the same address before.

## API

Errors look like `{ "error": { "code": "ALIAS_TAKEN", "message": "..." } }`.

| Method and path | Purpose | Success | Errors |
|---|---|---|---|
| `POST /api/links` | Shorten an address | `201`, or `200` for an existing link | `400`, `409` `ALIAS_TAKEN`, `503` `CODE_UNAVAILABLE` |
| `GET /api/links/:code` | Link details | `200` | `404` |
| `GET /api/links/:code/stats` | Visits per day | `200` | `404` |
| `DELETE /api/links/:code` | Delete a link | `204`, no body | `404` |
| `GET /:code` | Open a link | `302` with a `Location` header | `404`, `410` `LINK_EXPIRED` |

Create request. Only `url` is required:

```json
{ "url": "https://example.com/very/long", "alias": "summer-sale", "expiresInSeconds": 86400 }
```

Link:

```json
{
  "code": "summer-sale", "shortUrl": "http://localhost:3003/summer-sale", "url": "https://example.com/very/long",
  "createdAt": "2025-06-01T10:00:00.000Z", "expiresAt": "2025-06-02T10:00:00.000Z", "expired": false,
  "visits": 0, "lastVisitedAt": null
}
```

`expiresAt` is `null` for a permanent link. Statistics:

```json
{ "code": "summer-sale", "visits": 3, "visitsByDay": { "2025-06-01": 2, "2025-06-02": 1 } }
```

## Business rules

- `url` is a complete `http` or `https` address with at most 2048 characters. Surrounding spaces are
  removed.
- `alias` has 3 to 30 characters: letters, digits, `-` and `_`. It is case-sensitive. `api` and `health` are
  reserved in any spelling.
- An alias that is in use, or that equals an existing code, answers `409`, whatever its address is.
- An alias whose link has expired can be claimed again. The new link starts with no visits.
- `expiresInSeconds` is a whole number from 1 to 31536000 (one year). A link created at 10:00:00 for 60
  seconds works until 10:00:59.999 and has expired at 10:01:00.
- Shortening the same address again returns the existing link with `200`. This applies only to requests
  without `alias` and `expiresInSeconds`, and only to links that were created that way.
- Codes come from a generator that is called with the address and an attempt number, starting at 0. After
  5 attempts without a free code, answer `503`.
- Every successful redirect counts as one visit. Looking at details, and opening an expired link, do not.
- Days in the statistics are UTC days.
- Details and statistics of an expired link stay available until it is deleted.
- These rules hold whether or not a link is in the cache.

## Sample cases

[SAMPLE_CASES.md](SAMPLE_CASES.md) shows requests with their expected output. `npm run samples` runs them and shows the difference
between the expected and the received output.

## Running the project

Requires Node.js 20 or newer. Run these from this folder.

```bash
npm install
cp .env.example .env     # optional: only needed to change the port
npm start                # http://localhost:3003
```

```bash
npm test                 # everything
npm run samples          # the sample cases
npm run test:unit
npm run test:integration
npm run test:api
npx jest -t "part of a test name"
npm run lint
```

## What to submit

Suggested time: **60–75 minutes**.

- Resolve every bug report and complete every item under "Required changes". Some of the provided
  tests and sample cases fail today; all of them should pass when you are done.
- The tests and sample cases are examples, not the full specification. This document is the specification,
  and your work is assessed against all of it.
- You don't have to write tests. Leave the provided tests and `samples/` as they are.
- Keep what already works working, and keep the documented endpoints, status codes and the exports
  that the existing tests use.
- Leave your finished work in this folder. No build step or packaging is needed.
