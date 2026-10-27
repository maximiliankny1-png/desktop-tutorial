#!/bin/bash
# Installs the graphify CLI so the /graphify skill and the graphify
# PreToolUse hooks in .claude/settings.json work in cloud sessions.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

export PATH="$HOME/.local/bin:$PATH"

if ! command -v graphify >/dev/null 2>&1; then
  if command -v uv >/dev/null 2>&1; then
    uv tool install graphifyy >&2
  elif command -v pipx >/dev/null 2>&1; then
    pipx install graphifyy >&2
  else
    python3 -m pip install --user graphifyy >&2 \
      || python3 -m pip install --user --break-system-packages graphifyy >&2
  fi
fi

# Make graphify visible to every shell, including the PreToolUse hooks.
GRAPHIFY_BIN="$(command -v graphify)"
if [ -w /usr/local/bin ] && [ "$GRAPHIFY_BIN" != /usr/local/bin/graphify ]; then
  ln -sf "$GRAPHIFY_BIN" /usr/local/bin/graphify
fi
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$CLAUDE_ENV_FILE"
fi

graphify --version >&2
