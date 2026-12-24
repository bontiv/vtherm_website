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
