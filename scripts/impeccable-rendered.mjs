#!/usr/bin/env node
// Runs `impeccable detect` on rendered pages (a real Chromium), not on source files.
// File-mode detect on .tsx is text-pattern only: it never sees contrast, tiny text, line length or layout.
// Usage: npm run design:detect -- --base http://localhost:3000 [--baseline https://staging.versatile-thermostat.org]
// The script does not start a server. It always exits 0 when the scans ran; 1 when a scan could not run.
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Pinned on purpose: never run an unpinned `npx impeccable`.
export const IMPECCABLE = 'impeccable@4.13.20';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export const DEFAULTS = {
    base: 'http://localhost:3000',
    pages: path.join(HERE, 'impeccable-pages.json'),
    viewports: '390x844,1280x800',
    baseline: null,
    json: false,
};

export function parseArgs(argv) {
    const opts = { ...DEFAULTS };
    const value = (i, flag) => {
        const v = argv[i + 1];
        if (v === undefined || v.startsWith('--')) throw new Error(`${flag} needs a value`);
        return v;
    };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--json') opts.json = true;
        else if (a === '--base' || a === '--pages' || a === '--viewports' || a === '--baseline') { opts[a.slice(2)] = value(i, a); i++; }
        else throw new Error(`Unknown option: ${a}`);
    }
    opts.viewports = parseViewports(opts.viewports);
    return opts;
}

export function parseViewports(text) {
    const list = text.split(',').map((v) => v.trim()).filter(Boolean);
    for (const v of list) if (!/^\d{2,5}x\d{2,5}$/.test(v)) throw new Error(`Bad viewport "${v}", expected WIDTHxHEIGHT`);
    if (!list.length) throw new Error('No viewport given');
    return list;
}

export function joinUrl(base, p) {
    return base.replace(/\/+$/, '') + (p.startsWith('/') ? p : `/${p}`);
}

// A finding is the same on two origins when its rule and its snippet match.
export const findingKey = (f) => `${f.antipattern}\u0000${f.snippet ?? ''}`;

// scans: [{ page, viewport, findings }]. baselineScans: same shape or null.
// failedBaseline: Set of `${page}\u0000${viewport}` whose baseline scan failed; their rows are 'baseline not scanned', not 'new'.
// Returns rows: { page, viewport, rule, count, status, example }.
export function buildRows(scans, baselineScans, failedBaseline = new Set()) {
    const known = new Map();
    for (const s of baselineScans ?? []) {
        const set = known.get(`${s.page}\u0000${s.viewport}`) ?? new Set();
        for (const f of s.findings) set.add(findingKey(f));
        known.set(`${s.page}\u0000${s.viewport}`, set);
    }
    const rows = new Map();
    for (const s of scans) {
        const seen = known.get(`${s.page}\u0000${s.viewport}`);
        for (const f of s.findings) {
            const status = !baselineScans ? '-' : failedBaseline.has(`${s.page}\u0000${s.viewport}`) ? 'baseline not scanned' : seen?.has(findingKey(f)) ? 'already on baseline' : 'new';
            const k = [s.page, s.viewport, f.antipattern, status].join('\u0000');
            const row = rows.get(k) ?? { page: s.page, viewport: s.viewport, rule: f.antipattern, count: 0, status, example: f.snippet ?? '' };
            row.count++;
            rows.set(k, row);
        }
    }
    return [...rows.values()];
}

// Backslashes first, then pipes: otherwise the backslash added for a pipe would be doubled, or a snippet's own backslash could undo it.
export const cell = (t) => String(t).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

export function formatTable(rows) {
    if (!rows.length) return 'No findings.';
    const lines = ['| page | viewport | rule | count | status | example |', '|---|---|---|---|---|---|'];
    for (const r of rows) lines.push(`| ${cell(r.page)} | ${r.viewport} | ${cell(r.rule)} | ${r.count} | ${r.status} | ${cell(r.example)} |`);
    return lines.join('\n');
}

export function summary(rows, scanCount, withBaseline) {
    const count = (status) => rows.filter((r) => r.status === status).reduce((n, r) => n + r.count, 0);
    const total = rows.reduce((n, r) => n + r.count, 0);
    const unknown = count('baseline not scanned');
    return `${scanCount} scans, ${total} findings` + (withBaseline ? `, ${count('new')} new, ${count('already on baseline')} already on baseline` + (unknown ? `, ${unknown} baseline not scanned` : '') : ' (no baseline given)');
}

