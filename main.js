// Form delivery: Web3Forms emails each submission to hello@buildersquorum.com. The access
// key is public by design (it can only send to that inbox). Leave it empty until the key
// has been emailed to that inbox: while it is empty the form sends nothing anywhere.
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const FORM_ACCESS_KEY = 'd71b280b-35eb-4fa5-8d68-7c6d44b62ac5';

// Applications to Builders’ Quorum (apply.html) go to a Google Sheet through an Apps Script
// web app. Paste its /exec address here once it is deployed (tools/waitlist-sheet.gs has the
// steps). While it is empty, applications are emailed through Web3Forms like the apply form.
const WAITLIST_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzPWk3cVELRnvJ_m6UTF7piuvnA1EcQWFgNvJsTySGT1HzWqhNLQYStj5InW41KqkNV/exec';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Links on the site leave out .html. The host also answers to the longer address, which older links
// use, so the address bar shows the short one.
if (location.host && location.pathname.endsWith('.html')) {
  history.replaceState(history.state, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);
}

const params = new URLSearchParams(location.search);

// Sections that used to be on the home page and are linked from elsewhere.
const movedTo = { '#terms': 'apply#terms', '#faq': 'apply#questions' }[location.hash];
if (movedTo && !document.querySelector(location.hash)) location.replace(movedTo);

// Visits are counted with Cloudflare Web Analytics, which sets no cookies. The token is public by
// design. While it is empty nothing loads and nothing is counted. Only the live address counts, so
// previews and tests don't. spa=false keeps the parts of the application from counting as pages.
const ANALYTICS_TOKEN = '';
if (ANALYTICS_TOKEN && /^(www\.)?buildersquorum\.com$/.test(location.hostname)) {
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = `https://static.cloudflareinsights.com/beacon.min.js?token=${ANALYTICS_TOKEN}&spa=false`;
  document.head.append(beacon);
}

// Venue filters: hide listings that don't match the area, type or size.
const filters = document.querySelector('.venue-filters');

if (filters) {
  const venues = [...document.querySelectorAll('.venue')];
  const count = filters.querySelector('.venue-count');
  const none = document.querySelector('.venue-none');

  const applyFilters = () => {
    const { area, type, seats, terms } = Object.fromEntries(new FormData(filters));
    let shown = 0;
    venues.forEach((v) => {
      const match = (!area || v.dataset.area === area)
        && (!type || v.dataset.type === type)
        && (!terms || v.dataset.terms === terms)
        && Number(v.dataset.seats) >= Number(seats);
      v.hidden = !match;
      if (match) shown++;
    });
    count.textContent = `${shown} ${shown === 1 ? 'space' : 'spaces'}`;
    none.hidden = shown > 0 || filters.hidden;
  };
  filters.addEventListener('change', applyFilters);
  filters.addEventListener('submit', (e) => e.preventDefault());
  applyFilters();
}

// Header gets a hairline once the page scrolls.
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile nav toggle.
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');

function setNav(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
  toggle.textContent = open ? 'Close' : 'Menu';
}

toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
// Escape closes the open menu and hands focus back to the button that opened it.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
  setNav(false);
  toggle.focus();
});

// Everything that follows the scroll position shares one listener and runs once per frame.
const followers = [];
let framed = false;
const follow = (fn) => {
  followers.push(fn);
  fn();
};
const onFrame = () => {
  framed = false;
  followers.forEach((fn) => fn());
};
['scroll', 'resize'].forEach((type) => window.addEventListener(type, () => {
  if (framed) return;
  framed = true;
  requestAnimationFrame(onFrame);
}, { passive: true }));
const between = (v) => Math.min(1, Math.max(0, v));

