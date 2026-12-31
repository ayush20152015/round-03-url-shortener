# Sample cases

Each case starts with a freshly started service. Run them all, or one by its number:

```bash
npm run samples
npm run samples -- 3
```

A response can contain more fields than shown here. Names in angle brackets are values from an earlier response.

## 1. Create a link and open it

The code is generated. Opening it redirects to the address.

**Step 1. Input**

```http
POST /api/links

{ "url": "https://example.com/very/long" }
```

**Expected output**

```http
201

{ "url": "https://example.com/very/long", "expiresAt": null, "expired": false, "visits": 0 }
```

`<code>` is the `code` of this response.

**Step 2. Input**

```http
GET /<code>
```

**Expected output**

```http
302
location: https://example.com/very/long
```

## 2. A custom alias

The alias becomes the code. It can be used only once.

**Step 1. Input**

```http
POST /api/links

{ "url": "https://example.com/very/long", "alias": "summer-sale" }
```

**Expected output**

```http
201

{ "code": "summer-sale", "url": "https://example.com/very/long" }
```

**Step 2. Input**

```http
POST /api/links

{ "url": "https://example.org/", "alias": "summer-sale" }
```

**Expected output**

```http
409

{ "error": { "code": "ALIAS_TAKEN" } }
```

## 3. Every visit counts

Looking at the details is not a visit.

**Step 1. Input**

```http
POST /api/links

{ "url": "https://example.com/very/long" }
```

**Expected output**

```http
201
```

`<code>` is the `code` of this response.

**Step 2. Input**, 3 times

```http
GET /<code>
```

**Expected output**

```http
302, 302, 302
```

**Step 3. Input**

```http
GET /api/links/<code>
```

**Expected output**

```http
200

{ "visits": 3 }
```

## 4. A link expires

The link lasts one second. Its details stay available.

**Step 1. Input**

```http
POST /api/links

{ "url": "https://example.com/very/long", "expiresInSeconds": 1 }
```

**Expected output**

```http
201

{ "expired": false }
```

`<code>` is the `code` of this response.

**Step 2. Input**

```http
GET /<code>
```

**Expected output**, within 3 seconds

```http
410

{ "error": { "code": "LINK_EXPIRED" } }
```

**Step 3. Input**

```http
GET /api/links/<code>
```

**Expected output**

```http
200

{ "expired": true }
```

## 5. A deleted link stops working

Also when it was opened before.

**Step 1. Input**

```http
POST /api/links

{ "url": "https://example.com/very/long" }
```

**Expected output**

```http
201
```

`<code>` is the `code` of this response.

**Step 2. Input**

```http
GET /<code>
```

**Expected output**

```http
302
```

**Step 3. Input**

```http
DELETE /api/links/<code>
```

**Expected output**

```http
204
```

**Step 4. Input**

```http
GET /<code>
```

**Expected output**

```http
404
```

## 6. Only web addresses can be shortened

The address must start with http or https.

**Step 1. Input**

```http
POST /api/links

{ "url": "javascript:alert(1)" }
```

**Expected output**

```http
400
```
