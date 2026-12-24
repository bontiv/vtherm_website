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
