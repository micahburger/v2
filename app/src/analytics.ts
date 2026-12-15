/**
 * Umami's custom events (2026-12-08), in one place.
 *
 * Umami Cloud's tag (app/index.html) counts page views by itself. On top of
 * that the site sends a handful of named events: Engaged visit, Email
 * click, LinkedIn click, Open case study, Outbound link and Finished case
 * study. Most are plain `data-umami-event` attributes on the link, which Umami's own click
 * listener reads, so a link carries its event wherever it's rendered and
 * there's nothing to call. `umamiEvent` builds those attributes; `track`
 * is for the few places an attribute can't do the job (a carousel link, the
 * end-of-page observer). Engaged visit and Finished case study wait until
 * the visitor has shown they're a person (engaged.ts).
 *
 * Why an attribute can't always do it: Umami listens for clicks on the
 * document in the capture phase, before React's handlers. The featured
 * carousels swallow the click that ends a drag in an onClickCapture
 * (carousel.ts), which Umami has already seen by then, so an attribute on a
 * carousel's link would count every swipe as an open. Those links call
 * `track` from their own click handler instead, which a swallowed click
 * never reaches.
 *
 * Nothing here may throw or wait. Umami is a third-party script: content
 * blockers stop it (Micah's own Chrome does), and it loads `defer`, so
 * `window.umami` can be missing, half-made, or replaced by a blocker's stub.
 * A failed count must never cost a visitor a click.
 */

type EventData = Record<string, string>;

declare global {
  interface Window {
    umami?: { track?: (name: string, data?: EventData) => unknown };
  }
}

/** Send a named event if Umami is there, and do nothing otherwise. Says
 *  whether it went, for a caller that would rather try again later. */
export function track(name: string, data?: EventData): boolean {
  try {
    const send = window.umami?.track;
    if (typeof send !== "function") return false;
    // Called on umami, not detached, in case a version needs its this.
    void send.call(window.umami, name, data);
    return true;
  } catch {
    // Blocked, stubbed or broken: the count is lost, the page carries on.
    return false;
  }
}

/** The attributes Umami's click listener reads: the event's name, and one
 *  `data-umami-event-<key>` per property (shown as event data in the
 *  dashboard). Spread onto an <a>. */
export function umamiEvent(name: string, data: EventData = {}) {
  const attrs: Record<string, string> = { "data-umami-event": name };
  for (const [key, value] of Object.entries(data)) attrs[`data-umami-event-${key}`] = value;
  return attrs;
}

/** The slug in a /project/<slug> address ("/project/applicant-experience/"
 *  gives "applicant-experience"), or undefined for anywhere else. */
export function projectSlug(href: string) {
  return href.match(/^\/project\/([^/?#]+)/)?.[1];
}
