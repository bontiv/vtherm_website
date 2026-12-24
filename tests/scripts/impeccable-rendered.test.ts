import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { buildRows, cell, formatTable, joinUrl, parseArgs, shQuote, summary, withWrapper, wrapperScript } from '../../scripts/impeccable-rendered.mjs';

const f = (rule: string, snippet: string) => ({ antipattern: rule, snippet });

describe('design:detect script', () => {
    it('parses options and defaults', () => {
        const d = parseArgs([]);
        expect(d.base).toBe('http://localhost:3000');
        expect(d.viewports).toEqual(['390x844', '1280x800']);
        const o = parseArgs(['--base', 'http://x:1', '--viewports', '320x600', '--baseline', 'https://s', '--json']);
        expect(o).toMatchObject({ base: 'http://x:1', viewports: ['320x600'], baseline: 'https://s', json: true });
    });

    it('rejects bad input', () => {
        expect(() => parseArgs(['--nope'])).toThrow(/Unknown option/);
        expect(() => parseArgs(['--base'])).toThrow(/needs a value/);
        expect(() => parseArgs(['--viewports', '390'])).toThrow(/Bad viewport/);
    });

    it('joins a base and a path', () => {
        expect(joinUrl('http://a/', '/fr/')).toBe('http://a/fr/');
        expect(joinUrl('http://a', 'fr/')).toBe('http://a/fr/');
    });

    it('labels findings new or already on baseline by rule and snippet', () => {
        const base = [{ page: '/', viewport: '1x1', findings: [f('tiny-text', '9px')] }];
        const cur = [{ page: '/', viewport: '1x1', findings: [f('tiny-text', '9px'), f('tiny-text', '9px'), f('tiny-text', '8px'), f('low-contrast', '2:1')] }];
        const rows = buildRows(cur, base);
        expect(rows).toHaveLength(3);
        expect(rows.find((r: { rule: string; example: string }) => r.example === '9px')).toMatchObject({ count: 2, status: 'already on baseline' });
        expect(rows.filter((r: { status: string }) => r.status === 'new')).toHaveLength(2);
        expect(summary(rows, 1, true)).toBe('1 scans, 4 findings, 2 new, 2 already on baseline');
    });

    it('uses "-" without a baseline and formats a table', () => {
        const rows = buildRows([{ page: '/a', viewport: '1x1', findings: [f('r', 'a|b')] }], null);
        expect(rows[0].status).toBe('-');
        expect(formatTable(rows)).toContain('| /a | 1x1 | r | 1 | - | a\\|b |');
        expect(formatTable([])).toBe('No findings.');
    });

    it('escapes backslashes before pipes in table cells', () => {
        expect(cell('a\\b')).toBe('a\\\\b');
        expect(cell('a|b')).toBe('a\\|b');
        expect(cell('a\\|b')).toBe('a\\\\\\|b');
        expect(cell('a\nb\t c')).toBe('a b c');
    });

    it('labels rows whose baseline scan failed as unknown, not new', () => {
        const base = [{ page: '/ok', viewport: '1x1', findings: [] }];
        const cur = [
            { page: '/ok', viewport: '1x1', findings: [f('r', 'x')] },
            { page: '/bad', viewport: '1x1', findings: [f('r', 'y'), f('r', 'z')] },
        ];
        const rows = buildRows(cur, base, new Set(['/bad\u00001x1']));
        expect(rows.filter((r: { page: string }) => r.page === '/bad').map((r: { status: string }) => r.status)).toEqual(['baseline not scanned', 'baseline not scanned']);
        expect(rows.find((r: { page: string }) => r.page === '/ok')).toMatchObject({ status: 'new' });
        expect(summary(rows, 2, true)).toBe('2 scans, 3 findings, 1 new, 0 already on baseline, 2 baseline not scanned');
    });

    it('single-quotes the Chrome path in the wrapper', () => {
        expect(shQuote("/o'dd/$HOME/`x`\"y")).toBe(`'/o'\\''dd/$HOME/\`x\`"y'`);
        expect(wrapperScript("/a'b/$c")).toContain(`exec '/a'\\''b/$c' --no-sandbox`);
    });

    it('removes the temp wrapper dir after a run and after an error', async () => {
        const count = () => readdirSync(tmpdir()).filter((n) => n.startsWith('impeccable-browser-')).length;
        const before = count();
        await withWrapper('/bin/true', async () => {
            expect(count()).toBe(before + 1);
        });
        await expect(withWrapper('/bin/true', async () => { throw new Error('boom'); })).rejects.toThrow('boom');
        expect(count()).toBe(before);
    });
});
