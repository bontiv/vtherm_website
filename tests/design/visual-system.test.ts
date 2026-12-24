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
// shortcut: only literal <h1>-<h4> tags are checked, and only for `text-*`, `font-*` and `leading-*` classes
// (multi-line tags are covered). Headings built from variables, components that render a heading, and
// other classes (`bg-*`, `tracking-*`) are not checked; upgrade to an AST or lint rule if that matters.
const HEADING_OVERRIDE = /<h[1-4]\b[^>]*?(?<![\w-])(?:[a-z-]+:)*(?:text-(?:xs|sm|base|lg|xl|\dxl|white|black|transparent|\[[^\]]+\]|[a-z]+-[a-z0-9/]+)|font-(?:thin|light|normal|medium|semibold|bold|black)|leading-[\w.\[\]-]+)(?![\w-])/g;

// Step 2 of the change emptied the allow-list: no heading carries an override any more.
// Add a file here only with a reason, and only for a heading that cannot take the global style.
const ALLOW_LIST: string[] = [];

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

    it('defines h1, h2, h3 and heading-sm once in globals.css, with no h4', () => {
        const css = readFileSync(path.join(ROOT, 'app/globals.css'), 'utf8');
        for (const rule of ['h1', 'h2', 'h3', '\\.heading-sm']) {
            expect(css.match(new RegExp(`^\\s*${rule}\\s*\\{`, 'gm')) ?? [], rule).toHaveLength(1);
        }
        expect(css).not.toMatch(/^\s*h4\s*\{/m);
    });

    it('uses heading-sm only on headings, not on other elements', () => {
        const misuse = files.flatMap((f) =>
            [...readFileSync(path.join(ROOT, f), 'utf8').matchAll(/<(?!h[1-3]\b)[A-Za-z][\w.]*\b[^>]*\bheading-sm\b/g)].map(() => f),
        );
        expect(misuse).toEqual([]);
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
// `pending` is kept in the type for a future exception; step 4 of the change emptied it.
type SmallCategory = 'badge' | 'counter' | 'code' | 'chart' | 'inert' | 'pending';
type SmallEntry = { counts: Partial<Record<SmallCategory, number>>; reason: string };

const SMALL_TEXT = /\btext-xs\b|text-\[(?:11px|0\.6875rem)\]/;
const D = 'app/[lng]/debugger/components/';
const SMALL_TEXT_ALLOW_LIST: Record<string, SmallEntry> = {
    [`${D}ConfigPanel.tsx`]: { counts: { badge: 6, code: 3 }, reason: 'badges 20 21 101 168 169 170; code 23 159 180' },
    [`${D}DropZone.tsx`]: { counts: { badge: 3, code: 1 }, reason: 'badges 67 72 89; code 76' },
    [`${D}FeatureTimeline.tsx`]: { counts: { chart: 4, code: 1 }, reason: 'chart labels 128 132 139 153; code 122' },
    [`${D}LogViewer.tsx`]: { counts: { code: 2 }, reason: 'log cell 238, regex toggle 268' },
    [`${D}ThermostatSummary.tsx`]: { counts: { badge: 2, code: 1 }, reason: 'pills 57 74; code 88' },
    [`${D}Toolbar.tsx`]: { counts: { badge: 2, code: 1 }, reason: 'badges 39 62; code 47' },
    'app/[lng]/debugger/debugger.tsx': { counts: { counter: 1 }, reason: 'tab count badge 163' },
    'app/[lng]/plugins/card.tsx': { counts: { badge: 2 }, reason: 'badges 58 80; 58 contrast: palette-logic Q8' },
    'app/[lng]/plugins/modal.tsx': { counts: { badge: 3 }, reason: 'badges 211 313 316; contrast: palette-logic Q8' },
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

// Callouts (task 4.3, spec "callouts"): the tinted info and warning panels live only in components/ui/Callout.tsx.
// A panel is a `bg-info-bg` or `bg-warning-bg` (or the old amber, blue, orange and sky tints) on a rounded box,
// or a `border-info` or `border-warning`. Badges, diff rows and chips have no border or rounded-lg+ box and pass.
const CALLOUT_FILE = 'components/ui/Callout.tsx';
const CALLOUT_PANEL = new RegExp([
    String.raw`(?<![\w:-])border-(?:info|warning)\b`,
    String.raw`(?<![\w:-])rounded-(?:lg|xl|2xl)\b[^"'\`>]*(?<![\w:-])bg-(?:info|warning)-bg\b`,
    String.raw`(?<![\w:-])bg-(?:info|warning)-bg\b[^"'\`>]*(?<![\w:-])rounded-(?:lg|xl|2xl)\b`,
    String.raw`bg-amber-50\b|bg-blue-50 dark:bg-sky-950|border-blue-200 bg-blue-50|border-orange-300 bg-orange-50|bg-sky-100 dark:bg-vtherm-tertiary`,
].join('|'), 'g');

// A tinted `bg-info-bg` or `bg-warning-bg` that also has a border or padding or a rounded box is a panel, whatever the
// order of the classes, and even inside a template literal with a ternary. The line before and after are read too,
// because a template literal spans lines. Badges (`text-xs` or `rounded-full` on the same line), hover states and
// the entries of TINT_ALLOW_LIST are not panels.
// shortcut: a window of three lines, not a parser; a badge written next to a panel on one line is not caught.
const TINT = /(?<![\w:-])bg-(?:info|warning)-bg\b/;
const PANEL_TRAIT = /(?<![\w:-])(?:border(?:-(?!transparent\b)[\w/.-]+)?|p[xy]?-\d[\w.]*|rounded-(?:md|lg|xl|2xl))(?![\w-])/;
const TINT_ALLOW_LIST: { file: string; snippet: string; reason: string }[] = [
    { file: 'app/[lng]/debugger/components/ConfigPanel.tsx', snippet: "'-mx-3 px-3 rounded-md border-transparent bg-warning-bg'", reason: 'row highlight of a changed value, not a callout' },
    { file: 'app/[lng]/debugger/components/ConfigPanel.tsx', snippet: "'bg-info-bg text-info'", reason: 'source badge, its text-xs is two lines above' },
    { file: 'app/[lng]/debugger/components/LogViewer.tsx', snippet: "isPicked ? 'bg-info-bg'", reason: 'selected log row' },
    { file: 'app/[lng]/debugger/components/DropZone.tsx', snippet: "'border-link bg-info-bg'", reason: 'drag-over state of the drop zone' },
];

export function tintedPanels(source: string, file = ''): number[] {
    const lines = source.split('\n');
    return lines.flatMap((line, i) => {
        if (!TINT.test(line) || /text-xs|rounded-full/.test(line)) return [];
        if (TINT_ALLOW_LIST.some((a) => a.file === file && line.includes(a.snippet))) return [];
        const window = lines.slice(Math.max(0, i - 1), i + 2).join(' ');
        return PANEL_TRAIT.test(window.replace(/hover:\S+/g, '')) ? [i + 1] : [];
    });
}

describe('visual system guard: callouts', () => {
    it('has no hand-written callout panel outside Callout.tsx', () => {
        const hits = files.filter((f) => f !== CALLOUT_FILE).flatMap((f) => {
            const source = read(f);
            return [...source.matchAll(CALLOUT_PANEL)].map((m) => `${f}:${lineOf(source, m.index ?? 0)}`);
        });
        expect(hits).toEqual([]);
    });

    it('has no tinted panel written by hand, in any class order or template literal', () => {
        const hits = files.filter((f) => f !== CALLOUT_FILE).flatMap((f) => tintedPanels(read(f), f).map((n) => `${f}:${n}`));
        expect(hits).toEqual([]);
    });

    it.each([
        ['rounded box', '<div className="rounded-md bg-warning-bg p-2">x</div>'],
        ['border without rounding', '<div className="bg-warning-bg text-warning border">x</div>'],
        ['padding only', '<div className="bg-info-bg px-4 py-3">x</div>'],
        ['template literal with a ternary', '<div className={`mt-2 ${open ? "block" : "hidden"} bg-info-bg border-info/30`}>x</div>'],
        ['template literal over two lines', '<div className={`flex\n  ${ok ? "a" : "b"} bg-warning-bg\n  rounded-md`}>x</div>'],
    ])('flags a hand-written panel: %s', (_name, source) => {
        expect(tintedPanels(source)).not.toEqual([]);
    });

    it.each([
        ['badge', '<span className="px-2 py-0.5 rounded-md text-xs bg-info-bg text-info">x</span>'],
        ['hover state', '<a className="px-2 rounded-full hover:bg-info-bg">x</a>'],
        ['colour on a plain element', '<span className="bg-warning-bg text-warning">x</span>'],
    ])('does not flag %s', (_name, source) => {
        expect(tintedPanels(source)).toEqual([]);
    });

    it('keeps the panel colors in Callout.tsx, with tone and size props and no color prop', () => {
        const source = read(CALLOUT_FILE);
        expect(source.match(CALLOUT_PANEL)?.length ?? 0).toBeGreaterThanOrEqual(4);
        expect(source).toMatch(/tone: Tone;\s*size: Size;/);
        expect(source).not.toMatch(/\b(color|bg|background)\??:/);
    });
});
