// news-image-20261127 entry: writes /output/entry.png — Friday 27 November 2026 in one image.
//
// Layout: news-2026-11-27.html (1024×1024, inline SVG scenes, a dotted map, a numbers panel,
// a two-way date check). It was screenshotted once with headless Chrome; the PNG beside this
// file is the result, and this program copies those exact bytes to the output directory.
//
// Node 22, standard library only, no network. The copy is checked in memory before it is
// written, and read back afterwards, so a truncated or damaged file cannot pass silently.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1024 * 1024;

const root = dirname(fileURLToPath(import.meta.url));
const source = join(root, 'entry.png');
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outputDir, 'entry.png');

function fail(message) {
  console.error(`entry: ${message}`);
  process.exit(1);
}

if (!existsSync(source)) fail(`no entry.png beside main.ts (looked in ${root})`);

const image = readFileSync(source);

if (image.length === 0) fail('entry.png is empty');
if (image.length > MAX_BYTES) fail(`entry.png is ${image.length} bytes, over the 1 MiB limit`);
if (!image.subarray(0, 8).equals(PNG_SIGNATURE)) fail('entry.png is not a PNG');
if (image.readUInt32BE(16) !== 1024 || image.readUInt32BE(20) !== 1024) {
  fail(`entry.png is ${image.readUInt32BE(16)}×${image.readUInt32BE(20)}, not 1024×1024`);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(target, image);

const written = readFileSync(target);
if (!written.equals(image)) fail('the file written back does not match entry.png');

const sha256 = createHash('sha256').update(written).digest('hex');
console.log(`entry.png: ${written.length} bytes, sha256 ${sha256}, written to ${target}`);
