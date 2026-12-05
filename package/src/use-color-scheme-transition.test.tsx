import { MantineProvider, type MantineColorSchemeManager } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import { act, renderHook } from '@testing-library/react';
import React from 'react';
// The Node build: the browser one needs MessageChannel, which jsdom lacks
import { renderToString } from 'react-dom/server.node';
import { SchemeToggle } from './SchemeToggle';
import {
  createWrapper,
  flush,
  html,
  mockMatchMedia,
  mockRect,
  mockViewTransitions,
  origin,
  resetDocument,
  scheme,
  transitionTraces,
  variable,
} from './test-utils';
import {
  useColorSchemeTransition,
  type UseColorSchemeTransitionOptions,
} from './use-color-scheme-transition';

function setup(
  options: UseColorSchemeTransitionOptions = {},
  providerProps: Parameters<typeof createWrapper>[0] = {}
) {
  return renderHook((props: UseColorSchemeTransitionOptions) => useColorSchemeTransition(props), {
    initialProps: options,
    wrapper: createWrapper(providerProps),
  });
}

function element(left: number, top: number, width: number, height: number) {
  const node = document.createElement('button');
  document.body.appendChild(node);
  mockRect(node, left, top, width, height);
  return node;
}

beforeEach(() => {
  resetDocument();
});

afterEach(() => {
  jest.restoreAllMocks();
  document.body.innerHTML = '';
  resetDocument();
});

describe('useColorSchemeTransition without the View Transitions API', () => {
  it('switches at once and leaves nothing on <html>', () => {
    const { result } = setup();
    expect(scheme()).toBe('light');

    act(() => result.current.toggle());
    expect(scheme()).toBe('dark');
    expect(transitionTraces()).toEqual([]);
    expect(result.current.transitioning).toBe(false);

    act(() => result.current.toggle({ clientX: 10, clientY: 10 }));
    expect(scheme()).toBe('light');
    expect(transitionTraces()).toEqual([]);
  });

  it('returns the stored value', () => {
    const { result } = setup();
    expect(result.current.colorScheme).toBe('light');
    act(() => result.current.setColorScheme('auto'));
    expect(result.current.colorScheme).toBe('auto');
  });
});

describe('useColorSchemeTransition with the View Transitions API', () => {
  it('sets the attributes and variables before the change and cleans them at the end', async () => {
    const calls = mockViewTransitions();
    const { result } = setup();

    act(() => result.current.toggle({ clientX: 1000, clientY: 20 }));
    expect(document.startViewTransition).toHaveBeenCalledTimes(1);
    // Before the update callback: the old state, with our attributes
    expect(scheme()).toBe('light');
    expect(html()).toHaveAttribute('data-scheme-transition', 'circle');
    expect(html()).toHaveAttribute('data-scheme-transition-side', 'right');
    expect(html()).not.toHaveAttribute('data-scheme-transition-to');
    expect(variable('--scheme-transition-x')).toBe('1000px');
    expect(variable('--scheme-transition-y')).toBe('20px');
    expect(variable('--scheme-transition-radius')).toBe('1249px');
    expect(variable('--scheme-transition-duration')).toBe('500ms');
    expect(variable('--scheme-transition-easing')).toBe('cubic-bezier(0.4, 0, 0.2, 1)');
    expect(result.current.transitioning).toBe(true);

    await flush();
    expect(scheme()).toBe('dark');
    expect(html()).toHaveAttribute('data-scheme-transition-to', 'dark');
    expect(result.current.transitioning).toBe(true);
    // Three attributes and five variables, so the empty list below means they were removed
    expect(transitionTraces()).toHaveLength(8);

    calls[0].finish();
    await flush();
    expect(transitionTraces()).toEqual([]);
    expect(result.current.transitioning).toBe(false);
  });

  it('reveals the way back to light the same way', async () => {
    const calls = mockViewTransitions();
    const { result } = setup({}, { defaultColorScheme: 'dark' });
    expect(scheme()).toBe('dark');

    act(() => result.current.toggle());
    await flush();
    expect(scheme()).toBe('light');
    expect(html()).toHaveAttribute('data-scheme-transition-to', 'light');
    calls[0].finish();
    await flush();
    expect(transitionTraces()).toEqual([]);
  });

  it('animates setColorScheme and clearColorScheme when they change what is on screen', async () => {
    const calls = mockViewTransitions();
    const { result } = setup();

    act(() => result.current.setColorScheme('dark'));
    await flush();
    expect(scheme()).toBe('dark');
    expect(calls).toHaveLength(1);

    // The default scheme is not in the context, so clearColorScheme always tries
    act(() => result.current.clearColorScheme());
    await flush();
    expect(scheme()).toBe('light');
    expect(calls).toHaveLength(2);

    calls.forEach((call) => call.finish());
    await flush();
    expect(transitionTraces()).toEqual([]);
  });
});

