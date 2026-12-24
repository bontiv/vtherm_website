import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
type Device = { state: string, title?: string, manufacturer: string, model: string };
const devices: Device[] = JSON.parse(fs.readFileSync(path.join(root, 'devicesdb/devices.json'), 'utf8'));

const STATES = ['supported', 'community', 'partially', 'unsupported'];
// Same name as the device card and scripts/sort-devices.mjs
const name = (d: Device) => d.title ? d.title : `${d.manufacturer} - ${d.model}`;

describe('devicesdb/devices.json', () => {
    it('uses one of the four states for every device', () => {
        const unknown = devices.filter(d => !STATES.includes(d.state)).map(name);
        expect(unknown).toEqual([]);
    });

    it('is ordered by state, then a to z by card name', () => {
        for (let i = 1; i < devices.length; i++) {
            const a = devices[i - 1], b = devices[i];
            const sa = STATES.indexOf(a.state), sb = STATES.indexOf(b.state);
            if (sa !== sb) {
                expect(sa, `${name(a)} before ${name(b)}`).toBeLessThan(sb);
            } else {
                // shortcut: pinned locale, same result only if the script runs under a French-compatible collation
                expect(name(a).localeCompare(name(b), 'fr', { sensitivity: 'base' }), `${name(a)} before ${name(b)}`).toBeLessThanOrEqual(0);
            }
        }
    });
});
