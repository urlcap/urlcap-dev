#!/bin/sh
# Pull values out of a page with CSS selectors. Extract runs as a task: submit, then poll.
# Usage: URLCAP_KEY=api_... ./extract.sh   (needs jq)
task=$(curl -s -X POST https://urlcap.com/api/v1/extract \
  -H "Authorization: Bearer $URLCAP_KEY" \
  -H "Content-Type: application/json" \
  -d '{
        "url": "https://quotes.toscrape.com/",
        "extractors": [
          { "name": "title",   "selector": "h1 a" },
          { "name": "authors", "selector": ".quote .author", "type": "list" },
          { "name": "next",    "selector": "li.next a", "type": "attr", "attr": "href" }
        ]
      }' | jq -r .taskId)

while :; do
  res=$(curl -s -H "Authorization: Bearer $URLCAP_KEY" "https://urlcap.com/api/v1/extract/$task")
  status=$(echo "$res" | jq -r .status)
  case $status in
    succeeded) echo "$res" | jq '.result | {title, authors, next}'; break ;;
    failed)    echo "$res" | jq .error; exit 1 ;;
    *)         sleep 1 ;;
  esac
done
