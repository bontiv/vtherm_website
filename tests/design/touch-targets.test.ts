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
// Exact number of `pointer-coarse:min-h-11` per file: removing one fails the test.
const POINTER_COARSE_FILES: [string, number][] = [
    ['app/[lng]/devices/ListDevices.tsx', 4],
    ['app/[lng]/plugins/table.tsx', 4],
    ['components/ui/Breadcrumbs.tsx', 1],
    ['components/ui/Button.tsx', 1],
    ['components/layout/Header.tsx', 2],
    ['components/layout/Sidebar.tsx', 2],
    ['components/layout/Footer.tsx', 2],
    ['components/layout/LanguageLinks.tsx', 1],
    ['app/[lng]/page.tsx', 7],
    ['app/[lng]/quick-start/trv/page.tsx', 1],
    ['app/[lng]/versus/better-thermostat/page.tsx', 1],
    ['app/[lng]/versus/generic-thermostat/page.tsx', 1],
    ['app/[lng]/versus/smart-autotune-thermostat/page.tsx', 1],
    ['components/quickstart/DashboardSection.tsx', 1],
    ['components/quickstart/MandatorySections.tsx', 1],
    ['components/quickstart/RelatedLinks.tsx', 1],
    ['components/ui/BackToTop.tsx', 1],
    ['components/versus/StrengthList.tsx', 1],
    ['components/HacsInstallBadge.tsx', 1],
    ['app/[lng]/debugger/components/ConfigPanel.tsx', 4],
    ['app/[lng]/debugger/components/LogGraph.tsx', 1],
    ['app/[lng]/debugger/components/LogViewer.tsx', 5],
    ['app/[lng]/debugger/components/ParsingProgress.tsx', 1],
    ['app/[lng]/debugger/components/ThermostatSummary.tsx', 1],
    ['app/[lng]/debugger/components/Toolbar.tsx', 3],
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

    it.each(POINTER_COARSE_FILES)('%s has %i pointer-coarse:min-h-11', (file, expected) => {
        expect(existsSync(path.join(ROOT, file))).toBe(true);
        const matches = readFileSync(path.join(ROOT, file), 'utf8').match(/pointer-coarse:(?:\[[^\]\s]+\]:)?min-h-11/g);
        expect(matches?.length ?? 0).toBe(expected);
    });

    it('keeps a 44 px target for the ApexCharts legend on touch', () => {
        const css = readFileSync(path.join(ROOT, 'app/globals.css'), 'utf8');
        expect(css).toMatch(/@media \(pointer: coarse\)\s*\{\s*\.apexcharts-legend-series\s*\{[^}]*min-height: 44px/);
    });
});
