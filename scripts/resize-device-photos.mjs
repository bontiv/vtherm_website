/**
 * resize-device-photos.mjs
 *
 * Shrinks every photo in public/img/devices to at most 512 px on the long side.
 * Keeps the format and the aspect ratio, never upscales, and leaves files that
 * are already small untouched. Safe to run again.
 *
 * `sharp` is not listed in package.json: it comes from Next.js, which depends on it
 * (it is a transitive dependency; do not add it here).
 * Files are overwritten in place (git keeps the originals). Files that are not
 * png, jpg, jpeg or webp are skipped with a message.
 *
 * Usage:
 *   node scripts/resize-device-photos.mjs [--dry-run]
 *
 * --dry-run lists what would be resized and writes nothing.
 */

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const DIR = 'public/img/devices';
const MAX = 512;
const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const DRY = process.argv.includes('--dry-run');

for (const file of fs.readdirSync(DIR).sort()) {
    const full = path.join(DIR, file);
    if (!EXT.has(path.extname(file).toLowerCase())) {
        console.log(`${file}: skipped (not an image file)`);
        continue;
    }
    const image = sharp(full);
    const { width, height, format } = await image.metadata();
    if (Math.max(width, height) <= MAX) continue;
    if (DRY) {
        console.log(`${file}: ${width}x${height} -> would shrink to ${MAX} px (dry run)`);
        continue;
    }
    const buffer = await image
        .resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
        .toFormat(format)
        .toBuffer();
    fs.writeFileSync(full, buffer);
    console.log(`${file}: ${width}x${height} -> ${MAX} px, ${fs.statSync(full).size} bytes`);
}
