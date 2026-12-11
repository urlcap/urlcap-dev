#!/bin/sh
# Fetch a page behind HTTP Basic auth. The same "auth" block works on /capture, /extract,
# /screen_capture, /inspect and /pdf. Credentials are sent only to the URL's own origin.
# Tip: store the password as an account secret and send "{{secret.NAME}}" instead.
# Usage: URLCAP_KEY=api_... ./basic-auth.sh   (needs jq)
curl -s -X POST https://urlcap.com/api/v1/capture \
  -H "Authorization: Bearer $URLCAP_KEY" \
  -H "Content-Type: application/json" \
  -d '{
        "url": "https://httpbin.org/basic-auth/demo/s3cret",
        "auth": { "username": "demo", "password": "s3cret" }
      }' | jq '.data.response | {status, body}'
