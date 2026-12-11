# Installing the urlcap MCP server

urlcap is a remote MCP server; there is nothing to download or build.

1. The user needs a urlcap account (free plan available) at https://urlcap.com and an API key from
   https://urlcap.com/account/api-keys. Ask the user for the key; it starts with `api_`.
2. Add this server to the MCP settings, with the key in place of `api_YOUR_KEY`:

```json
{
  "mcpServers": {
    "urlcap": {
      "type": "streamableHttp",
      "url": "https://urlcap.com/mcp",
      "headers": { "Authorization": "Bearer api_YOUR_KEY" }
    }
  }
}
```

3. Check it works: call `fetch_url` with `{"url": "https://quotes.toscrape.com/"}`. A reply starting with `HTTP 200`
   means the server is connected.

Clients that support OAuth can omit the `headers` entry; they open a urlcap sign-in page on first use.
