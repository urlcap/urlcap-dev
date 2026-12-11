#!/bin/sh
# Test a webhook: create a temporary public URL that records every request sent to it,
# send it a request, read what arrived, then delete it.
# Creating an inbox uses one request; reading, listing and deleting are free.
# Usage: URLCAP_KEY=api_... ./inbox.sh   (needs jq)
API=https://urlcap.com/api/v1
AUTH="Authorization: Bearer $URLCAP_KEY"

# 1. Create an inbox that lives one hour and answers 200 {"received":true}.
inbox=$(curl -s -X POST $API/inboxes -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"name": "webhook test", "ttlHours": 1, "response": {"status": 200, "contentType": "application/json", "body": "{\"received\":true}"}}')
id=$(echo "$inbox" | jq -r .inbox.id)
url=$(echo "$inbox" | jq -r .inbox.url)
echo "inbox: $url"

# 2. Point your webhook sender at $url. Here we play the sender ourselves.
#    Any method and any sub-path below the URL is recorded.
curl -s -X POST "$url/orders/paid?attempt=1" -H "Content-Type: application/json" \
  -d '{"event": "order.paid", "id": "ord_123"}'
echo

# 3. Read what arrived. wait=30 holds the call open until a request comes in.
curl -s "$API/inboxes/$id/requests?wait=30" -H "$AUTH" \
  | jq '.requests[] | {method, path, query, contentType, body, from: .client.ip, country: .client.country}'

# 4. Delete it (it would also expire on its own after ttlHours).
curl -s -o /dev/null -w "deleted: HTTP %{http_code}\n" -X DELETE "$API/inboxes/$id" -H "$AUTH"
