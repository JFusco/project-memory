#!/bin/bash
# A new output directory and a local copy of the official Node release archive.
set -euo pipefail
umask 077
export LC_ALL=C
test "$#" = 2 || { echo "Usage: build-dashboard.sh ARCHIVE NEW_DIRECTORY" >&2; exit 2; }
archive=$(realpath "$1")
dest=$(cd "$(dirname "$2")" && pwd -P)/$(basename "$2")
cd "$(dirname "$0")/../.."
root=$(pwd -P)
case "$dest/" in "$root/"*) exit 2;; esac
test "$(uname -sm)" = 'Darwin arm64'
test -z "$(git status --porcelain --untracked-files=all)" || { echo "Commit the build inputs first." >&2; exit 1; }
revision=$(git rev-parse --verify HEAD)
sha() { shasum -a 256 "$1" | cut -d' ' -f1; }
# From the verified release SHASUMS256.txt.asc for node-v24.14.0-darwin-arm64.tar.gz.
expected=a1a54f46a750d2523d628d924aab61758a51c9dad3e0238beb14141be9615dd3
test "$(sha "$archive")" = "$expected"
work=$(mktemp -d "$TMPDIR/project-memory-build.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
mkdir "$dest"
src="$work/src"
mkdir "$src"
git archive "$revision" -- server scripts/mac/dashboard scripts/mac/DashboardBundle.swift scripts/mac/ReviewIcon.swift scripts/mac/ReviewIcon.svg \
    package.json pnpm-lock.yaml | tar -xf - -C "$src"
cd "$src"
test "$(pnpm --version)" = "12.26.0"
pnpm install --prod --frozen-lockfile --offline --ignore-scripts --config.node-linker=hoisted
app="$dest/Project Memory.app"
bundle="$app/Contents"
resources="$bundle/Resources"
engine="$resources/engine"
node="$bundle/Helpers/node"
exe="$bundle/MacOS/ProjectMemory"
mkdir -p "$bundle/MacOS" "$bundle/Helpers" "$engine/node_modules" "$work/Review.iconset"
tar -xzf "$archive" -C "$work" --strip-components=1 node-v24.14.0-darwin-arm64/{bin/node,LICENSE}
cp "$work/bin/node" "$node"
cp "$work/LICENSE" "$resources/Node-LICENSE"
test -z "$(find server ! -type d ! -name '*.ts' -print -quit)"
cp -R server "$engine/"
echo '{"type":"module","private":true}' > "$engine/package.json"
for dep in ajv fast-uri fast-deep-equal require-from-string json-schema-traverse; do
    test -n "$(find "node_modules/$dep" -maxdepth 1 -iname 'license*' -print -quit)"
    cp -R "node_modules/$dep" "$engine/node_modules/"
done
mac=scripts/mac
cp "$mac/dashboard/Info.plist" "$bundle/"
# Only the canonical output path is bound. No checkout or output path is stored.
physical=$(realpath "$app")
seal=$(printf '%s' "$physical" | shasum -a 256 | cut -d' ' -f1)
/usr/bin/plutil -insert ProjectMemoryBuildPathSHA256 -string "$seal" "$bundle/Info.plist"
for client in claude codex grok; do
    install -m 755 "$mac/dashboard/check-$client.command" "$resources/check-$client.command"
    install -m 644 "$mac/dashboard/check-$client.mjs" "$resources/check-$client.mjs"
done
install -m 644 "$mac/dashboard/connection-sample.mjs" "$resources/connection-sample.mjs"
install -m 644 "$mac/dashboard/codex-discovery.mjs" "$resources/codex-discovery.mjs"
mkdir "$resources/Web"
cp "$mac"/dashboard/Web/*.{html,js} "$resources/Web/"
# Compile shared controls separately. Only CSS and its license ship.
mkdir -p "$work/styles/Web"
cp package.json pnpm-lock.yaml "$mac/dashboard/compile-styles.mjs" "$work/styles/"
cp -R "$mac"/dashboard/Web/{style.css,tokens,ui} "$work/styles/Web/"
(
    cd "$work/styles"
    pnpm install --dev --offline --frozen-lockfile --ignore-scripts
    "$node" compile-styles.mjs > "$resources/Web/style.css"
    cp node_modules/tailwindcss/LICENSE "$resources/Tailwind-LICENSE"
)
for token in spacing-control-height spacing-control-inset spacing-control-end spacing-control-icon radius-control text-control; do
    size=$(awk -v key="--$token:" '$1==key {print $2}' "$resources/Web/style.css")
    [[ "$size" =~ ^[1-9][0-9]?px\;$ ]]
    /usr/bin/plutil -insert "Input-$token" -integer "${size%px;}" "$bundle/Info.plist"
done
# Compile the same theme colors into the signed native palette.
for token in edge accent field ink muted canvas bar divider badge badge-text on-accent error; do
    for mode in Dark Light; do
        hex=$(awk -v key="--color-$token:" -v mode="$mode" '
            BEGIN {scheme = "Dark"}
            /^body[.]light [{]$/ {scheme = "Light"}
            $1 == key && scheme == mode {print $2}
        ' "$resources/Web/style.css")
        [[ "$hex" =~ ^#[[:xdigit:]]{6}\;$ ]]
        /usr/bin/plutil -insert "Input$mode$token" -integer "$((16#${hex:1:6}))" "$bundle/Info.plist"
    done
done
xcrun swift "$mac/ReviewIcon.swift" "$mac/ReviewIcon.svg" "$work/Review.iconset"
iconutil --convert icns "$work/Review.iconset" --output "$resources/ProjectMemory.icns"
xcrun swiftc -parse-as-library -target arm64-apple-macosx15.0 "$mac/DashboardBundle.swift" "$mac"/dashboard/Native/*.swift -o "$exe"
test -z "$(find "$app" -type l -print -quit)"
codesign --force --sign - "$node"
codesign --force --sign - "$app"
codesign --verify --strict "$node"
codesign --verify --deep --strict "$app"
test "$(lipo -archs "$node")" = arm64
test "$(env -i PATH=/usr/bin:/bin "$node" --disable-sigusr1 -v)" = v24.14.0
(
    cd "$engine"
    env -i PATH=/usr/bin:/bin "$node" -e '
      for (const dep of ["ajv","fast-uri","fast-deep-equal","require-from-string","json-schema-traverse"]) {
        if (!require.resolve(dep).startsWith(process.cwd()+"/node_modules/")) process.exit(1)
      }
      if (require("ajv/package.json").version !== "8.20.0") process.exit(1)'
    # Listing tools no longer loads the validator. Exercise its packaged
    # dependencies and compile all contracts before accepting this build.
    env -i PATH=/usr/bin:/bin "$node" --input-type=module -e '
      import { receipt } from "./server/lessons/validate.ts";
      if (receipt({version:1,status:"candidate"}).status !== "candidate") process.exit(1)'
    test "$(echo '{}' | env -i PATH=/usr/bin:/bin "$node" --disable-warning=ExperimentalWarning server/cli.ts dashboard)" \
        = '{"ok":false,"state":"unavailable"}'
)
{
    echo "revision=$revision"
    echo "dirty=false"
    echo "lock=$(sha pnpm-lock.yaml)"
    echo "pnpm=$(pnpm --version)"
    echo "archive=node-v24.14.0-darwin-arm64.tar.gz"
    echo "checksum=$expected"
    echo "node=$(sha "$node")"
    echo "architecture=$(lipo -archs "$node")"
    echo "compiler=$(xcrun swiftc --version | head -1)"
    echo "sdk=$(xcrun --show-sdk-version)"
    echo "target=arm64-apple-macosx15.0"
    echo "identifier=local.projectmemory.dashboard"
    echo "executable=$(sha "$exe")"
    codesign -dv --verbose=4 "$app" 2>&1 | grep '^CDHash='
    echo "destination=/Applications/Project Memory.app"
} > "$dest/manifest"
echo "Built $app"
