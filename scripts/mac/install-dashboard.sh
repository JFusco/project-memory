#!/bin/bash
# Run from the reviewed checkout with the build folder produced by build-dashboard.sh.
set -euo pipefail
umask 077
export LC_ALL=C
test "$#" = 1
build=$(realpath "$1")
app="$build/Project Memory.app"
cd "$(dirname "$0")/../.."
test -z "$(git status --porcelain)"
test -f "$build/manifest"
field() { grep "^$1=" "$build/manifest" | cut -d= -f2-; }
sha() { shasum -a 256 "$1" | cut -d' ' -f1; }
test "$(field revision)" = "$(git rev-parse HEAD)"
test "$(field dirty)" = false
test "$(field identifier)" = local.projectmemory.dashboard
test "$(field destination)" = "/Applications/Project Memory.app"
test "$(field lock)" = "$(sha pnpm-lock.yaml)"
test "$(field node)" = "$(sha "$app/Contents/Helpers/node")"
test "$(field executable)" = "$(sha "$app/Contents/MacOS/ProjectMemory")"
test -z "$(find "$app" -type l -print -quit)"
codesign --verify --deep --strict "$app"
work=$(mktemp -d "$TMPDIR/project-memory-installer.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
xcrun swiftc -parse-as-library -target arm64-apple-macosx15.0 scripts/mac/{DashboardBundle,DashboardExchange,InstallDashboard}.swift -o "$work/install"
"$work/install" "$app" "$(field CDHash)"
