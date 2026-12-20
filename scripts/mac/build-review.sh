#!/bin/sh
# Build a local review window beside this checkout. No registration or installation.
set -eu
umask 077
cd "$(dirname "$0")/../.."
test "$(uname -s)" = Darwin
dest="dist/Project Memory Review.app/Contents"
mkdir -p "$dest/MacOS"
cat > "$dest/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Project Memory Review</string>
  <key>CFBundleDisplayName</key><string>Project Memory Review</string>
  <key>CFBundleExecutable</key><string>ProjectMemoryReview</string>
  <key>CFBundleIdentifier</key><string>local.projectmemory.review</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
/usr/bin/xcrun swiftc scripts/mac/Review.swift -o "$dest/MacOS/ProjectMemoryReview"
echo "Built Project Memory Review"
