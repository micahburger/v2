/* ============================================================================
   APPLICANTS — page shell. Section tracking, pill nav + jump list, keyboard
   nav, scroll-triggered reveal. Vanilla JS. (The sticky hairline bar this
   used to show and hide was replaced by the locked Back to home pill, which
   is pure CSS: .cs-bar in css/styles.css.)
   ============================================================================ */

const SECTIONS = [
  { id: 'hero',              name: 'Overview' },
  { id: 'thesis',            name: 'Context' },
  { id: 'diagnosis',         name: 'Problems' },
  { id: 'arc-1',             name: 'Progress' },
  { id: 'arc-2',             name: 'Review' },
  { id: 'arc-3',             name: 'Payment' },
  { id: 'close',             name: 'Evaluation' },
];

const shellReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let currentIndex = 0;

function sectionEl(id) { return document.getElementById(id); }

function jumpTo(index) {
  index = Math.max(0, Math.min(SECTIONS.length - 1, index));
  const el = sectionEl(SECTIONS[index].id);
  if (el) el.scrollIntoView({ behavior: shellReducedMotion ? 'auto' : 'smooth', block: 'start' });
}

/* ── Active-section tracking — drives the pill label ───────────────────── */
function wireSectionTracking() {
  const pillCount = document.querySelector('.section-pill .pill-count');
  const pillName = document.querySelector('.section-pill .pill-name');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const idx = SECTIONS.findIndex(s => s.id === entry.target.id);
      if (idx === -1) return;
      currentIndex = idx;
      if (pillCount) pillCount.textContent = `${idx + 1} / ${SECTIONS.length}`;
      if (pillName) pillName.textContent = SECTIONS[idx].name;
      updateActiveJumpButton();
    });
  // Whichever section crosses the middle of the window. It was half of the section
  // in view, which a section taller than two windows can never reach, so the pill
  // stayed on the last short one.
  }, { rootMargin: '-50% 0px -50% 0px' });

  SECTIONS.forEach(s => { const el = sectionEl(s.id); if (el) observer.observe(el); });
}

function updateActiveJumpButton() {
  document.querySelectorAll('.section-jumplist button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.index === String(currentIndex));
  });
}

/* ── Reveal-on-scroll — one fade+rise per section, fires once ────────────── */
function wireReveal() {
  if (shellReducedMotion) return;
  const targets = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.classList.add('is-visible');
        // The reveal's own transform (translateY(24px) -> 0) settles at
        // an identity value, but a lingering non-"none" transform still
        // makes this element a new containing block for any
        // position:sticky descendant — the payment/review/etc. notes
        // lists inside these sections would stick to this wrapper
        // instead of the viewport. Clearing it once the transition
        // actually finishes removes that side effect without touching
        // the (already-settled) visual position.
        el.addEventListener('transitionend', () => { el.style.transform = 'none'; }, { once: true });
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.2 });
  targets.forEach(t => observer.observe(t));
}

/* ── V1 sheet — full-screen takeover of the original RentSpree screens,
   reached from the last item in the pill's expanded jump list. ─────────── */
function openV1Sheet() {
  const sheet = document.getElementById('v1-sheet');
  if (!sheet) return;
  // Fetched on the first opening: 400 KB that most visits never look at.
  const image = sheet.querySelector('img[data-src]');
  if (image) { image.src = image.dataset.src; image.removeAttribute('data-src'); }
  sheet.removeAttribute('inert');
  sheet.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  const closeBtn = document.getElementById('v1-sheet-close');
  if (closeBtn) closeBtn.focus();
}
function closeV1Sheet() {
  const sheet = document.getElementById('v1-sheet');
  if (!sheet || !sheet.classList.contains('is-open')) return;
  sheet.classList.remove('is-open');
  sheet.setAttribute('inert', '');
  document.body.style.overflow = '';
}
function wireV1Sheet() {
  const closeBtn = document.getElementById('v1-sheet-close');
  if (closeBtn) closeBtn.addEventListener('click', closeV1Sheet);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeV1Sheet();
  });
}

/* ── Pill nav — collapsed pill / plain jump list ─────────────────────────── */
function wirePillNav() {
  const pill = document.querySelector('.section-pill');
  const root = document.querySelector('.section-nav');
  if (!pill || !root) return;

  let open = false;
  let listEl = null;

  function closeList() {
    if (!listEl) return;
    const el = listEl;
    listEl = null;
    open = false;
    el.classList.add('is-closing');
    setTimeout(() => el.remove(), 150);
  }

  function openList() {
    open = true;
    listEl = document.createElement('div');
    listEl.className = 'section-jumplist';
    listEl.setAttribute('role', 'menu');
    SECTIONS.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.index = String(i);
      if (i === currentIndex) btn.classList.add('active');
      btn.innerHTML = `<span class="jump-n">0${i + 1}</span><span>${s.name}</span>`;
      btn.addEventListener('click', () => { jumpTo(i); closeList(); });
      listEl.appendChild(btn);
    });
    const v1Btn = document.createElement('button');
    v1Btn.type = 'button';
    v1Btn.className = 'v1-trigger';
    v1Btn.textContent = 'Applicant experience V1';
    v1Btn.addEventListener('click', () => { closeList(); openV1Sheet(); });
    listEl.appendChild(v1Btn);
    root.appendChild(listEl);
  }

  pill.addEventListener('click', () => { open ? closeList() : openList(); });

  document.addEventListener('click', e => {
    if (!open) return;
    if (root.contains(e.target)) return;
    closeList();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) closeList();
  });
}

/* ── Keyboard nav — drives the whole page while screen-sharing ───────────── */
function wireKeyboardNav() {
  document.addEventListener('keydown', e => {
    // Don't hijack typing in a form field or a modifier-held shortcut.
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // Space presses a focused button (Reset, the pill). Without this
    // it jumped a section instead and the button did nothing.
    if (e.key === ' ' && e.target.closest('button')) return;
    // A live phone owns the keyboard — arrow keys/spacebar scroll its own
    // screen and number keys are just card content, not section jumps.
    if (document.querySelector('.phone-frame.is-live')) return;
    // Same story for the V1 sheet — it scrolls its own content over the
    // page, section jumps underneath it would be invisible and confusing.
    const v1Sheet = document.getElementById('v1-sheet');
    if (v1Sheet && v1Sheet.classList.contains('is-open')) return;

    if (e.key >= '1' && Number(e.key) <= SECTIONS.length) { jumpTo(Number(e.key) - 1); return; }

    switch (e.key) {
      case 'ArrowDown': case 'ArrowRight': case ' ':
        e.preventDefault(); jumpTo(currentIndex + 1); break;
      case 'ArrowUp': case 'ArrowLeft':
        e.preventDefault(); jumpTo(currentIndex - 1); break;
      case 'Home':
        e.preventDefault(); jumpTo(0); break;
      case 'End':
        e.preventDefault(); jumpTo(SECTIONS.length - 1); break;
    }
  });
}

/* The Design system link leaves on the way down, so only Back floats over the work,
   and returns on the way up. A few pixels either way don't count, so it never
   flickers. Copied from the Screening case study's SiteBar.tsx. */
function wirePagesPill() {
  const pill = document.querySelector('.cs-pages');
  let last = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 80 && Math.abs(y - last) < 8) return;
    pill.toggleAttribute('data-away', y > 80 && y > last);
    last = y;
  }, { passive: true });
}

function initShell() {
  wirePagesPill();
  wireSectionTracking();
  wireReveal();
  wirePillNav();
  wireKeyboardNav();
  wireV1Sheet();
}

document.addEventListener('DOMContentLoaded', initShell);
