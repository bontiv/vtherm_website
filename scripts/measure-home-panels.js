/*
 * Measures the boxed content of the home page and of the quick-start index (issue #215, design.md "Measuring script").
 * Not shipped: nothing imports it. It has no dependency and does not change the page.
 *
 * Touch targets (44 px) apply to `pointer: coarse` only (#250). To measure them at 390x844, enable touch emulation first
 * (DevTools device toolbar, or CDP `Emulation.setEmitTouchEventsForMouse` and `Emulation.setTouchEmulationEnabled`);
 * with a mouse the same controls measure 24 to 32 px. This script does not set it.
 *
 * Run (one cell = one page at one window size):
 *   1. Open https://staging.versatile-thermostat.org/en/ (or /fr/, /de/, /<lng>/quick-start/) at 1280x800 or 390x844.
 *   2. Paste this whole file in the browser console. The result is also the value of the file, so a scripted
 *      browser can evaluate it as one expression (for example the `js` op of the Kiro Crew browser tool, or
 *      Playwright `page.evaluate`). It prints a console.table when `console` is there.
 *   3. Wait for images and fonts first: heights move while they load.
 *
 * Output: { url, viewport, pageHeight, belowHero, sections[{title, top, height}], tintedPanels, contentBoxes,
 *           rawBoxes, h2, headings[] }
 *   - sections: children of `main .space-y-16` (home) or `main div[data-pagefind-body]` (quick-start), without SCRIPT and
 *     LINK. The first one is the hero (home) and is left out of the counts.
 *   - belowHero: page height minus the height of the first section.
 *     shortcut: a hero image block that #213 puts outside the hero on mobile is not subtracted; subtract it by hand
 *     when that lands.
 *   - tintedPanels: `section` with a non-transparent background colour or a background image, radius >= 12 px.
 *   - contentBoxes: element in `main`, outside the hero, with a border or a fill or a background image, radius >= 8 px,
 *     height > 40 px, not an img / svg descendant / button, not an icon chip (width and height <= 48 px), not a button
 *     face (only child of an `a`), not inside a closed `details`. rawBoxes is the same count without the chip and
 *     button-face exclusions (closed `details` stay excluded).
 */
(() => {
    const main = document.querySelector('main');
    if (!main) return { error: 'no <main> on this page', url: location.href };
    const container = main.querySelector('.space-y-16') || main.querySelector('div[data-pagefind-body]');
    const sections = container
        ? [...container.children].filter(el => el.tagName !== 'SCRIPT' && el.tagName !== 'LINK')
        : [];
    const hero = sections[0];
    const round = n => Math.round(n);
    const isTransparent = color => color === 'transparent' || /^rgba\(.*,\s*0\)$/.test(color);
    const hasFill = cs => !isTransparent(cs.backgroundColor) || cs.backgroundImage !== 'none';
    const hasBorder = cs => ['Top', 'Right', 'Bottom', 'Left'].some(
        side => parseFloat(cs[`border${side}Width`]) > 0 && cs[`border${side}Style`] !== 'none');
    // A closed <details> hides its content, but Chrome still reports a size for it: the design counts no box there.
    const closedDetails = el => { const d = el.closest('details:not([open])'); return d && !el.closest('summary'); };
    const radius = cs => parseFloat(cs.borderTopLeftRadius) || 0;

    const tintedPanels = [...main.querySelectorAll('section')]
        .filter(el => !(hero && hero.contains(el)))
        .filter(el => { const cs = getComputedStyle(el); return hasFill(cs) && radius(cs) >= 12; });

    let raw = 0, boxes = 0;
    const boxList = [];
    for (const el of main.querySelectorAll('*')) {
        if (hero && hero.contains(el)) continue;
        if (el.tagName === 'IMG' || el.tagName === 'BUTTON' || el.closest('svg')) continue;
        if (closedDetails(el)) continue;
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        if (!(hasBorder(cs) || hasFill(cs)) || radius(cs) < 8 || rect.height <= 40) continue;
        raw++;
        const chip = rect.width <= 48 && rect.height <= 48;
        const buttonFace = el.parentElement && el.parentElement.tagName === 'A' && el.parentElement.children.length === 1;
        if (chip || buttonFace) continue;
        boxes++;
        boxList.push(`${el.tagName.toLowerCase()} ${round(rect.width)}x${round(rect.height)} ${(el.textContent || '').trim().slice(0, 30)}`);
    }

    const heading = el => ({ level: Number(el.tagName[1]), text: el.textContent.trim().slice(0, 60) });
    const headings = [...main.querySelectorAll('h1,h2,h3,h4')].map(heading);
    const pageHeight = document.documentElement.scrollHeight;
    const result = {
        url: location.pathname,
        viewport: `${innerWidth}x${innerHeight}`,
        pageHeight,
        belowHero: hero ? pageHeight - round(hero.getBoundingClientRect().height) : null,
        sections: sections.map(el => ({
            title: (el.querySelector('h1,h2') || {}).textContent?.trim().slice(0, 40) || '(none)',
            top: round(el.getBoundingClientRect().top + scrollY),
            height: round(el.getBoundingClientRect().height),
        })),
        tintedPanels: tintedPanels.length,
        contentBoxes: boxes,
        rawBoxes: raw,
        h2: headings.filter(h => h.level === 2).length,
        headings,
        boxList,
    };
    if (typeof console !== 'undefined' && console.table) console.table(result.sections);
    return result;
})();
