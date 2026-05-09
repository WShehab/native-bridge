#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOST_PATH="$SCRIPT_DIR/native_host.py"

if [[ "$OSTYPE" == "darwin"* ]]; then
    MANIFEST_DIR="$HOME/Library/Application Support/Mozilla/NativeMessagingHosts"
else
    MANIFEST_DIR="$HOME/.mozilla/native-messaging-hosts"
fi

mkdir -p "$MANIFEST_DIR"

chmod +x "$HOST_PATH"

cat > "$MANIFEST_DIR/native_bridge.json" <<EOF
{
    "name": "native_bridge",
    "description": "Native messaging host for browser automation",
    "path": "$HOST_PATH",
    "type": "stdio",
    "allowed_extensions": ["native-bridge@example.com"]
}
EOF

echo "Registration successful."
echo "Manifest written to $MANIFEST_DIR/native_bridge.json"
