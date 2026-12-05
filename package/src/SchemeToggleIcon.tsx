import {
  Box,
  createVarsResolver,
  factory,
  rem,
  useProps,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type StylesApiProps,
} from '@mantine/core';
import React from 'react';
import classes from './SchemeToggleIcon.module.css';

export type SchemeToggleIconStylesNames = 'root' | 'light' | 'dark';

export type SchemeToggleIconCssVariables = {
  root: '--scheme-toggle-icon-size';
};

export interface SchemeToggleIconProps
  extends BoxProps, StylesApiProps<SchemeToggleIconFactory>, ElementProps<'span'> {
  /** Width and height. Numbers are converted to rem @default inherited from SchemeToggle, else 1.25em */
  size?: number | string;

  /** Icon shown while the scheme is light @default a sun */
  lightIcon?: React.ReactNode;

  /** Icon shown while the scheme is dark @default a moon */
  darkIcon?: React.ReactNode;

  /** Animate the swap in step with a running scheme transition @default true */
  animated?: boolean;
}

export type SchemeToggleIconFactory = Factory<{
  props: SchemeToggleIconProps;
  ref: HTMLSpanElement;
  stylesNames: SchemeToggleIconStylesNames;
  vars: SchemeToggleIconCssVariables;
}>;

const defaultProps: Partial<SchemeToggleIconProps> = {
  animated: true,
};

const varsResolver = createVarsResolver<SchemeToggleIconFactory>((_theme, { size }) => ({
  root: {
    '--scheme-toggle-icon-size': size === undefined ? undefined : rem(size),
  },
}));

const svgProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

function SunIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12h2.5M19 12h2.5M5.28 5.28l1.77 1.77M16.95 16.95l1.77 1.77M16.95 7.05l1.77-1.77M5.28 18.72l1.77-1.77" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg {...svgProps}>
      <path d="M12 3a7 7 0 0 0 9 9a9 9 0 1 1-9-9z" />
    </svg>
  );
}

/**
 * The sun and moon pair of SchemeToggle, for any other trigger. Both icons are always rendered
 * and CSS shows the one of the current scheme, so the server never has to know it.
 */
export const SchemeToggleIcon = factory<SchemeToggleIconFactory>((_props) => {
  const props = useProps('SchemeToggleIcon', defaultProps, _props);
  const {
    size,
    lightIcon,
    darkIcon,
    animated,
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<SchemeToggleIconFactory>({
    name: 'SchemeToggleIcon',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  return (
    <Box component="span" {...getStyles('root')} {...others} aria-hidden mod={[{ animated }, mod]}>
      <span {...getStyles('light')}>{lightIcon ?? <SunIcon />}</span>
      <span {...getStyles('dark')}>{darkIcon ?? <MoonIcon />}</span>
    </Box>
  );
});

SchemeToggleIcon.classes = classes;
SchemeToggleIcon.displayName = 'SchemeToggleIcon';
