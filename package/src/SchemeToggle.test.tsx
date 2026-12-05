import { render, tests } from '@mantine-tests/core';
import { fireEvent } from '@testing-library/react';
import React from 'react';
import { SchemeToggle } from './SchemeToggle';
import { SchemeToggleIcon } from './SchemeToggleIcon';
import {
  flush,
  html,
  mockRect,
  mockViewTransitions,
  resetDocument,
  scheme,
  transitionTraces,
  variable,
} from './test-utils';
import {
  useColorSchemeTransition,
  type ColorSchemeTransitionController,
} from './use-color-scheme-transition';

beforeEach(() => {
  resetDocument();
});

afterEach(() => {
  jest.restoreAllMocks();
  resetDocument();
});

const button = (container: HTMLElement) => container.querySelector('button')!;

describe('SchemeToggle', () => {
  tests.axe([<SchemeToggle key="default" />, <SchemeToggle key="label" aria-label="Tema" />]);

  it('renders a button with the default label', () => {
    const { container } = render(<SchemeToggle />);
    expect(button(container)).toHaveAttribute('type', 'button');
    expect(button(container)).toHaveAttribute('aria-label', 'Toggle color scheme');
  });

  it('takes a custom label', () => {
    const { container } = render(<SchemeToggle aria-label="Cambia tema" />);
    expect(button(container)).toHaveAttribute('aria-label', 'Cambia tema');
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<SchemeToggle ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('renders both icons in a hidden wrapper', () => {
    const { container } = render(<SchemeToggle />);
    const icon = container.querySelector('.mantine-SchemeToggleIcon-root')!;
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon.querySelector('.mantine-SchemeToggleIcon-light svg')).not.toBeNull();
    expect(icon.querySelector('.mantine-SchemeToggleIcon-dark svg')).not.toBeNull();
  });

  it('replaces the icons with lightIcon and darkIcon, and the pair with children', () => {
    const { container, rerender } = render(
      <SchemeToggle lightIcon={<i data-testid="sun" />} darkIcon={<i data-testid="moon" />} />
    );
    expect(
      container.querySelector('.mantine-SchemeToggleIcon-light [data-testid="sun"]')
    ).not.toBeNull();
    expect(
      container.querySelector('.mantine-SchemeToggleIcon-dark [data-testid="moon"]')
    ).not.toBeNull();
    expect(container.querySelectorAll('svg')).toHaveLength(0);

    rerender(<SchemeToggle>Theme</SchemeToggle>);
    expect(container.querySelector('.mantine-SchemeToggleIcon-root')).toBeNull();
    expect(button(container)).toHaveTextContent('Theme');
  });

  it('toggles on click', () => {
    const { container } = render(<SchemeToggle />);
    expect(scheme()).toBe('light');
    fireEvent.click(button(container));
    expect(scheme()).toBe('dark');
    fireEvent.click(button(container));
    expect(scheme()).toBe('light');
  });

  it('runs onClick first; preventDefault stops the toggle', () => {
    const order: string[] = [];
    const { container, rerender } = render(<SchemeToggle onClick={() => order.push('onClick')} />);
    fireEvent.click(button(container));
    expect(order).toEqual(['onClick']);
    expect(scheme()).toBe('dark');

    rerender(<SchemeToggle onClick={(event) => event.preventDefault()} />);
    fireEvent.click(button(container));
    expect(scheme()).toBe('dark');
  });

  it('does not toggle when disabled', () => {
    const { container } = render(<SchemeToggle disabled />);
    expect(button(container)).toBeDisabled();
    fireEvent.click(button(container));
    expect(scheme()).toBe('light');
  });

  it('starts the reveal at the pointer of the click', async () => {
    const calls = mockViewTransitions();
    const { container } = render(<SchemeToggle transition="wipe" duration={700} />);
    fireEvent.click(button(container), { clientX: 990, clientY: 18, detail: 1 });
    expect(html()).toHaveAttribute('data-scheme-transition', 'wipe');
    expect(variable('--scheme-transition-x')).toBe('990px');
    expect(variable('--scheme-transition-duration')).toBe('700ms');
    await flush();
    calls[0].finish();
    await flush();
    expect(transitionTraces()).toEqual([]);
  });

  it('starts from the centre of the button for a keyboard click', async () => {
    mockViewTransitions();
    const { container } = render(<SchemeToggle />);
    mockRect(button(container), 950, 13, 34, 34);
    // What Enter and Space produce: detail 0 and no position
    fireEvent.click(button(container), { detail: 0, clientX: 0, clientY: 0 });
    expect([variable('--scheme-transition-x'), variable('--scheme-transition-y')]).toEqual([
      '967px',
      '30px',
    ]);
    await flush();
  });

  it('sets data-transitioning while its reveal runs', async () => {
    const calls = mockViewTransitions();
    const { container } = render(<SchemeToggle />);
    expect(button(container)).not.toHaveAttribute('data-transitioning');
    fireEvent.click(button(container));
    expect(button(container)).toHaveAttribute('data-transitioning', 'true');
    await flush();
    calls[0].finish();
    await flush();
    expect(button(container)).not.toHaveAttribute('data-transitioning');
  });
});

describe('SchemeToggle with a controller', () => {
  function fakeController(): ColorSchemeTransitionController {
    return {
      colorScheme: 'light',
      toggle: jest.fn(),
      setColorScheme: jest.fn(),
      clearColorScheme: jest.fn(),
      transitioning: false,
      ref: React.createRef<HTMLElement>(),
    };
  }

  it("calls the controller's toggle with the click event and registers the button as its ref", () => {
    const controller = fakeController();
    const { container } = render(<SchemeToggle controller={controller} />);
    expect(controller.ref.current).toBe(button(container));
    fireEvent.click(button(container));
    expect(controller.toggle).toHaveBeenCalledTimes(1);
    expect((controller.toggle as jest.Mock).mock.calls[0][0]).toMatchObject({ type: 'click' });
    expect(scheme()).toBe('light');
  });

  it('keeps the ref forwarded to the component too', () => {
    const controller = fakeController();
    const ref = React.createRef<HTMLButtonElement>();
    const { container } = render(<SchemeToggle controller={controller} ref={ref} />);
    expect(ref.current).toBe(button(container));
    expect(controller.ref.current).toBe(button(container));
  });

  it("ignores the component's own transition props", async () => {
    mockViewTransitions();
    function Demo() {
      const controller = useColorSchemeTransition({ transition: 'curtain' });
      return <SchemeToggle controller={controller} transition="wipe" duration={900} />;
    }
    const { container } = render(<Demo />);
    fireEvent.click(button(container));
    expect(html()).toHaveAttribute('data-scheme-transition', 'curtain');
    expect(variable('--scheme-transition-duration')).toBe('500ms');
    await flush();
  });
});

describe('SchemeToggle Styles API', () => {
  it('has the static classes of its parts', () => {
    const { container } = render(<SchemeToggle />);
    expect(button(container)).toHaveClass('mantine-SchemeToggle-root');
    expect(button(container)).toHaveClass('mantine-ActionIcon-root');
    expect(container.querySelector('.mantine-SchemeToggleIcon-root')).not.toBeNull();
    expect(container.querySelector('.mantine-SchemeToggleIcon-light')).not.toBeNull();
    expect(container.querySelector('.mantine-SchemeToggleIcon-dark')).not.toBeNull();
  });

  it('exposes SchemeToggle.Icon and both display names', () => {
    expect(SchemeToggle.Icon).toBe(SchemeToggleIcon);
    expect(SchemeToggle.displayName).toBe('SchemeToggle');
    expect(SchemeToggleIcon.displayName).toBe('SchemeToggleIcon');
  });

  it('passes classNames and styles to the parts', () => {
    const { container } = render(
      <SchemeToggle
        classNames={{ root: 'my-root' }}
        styles={{ root: { outlineColor: 'red' } }}
        iconProps={{
          classNames: { light: 'my-light', dark: 'my-dark' },
          styles: { root: { opacity: 0.5 } },
        }}
      />
    );
    expect(button(container)).toHaveClass('my-root');
    expect(button(container)).toHaveStyle({ outlineColor: 'red' });
    expect(container.querySelector('.mantine-SchemeToggleIcon-light')).toHaveClass('my-light');
    expect(container.querySelector('.mantine-SchemeToggleIcon-dark')).toHaveClass('my-dark');
    expect(container.querySelector('.mantine-SchemeToggleIcon-root')).toHaveStyle({
      opacity: '0.5',
    });
  });

  it('takes defaultProps from the theme', async () => {
    mockViewTransitions();
    const { container } = render(<SchemeToggle />, {
      components: {
        SchemeToggle: SchemeToggle.extend({
          defaultProps: { transition: 'wipe', variant: 'light' },
        }),
      },
    });
    expect(button(container)).toHaveAttribute('data-variant', 'light');
    fireEvent.click(button(container));
    expect(html()).toHaveAttribute('data-scheme-transition', 'wipe');
    await flush();
  });

  it('keeps the ActionIcon props', () => {
    const { container } = render(
      <SchemeToggle variant="filled" color="grape" radius="xl" loading />
    );
    expect(button(container)).toHaveAttribute('data-variant', 'filled');
    expect(button(container)).toHaveAttribute('data-loading', 'true');
    expect(button(container)).toBeDisabled();
  });
});

describe('SchemeToggle size', () => {
  it('passes a plain size to ActionIcon, with no style tag', () => {
    const { container } = render(<SchemeToggle />);
    expect(button(container)).toHaveAttribute('data-size', 'lg');
    expect(container.querySelector('style[data-mantine-styles="inline"]')).toBeNull();

    const { container: other } = render(<SchemeToggle size={40} />);
    expect(button(other).style.getPropertyValue('--ai-size')).toBe(
      'calc(2.5rem * var(--mantine-scale))'
    );
  });

  it('writes a responsive size as media variables', () => {
    const { container } = render(<SchemeToggle size={{ base: 'md', sm: 'xl', lg: 60 }} />);
    const style = container.querySelector('style[data-mantine-styles="inline"]')!;
    expect(style).not.toBeNull();
    const css = style.textContent!.replace(/\s+/g, '');
    const selector = css.slice(0, css.indexOf('{'));
    // The rule targets the button itself
    expect(button(container)).toHaveClass(selector.slice(1));
    expect(css).toContain(`${selector}{--scheme-toggle-size:var(--ai-size-md);}`);
    expect(css).toContain(
      `@media(min-width:48em){${selector}{--scheme-toggle-size:var(--ai-size-xl);}}`
    );
    expect(css).toContain(
      `@media(min-width:75em){${selector}{--scheme-toggle-size:calc(3.75rem*var(--mantine-scale));}}`
    );
    expect(button(container).style.getPropertyValue('--ai-size')).toBe('var(--scheme-toggle-size)');
    expect(button(container)).not.toHaveAttribute('data-size');
  });

  it('keeps the default size below the first breakpoint when the object has no base', () => {
    const { container } = render(<SchemeToggle size={{ md: 'input-sm' }} />);
    const css = container
      .querySelector('style[data-mantine-styles="inline"]')!
      .textContent!.replace(/\s+/g, '');
    expect(css).toMatch(/^\.[^{]+\{--scheme-toggle-size:var\(--ai-size-lg\);\}/);
    expect(css).toContain('@media(min-width:62em)');
    expect(css).toContain('--scheme-toggle-size:var(--ai-size-input-sm);');
  });
});

describe('SchemeToggle.Icon', () => {
  it('renders on its own, with a size in rem', () => {
    const { container } = render(<SchemeToggle.Icon size={22} />);
    const root = container.querySelector('.mantine-SchemeToggleIcon-root') as HTMLElement;
    expect(root.tagName).toBe('SPAN');
    expect(root).toHaveAttribute('data-animated', 'true');
    expect(root.style.getPropertyValue('--scheme-toggle-icon-size')).toBe(
      'calc(1.375rem * var(--mantine-scale))'
    );
  });

  it('sets no size variable when none is given, and drops data-animated when not animated', () => {
    const { container } = render(<SchemeToggleIcon animated={false} />);
    const root = container.querySelector('.mantine-SchemeToggleIcon-root') as HTMLElement;
    expect(root.style.getPropertyValue('--scheme-toggle-icon-size')).toBe('');
    expect(root).not.toHaveAttribute('data-animated');
  });

  it('takes its own icons', () => {
    const { container } = render(<SchemeToggleIcon lightIcon={<b>L</b>} darkIcon={<b>D</b>} />);
    expect(container.querySelector('.mantine-SchemeToggleIcon-light')).toHaveTextContent('L');
    expect(container.querySelector('.mantine-SchemeToggleIcon-dark')).toHaveTextContent('D');
  });
});
