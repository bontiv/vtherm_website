import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Guard for the visual system (openspec/changes/unify-visual-system, design.md D6, task 1.3).
// Headings take their size, weight, color and line height from app/globals.css.
// A heading tag must not carry a `text-*` size or color, a `font-*` weight or a `leading-*` utility.
// Whole files are scanned because a tag can span several lines.

const ROOT = path.resolve(__dirname, '..', '..');
const SCANNED_DIRS = ['app', 'components'];

// Same pattern as the heading check of the verification plan in design.md.
const HEADING_OVERRIDE = /<h[1-4]\b[^>]*?(?<![\w-])(?:[a-z-]+:)*(?:text-(?:xs|sm|base|lg|xl|\dxl|white|black|transparent|\[[^\]]+\]|[a-z]+-[a-z0-9/]+)|font-(?:thin|light|normal|medium|semibold|bold|black)|leading-[\w.\[\]-]+)(?![\w-])/g;

// Files that still carry a heading override (74 matches in 30 files on `latest`).
// Each later task removes its files from this list; the list is empty at the end of task 2.4.
const ALLOW_LIST: string[] = [
    'app/(nolang)/page.tsx',
    'app/[lng]/debugger/components/ConfigPanel.tsx',
    'app/[lng]/debugger/components/DropZone.tsx',
    'app/[lng]/debugger/components/FeatureTimeline.tsx',
    'app/[lng]/debugger/components/LogGraph.tsx',
    'app/[lng]/debugger/components/LogViewer.tsx',
    'app/[lng]/debugger/components/PercentGraph.tsx',
    'app/[lng]/debugger/debugger.tsx',
    'app/[lng]/devices/Construction.tsx',
    'app/[lng]/devices/ListDevices.tsx',
    'app/[lng]/page.tsx',
    'app/[lng]/plugins/card.tsx',
    'app/[lng]/plugins/modal.tsx',
    'app/[lng]/plugins/table.tsx',
    'app/[lng]/quick-start/heat-pump/page.tsx',
    'app/[lng]/quick-start/pellet-stove/page.tsx',
    'app/[lng]/quick-start/pilot-wire/page.tsx',
    'app/[lng]/quick-start/trv/page.tsx',
    'app/[lng]/versus/better-thermostat/page.tsx',
    'app/[lng]/versus/generic-thermostat/page.tsx',
    'app/[lng]/versus/page.tsx',
    'app/[lng]/versus/smart-autotune-thermostat/page.tsx',
    'components/NotFoundContent.tsx',
    'components/quickstart/DashboardSection.tsx',
    'components/quickstart/MandatorySections.tsx',
    'components/quickstart/RelatedLinks.tsx',
    'components/quickstart/TutorialSteps.tsx',
    'components/ui/CtaSection.tsx',
    'components/ui/PageHeader.tsx',
    'components/versus/StrengthList.tsx',
];

function listTsx(dir: string): string[] {
    return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
        const rel = path.posix.join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : listTsx(rel);
        return entry.name.endsWith('.tsx') ? [rel] : [];
    });
}

function overrides(file: string): string[] {
    const source = readFileSync(path.join(ROOT, file), 'utf8');
    return [...source.matchAll(HEADING_OVERRIDE)].map((m) => m[0].replace(/\s+/g, ' '));
}

const files = SCANNED_DIRS.flatMap(listTsx).sort();
const withOverride = new Map(files.map((f) => [f, overrides(f)] as const).filter(([, o]) => o.length > 0));

describe('visual system guard: headings', () => {
    it('finds no heading override outside the allow-list', () => {
        const offenders = [...withOverride].filter(([f]) => !ALLOW_LIST.includes(f));
        expect(offenders.map(([f, o]) => `${f}: ${o.join(' | ')}`)).toEqual([]);
    });

    it('keeps only files with an override in the allow-list', () => {
        const stale = ALLOW_LIST.filter((f) => !withOverride.has(f));
        expect(stale).toEqual([]);
    });
});

// Buttons (task 3.4, spec "buttons"): one Button component, no nesting, no hex, no filled text <button>.
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');
const lineOf = (source: string, index: number) => source.slice(0, index).split('\n').length;

// Same pattern as the "No nesting" scenario of the buttons spec.
const NESTED_BUTTON = /<Button\b[^>]*>\s*<a\b|<a\b[^>]*>\s*<Button\b|<(?:Link|LinkLocale)\b[^>]*>\s*<Button\b/g;