// Scroll reveal. Anything whose top has reached the lower part of the screen is marked as in,
// including things already scrolled past, so fast scrolling never leaves blank gaps.
if (!reduceMotion) {
  const pending = new Set();
  document.querySelectorAll(
    '.pair-head > :not(.parts), .list > li, .path-head > *, .path-steps > li, .story-copy > .big, .makers-head > *, .reel-strip, .makers-foot > *, .people-head > *, .three > li, .spread-copy > *, .evening .page > *, .end .page > *'
  ).forEach((el) => {
    el.classList.add('reveal');
    // Things that sit side by side come in one after another. Rows of a list come in as you reach them.
    if (!el.closest('.list')) el.style.setProperty('--i', [...el.parentElement.children].indexOf(el) % 4);
    pending.add(el);
  });
  // The footer wordmark rises when the footer comes into view. The footer is checked, not
  // the wordmark, because the wordmark's own box is lowered until then.
  pending.add(document.querySelector('.site-footer'));

  follow(() => {
    const line = window.innerHeight * 0.94;
    pending.forEach((el) => {
      if (el.getBoundingClientRect().top >= line) return;
      el.classList.add('is-in');
      pending.delete(el);
    });
  });
}

// Buttons fill from the point where the pointer comes in.
document.addEventListener('pointerover', (e) => {
  const btn = e.target.closest?.('.btn');
  if (!btn || btn.contains(e.relatedTarget)) return;
  const r = btn.getBoundingClientRect();
  btn.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`);
});

// Home: the red thread is drawn as it moves up the screen.
const thread = document.querySelector('.thread');

if (thread && !reduceMotion) {
  follow(() => {
    const box = thread.getBoundingClientRect();
    thread.style.setProperty('--p', between((window.innerHeight * 0.92 - box.top) / (box.height + window.innerHeight * 0.2)).toFixed(3));
  });
}

// Statement: words light up in reading order as the paragraph moves up the screen.
const statement = document.querySelector('.statement-text');

if (statement && !reduceMotion) {
  const wrapWords = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType !== Node.TEXT_NODE) return wrapWords(child);
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) return frag.append(part);
        const word = document.createElement('span');
        word.className = 'word';
        word.textContent = part;
        frag.append(word);
      });
      child.replaceWith(frag);
    });
  };
  wrapWords(statement);
  statement.classList.add('statement-live');

  const words = statement.querySelectorAll('.word');
  follow(() => {
    const box = statement.getBoundingClientRect();
    const progress = (window.innerHeight * 0.85 - box.top) / (box.height + window.innerHeight * 0.2);
    const lit = Math.round(between(progress) * words.length);
    words.forEach((word, i) => word.classList.toggle('lit', i < lit));
  });
}

// Home: what a selected team gets. One photograph for each point. It changes with the point
// you are reading, and with the one under the pointer if there is one.
const stage = document.querySelector('.story-stage');

if (stage) {
  const list = document.querySelector('.story-copy .list');
  const rows = [...list.children];
  const photos = [...stage.children];
  let on = -1;
  let pointed = -1;

  const showPoint = (i) => {
    if (i === on) return;
    photos.forEach((photo, n) => {
      photo.classList.toggle('is-under', n === on);
      photo.classList.toggle('is-on', n === i);
    });
    rows.forEach((row, n) => row.classList.toggle('is-on', n === i));
    on = i;
  };
  const read = () => {
    const line = window.innerHeight * (window.innerWidth < 960 ? 0.78 : 0.62);
    const passed = rows.filter((row) => row.getBoundingClientRect().top < line).length;
    showPoint(pointed >= 0 ? pointed : Math.max(0, passed - 1));
  };
  list.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointed = rows.indexOf(e.target.closest('li'));
    read();
  });
  list.addEventListener('pointerleave', () => {
    pointed = -1;
    read();
  });
  stage.classList.add('is-live');
  list.classList.add('is-live');
  follow(read);
}

// Home: the four steps. The red line reaches one step after another as they move up the
// screen, or runs to the one under the pointer.
const path = document.querySelector('.path-steps');

if (path && !reduceMotion) {
  const steps = [...path.children];
  let pointed = -1;
  const reach = () => {
    const tops = steps.map((step) => step.offsetTop);
    const sideBySide = tops[0] === tops[steps.length - 1];
    const top = path.getBoundingClientRect().top;
    steps.forEach((step, i) => {
      const line = window.innerHeight * (sideBySide ? 0.84 - i * 0.12 : 0.74);
      const reached = top + tops[i] - tops[0] < line;
      step.classList.toggle('is-on', pointed >= 0 ? i <= pointed : reached);
    });
  };
  path.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointed = steps.indexOf(e.target.closest('li'));
    reach();
  });
  path.addEventListener('pointerleave', () => {
    pointed = -1;
    reach();
  });
  path.classList.add('is-live');
  follow(reach);
}

// Builders reel: a film strip that drifts to the left and loops. The track holds a second,
// hidden copy of the builders so the loop has no seam. It can be dragged, swiped, scrolled
// sideways on a trackpad or moved with the arrow keys, and it carries on with the momentum
// it was given before settling back to its drift. Pressing Pause eases it to a stop and a
// page scroll gives it a push. It only runs while it is on screen.
const strip = document.querySelector('.reel-strip');

if (strip && !reduceMotion) {
  const track = strip.querySelector('.reel-track');
  const toggle = document.querySelector('.reel-toggle');
  const SPEED = 70; // pixels per second at rest
  const EASE = 2.5; // how quickly the drift settles on its target speed, per second
  const FRICTION = 2.2; // how quickly momentum from a drag or scroll fades, per second
  const SCROLL_PUSH = 4; // pixels per second added for each pixel the page scrolls
  const MAX_SCROLL_PUSH = 900;
  const MAX_FLING = 2400;
  const KEY_PUSH = 700;

  [...track.children].forEach((frame) => {
    const copy = frame.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.querySelectorAll('img').forEach((img) => { img.alt = ''; });
    track.append(copy);
  });
  track.querySelectorAll('img').forEach((img) => { img.draggable = false; });
  strip.classList.add('is-moving');
  strip.tabIndex = 0;
  strip.setAttribute('role', 'region');
  strip.setAttribute('aria-label', 'Builders. Use the left and right arrow keys to move through them.');
  toggle.hidden = false;

  // With a mouse, a small round label follows the pointer and says what the strip does.
  const hint = document.createElement('span');
  hint.className = 'reel-hint';
  hint.textContent = 'Drag';
  hint.setAttribute('aria-hidden', 'true');
  strip.append(hint);
  strip.addEventListener('pointermove', (e) => {
    hint.classList.toggle('is-on', e.pointerType === 'mouse');
    const r = strip.getBoundingClientRect();
    hint.style.setProperty('--hx', `${e.clientX - r.left}px`);
    hint.style.setProperty('--hy', `${e.clientY - r.top}px`);
  });

  const clamp = (v, max) => Math.max(-max, Math.min(max, v));

  // Start with the first builder lined up with the text column, not in the faded edge.
  let loop = track.scrollWidth / 2;
  let offset = loop - document.querySelector('.makers-head .big').getBoundingClientRect().left;
  let speed = SPEED;
  let push = 0;
  let drag = null;
  let paused = false;
  let held = false;
  let onScreen = false;
  let running = false;
  let last = 0;
  let lastScroll = window.scrollY;

  const wrap = (v) => ((v % loop) + loop) % loop;

  // Once the strip has eased to a stop it goes idle and asks for no more frames.
  const tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const target = paused || held ? 0 : SPEED;
    speed += (target - speed) * Math.min(1, dt * EASE);
    if (!drag) {
      push *= Math.exp(-dt * FRICTION);
      offset = wrap(offset + (speed + push) * dt);
    }
    track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
    const settled = !drag && target === 0 && Math.abs(speed) + Math.abs(push) < 0.5;
    if (settled) speed = push = 0;
    running = onScreen && !settled;
    if (running) requestAnimationFrame(tick);
  };
  const wake = () => {
    if (running || !onScreen) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  };

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    wake();
  }).observe(strip);

  // Dragging moves the strip with the pointer; letting go hands its speed over as momentum.
  strip.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, t: e.timeStamp, v: 0 };
    strip.setPointerCapture(e.pointerId);
    strip.classList.add('is-dragging');
    wake();
  });
  strip.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    offset = wrap(offset - dx);
    drag.v += (-dx / dt - drag.v) * 0.4;
    drag.x = e.clientX;
    drag.t = e.timeStamp;
  });
  const release = (e) => {
    if (!drag) return;
    const still = e.timeStamp - drag.t > 80;
    push = still ? 0 : clamp(drag.v - speed, MAX_FLING);
    drag = null;
    strip.classList.remove('is-dragging');
    wake();
  };
  strip.addEventListener('pointerup', release);
  strip.addEventListener('pointercancel', release);

  strip.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    offset = wrap(offset + e.deltaX);
    push = clamp(push + e.deltaX * 2, MAX_FLING);
    wake();
  }, { passive: false });

  strip.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    push = clamp(push + step * KEY_PUSH, MAX_FLING);
    wake();
  });
  // Keyboard focus holds the drift so the arrow keys are in charge; a click to drag does not.
  strip.addEventListener('focus', () => { held = strip.matches(':focus-visible'); });
  strip.addEventListener('blur', () => {
    held = false;
    wake();
  });

  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.toggleAttribute('data-paused', paused);
    toggle.textContent = paused ? 'Play' : 'Pause';
    wake();
  });

  window.addEventListener('scroll', () => {
    const delta = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    if (!onScreen || paused || drag) return;
    push = clamp(push + delta * SCROLL_PUSH, MAX_SCROLL_PUSH);
    wake();
  }, { passive: true });
  window.addEventListener('resize', () => { loop = track.scrollWidth / 2; });
}

// Social links: the hover fill grows from where the pointer comes in and shrinks towards
// where it leaves.
document.querySelectorAll('.footer-icons a').forEach((cell) => {
  const aim = (e) => {
    const r = cell.getBoundingClientRect();
    cell.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`);
    cell.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  cell.addEventListener('pointerenter', aim);
  cell.addEventListener('pointerleave', aim);
});

