// Helpers shared by the test files; not exported by the package.
import { MantineProvider, type MantineProviderProps } from '@mantine/core';
import { act } from '@testing-library/react';
import React from 'react';

export interface MockTransition {
  update: () => void;
  finish: () => void;
  skipTransition: jest.Mock;
}

/**
 * Installs a fake document.startViewTransition. The browser calls the update callback later,
 * never inside startViewTransition, so the mock calls it in a microtask.
 */
export function mockViewTransitions() {
  const calls: MockTransition[] = [];
  (document as any).startViewTransition = jest.fn((update: () => void) => {
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => {
      finish = resolve;
    });
    let updated!: () => void;
    // Settles once the update has run, as in the browser
    const updateCallbackDone = new Promise<void>((resolve) => {
      updated = resolve;
    });
    const transition = {
      ready: Promise.resolve(),
      finished,
      updateCallbackDone,
      skipTransition: jest.fn(),
    };
    calls.push({ update, finish, skipTransition: transition.skipTransition });
    queueMicrotask(() => {
      try {
        update();
      } finally {
        updated();
      }
    });
    return transition;
  });
  return calls;
}

/** Lets pending microtasks (update callbacks, finished handlers) run inside act */
export async function flush() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

/** Mocks matchMedia: every query in `matching` matches */
export function mockMatchMedia(matching: string[] = []) {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: matching.includes(query),
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
}

export function mockRect(
  element: Element,
  left: number,
  top: number,
  width: number,
  height: number
) {
  jest.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    left,
    top,
    width,
    height,
    x: left,
    y: top,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect);
}

export const html = () => document.documentElement;
export const scheme = () => html().getAttribute('data-mantine-color-scheme');
export const variable = (name: string) => html().style.getPropertyValue(name);

/** The origin the engine wrote, as [x, y] */
export const origin = () => [variable('--scheme-transition-x'), variable('--scheme-transition-y')];

/** Every attribute and variable the engine may leave on <html> */
export function transitionTraces() {
  const attributes = Array.from(html().attributes)
    .map((attribute) => attribute.name)
    .filter((name) => name.startsWith('data-scheme-transition'));
  const variables = Array.from(html().style).filter((name) =>
    name.startsWith('--scheme-transition')
  );
  return [...attributes, ...variables];
}

/** Puts the document back as a fresh page would be */
export function resetDocument() {
  delete (document as any).startViewTransition;
  localStorage.clear();
  Array.from(html().attributes)
    .map((attribute) => attribute.name)
    .filter((name) => name.startsWith('data-'))
    .forEach((name) => html().removeAttribute(name));
  html().removeAttribute('style');
  document.head
    .querySelectorAll('[data-mantine-disable-transition]')
    .forEach((element) => element.remove());
  mockMatchMedia();
}

export function createWrapper(providerProps: Omit<MantineProviderProps, 'children'> = {}) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <MantineProvider env="test" {...providerProps}>
        {children}
      </MantineProvider>
    );
  };
}
