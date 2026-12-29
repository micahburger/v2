/* ============================================================================
   APPLICANTS — Phone / Still device components. Vanilla JS, no framework.
   Scans the DOM for declarative mount points and hydrates them:

     <div class="phone-mount" data-screen="overview"
          data-caption="Click in — then switch between..."
          data-states='["Not started","Resumed"]'></div>

     <div class="still-mount" data-screen="applications-list"
          data-caption="Three properties. Three states. Three transactions."></div>

   `data-screen` names a function on window.MineralScreens
   (js/screens-mineral.js). Screens mount on page load — it's local DOM, so there's no loading state to build.
   ============================================================================ */

/* Maps a screen name + human state label to the argument the screen
   expects. Only overview takes a state argument today. */
const PHONE_STATE_VALUES = {
  overview: { 'Not started': 'fresh', 'Resumed': 'resumed' },
};

function phoneScreenFn(name) {
  const key = name.replace(/-([a-z])/g, (_, c) => c.toUpperCase()); // "applications-list" -> "applicationsList"
  const fn = window.MineralScreens[key];
  if (!fn) throw new Error(`No screen "${key}" for data-screen="${name}"`);
  return fn;
}

function buildPhone(mountEl) {
  const screenName = mountEl.getAttribute('data-screen');
  const caption = mountEl.getAttribute('data-caption') || '';
  const size = mountEl.getAttribute('data-size'); // 'sm' -> ~300px frame
  const statesAttr = mountEl.getAttribute('data-states');
  const stateLabels = statesAttr ? JSON.parse(statesAttr) : null;
  const stateMap = PHONE_STATE_VALUES[screenName.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] || null;

  let currentValue = stateLabels && stateMap ? stateMap[stateLabels[0]] : undefined;

  const figure = document.createElement('div');
  figure.className = 'phone-figure';

  const frame = document.createElement('div');
  frame.className = 'phone-frame' + (size === 'sm' ? ' frame--sm' : '');

  const screenWrap = document.createElement('div');
  screenWrap.className = 'phone-screen-wrap';

  // Dedicated slot for whichever screen node is currently mounted, kept
  // separate from screenWrap itself — screenWrap also holds the activation
  // overlay, which needs to survive a screen swap (in-phone navigation via
  // rs-navigate, or the state segmented control) rather than getting wiped
  // along with the old screen node.
  const screenSlot = document.createElement('div');

  // name/value of whatever's currently mounted, so in-phone navigation
  // (rs-navigate) can push/pop it as a stack independent of the state
  // segmented control's own value.
  let currentScreenName = screenName;
  const navStack = [];

  function mountScreen(value, nameOverride) {
    const fn = phoneScreenFn(nameOverride || screenName);
    const node = value !== undefined ? fn(value) : fn();
    const live = frame.classList.contains('is-live');
    node.style.pointerEvents = live ? 'auto' : 'none';
    // pointer-events:none alone still leaves every field/button inside
    // reachable by Tab — inert pulls the whole inactive screen out of
    // keyboard focus order too, matching what a sighted user sees.
    node.toggleAttribute('inert', !live);
    screenSlot.innerHTML = '';
    screenSlot.appendChild(node);
    return node;
  }

  /* Puts the keyboard inside the screen: Tab goes to its first control, and the
     arrows and Space scroll it. No ring, the frame's own outline shows it's live. */
  function focusScreen() {
    const node = screenSlot.querySelector('.mn-scroll') || screenSlot.firstElementChild;
    node.tabIndex = -1;
    node.style.outline = 'none';
    node.focus({ preventScroll: true });
  }

  function fadeIn(node) {
    node.style.opacity = '0';
    requestAnimationFrame(() => { node.style.opacity = '1'; });
  }

  mountScreen(currentValue);
  screenWrap.appendChild(screenSlot);

  // Screens dispatch `rs-navigate` (bubbling) with `{ to: 'yourDetails' }` to
  // push a new screen, or `{ to: 'back' }` to pop — see overview()'s primary
  // button and stepHeader()'s back button in screens-mineral.js. Scoped to this
  // mount's own stack, so it's a no-op for any phone that never navigates.
  screenWrap.addEventListener('rs-navigate', e => {
    const to = e.detail && e.detail.to;
    if (!to) return;
    const value = e.detail.value;
    if (to === 'back') {
      if (!navStack.length) return;
      currentScreenName = navStack.pop();
    } else {
      navStack.push(currentScreenName);
      currentScreenName = to;
    }
    // The control that was pressed goes with its screen, which would drop a
    // keyboard back at the top of the page.
    const hadFocus = screenSlot.contains(document.activeElement);
    fadeIn(mountScreen(value, currentScreenName));
    if (hadFocus) focusScreen();
  });

  const overlay = document.createElement('button');
  overlay.type = 'button';
  overlay.className = 'phone-activate-overlay';
  overlay.setAttribute('aria-label', 'Activate this screen');

  function setLive(live) {
    frame.classList.toggle('is-live', live);
    const productEl = screenSlot.firstElementChild;
    if (productEl) {
      productEl.style.pointerEvents = live ? 'auto' : 'none';
      productEl.toggleAttribute('inert', !live);
    }
  }

  function activate() { setLive(true); focusScreen(); }
  function deactivate() { setLive(false); }

  overlay.addEventListener('click', activate);

  document.addEventListener('click', e => {
    if (!frame.classList.contains('is-live')) return;
    // figure, not frame — Reset and the state segmented control sit in
    // .phone-controls, outside the device bezel. Scoping this to frame
    // meant clicking either one bubbled to this same-phone "click outside"
    // check and deactivated the phone it had just acted on.
    if (figure.contains(e.target)) return;
    deactivate();
  }, true); // capture — any in-phone rs-navigate (Continue, back, Pay, Submit…)
  // swaps the screen via screenSlot.innerHTML on the way up through this
  // same click, which detaches the clicked button before the bubble phase
  // reaches here; a detached node always fails frame.contains(), so this
  // has to read e.target before that mutation happens, not after.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && frame.classList.contains('is-live')) {
      deactivate();
      overlay.focus();
    }
  });

  screenWrap.appendChild(overlay);
  frame.appendChild(screenWrap);
  figure.appendChild(frame);

  if (caption) {
    const cap = document.createElement('p');
    cap.className = 'phone-caption';
    cap.textContent = caption;
    figure.appendChild(cap);
  }

  const controls = document.createElement('div');
  controls.className = 'phone-controls';

  if (stateLabels && stateMap) {
    const seg = document.createElement('div');
    seg.className = 'phone-states';
    stateLabels.forEach((label, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      if (i === 0) btn.classList.add('active');
      btn.addEventListener('click', () => {
        if (btn.classList.contains('active')) return;
        seg.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const wasLive = frame.classList.contains('is-live');
        const productEl = screenSlot.firstElementChild;
        if (productEl) productEl.style.opacity = '0';
        setTimeout(() => {
          currentValue = stateMap[label];
          navStack.length = 0;
          currentScreenName = screenName;
          mountScreen(currentValue);
          setLive(wasLive);
          const fresh = screenSlot.firstElementChild;
          if (fresh) {
            fresh.style.opacity = '0';
            requestAnimationFrame(() => { fresh.style.opacity = '1'; });
          }
        }, 150);
      });
      seg.appendChild(btn);
    });
    controls.appendChild(seg);
  }

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'phone-reset';
  resetBtn.textContent = 'Reset';
  function reset() {
    const wasLive = frame.classList.contains('is-live');
    navStack.length = 0;
    currentScreenName = screenName;
    mountScreen(currentValue);
    setLive(wasLive);
  }
  resetBtn.addEventListener('click', reset);
  controls.appendChild(resetBtn);

  figure.appendChild(controls);

  mountEl.replaceWith(figure);
}

function buildStill(mountEl) {
  const screenName = mountEl.getAttribute('data-screen');
  const caption = mountEl.getAttribute('data-caption') || '';
  const size = mountEl.getAttribute('data-size'); // 'sm' -> ~300px frame, e.g. thesis's visual
  const screenFn = phoneScreenFn(screenName);

  const figure = document.createElement('div');
  figure.className = 'still-figure';

  const frame = document.createElement('div');
  frame.className = 'still-frame' + (size === 'sm' ? ' frame--sm' : '');

  const screenWrap = document.createElement('div');
  screenWrap.className = 'still-screen-wrap';
  screenWrap.appendChild(screenFn());

  frame.appendChild(screenWrap);
  figure.appendChild(frame);

  if (caption) {
    const cap = document.createElement('p');
    cap.className = 'still-caption';
    cap.textContent = caption;
    figure.appendChild(cap);
  }

  mountEl.replaceWith(figure);
}

function initPhones() {
  document.querySelectorAll('.phone-mount').forEach(buildPhone);
  document.querySelectorAll('.still-mount').forEach(buildStill);
}

document.addEventListener('DOMContentLoaded', initPhones);