// Forms say what is missing in words, under the answer it belongs to, and take you to the
// first one. Without scripts the browser's own checks do this.
const ASK = {
  name: 'Enter your name.',
  email: 'Enter your email address.',
  whatsapp: 'Enter a phone number with its country code.',
  linkedin: 'Enter the address of your LinkedIn profile.',
  role: 'Choose your current role.',
  organisation: 'Enter where you work or study.',
  experience: 'Choose how much experience you have.',
  builder_type: 'Choose the kind of builder you are.',
  team: 'Choose solo or a team.',
  working_on: 'Tell us one thing you have built, shipped or run.',
  areas: 'Choose at least one area.',
  problem: 'Tell us what you are building and who it is for.',
  area: 'Choose the area that suits you best.',
  heard_from: 'Choose how you heard about us.',
  contact_ok: 'Tick this box so that we can write back to you.',
  public_email: 'Enter the email address to publish.',
  publish_ok: 'Tick this box so that we can publish the listing.',
};

function complain(input) {
  const box = input.closest('.field') || input.closest('.check') || input.parentElement;
  let error = box.querySelector('.error') || (box.nextElementSibling?.matches('.error') ? box.nextElementSibling : null);
  const bad = !input.checkValidity();
  if (!bad) {
    error?.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    return false;
  }
  if (!error) {
    error = document.createElement('p');
    error.className = 'error';
    error.id = `${input.name}-error`;
    if (box.matches('.check')) box.after(error);
    else box.append(error);
  }
  error.textContent = input.dataset.ask || ASK[input.name] || (input.matches('select, [type="radio"]') ? 'Choose one.' : 'Fill this in.');
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', error.id);
  return true;
}

