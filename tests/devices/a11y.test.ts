import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// devices-support-first, group 2: the skip link and the text colour of the filter fields.
// Both components are checked on the source (the list is a client component with hooks).
const read = (file: string) => readFileSync(path.resolve(__dirname, '../..', file), 'utf8');
const PAGE = read('app/[lng]/devices/page.tsx');
const LIST = read('app/[lng]/devices/ListDevices.tsx');
// A class is matched as a whole token: `toContain('sr-only')` also matches `focus:not-sr-only`.
const hasClass = (source: string, cls: string) => new RegExp(`(^|[\\s"'])${cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[\\s"'])`).test(source);

describe('skip to results link', () => {
    it('is the first element of the devices page content, before the breadcrumbs', () => {
        const link = PAGE.indexOf('<a href="#devices-results"');
        expect(link).toBeGreaterThan(-1);
        expect(link).toBeLessThan(PAGE.indexOf('<Breadcrumbs'));
        expect(PAGE.slice(PAGE.indexOf('return <>'), link)).not.toMatch(/<[A-Za-z]/);
    });

    it('is hidden until focused and is 44 px tall under a coarse pointer', () => {
        const tag = PAGE.match(/<a href="#devices-results"[^>]*>/)![0];
        expect(hasClass(tag, 'sr-only')).toBe(true);
        expect(hasClass(tag, 'focus:not-sr-only')).toBe(true);
        expect(hasClass(tag, 'pointer-coarse:focus:min-h-11')).toBe(true);
    });

    it('points to the results line, which can take focus', () => {
        expect(LIST.match(/id="devices-results"/g)).toHaveLength(1);
        expect(LIST).toMatch(/<p id="devices-results" tabIndex=\{-1\} role="status"/);
    });

    it('clears the sticky header (64 px + 1 px border) when it takes focus', () => {
        const tag = LIST.match(/<p id="devices-results"[^>]*>/)![0];
        expect(hasClass(tag, 'scroll-mt-20')).toBe(true);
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
        expect(hasClass(form, 'text-foreground')).toBe(true);
        expect(form).not.toMatch(/text-gray-|dark:text-vtherm-light/);
        expect(hasClass(LIST, 'dark:bg-vtherm-secondary/60')).toBe(false);
        expect(LIST.match(/(?<=[\s"'])dark:bg-surface(?=[\s"'])/g)).toHaveLength(3);
        expect(LIST).not.toMatch(/placeholder:text-slate-|dark:placeholder:/);
    });
});