export function findChrome(env = process.env, home = homedir()) {
    if (env.CHROME_PATH) {
        if (!existsSync(env.CHROME_PATH)) throw new Error(`CHROME_PATH does not exist: ${env.CHROME_PATH}`);
        return env.CHROME_PATH;
    }
    const root = path.join(home, '.kiro', 'crew', 'browser-harness', 'chromium');
    if (existsSync(root)) {
        for (const v of readdirSync(root).sort().reverse()) {
            const c = path.join(root, v, 'chrome-linux64', 'chrome');
            if (existsSync(c)) return c;
        }
    }
    throw new Error('No Chromium found. Set CHROME_PATH to a Chrome or Chromium executable.');
}

// POSIX single-quote: safe for ", $, backticks and spaces; a single quote becomes '\''.
export const shQuote = (t) => `'${String(t).replace(/'/g, `'\\''`)}'`;

export function wrapperScript(chrome) {
    return `#!/bin/sh\nexec ${shQuote(chrome)} --no-sandbox --disable-gpu "$@"\n`;
}

// Runs fn(wrapperFile) and always removes the temp dir, also when fn throws.
export async function withWrapper(chrome, fn) {
    const dir = mkdtempSync(path.join(tmpdir(), 'impeccable-browser-'));
    try {
        const file = path.join(dir, 'chrome.sh');
        writeFileSync(file, wrapperScript(chrome));
        chmodSync(file, 0o755);
        return await fn(file);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

function scan(url, viewport, env) {
    const r = spawnSync('npx', ['--yes', IMPECCABLE, 'detect', '--json', '--viewport', viewport, url], { env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    // Exit 2 means findings, 0 means none; anything else means the page was not scanned.
    if (r.status !== 0 && r.status !== 2) return { error: `detect exit ${r.status}: ${(r.stderr || r.error?.message || '').trim().split('\n').slice(-2).join(' ')}` };
    try {
        const out = JSON.parse(r.stdout || '[]');
        return { findings: Array.isArray(out) ? out : [] };
    } catch {
        return { error: 'detect printed output that is not JSON' };
    }
}

async function reachable(base) {
    try { await fetch(base, { method: 'GET', signal: AbortSignal.timeout(20000) }); return true; } catch { return false; }
}

function runAll(origin, pages, viewports, env, errors, failed = new Set()) {
    const scans = [];
    for (const page of pages) {
        for (const viewport of viewports) {
            const res = scan(joinUrl(origin, page.path), viewport, env);
            if (res.error) { errors.push(`${origin}${page.path} ${viewport}: ${res.error}`); failed.add(`${page.path}\u0000${viewport}`); }
            else scans.push({ page: page.path, viewport, findings: res.findings });
        }
    }
    return scans;
}

export async function main(argv) {
    const opts = parseArgs(argv);
    const pages = JSON.parse(readFileSync(opts.pages, 'utf8'));
    if (!Array.isArray(pages) || pages.some((p) => typeof p.path !== 'string')) throw new Error(`${opts.pages} must be an array of { path, note? }`);
    const chrome = findChrome();
    for (const origin of [opts.base, opts.baseline].filter(Boolean)) {
        if (!(await reachable(origin))) throw new Error(`Cannot reach ${origin}. This script does not start a server.`);
    }
    return withWrapper(chrome, (file) => scanAndPrint(opts, pages, { ...process.env, IMPECCABLE_BROWSER: file }));
}

function scanAndPrint(opts, pages, env) {
    const errors = [];
    const failedBaseline = new Set();
    const baselineScans = opts.baseline ? runAll(opts.baseline, pages, opts.viewports, env, errors, failedBaseline) : null;
    const scans = runAll(opts.base, pages, opts.viewports, env, errors);
    const rows = buildRows(scans, baselineScans, failedBaseline);
    const line = summary(rows, scans.length, Boolean(opts.baseline));
    if (opts.json) console.log(JSON.stringify({ base: opts.base, baseline: opts.baseline, rows, errors, summary: line }, null, 2));
    else {
        console.log(formatTable(rows));
        for (const e of errors) console.log(`NOT SCANNED: ${e}`);
        console.log(`\n${line}${errors.length ? `, ${errors.length} scans failed` : ''}`);
    }
    return errors.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(`design:detect: ${e.message}`); process.exit(1); });
}