// Every group of radio buttons counts once, on its first button.
function answers(scope) {
  const seen = new Set();
  return [...scope.elements].filter((el) => {
    if (!el.willValidate || !el.name || el.type === 'hidden') return false;
    if (!['radio', 'checkbox'].includes(el.type)) return true;
    if (seen.has(el.name)) return false;
    return seen.add(el.name);
  });
}

function check(scope) {
  const bad = answers(scope).filter(complain);
  bad[0]?.focus();
  return !bad.length;
}

// A complaint goes away as soon as the answer is right.
function forgive(form) {
  form.noValidate = true;
  form.addEventListener('input', (e) => {
    const first = answers(form).find((el) => el.name === e.target.name);
    if (first?.hasAttribute('aria-invalid')) complain(first);
  });
}

// Apply form: each role sees its own questions, and the button label follows the role.
const form = document.getElementById('interest-form');

if (form) {
  const role = form.elements.role;
  const roleFields = form.querySelectorAll('[data-for]');
  const org = document.getElementById('org');
  const orgOptional = document.getElementById('org-optional');
  const submit = document.getElementById('submit');
  const status = document.getElementById('form-status');

  const orgLabel = document.getElementById('org-label');
  const submitLabels = {
    campus: 'Start the conversation', partner: 'Start the conversation', investor: 'Start the conversation',
    member: 'Offer to mentor', reader: 'Send me the first issue', organiser: 'Send', venue: 'List my space',
  };
  const orgLabels = {
    campus: 'University or institution', partner: 'Company or organisation', investor: 'Fund or firm',
    member: 'Company or organisation', organiser: 'Community or organisation', venue: 'Name of the space',
  };
  const needsOrg = ['member', 'campus', 'partner', 'organiser', 'venue'];
  // Builders apply on apply.html, so for them this form shows the link and sends nothing.
  const sendSteps = ['you', 'else'].map((id) => document.getElementById(id).closest('fieldset'));

  // Someone who arrives with the role already chosen sees it as one line instead of the whole list.
  const who = document.getElementById('who');
  const ways = form.querySelectorAll('.ways, .ways-more');
  const roleNames = {
    campus: 'a university', partner: 'a partner or sponsor', investor: 'an investor', member: 'a mentor',
    builder: 'a builder', reader: 'a reader of The BQ Brief', organiser: 'an event organiser', venue: 'a venue',
  };
  const change = document.createElement('button');
  Object.assign(change, { type: 'button', className: 'quiet', textContent: 'Change', hidden: true });
  change.setAttribute('aria-label', 'Change who you are writing as');
  who.after(change);
  who.tabIndex = -1;
  const settle = (known) => {
    ways.forEach((el) => { el.hidden = known; });
    change.hidden = !known;
    who.textContent = known ? `Writing as ${roleNames[role.value]}` : 'Who are you writing as?';
  };
  change.addEventListener('click', () => {
    settle(false);
    [...role].find((r) => r.checked).focus();
  });

  const syncRole = () => {
    roleFields.forEach((group) => {
      const active = group.dataset.for.split(' ').includes(role.value);
      group.hidden = !active;
      if (group.matches('fieldset')) group.disabled = !active; // disabled fields skip validation and aren't sent
    });
    sendSteps.forEach((step) => { step.hidden = step.disabled = role.value === 'builder'; });
    org.required = needsOrg.includes(role.value);
    orgOptional.hidden = org.required;
    org.dataset.ask = role.value === 'venue' ? 'Enter the name of the space.' : 'Enter the name of your organisation.';
    submit.textContent = submitLabels[role.value] || 'Send';
    orgLabel.textContent = orgLabels[role.value] || 'Institution or organisation';
    if (org.hasAttribute('aria-invalid')) complain(org);
  };

  // Links like /work-with-us?role=investor arrive with the role already chosen. The venue
  // roles only show up for people who come from the venues page.
  const wanted = [...role].find((input) => input.value === params.get('role'));
  if (wanted) {
    wanted.checked = true;
    wanted.closest('[data-local]')?.removeAttribute('hidden');
    settle(true);
  }
  if (params.get('venue')) document.getElementById('venue-pick').value = params.get('venue');

  form.addEventListener('change', (e) => { if (e.target.name === 'role') syncRole(); });
  syncRole();
  window.addEventListener('pageshow', syncRole); // the browser may have put back an earlier choice

  // Once a message is sent, a thank-you with what happens next takes the form's place.
  const done = document.getElementById('interest-done');
  const thank = (name) => {
    done.querySelector('[data-first]').textContent = name.trim().split(/\s+/)[0];
    done.querySelector('[data-next]').innerHTML = form.querySelector('.after p:not([hidden])').innerHTML;
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    document.getElementById('write').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  function writeAgain() {
    form.hidden = false;
    done.hidden = true;
    status.textContent = '';
  }
  document.getElementById('write-again').addEventListener('click', () => {
    writeAgain();
    settle(false);
    who.focus();
  });

  // The buttons further up the page choose the role and bring you to the form.
  document.querySelectorAll('[data-role]').forEach((link) => link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const input = [...role].find((r) => r.value === link.dataset.role);
    input.checked = true;
    writeAgain();
    syncRole();
    settle(true);
    history.pushState(null, '', link.href);
    document.getElementById('write').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    who.focus({ preventScroll: true });
  }));

  forgive(form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (role.value === 'builder') {
      location.href = 'apply#form';
      return;
    }
    if (submit.disabled || !check(form)) return;

    if (!FORM_ACCESS_KEY) {
      status.textContent = 'Thanks. This form is not live yet, so nothing was sent. Please write to hello@buildersquorum.com instead.';
      return;
    }

    const data = new FormData(form);
    submit.disabled = true;
    submit.textContent = 'Sending…';
    status.textContent = '';
    try {
      data.append('access_key', FORM_ACCESS_KEY);
      data.append('from_name', 'Builders’ Quorum website');
      data.append('subject', `BQ website: ${data.get('role')} (${data.get('name') || 'no name'})`);
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || res.statusText);
      thank(data.get('name'));
      form.reset();
    } catch {
      status.textContent = 'Something went wrong, and your message wasn’t sent. Please try again in a moment or write to hello@buildersquorum.com.';
      status.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    } finally {
      submit.disabled = false;
      syncRole();
    }
  });
}

