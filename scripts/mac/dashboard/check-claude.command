#!/bin/sh
set -eu
umask 077
export PATH=/usr/bin:/bin
stop() { printf '%s\n' "$1" >&2; exit 1; }
[ "$#" = 0 ] && [ -t 0 ] && [ -t 1 ] && [ -t 2 ] ||
  stop 'Run this command by itself in Terminal.'
app='/Applications/Project Memory.app'
resources="$app/Contents/Resources"
cd /
/usr/bin/codesign --verify --strict --deep "$app" 2>/dev/null ||
  stop 'Check the installation of Project Memory in Applications.'
claude=$(/bin/realpath "$HOME/.local/bin/claude" 2>/dev/null) ||
  stop 'Install the native Claude Code app for Terminal in ~/.local/bin.'
/usr/bin/codesign --verify --strict -R='anchor apple generic and identifier "com.anthropic.claude-code" and certificate leaf[subject.OU] = "Q6L2SF6YDW"' "$claude" 2>/dev/null ||
  stop 'Could not verify the Anthropic signature on Claude Code.'
exec /usr/bin/env -i PATH=/usr/bin:/bin "$app/Contents/Helpers/node" "$resources/check-claude.mjs" "$claude"
