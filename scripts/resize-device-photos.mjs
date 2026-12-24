/**
 * resize-device-photos.mjs
 *
 * Shrinks every photo in public/img/devices to at most 512 px on the long side.
 * Keeps the format and the aspect ratio, never upscales, and leaves files that
 * are already small untouched. Safe to run again.
 *
 * Uses `sharp`, which Next.js installs. It is not listed in package.json.
 *
 * Usage:
 *   node scripts/resize-device-photos.mjs
 */

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const DIR = 'public/img/devices';
const MAX = 512;

for (const file of fs.readdirSync(DIR).sort()) {
    const full = path.join(DIR, file);
    const image = sharp(full);
    const { width, height, format } = await image.metadata();
    if (Math.max(width, height) <= MAX) continue;
    const buffer = await image
        .resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
        .toFormat(format)
        .toBuffer();
    fs.writeFileSync(full, buffer);
    console.log(`${file}: ${width}x${height} -> ${MAX} px, ${fs.statSync(full).size} bytes`);
}
