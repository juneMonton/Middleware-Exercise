# Middleware Exercise

Two small Express applications written for the CodeYourFuture Decomposition sprint.
Both answer the same `POST /` request; they differ only in how the request body is parsed.

## middleware-custom

Everything is hand-written:

- **`usernameMiddleware`** — reads the `X-Username` header and stores it on `req.username`, or `null` when the header is absent.
- **`bodyParserMiddleware`** — collects the raw request stream, parses it as JSON, and responds `400` unless the result is an array of strings.

```bash
cd middleware-custom
npm install
node index.js          # http://localhost:3000
```

```bash
curl -X POST http://localhost:3000 \
  -H "X-Username: June" \
  --data '["Birds", "Bats", "Bees"]'
```

```
You are authenticated as June.

You have requested information about 3 subjects: Birds, Bats, Bees.
```

## middleware-external

The same app, with `bodyParserMiddleware` replaced by Express's built-in `express.json()`.

```bash
cd middleware-external
npm install
node index.js          # http://localhost:3001
```

`express.json()` only parses a body when the request declares `Content-Type: application/json`, so the header is required here:

```bash
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -H "X-Username: June" \
  --data '["Birds", "Bats", "Bees"]'
```

## What the two versions taught me

- The custom parser reads the body **unconditionally**, whatever the request claims to contain. `express.json()` checks `Content-Type` first and otherwise leaves the body alone — the correct HTTP behaviour, and the reason the built-in is preferred in real applications.
- `next()` has to be called inside the stream's `"end"` handler. Calling it after registering the listeners would hand the request to the route before the body had finished arriving.
- `express.json()` guarantees the body is *valid JSON*, not that it has the shape the route wants — validating "array of strings" is still the application's job.
- Middleware with four parameters `(err, req, res, next)` is treated by Express as an error handler. Without one, malformed JSON returns a default HTML page containing a stack trace.

## Request validation

| Request body | Response |
| --- | --- |
| `["Birds", "Bats", "Bees"]` | `200` — lists 3 subjects |
| `["Birds"]` | `200` — singular "1 subject" |
| `[]` | `200` — "0 subjects" |
| `not json` | `400` — "Request body must be valid JSON." |
| `{"a": 1}` | `400` — "Request body must be a JSON array of strings." |
| `["Birds", 42]` | `400` — "Request body must be a JSON array of strings." |
