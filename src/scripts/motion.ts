import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EASE = "power2.out";

type Cleanup = () => void;

/**
 * All page motion. Everything is created inside gsap.matchMedia(), so:
 * - with prefers-reduced-motion: reduce, nothing animates;
 * - switching that setting while the page is open reverts every tween,
 *   ScrollTrigger and listener created here, leaving the page as authored.
 * Only transforms and opacity are animated, so nothing shifts the layout.
 *
 * Markup hooks:
 *   [data-intro]   hero items, faded in on load in document order
 *   [data-reveal]  items revealed once when they scroll into view
 *   [data-nudge]   links whose `.nudge` child moves on hover/focus (value = px, default 3)
 */
export function initMotion() {
  const root = document.documentElement;
  const mm = gsap.matchMedia();

  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      hover: "(hover: hover) and (pointer: fine)",
    },
    (context) => {
      const { motion, hover } = context.conditions as { motion: boolean; hover: boolean };
      if (!motion) return;

      const cleanups: Cleanup[] = [];
      const on = (el: EventTarget, type: string, fn: EventListener) => {
        el.addEventListener(type, fn);
        cleanups.push(() => el.removeEventListener(type, fn));
      };

      intro();
      reveals();
      header(on);
      nudges(on, hover);
      if (hover) {
        navUnderline(on);
        codeZoom(on);
      }

      return () => cleanups.forEach((fn) => fn());
    },
  );

  // The inline script in <head> hid the hero until this point. intro() has
  // already set its start state inline, so it is safe to drop the class now.
  root.classList.remove("intro-pending");

  // Static pages have no unmount; this covers Astro view transitions if they are added later.
  document.addEventListener("astro:before-swap", () => mm.revert(), { once: true });

  return mm;
}

/** Hero: calm editorial entrance. */
function intro() {
  const items = gsap.utils.toArray<HTMLElement>("[data-intro]");
  if (!items.length) return;

  gsap
    .timeline({ defaults: { duration: 0.6, ease: EASE } })
    .from(items, { opacity: 0, y: 12, stagger: 0.07, clearProps: "opacity,transform" });
}

/** Cards and rows fade up once as they reach the lower part of the viewport. */
function reveals() {
  const items = gsap.utils.toArray<HTMLElement>("[data-reveal]");
  if (!items.length) return;

  // opacity, not autoAlpha: hidden items must stay focusable for keyboard users.
  gsap.set(items, { opacity: 0, y: 16 });

  const show = (batch: Element[]) =>
    gsap.to(batch, { opacity: 1, y: 0, duration: 0.55, ease: EASE, stagger: 0.08, overwrite: true, clearProps: "opacity,transform" });

  ScrollTrigger.batch(items, {
    start: "top 85%",
    once: true,
    onEnter: show,
    // Loaded already scrolled past them (anchor link, reload): just show them.
    // Items still mid-reveal are left to finish.
    onLeave: (batch) => {
      const idle = batch.filter((el) => !gsap.isTweening(el));
      if (idle.length) gsap.set(idle, { opacity: 1, y: 0, clearProps: "opacity,transform" });
    },
  });
}

/** Sticky bar slides away while scrolling down and returns on the way up. */
function header(on: (el: EventTarget, type: string, fn: EventListener) => void) {
  const bar = document.querySelector<HTMLElement>(".bar");
  if (!bar) return;

  const keepVisibleUntil = bar.offsetHeight * 2;
  let hidden = false;
  let lastY = window.scrollY;

  const setHidden = (value: boolean) => {
    if (value === hidden) return;
    hidden = value;
    gsap.to(bar, { yPercent: value ? -100 : 0, duration: 0.3, ease: EASE, overwrite: true });
  };

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      if (Math.abs(y - lastY) < 8) return; // ignore trackpad jitter
      const down = y > lastY;
      lastY = y;
      setHidden(down && y > keepVisibleUntil && !bar.contains(document.activeElement));
    },
  });

  // Never hide the bar from someone tabbing through it.
  on(bar, "focusin", () => setHidden(false));
}

/** Arrow nudge on project and article links. */
function nudges(on: (el: EventTarget, type: string, fn: EventListener) => void, hover: boolean) {
  gsap.utils.toArray<HTMLElement>("[data-nudge]").forEach((link) => {
    const arrow = link.querySelector<HTMLElement>(".nudge");
    if (!arrow) return;

    const distance = Number(link.dataset.nudge) || 3;
    const xTo = gsap.quickTo(arrow, "x", { duration: 0.25, ease: EASE });

    if (hover) {
      on(link, "mouseenter", () => xTo(distance));
      on(link, "mouseleave", () => xTo(0));
    }
    on(link, "focus", () => link.matches(":focus-visible") && xTo(distance));
    on(link, "blur", () => xTo(0));
  });
}

/** Header links: the underline grows in from the left instead of appearing. */
function navUnderline(on: (el: EventTarget, type: string, fn: EventListener) => void) {
  gsap.utils.toArray<HTMLElement>(".bar__nav a:not([aria-current])").forEach((link) => {
    gsap.set(link, { "--u": 0 }); // inline value wins over the CSS :hover fallback
    const grow = (to: number) => () => gsap.to(link, { "--u": to, duration: 0.25, ease: EASE, overwrite: true });
    on(link, "mouseenter", grow(1));
    on(link, "mouseleave", grow(0));
  });
}

/** Code panels: the code zooms in a touch inside its frame, like an image thumbnail. */
function codeZoom(on: (el: EventTarget, type: string, fn: EventListener) => void) {
  gsap.utils.toArray<HTMLElement>(".snip").forEach((frame) => {
    const inner = frame.querySelector<HTMLElement>("pre");
    if (!inner) return;

    // quickTo() cannot drive the `scale` shorthand, so use a tween that replaces the last one.
    const scaleTo = (scale: number) => () => gsap.to(inner, { scale, duration: 0.4, ease: EASE, overwrite: true });
    on(frame, "mouseenter", scaleTo(1.02));
    on(frame, "mouseleave", scaleTo(1));
  });
}
