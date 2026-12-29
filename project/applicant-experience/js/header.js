/* ============================================================================
   APPLICANTS — the phone in the middle of the title: a live screen from
   js/screens-mineral.js. The layout is in css/header.css.

   It's a picture of the product, not a demo (those are in the arcs), so its
   controls are inert and screen readers get one sentence instead.
   ============================================================================ */

/* At once, not on DOMContentLoaded: this script sits below the title and after the
   two it needs, and the phone has to be there when the opening brings it in. */
(() => {
  const glass = h('div', { class: 'header-device-glass', inert: true }, window.MineralScreens.property());
  document.querySelector('.hero-phone').append(h('div', {
    class: 'header-device',
    role: 'img',
    'aria-label': 'The application overview for 789 Birch Blvd, Unit 8: a photo of the home, the address, the agent Sarah Black, and four steps. Rental details is done and About you is next, with one button, Continue.',
  }, glass));
})();