describe('the origin', () => {
  it('uses the pointer of an event', async () => {
    mockViewTransitions();
    const { result } = setup();
    act(() => result.current.toggle({ clientX: 1000, clientY: 20 }));
    expect(origin()).toEqual(['1000px', '20px']);
    expect(variable('--scheme-transition-radius')).toBe('1249px');
    await flush();
  });

  it('uses the centre of the target of a click with no pointer (keyboard, screen reader)', async () => {
    mockViewTransitions();
    const { result } = setup();
    const button = element(100, 10, 40, 20);
    act(() =>
      result.current.toggle({
        detail: 0,
        clientX: 0,
        clientY: 0,
        currentTarget: button,
        nativeEvent: { pointerType: '' },
      })
    );
    expect(origin()).toEqual(['120px', '20px']);
    await flush();
  });

  it('uses the centre of the ref element when there is no event, or the event has no position', async () => {
    mockViewTransitions();
    const { result } = setup();
    result.current.ref.current = element(900, 12, 34, 34);

    act(() => result.current.toggle());
    expect(origin()).toEqual(['917px', '29px']);

    // A KeyboardEvent that was never dispatched has no currentTarget (a point first, so the
    // assertion sees the variable change)
    act(() => result.current.toggle({ x: 1, y: 1 }));
    expect(variable('--scheme-transition-x')).toBe('1px');
    act(() => result.current.toggle(new KeyboardEvent('keydown', { key: 'j' })));
    expect(variable('--scheme-transition-x')).toBe('917px');
    await flush();
  });

  it('starts a hotkey from the ref element: useHotkeys listens on <html>, which is no origin', async () => {
    mockViewTransitions();
    mockRect(document.documentElement, 0, 0, 1024, 3000);
    const { result } = renderHook(
      () => {
        const controller = useColorSchemeTransition();
        useHotkeys([['mod + J', controller.toggle]]);
        return controller;
      },
      { wrapper: createWrapper() }
    );
    result.current.ref.current = element(900, 12, 34, 34);

    act(() => {
      document.documentElement.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'j', code: 'KeyJ', ctrlKey: true, bubbles: true })
      );
    });
    expect(origin()).toEqual(['917px', '29px']);
    await flush();
    expect(scheme()).toBe('dark');
  });

  it('uses the centre of the viewport with no event and no ref', async () => {
    mockViewTransitions();
    const { result } = setup();
    act(() => result.current.toggle());
    expect(origin()).toEqual(['512px', '384px']);
    expect(variable('--scheme-transition-radius')).toBe('640px');
    await flush();
  });

  it('takes a point or an element', async () => {
    mockViewTransitions();
    const { result } = setup();

    act(() => result.current.toggle({ x: 30, y: 40 }));
    expect(origin()).toEqual(['30px', '40px']);

    act(() => result.current.toggle(element(200, 300, 100, 50)));
    expect(origin()).toEqual(['250px', '325px']);
    await flush();
  });

  it('skips an element with no box and clamps a point outside the viewport', async () => {
    mockViewTransitions();
    const { result } = setup();

    act(() => result.current.toggle(element(0, 0, 0, 0)));
    expect(origin()).toEqual(['512px', '384px']);

    act(() => result.current.toggle({ x: -50, y: 5000 }));
    expect(origin()).toEqual(['0px', '768px']);
    await flush();
  });

  it('names the half of the viewport the origin is in', async () => {
    mockViewTransitions();
    const { result } = setup();
    act(() => result.current.toggle({ x: 512, y: 0 }));
    expect(html()).toHaveAttribute('data-scheme-transition-side', 'right');
    act(() => result.current.toggle({ x: 511.5, y: 0 }));
    expect(html()).toHaveAttribute('data-scheme-transition-side', 'left');
    await flush();
  });
});

