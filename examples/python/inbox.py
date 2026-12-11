"""Test a webhook with a request inbox: create a temporary public URL, send it a request,
read what arrived, then delete it.

    pip install requests
    URLCAP_KEY=api_... python inbox.py
"""
import requests

from urlcap_client import Urlcap

api = Urlcap()

inbox = api.create_inbox(name="webhook test", ttl_hours=1,
                         response={"status": 200, "contentType": "application/json", "body": '{"received":true}'})
print("inbox:", inbox["url"])

try:
    # Point your webhook sender at inbox["url"]. Here we play the sender ourselves;
    # any method and any sub-path below the URL is recorded.
    r = requests.post(inbox["url"] + "/orders/paid", params={"attempt": 1},
                      json={"event": "order.paid", "id": "ord_123"}, timeout=30)
    print("sender got:", r.status_code, r.text)

    # wait=30 holds the read open until a request arrives. Keep `next` to read only newer ones later.
    page = api.inbox_requests(inbox["id"], wait=30)
    for req in page["requests"]:
        print(f'{req["method"]} {req["path"]}?{req["query"]}  from {req["client"]["ip"]} ({req["client"]["country"]})')
        print("   content-type:", req["contentType"])
        print("   body:", req["body"])
    print("next cursor:", page["next"])
finally:
    api.delete_inbox(inbox["id"])
    print("deleted")
