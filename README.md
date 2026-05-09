<div align="center">

# native-bridge

**A Firefox extension + Python native host for local browser automation.**
No cloud. No external dependencies. Runs entirely on your machine.

![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-blue?style=flat-square)
![Firefox](https://img.shields.io/badge/browser-Firefox%20%7C%20Zen-orange?style=flat-square)
![Python](https://img.shields.io/badge/python-3.8%2B-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

</div>

---

## Overview

native-bridge wires Firefox's Native Messaging API to a local Python process. Tab events stream from the browser into Python in real time, and Python can send commands back to control the browser directly.

```
Firefox Extension  <---->  native_host.py  <---->  Your Automation
   (background.js)           (stdio bridge)
```

Everything runs locally over stdin/stdout using a 4-byte length-prefixed protocol. Nothing leaves your machine.

---

## Features

- Real-time tab event streaming (created, updated, activated, removed)
- Two-way communication between browser and Python
- Browser control from Python: open tabs, navigate, close, switch focus
- Automatic reconnection if the host process dies
- Local activity log written next to the host script
- No cloud, no telemetry, no third-party services

---

## File Structure

```
native-bridge/
    manifest.json         Firefox extension manifest
    background.js         Extension background script
    native_host.py        Python native messaging host
    run_host.bat          Windows wrapper to launch the Python host
    install_windows.bat   Registers the host in the Windows registry
    install_linux.sh      Registers the host on Linux and macOS
```

---

## Setup

### 1. Set your extension ID

Open `manifest.json` and replace the `id` field under `browser_specific_settings.gecko` with your own extension ID. Use the format `name@domain.com` or any valid Firefox extension ID.

### 2. Register the native host

**Windows**
```bat
install_windows.bat
```

**Linux / macOS**
```bash
chmod +x install_linux.sh
./install_linux.sh
```

This generates `native_bridge.json` with the correct absolute paths and registers it with the browser.

### 3. Load the extension

1. Open `about:debugging` in Firefox or Zen Browser
2. Click **This Firefox**
3. Click **Load Temporary Add-on**
4. Select `manifest.json` from the project folder

---

## Verification

Navigate to any URL. Check `native_bridge.log` next to `native_host.py`:

```
2026-05-09 14:32:01 INFO native host started
2026-05-09 14:32:04 INFO tab_updated url=https://example.com title=Example Domain
```

---

## Sending Commands from Python

```python
request_tabs()              # request all open tabs from the browser
navigate(tab_id, url)       # navigate a tab to a URL
new_tab(url)                # open a new tab
close_tab(tab_id)           # close a tab by ID
activate_tab(tab_id)        # switch focus to a tab
```

Responses come back through `handle_message()` which you can extend for your use case.

---

## Protocol

Each message is a UTF-8 encoded JSON object prefixed by a 4-byte little-endian integer representing the payload length. Messages from the extension carry a `type` field. Messages from the host carry an `action` field.

---

## Troubleshooting

**Host not found**
Verify the registry key (Windows) or manifest file location (Linux/macOS). Check that the path in `native_bridge.json` is correct.

**Python not found on Windows**
Add Python to your system PATH or edit `run_host.bat` to use the full path to your Python executable.

**Log file never created**
The host was never spawned. The extension ID in `manifest.json` likely does not match the one in `native_bridge.json`. Re-run the install script after fixing the ID.

**Extension disconnects immediately**
The Python script crashed on startup. Run `native_host.py` directly in a terminal to see the error output.

---

## Contributing

Pull requests are welcome. For major changes, open an issue first to discuss what you want to change.

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## License

[MIT](LICENSE) - Walid Shehab
