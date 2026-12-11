#!/bin/sh
# Fetch a page from urlcap's servers: status, headers and body.
# Usage: URLCAP_KEY=api_... ./capture.sh [url]
curl -s -X POST https://urlcap.com/api/v1/capture \
  -H "Authorization: Bearer $URLCAP_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"${1:-https://quotes.toscrape.com/}\", \"followRedirects\": true}"
