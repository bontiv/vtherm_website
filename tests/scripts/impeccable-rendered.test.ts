import { describe, expect, it } from 'vitest';
import { buildRows, cell, formatTable, joinUrl, parseArgs, summary } from '../../scripts/impeccable-rendered.mjs';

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
});
