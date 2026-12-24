import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Palette guard (openspec/changes/palette-logic, tasks 1.3 and 1.4).
// Part 1: contrast of the pairs in palette-pairs.json, with colors read from app/globals.css.
// Part 2: off-token scan, with a per-file allowlist that only shrinks.

const ROOT = path.resolve(__dirname, '..', '..');
const CSS = readFileSync(path.join(ROOT, 'app', 'globals.css'), 'utf8');

type Rgb = [number, number, number];
type Mode = 'light' | 'dark';
interface Pair {
    name: string;
    mode: Mode;
    kind: 'text' | 'nontext';
    fg: string;
    bg: string;
    mustFail: boolean;
}

// Tailwind default colors that globals.css reads through var(). sRGB hex of Tailwind 4 theme.css.
// shortcut: listed by hand; upgrade by reading node_modules/tailwindcss/theme.css (oklch) as
// contrast.test.ts does. The list already passes ten entries (13), so do that when next touched.
const TAILWIND: Record<string, string> = {
    white: '#FFFFFF',
    'slate-800': '#1D293D',
    'neutral-900': '#171717',
    'blue-900': '#1C398E',
    'sky-500': '#00A6F4',
    'sky-950': '#052F4A',
    'amber-50': '#FFFBEB',
    'amber-200': '#FEE685',
    'amber-500': '#FE9A00',
    'amber-800': '#973C00',
    'amber-950': '#461901',
    'blue-50': '#EFF6FF',
    'blue-200': '#BEDBFF',
};

// ---- contrast ----

const hexToRgb = (hex: string): Rgb => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255) as Rgb;
};