// A native <button> with a filled background and a text label is a call to action: use <Button>.
// Files that may keep one. Add a file here only with a reason.
const FILLED_BUTTON_ALLOW_LIST: string[] = [
    'components/layout/Sidebar.tsx', // icon-only mobile menu toggle, no text label
    'app/[lng]/plugins/table.tsx', // segmented toggle (aria-pressed), not a call to action
];
// Opening <button ...> tag whose className holds a base `bg-` utility (`hover:bg-*` and other variants do not count).
const FILLED_BUTTON = /<button\b[^>]*?\bclassName=(?:"[^"]*|\{`[^`]*|\{'[^']*)(?<![\w:-])bg-(?!transparent|none)[\w\[\]/.#-]+/g;

describe('visual system guard: buttons', () => {
    it('has no Button nested in a link, nor a link nested in a Button', () => {
        const hits = files.flatMap((f) => {
            const source = read(f);
            return [...source.matchAll(NESTED_BUTTON)].map((m) => `${f}:${lineOf(source, m.index ?? 0)}`);
        });
        expect(hits).toEqual([]);
    });

    it('has no hex color or hover scale in Button.tsx', () => {
        const source = read('components/ui/Button.tsx');
        expect(source.match(/#[0-9a-fA-F]{3,8}\b|hover:scale/g) ?? []).toEqual([]);
    });

    it('has no filled text <button> outside the allow-list', () => {
        const hits = files.filter((f) => f !== 'components/ui/Button.tsx' && !FILLED_BUTTON_ALLOW_LIST.includes(f)).flatMap((f) => {
            const source = read(f);
            return [...source.matchAll(FILLED_BUTTON)].map((m) => `${f}:${lineOf(source, m.index ?? 0)}`);
        });
        expect(hits).toEqual([]);
    });
});

// Small text (openspec/changes/hardcoded-colors-and-small-text, task 2.1, spec small-text-rule).
// Text under 14 px is for badges, counters, code or log cells and chart labels. Each file lists how many
// lines it may carry per category; a file that gains a `text-xs` (or 11 px) line fails. A line counts once.
// `pending` = body text still at 12 px or lines under 12 px; step 4 of the change empties it.
type SmallCategory = 'badge' | 'counter' | 'code' | 'chart' | 'inert' | 'pending';
type SmallEntry = { counts: Partial<Record<SmallCategory, number>>; reason: string };

const SMALL_TEXT = /\btext-xs\b|text-\[(?:11px|0\.6875rem)\]/;
const D = 'app/[lng]/debugger/components/';
const SMALL_TEXT_ALLOW_LIST: Record<string, SmallEntry> = {
    [`${D}ConfigPanel.tsx`]: { counts: { badge: 6, code: 2, pending: 3 }, reason: 'badges 20 21 101 168 169 170; code 23 159; pending: body 120 181, 11 px 180' },
    [`${D}DropZone.tsx`]: { counts: { badge: 3, code: 1 }, reason: 'badges 67 72 89; code 76' },
    [`${D}FeatureTimeline.tsx`]: { counts: { chart: 4, pending: 2 }, reason: 'chart labels 128 132 139 153; pending: body 123, 11 px 122' },
    [`${D}KpiStrip.tsx`]: { counts: { pending: 2 }, reason: 'pending: body 72 74' },
    [`${D}LogViewer.tsx`]: { counts: { code: 2, pending: 2 }, reason: 'log cell 238, regex toggle 268; pending: body 276 295' },
    [`${D}PercentGraph.tsx`]: { counts: { pending: 1 }, reason: 'pending: body 102' },
    [`${D}ThermostatSummary.tsx`]: { counts: { badge: 2, code: 1, pending: 2 }, reason: 'pills 57 74; code 88; pending: body 59 87' },
    [`${D}Toolbar.tsx`]: { counts: { badge: 2, code: 1, pending: 2 }, reason: 'badges 39 62; code 47; pending: body 35 67' },
    'app/[lng]/debugger/debugger.tsx': { counts: { counter: 1 }, reason: 'tab count badge 163' },
    'app/[lng]/plugins/card.tsx': { counts: { badge: 2 }, reason: 'badges 58 80; 58 contrast: palette-logic Q8' },
    'app/[lng]/plugins/modal.tsx': { counts: { badge: 2, pending: 1 }, reason: 'badges 313 316; pending: 11 px badge 211; contrast: palette-logic Q8' },
    'app/[lng]/plugins/table.tsx': { counts: { counter: 1 }, reason: 'filter chip count 376' },
    'components/layout/Sidebar.tsx': { counts: { inert: 2 }, reason: 'line 46 is a comment, line 96 an empty paragraph; removed by palette-logic 2.4' },
};

const smallTextLines = (file: string) => read(file).split('\n').filter((l) => SMALL_TEXT.test(l)).length;
const allowed = (e: SmallEntry) => Object.values(e.counts).reduce((a, b) => a + b, 0);

describe('visual system guard: small text', () => {
    it('finds no file with more small-text lines than its allow-list entry', () => {
        const over = files
            .map((f) => [f, smallTextLines(f), allowed(SMALL_TEXT_ALLOW_LIST[f] ?? { counts: {}, reason: '' })] as const)
            .filter(([, n, max]) => n > max)
            .map(([f, n, max]) => `${f}: ${n} lines, ${max} allowed`);
        expect(over).toEqual([]);
    });

    it('gives every entry a reason and a positive count, for an existing file', () => {
        for (const [f, e] of Object.entries(SMALL_TEXT_ALLOW_LIST)) {
            expect(files, f).toContain(f);
            expect(e.reason, f).not.toBe('');
            expect(allowed(e), f).toBeGreaterThan(0);
        }
    });

    it('lists no file that has no small text left', () => {
        const stale = Object.keys(SMALL_TEXT_ALLOW_LIST).filter((f) => smallTextLines(f) === 0);
        expect(stale).toEqual([]);
    });
});
