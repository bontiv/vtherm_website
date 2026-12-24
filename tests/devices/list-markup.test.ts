import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Step 3 of devices-support-first: source guards for the outline and the photo box (the component is a client
// component with hooks, so the markup is checked on the source, not rendered).
const SRC = readFileSync(path.resolve(__dirname, '../../app/[lng]/devices/ListDevices.tsx'), 'utf8');

describe('ListDevices.tsx markup', () => {
    it('has one h2 (per state section) and no h3, so the outline is h1 then four h2', () => {
        expect(SRC.match(/<h2[\s>]/g)).toHaveLength(1);
        expect(SRC).not.toMatch(/<h[3-6][\s>]/);
        expect(SRC).not.toContain("t('all-devices')}</h2>");
    });

    it('marks the row photo as decorative with a reserved box', () => {
        expect(SRC).toMatch(/<Image[^>]*alt=""[^>]*width=\{48\}[^>]*height=\{48\}/);
    });

    it('announces the count in a status region', () => {
        expect(SRC).toContain('role="status"');
    });
});
