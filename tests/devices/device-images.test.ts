import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
const devices: { img: string, slug: string }[] = JSON.parse(fs.readFileSync(path.join(root, 'devicesdb/devices.json'), 'utf8'));
const sources: { images: Record<string, { url: string, host: string }> } = JSON.parse(fs.readFileSync(path.join(root, 'devicesdb/image-sources.json'), 'utf8'));

const MAX_PX = 512;

/** Width and height read from the file header (PNG, JPEG or WebP), no image library needed. */
function imageSize(file: string): { width: number, height: number } {
    const b = fs.readFileSync(file);
    if (b.toString('latin1', 1, 4) === 'PNG') return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
    if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
        const kind = b.toString('latin1', 12, 16);
        if (kind === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
        if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { width: 1 + (v & 0x3fff), height: 1 + ((v >> 14) & 0x3fff) }; }
        return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
        let i = 2;
        while (i < b.length) {
            const marker = b[i + 1];
            if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
            i += 2 + b.readUInt16BE(i + 2);
        }
    }
    throw new Error(`Unknown image format: ${file}`);
}

describe('device photos', () => {
    it('are all local files under public/ and none is an http URL', () => {
        const remote = devices.filter(d => /^https?:/i.test(d.img)).map(d => d.img);
        expect(remote).toEqual([]);
        const missing = devices.filter(d => !d.img.startsWith('/') || !fs.existsSync(path.join(root, 'public', d.img))).map(d => d.img);
        expect(missing).toEqual([]);
    });

    it('keep the original address of every copied photo in image-sources.json', () => {
        const copied = devices.map(d => d.img).filter(img => img.startsWith('/img/devices/'));
        expect(copied.length).toBeGreaterThan(0);
        expect(Object.keys(sources.images).sort()).toEqual([...new Set(copied)].sort());
        for (const s of Object.values(sources.images)) {
            expect(s.url).toMatch(/^https:\/\//);
            expect(new URL(s.url).host).toBe(s.host);
        }
    });

    it('are at most 512 px wide and 512 px tall', () => {
        const dir = path.join(root, 'public/img/devices');
        const files = fs.readdirSync(dir);
        expect(files.length).toBeGreaterThan(0);
        const tooBig = files.filter(f => {
            const { width, height } = imageSize(path.join(dir, f));
            return width > MAX_PX || height > MAX_PX;
        });
        expect(tooBig).toEqual([]);
    });
});
