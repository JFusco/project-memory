#!/bin/sh
# Build a local review window beside this checkout. No registration or installation.
set -eu
umask 077
cd "$(dirname "$0")/../.."
test "$(uname -s)" = Darwin
dest="dist/Project Memory Review.app/Contents"
mkdir -p "$dest/MacOS" "$dest/Resources"
work=$(mktemp -d "${TMPDIR:-/tmp}/project-memory-icon.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
mkdir "$work/Review.iconset"
/usr/bin/xcrun swift scripts/mac/ReviewIcon.swift scripts/mac/ReviewIcon.svg "$work/Review.iconset"
/usr/bin/iconutil --convert icns "$work/Review.iconset" --output "$dest/Resources/ProjectMemoryReview.icns"
cat > "$dest/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Project Memory Review</string>
  <key>CFBundleDisplayName</key><string>Project Memory Review</string>
  <key>CFBundleExecutable</key><string>ProjectMemoryReview</string>
  <key>CFBundleIdentifier</key><string>local.projectmemory.review</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleIconFile</key><string>ProjectMemoryReview.icns</string>
  <key>CFBundleVersion</key><string>2</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
/usr/bin/xcrun swiftc scripts/mac/Review.swift -o "$dest/MacOS/ProjectMemoryReview"
echo "Built Project Memory Review"
