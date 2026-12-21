import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test(
  "the Mac app includes the declared icon at standard and Retina sizes",
  { skip: process.platform !== "darwin" },
  (t) => {
    const dir = mkdtempSync(join(tmpdir(), "pm-mac-app-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const scripts = join(dir, "scripts/mac");
    mkdirSync(scripts, { recursive: true });
    for (const file of [
      "ReviewIcon.svg",
      "ReviewIcon.swift",
      "Review.swift",
      "build-review.sh",
    ])
      copyFileSync(join("scripts/mac", file), join(scripts, file));
    execFileSync("/bin/sh", [join(scripts, "build-review.sh")], {
      cwd: dir,
      timeout: 90000,
    });
    const contents = join(dir, "dist/Project Memory Review.app/Contents");
    const icon = execFileSync(
      "/usr/bin/plutil",
      [
        "-extract",
        "CFBundleIconFile",
        "raw",
        "-o",
        "-",
        join(contents, "Info.plist"),
      ],
      { encoding: "utf8" },
    ).trim();
    assert.equal(icon, "ProjectMemoryReview.icns");
    const set = join(dir, "test.iconset");
    execFileSync("/usr/bin/iconutil", [
      "-c",
      "iconset",
      join(contents, "Resources", icon),
      "-o",
      set,
    ]);
    for (const size of [16, 32, 128, 256, 512]) {
      for (const density of [1, 2]) {
        const suffix = density === 2 ? "@2x" : "";
        const data = readFileSync(
          join(set, `icon_${size}x${size}${suffix}.png`),
        );
        assert.equal(data.readUInt32BE(16), size * density);
        assert.equal(data.readUInt32BE(20), size * density);
      }
    }
  },
);
