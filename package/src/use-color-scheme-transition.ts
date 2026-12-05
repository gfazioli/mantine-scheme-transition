import { useMantineColorScheme, useMantineContext, type MantineColorScheme } from '@mantine/core';
import { useCallback, useInsertionEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  resolveScheme,
  runSchemeTransition,
  SCHEME_ATTRIBUTE,
  type SchemeTransitionName,
  type SchemeTransitionOrigin,
  type SchemeTransitionReducedMotion,
} from './engine';

export interface UseColorSchemeTransitionOptions {
  /** How the new scheme is revealed. A name the package does not know is drawn by your own CSS @default 'circle' */
  transition?: SchemeTransitionName;

  /** Duration in ms @default 500, 300 for 'dissolve' */
  duration?: number;

  /** Any CSS easing function @default 'cubic-bezier(0.4, 0, 0.2, 1)' */
  easing?: string;

  /** What happens when the user asks for reduced motion: an instant switch, a short cross-fade, or the transition anyway @default 'instant' */
  reducedMotion?: SchemeTransitionReducedMotion;

  /** Forwarded to useMantineColorScheme: keep the page's own CSS transitions during the change @default false */
  keepTransitions?: boolean;

  /** Called when a reveal starts, with the scheme being revealed. Not called for an instant switch */
  onTransitionStart?: (colorScheme: 'light' | 'dark') => void;

  /** Called when a reveal has finished or was cut short by a newer one, with the scheme it revealed */
  onTransitionEnd?: (colorScheme: 'light' | 'dark') => void;
}

export interface ColorSchemeTransitionController<T extends HTMLElement = any> {
  /** The stored value, as Mantine returns it: 'light', 'dark' or 'auto' */
  colorScheme: MantineColorScheme;

  /** Switches between light and dark. Pass the event: `onClick={toggle}` */
  toggle: (origin?: SchemeTransitionOrigin) => void;

  /** Sets a value, with the reveal when it changes what is on screen */
  setColorScheme: (value: MantineColorScheme, origin?: SchemeTransitionOrigin) => void;

  /** Mantine's clearColorScheme, with the reveal when it changes what is on screen */
  clearColorScheme: (origin?: SchemeTransitionOrigin) => void;

  /** True from the call to the end of the reveal this controller started */
  transitioning: boolean;

  /** Put it on the trigger: calls without an event start from the centre of this element */
  ref: React.RefObject<T | null>;
}

/**
 * Switches Mantine's colour scheme with a view transition that reveals the new scheme from the
 * pointer, the element you pass, or the element holding `ref`. Where the View Transitions API is
 * missing, or the user asks for reduced motion, it is Mantine's own switch and nothing else.
 *
 * @example
 * const { toggle } = useColorSchemeTransition({ transition: 'wipe' });
 * <Button onClick={toggle}>Switch scheme</Button>
 */
export function useColorSchemeTransition<T extends HTMLElement = any>(
  options: UseColorSchemeTransitionOptions = {}
): ColorSchemeTransitionController<T> {
  const mantine = useMantineColorScheme({ keepTransitions: options.keepTransitions });
  const { getRootElement } = useMantineContext();
  const ref = useRef<T | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  // The run whose end clears `transitioning`: the latest this controller started
  const runRef = useRef<object | null>(null);

  // Mantine returns new functions on every render: the stable functions below read the latest
  // ones, and the options, from a ref published after each render
  const latest = {
    options,
    setColorScheme: mantine.setColorScheme,
    clearColorScheme: mantine.clearColorScheme,
    getRootElement,
  };
  const latestRef = useRef(latest);
  useInsertionEffect(() => {
    latestRef.current = latest;
  });

  const run = useCallback(
    (
      apply: (root: HTMLElement) => void,
      origin: SchemeTransitionOrigin,
      predict?: (root: HTMLElement) => string
    ) => {
      const current = latestRef.current;
      const root = current.getRootElement?.() ?? document.documentElement;
      const { transition, duration, easing, reducedMotion } = current.options;
      const token = {};

      runSchemeTransition({
        root,
        apply: () => apply(root),
        flush: flushSync,
        predicted: predict?.(root),
        origin,
        anchor: ref.current,
        name: transition,
        duration,
        easing,
        reducedMotion,
        onTransitionStart: (colorScheme) =>
          latestRef.current.options.onTransitionStart?.(colorScheme),
        onTransitionEnd: (colorScheme) => latestRef.current.options.onTransitionEnd?.(colorScheme),
        onBegin: () => {
          runRef.current = token;
          setTransitioning(true);
        },
        onSettle: () => {
          if (runRef.current === token) {
            runRef.current = null;
            setTransitioning(false);
          }
        },
      });
    },
    []
  );

  const toggle = useCallback(
    (origin?: SchemeTransitionOrigin) =>
      // The target is read when the change is applied, so two calls in one frame toggle twice
      run(
        (root) =>
          latestRef.current.setColorScheme(
            root.getAttribute(SCHEME_ATTRIBUTE) === 'dark' ? 'light' : 'dark'
          ),
        origin
      ),
    [run]
  );

  const setColorScheme = useCallback(
    (value: MantineColorScheme, origin?: SchemeTransitionOrigin) =>
      run(
        () => latestRef.current.setColorScheme(value),
        origin,
        (root) => resolveScheme(value, root.ownerDocument.defaultView)
      ),
    [run]
  );

  const clearColorScheme = useCallback(
    (origin?: SchemeTransitionOrigin) => run(() => latestRef.current.clearColorScheme(), origin),
    [run]
  );

  return useMemo(
    () => ({
      colorScheme: mantine.colorScheme,
      toggle,
      setColorScheme,
      clearColorScheme,
      transitioning,
      ref,
    }),
    [mantine.colorScheme, toggle, setColorScheme, clearColorScheme, transitioning]
  );
}
