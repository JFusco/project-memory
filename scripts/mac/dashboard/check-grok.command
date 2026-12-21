#!/bin/sh
set -eu
umask 077
export PATH=/usr/bin:/bin
stop() { printf '%s\n' "$1" >&2; exit 1; }
[ "$#" = 0 ] && [ -t 0 ] && [ -t 1 ] && [ -t 2 ] ||
  stop 'Run this command by itself in Terminal.'
app='/Applications/Project Memory.app'
cd /
/usr/bin/codesign --verify --strict --deep "$app" 2>/dev/null ||
  stop 'Check the installation of Project Memory in Applications.'
native=$(/bin/realpath "$HOME/.grok/bin/grok" 2>/dev/null) ||
  stop 'Use Grok CLI 2.0.25 in ~/.grok/bin/grok.'
/usr/bin/codesign --verify --strict -R='anchor apple generic and identifier "agent-host-2.0.25-macos-aarch64" and certificate leaf[subject.OU] = "5Y6N3AJ54S"' "$native" 2>/dev/null ||
  stop 'Could not verify the xAI signature for Grok CLI 2.0.25.'
exec /usr/bin/env -i PATH=/usr/bin:/bin "$app/Contents/Helpers/node" "$app/Contents/Resources/check-grok.mjs" "$native"
