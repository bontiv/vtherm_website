import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { brandChips, countByState, deviceKey, groupByState } from '@/lib/devices-list';

const devices = JSON.parse(fs.readFileSync(path.join(path.resolve(__dirname, '../..'), 'devicesdb/devices.json'), 'utf8'));

describe('devices-list helper', () => {
    it('gives every device of the real file its own React key', () => {
        expect(new Set(devices.map(deviceKey)).size).toBe(devices.length);
        // The old key (slug-model) was shared by 2 groups of devices (2 and 3 devices): 5 devices, 3 lost keys.
        expect(new Set(devices.map((d: { slug: string, model: string }) => `${d.slug}-${d.model}`)).size).toBeLessThan(devices.length);
    });

    it('counts devices per state from the real file', () => {
        expect(countByState(devices)).toEqual({ supported: 13, community: 20, partially: 31, unsupported: 4 });
    });

    it('groups by state in the fixed order and keeps the input order', () => {
        const groups = groupByState(devices);
        expect(groups.map(g => g.state)).toEqual(['supported', 'community', 'partially', 'unsupported']);
        expect(groups.flatMap(g => g.devices)).toEqual(devices);
    });

    it('does not sort inside a group', () => {
        const input = [{ state: 'community', id: 2 }, { state: 'supported', id: 9 }, { state: 'community', id: 1 }];
        expect(groupByState(input)[1].devices.map(d => d.id)).toEqual([2, 1]);
    });

    it('lists six brand chips from the real file, Moes at 8', () => {
        const chips = brandChips(devices);
        expect(chips).toHaveLength(6);
        expect(chips.find(c => c.brand.toLowerCase() === 'moes')?.count).toBe(8);
        expect(chips.map(c => c.brand.toLowerCase()).sort()).toEqual(['aqara', 'eurotronic', 'moes', 'shelly', 'sonoff', 'tuya']);
    });

    it('merges spellings and applies the threshold', () => {
        const input = ['Moes', 'MOES', 'moes', 'Zed', 'Zed'].map(manufacturer => ({ manufacturer }));
        expect(brandChips(input)).toEqual([{ brand: 'Moes', count: 3 }]);
        expect(brandChips(input, 2)).toHaveLength(2);
    });
});
