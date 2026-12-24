import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Guards for the three defects of issue #275 (debugger page). Source scans, no render.
// shortcut: text scan only; the browser measures are in the pull request. Upgrade to a Playwright check if one is added.
const ROOT = path.resolve(__dirname, '..', '..');
const D = 'app/[lng]/debugger/components/';
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');

describe('debugger: disabled feature label (#275, defect 1)', () => {
    it('wraps the label instead of clipping it', () => {
        const line = read(`${D}FeatureTimeline.tsx`).split('\n').find((l) => l.includes("t('timeline.disabled')") === false && l.includes('vt-hatch text-xs'));
        expect(line, 'disabled label block').toBeDefined();
        expect(line).not.toMatch(/whitespace-nowrap|overflow-hidden|\btruncate\b/);
    });
});

describe('debugger: chart text size (#275, defect 2)', () => {
    // SVG text takes its size from the chart options, not from class names, so counter S never sees it.
    const sizes = (f: string) => [...read(f).matchAll(/fontSize:\s*'(\d+(?:\.\d+)?)px'/g)].map((m) => Number(m[1]));
    it('sets every chart text size at 12 px or more', () => {
        for (const f of ['LogGraph.tsx', 'PercentGraph.tsx']) {
            const found = sizes(`${D}${f}`);
            expect(found.length, f).toBeGreaterThan(0);
            expect(Math.min(...found), f).toBeGreaterThanOrEqual(12);
        }
    });
    it('sets the size on the three annotation labels and the y axis of LogGraph, and on the y axis of PercentGraph', () => {
        expect(sizes(`${D}LogGraph.tsx`).length).toBeGreaterThanOrEqual(4);
        expect(sizes(`${D}PercentGraph.tsx`).length).toBeGreaterThanOrEqual(1);
    });
});

describe('debugger: level chip count contrast (#275, defect 3)', () => {
    const lum = (hex: string) => {
        const n = parseInt(hex.slice(1), 16);
        const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a: string, b: string) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
    const muted = [...read('app/globals.css').matchAll(/--color-foreground-muted:\s*(#[0-9A-Fa-f]{6})/g)].map((m) => m[1]);

    it('uses the muted role token for the count, no raw slate-500', () => {
        const line = read(`${D}LogViewer.tsx`).split('\n').find((l) => l.includes('counts[i].toLocaleString'));
        expect(line).toContain('text-foreground-muted');
        expect(line).not.toMatch(/slate-\d/);
    });
    it('reaches 4.5:1 on the active chip (slate-100 light, slate-800 dark)', () => {
        expect(muted).toHaveLength(2);
        expect(ratio(muted[0], '#F1F5F9')).toBeGreaterThanOrEqual(4.5);
        expect(ratio(muted[1], '#1E293B')).toBeGreaterThanOrEqual(4.5);
    });
});
