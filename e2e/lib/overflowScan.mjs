// Tekst die niet in zijn vak past: de scanner uit Phlippo Studio (e2e/lib/overflowScan.mjs, 2026-11-28 gekopieerd, niet
// geïmporteerd over de repo's heen), aangepast voor de werkplaats-app: de configurators staan in open schaduwbomen, dus
// de scanner loopt ook door shadowRoot, en "voorouder" en "bevat" gaan over de grens van een schaduwboom heen.
// Gebruik: const r = await page.evaluate(scanDom) -> { findings, ellipsis, texts }.
/**
 * Runs in the page. Looks at every visible element with text of its own (and text inputs and selects) and reports
 * - overflow: the text is wider or taller than the element (scrollWidth/scrollHeight, or the text's own rectangle
 *   beyond the content box) while the element does not scroll;
 * - clipped: an ancestor with overflow hidden cuts the text off;
 * - outside: the text runs out of its nearest ancestor with a border or a background;
 * - offscreen: the text runs out of the window;
 * - overlap: two text boxes that are not each other's ancestor overlap;
 * - ellipsis-no-tooltip: cut with text-overflow: ellipsis but no title carrying the full text;
 * - tab-truncated: a panel tab cut with "…" (Adobe hides the tabs that do not fit behind a » chevron instead);
 * - scroll-x: a panel, list or dialog that scrolls up and down shows a sideways scroll bar (Adobe panels never do);
 * - off-window: a menu, flyout or dialog box that runs out of the window (also where it holds no text).
 * The last two come from the Vector builder's e2e/lib/textfit.mjs (2026-11-23), folded in here.
 * A deliberate ellipsis with a title carrying the full text is allowed and returned in `ellipsis`.
 * An element (or ancestor) with data-overflow-ok is skipped: for text that is meant to run out (a ruler's numbers).
 */
