// Test a webhook with a request inbox: create a temporary public URL, send it a request,
// read what arrived, then delete it.
//   URLCAP_KEY=api_... node inbox.mjs      (Node 18+)
import { Urlcap } from "./urlcap.mjs";

const api = new Urlcap();

const inbox = await api.createInbox({
  name: "webhook test",
  ttlHours: 1,
  response: { status: 200, contentType: "application/json", body: '{"received":true}' },
});
console.log("inbox:", inbox.url);

try {
  // Point your webhook sender at inbox.url. Here we play the sender ourselves;
  // any method and any sub-path below the URL is recorded.
  const sent = await fetch(`${inbox.url}/orders/paid?attempt=1`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "order.paid", id: "ord_123" }),
  });
  console.log("sender got:", sent.status, await sent.text());

  // wait: 30 holds the read open until a request arrives. Keep `next` to read only newer ones later.
  const page = await api.inboxRequests(inbox.id, { wait: 30 });
  for (const req of page.requests) {
    console.log(`${req.method} ${req.path}?${req.query}  from ${req.client.ip} (${req.client.country})`);
    console.log("   content-type:", req.contentType);
    console.log("   body:", req.body);
  }
  console.log("next cursor:", page.next);
} finally {
  await api.deleteInbox(inbox.id);
  console.log("deleted");
}
