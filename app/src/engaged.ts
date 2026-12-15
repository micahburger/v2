/**
 * Telling people from bots (2026-12-12).
 *
 * Umami drops the bots that say they are one, but a week of visits was
 * still almost all bots: every one on Chrome on a "laptop", two seconds
 * long, and both "Finished case study" events looked like a crawler that
 * loads a page, jumps to its end and goes. So an event that is meant to
 * mean "a person read this" now waits until the page view is *engaged*:
 * ten seconds with the page in view, and at least one real input.
 *
 * Input means the pointer, a finger, the wheel or a key, and deliberately
 * not `scroll`: a script's scrollTo (or just landing on an Archive #anchor)
 * fires scroll events the browser marks as trusted, so they prove nothing.
 * `isTrusted` drops input a page script made up. A bot driving a whole
 * browser can still fake all of this; the aim is an honest count, not a
 * wall.
 *
 * Counted per page view, with nothing remembered between pages. Carrying
 * the seconds over would need sessionStorage, and storing something on a
 * visitor's machine for the sake of counting them is what picking Umami
 * avoided (no cookies, no consent banner). So one visit to three pages can
 * send three: read "Engaged visit" by visitors, not by events.
 *
 * The applicant experience page is plain HTML and has its own copy of this
 * rule, in the script after its footer. Change one, change both.
 */

import { track } from "./analytics";

const ENGAGED_SECONDS = 10;
/** How many more seconds to keep trying once engaged, for a slow Umami.
 *  After that it's blocked, and asking forever won't change that. */
const TRIES = 30;

const INPUTS = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"] as const;

type Waiting = { send: () => boolean; tries: number };

let hadInput = false;
let seconds = 0;
let timer: number | undefined;
let waiting: Waiting[] = [];

function onInput(event: Event) {
  if (!event.isTrusted) return;
  hadInput = true;
  for (const name of INPUTS) window.removeEventListener(name, onInput, true);
}

function tick() {
  // A tab in the background isn't being looked at, so its seconds don't
  // count and nothing is sent from it.
  if (document.visibilityState !== "visible") return;
  seconds += 1;
  if (!hadInput || seconds < ENGAGED_SECONDS) return;
  waiting = waiting.filter((entry) => !entry.send() && --entry.tries > 0);
  if (waiting.length === 0) {
    window.clearInterval(timer);
    timer = undefined;
  }
}

/** Call `send` once this page view is engaged (within a second, if it
 *  already is), and again each second until it says it went. Returns a
 *  function that calls it off. */
export function whenEngaged(send: () => boolean) {
  const entry: Waiting = { send, tries: TRIES };
  waiting.push(entry);
  timer ??= window.setInterval(tick, 1000);
  return () => {
    waiting = waiting.filter((other) => other !== entry);
  };
}

/** Start watching, and send "Engaged visit" when it's earned. Called once,
 *  from main.tsx, so it covers the homepage, the case studies and the
 *  Archive alike. Umami files the page's path with the event by itself. */
export function watchEngagement() {
  // Capture, so a component that stops an event can't hide it from here.
  for (const name of INPUTS) window.addEventListener(name, onInput, { capture: true, passive: true });
  whenEngaged(() => track("Engaged visit"));
}
