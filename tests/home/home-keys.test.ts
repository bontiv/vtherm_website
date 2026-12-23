import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
const languages = fs.readdirSync(path.join(root, 'public/locales'));

type Tree = { [key: string]: Tree | string };
const load = (lng: string): Tree => JSON.parse(fs.readFileSync(path.join(root, 'public/locales', lng, 'home.json'), 'utf8'));
const locales = Object.fromEntries(languages.map(lng => [lng, load(lng)]));

/** Dotted paths of every leaf string of a translation tree */
function leafKeys(tree: Tree, prefix = ''): string[] {
    return Object.entries(tree).flatMap(([key, value]) =>
        typeof value === 'string' ? [prefix + key] : leafKeys(value, `${prefix}${key}.`));
}

/**
 * Whether a key exists. A segment holding `${...}` stands for every child object of its parent
 * (every child at the last segment): the key must resolve under each of them.
 * shortcut: a segment is either fully literal or fully a placeholder, not a mix; upgrade if the page ever builds `a-${x}`.
 */
function resolves(node: Tree | string | undefined, segments: string[]): boolean {
    if (segments.length === 0) return typeof node === 'string';
    if (typeof node !== 'object') return false;
    const [head, ...rest] = segments;
    if (!head.includes('${')) return resolves(node[head], rest);
    const children = Object.values(node).filter(child => rest.length === 0 || typeof child === 'object');
    return children.length > 0 && children.every(child => resolves(child, rest));
}

/**
 * `t('...')` and t(`...`) calls of the `home` namespace. Only the text from the Home component on is read:
 * generateMetadata above it uses `t` for the `common` namespace. `common_t` is excluded by the lookbehind.
 */
function pageKeys(): string[] {
    const whole = fs.readFileSync(path.join(root, 'app/[lng]/page.tsx'), 'utf8');
    const start = whole.indexOf('export default async function Home');
    expect(start, 'Home component not found').toBeGreaterThan(-1);
    const source = whole.slice(start);
    return [...source.matchAll(/(?<![\w.])t\(\s*(['"`])((?:(?!\1).)*)\1/g)].map(match => match[2]);
}

describe('home.json', () => {
    it('holds the same keys in every language', () => {
        const [first, ...others] = languages;
        const reference = leafKeys(locales[first]).sort();
        expect(reference.length).toBeGreaterThan(0);
        for (const lng of others) {
            expect(leafKeys(locales[lng]).sort(), `${lng} against ${first}`).toEqual(reference);
        }
    });

    it('has every key used by t() in app/[lng]/page.tsx, in every language', () => {
        const keys = pageKeys();
        expect(keys.length).toBeGreaterThan(10);
        for (const lng of languages) {
            const missing = keys.filter(key => !resolves(locales[lng], key.replace(/\$\{[^}]*\}/g, '${}').split('.')));
            expect(missing, `missing in ${lng}/home.json`).toEqual([]);
        }
    });
});
