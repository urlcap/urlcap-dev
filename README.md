<p align="center">
  <img src="assets/logo.svg" width="96" height="96" alt="urlcap logo">
</p>

<h1 align="center">urlcap for developers</h1>

<p align="center">
  Fetch, screenshot and extract any web page from urlcap's servers, with one HTTP call.<br>
  REST API · MCP server for AI assistants · examples you can copy.
</p>

<p align="center">
  <a href="https://urlcap.com/docs">API docs</a> ·
  <a href="https://urlcap.com/api/v1/openapi.yaml">OpenAPI spec</a> ·
  <a href="https://urlcap.com/guides/ai-assistants">MCP guide</a> ·
  <a href="https://urlcap.com/pricing">Pricing</a>
</p>

---

## Get a key

Sign up at [urlcap.com](https://urlcap.com) and create a key at
[urlcap.com/account/api-keys](https://urlcap.com/account/api-keys). The free plan includes 1,000 requests a month,
no card needed. Send the key on every call:

```
Authorization: Bearer api_…
```

## Quickstart

```sh
export URLCAP_KEY=api_...

curl -X POST https://urlcap.com/api/v1/capture \
  -H "Authorization: Bearer $URLCAP_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://quotes.toscrape.com/", "followRedirects": true}'
```

You get back the request urlcap sent and the response it received: status, headers, cookies, timings and body.

## What you can do

| Endpoint | What it does |
|---|---|
| [`POST /capture`](https://urlcap.com/docs#capture) | Fetch a URL from urlcap's servers: status, headers, body. Optional real browser, proxy by country, HAR output |
| [`POST /extract`](https://urlcap.com/docs#extract) | Load a page (JavaScript runs), click, fill, paginate, and pull values out with CSS, XPath or JSONPath |
| [`POST /screen_capture`](https://urlcap.com/docs#screen-capture) | Screenshot a page in a headless browser, viewport or full page, PNG or JPEG |
| [`POST /pdf`](https://urlcap.com/docs#pdf) | Render a page to PDF |
| [`POST /inspect`](https://urlcap.com/docs#inspect) | Redirect chain hop by hop, headers, timings, TLS certificate and plain-language findings |
| [`POST /inboxes`](https://urlcap.com/docs#inboxes) | A temporary public URL that records every request sent to it, for testing webhooks and callbacks |
| [`/schedules`](https://urlcap.com/docs#schedules) · [`/monitors`](https://urlcap.com/docs#monitors) | Run captures and extracts on a schedule; uptime checks with webhook and email alerts |
| [`POST /translate`](https://urlcap.com/docs#translate) | Translate text between 34 languages on urlcap's own servers |
| [`POST /verify_bot`](https://urlcap.com/docs#verify-bot) · [`/ip/lookup`](https://urlcap.com/docs#ip-lookup) | Whether an IP and User-Agent really belong to the crawler they claim; what an IP is |
| [`/robots`](https://urlcap.com/docs#robots) | Fetch and evaluate robots.txt, and watch it for changes |

The full reference is at [urlcap.com/docs](https://urlcap.com/docs). The machine-readable versions are
[`openapi.yaml`](https://urlcap.com/api/v1/openapi.yaml) and [`llms.txt`](https://urlcap.com/llms.txt).

### Sites behind a login prompt

Pages that answer `401` with `WWW-Authenticate: Basic` take an `auth` block on every fetch endpoint. Credentials go only
to the URL's own origin and are never echoed back. Store real passwords as
[account secrets](https://urlcap.com/docs#extract-secrets) and send `"{{secret.NAME}}"` instead of the literal.

```json
{ "url": "https://staging.example.com/", "auth": { "username": "demo", "password": "{{secret.STAGING_PW}}" } }
```

## Examples

| | |
|---|---|
| [`examples/curl/`](examples/curl) | One script per call: `capture.sh`, `extract.sh`, `screenshot.sh`, `inspect.sh`, `basic-auth.sh`, `inbox.sh` |
| [`examples/python/`](examples/python) | `urlcap_client.py`, a ~90-line client to copy into your project; `quickstart.py`, which runs every call once; `inbox.py`, a webhook test |
| [`examples/node/`](examples/node) | The same for Node 18+, no dependencies: `urlcap.mjs`, `quickstart.mjs`, `inbox.mjs` |

```sh
cd examples/python && pip install requests && URLCAP_KEY=api_... python quickstart.py
cd examples/node   && URLCAP_KEY=api_... node quickstart.mjs
```

### Testing webhooks with an inbox

`POST /inboxes` gives you a temporary public URL that records every request sent to it: method, path, query, headers,
body, and the sender's IP, country and network. Point a webhook at it, then read what arrived; `wait` holds the read
open until the next request comes in. Creating an inbox uses one request; reading and deleting are free. See
`inbox.sh`, `inbox.py` or `inbox.mjs`.

Errors come back as JSON with a machine-readable type and an HTTP status that matches it:

```json
{ "version": "1", "error": { "type": "invalid_request", "message": "…" } }
```

## MCP server for AI assistants

urlcap runs a remote [Model Context Protocol](https://modelcontextprotocol.io) server at **`https://urlcap.com/mcp`**
(Streamable HTTP). Sign in with your urlcap account (OAuth), or send an API key as `Authorization: Bearer api_…`.

| Tool | What it does |
|---|---|
| `fetch_url` | Fetch a public URL; status plus body as Markdown, text or HTML. Optionally through a proxy in another country or in a real browser |
| `screenshot_url` | Screenshot of a page, viewport or full page |
| `extract_from_url` | Values from a page by CSS, XPath or JSONPath selectors, after JavaScript runs |
| `inspect_url` | Redirect chain hop by hop, headers, timings, TLS certificate and plain-language findings |
| `create_inbox` · `read_inbox` | A temporary public URL that records every request sent to it, and what it received |
| `check_robots_txt` | Whether a URL may be crawled by a user-agent, and the rule that decided it |
| `verify_bot` | Whether an IP + User-Agent really is the crawler it claims to be |
| `lookup_ip` · `reverse_dns` | What an IP is; forward-confirmed reverse DNS for up to 50 IPs |
| `translate_text` | Translation between 34 languages on urlcap's own servers |

`fetch_url`, `screenshot_url`, `extract_from_url` and `inspect_url` also take `username` and `password` for pages
behind HTTP Basic auth.

**Claude:** Settings → Connectors → Add custom connector → `https://urlcap.com/mcp`

**Claude Code:**

```sh
claude mcp add --transport http urlcap https://urlcap.com/mcp
```

**Cursor** (`~/.cursor/mcp.json`) and most other clients:

```json
{ "mcpServers": { "urlcap": { "url": "https://urlcap.com/mcp" } } }
```

**VS Code** (`.vscode/mcp.json`):

```json
{ "servers": { "urlcap": { "type": "http", "url": "https://urlcap.com/mcp" } } }
```

**Gemini CLI:**

```sh
gemini extensions install https://github.com/urlcap/urlcap-dev
```

This repository's [`.mcp.json`](.mcp.json), [`gemini-extension.json`](gemini-extension.json) and
[`server.json`](server.json) (the [MCP Registry](https://registry.modelcontextprotocol.io) entry `com.urlcap/urlcap`)
describe the same server. Full guide: [urlcap.com/guides/ai-assistants](https://urlcap.com/guides/ai-assistants).

## Use responsibly

urlcap fetches pages on your behalf. Respect sites' terms and robots.txt, and keep request rates reasonable; see the
[terms](https://urlcap.com/terms).

## Support

Questions, bugs or missing features: [open an issue](https://github.com/urlcap/urlcap-dev/issues) or email
support@urlcap.com. Security reports: see [SECURITY.md](SECURITY.md).

The examples in this repository are MIT-licensed ([LICENSE](LICENSE)); copy them freely. The urlcap service is
governed by its [terms](https://urlcap.com/terms) and [privacy policy](https://urlcap.com/privacy). The urlcap name
and logo are trademarks of DATO CAPITAL LTD.
