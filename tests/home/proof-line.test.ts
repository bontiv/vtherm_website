import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { getHaInstances, getRepoStars } from '@/lib/github';
import { formatProofFigures, getProofFigures } from '@/lib/proof-line';

const root = path.resolve(__dirname, '../..');

const analytics = (total: unknown) => new Response(JSON.stringify({ versatile_thermostat: { total } }), { status: 200 });
const stars = (count: number) => new Response(JSON.stringify({ stargazers_count: count }), { status: 200 });

/** Routes the two sources of the proof line; a handler can return a Response or throw (network error, timeout) */
function mockSources(ha: () => Response, gh: () => Response) {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => new URL(String(input)).hostname === 'analytics.home-assistant.io' ? ha() : gh());
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    return fetchMock;
}
const timeout = () => { throw new DOMException('The operation timed out', 'TimeoutError'); };

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('proof figures', () => {
    it('returns both figures when both sources answer', async () => {
        mockSources(() => analytics(4844), () => stars(1349));
        expect(await getProofFigures()).toEqual({ instances: 4844, stars: 1349 });
    });

    it('leaves the stars out when GitHub fails', async () => {
        mockSources(() => analytics(4844), () => new Response('', { status: 403 }));
        expect(await getProofFigures()).toEqual({ instances: 4844, stars: undefined });
    });

    it('leaves the instances out when the analytics file times out', async () => {
        mockSources(timeout, () => stars(1349));
        expect(await getProofFigures()).toEqual({ instances: undefined, stars: 1349 });
    });

    it('returns nothing, and does not throw, when both sources fail', async () => {
        mockSources(timeout, timeout);
        expect(await getProofFigures()).toEqual({ instances: undefined, stars: undefined });
    });

    it('never turns an unreadable analytics file into 0', async () => {
        mockSources(() => analytics(undefined), () => stars(1));
        expect(await getHaInstances()).toBeUndefined();
        mockSources(() => new Response('<html>', { status: 200 }), () => stars(1));
        expect(await getHaInstances()).toBeUndefined();
        mockSources(() => new Response(JSON.stringify({}), { status: 200 }), () => stars(1));
        expect(await getHaInstances()).toBeUndefined();
        mockSources(() => analytics(0), () => stars(1));
        expect(await getHaInstances()).toBeUndefined();
    });

    it('returns undefined for a non-OK HTTP answer from the analytics file', async () => {
        mockSources(() => new Response(JSON.stringify({ versatile_thermostat: { total: 4844 } }), { status: 503 }), () => stars(1));
        expect(await getHaInstances()).toBeUndefined();
    });

    it('passes a 10 s timeout signal to the analytics request', async () => {
        const timeoutSpy = vi.spyOn(AbortSignal, 'timeout');
        const fetchMock = mockSources(() => analytics(4844), () => stars(1));
        await getHaInstances();
        expect(timeoutSpy).toHaveBeenCalledWith(10000);
        const [, init] = fetchMock.mock.calls[0] as unknown as [unknown, RequestInit];
        expect(init.signal).toBeInstanceOf(AbortSignal);
    });

    it('does not turn a failing stars source into 0', async () => {
        mockSources(() => analytics(1), timeout);
        expect(await getRepoStars('jmcollin78/versatile_thermostat')).toBeUndefined();
    });
});

describe('formatProofFigures', () => {
    const figures = { instances: 4844, stars: 1349 };

    it.each([
        ['en', '4,844', '1,349'],
        ['fr', '4\u202f844', '1\u202f349'],
        ['de', '4.844', '1.349'],
    ])('formats for %s', (lng, instances, starsText) => {
        expect(formatProofFigures(figures, lng)).toEqual({ instances, stars: starsText });
    });

    it('keeps a missing figure missing', () => {
        expect(formatProofFigures({ stars: 1349 }, 'en')).toEqual({ instances: undefined, stars: '1,349' });
        expect(formatProofFigures({}, 'en')).toEqual({ instances: undefined, stars: undefined });
    });
});

describe('hero keys', () => {
    it('are used by the component and exist in every language', () => {
        const source = fs.readFileSync(path.join(root, 'components/HeroProofLine.tsx'), 'utf8');
        const keys = [...source.matchAll(/\bt\('([^']+)'/g)].map(match => match[1]);
        expect(keys.length).toBeGreaterThan(0);
        for (const lng of fs.readdirSync(path.join(root, 'public/locales'))) {
            const home = JSON.parse(fs.readFileSync(path.join(root, 'public/locales', lng, 'home.json'), 'utf8'));
            for (const key of keys) {
                const value = key.split('.').reduce((node, part) => node?.[part], home);
                expect(value, `${lng}: ${key}`).toContain('{{count}}');
            }
        }
    });
});

describe('home page', () => {
    const source = fs.readFileSync(path.join(root, 'app/[lng]/page.tsx'), 'utf8');

    it('mounts the proof line and no longer loads shields.io', () => {
        expect(source).toContain('<HeroProofLine lng={lng} />');
        expect(source).not.toContain('shields.io');
        expect(source).not.toContain('stable_release');
    });

    it('does not link the home page to /stats/', () => {
        expect(source).not.toContain('/stats');
    });
});
