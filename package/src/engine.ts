// The transition engine. No React in this file: it drives the View Transitions API around any
// function that changes the colour scheme, so a framework-free twin can start from it.
import './SchemeTransition.module.css';

/** How the new scheme is revealed. A name the package does not know is drawn by your own CSS */
export type SchemeTransitionName =
  | 'circle'
  | 'wipe'
  | 'curtain'
  | 'dissolve'
  | 'none'
  | (string & {});

/** What happens when the user asks for reduced motion */
export type SchemeTransitionReducedMotion = 'instant' | 'dissolve' | 'animate';

/** A point of the viewport, in CSS pixels (the space of clientX / clientY) */
export interface SchemeTransitionPoint {
  x: number;
  y: number;
}

/** Any DOM or React mouse, pointer or keyboard event */
export interface SchemeTransitionEventLike {
  clientX?: number;
  clientY?: number;
  detail?: number;
  currentTarget?: EventTarget | null;
  nativeEvent?: unknown;
}

/** Where the reveal starts: an event, an element, a point, or nothing */
export type SchemeTransitionOrigin =
  | SchemeTransitionEventLike
  | Element
  | SchemeTransitionPoint
  | null
  | undefined;

export type SchemeTransitionScheme = 'light' | 'dark';

export interface SchemeTransitionRequest {
  /** The element that holds the scheme attribute */
  root: HTMLElement;
  /** Applies the change, synchronously */
  apply: () => void;
  /** Wraps `apply` inside the view transition, to flush the framework's render into the new snapshot */
  flush?: (update: () => void) => void;
  /** The scheme `apply` will produce, when it is known up front */
  predicted?: string;
  /** Where the reveal starts */
  origin?: SchemeTransitionOrigin;
  /** The element to start from when the origin gives no position */
  anchor?: Element | null;
  /** The transition to draw */
  name?: SchemeTransitionName;
  /** Duration in ms */
  duration?: number;
  /** Any CSS easing function */
  easing?: string;
  /** What happens when the user asks for reduced motion */
  reducedMotion?: SchemeTransitionReducedMotion;
  /** Called when a reveal starts, with the scheme being revealed */
  onTransitionStart?: (colorScheme: SchemeTransitionScheme) => void;
  /** Called when a reveal has finished or was cut short by a newer one */
  onTransitionEnd?: (colorScheme: SchemeTransitionScheme) => void;
  /** Called when an animated run begins, before the browser captures the old state */
  onBegin?: () => void;
  /** Called once when that run settles: finished, skipped or failed */
  onSettle?: () => void;
}

export const SCHEME_ATTRIBUTE = 'data-mantine-color-scheme';
const DEFAULT_TRANSITION = 'circle';
const DEFAULT_DURATION = 500;
const DEFAULT_DISSOLVE_DURATION = 300;
const DEFAULT_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';
const REDUCED_MOTION_DISSOLVE_DURATION = 200;

const NAME_ATTRIBUTE = 'data-scheme-transition';
const TO_ATTRIBUTE = 'data-scheme-transition-to';
const SIDE_ATTRIBUTE = 'data-scheme-transition-side';
const ATTRIBUTES = [NAME_ATTRIBUTE, TO_ATTRIBUTE, SIDE_ATTRIBUTE];
const VARIABLES = [
  '--scheme-transition-x',
  '--scheme-transition-y',
  '--scheme-transition-radius',
  '--scheme-transition-duration',
  '--scheme-transition-easing',
];

// One run per document owns the attributes on <html>: the latest call. Module level, so two
// hook instances agree on it
const activeRuns = new WeakMap<Document, object>();

// The latest transition per document whose update has not run yet
const pendingUpdates = new WeakMap<Document, ViewTransition>();

