import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// devices-support-first, group 2: the skip link and the text colour of the filter fields.
// Both components are checked on the source (the list is a client component with hooks).
const read = (file: string) => readFileSync(path.resolve(__dirname, '../..', file), 'utf8');
const PAGE = read('app/[lng]/devices/page.tsx');
const LIST = read('app/[lng]/devices/ListDevices.tsx');

describe('skip to results link', () => {
    it('is the first element the devices page renders, before the breadcrumbs', () => {
        const link = PAGE.indexOf('<a href="#devices-results"');
        expect(link).toBeGreaterThan(-1);
        expect(link).toBeLessThan(PAGE.indexOf('<Breadcrumbs'));
        expect(PAGE.slice(PAGE.indexOf('return <>'), link)).not.toMatch(/<[A-Za-z]/);
    });

    it('is hidden until focused and is 44 px tall under a coarse pointer', () => {
        const tag = PAGE.match(/<a href="#devices-results"[^>]*>/)![0];
        expect(tag).toContain('sr-only');
        expect(tag).toContain('focus:not-sr-only');
        expect(tag).toContain('pointer-coarse:focus:min-h-11');
    });

    it('points to the results line, which can take focus', () => {
        expect(LIST.match(/id="devices-results"/g)).toHaveLength(1);
        expect(LIST).toMatch(/<p id="devices-results" tabIndex=\{-1\} role="status"/);
    });

    it.each(['en', 'fr', 'de'])('has the skip_results text in %s', (lng) => {
        const json = JSON.parse(read(`public/locales/${lng}/devices.json`));
        expect(typeof json.skip_results).toBe('string');
        expect(json.skip_results.length).toBeGreaterThan(3);
        expect(PAGE).toContain("t('skip_results')");
    });
});

describe('filter fields colour', () => {
    it('takes the text colour from the foreground token and the dark field from the surface token', () => {
        const form = LIST.match(/<form [^>]*>/)![0];
        expect(form).toContain('text-foreground');
        expect(form).not.toMatch(/text-gray-|dark:text-vtherm-light/);
        expect(LIST).not.toContain('dark:bg-vtherm-secondary/60');
        expect(LIST.match(/dark:bg-surface/g)).toHaveLength(3);
        expect(LIST).not.toMatch(/placeholder:text-slate-|dark:placeholder:/);
    });
});
