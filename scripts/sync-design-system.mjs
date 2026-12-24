#!/usr/bin/env node
// Copies the Elevated design system's brand tokens and fonts into src/design-system/.
//
// The Elevated-Design-System repo is private, so the public site vendors the generated
// files instead of installing the package at build time. To update:
//
//   git clone --depth 1 --branch vX.Y.Z https://github.com/Elevated-Thinking/Elevated-Design-System ../elevated-design-system
//   node scripts/sync-design-system.mjs ../elevated-design-system
//
// Never edit src/design-system/ by hand. Change the design system, release it, then sync.

import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

const source = resolve(process.argv[2] ?? "../elevated-design-system");
const target = resolve("src/design-system");

const pkg = JSON.parse(readFileSync(join(source, "package.json"), "utf8"));
if (pkg.name !== "@elevated-thinking/design-system") {
  console.error(
    `${source} is not the Elevated design system (found ${pkg.name}).`
  );
  process.exit(1);
}

let commit = "unknown";
try {
  commit = execFileSync("git", ["-C", source, "rev-parse", "--short", "HEAD"], {
    encoding: "utf8",
  }).trim();
} catch {
  // Not a git checkout; the version is still recorded.
}

rmSync(target, { recursive: true, force: true });
mkdirSync(join(target, "fonts"), { recursive: true });

// Brand semantic tokens: the kit's tokens for the marketing site (not the Carbon theme).
for (const file of ["primitives.css", "semantic.css", "typography.css"]) {
  copyFileSync(join(source, "dist/css", file), join(target, file));
}

// Self-hosted Manrope, Source Sans 3 and Source Code Pro, with their licenses.
const fontDir = join(source, "dist/fonts");
for (const file of readdirSync(fontDir)) {
  if (/\.(woff2|txt|css)$/.test(file))
    copyFileSync(join(fontDir, file), join(target, "fonts", file));
}

writeFileSync(
  join(target, "VERSION.json"),
  `${JSON.stringify({ package: pkg.name, version: pkg.version, commit }, null, 2)}\n`
);

console.log(
  `Synced ${pkg.name}@${pkg.version} (${commit}) into src/design-system/.`
);
