/* ============================================================================
   APPLICANTS — h() and svg(), the two helpers the screens are drawn with.
   Plain globals, not ES modules, to match the rest of the page's scripts.
   ============================================================================ */

/* ── DOM helper ────────────────────────────────────────────────────────── */
function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    Object.entries(props).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
  }
  children.flat().forEach(c => {
    if (c === null || c === undefined) return;
    el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  });
  return el;
}

function svg(inner, viewBox) {
  const vb = viewBox || '0 0 24 24';
  // Explicit width/height (taken straight from the viewBox) rather than
  // leaving the SVG to size itself: found the hard way that a bare <svg>
  // only rendered at a sane size because every icon so far happened to sit
  // in a fixed-height flex container (icon buttons, the status bar). Drop
  // one into a container with auto height and with no
  // definite cross-size to shrink against, the browser falls back to its
  // ~300x150 replaced-element default, scaled to a huge square by the
  // viewBox's 1:1 aspect ratio. Explicit dimensions make every icon
  // deterministic regardless of what it's sitting inside.
  const [, , w, hgt] = vb.split(' ').map(Number);
  const wrap = document.createElement('div');
  wrap.innerHTML = `<svg viewBox="${vb}" width="${w}" height="${hgt}" fill="none" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  return wrap.firstElementChild;
}
