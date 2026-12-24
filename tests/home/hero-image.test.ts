import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
const languages = ['en', 'fr', 'de'];

describe('hero image (task 4.1)', () => {
    it.each(languages)('the %s file is a 780x310 PNG of at most 100 KB', (lng) => {
        const file = path.join(root, 'public/img', `vtherm-hero-${lng}.png`);
        const bytes = fs.readFileSync(file);
        expect(bytes.length).toBeLessThanOrEqual(100 * 1024);
        expect(bytes.subarray(1, 4).toString()).toBe('PNG');
        expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([780, 310]);
    });

    it.each(languages)('home.json (%s) has a non-empty hero.alt', (lng) => {
        const home = JSON.parse(fs.readFileSync(path.join(root, 'public/locales', lng, 'home.json'), 'utf8'));
        expect(home.hero.alt.trim().length).toBeGreaterThan(0);
    });

    it('the hero files differ from the file of the Dashboard section (no image loaded twice)', () => {
        for (const lng of languages) {
            const hero = fs.readFileSync(path.join(root, 'public/img', `vtherm-hero-${lng}.png`));
            const dashboard = fs.readFileSync(path.join(root, 'public/img', `vtherm-dashboard-${lng}.png`));
            expect(hero.equals(dashboard)).toBe(false);
        }
    });
});
