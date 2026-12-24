/*
 * Measures the first screen of the home page (issue #213, tasks.md 1.1).
 *
 * Not shipped: nothing imports this file. It is one async function that returns a plain object.
 *
 * Touch targets (44 px) apply to `pointer: coarse` only (#250). To measure them at 390x844, enable touch emulation first
 * (DevTools device toolbar, or CDP `Emulation.setEmitTouchEventsForMouse` and `Emulation.setTouchEmulationEnabled`);
 * with a mouse the same controls measure 24 to 32 px. This script does not set it.
 *
 * How to run it:
 *   1. Open https://staging.versatile-thermostat.org/<lng>/ (en, fr or de) in a browser.
 *   2. Set the window to 1280x800 or 390x844 (DevTools device toolbar, or any automation `resize`).
 *      Reload after a resize, so the layout shift is measured at that size.
 *   3. Paste the whole file in the DevTools console. It ends by printing the result with console.table
 *      and returns it as JSON text. An automation tool can evaluate the file text, then `measureHomeFirstViewport()`.
 *
 * y values are page pixels from the top of the document (getBoundingClientRect().top + scrollY),
 * written "top-bottom". A `null` means the element does not exist (yet): the proof line and the hero image
 * are added by later steps of #213. `heroImage` is the first <img> of the hero that is not a badge;
 * `dashboardImage` is the screenshot of the Dashboard section, reported apart.
 */
async function measureHomeFirstViewport() {
    const y = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY), width: Math.round(r.width), height: Math.round(r.height) };
    };
    const span = (b) => (b ? `${b.top}-${b.bottom}` : null);
    const lines = (el) => {
        if (!el) return null;
        const rects = new Set([...el.getClientRects()].map((r) => Math.round(r.top)));
        const range = document.createRange();
        range.selectNodeContents(el);
        const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
        return Math.max(rects.size, tops.size);
    };
    const h1 = document.querySelector('h1');
    const hero = h1 && h1.closest('section');
    const heatingSection = hero && hero.nextElementSibling;
    const heatingTitle = heatingSection && heatingSection.querySelector('h2');
    const imgs = hero ? [...hero.querySelectorAll('img')] : [];
    const isBadge = (i) => /img\.shields\.io|my\.home-assistant\.io\/badges/.test(i.currentSrc || i.src);
    const heroImage = imgs.find((i) => !isBadge(i)) || null;
    const action = hero && hero.querySelector('a[href*="my.home-assistant.io/redirect"]');
    const proof = document.querySelector('[data-hero-proof]'); // assumed hook, added by task 2.2
    const dashboardImage = document.querySelector('img[src*="vtherm-dashboard"]');
    const cards = heatingSection ? [...heatingSection.querySelectorAll('a[href*="/quick-start/"]')] : [];
    const firstRowTop = cards.length ? Math.min(...cards.map((c) => c.getBoundingClientRect().top + scrollY)) : null;
    const firstRow = cards.filter((c) => Math.abs(c.getBoundingClientRect().top + scrollY - firstRowTop) < 2);
    const firstRowBox = firstRow.length
        ? { top: Math.round(firstRowTop), bottom: Math.round(Math.max(...firstRow.map((c) => c.getBoundingClientRect().bottom + scrollY))), cards: firstRow.length }
        : null;

    // Layout shift: entries buffered since page load.
    const cls = await new Promise((resolve) => {
        let sum = 0;
        try {
            const po = new PerformanceObserver((list) => {
                list.getEntries().forEach((e) => { if (!e.hadRecentInput) sum += e.value; });
            });
            po.observe({ type: 'layout-shift', buffered: true });
            setTimeout(() => { po.disconnect(); resolve(Math.round(sum * 10000) / 10000); }, 200);
        } catch { resolve(null); }
    });

    const sub = hero && hero.querySelector('p');
    const heroBottom = hero ? Math.round(hero.getBoundingClientRect().bottom + scrollY) : null;
    // Last in-flow element of the hero: the lowest bottom among the proof line, the action and the hero image
    // (on desktop the image is a column, on mobile it will sit after the heating section: see design.md).
    const heroContentBottom = Math.max(...[y(action), y(proof)].filter(Boolean).map((b) => b.bottom), 0) || null;
    const heatingTop = y(heatingSection);
    const out = {
        url: location.pathname,
        viewport: `${innerWidth}x${innerHeight}`,
        h1: { ...y(h1), lines: lines(h1) },
        subtitle: y(sub),
        heroImage: heroImage ? { ...y(heroImage), src: heroImage.currentSrc || heroImage.src } : null,
        proofLine: proof ? { ...y(proof), lines: lines(proof) } : null,
        action: y(action),
        heroEnd: heroBottom,
        gapActionToHeatingSection: heroContentBottom && heatingTop ? heatingTop.top - heroContentBottom : null,
        heatingTitle: y(heatingTitle),
        heatingTitleInViewport: heatingTitle ? y(heatingTitle).bottom <= innerHeight : null,
        firstCardRow: firstRowBox,
        firstCardRowVisiblePx: firstRowBox ? Math.max(0, Math.min(innerHeight, firstRowBox.bottom) - firstRowBox.top) : null,
        dashboardImage: dashboardImage ? { ...y(dashboardImage), file: dashboardImage.getAttribute('src') } : null,
        layoutShift: cls,
    };
    console.table({
        subtitle: span(out.subtitle),
        h1: span(out.h1) + ` (${out.h1.lines} line(s))`,
        heroImage: span(out.heroImage),
        proofLine: out.proofLine ? span(out.proofLine) + ` (${out.proofLine.lines} line(s))` : null,
        action: out.action ? span(out.action) + ` (${out.action.width}x${out.action.height})` : null,
        heatingTitle: span(out.heatingTitle),
        firstCardRow: out.firstCardRow ? span(out.firstCardRow) : null,
        gapActionToHeatingSection: out.gapActionToHeatingSection,
        layoutShift: out.layoutShift,
    });
    return JSON.stringify(out);
}
measureHomeFirstViewport();
