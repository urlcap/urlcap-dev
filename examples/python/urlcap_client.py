"""A minimal urlcap API client: copy this file into your project.

Needs `requests` (pip install requests) and an API key from https://urlcap.com/account/api-keys,
passed in or read from the URLCAP_KEY environment variable.
"""
import os
import time

import requests

API = "https://urlcap.com/api/v1"


class UrlcapError(Exception):
    """An error answer from the API. `type` is the machine-readable code, e.g. invalid_request."""

    def __init__(self, status, type_, message):
        super().__init__(f"{status} {type_}: {message}")
        self.status, self.type, self.message = status, type_, message


class Urlcap:
    def __init__(self, api_key=None, timeout=120):
        key = api_key or os.environ.get("URLCAP_KEY")
        if not key:
            raise ValueError("Set URLCAP_KEY or pass api_key")
        self.http = requests.Session()
        self.http.headers["Authorization"] = f"Bearer {key}"
        self.timeout = timeout

    def _call(self, method, path, body=None, params=None):
        r = self.http.request(method, API + path, json=body, params=params, timeout=self.timeout)
        if r.status_code >= 400:
            try:
                err = r.json()["error"]
            except ValueError:
                err = {"type": "http_error", "message": r.text[:200]}
            raise UrlcapError(r.status_code, err.get("type"), err.get("message"))
        return r

    def capture(self, url, **options):
        """Fetch a URL from urlcap's servers. Returns data: {request, response}."""
        return self._call("POST", "/capture", {"url": url, **options}).json()["data"]

    def screenshot(self, url, **options):
        """Screenshot a page in a headless browser. Returns the image bytes (PNG unless format='jpeg')."""
        return self._call("POST", "/screen_capture", {"url": url, **options}).content

    def inspect(self, url, **options):
        """Redirect chain, headers, timings, TLS certificate and findings for a URL."""
        return self._call("POST", "/inspect", {"url": url, **options}).json()["data"]

    def extract(self, url, extractors, poll_every=1.0, max_wait=300, **options):
        """Run an extract task and wait for it. Returns the task's result: one key per extractor name,
        plus run diagnostics (matches, notFound, steps, timing)."""
        task = self._call("POST", "/extract", {"url": url, "extractors": extractors, **options}).json()
        deadline = time.monotonic() + max_wait
        while time.monotonic() < deadline:
            t = self._call("GET", f"/extract/{task['taskId']}").json()
            if t["status"] == "succeeded":
                return t["result"]
            if t["status"] == "failed":
                err = t.get("error") or {}
                raise UrlcapError(200, err.get("type", "task_failed"), err.get("message", "extract failed"))
            time.sleep(poll_every)
        raise TimeoutError(f"extract task {task['taskId']} still running after {max_wait}s")

    # Request inboxes: a temporary public URL that records every request sent to it.
    # Creating one uses a request; reading, listing and deleting are free.

    def create_inbox(self, name=None, ttl_hours=None, response=None):
        """Create an inbox. Returns {id, url, expiresAt, ...}; send your webhooks to `url`."""
        body = {k: v for k, v in {"name": name, "ttlHours": ttl_hours, "response": response}.items() if v is not None}
        return self._call("POST", "/inboxes", body).json()["inbox"]

    def inbox_requests(self, inbox_id, after="0", wait=0, limit=20):
        """Requests the inbox received after `after`, oldest first. `wait` (up to 60 s) holds the call open
        until one arrives. Returns {inbox, requests, next, more}; pass `next` as `after` on the next read."""
        params = {"after": after, "wait": wait, "limit": limit}
        return self._call("GET", f"/inboxes/{inbox_id}/requests", params=params).json()

    def delete_inbox(self, inbox_id):
        """Delete an inbox and everything it recorded."""
        self._call("DELETE", f"/inboxes/{inbox_id}")