// Applications (apply.html). The form is shown in four short parts, with a list beside it
// (a line above it on phones) that says where you are. Continue checks the part you are on,
// Back and the browser's own Back button return to the one before. The answers are kept in this
// tab only (sessionStorage), so a refresh doesn't lose them, and cleared once they are sent. The teammates field appears for teams, and once an application is sent the
// form gives way to a link the person can share. Each application carries a short random
// code; links shared from it carry the code back as ?ref=, so the sheet shows who brought whom.
const wl = document.getElementById('waitlist-form');

if (wl) {
  const steps = [...wl.querySelectorAll('.step')];
  const teammates = document.getElementById('wl-teammates-field');
  const working = wl.elements.working_on;
  const status = document.getElementById('wl-status');
  const done = document.getElementById('wl-done');
  const submit = wl.querySelector('[type="submit"]');

  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => alphabet[n % alphabet.length]).join('');
  const tracking = {
    ref_code: code,
    referred_by: (params.get('ref') || '').slice(0, 12),
    utm_source: params.get('utm_source') || '',
    utm_medium: params.get('utm_medium') || '',
    utm_campaign: params.get('utm_campaign') || '',
    landing_referrer: document.referrer,
  };
  Object.entries(tracking).forEach(([name, value]) => {
    const input = document.createElement('input');
    Object.assign(input, { type: 'hidden', name, value });
    wl.append(input);
  });

  const picked = (name) => [...wl.querySelectorAll(`[name="${name}"]:checked`)].map((i) => i.value);

  // Checkbox groups that need at least one tick report it on their first box.
  const checkGroups = () => ['areas'].forEach((name) => {
    wl.querySelector(`[name="${name}"]`).setCustomValidity(picked(name).length ? '' : 'Choose at least one.');
  });

  const parts = steps.map((step) => ({ step, title: step.querySelector('.step-title') }));
  const names = parts.map(({ title }) => title.textContent);
  let current = 0;
  let reached = 0;

  const sync = () => {
    // A solo applicant's teammates field is disabled as well as hidden, so anything typed
    // there before switching to Solo isn't sent.
    teammates.hidden = wl.elements.teammates.disabled = picked('team')[0] !== 'Team of two to four';
    document.getElementById('wl-working-count').textContent = `${working.value.length} / ${working.maxLength}`;
    checkGroups();

    parts.forEach(({ step, button }, i) => {
      button?.classList.toggle('is-done', i <= reached && i !== current && answers(step).every((el) => el.checkValidity()));
    });
  };

  wl.addEventListener('input', sync);
  wl.addEventListener('change', sync);
  forgive(wl);

  const list = document.createElement('ol');
  list.className = 'parts';
  parts.forEach((part, i) => {
    const item = document.createElement('li');
    part.button = document.createElement('button');
    part.button.type = 'button';
    part.button.textContent = names[i];
    part.button.addEventListener('click', () => { if (i !== current) open(i, true); });
    item.append(part.button);
    list.append(item);

    const row = document.createElement('div');
    row.className = 'step-do';
    if (i < parts.length - 1) {
      const next = document.createElement('button');
      next.className = 'btn';
      next.type = 'submit';
      next.textContent = 'Continue';
      row.append(next);
      part.step.append(row);
    } else {
      submit.before(row);
      row.append(submit);
    }
    if (i > 0) {
      const back = document.createElement('button');
      back.className = 'quiet';
      back.type = 'button';
      back.textContent = 'Back';
      back.addEventListener('click', () => {
        if (history.state?.part === current && history.state.from === current - 1) history.back();
        else open(current - 1, true);
      });
      row.append(back);
    }
    part.title.tabIndex = -1;
    part.title.setAttribute('aria-label', `Part ${i + 1} of ${parts.length}: ${names[i]}`);
  });
  wl.closest('.pair').querySelector('.pair-head').append(list);

  const meter = document.createElement('div');
  meter.className = 'meter';
  meter.setAttribute('aria-hidden', 'true');
  meter.append(document.createElement('p'), document.createElement('span'));
  wl.prepend(meter);

  const DRAFT = 'bq-application';
  const save = () => {
    const answered = [...new FormData(wl)].filter(([name]) => !(name in tracking) && name !== 'botcheck');
    try { sessionStorage.setItem(DRAFT, JSON.stringify({ part: current, answered })); } catch { /* storage is off */ }
  };
  const restore = () => {
    try {
      const draft = JSON.parse(sessionStorage.getItem(DRAFT));
      draft.answered.forEach(([name, value]) => wl.querySelectorAll(`[name="${name}"]`).forEach((el) => {
        if (['radio', 'checkbox'].includes(el.type)) el.checked ||= el.value === value;
        else el.value = value;
      }));
      return Math.min(draft.part, parts.length - 1);
    } catch { return 0; }
  };

  // Show one part. `keep` adds it to the browser's history, so Back returns to the one before.
  const show = (i) => {
    current = i;
    reached = Math.max(reached, i);
    parts.forEach(({ step, button }, n) => {
      step.hidden = n !== i;
      button.disabled = n > reached;
      if (n === i) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    meter.firstChild.textContent = `Part ${i + 1} of ${parts.length}`;
    meter.style.setProperty('--p', (i + 1) / parts.length);
    sync();
    save();
  };
  const open = (i, keep) => {
    if (keep) history.pushState({ part: i, from: current }, '');
    show(i);
    const top = wl.getBoundingClientRect().top;
    if (top < header.offsetHeight || top > window.innerHeight * 0.6) {
      wl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
    parts[i].title.focus({ preventScroll: true });
  };
  window.addEventListener('popstate', (e) => {
    const part = e.state?.part ?? current;
    if (wl.hidden) {
      if (e.state?.part > 0) history.back(); // sent: there is no part to go back to
    } else if (part !== current) setTimeout(() => open(part)); // after the browser has settled its own focus
  });
  wl.classList.add('is-stepped');
  const start = restore();
  if (history.state?.part !== start) history.replaceState({ part: start }, '');
  show(start);
  wl.addEventListener('input', save);
  // Coming back to this page, the browser fills the answers in again after this script has run.
  window.addEventListener('pageshow', sync);
  // The Apply links in the header and footer lead here. Without this they would reload the page
  // and lose what has been typed.
  document.querySelectorAll('a[href="apply#form"]').forEach((a) => { a.href = '#form'; });

  const send = async (data) => {
    if (WAITLIST_ENDPOINT) {
      // Form-encoded keeps it a simple request (no CORS preflight), and Apps Script reads
      // repeated names, such as the ticked areas, as lists.
      const res = await fetch(WAITLIST_ENDPOINT, { method: 'POST', body: new URLSearchParams(data) });
      const result = await res.json();
      if (!result.ok) throw new Error(result.error || 'Not saved');
      return;
    }
    if (!FORM_ACCESS_KEY) throw new Error('No form endpoint');
    // The email shows one line per field, so ticked boxes are joined first.
    const mail = new FormData();
    new Set(data.keys()).forEach((key) => mail.append(key, data.getAll(key).join('; ')));
    mail.append('access_key', FORM_ACCESS_KEY);
    mail.append('from_name', 'Builders’ Quorum website');
    mail.append('subject', `BQ application: ${data.get('name')}`);
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: mail, headers: { Accept: 'application/json' } });
    const result = await res.json();
    if (!res.ok || !result.success) throw new Error(result.message || res.statusText);
  };

  const finish = (data) => {
    done.querySelector('[data-first]').textContent = data.get('name').trim().split(/\s+/)[0];

    const link = new URL(location.pathname, location.origin);
    link.searchParams.set('ref', code);
    document.getElementById('wl-share-link').value = link.href;
    document.getElementById('wl-whatsapp-share').href = `https://wa.me/?text=${encodeURIComponent(`I’ve applied to Builders’ Quorum, a startup accelerator. Apply here: ${link.href}`)}`;

    wl.hidden = true;
    // The heading beside the form now says that it is sent.
    const head = wl.closest('.pair').querySelector('.pair-head');
    head.querySelector('.big').textContent = 'Application sent.';
    head.querySelector('.say').hidden = list.hidden = true;
    done.hidden = false;
    try { sessionStorage.removeItem(DRAFT); } catch { /* storage is off */ }
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  document.getElementById('wl-copy').addEventListener('click', async (e) => {
    const field = document.getElementById('wl-share-link');
    try {
      await navigator.clipboard.writeText(field.value);
    } catch {
      field.select();
      document.execCommand('copy');
    }
    e.currentTarget.textContent = 'Copied';
  });

  wl.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submit.disabled) return; // already sending
    if (current < parts.length - 1) {
      if (check(parts[current].step)) open(current + 1, true);
      return;
    }
    const unfinished = parts.findIndex(({ step }) => answers(step).some((el) => !el.checkValidity()));
    if (unfinished >= 0) {
      if (unfinished !== current) open(unfinished, true);
      check(parts[unfinished].step);
      return;
    }
    submit.disabled = true;
    submit.textContent = 'Sending…';
    status.textContent = '';
    const data = new FormData(wl);
    try {
      await send(data);
      finish(data);
    } catch {
      status.textContent = 'Something went wrong, and your application wasn’t sent. Your answers are still here. Please try again in a moment or write to hello@buildersquorum.com.';
      status.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    } finally {
      submit.disabled = false;
      submit.textContent = 'Send my application';
    }
  });
}
