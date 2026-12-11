#!/bin/sh
# Debug how a URL answers: every redirect hop, headers, timings, TLS certificate and findings.
# Usage: URLCAP_KEY=api_... ./inspect.sh [url]   (needs jq)
curl -s -X POST https://urlcap.com/api/v1/inspect \
  -H "Authorization: Bearer $URLCAP_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"${1:-http://github.com}\"}" \
  | jq '.data | {finalUrl, finalStatus, redirects, findings}'