describe('duration, easing and the transition name', () => {
  it('defaults to 500 ms, 300 ms for dissolve, and the default easing; props override both', async () => {
    mockViewTransitions();
    const { result, rerender } = setup();

    act(() => result.current.toggle());
    expect(variable('--scheme-transition-duration')).toBe('500ms');
    expect(variable('--scheme-transition-easing')).toBe('cubic-bezier(0.4, 0, 0.2, 1)');

    rerender({ transition: 'dissolve' });
    act(() => result.current.toggle());
    expect(html()).toHaveAttribute('data-scheme-transition', 'dissolve');
    expect(variable('--scheme-transition-duration')).toBe('300ms');

    rerender({ transition: 'curtain', duration: 800, easing: 'linear' });
    act(() => result.current.toggle());
    expect(html()).toHaveAttribute('data-scheme-transition', 'curtain');
    expect(variable('--scheme-transition-duration')).toBe('800ms');
    expect(variable('--scheme-transition-easing')).toBe('linear');
    await flush();
  });

  it('writes a name it does not know as it is, for the user CSS', async () => {
    mockViewTransitions();
    const { result } = setup({ transition: 'diamond' });
    act(() => result.current.toggle());
    expect(html()).toHaveAttribute('data-scheme-transition', 'diamond');
    await flush();
  });

  it("switches at once with transition 'none'", () => {
    mockViewTransitions();
    const { result } = setup({ transition: 'none' });
    act(() => result.current.toggle());
    expect(document.startViewTransition).not.toHaveBeenCalled();
    expect(scheme()).toBe('dark');
    expect(transitionTraces()).toEqual([]);
  });
});

describe('reduced motion', () => {
  const reduce = '(prefers-reduced-motion: reduce)';

  it("switches at once with 'instant', the default", () => {
    mockViewTransitions();
    mockMatchMedia([reduce]);
    const { result } = setup();
    act(() => result.current.toggle());
    expect(document.startViewTransition).not.toHaveBeenCalled();
    expect(scheme()).toBe('dark');
    expect(transitionTraces()).toEqual([]);
  });

  it("cross-fades for 200 ms at most with 'dissolve'", async () => {
    mockViewTransitions();
    mockMatchMedia([reduce]);
    const { result } = setup({ reducedMotion: 'dissolve', transition: 'wipe' });
    act(() => result.current.toggle());
    expect(document.startViewTransition).toHaveBeenCalledTimes(1);
    expect(html()).toHaveAttribute('data-scheme-transition', 'dissolve');
    expect(variable('--scheme-transition-duration')).toBe('200ms');
    await flush();
  });

  it("runs the requested transition with 'animate'", async () => {
    mockViewTransitions();
    mockMatchMedia([reduce]);
    const { result } = setup({ reducedMotion: 'animate', transition: 'wipe' });
    act(() => result.current.toggle());
    expect(html()).toHaveAttribute('data-scheme-transition', 'wipe');
    expect(variable('--scheme-transition-duration')).toBe('500ms');
    await flush();
  });
});

describe('values that change nothing on screen', () => {
  function createManager(initial: 'light' | 'dark' | 'auto'): MantineColorSchemeManager {
    return {
      get: () => initial,
      set: jest.fn(),
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
      clear: jest.fn(),
    };
  }

  it('calls Mantine without a transition when the value is already on screen', () => {
    mockViewTransitions();
    const manager = createManager('auto');
    const { result } = setup({}, { colorSchemeManager: manager });
    expect(scheme()).toBe('light');

    // auto resolves to light here: the stored value changes, the screen does not
    act(() => result.current.setColorScheme('light'));
    expect(document.startViewTransition).not.toHaveBeenCalled();
    expect(manager.set).toHaveBeenCalledTimes(1);
    expect(manager.set).toHaveBeenCalledWith('light');
    expect(result.current.colorScheme).toBe('light');
  });

  it("predicts 'auto' from the operating system", () => {
    mockViewTransitions();
    mockMatchMedia(['(prefers-color-scheme: dark)']);
    const { result } = setup({}, { defaultColorScheme: 'dark' });
    act(() => result.current.setColorScheme('auto'));
    expect(document.startViewTransition).not.toHaveBeenCalled();
    expect(scheme()).toBe('dark');
  });

  it('skips the transition under forceColorScheme and leaves <html> clean', async () => {
    const calls = mockViewTransitions();
    const onTransitionStart = jest.fn();
    const onTransitionEnd = jest.fn();
    const { result } = setup({ onTransitionStart, onTransitionEnd }, { forceColorScheme: 'light' });

    act(() => result.current.toggle());
    await flush();
    expect(calls[0].skipTransition).toHaveBeenCalledTimes(1);
    expect(scheme()).toBe('light');
    expect(html()).not.toHaveAttribute('data-scheme-transition-to');

    calls[0].finish();
    await flush();
    expect(transitionTraces()).toEqual([]);
    expect(result.current.transitioning).toBe(false);
    expect(onTransitionStart).not.toHaveBeenCalled();
    expect(onTransitionEnd).not.toHaveBeenCalled();
  });
});

