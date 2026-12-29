/* ============================================================================
   APPLICANTS — the RentSpree screens in Mineral (css/mineral.css). Each function
   returns a 390 x 844 screen as live HTML, built with h() and svg() from js/dom.js;
   js/phone.js mounts them by name. Icons, status marks and layouts are copied from
   the Screening prototype; the people and addresses are this page's own.
   ============================================================================ */

(function () {
  /* Path data from the prototype's design/Icon.tsx, on a 20px grid. In a filled
     icon the first path is solid and the rest is cut out of it in white. */
  const PATHS = {
    plus: ['M10 4V16M4 10H16'],
    'chevron-right': ['M8 5L13 10L8 15'],
    back: ['M16 10H4M9 5L4 10L9 15'],
    more: ['M4.5 10H4.51M10 10H10.01M15.5 10H15.51'],
    'chevron-down': ['M5 8L10 13L15 8'],
    minus: ['M4 10H16'],
    close: ['M5 5L15 15M15 5L5 15'],
    calendar: ['M3.5 5.5H16.5V16.5H3.5V5.5Z', 'M3.5 9H16.5M7 3.5V7M13 3.5V7'],
    lock: ['M5.5 9H14.5C15.0523 9 15.5 9.44772 15.5 10V15.5C15.5 16.0523 15.0523 16.5 14.5 16.5H5.5C4.94772 16.5 4.5 16.0523 4.5 15.5V10C4.5 9.44772 4.94772 9 5.5 9Z', 'M7 9V6.5C7 4.84315 8.34315 3.5 10 3.5C11.6569 3.5 13 4.84315 13 6.5V9'],
    check: ['M4.5 10.5L8 14L15.5 6'],
    bell: ['M4 14H16M8.5 16.5H11.5M5.5 14V9C5.5 7.80653 5.97411 6.66193 6.81802 5.81802C7.66193 4.97411 8.80653 4.5 10 4.5C11.1935 4.5 12.3381 4.97411 13.182 5.81802C14.0259 6.66193 14.5 7.80653 14.5 9V14H5.5Z'],
    assistant: ['M10 3L11.8 8.2L17 10L11.8 11.8L10 17L8.2 11.8L3 10L8.2 8.2L10 3Z'],
    home: ['M3.5 9L10 3.5L16.5 9V16.5H12V12H8V16.5H3.5V9Z'],
    screening: ['M5 3.5H12L15 6.5V16.5H5V3.5Z', 'M7.5 10.5L9.5 12.5L13 8.5'],
    money: ['M4 5H16C16.5523 5 17 5.44772 17 6V14C17 14.5523 16.5523 15 16 15H4C3.44772 15 3 14.5523 3 14V6C3 5.44772 3.44772 5 4 5Z', 'M12.25 10C12.25 11.2426 11.2426 12.25 10 12.25C8.75736 12.25 7.75 11.2426 7.75 10C7.75 8.75736 8.75736 7.75 10 7.75C11.2426 7.75 12.25 8.75736 12.25 10Z'],
    message: ['M3.5 4.5H16.5V14H9L5.5 17V14H3.5V4.5Z'],
  };
  function icon(name, filled) {
    const paths = PATHS[name].map((d, i) =>
      `<path d="${d}" stroke="${filled && i ? '#fff' : 'currentColor'}"${filled && !i ? ' fill="currentColor"' : ''}/>`).join('');
    return svg(`<g stroke-width="${name === 'more' ? 2.8 : 1.5}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`, '0 0 20 20');
  }

  /* An empty circle is not started, a ring filling up is in progress, a circle
     with a centre is sent, a diamond needs a decision. */
  const RING = 2 * Math.PI * 6.25;
  function statusMark(stage, progress) {
    let inner = `<circle class="${stage === 'in-progress' ? 'is-track' : ''}" cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5"/>`;
    if (stage === 'needs-decision') inner = '<rect class="is-attention" x="3" y="3" width="10" height="10" rx="1.5" transform="rotate(45 8 8)"/>';
    if (stage === 'submitted') inner += '<circle cx="8" cy="8" r="2.75" fill="currentColor"/>';
    // Rounded ends add 0.75 at each side, so the dash is drawn that much short.
    if (stage === 'in-progress') inner += `<circle class="is-progress" cx="8" cy="8" r="6.25" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="${progress * RING - 1.5} ${RING}" transform="rotate(${-90 + (0.75 / RING) * 360} 8 8)"/>`;
    const mark = svg(inner, '0 0 16 16');
    mark.setAttribute('class', 'mn-mark');
    return mark;
  }

  const HOME = { address: '789 Birch Blvd, Unit 8', city: 'Austin, TX 73301', photo: 'img/property/property-hero.webp' };
  const PARTS = ['Rental details', 'About you', 'Review and pay', 'Reports and submit'];

  /* No <section> in here: the case study gives every one its own tall padding. */

  /* ── Shared pieces ─────────────────────────────────────────────────────── */

  /* js/phone.js listens for this and swaps the screen, keeping its own history
     for 'back'. A phone with nothing to go back to ignores it. */
  function go(from, to, value) {
    from.dispatchEvent(new CustomEvent('rs-navigate', { bubbles: true, detail: { to, value } }));
  }
  function button(look, label, onClick, attrs) {
    const el = h('button', { type: 'button', class: look === 'text' ? 'mn-text-button' : `mn-button ${look}`, ...attrs }, label);
    if (onClick) el.addEventListener('click', () => onClick(el));
    return el;
  }
  const primary = (label, to, value) => h('div', { class: 'mn-actions' },
    button('is-primary', label, to && (el => go(el, to, value))));

  function topBar(title, extra) {
    const back = h('button', { type: 'button', class: 'mn-back mn-17', 'aria-label': `Back, ${title}` }, icon('back'), title);
    back.addEventListener('click', () => go(back, 'back'));
    return h('div', { class: 'mn-top-bar is-titled' }, back, extra);
  }

  /* The four parts from the overview, so every screen says which one it's in.
     `filled` is how much of the current part is behind you. */
  function progress(part, filled) {
    return h('div', { class: 'mn-progress', role: 'group', 'aria-label': `Part ${part + 1} of 4, ${PARTS[part]}` },
      h('div', { class: 'mn-progress-bars' }, PARTS.map((_, i) =>
        h('span', { style: `--filled:${i < part ? 1 : i > part ? 0 : filled}` }))),
      h('p', { 'aria-hidden': 'true' }, h('span', { text: PARTS[part] }), h('span', { class: 'mn-soft', text: `${part + 1} of 4` })));
  }

  const title = (text, note) => h('div', { class: 'mn-title' },
    h('p', { class: 'mn-32', text }), note ? h('p', { class: 'mn-17 mn-soft', text: note }) : null);

  /* A step: bar and progress that stay put, a page that scrolls, one action. */
  function step({ part, filled, page, action, over }) {
    return h('div', { class: 'mn' }, topBar(HOME.address), progress(part, filled),
      h('div', { class: 'mn-scroll' }, h('div', { class: 'mn-page' }, page)), action, over);
  }

  let ids = 0;
  function field(label, { value = '', placeholder, type = 'text', iconName, helper } = {}) {
    const id = `mn-field-${++ids}`;
    const input = h('input', { id, class: 'mn-input', type, placeholder, autocomplete: 'off' });
    input.value = value;
    const el = h('div', { class: 'mn-field' },
      h('label', { for: id, text: label }),
      h('div', { class: 'mn-input-wrap' }, input, iconName ? icon(iconName) : null),
      helper ? h('p', { class: 'mn-soft', text: helper }) : null);
    el.input = input;
    return el;
  }

  /* The first field you enter fills the rest, one after another: a quick way to
     see a form go from empty to done. */
  function fillOnFocus(pairs) {
    let filled = false;
    pairs.forEach(([first]) => first.input.addEventListener('focus', () => {
      if (filled) return;
      filled = true;
      const order = [first, ...pairs.map(p => p[0]).filter(f => f !== first)];
      pairs.forEach(([f, value]) => {
        if (f.input.disabled || f.input.value) return;
        f.input.value = value;
        f.input.style.setProperty('--i', order.indexOf(f));
        f.input.classList.add('is-filled');
      });
    }));
  }

  function checkbox(label, { checked, note, onChange } = {}) {
    const input = h('input', { type: 'checkbox', checked });
    if (onChange) input.addEventListener('change', () => onChange(input.checked));
    return h('label', { class: 'mn-check' }, input,
      h('span', { class: 'mn-check-box', 'aria-hidden': 'true' }, icon('check')),
      h('span', { class: 'mn-check-text' }, h('span', { class: note ? 'mn-section' : '', text: label }),
        note ? h('span', { class: 'mn-soft', text: note }) : null));
  }

  function yesNo(question, onChange) {
    const name = `mn-choice-${++ids}`;
    return h('fieldset', { class: 'mn-choice' }, h('legend', { text: question }),
      h('div', {}, ['Yes', 'No'].map(answer => {
        const input = h('input', { type: 'radio', name });
        input.addEventListener('change', () => onChange(answer === 'Yes'));
        return h('label', {}, input, h('span', { class: 'mn-radio', 'aria-hidden': 'true' }), answer);
      })));
  }

  /* Opens in place. Closed, its fields are out of the Tab order. */
  function reveal(...content) {
    const el = h('div', { class: 'mn-reveal', inert: true }, h('div', {}, h('div', {}, content.flat())));
    el.setOpen = open => { el.classList.toggle('is-open', open); el.toggleAttribute('inert', !open); };
    return el;
  }

  function toast(root, text, { closes, after = 0, stays }) {
    const el = h('div', { class: 'mn-toast', role: 'status' }, icon('check'), h('span', { text }));
    let gone = false;
    function dismiss() {
      if (gone) return;
      gone = true;
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 300);
    }
    if (closes) {
      const close = h('button', { type: 'button', 'aria-label': 'Dismiss' }, icon('close'));
      close.addEventListener('click', dismiss);
      el.append(close);
    }
    root.append(el);
    setTimeout(() => el.classList.add('is-visible'), after || 30);
    setTimeout(dismiss, after + stays);
  }

  /* ── Overview ──────────────────────────────────────────────────────────────
     Laid out like the agent's property page in Micah's reference (2026-12-28):
     back and a title, the photo set in from the edges, the address under it.
     The agent's own controls (tabs, Accepting applications) aren't here.
     States: 'fresh', 'resumed' and 'resumed-about-you-done', which only the
     About you form leads to. The button always opens the part marked as next. */
  function overview(state, still) {
    const done = { fresh: 0, resumed: 1, 'resumed-about-you-done': 2 }[state] || 0;
    const root = h('div', { class: 'mn' },
      topBar('Applications', h('div', { class: 'mn-top-icons' }, icon('bell'), icon('more'))),
      h('div', { class: 'mn-scroll' }, h('div', { class: 'mn-home' },
        h('img', { class: 'mn-photo', src: HOME.photo, alt: '' }),
        h('div', { class: 'mn-home-name' },
          h('p', { class: 'mn-32', text: HOME.address }),
          h('p', { class: 'mn-17 mn-soft', text: HOME.city })
        ),
        h('div', { class: 'mn-agent' },
          h('img', { src: 'img/agent/sarah-black-v2.png', alt: '' }),
          h('div', {},
            h('p', { class: 'mn-soft', text: 'Application goes to' }),
            h('p', { class: 'mn-section', text: 'Sarah Black' })
          )
        ),
        h('ol', { class: 'mn-card mn-parts' }, PARTS.map((part, i) =>
          h('li', { class: i < done ? 'is-done' : i === done ? 'is-now' : '' },
            h('span', { class: 'mn-part-mark' }, i < done ? icon('check') : String(i + 1)),
            h('span', { class: i <= done ? 'mn-section' : 'mn-17', text: part }),
            i < done ? button('text', 'Edit', null, { 'aria-label': `Edit ${part.toLowerCase()}` }) : null
          ))),
        still ? null : h('p', { class: 'mn-soft', text: 'About 10 minutes. Your progress saves as you go.' })
      )),
      primary(done ? 'Continue' : 'Start application', ['household', 'yourDetails', 'review'][done])
    );
    if (done === 2) toast(root, 'About you complete', { stays: 2600 });
    return root;
  }

  /* ── Rental details: the questions that open in place ──────────────────── */
  function household() {
    /* `samples` is what each entry fills itself with, in order, when you enter one
       of its fields. Past the last one it starts again. */
    function entries(name, addLabel, fields, samples, removable) {
      const list = h('div', { class: 'mn-entries' });
      let count = 0;
      function add(focus) {
        count += 1;
        const label = name(count);
        const entry = h('div', { class: 'mn-entry', role: 'group', 'aria-label': label });
        const head = h('div', { class: 'mn-entry-head' }, h('p', { class: 'mn-section', text: label }),
          removable(count) ? button('text', 'Remove', () => { entry.remove(); addButton.focus(); }, { 'aria-label': `Remove ${label}` }) : null);
        const made = fields();
        fillOnFocus(made.map((f, i) => [f, samples[(count - 1) % samples.length][i]]));
        entry.append(head, ...made);
        list.append(entry);
        if (focus) entry.querySelector('input').focus();
      }
      const addButton = button('is-small', addLabel, () => add(true));
      addButton.prepend(icon('plus'));
      add();
      return [list, addButton];
    }
    const pets = reveal(entries(n => `Pet ${n}`, 'Add additional pet', () => [
      field('Type / breed', { placeholder: 'e.g. Labrador retriever' }), field('Weight (lbs)', { placeholder: 'Optional' }),
    ], [['Labrador retriever', '65'], ['Domestic shorthair cat', '10']], () => true));
    const tenants = reveal(entries(n => (n === 1 ? 'First additional tenant' : `Additional tenant ${n}`), 'Add additional tenant', () => [
      field('First name'), field('Last name'),
      field('Email or phone', { helper: 'We’ll send them their own application link on submit.' }),
    ], [['Sam', 'Reyes', 'sam.reyes@example.com'], ['Jordan', 'Ellis', 'jordan.ellis@example.com']], n => n > 1));

    /* Kept a quiet, optional count inside the household question, so it can't
       read as a filter on families. */
    let children = 0;
    const count = h('span', { class: 'mn-section', role: 'status', text: '0' });
    const less = button('is-icon', icon('minus'), () => set(children - 1), { 'aria-label': 'Fewer children under 18' });
    const more = button('is-icon', icon('plus'), () => set(children + 1), { 'aria-label': 'More children under 18' });
    function set(n) {
      children = n;
      count.textContent = String(n);
      if (!n && document.activeElement === less) more.focus(); // a disabled button drops the keyboard's place
      less.disabled = !n;
    }
    set(0);

    return step({ part: 0, filled: 0.5, action: primary('Continue', 'back', 'resumed'), page: [
      title('Who will live here'),
      h('div', { class: 'mn-question' },
        h('p', { class: 'mn-section', text: 'Pets' }), yesNo('Do you have pets?', pets.setOpen), pets),
      h('div', { class: 'mn-question' },
        h('div', {}, h('p', { class: 'mn-section', text: 'Additional tenants' }),
          h('p', { class: 'mn-soft', text: 'List anyone 18 or over who will live here.' })),
        yesNo('Will anyone else live here with you?', tenants.setOpen), tenants,
        h('div', { class: 'mn-count' },
          h('div', {}, h('p', { class: 'mn-label', text: 'Children under 18' }), h('p', { class: 'mn-soft', text: 'Optional. Helps us plan for household size.' })),
          h('div', { class: 'mn-count-buttons' }, less, count, more))),
    ] });
  }

  /* ── About you. Empty from the overview, filled in from the review. ────── */
  function yourDetails(mode) {
    const first = field('First name');
    const middle = field('Middle name');
    const last = field('Last name');
    const born = field('Date of birth', { iconName: 'calendar' });
    const phone = field('Phone number', { type: 'tel' });
    const email = field('Email', { type: 'email' });
    const answers = [[first, 'Taylor'], [middle, 'Reese'], [last, 'Morgan'], [born, 'Apr 18, 1992'],
      [phone, '(512) 555-0134'], [email, 'taylor.morgan@example.com']];
    if (mode === 'fromReview') answers.forEach(([f, value]) => { f.input.value = value; });
    else fillOnFocus(answers);
    const none = checkbox('I have no middle name', { onChange: on => {
      middle.input.disabled = on;
      if (on) middle.input.value = '';
      middle.input.placeholder = on ? 'You’ve said you have no middle name' : '';
    } });
    return step({ part: 1, filled: 0.5, action: primary('Continue', 'back', 'resumed-about-you-done'), page: [
      title('Your details', 'Use your legal name so we can match it to your ID.'),
      h('div', { class: 'mn-fields' }, first, h('div', {}, middle, none), last, born, phone, email),
    ] });
  }

  /* ── Review your application ───────────────────────────────────────────── */

  /* A row is a label and an answer (an array is one line each). A lone string
     is a smaller heading, and { edit } is a heading with its own Edit. */
  function rows(list) {
    return h('div', { class: 'mn-rows' }, list.map(row => {
      if (typeof row === 'string') return h('p', { class: 'mn-label', text: row });
      if (row.edit) return h('div', { class: 'mn-row-edit' }, h('p', { class: 'mn-label', text: row.edit }), button('text', 'Edit', null, { 'aria-label': `Edit ${row.edit.toLowerCase()}` }));
      return h('dl', {}, h('dt', { text: row[0] }), h('dd', { class: row[2] }, [].concat(row[1]).map(line => h('span', { text: line }))));
    }));
  }
  const card = (name, aside, ...content) => h('div', { class: 'mn-card mn-check-card' },
    h('div', { class: 'mn-card-head' }, h('p', { class: 'mn-section', text: name }), aside), content);

  function review() {
    const edit = (name, onClick) => button('text', 'Edit', onClick, { 'aria-label': `Edit ${name.toLowerCase()}` });
    return step({ part: 2, filled: 0.5, action: primary('Continue', 'payment'), page: [
      title('Review your application', 'Check everything before it goes to Sarah. You can still edit.'),
      // The one section with its form built, so the one Edit that opens it.
      card('Basic info', edit('Basic info', el => go(el, 'yourDetails', 'fromReview')), rows([
        ['Full legal name', 'Taylor Reese Morgan'], ['Date of birth', 'Apr 18, 1992'],
        ['Phone', '(512) 555-0134'], ['Email', 'taylor.morgan@example.com'],
      ])),
      card('Rental details', edit('Rental details'), rows([
        ['Your role in this application', 'Tenant'], ['Desired move-in date', 'Sep 1, 2026'], ['Monthly rent', '$2,400'],
        ['Represented by a renter’s agent', 'No'], ['Applying with a guarantor or co‑signer', 'No'],
        { edit: 'Who else lives here' }, ['Pets', 'Yes'],
        'Pet 1', ['Type / breed', 'Labrador retriever'], ['Weight', '65 lbs'], ['Anyone else living here', 'Yes'],
        'First additional tenant', ['Name', 'Sam Reyes'], ['Email or phone', 'sam.reyes@example.com'],
      ])),
      card('Home history', edit('Home history'), rows([
        ['Current home', '1240 Cedar St, Austin, TX 78702'], ['Own or rent this place', 'Rent'],
        'Rental details', ['Monthly rent', '$1,500'],
        ['Landlord contact info', ['Chuck Midas', 'chuck@example.com', '(315) 560-5656']], ['Move-in date', 'Nov 2023'],
      ])),
      card('Work history', edit('Work history'), rows([
        ['Current work status', 'Employed'], 'Work details', ['Employment info', ['Northwind Design Co.', 'Floor manager']],
      ])),
    ] });
  }

  /* ── Confirm and pay. Paying starts the reports; it doesn't submit. ────── */

  /* Rises from the bottom of the phone. While it's open the screen behind it is
     inert, and Escape closes it before it reaches the phone. */
  function sheet(name, options, onSelect) {
    let opener = null;
    const cancel = button('', 'Cancel', close);
    const panel = h('div', { class: 'mn-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': name },
      h('p', { class: 'mn-section', text: name }),
      h('div', { class: 'mn-sheet-options' }, options.map(option => button('is-row', [option, icon('chevron-right')], () => { onSelect(option); close(); }))),
      cancel);
    const backdrop = h('div', { class: 'mn-sheet-backdrop' });
    const root = h('div', { class: 'mn-sheet-root', inert: true }, backdrop, panel);
    function behind(inert) { [...root.parentElement.children].forEach(el => { if (el !== root) el.toggleAttribute('inert', inert); }); }
    function close() {
      root.classList.remove('is-open');
      behind(false);
      if (opener) opener.focus({ preventScroll: true });
      root.setAttribute('inert', '');
    }
    root.open = from => {
      opener = from;
      root.classList.add('is-open');
      root.removeAttribute('inert');
      panel.querySelector('button').focus({ preventScroll: true });
      behind(true);
    };
    backdrop.addEventListener('click', close);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    return root;
  }

  function payment() {
    const FEE = 49.99, PACKAGE = 15;
    const money = n => `$${n.toFixed(2)}`;
    const total = h('span', { class: 'mn-22' });
    const packageLine = h('p', {}, h('span', { text: 'Reusable Screening Package' }), h('span', { text: money(PACKAGE) }));
    const lines = reveal(h('div', { class: 'mn-lines mn-soft' },
      h('p', {}, h('span', { text: 'Application fee' }), h('span', { text: money(FEE) })), packageLine));
    const totalRow = h('button', { type: 'button', class: 'mn-total', 'aria-expanded': 'false' },
      h('span', { class: 'mn-section', text: 'Total' }), total, icon('chevron-down'));
    totalRow.addEventListener('click', () => {
      const open = totalRow.getAttribute('aria-expanded') !== 'true';
      totalRow.setAttribute('aria-expanded', String(open));
      lines.setOpen(open);
    });
    function setPackage(on) { packageLine.hidden = !on; total.textContent = money(FEE + (on ? PACKAGE : 0)); }
    setPackage(true);

    const number = field('Card number');
    const expires = field('Expiration', { placeholder: 'MM/YY' });
    const cvc = field('CVC');
    // Clicking fills in the sample card, but nothing can be typed. Chrome offers
    // a visitor's own saved cards on anything that looks like a card form and
    // ignores autocomplete="off" there; it leaves read-only fields alone. It also
    // means a real card number has nowhere to go. The data- attributes ask
    // 1Password and LastPass to do the same.
    [number, expires, cvc].forEach(({ input }) => {
      input.readOnly = true;
      input.setAttribute('inputmode', 'none');
      input.setAttribute('data-1p-ignore', '');
      input.setAttribute('data-lpignore', 'true');
    });
    fillOnFocus([[number, '4242 4242 4242 4242'], [expires, '12/29'], [cvc, '123']]);

    const walletNote = h('span', { class: 'mn-soft', text: 'Bank account, Apple Pay, Google Pay' });
    const wallet = h('button', { type: 'button', class: 'mn-wallet', 'aria-haspopup': 'dialog' }, icon('money'),
      h('span', { class: 'mn-wallet-text' }, h('span', { class: 'mn-label', text: 'Add payment method' }), walletNote),
      h('span', { class: 'mn-radio', 'aria-hidden': 'true' }));
    const walletSheet = sheet('Choose a payment method', ['Apple Pay', 'Google Pay'], option => {
      wallet.classList.add('is-chosen');
      walletNote.textContent = option;
    });
    wallet.addEventListener('click', () => walletSheet.open(wallet));

    return step({ part: 2, filled: 1, action: primary('Pay', 'loader'), over: walletSheet, page: [
      title('Confirm and pay', 'Paying starts your reports. You’ll review them before sending your application to the agent.'),
      h('div', { class: 'mn-card' }, totalRow, lines),
      h('div', { class: 'mn-card' }, checkbox('Reusable Screening Package ($15)', { checked: true, onChange: setPackage,
        note: 'Apply to as many properties as you like for 30 days. Add-ons are priced separately, so adding or removing one won’t change anything else in your cart.' })),
      h('div', { class: 'mn-fields' },
        h('p', { class: 'mn-section', text: 'Payment method' }),
        number, h('div', { class: 'mn-field-pair' }, expires, cvc),
        checkbox('Save this card for future payments'),
        wallet,
        h('p', { class: 'mn-secure mn-soft' }, icon('lock'), 'Your card details are encrypted.')),
    ] });
  }

  /* ── Preparing your reports. Plays by itself, then opens the reports. It
     never says sent: nothing has gone to the agent yet. ──────────────────── */
  function loader() {
    const stages = ['Running credit report', 'Running background check', 'Checking eviction history', 'Ready for review']
      .map(label => ({ mark: h('span', { class: 'mn-stage-mark' }), words: h('span', { class: 'mn-soft' }), label }));
    const list = h('ol', { class: 'mn-card mn-stages' }, stages.map(s => {
      s.row = h('li', {}, s.mark, h('span', { text: s.label }), s.words);
      return s.row;
    }));
    const root = h('div', { class: 'mn' }, h('div', { class: 'mn-scroll' }, h('div', { class: 'mn-page is-loader' },
      title('Preparing your reports', 'Your application hasn’t been sent to the agent yet.'), list)));

    function set(s, state) {
      s.row.className = `is-${state}`;
      s.mark.replaceChildren(state === 'done' ? icon('check') : statusMark(state === 'now' ? 'in-progress' : 'invited', 0.3));
      s.words.textContent = { next: '', now: 'In progress', done: 'Done' }[state];
    }
    stages.forEach(s => set(s, 'next'));
    // Reset or another screen takes this one off the page, and the chain stops.
    const wait = (ms, then) => setTimeout(() => { if (root.isConnected) then(); }, ms);
    function advance(i) {
      if (i === stages.length) { wait(500, () => go(root, 'reviewReport')); return; }
      set(stages[i], 'now');
      wait(i === stages.length - 1 ? 900 : 750, () => { set(stages[i], 'done'); wait(260, () => advance(i + 1)); });
    }
    wait(300, () => advance(0));
    return root;
  }

  /* ── Review your reports, then submit ──────────────────────────────────── */
  function reviewReport() {
    const ready = () => h('span', { class: 'mn-status' }, h('span', { class: 'mn-done-mark' }, icon('check')), 'Ready');
    const text = t => h('p', { class: 'mn-soft', text: t });
    return step({ part: 3, filled: 0.5, action: primary('Submit application', 'applicationsList', 'submitted'), page: [
      title('Review your reports', 'Check these over, then send them to Sarah to finish.'),
      card('Credit report', ready(), rows([
        ['Credit score', '742', 'mn-32'], ['Tradelines', '5 active, 2 closed'], ['Credit inquiries', '2'],
        ['Collections', '0 open, 0 closed'], ['Public records', '0'],
      ]), text('No late payments across 7 accounts. Low utilization and a long, clean history.'), button('is-small', 'View full report')),
      card('Reference check', ready(), text('Requests sent to the 2 references you gave us.'), button('is-small', 'View references')),
      card('Background check', ready(), text('1 record found. National, county, and sex-offender registries across 50 states.'), button('is-small', 'View report', null, { 'aria-label': 'View background report' })),
      card('Eviction record', ready(), text('1 record found. Filings in the nationwide eviction database.'), button('is-small', 'View report', null, { 'aria-label': 'View eviction report' })),
      checkbox('I’ve reviewed my reports'),
    ] });
  }

  /* ── Applications ──────────────────────────────────────────────────────────
     Arriving from Submit, 789 Birch Blvd is still waiting for a beat, then
     moves to Sent with a message, so the change is something you see happen. */
  const TABS = [['Assistant', 'assistant'], ['My rental', 'home'], ['Applications', 'screening'], ['Payments', 'money'], ['Messages', 'message']];

  function applicationsList(arrival) {
    const submitted = arrival === 'submitted';
    const row = ({ address, stage, progress, label, updated }) => h('li', { class: 'mn-row' },
      h('div', {},
        h('p', { class: 'mn-section', text: address }),
        h('div', { class: 'mn-row-line' },
          h('span', { class: 'mn-status' }, statusMark(stage, progress), label),
          h('span', { class: 'mn-soft', text: updated })
        )
      ),
      icon('chevron-right'));
    const birch = row(submitted
      ? { address: HOME.address, stage: 'in-progress', progress: 0.75, label: '3 of 4 done', updated: 'Just now' }
      : { address: HOME.address, stage: 'invited', label: 'Invited', updated: '2h ago' });
    const waiting = h('ul', {}, birch, row({ address: '412 Cypress Trail', stage: 'in-progress', progress: 0.5, label: '2 of 4 done', updated: '1d ago' }));
    const sent = h('ul', {}, [
      { address: '1908 Marigold Ct, Apt 5', stage: 'submitted', label: 'Submitted', updated: 'Nov 12' },
      { address: '640 Juniper Row', stage: 'submitted', label: 'Submitted', updated: 'Nov 9' },
      { address: '117 Sage Hollow Dr', stage: 'invited', label: 'Withdrawn', updated: 'Nov 3' },
    ].map(row));
    const group = (name, list) => h('div', { class: 'mn-card' }, h('p', { class: 'mn-section mn-group-name', text: name }), list);

    const root = h('div', { class: 'mn' },
      h('div', { class: 'mn-top-bar' }, h('img', { src: 'img/rentspree-wordmark.svg', alt: 'RentSpree' }), icon('bell')),
      h('div', { class: 'mn-scroll' }, h('div', { class: 'mn-list' },
        h('div', { class: 'mn-list-head' }, h('p', { class: 'mn-40', text: 'Applications' }), button('is-small', [icon('plus'), 'New'])),
        group('Waiting on you', waiting), group('Sent', sent)
      )),
      h('ul', { class: 'mn-tabs' }, TABS.map(([label, name]) =>
        h('li', { class: name === 'screening' ? 'is-here' : '' }, icon(name, true), h('span', { text: label }))))
    );
    if (submitted) {
      setTimeout(() => {
        const moved = row({ address: HOME.address, stage: 'submitted', label: 'Submitted', updated: 'Just now' });
        moved.classList.add('is-new');
        birch.remove();
        sent.prepend(moved);
      }, 900);
      toast(root, 'Application submitted.', { closes: true, after: 900, stays: 3000 });
    }
    return root;
  }

  window.MineralScreens = {
    overview, household, yourDetails, review, payment, loader, reviewReport, applicationsList,
    // The overview with the home's photo, in the title (js/header.js).
    property: () => overview('resumed', true),
  };
})();
