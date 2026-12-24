import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
const languages = ['en', 'fr', 'de'];

describe('hero image (task 4.1)', () => {
    it.each(languages)('the %s file is a 1440x900 PNG of at most 100 KB', (lng) => {
        const file = path.join(root, 'public/img', `vtherm-hero-${lng}.png`);
        const bytes = fs.readFileSync(file);
        expect(bytes.length).toBeLessThanOrEqual(100 * 1024);
        expect(bytes.subarray(1, 4).toString()).toBe('PNG');
        expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1440, 900]);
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

    it.each(languages)('the %s Dashboard section file is a 1440x900 PNG of at most 150 KB', (lng) => {
        const bytes = fs.readFileSync(path.join(root, 'public/img', `vtherm-dashboard-${lng}.png`));
        expect(bytes.length).toBeLessThanOrEqual(150 * 1024);
        expect(bytes.subarray(1, 4).toString()).toBe('PNG');
        expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1440, 900]);
    });

    it('the three hero files differ from each other', () => {
        const files = languages.map(lng => fs.readFileSync(path.join(root, 'public/img', `vtherm-hero-${lng}.png`)).toString('base64'));
        expect(new Set(files).size).toBe(languages.length);
    });
});

describe('hero image markup in app/[lng]/page.tsx (task 4.2)', () => {
    const page = fs.readFileSync(path.join(root, 'app/[lng]/page.tsx'), 'utf8');
    const image = page.match(/<Image\s[^>]*?src=\{`\/img\/vtherm-hero-[\s\S]*?\/>/)?.[0] ?? '';

    it('renders the localized file with its real size, fluid in its column, eager and high priority, with the localized alt', () => {
        expect(image).toContain('src={`/img/vtherm-hero-${lng}.png`}');
        expect(image).toContain('width={1440}');
        expect(image).toContain('height={900}');
        expect(image).toContain('sizes="(min-width: 1024px) 50vw, 100vw"');
        expect(image).toContain('loading="eager"');
        expect(image).toContain('fetchPriority="high"');
        expect(image).toContain("alt={t('hero.alt')}");
        expect(image).not.toContain('max-w-[');
    });

    it('the declared size is the size of the files (no layout shift)', () => {
        for (const lng of languages) {
            const bytes = fs.readFileSync(path.join(root, 'public/img', `vtherm-hero-${lng}.png`));
            expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1440, 900]);
        }
    });

    it('keeps the DOM order hero, heating section, image (mobile: the image comes last)', () => {
        const hero = page.indexOf('{/* Hero Section');
        const heating = page.indexOf('{/* Heating types */}');
        const img = page.indexOf('vtherm-hero-${lng}.png');
        expect(hero).toBeGreaterThan(0);
        expect(heating).toBeGreaterThan(hero);
        expect(img).toBeGreaterThan(heating);
    });

    it('places the image in the second column of the first row and the heating section on row 2', () => {
        expect(image).toContain('lg:col-start-2 lg:row-start-1');
        expect(page).toContain('lg:col-span-2 lg:row-start-2');
        expect(page).toContain('lg:col-start-1 lg:row-start-1');
        expect(page).toContain('grid grid-cols-1 lg:grid-cols-2 gap-8');
    });
});

describe('install action (task 4.2, gap from the action on mobile)', () => {
    it('is a block-level box on mobile (no inline line strut below the badge) and inline-block from lg', () => {
        const page = fs.readFileSync(path.join(root, 'app/[lng]/page.tsx'), 'utf8');
        expect(page).toMatch(/<HacsInstallBadge className="flex w-fit mx-auto lg:inline-block lg:mx-0" \/>/);
    });
});
