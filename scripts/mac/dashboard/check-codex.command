#!/bin/sh
set -eu
umask 077
stop() { printf '%s\n' "$1" >&2; exit 1; }
[ "$#" = 0 ] && [ -t 0 ] && [ -t 1 ] && [ -t 2 ] ||
  stop 'Run this command by itself in Terminal.'
launcher=$(command -v codex || :)
export PATH=/usr/bin:/bin
app='/Applications/Project Memory.app'
cd /
/usr/bin/codesign --verify --strict --deep "$app" 2>/dev/null ||
  stop 'Check the installation of Project Memory in Applications.'
missing='Use Codex CLI 0.177.3 or 0.180.0 installed with npm and available in Terminal.'
case "$launcher" in /*) ;; *) stop "$missing" ;; esac
wrapper=$(/bin/realpath "$launcher" 2>/dev/null) || stop "$missing"
case "$wrapper" in */node_modules/@openai/codex/bin/codex.js) ;; *) stop "$missing" ;; esac
native=${wrapper%/bin/codex.js}/node_modules/@openai/codex-darwin-arm64/vendor/aarch64-apple-darwin/bin/codex
[ -x "$native" ] && [ "$(/bin/realpath "$native")" = "$native" ] || stop "$missing"
/usr/bin/codesign --verify --strict -R='anchor apple generic and identifier "codex" and certificate leaf[subject.OU] = "2DC432GLL2"' "$native" 2>/dev/null ||
  stop 'Could not verify the OpenAI signature on Codex CLI.'
exec /usr/bin/env -i PATH=/usr/bin:/bin "$app/Contents/Helpers/node" "$app/Contents/Resources/check-codex.mjs" "$native"
