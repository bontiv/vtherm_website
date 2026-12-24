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
