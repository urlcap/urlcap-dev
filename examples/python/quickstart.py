"""Runs each urlcap call once against public test pages.

    pip install requests
    URLCAP_KEY=api_... python quickstart.py
"""
from urlcap_client import Urlcap, UrlcapError

api = Urlcap()

# 1. Fetch a page: status, headers and body as urlcap's servers saw them.
page = api.capture("https://quotes.toscrape.com/", followRedirects=True)
print("capture:", page["response"]["status"], page["response"]["contentType"],
      len(page["response"]["body"]), "chars")

# 2. Pull values out with CSS selectors (XPath with an 'xpath:' prefix; JSONPath for JSON pages).
result = api.extract("https://quotes.toscrape.com/", [
    {"name": "title", "selector": "h1 a"},
    {"name": "authors", "selector": ".quote .author", "type": "list"},
    {"name": "next", "selector": "li.next a", "type": "attr", "attr": "href"},
])
print("extract:", result["title"], "|", len(result["authors"]), "authors, first", result["authors"][0],
      "| next page", result["next"])

# 3. Screenshot in a headless browser.
png = api.screenshot("https://quotes.toscrape.com/", fullPage=True)
with open("shot.png", "wb") as f:
    f.write(png)
print("screenshot: saved shot.png,", len(png), "bytes")

# 4. Debug how a URL answers: redirect hops, TLS, findings.
report = api.inspect("http://github.com")
print("inspect:", report["finalUrl"], report["finalStatus"], f"after {report['redirects']} redirect(s)")
for f in report["findings"][:3]:
    print("   -", f["severity"], f["code"], "-", f["message"])

# 5. A page behind HTTP Basic auth. Credentials go only to the URL's own origin and are never echoed.
#    Store real passwords as account secrets and pass "{{secret.NAME}}" instead of the literal.
page = api.capture("https://httpbin.org/basic-auth/demo/s3cret",
                   auth={"username": "demo", "password": "s3cret"})
print("basic auth:", page["response"]["status"], page["response"]["body"].strip().replace("\n", ""))

# Errors carry a machine-readable type.
try:
    api.capture("not a url")
except UrlcapError as e:
    print("error example:", e.status, e.type)
