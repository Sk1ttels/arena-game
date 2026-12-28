#!/bin/bash
# Після встановлення: команда arena-game і права для пісочниці Chromium (без них Ubuntu 24.04 програму не запускає)
set -e
ln -sf /opt/Arena/arena-game /usr/bin/arena-game
chown root:root /opt/Arena/chrome-sandbox
chmod 4755 /opt/Arena/chrome-sandbox
if command -v update-desktop-database >/dev/null; then update-desktop-database /usr/share/applications || true; fi
