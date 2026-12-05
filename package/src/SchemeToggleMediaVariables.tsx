import {
  filterProps,
  getBaseValue,
  getSortedBreakpoints,
  InlineStyles,
  keys,
  rem,
  useMantineTheme,
  type MantineBreakpoint,
  type StyleProp,
} from '@mantine/core';
import React from 'react';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];

/** ActionIcon's scale for a size name, rem for a number, any other string as it is */
export function toSchemeToggleSize(value: unknown): string | undefined {
  if (typeof value === 'number') {
    return rem(value);
  }
  if (typeof value !== 'string' || value === '') {
    return undefined;
  }
  const name = value.startsWith('input-') ? value.slice(6) : value;
  return SIZES.includes(name) ? `var(--ai-size-${value})` : value;
}

interface SchemeToggleMediaVariablesProps {
  size: StyleProp<string | number>;
  selector: string;
}

/** Writes --scheme-toggle-size at base and at each breakpoint of a responsive size */
export function SchemeToggleMediaVariables({ size, selector }: SchemeToggleMediaVariablesProps) {
  const theme = useMantineTheme();
  const values = (typeof size === 'object' && size !== null ? size : {}) as Record<string, unknown>;

  // Without a base value the button keeps the component's default size below the first breakpoint
  const baseStyles: Record<string, string | undefined> = filterProps({
    '--scheme-toggle-size': toSchemeToggleSize(getBaseValue(size) ?? 'lg'),
  });

  const queries = keys(theme.breakpoints).reduce<Record<string, Record<string, string>>>(
    (acc, breakpoint) => {
      const value = toSchemeToggleSize(values[breakpoint]);
      if (value) acc[breakpoint] = { '--scheme-toggle-size': value };
      return acc;
    },
    {}
  );

  const media = getSortedBreakpoints(keys(queries), theme.breakpoints).map((breakpoint) => ({
    query: `(min-width: ${theme.breakpoints[breakpoint.value as MantineBreakpoint]})`,
    styles: queries[breakpoint.value],
  }));

  return <InlineStyles styles={baseStyles} media={media} selector={selector} />;
}