function track(doc: Document, transition: ViewTransition) {
  pendingUpdates.set(doc, transition);
  const updated = () => {
    if (pendingUpdates.get(doc) === transition) pendingUpdates.delete(doc);
  };
  transition.updateCallbackDone.then(updated, updated);
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

function isElement(value: unknown): value is Element {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as Node).nodeType === 1 &&
    typeof (value as Element).getBoundingClientRect === 'function'
  );
}

/** The centre of an element; null when it has no box (display: none, detached) */
function centerOf(value: unknown): SchemeTransitionPoint | null {
  if (!isElement(value)) return null;
  const rect = value.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function pointOf(origin: SchemeTransitionOrigin): SchemeTransitionPoint | null {
  if (!origin || typeof origin !== 'object') return null;

  // Checked before the point: an <img> has numeric x and y
  if (isElement(origin)) return centerOf(origin);

  const value = origin as Record<string, unknown>;
  // A native MouseEvent has x and y too, so a point is one without clientX
  if (!('clientX' in value) && isFiniteNumber(value.x) && isFiniteNumber(value.y)) {
    return { x: value.x, y: value.y };
  }

  const event = origin as SchemeTransitionEventLike;
  const native =
    typeof event.nativeEvent === 'object' && event.nativeEvent !== null
      ? (event.nativeEvent as { pointerType?: unknown })
      : (event as { pointerType?: unknown });
  // A click made with Enter, Space, a screen reader or element.click() reports detail 0, no
  // pointer type and 0, 0 as its position
  const virtual = event.detail === 0 && !native.pointerType;
  const { clientX, clientY } = event;
  if (
    !virtual &&
    isFiniteNumber(clientX) &&
    isFiniteNumber(clientY) &&
    !(clientX === 0 && clientY === 0)
  ) {
    return { x: clientX, y: clientY };
  }
  // A listener on the page itself says nothing about where: useHotkeys listens on <html>
  const target = event.currentTarget;
  if (isElement(target)) {
    const page = target.ownerDocument;
    if (target === page.documentElement || target === page.body) return null;
  }
  return centerOf(target);
}

/**
 * Where the reveal starts: a point, the centre of an element, the pointer of an event (the
 * centre of its target when it has no pointer), the centre of the anchor, the centre of the
 * viewport. The first that gives a position wins.
 */
function resolveOrigin(
  origin: SchemeTransitionOrigin,
  anchor: Element | null | undefined,
  width: number,
  height: number
): SchemeTransitionPoint {
  return pointOf(origin) ?? centerOf(anchor) ?? { x: width / 2, y: height / 2 };
}

/** The scheme a stored value shows: 'auto' follows the operating system */
export function resolveScheme(value: string, win: Window | null): string {
  if (value !== 'auto') return value;
  return win?.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function prefersReducedMotion(win: Window | null) {
  return win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

function clear(html: HTMLElement) {
  ATTRIBUTES.forEach((name) => html.removeAttribute(name));
  VARIABLES.forEach((name) => html.style.removeProperty(name));
}

/**
 * Runs `apply` inside a view transition that reveals the new scheme from the origin. Falls back
 * to calling `apply` alone when there is nothing to animate: transition 'none', a value that is
 * already on screen, no View Transitions API, or reduced motion with `reducedMotion: 'instant'`;
 * behind a transition whose update is still pending, through a skipped one, to keep the order.
 */
export function runSchemeTransition(request: SchemeTransitionRequest): void {
  // The callbacks alone, so the closures below do not keep the origin event alive until the end
  const { root, apply, flush, onBegin, onSettle, onTransitionStart, onTransitionEnd } = request;
  const doc = root.ownerDocument;
  const html = doc.documentElement;
  const win = doc.defaultView;
  const current = root.getAttribute(SCHEME_ATTRIBUTE);
  const reducedMotion = request.reducedMotion ?? 'instant';

  let name = request.name || DEFAULT_TRANSITION;
  const requested = request.duration;
  let duration =
    isFiniteNumber(requested) && requested >= 0
      ? requested
      : name === 'dissolve'
        ? DEFAULT_DISSOLVE_DURATION
        : DEFAULT_DURATION;
  const easing = request.easing || DEFAULT_EASING;
  const update = () => {
    if (flush) flush(apply);
    else apply();
  };
  // A change with nothing to draw. While an earlier transition's update has not run yet, applied
  // now it would be undone by that update: it goes through the browser's queue behind it instead,
  // cuts the older reveal short and skips its own
  const applyNow = () => {
    if (!pendingUpdates.has(doc)) {
      apply();
      return;
    }
    activeRuns.delete(doc);
    clear(html);
    let queued: ViewTransition;
    try {
      queued = doc.startViewTransition(update);
    } catch {
      apply();
      return;
    }
    track(doc, queued);
    queued.skipTransition();
    queued.ready.catch(() => {});
    queued.finished.catch(() => {});
  };

  if (
    name === 'none' ||
    (request.predicted !== undefined && request.predicted === current) ||
    typeof doc.startViewTransition !== 'function'
  ) {
    applyNow();
    return;
  }
  if (prefersReducedMotion(win)) {
    if (reducedMotion === 'instant') {
      applyNow();
      return;
    }
    if (reducedMotion === 'dissolve') {
      name = 'dissolve';
      duration = Math.min(duration, REDUCED_MOTION_DISSOLVE_DURATION);
    }
  }

  const width = win ? win.innerWidth : html.clientWidth;
  const height = win ? win.innerHeight : html.clientHeight;
  const origin = resolveOrigin(request.origin, request.anchor, width, height);
  const x = clamp(origin.x, 0, width);
  const y = clamp(origin.y, 0, height);
  // From the origin to the farthest corner of the viewport: the circle covers it exactly at the end
  const radius = Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));

  const run = {};
  activeRuns.set(doc, run);
  html.removeAttribute(TO_ATTRIBUTE);
  html.setAttribute(NAME_ATTRIBUTE, name);
  html.setAttribute(SIDE_ATTRIBUTE, x >= width / 2 ? 'right' : 'left');
  html.style.setProperty('--scheme-transition-x', `${x}px`);
  html.style.setProperty('--scheme-transition-y', `${y}px`);
  html.style.setProperty('--scheme-transition-radius', `${radius}px`);
  html.style.setProperty('--scheme-transition-duration', `${duration}ms`);
  html.style.setProperty('--scheme-transition-easing', easing);
  onBegin?.();

  let applied = false;
  let settled = false;
  let revealed: SchemeTransitionScheme | null = null;

  const settle = () => {
    if (settled) return;
    settled = true;
    // A newer run owns <html> now: leave its attributes alone
    if (activeRuns.get(doc) === run) {
      activeRuns.delete(doc);
      clear(html);
    }
    if (revealed) onTransitionEnd?.(revealed);
    onSettle?.();
  };

  let transition: ViewTransition | undefined;
  try {
    transition = doc.startViewTransition(() => {
      applied = true;
      const before = root.getAttribute(SCHEME_ATTRIBUTE);
      update();
      // A layout read styles the new state now, while the page's colour transitions are still
      // switched off: styled later, they would play inside the reveal
      root.getBoundingClientRect();
      const after = root.getAttribute(SCHEME_ATTRIBUTE);
      if (after === before) {
        // A forced scheme, or a change with nothing to show
        transition?.skipTransition();
        return;
      }
      if (activeRuns.get(doc) === run) {
        revealed = after as SchemeTransitionScheme;
        html.setAttribute(TO_ATTRIBUTE, revealed);
        onTransitionStart?.(revealed);
      }
    });
  } catch {
    if (!applied) apply();
    settle();
    return;
  }

  track(doc, transition);
  // Rejects whenever the transition is skipped (a hidden tab, a forced scheme, a newer call)
  transition.ready.catch(() => {});
  transition.finished.then(settle, settle);
}
