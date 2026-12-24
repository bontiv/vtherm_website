import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Contrast guard (openspec/changes/hardcoded-colors-and-small-text, task 2.2).
// WCAG 2.x ratios computed from the Tailwind 4 palette in node_modules/tailwindcss/theme.css
// (oklch converted to sRGB). Each row of TABLE is a text or icon color on its background, in one mode.

const ROOT = path.resolve(__dirname, '..', '..');
const THEME = readFileSync(path.join(ROOT, 'node_modules', 'tailwindcss', 'theme.css'), 'utf8');

type Rgb = [number, number, number]; // gamma-encoded sRGB, 0..1

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const encode = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

// oklch -> OKLab -> linear sRGB -> sRGB (matrices of the OKLab definition).
function oklchToRgb(l: number, c: number, hDeg: number): Rgb {
    const h = (hDeg * Math.PI) / 180;
    const a = c * Math.cos(h);
    const b = c * Math.sin(h);
    const l_ = Math.pow(l + 0.3963377774 * a + 0.2158037573 * b, 3);
    const m_ = Math.pow(l - 0.1055613458 * a - 0.0638541728 * b, 3);
    const s_ = Math.pow(l - 0.0894841775 * a - 1.291485548 * b, 3);
    const lin: Rgb = [
        4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
        -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
        -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
    ];
    return lin.map((v) => encode(clamp(v))) as Rgb;
}

function hexToRgb(hex: string): Rgb {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255) as Rgb;
}

/** Color of a Tailwind palette entry (`slate-500`), `white`, `black`, or a `#rrggbb` hex. */
function tw(name: string): Rgb {
    if (name.startsWith('#')) return hexToRgb(name);
    if (name === 'white') return [1, 1, 1];
    if (name === 'black') return [0, 0, 0];
    const m = THEME.match(new RegExp(`--color-${name}:\\s*oklch\\(([\\d.]+)%\\s+([\\d.]+)\\s+([\\d.]+)\\)`));
    if (!m) throw new Error(`color not found in theme.css: ${name}`);
    return oklchToRgb(Number(m[1]) / 100, Number(m[2]), Number(m[3]));
}

/** `color` at `alpha` over `base`, mixed in sRGB (what the browser does for `bg-x/60`). */
const over = (color: Rgb, alpha: number, base: Rgb): Rgb =>
    color.map((v, i) => v * alpha + base[i] * (1 - alpha)) as Rgb;

const luminance = ([r, g, b]: Rgb) => {
    const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

function ratio(fg: Rgb, bg: Rgb): number {
    const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
}

describe('contrast function', () => {
    it('gives 21 for white on black', () => {
        expect(ratio(tw('white'), tw('black'))).toBeCloseTo(21, 2);
    });

    it('gives 4.77 for slate-500 on white (Tailwind 4.1.18)', () => {
        expect(Math.abs(ratio(tw('slate-500'), tw('white')) - 4.77)).toBeLessThan(0.01);
    });
});

const picked = tw('blue-100');
const pickedDark = over(tw('blue-900'), 0.6, tw('slate-900'));

// [label, text color, background, minimum, expected ratio from design.md]
const TABLE: [string, string, Rgb, number, number][] = [
    // Plugin chip count and icons (table.tsx 211, 225, 376, 410): `text-slate-500 dark:text-slate-400`
    ['chip count, light', 'slate-500', tw('white'), 4.5, 4.77],
    ['chip count, dark', 'slate-400', tw('slate-800'), 4.5, 5.56],
    ['chip count, active, dark page', 'slate-300', tw('slate-900'), 4.5, 12.02],
    ['clear/search icon, light', 'slate-500', tw('white'), 3, 4.77],
    ['clear/search icon, dark', 'slate-400', tw('slate-800'), 3, 5.56],
    // LogViewer line number (243) and cells (16-18, 246, 247)
    ['line number, light', 'slate-600', tw('white'), 4.5, 7.56],
    ['line number, light, picked row', 'slate-600', picked, 4.5, 6.2],
    ['line number, dark', 'slate-400', tw('slate-900'), 4.5, 6.79],
    ['line number, dark, picked row', 'slate-400', pickedDark, 4.5, 5.07],
    ['level green-800, light, picked row', 'green-800', picked, 4.5, 5.82],
    ['level amber-800, light, picked row', 'amber-800', picked, 4.5, 5.85],
    // LogViewer regex toggle off (268)
    ['regex toggle, light', 'slate-600', tw('white'), 4.5, 7.56],
    ['regex toggle, light, hover', 'slate-600', tw('slate-100'), 4.5, 6.9],
    ['regex toggle, dark', 'slate-300', tw('slate-900'), 4.5, 12.02],
    ['regex toggle, dark, hover', 'slate-300', tw('slate-700'), 4.5, 6.97],
    // debugger.tsx 163 and FeatureTimeline 132
    ['no-count badge, light', 'slate-600', tw('slate-100'), 4.5, 6.9],
    ['no-count badge, dark', 'slate-400', tw('slate-800'), 4.5, 5.58],
    // FeatureTimeline segments
    ['segment heat', 'slate-950', tw('orange-500'), 4.5, 6.98],
    ['segment auto', 'white', tw('teal-700'), 4.5, 5.39],
    ['segment preset chrome-200, dark', 'white', tw('slate-600'), 4.5, 7.58],
    // BackToTop in dark mode (page color of app/globals.css)
    ['back to top, dark', 'slate-400', tw('#0d1117'), 4.5, 7.2],
];

describe('contrast table of hardcoded-colors-and-small-text', () => {
    it.each(TABLE)('%s', (_label, fg, bg, min, expected) => {
        const value = ratio(tw(fg), bg);
        expect(value).toBeGreaterThanOrEqual(min);
        expect(Math.abs(value - expected)).toBeLessThan(0.02);
    });

    it('keeps the old values failing (what the fixes remove)', () => {
        expect(ratio(tw('slate-400'), tw('white'))).toBeLessThan(3);
        expect(ratio(tw('slate-500'), tw('slate-800'))).toBeLessThan(4.5); // bare slate-500 in dark
        expect(ratio(tw('slate-500'), tw('slate-100'))).toBeLessThan(4.5);
        expect(ratio(tw('slate-500'), tw('slate-700'))).toBeLessThan(4.5);
    });
});