describe('concurrent activations', () => {
  it('lets the latest call own <html>', async () => {
    const calls = mockViewTransitions();
    const { result } = setup();

    act(() => result.current.toggle({ x: 100, y: 100 }));
    await flush();
    expect(scheme()).toBe('dark');

    act(() => result.current.toggle({ x: 900, y: 100 }));
    await flush();
    expect(scheme()).toBe('light');
    expect(html()).toHaveAttribute('data-scheme-transition-to', 'light');

    // The first run ends: the second keeps its attributes and its variables
    calls[0].finish();
    await flush();
    expect(html()).toHaveAttribute('data-scheme-transition', 'circle');
    expect(html()).toHaveAttribute('data-scheme-transition-to', 'light');
    expect(variable('--scheme-transition-x')).toBe('900px');
    expect(result.current.transitioning).toBe(true);

    calls[1].finish();
    await flush();
    expect(transitionTraces()).toEqual([]);
    expect(result.current.transitioning).toBe(false);
  });

  it('toggles twice when called twice in one tick', async () => {
    const calls = mockViewTransitions();
    const { result } = setup();

    act(() => {
      result.current.toggle();
      result.current.toggle();
    });
    await flush();
    expect(calls).toHaveLength(2);
    expect(scheme()).toBe('light');

    calls.forEach((call) => call.finish());
    await flush();
    expect(transitionTraces()).toEqual([]);
  });

  it('keeps the latest choice when it is the scheme on screen before the first update runs', async () => {
    const calls = mockViewTransitions();
    const { result } = setup();

    act(() => {
      result.current.setColorScheme('dark');
      // Still light on screen: applied at once, the first update would undo it
      result.current.setColorScheme('light');
    });
    await flush();
    expect(calls).toHaveLength(2);
    expect(calls[1].skipTransition).toHaveBeenCalled();
    expect(scheme()).toBe('light');
    expect(transitionTraces()).toEqual([]);

    calls.forEach((call) => call.finish());
    await flush();
    expect(scheme()).toBe('light');
    expect(transitionTraces()).toEqual([]);
  });

  it('keeps the newest of three choices made before the first update runs', async () => {
    const calls = mockViewTransitions();
    const { result } = setup();

    act(() => {
      result.current.setColorScheme('dark');
      result.current.setColorScheme('light');
      result.current.setColorScheme('dark');
    });
    await flush();
    expect(scheme()).toBe('dark');
    expect(html()).toHaveAttribute('data-scheme-transition-to', 'dark');

    calls.forEach((call) => call.finish());
    await flush();
    expect(scheme()).toBe('dark');
    expect(transitionTraces()).toEqual([]);
  });

  it('cuts a pending reveal short for a newer change that draws nothing', async () => {
    const calls = mockViewTransitions();
    const wrapper = createWrapper();
    const onTransitionStart = jest.fn();
    const animated = renderHook(() => useColorSchemeTransition({ onTransitionStart }), {
      wrapper,
    });
    const instant = renderHook(() => useColorSchemeTransition({ transition: 'none' }), {
      wrapper,
    });

    act(() => {
      animated.result.current.setColorScheme('dark');
      instant.result.current.setColorScheme('dark');
    });
    await flush();
    expect(scheme()).toBe('dark');
    expect(calls).toHaveLength(2);
    expect(calls[1].skipTransition).toHaveBeenCalled();
    expect(onTransitionStart).not.toHaveBeenCalled();
    expect(transitionTraces()).toEqual([]);

    calls.forEach((call) => call.finish());
    await flush();
    expect(transitionTraces()).toEqual([]);
    expect(animated.result.current.transitioning).toBe(false);
  });

  it('agrees across two hook instances on who owns <html>', async () => {
    const calls = mockViewTransitions();
    const wrapper = createWrapper();
    const first = renderHook(() => useColorSchemeTransition({ transition: 'wipe' }), { wrapper });
    const second = renderHook(() => useColorSchemeTransition({ transition: 'curtain' }), {
      wrapper,
    });

    act(() => first.result.current.toggle());
    act(() => second.result.current.toggle());
    await flush();
    expect(html()).toHaveAttribute('data-scheme-transition', 'curtain');

    calls[0].finish();
    await flush();
    expect(html()).toHaveAttribute('data-scheme-transition', 'curtain');
    // `transitioning` belongs to the controller whose run ended
    expect(first.result.current.transitioning).toBe(false);
    expect(second.result.current.transitioning).toBe(true);

    calls[1].finish();
    await flush();
    expect(transitionTraces()).toEqual([]);
    expect(second.result.current.transitioning).toBe(false);
  });
});