const luminance = ([r, g, b]: Rgb) => {
    const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

function contrast(fg: string, bg: string): number {
    const [a, b] = [luminance(hexToRgb(fg)), luminance(hexToRgb(bg))].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
}

// ---- globals.css parsing ----

/** Text between the `{` that follows `start` and its matching `}`. */
function block(src: string, start: string): string {
    const open = src.indexOf('{', src.indexOf(start));
    let depth = 0;
    for (let i = open; i < src.length; i++) {
        if (src[i] === '{') depth++;
        if (src[i] === '}' && --depth === 0) return src.slice(open + 1, i);
    }
    throw new Error(`unclosed block: ${start}`);
}

const declarations = (src: string) =>
    Object.fromEntries([...src.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

const lightVars = declarations(block(CSS, '@theme'));
const darkVars = declarations(block(block(CSS, ':root {'), '@variant dark'));

/** Hex of a token (`link`) or a hex literal, in one mode; follows `var(--color-x)`. */
function resolve(ref: string, mode: Mode): string {
    if (ref.startsWith('#')) return ref;
    let value: string | undefined = (mode === 'dark' && darkVars[ref]) || lightVars[ref] || TAILWIND[ref];
    for (let hops = 0; value && !value.startsWith('#') && hops < 10; hops++) {
        const m: RegExpMatchArray | null = value.match(/^var\(--color-([a-z0-9-]+)\)$/);
        if (!m) throw new Error(`token ${ref} is not a hex or a var(): ${value}`);
        value = (mode === 'dark' && darkVars[m[1]]) || lightVars[m[1]] || TAILWIND[m[1]];
    }
    if (!value) throw new Error(`token not found in globals.css: ${ref}`);
    return value;
}

describe('contrast function', () => {
    it('matches known values', () => {
        expect(contrast('#FFFFFF', '#000000')).toBeCloseTo(21, 2);
        expect(contrast('#121214', '#FF7C14')).toBeCloseTo(7.26, 2);
    });
});

describe('globals.css colors', () => {
    it('defines every --color-* it reads through var()', () => {
        const defined = new Set([...Object.keys(lightVars), ...Object.keys(darkVars), ...Object.keys(TAILWIND)]);
        const missing = [...new Set([...CSS.matchAll(/var\(--color-([a-z0-9-]+)\)/g)].map((m) => m[1]))].filter(
            (n) => !defined.has(n),
        );
        expect(missing.map((n) => `--color-${n}`)).toEqual([]);
    });
});

const pairs: Pair[] = JSON.parse(readFileSync(path.join(__dirname, 'palette-pairs.json'), 'utf8'));

describe('palette pairs', () => {
    it.each(pairs.map((p) => [`${p.mode}: ${p.name} (${p.fg} on ${p.bg})`, p] as const))('%s', (_label, p) => {
        const ratio = contrast(resolve(p.fg, p.mode), resolve(p.bg, p.mode));
        const min = p.kind === 'text' ? 4.5 : 3;
        if (p.mustFail) expect(ratio).toBeLessThan(min);
        else expect(ratio).toBeGreaterThanOrEqual(min);
    });
});

describe('state values are bound to the code', () => {
    const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
    const mix = (v: Record<string, string>) => v['button-secondary-hover'];

    it('secondary hover fill is 20% in light and 15% in dark (4.5:1 on the info banner)', () => {
        expect(mix(lightVars)).toContain('chrome-400) 20%');
        expect(mix(darkVars)).toContain('chrome-400) 15%');
    });

    it('Pagefind dark border is chrome-400, not the page border', () => {
        const css = read('components/search/pagefind.css');
        expect(css).toMatch(/@variant dark \{\s*--pagefind-ui-border:\s*var\(--color-chrome-400\)/);
    });

    it('primary button is brand blue with white text; hover and pressed fills are chrome-700 and chrome-800', () => {
        expect(lightVars['action']).toBe('var(--color-chrome-600)');
        expect(lightVars['on-action']).toBe('var(--color-white)');
        expect(darkVars['action']).toBeUndefined();
        const btn = read('components/ui/Button.tsx');
        expect(btn).toContain('hover:bg-chrome-700 active:bg-chrome-800');
        expect(btn).not.toMatch(/heat-/);
        expect(btn).not.toContain('brightness');
    });
});

// ---- off-token scan ----

// Same patterns as the counters P, N and H of openspec/changes/palette-logic/tasks.md.
// N: palette classes outside slate (slate is the neutral scale). H: hex literals.
const CLASS_RE =
    /\b(gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|100|200|300|400|500|600|700|800|900|950)\b/g;
const HEX_RE = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;

function sources(dir: string): string[] {
    return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
        const rel = `${dir}/${e.name}`;
        if (e.isDirectory()) return sources(rel);
        return /\.(ts|tsx|css)$/.test(e.name) ? [rel] : [];
    });
}

/* Permanent exceptions (task 9.2, the allowlist file is empty): `app/globals.css` defines the tokens
   (callout tokens read Tailwind colors), `lib/chart-colors.ts` holds the chart hex strings that
   ApexCharts needs, `components/CoffeeWidget.tsx` keeps the Buy Me a Coffee yellow (question 9b). */
const PERMANENT: Record<string, { classes: number; hex: number }> = {
    'app/globals.css': { classes: Infinity, hex: Infinity },
    'lib/chart-colors.ts': { classes: 0, hex: Infinity },
    'components/CoffeeWidget.tsx': { classes: 0, hex: 1 },
};

const files = ['app', 'components', 'lib'].flatMap(sources).sort();
const allowlist: { classes: Record<string, number>; hex: Record<string, number> } = JSON.parse(
    readFileSync(path.join(__dirname, 'palette-allowlist.json'), 'utf8'),
);

describe('off-token scan', () => {
    it('keeps non-slate palette classes and hex literals within the allowlist', () => {
        const over: string[] = [];
        for (const file of files) {
            const text = readFileSync(path.join(ROOT, file), 'utf8');
            const classes = text.match(CLASS_RE)?.length ?? 0;
            const hex = file === 'app/globals.css' ? 0 : (text.match(HEX_RE)?.length ?? 0);
            const okClasses = PERMANENT[file]?.classes ?? allowlist.classes[file] ?? 0;
            const okHex = PERMANENT[file]?.hex ?? allowlist.hex[file] ?? 0;
            if (classes > okClasses) over.push(`${file}: ${classes} palette classes, allowed ${okClasses}`);
            if (hex > okHex) over.push(`${file}: ${hex} hex literals, allowed ${okHex}`);
        }
        expect(over).toEqual([]);
    });

    it('lists only files that exist', () => {
        const known = new Set(files);
        const stale = [...Object.keys(allowlist.classes), ...Object.keys(allowlist.hex)].filter((f) => !known.has(f));
        expect(stale).toEqual([]);
    });
});

describe('removed aliases (task 9.2)', () => {
    it('leaves no vtherm-* color token or class in app, components or lib', () => {
        const used = files.filter((f) => /vtherm-(primary|secondary|tertiary|quaternary|light|dark)\b/.test(readFileSync(path.join(ROOT, f), 'utf8')));
        expect(used).toEqual([]);
    });
});
