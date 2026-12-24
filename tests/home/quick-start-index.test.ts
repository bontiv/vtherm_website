import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Guard for #215 task 2.1: the quick-start index links to the Dashboard plugin and does not repeat its install block.
// shortcut: text scan only, no render; upgrade to a render check if a browser test is added.
const ROOT = path.resolve(__dirname, '..', '..');
const index = readFileSync(path.join(ROOT, 'app/[lng]/quick-start/page.tsx'), 'utf8');

describe('quick-start index', () => {
    it('does not render the Dashboard install block', () => {
        expect(index).not.toMatch(/DashboardSection/);
        expect(index).not.toMatch(/dashboard\.(desc|steps|title)/);
    });

    it('has one id="dashboard" link line to the plugin page', () => {
        expect(index.match(/id="dashboard"/g)).toHaveLength(1);
        expect(index.match(/href="\/plugins\/#bontiv\/vtherm_dashboard"/g)).toHaveLength(1);
        expect(index).toContain("t('common.dashboard.more')");
    });

    it('has the link text in the three locales', () => {
        for (const lng of ['en', 'fr', 'de']) {
            const json = JSON.parse(readFileSync(path.join(ROOT, `public/locales/${lng}/quickstart.json`), 'utf8'));
            const more = json.common?.dashboard?.more;
            expect(typeof more, lng).toBe('string');
            expect(more.trim().length, lng).toBeGreaterThan(0);
        }
    });

    it('uses the link colour token, not the primary colour', () => {
        expect(index).toMatch(/<LinkLocale[^>]*plugins\/#bontiv\/vtherm_dashboard[^>]*text-\(--color-link\)/);
        expect(index).not.toMatch(/text-\(--color-primary\)/);
    });

    it('keeps the Dashboard block on the four tutorials', () => {
        for (const slug of ['trv', 'pilot-wire', 'heat-pump', 'pellet-stove']) {
            const src = readFileSync(path.join(ROOT, `app/[lng]/quick-start/${slug}/page.tsx`), 'utf8');
            expect(src, slug).toContain('DashboardSection');
        }
    });
});
