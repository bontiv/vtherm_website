import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Guard for touch targets (issue #250). The 44 px target depends on the input type
// (`pointer-coarse:` variant), never on the viewport width. A mouse user gets the
// compact size at any width, a touch user gets 44 px at any width.
// shortcut: text scan only, no browser render; upgrade to a Playwright check if a real device test is added.

const ROOT = path.resolve(__dirname, '..', '..');
const SCANNED_DIRS = ['app', 'components'];

function listFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : listFiles(full);
        return /\.(tsx|css)$/.test(entry.name) ? [full] : [];
    });
}

const files = SCANNED_DIRS.flatMap(d => listFiles(path.join(ROOT, d)));

// Width overrides of the 44 px rule: `md:min-h-0`, `md:[&_a]:min-h-0`, `md:min-w-0`.
const WIDTH_OVERRIDE = /(?<![\w-])(?:(?:sm|md|lg|xl|2xl):)+(?:\[[^\]\s]+\]:)*min-[hw]-0(?![\w-])/;

// Files that carry the 44 px rule, from PR #229.
const POINTER_COARSE_FILES = [
    'app/[lng]/devices/ListDevices.tsx',
    'app/[lng]/plugins/table.tsx',
    'components/ui/Breadcrumbs.tsx',
    'components/ui/Button.tsx',
    'components/layout/Header.tsx',
    'components/layout/Sidebar.tsx',
    'components/layout/Footer.tsx',
    'components/layout/LanguageLinks.tsx',
];

describe('touch targets use the input type', () => {
    it('has no width override of the 44 px rule', () => {
        const offenders = files
            .filter(f => WIDTH_OVERRIDE.test(readFileSync(f, 'utf8')))
            .map(f => path.relative(ROOT, f));
        expect(offenders).toEqual([]);
    });

    it('detects a width override (self check)', () => {
        expect(WIDTH_OVERRIDE.test('min-h-11 md:min-h-0')).toBe(true);
        expect(WIDTH_OVERRIDE.test('md:[&_a]:min-h-0')).toBe(true);
        expect(WIDTH_OVERRIDE.test('pointer-coarse:min-h-11')).toBe(false);
    });

    it.each(POINTER_COARSE_FILES)('%s uses pointer-coarse:min-h-11', file => {
        expect(existsSync(path.join(ROOT, file))).toBe(true);
        expect(readFileSync(path.join(ROOT, file), 'utf8')).toMatch(/pointer-coarse:(?:\[[^\]\s]+\]:)?min-h-11/);
    });
});
