// A minimal urlcap API client: copy this file into your project.
// Node 18+ (uses the built-in fetch), no dependencies. Get an API key at
// https://urlcap.com/account/api-keys and pass it in or set URLCAP_KEY.

const API = "https://urlcap.com/api/v1";

export class UrlcapError extends Error {
  /** An error answer from the API. `type` is the machine-readable code, e.g. invalid_request. */
  constructor(status, type, message) {
    super(`${status} ${type}: ${message}`);
    this.status = status;
    this.type = type;
  }
}

export class Urlcap {
  constructor(apiKey = process.env.URLCAP_KEY, { timeoutMs = 120_000 } = {}) {
    if (!apiKey) throw new Error("Set URLCAP_KEY or pass an API key");
    this.headers = { Authorization: `Bearer ${apiKey}` };
    this.timeoutMs = timeoutMs;
  }

  async call(method, path, body, params) {
    const url = new URL(API + path);
    for (const [k, v] of Object.entries(params ?? {})) url.searchParams.set(k, String(v));
    const res = await fetch(url, {
      method,
      headers: body === undefined ? this.headers : { ...this.headers, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) {
      const text = await res.text();
      let err;
      try { err = JSON.parse(text).error; } catch { err = { type: "http_error", message: text.slice(0, 200) }; }
      throw new UrlcapError(res.status, err?.type, err?.message);
    }
    return res;
  }

  /** Fetch a URL from urlcap's servers. Returns data: { request, response }. */
  async capture(url, options = {}) {
    return (await (await this.call("POST", "/capture", { url, ...options })).json()).data;
  }

  /** Screenshot a page in a headless browser. Returns the image as a Buffer (PNG unless format: "jpeg"). */
  async screenshot(url, options = {}) {
    return Buffer.from(await (await this.call("POST", "/screen_capture", { url, ...options })).arrayBuffer());
  }

  /** Redirect chain, headers, timings, TLS certificate and findings for a URL. */
  async inspect(url, options = {}) {
    return (await (await this.call("POST", "/inspect", { url, ...options })).json()).data;
  }

  /** Run an extract task and wait for it. Returns the task's result: one key per extractor name,
   *  plus run diagnostics (matches, notFound, steps, timing). */
  async extract(url, extractors, { pollMs = 1000, maxWaitMs = 300_000, ...options } = {}) {
    const task = await (await this.call("POST", "/extract", { url, extractors, ...options })).json();
    const deadline = Date.now() + maxWaitMs;
    while (Date.now() < deadline) {
      const t = await (await this.call("GET", `/extract/${task.taskId}`)).json();
      if (t.status === "succeeded") return t.result;
      if (t.status === "failed") throw new UrlcapError(200, t.error?.type ?? "task_failed", t.error?.message ?? "extract failed");
      await new Promise((r) => setTimeout(r, pollMs));
    }
    throw new Error(`extract task ${task.taskId} still running after ${maxWaitMs} ms`);
  }

  // Request inboxes: a temporary public URL that records every request sent to it.
  // Creating one uses a request; reading, listing and deleting are free.

  /** Create an inbox. Returns { id, url, expiresAt, ... }; send your webhooks to `url`. */
  async createInbox({ name, ttlHours, response } = {}) {
    return (await (await this.call("POST", "/inboxes", { name, ttlHours, response })).json()).inbox;
  }

  /** Requests the inbox received after `after`, oldest first. `wait` (up to 60 s) holds the call open until
   *  one arrives. Returns { inbox, requests, next, more }; pass `next` as `after` on the next read. */
  async inboxRequests(inboxId, { after = "0", wait = 0, limit = 20 } = {}) {
    return (await this.call("GET", `/inboxes/${inboxId}/requests`, undefined, { after, wait, limit })).json();
  }

  /** Delete an inbox and everything it recorded. */
  async deleteInbox(inboxId) {
    await this.call("DELETE", `/inboxes/${inboxId}`);
  }
}
