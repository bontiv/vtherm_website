import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Step 3 of devices-support-first: source guards for the outline and the photo box (the component is a client
// component with hooks, so the markup is checked on the source, not rendered).
const SRC = readFileSync(path.resolve(__dirname, '../../app/[lng]/devices/ListDevices.tsx'), 'utf8');

describe('ListDevices.tsx markup', () => {
    it('has one h2 (per state section) and no h3, so the outline is h1 then four h2', () => {
        expect(SRC.match(/<h2[\s>]/g)).toHaveLength(1);
        expect(SRC).not.toMatch(/<h[3-6][\s>]/);
        expect(SRC).not.toContain("t('all-devices')}</h2>");
    });

    it('builds the state word only through deviceStateLabel (one component)', () => {
        expect(SRC).not.toContain("'states.' +");
        expect(SRC).not.toContain('states.${');
        expect(SRC.match(/deviceStateLabel\(/g)?.length).toBeGreaterThanOrEqual(2);
    });

    it('says an empty result in the one status region, not in a second paragraph', () => {
        expect(SRC.match(/role="status"/g)).toHaveLength(1);
        expect(SRC).toMatch(/role="status"[^\n]*list\.empty/);
        expect(SRC.match(/list\.empty/g)).toHaveLength(1);
    });

    it('gives the photo a sizes attribute for the 72 px row box and the tile slot', () => {
        expect(SRC).toContain('sizes="(min-width: 768px) 336px, 72px"');
    });

    it('marks the photo as decorative, contained, with width and height set', () => {
        expect(SRC).toMatch(/<Image[^>]*object-contain[^>]*alt=""[^>]*width=\{336\}[^>]*height=\{252\}/);
    });

    it('gives the photo slot a 72 px square below md and a 4:3 box from md (no fixed height)', () => {
        expect(SRC).toContain('h-18 w-18 md:h-auto md:w-full md:aspect-[4/3] shrink-0');
        expect(SRC).not.toContain('md:h-32');
        expect(SRC).not.toMatch(/<Image[^>]*\bp-1\b/);
    });

    it('softens the photo box in dark mode without a new palette class', () => {
        expect(SRC).toContain('bg-white dark:bg-slate-200');
        expect(SRC).toContain('dark:mix-blend-multiply');
    });

    it('renders the buy slot in every device, outside the `affiliateUrl &&` test', () => {
        expect(SRC).toMatch(/<div data-slot="buy" className="[^"]*">\s*\{affiliateUrl && <a /);
    });

    it('keeps the buy link reachable by name and as a 44 px touch target', () => {
        expect(SRC).toContain('<span className="sr-only md:not-sr-only">{t(\'buy\')}</span>');
        expect(SRC).toMatch(/<a href=\{affiliateUrl\}[^>]*pointer-coarse:min-h-11 pointer-coarse:min-w-11/);
    });

    it('lays the list out as a grid from md (2, 3 then 4 columns) and reserves two title lines', () => {
        expect(SRC).toContain('md:grid md:grid-cols-2 md:gap-x-4 md:gap-y-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5');
        expect(SRC).toContain('font-semibold text-foreground md:line-clamp-2');
    });

    it('keys the tiles with deviceKey (unique by construction), not slug-model', () => {
        expect(SRC).toContain('key={deviceKey(x)}');
        expect(SRC).not.toContain('key={`${x.slug}-${x.model}`}');
    });

    it('switches the row to a tile from md (item, link, list) and reserves the brand line', () => {
        expect(SRC).toMatch(/<li className="[^"]*md:grid md:row-span-4 md:grid-rows-subgrid[^"]*"/);
        expect(SRC).toMatch(/<LinkLocale [^>]*className="[^"]*md:grid md:items-start md:row-span-3 md:grid-rows-subgrid[^"]*md:p-3[^"]*"/);
        expect(SRC).toMatch(/<ul className="[^"]*md:grid /);
        expect(SRC).toContain('text-sm text-foreground-muted md:line-clamp-2');
    });

    it('lets the tile rows share height through subgrid, with no fixed minimum for the title, type or buy slot', () => {
        expect(SRC).not.toMatch(/md:min-h-(10|11|12)/);
        expect(SRC).toContain('md:contents');
    });

    it('does not clip the focus ring of the tile link (no overflow-hidden on the item)', () => {
        expect(SRC).not.toContain('overflow-hidden');
    });

    it('shows the state as a mark from md and keeps its word, after the name, for assistive technology', () => {
        expect(SRC).toContain('<SupportState state={state} t={t} iconOnlyFromMd />');
        const link = SRC.slice(SRC.indexOf('<LinkLocale href'), SRC.indexOf('</LinkLocale>'));
        expect(link.indexOf('{deviceName}')).toBeLessThan(link.indexOf('<SupportState'));
        const state = readFileSync(path.resolve(__dirname, '../../components/devices/SupportState.tsx'), 'utf8');
        expect(state).toContain("<span className='md:sr-only'>{label}</span>");
        expect(state).toContain("aria-hidden='true'");
        // Below md the state stays on top visually (it is after the name in the DOM); from md it sits on the photo.
        expect(SRC).toContain('order-first flex md:absolute');
    });

    it('gives the state mark an opaque dark-mode backing so it reads over the light photo box (3:1 for non-text)', () => {
        const state = readFileSync(path.resolve(__dirname, '../../components/devices/SupportState.tsx'), 'utf8');
        expect(state).toContain('md:dark:bg-slate-900');
    });

    it('keeps the two-line clamp of the state description from leaking a third line (margin, not padding)', () => {
        expect(SRC).toContain('mb-2 text-foreground-muted line-clamp-2 md:line-clamp-none');
        expect(SRC).not.toMatch(/pb-2 line-clamp-2/);
    });

    it('keeps the brand chips neutral (no state or accent hue)', () => {
        expect(SRC).toContain("'border-border! text-foreground!");
    });

    it('names the buy link by the device (sr-only name next to the label)', () => {
        expect(SRC).toMatch(/<span className="sr-only md:not-sr-only">\{t\('buy'\)\}<\/span>\s*<span className="sr-only">\{deviceName\}<\/span>/);
    });

    it('announces the count in a status region', () => {
        expect(SRC).toContain('role="status"');
    });

    it('replaces the state select by four toggles that follow the URL (aria-pressed)', () => {
        expect(SRC).not.toContain('name="support"');
        expect(SRC).toContain('aria-pressed={filters.state === state}');
        expect(SRC).toContain('DEVICE_STATES.map');
    });

    it('sets the manufacturer parameter from a brand chip and clears it when pressed again', () => {
        expect(SRC).toContain("updateFilters({ manufacturer: pressed ? '' : brand })");
    });

    it('hides the secondary filters below md only, with aria-expanded on the disclosure', () => {
        expect(SRC).toContain("showMore ? 'flex' : 'hidden'} md:flex");
        expect(SRC).toContain('aria-expanded={showMore}');
    });
});

// `lib/devicecontent.ts` imports `fs` and `path`: a client component that imports a value from it fails `next build`
// (Module not found: Can't resolve 'fs'). Type-only imports are erased and fine.
describe('client files stay free of Node modules', () => {
    it.each([
        'app/[lng]/devices/ListDevices.tsx',
        'components/devices/SupportState.tsx',
        'lib/devices-list.ts',
    ])('%s imports no value from lib/devicecontent', (file) => {
        const src = readFileSync(path.resolve(__dirname, '../..', file), 'utf8');
        expect(src).not.toMatch(/^import (?!type\b)[^;]*from ['"]@\/lib\/devicecontent['"]/m);
        expect(src).not.toMatch(/from ['"](fs|path|node:[a-z]+)['"]/);
    });
});
