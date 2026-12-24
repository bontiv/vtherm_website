import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
const devices: { img: string, slug: string }[] = JSON.parse(fs.readFileSync(path.join(root, 'devicesdb/devices.json'), 'utf8'));
const sources: { images: Record<string, { url: string, host: string }> } = JSON.parse(fs.readFileSync(path.join(root, 'devicesdb/image-sources.json'), 'utf8'));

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
});