describe('keepTransitions', () => {
  const disableStyle = () => document.head.querySelector('style[data-mantine-disable-transition]');

  it("adds Mantine's no-transition style by default", () => {
    const { result } = setup();
    act(() => result.current.toggle());
    expect(disableStyle()).not.toBeNull();
  });

  it('keeps the page transitions with keepTransitions', () => {
    const { result } = setup({ keepTransitions: true });
    act(() => result.current.toggle());
    expect(disableStyle()).toBeNull();
  });
});

describe('callbacks', () => {
  it('calls onTransitionStart and onTransitionEnd once each, with the revealed scheme', async () => {
    const calls = mockViewTransitions();
    const onTransitionStart = jest.fn();
    const onTransitionEnd = jest.fn();
    const { result } = setup({ onTransitionStart, onTransitionEnd });

    act(() => result.current.toggle());
    expect(onTransitionStart).not.toHaveBeenCalled();
    await flush();
    expect(onTransitionStart).toHaveBeenCalledTimes(1);
    expect(onTransitionStart).toHaveBeenCalledWith('dark');
    expect(onTransitionEnd).not.toHaveBeenCalled();

    calls[0].finish();
    await flush();
    expect(onTransitionStart).toHaveBeenCalledTimes(1);
    expect(onTransitionEnd).toHaveBeenCalledTimes(1);
    expect(onTransitionEnd).toHaveBeenCalledWith('dark');
  });

  it('calls neither on an instant switch', () => {
    const onTransitionStart = jest.fn();
    const onTransitionEnd = jest.fn();
    const { result } = setup({ onTransitionStart, onTransitionEnd });
    act(() => result.current.toggle());
    expect(onTransitionStart).not.toHaveBeenCalled();
    expect(onTransitionEnd).not.toHaveBeenCalled();
  });

  it('ends a run cut short by a newer one', async () => {
    const calls = mockViewTransitions();
    const onTransitionEnd = jest.fn();
    const { result } = setup({ onTransitionEnd });

    act(() => result.current.toggle());
    await flush();
    act(() => result.current.toggle());
    await flush();
    calls[0].finish();
    await flush();
    expect(onTransitionEnd).toHaveBeenCalledTimes(1);
    expect(onTransitionEnd).toHaveBeenLastCalledWith('dark');

    calls[1].finish();
    await flush();
    expect(onTransitionEnd).toHaveBeenCalledTimes(2);
    expect(onTransitionEnd).toHaveBeenLastCalledWith('light');
  });
});

describe('failures', () => {
  it('still switches when startViewTransition throws', () => {
    (document as any).startViewTransition = jest.fn(() => {
      throw new Error('InvalidStateError');
    });
    const { result } = setup();
    act(() => result.current.toggle());
    expect(scheme()).toBe('dark');
    expect(transitionTraces()).toEqual([]);
    expect(result.current.transitioning).toBe(false);
  });
});

describe('identity and server rendering', () => {
  it('keeps toggle, setColorScheme, clearColorScheme and ref across renders', () => {
    const { result, rerender } = setup({ transition: 'wipe' });
    const first = result.current;
    rerender({ transition: 'curtain', duration: 900 });
    expect(result.current.toggle).toBe(first.toggle);
    expect(result.current.setColorScheme).toBe(first.setColorScheme);
    expect(result.current.clearColorScheme).toBe(first.clearColorScheme);
    expect(result.current.ref).toBe(first.ref);
  });

  it('uses the options of the latest render', async () => {
    mockViewTransitions();
    const { result, rerender } = setup({ transition: 'wipe' });
    const toggle = result.current.toggle;
    rerender({ transition: 'curtain' });
    act(() => toggle());
    expect(html()).toHaveAttribute('data-scheme-transition', 'curtain');
    await flush();
  });

  it('renders on the server, with both icons', () => {
    function App() {
      const controller = useColorSchemeTransition();
      return (
        <>
          <SchemeToggle controller={controller} />
          <SchemeToggle.Icon />
        </>
      );
    }
    let markup = '';
    expect(() => {
      markup = renderToString(
        <MantineProvider>
          <App />
        </MantineProvider>
      );
    }).not.toThrow();
    expect(markup).toContain('aria-label="Toggle color scheme"');
    expect(markup.match(/mantine-SchemeToggleIcon-light/g)).toHaveLength(2);
    expect(markup.match(/mantine-SchemeToggleIcon-dark/g)).toHaveLength(2);
    expect(markup.match(/<svg/g)).toHaveLength(4);
  });
});