export function scanDom() {
  const TOL = 1;
  const vw = innerWidth;
  const vh = innerHeight;
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'CANVAS', 'VIDEO', 'IMG', 'OPTION', 'OPTGROUP', 'TITLE', 'svg', 'SVG', 'text']);
  const csCache = new Map();
  const css = (e) => {
    let c = csCache.get(e);
    if (!c) csCache.set(e, (c = getComputedStyle(e)));
    return c;
  };
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const own = (el) => {
    let s = '';
    for (const n of el.childNodes) if (n.nodeType === 3) s += n.textContent;
    return norm(s);
  };
  // door schaduwbomen heen: de ouder van het bovenste element in een schaduwboom is zijn host
  const ouder = (x) => x.parentElement ?? (x.parentNode && x.parentNode.host) ?? null;
  const bevat = (a, b) => { for (let x = b; x; x = ouder(x)) if (x === a) return true; return false; };
  const alle = function* (root) { for (const el of root.querySelectorAll('*')) { yield el; if (el.shadowRoot) yield* alle(el.shadowRoot); } };
  const dichtst = (el, sel) => { for (let x = el; x; x = ouder(x)) if (x.matches?.(sel)) return x; return null; };
  const range = document.createRange();
  /** the text's own rectangle: line boxes from a Range, cut vertically to the ink (a line box is the font's whole
   * ascent + descent, about 1.4 em, also when the line height is 1: that leading is no overflow) */
  const textRect = (el) => {
    const fs = parseFloat(css(el).fontSize) || 12;
    let b = null;
    const tops = new Set();
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      range.selectNodeContents(n);
      for (const q of range.getClientRects()) {
        if (q.width < 0.5 || q.height < 0.5) continue;
        tops.add(Math.round(q.top / 2));
        const top = q.top + 0.25 * fs;
        const bottom = Math.max(top + 1, q.bottom - 0.12 * fs);
        b = b
          ? { l: Math.min(b.l, q.left), t: Math.min(b.t, top), r: Math.max(b.r, q.right), b: Math.max(b.b, bottom) }
          : { l: q.left, t: top, r: q.right, b: bottom };
      }
    }
    if (b) b.lines = tops.size;
    return b;
  };
  const alpha = (c) => {
    if (!c || c === 'transparent') return 0;
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return 1;
    const p = m[1].split(/[ ,/]+/).filter(Boolean);
    return p.length > 3 ? parseFloat(p[3]) : 1;
  };
  const boxed = (e) => {
    const c = css(e);
    // a line (a ruler tick, a divider) is no box for the text next to it
    if (e.offsetWidth < 4 || e.offsetHeight < 4) return false;
    if (alpha(c.backgroundColor) > 0.05 || c.backgroundImage !== 'none') return true;
    for (const s of ['Top', 'Right', 'Bottom', 'Left'])
      if (parseFloat(c[`border${s}Width`]) > 0 && c[`border${s}Style`] !== 'none' && alpha(c[`border${s}Color`]) > 0.05) return true;
    return false;
  };
  const opaque = (e) => alpha(css(e).backgroundColor) >= 0.5 || css(e).backgroundImage !== 'none';
  const desc = (e) => {
    let s = e.tagName.toLowerCase();
    const id = e.getAttribute('data-testid');
    if (id) s += `[data-testid="${id}"]`;
    const cls = [...e.classList].filter((c) => !/^(active|open|on|hover|focus|selected|sel)$/.test(c)).slice(0, 2);
    if (cls.length) s += `.${cls.join('.')}`;
    for (const a of ['data-panel', 'data-menu', 'data-row', 'data-ws'])
      if (e.hasAttribute(a)) {
        s += `[${a}="${e.getAttribute(a)}"]`;
        break;
      }
    return s;
  };
  const path = (e) => {
    const p = [];
    for (let x = e; x && x !== document.body && p.length < 6; x = ouder(x)) p.unshift(desc(x));
    return p.join(' > ');
  };
  const inside = (r, b) => r.l >= b.left - TOL && r.t >= b.top - TOL && r.r <= b.right + TOL && r.b <= b.bottom + TOL;
  const hits = (r, b) => r.l < b.right && r.r > b.left && r.t < b.bottom && r.b > b.top;
  const rnd = (r) => r && { l: Math.round(r.l), t: Math.round(r.t), w: Math.round(r.r - r.l), h: Math.round(r.b - r.t) };
  const brnd = (b) => b && { l: Math.round(b.left), t: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) };
  const tooltip = (el, full) => {
    for (let x = el, i = 0; x && i < 5; x = ouder(x), i++) {
      const t = x.getAttribute('title') || x.getAttribute('aria-label') || x.getAttribute('data-tooltip');
      if (t) return norm(t).includes(full) || full.includes(norm(t).replace(/…$/, ''));
    }
    return false;
  };
  /** a panel tab (role tab, or a class ending in "-tab" such as s-tab, mo-tab; not a document tab) */
  const panelTab = (e) => {
    for (let x = e, i = 0; x && i < 3; x = ouder(x), i++)
      if (x.getAttribute('role') === 'tab' || [...x.classList].some((k) => /(^|-)tab$/.test(k) && !/doctab$/.test(k))) return true;
    return false;
  };
  const canvas = document.createElement('canvas').getContext('2d');
  const measure = (text, c) => {
    canvas.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
    return canvas.measureText(text).width;
  };
  /** visible to the user at the text's centre: no opaque element that is not its ancestor paints over it */
  const onTop = (el, r) => {
    const x = Math.min(Math.max((r.l + r.r) / 2, 0), vw - 1);
    const y = Math.min(Math.max((r.t + r.b) / 2, 0), vh - 1);
    return visibleAt(el, x, y);
  };
  const visibleAt = (el, x, y) => {
    const stack = (el.getRootNode().elementsFromPoint ? el.getRootNode() : document).elementsFromPoint(x, y);
    for (const s of stack) {
      if (s === el || bevat(el, s) || bevat(s, el)) return true;
      if (opaque(s)) return false;
    }
    return true;
  };

  const findings = [];
  const ellipsis = [];
  const texts = [];
  const add = (kind, el, text, extra) => findings.push({ kind, path: path(el), ...extra, text: text.slice(0, 160) });
  for (const el of alle(document.body)) {
    if (SKIP.has(el.tagName) || el.closest('svg')) continue;
    const isInput = el.tagName === 'INPUT' && /^(text|number|search|)$/.test(el.type);
    const isSelect = el.tagName === 'SELECT';
    const text = isInput ? norm(el.value) : isSelect ? norm(el.selectedOptions[0]?.textContent ?? '') : own(el);
    if (!text) continue;
    if (dichtst(el, '[data-overflow-ok]')) continue;
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const c = css(el);
    const box = el.getBoundingClientRect();
    if (box.width < 1 && box.height < 1) continue;
    const tr = isInput || isSelect ? { l: box.left, t: box.top, r: box.right, b: box.bottom } : textRect(el);
    if (!tr) continue;
    // fully outside the window (an off-screen measuring element): not shown, not a finding
    if (!hits(tr, { left: 0, top: 0, right: vw, bottom: vh })) continue;
    // inside scrolling containers: only text fully inside each one's view (the rest is reached by scrolling)
    let scrolled = false;
    let clipBy = null;
    let boxBy = null;
    // past a position: fixed element its ancestors no longer cut it off (a submenu out of a scrolling menu)
    let free = c.position === 'fixed';
    // an absolutely placed element is only cut off by the ancestors from its containing block up
    let abs = c.position === 'absolute';
    for (let a = ouder(el); a && a !== document.documentElement; free ||= css(a).position === 'fixed', a = ouder(a)) {
      const ac = css(a);
      if (free) break;
      if (abs && ac.position === 'static' && ac.transform === 'none') continue;
      abs = ac.position === 'absolute';
      const scrolls = /auto|scroll/.test(ac.overflowX) || /auto|scroll/.test(ac.overflowY);
      const ab = a.getBoundingClientRect();
      if (scrolls && !inside(tr, ab)) {
        // rows scrolled out of view, or a strip that scrolls sideways (filmstrip, timeline): reached by scrolling.
        // Text wider than a panel that scrolls up and down is cut off: a finding (Adobe panels never scroll sideways).
        const outY = tr.t < ab.top - TOL || tr.b > ab.bottom + TOL;
        const sideways = /auto|scroll/.test(ac.overflowX) && !/auto|scroll/.test(ac.overflowY);
        if (outY || sideways || a.scrollLeft > 0) {
          scrolled = true;
          break;
        }
        if (!clipBy) clipBy = a;
      }
      if (!clipBy && !scrolls && /hidden|clip/.test(ac.overflowX + ac.overflowY) && !inside(tr, ab)) clipBy = a;
      if (!boxBy && a !== document.body && boxed(a)) boxBy = a;
    }
    if (scrolled) continue;
    if (!onTop(el, tr)) continue;
    const full = isInput || isSelect ? text : norm(el.textContent);
    const sizes = { box: brnd(box), glyphs: rnd(tr), scroll: [el.scrollWidth, el.scrollHeight], client: [el.clientWidth, el.clientHeight], font: `${c.fontSize} ${c.fontFamily.split(',')[0]}` };
    // deliberate ellipsis on this element or the block that cuts it
    let ell = null;
    for (let x = el, i = 0; x && i < 3; x = ouder(x), i++)
      if (css(x).textOverflow === 'ellipsis' && css(x).overflowX !== 'visible') {
        ell = x;
        break;
      }
    // for the overlap check: the part of the text that is painted (cut by its ellipsis box or a clipping ancestor)
    const cut = ell ?? clipBy;
    if (cut) {
      const k = cut.getBoundingClientRect();
      const v = { l: Math.max(tr.l, k.left), t: Math.max(tr.t, k.top), r: Math.min(tr.r, k.right), b: Math.min(tr.b, k.bottom) };
      if (v.r > v.l && v.b > v.t) texts.push({ el, r: v, text });
    } else texts.push({ el, r: tr, text });
    if (ell && ell.scrollWidth > ell.clientWidth + TOL) {
      const t = norm(ell.textContent);
      // panel tabs are never cut in the Adobe apps: what does not fit goes behind a » chevron (a document tab may be)
      if (panelTab(ell)) add('tab-truncated', ell, t, sizes);
      else if (tooltip(ell, t)) ellipsis.push({ path: path(ell), ...sizes, text: t.slice(0, 160) });
      else add('ellipsis-no-tooltip', ell, t, sizes);
      continue;
    }

    if (isInput) {
      if (el.scrollWidth > el.clientWidth + TOL && document.activeElement !== el) add('overflow', el, text, sizes);
    } else if (isSelect) {
      const pad = parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) + (c.appearance === 'none' ? 0 : 18);
      const need = measure(text, c) + pad;
      if (need > el.clientWidth + TOL) add('overflow', el, text, { ...sizes, need: Math.round(need) });
    } else if (c.display !== 'inline' && c.display !== 'contents' && el.clientWidth > 0) {
      const scrollX = /auto|scroll/.test(c.overflowX);
      const scrollY = /auto|scroll/.test(c.overflowY);
      const b = el.getBoundingClientRect();
      const cl = b.left + el.clientLeft + parseFloat(c.paddingLeft) * 0;
      const cr = b.left + el.clientLeft + el.clientWidth;
      const ct = b.top + el.clientTop;
      const cb = b.top + el.clientTop + el.clientHeight;
      // scrollWidth also counts children (an open menu under its menu bar item): only for elements with inline children
      const onlyText = [...el.children].every((k) => css(k).display === 'inline' && css(k).position === 'static');
      const wide = !scrollX && (tr.r > cr + TOL || tr.l < cl - TOL || (onlyText && el.scrollWidth > el.clientWidth + TOL));
      // taller: wrapped lines that do not fit, or one line whose ink is cut by the element itself; a single line in a
      // low box with overflow visible paints anyway (the outside check below catches it when it leaves a box)
      const cuts = /hidden|clip/.test(c.overflowY);
      const tall = !scrollY && (tr.b > cb + TOL || tr.t < ct - TOL) && ((tr.lines ?? 1) > 1 || cuts);
      if (wide || tall) {
        add('overflow', el, text, { ...sizes, dir: `${wide ? 'w' : ''}${tall ? 'h' : ''}` });
        continue;
      }
    }
    if (clipBy) {
      add('clipped', el, text, { ...sizes, by: path(clipBy), byBox: brnd(clipBy.getBoundingClientRect()) });
      continue;
    }
    // de pagina scrolt op en neer: alleen tekst die opzij uit het venster loopt telt
    if (tr.l < -TOL || tr.r > vw + TOL) {
      add('offscreen', el, text, { ...sizes, window: [vw, vh] });
      continue;
    }
    if (boxBy && !inside(tr, boxBy.getBoundingClientRect())) add('outside', el, text, { ...sizes, by: path(boxBy), byBox: brnd(boxBy.getBoundingClientRect()) });
  }

  // sideways scroll bars in panels that scroll up and down (a strip that scrolls sideways only, such as the filmstrip
  // or a timeline, sets overflow-y hidden or carries data-scrolls-sideways)
  for (const el of alle(document.body)) {
    const c = css(el);
    if (!/auto|scroll/.test(c.overflowX) || !/auto|scroll/.test(c.overflowY) || el.scrollWidth <= el.clientWidth + TOL) continue;
    if (dichtst(el, '[data-scrolls-sideways], [data-overflow-ok]') || !el.checkVisibility({ checkVisibilityCSS: true })) continue;
    const edge = el.getBoundingClientRect().left + el.clientLeft + el.clientWidth;
    const wide = [...el.querySelectorAll('*')].filter((k) => k.getBoundingClientRect().right > edge + TOL && k.checkVisibility()).pop();
    findings.push({ kind: 'scroll-x', path: path(el), text: wide ? `${desc(wide)} "${norm(wide.textContent).slice(0, 40)}"` : '', client: [el.clientWidth], scroll: [el.scrollWidth] });
  }
  // menus, flyouts and dialogs that leave the window
  for (const m of [...alle(document)].filter((x) => x.matches('dialog[open], [role="dialog"]'))) {
    if (!m.checkVisibility({ checkVisibilityCSS: true })) continue;
    const r = m.getBoundingClientRect();
    if (r.width && (r.right > vw + TOL || r.bottom > vh + TOL || r.left < -TOL || r.top < -TOL))
      findings.push({ kind: 'off-window', path: path(m), text: norm(m.textContent).slice(0, 60), box: brnd(r), window: [vw, vh] });
  }

  // overlapping text boxes (buckets of 64 px so the pairs stay few)
  const B = 64;
  const grid = new Map();
  texts.forEach((t, i) => {
    for (let gx = Math.floor(t.r.l / B); gx <= Math.floor(t.r.r / B); gx++)
      for (let gy = Math.floor(t.r.t / B); gy <= Math.floor(t.r.b / B); gy++) {
        const k = `${gx},${gy}`;
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(i);
      }
  });
  const seen = new Set();
  for (const list of grid.values())
    for (let x = 0; x < list.length; x++)
      for (let y = x + 1; y < list.length; y++) {
        const a = texts[list[x]];
        const b = texts[list[y]];
        const key = `${list[x]},${list[y]}`;
        if (seen.has(key)) continue;
        seen.add(key);
        if (bevat(a.el, b.el) || bevat(b.el, a.el)) continue;
        const w = Math.min(a.r.r, b.r.r) - Math.max(a.r.l, b.r.l);
        const h = Math.min(a.r.b, b.r.b) - Math.max(a.r.t, b.r.t);
        // both must show where they meet (a popover over the page hides the text under it)
        const mx = (Math.max(a.r.l, b.r.l) + Math.min(a.r.r, b.r.r)) / 2;
        const my = (Math.max(a.r.t, b.r.t) + Math.min(a.r.b, b.r.b)) / 2;
        if (w > 2 && h > 2 && visibleAt(a.el, mx, my) && visibleAt(b.el, mx, my)) add('overlap', a.el, `${a.text} ⟷ ${b.text}`, { other: path(b.el), a: rnd(a.r), b: rnd(b.r) });
      }
  return { findings, ellipsis, texts: texts.length };
}

