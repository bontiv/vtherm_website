import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Guard for #215 group 4: the home page has no closing call to action block.
// shortcut: text scan only, no render; upgrade to a render check if a browser test is added.
const ROOT = path.resolve(__dirname, '..', '..');
const page = readFileSync(path.join(ROOT, 'app/[lng]/page.tsx'), 'utf8');

describe('home page closing block', () => {
    it('does not use CtaSection', () => {
        expect(page).not.toMatch(/CtaSection/);
    });

    it('keeps the installation guide link', () => {
        expect(page).toContain('href="/docs/installation/"');
    });

    it.each(['en', 'fr', 'de'])('has no cta keys in %s/home.json', (lng) => {
        const json = JSON.parse(readFileSync(path.join(ROOT, `public/locales/${lng}/home.json`), 'utf8'));
        expect(json).not.toHaveProperty('cta');
    });
});

// Guard for #215 group 6: three feature rows, six documentation links, no card.
describe('home feature rows', () => {
    const rows = [...page.matchAll(/\{ key: '(\w+)', links: \[([^\]]*)\]/g)];

    it('has three rows of two documentation links, plus the comparison link', () => {
        expect(rows).toHaveLength(3);
        const hrefs = rows.flatMap(row => [...row[2].matchAll(/href: '([^']*)'/g)].map(m => m[1]));
        expect(hrefs.sort()).toEqual([
            '/docs/algorithms/',
            '/docs/feature-central-boiler/',
            '/docs/feature-heating-failure-detection/',
            '/docs/feature-power/',
            '/docs/feature-presence/',
            '/docs/feature-window/',
        ]);
        expect(page).toContain('href="/versus/"');
        expect(page).not.toMatch(/FeatureCard|FEATURES\b/);
    });

    it.each(['en', 'fr', 'de'])('has a title, a text and two link labels per row in %s', (lng) => {
        const json = JSON.parse(readFileSync(path.join(ROOT, `public/locales/${lng}/home.json`), 'utf8'));
        for (const row of rows) {
            const node = json.rows?.[row[1]];
            expect(node?.title, row[1]).toBeTruthy();
            expect(node?.desc, row[1]).toBeTruthy();
            for (const link of row[2].matchAll(/key: '(\w+)'/g)) expect(node?.links?.[link[1]], link[1]).toBeTruthy();
        }
        expect(json).not.toHaveProperty('cards');
        expect(json).not.toHaveProperty('learn-more');
    });

    it('gives every row link a 44 px touch target', () => {
        const links = page.slice(page.indexOf('{/* VTherm Dashboard */}'), page.indexOf('{/* Community tools */}'));
        const summary = page.slice(page.indexOf('<summary'), page.indexOf('</summary>'));
        const classes = [...(links + summary).matchAll(/<(?:a|Link|LinkLocale|summary)\b[^>]*?className="([^"]*)"/g)].map(m => m[1]);
        // dashboard link, three rows x two links, comparison link, installation link, press summary
        expect(classes.length).toBeGreaterThanOrEqual(5);
        expect(summary).toContain('<summary');
        for (const cls of classes) {
            expect(cls).toContain('pointer-coarse:min-h-11');
            expect(cls).not.toContain('cyan-700');
        }
    });
});

// Guard for #215 group 7: tools and press references are plain rows.
describe('home tools and press rows', () => {
    const press = readFileSync(path.join(ROOT, 'components/PressReferenceCard.tsx'), 'utf8');
    const toolsStart = page.indexOf('TOOLS.map');
    const tools = page.slice(toolsStart, page.indexOf('{/* Press references */}'));

    it('renders the tool links without tint, border or padding box', () => {
        expect(toolsStart).toBeGreaterThan(-1);
        expect(tools).not.toMatch(/\b(bg-|border|rounded-|p-\d|shadow)/);
        expect(tools).toContain('pointer-coarse:min-h-11');
    });

    it('renders the press link without tint, border or shadow, and keeps the empty logo alt', () => {
        const anchor = press.slice(press.indexOf('<a'), press.indexOf('>', press.indexOf('className=')));
        expect(anchor).not.toMatch(/\b(bg-|border|rounded-|p-\d|shadow)/);
        expect(anchor).toContain('pointer-coarse:min-h-11');
        expect(press).toContain('alt=""');
    });
});

// Guard for #215 groups 5 and 8: below the hero, the heating panel is the only tinted panel.
describe('home single panel', () => {
    const below = page.slice(page.indexOf('{/* Heating types */}'));
    const dashboard = page.slice(page.indexOf('{/* VTherm Dashboard */}'), page.indexOf('{/* Features Grid */}'));

    it('holds at most one rounded-2xl element with a bg- tint below the Heating types comment', () => {
        const panels = below.split('\n').filter(line => /rounded-2xl/.test(line) && /\bbg-/.test(line));
        expect(panels.length).toBeLessThanOrEqual(1);
    });

    it('renders the Dashboard section without tint, border or padding box, with its localized image', () => {
        const open = dashboard.slice(dashboard.indexOf('<section'), dashboard.indexOf('>', dashboard.indexOf('<section')));
        expect(open).not.toMatch(/\b(bg-|border|rounded-|p-\d|md:p-)/);
        expect(dashboard).toContain('alt={t(\'dashboard.alt\')}');
    });

    it('uses the flat heating tile on the home page only', () => {
        expect(page).toMatch(/<HeatingTypeCard\s+flat\b/);
        const quick = readFileSync(path.join(ROOT, 'app/[lng]/quick-start/page.tsx'), 'utf8');
        expect(quick).not.toMatch(/HeatingTypeCard\s+flat/);
    });
});
