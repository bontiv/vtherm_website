import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
type Tree = { [key: string]: Tree | string };
const load = (lng: string): Tree => JSON.parse(fs.readFileSync(path.join(root, 'public/locales', lng, 'devices.json'), 'utf8'));

function leafKeys(tree: Tree, prefix = ''): string[] {
    return Object.entries(tree).flatMap(([key, value]) =>
        typeof value === 'string' ? [prefix + key] : leafKeys(value, `${prefix}${key}.`));
}

describe('public/locales/*/devices.json', () => {
    const reference = leafKeys(load('en')).sort();
    for (const lng of ['fr', 'de']) {
        it(`${lng} has the same keys as en`, () => {
            expect(leafKeys(load(lng)).sort()).toEqual(reference);
        });
    }
});
