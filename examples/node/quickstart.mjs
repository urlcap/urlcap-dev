// Runs each urlcap call once against public test pages.
//   URLCAP_KEY=api_... node quickstart.mjs      (Node 18+)
import { writeFile } from "node:fs/promises";
import { Urlcap, UrlcapError } from "./urlcap.mjs";

const api = new Urlcap();

// 1. Fetch a page: status, headers and body as urlcap's servers saw them.
const page = await api.capture("https://quotes.toscrape.com/", { followRedirects: true });
console.log("capture:", page.response.status, page.response.contentType, page.response.body.length, "chars");

// 2. Pull values out with CSS selectors (XPath with an 'xpath:' prefix; JSONPath for JSON pages).
const result = await api.extract("https://quotes.toscrape.com/", [
  { name: "title", selector: "h1 a" },
  { name: "authors", selector: ".quote .author", type: "list" },
  { name: "next", selector: "li.next a", type: "attr", attr: "href" },
]);
console.log("extract:", result.title, "|", result.authors.length, "authors, first", result.authors[0], "| next page", result.next);

// 3. Screenshot in a headless browser.
const png = await api.screenshot("https://quotes.toscrape.com/", { fullPage: true });
await writeFile("shot.png", png);
console.log("screenshot: saved shot.png,", png.length, "bytes");

// 4. Debug how a URL answers: redirect hops, TLS, findings.
const report = await api.inspect("http://github.com");
console.log("inspect:", report.finalUrl, report.finalStatus, `after ${report.redirects} redirect(s)`);
for (const f of report.findings.slice(0, 3)) console.log("   -", f.severity, f.code, "-", f.message);

// 5. A page behind HTTP Basic auth. Credentials go only to the URL's own origin and are never echoed.
//    Store real passwords as account secrets and pass "{{secret.NAME}}" instead of the literal.
const secured = await api.capture("https://httpbin.org/basic-auth/demo/s3cret", {
  auth: { username: "demo", password: "s3cret" },
});
console.log("basic auth:", secured.response.status, secured.response.body.replace(/\s+/g, " ").trim());

// Errors carry a machine-readable type.
try {
  await api.capture("not a url");
} catch (e) {
  if (!(e instanceof UrlcapError)) throw e;
  console.log("error example:", e.status, e.type);
}
