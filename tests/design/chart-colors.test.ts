import { describe, expect, it } from 'vitest';
import {
    CATEGORY_COLORS, CHART_AXIS_DARK, CHART_AXIS_LIGHT, CHART_COLORS_DARK, CHART_COLORS_LIGHT, CHART_LABEL, PERCENT_COLORS_DARK, PERCENT_COLORS_LIGHT,
} from '@/lib/chart-colors';

// Task 7.3 of palette-logic: every chart and category color reaches 3:1 on its surfaces (WCAG 1.4.11).
const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

const LIGHT = ['#FFFFFF', '#F3F7FC']; // page, chrome-50
const DARK = ['#0D1117', '#131A26']; // page, surface

const min = (colors: readonly string[], surfaces: string[]) => Math.min(...colors.flatMap((c) => surfaces.map((s) => ratio(c, s))));

describe('chart colors', () => {
    it('keeps 11 index-aligned series colors per mode', () => {
        expect(CHART_COLORS_LIGHT).toHaveLength(11);
        expect(CHART_COLORS_DARK).toHaveLength(11);
    });
    it('light series, percent and axis colors reach 3:1 on white and chrome-50', () => {
        expect(min(CHART_COLORS_LIGHT, LIGHT)).toBeGreaterThanOrEqual(3);
        expect(min(PERCENT_COLORS_LIGHT, LIGHT)).toBeGreaterThanOrEqual(3);
        expect(min([CHART_AXIS_LIGHT.bound, CHART_AXIS_LIGHT.marker], LIGHT)).toBeGreaterThanOrEqual(3);
    });
    it('dark series, percent and axis colors reach 3:1 on the dark page and surface', () => {
        expect(min(CHART_COLORS_DARK, DARK)).toBeGreaterThanOrEqual(3);
        expect(min(PERCENT_COLORS_DARK, DARK)).toBeGreaterThanOrEqual(3);
        expect(min([CHART_AXIS_DARK.bound, CHART_AXIS_DARK.marker], DARK)).toBeGreaterThanOrEqual(3);
    });
    it('category colors reach 3:1 in both modes', () => {
        expect(min(Object.values(CATEGORY_COLORS), [...LIGHT, ...DARK])).toBeGreaterThanOrEqual(3);
    });
    it('text on the marker label and on the stats label reaches 4.5:1', () => {
        expect(ratio(CHART_AXIS_LIGHT.onMarker, CHART_AXIS_LIGHT.marker)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(CHART_AXIS_DARK.onMarker, CHART_AXIS_DARK.marker)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(CHART_LABEL.text, CHART_LABEL.fill)).toBeGreaterThanOrEqual(4.5);
    });
});

describe('stats data labels', () => {
    it('gives every series of the downloads chart the dark label fill, not the series color', async () => {
        const { readFileSync } = await import('node:fs');
        const src = readFileSync('app/(nolang)/stats/statsPageDetails.tsx', 'utf8');
        expect(src).not.toMatch(/colors:\s*\[palette\[1\]/);
        expect(src.match(/colors:\s*\[CHART_LABEL\.fill/g)?.length).toBeGreaterThanOrEqual(2);
    });
});
