import sys
import json
import struct
import logging
import os

LOG_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "native_bridge.log")

logging.basicConfig(
    filename=LOG_PATH,
    level=logging.DEBUG,
    format="%(asctime)s %(levelname)s %(message)s"
)


def read_message():
    raw_length = sys.stdin.buffer.read(4)
    if len(raw_length) < 4:
        return None
    length = struct.unpack("<I", raw_length)[0]
    data = sys.stdin.buffer.read(length)
    if len(data) < length:
        return None
    return json.loads(data.decode("utf-8"))


def send_message(message):
    encoded = json.dumps(message, separators=(",", ":")).encode("utf-8")
    length = struct.pack("<I", len(encoded))
    sys.stdout.buffer.write(length)
    sys.stdout.buffer.write(encoded)
    sys.stdout.buffer.flush()


def handle_message(message):
    msg_type = message.get("type")
    data = message.get("data", {})

    if msg_type == "tab_updated":
        logging.info("tab_updated url=%s title=%s", data.get("url"), data.get("title"))

    elif msg_type == "tab_created":
        logging.info("tab_created id=%s url=%s", data.get("id"), data.get("url"))

    elif msg_type == "tab_removed":
        logging.info("tab_removed id=%s", data.get("id"))

    elif msg_type == "tab_activated":
        logging.info("tab_activated id=%s", data.get("id"))

    elif msg_type == "tabs_response":
        logging.info("tabs_response count=%d", len(data))
        for tab in data:
            logging.debug("  tab id=%s url=%s", tab.get("id"), tab.get("url"))

    elif msg_type == "new_tab_response":
        logging.info("new_tab_response id=%s url=%s", data.get("id"), data.get("url"))

    else:
        logging.warning("unknown message type: %s", msg_type)


def request_tabs():
    send_message({"action": "query_tabs"})


def navigate(tab_id, url):
    send_message({"action": "navigate", "tabId": tab_id, "url": url})


def new_tab(url=None):
    msg = {"action": "new_tab"}
    if url:
        msg["url"] = url
    send_message(msg)


def close_tab(tab_id):
    send_message({"action": "close_tab", "tabId": tab_id})


def activate_tab(tab_id):
    send_message({"action": "activate_tab", "tabId": tab_id})


def main():
    logging.info("native host started")
    while True:
        message = read_message()
        if message is None:
            logging.info("stdin closed, exiting")
            break
        logging.debug("received: %s", json.dumps(message))
        handle_message(message)
    logging.info("native host stopped")


if __name__ == "__main__":
    main()
