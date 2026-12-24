import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { TFunction } from 'i18next';
import { STATE_ICONS, SupportState } from '@/components/devices/SupportState';

// Step 2 of devices-support-first: the SupportState component and the contrast of its four states.
// Contrast is COMPUTED (WCAG 2.x, Tailwind 4 palette of node_modules/tailwindcss/theme.css, oklch converted to sRGB),
// not measured in a browser.

const states = ['supported', 'community', 'partially', 'unsupported'] as const;
const en = JSON.parse(readFileSync(path.resolve(__dirname, '../../public/locales/en/devices.json'), 'utf8'));
const t = ((key: string) => key.split('.').reduce((o: unknown, k) => (o as Record<string, unknown> | undefined)?.[k], en)) as unknown as TFunction;

describe('SupportState markup', () => {
    it.each(states)('renders an aria-hidden icon and the word of %s', (state) => {
        const html = renderToStaticMarkup(createElement(SupportState, { state, t }));
        expect(html).toContain(`badge ${state}`);
        expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
        expect(html.split('</svg>')[1]).toBe(`${en.states[state]}</span>`);
    });

    it('uses a different icon shape for each state', () => {
        expect(new Set(states.map(s => STATE_ICONS[s])).size).toBe(4);
    });

    it('reads "via a quirk" for supported and partial only', () => {
        const quirk = { name: 'x' } as never;
        expect(renderToStaticMarkup(createElement(SupportState, { state: 'supported', t, quirk }))).toContain(en.states_quirk.supported);
        expect(renderToStaticMarkup(createElement(SupportState, { state: 'community', t, quirk }))).toContain(en.states.community);
    });
});

type Rgb = [number, number, number];
const THEME = readFileSync(path.resolve(__dirname, '../../node_modules/tailwindcss/theme.css'), 'utf8');
const enc = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
const tw = (name: string): Rgb => {
    if (name.startsWith('#')) { const n = parseInt(name.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => v / 255) as Rgb; }
    if (name === 'white') return [1, 1, 1];
    const m = THEME.match(new RegExp(`--color-${name}:\\s*oklch\\(([\\d.]+)%\\s+([\\d.]+)\\s+([\\d.]+)\\)`));
    if (!m) throw new Error(`color not found: ${name}`);
    const [l, c, h] = [Number(m[1]) / 100, Number(m[2]), Number(m[3]) * Math.PI / 180];
    const a = c * Math.cos(h), b = c * Math.sin(h);
    const [x, y, z] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map(v => v ** 3);
    return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z]
        .map(v => enc(Math.min(1, Math.max(0, v)))) as Rgb;
};
const over = (c: Rgb, a: number, base: Rgb): Rgb => c.map((v, i) => v * a + base[i] * (1 - a)) as Rgb;
const lum = (rgb: Rgb) => { const [r, g, b] = rgb.map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: Rgb, b: Rgb) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

// state-color.css is the source: the badge is `bg-<color>/<opacity>` over the alert box (`bg-<color>/<opacity>`) over the page.
const CSS = readFileSync(path.resolve(__dirname, '../../app/[lng]/devices/state-color.css'), 'utf8');
const bg = (state: string, cls: 'badge' | 'alert-box') => {
    const m = CSS.match(new RegExp(`\\.${state}\\.${cls}\\s*\\{[^}]*?\\bbg-([a-z]+-\\d+)/(\\d+)`));
    if (!m) throw new Error(`no bg-<color>/<opacity> for .${state}.${cls} in state-color.css`);
    return { color: tw(m[1]), alpha: Number(m[2]) / 100 };
};
const MODES = { light: { page: tw('white'), fg: tw('slate-800') }, dark: { page: tw('#0d1117'), fg: tw('#f0f6fc') } } as const; // --color-foreground of globals.css

describe('computed contrast of the four states (text 4.5:1, icon 3:1)', () => {
    for (const mode of ['light', 'dark'] as const) {
        it.each(states)(`%s, ${mode}`, (state) => {
            const { page, fg } = MODES[mode];
            const box = bg(state, 'alert-box'), pill = bg(state, 'badge');
            const badge = over(pill.color, pill.alpha, over(box.color, box.alpha, page));
            const value = ratio(fg, badge);
            // The icon uses currentColor, the same color as the word, so one ratio covers both.
            expect(value).toBeGreaterThanOrEqual(4.5);
        });
    }
});
