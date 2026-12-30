#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  source "$HOME/.nvm/nvm.sh"
  nvm use --silent 22 || true
fi
if ! node -e 'process.exit(Number(process.versions.node.split(".")[0])>=22?0:1)' 2>/dev/null; then
  echo "Install Node.js 22 in WSL before starting Studio."
  exit 1
fi
export PORT=3000
# Windows can take a moment to forward the loopback port after a cold WSL start.
open_studio_browser() {
  for i in {1..60}; do
    if curl.exe --silent --fail --max-time 2 "http://localhost:$PORT/" | grep -q '<title>ByteSlayer Studio</title>'; then
      powershell.exe -NoProfile -Command "Start-Process http://localhost:$PORT"
      return
    fi
    sleep .5
  done
  echo "Open http://localhost:$PORT in your browser."
}
if curl --silent --fail "http://127.0.0.1:$PORT/" | grep -q '<title>ByteSlayer Studio</title>'; then
  open_studio_browser
  exit
fi
if ! test -d node_modules; then npm ci; fi
open_studio_browser &
exec node studio/server.mjs
