#!/bin/sh
# Screenshot a page in a headless browser and save it as shot.png.
# Usage: URLCAP_KEY=api_... ./screenshot.sh [url]
curl -s -X POST https://urlcap.com/api/v1/screen_capture \
  -H "Authorization: Bearer $URLCAP_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"${1:-https://quotes.toscrape.com/}\", \"fullPage\": true, \"waitMs\": 1000}" \
  -o shot.png
echo "saved shot.png"
