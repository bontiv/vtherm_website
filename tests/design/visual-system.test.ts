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
