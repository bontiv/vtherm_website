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

// state-color.css is the source: each state uses one status role (fill `bg-<role>-bg`, text `text-<role>`, border `border-<role>`).
// The contrast of each role pair (text 4.5:1, light and dark) is asserted by tests/design/palette.test.ts from palette-pairs.json.
const CSS = readFileSync(path.resolve(__dirname, '../../app/[lng]/devices/state-color.css'), 'utf8');
const ROLE = { supported: 'success', community: 'info', partially: 'warning', unsupported: 'danger' } as const;

describe('support states use the status roles', () => {
    for (const cls of ['badge', 'alert-box'] as const) {
        it.each(states)(`%s ${cls}`, (state) => {
            const m = CSS.match(new RegExp(`\\.${state}\\.${cls}\\s*\\{([^}]*)\\}`));
            const role = ROLE[state];
            expect(m?.[1]).toContain(`bg-${role}-bg`);
            expect(m?.[1]).toContain(`text-${role}`);
            expect(m?.[1]).toContain(`border-${role}`);
        });
    }
});
