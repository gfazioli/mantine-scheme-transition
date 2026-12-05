import {
  Box,
  BoxProps,
  createVarsResolver,
  getFontSize,
  getRadius,
  getSize,
  getThemeColor,
  PolymorphicFactory,
  polymorphicFactory,
  StylesApiProps,
  useProps,
  useStyles,
  type MantineColor,
  type MantineRadius,
  type MantineSize,
  type StyleProp,
} from '@mantine/core';
import React from 'react';
import classes from './SchemeTransition.module.css';

export type SchemeTransitionVariant = 'flat' | '3d';

export type SchemeTransitionAnimationType =
  | 'pulse'
  | 'flash'
  | 'breathe'
  | 'blink'
  | 'glow'
  | 'none';

export type SchemeTransitionStylesNames = 'root' | 'scheme-transition' | 'label' | 'light' | 'glow';

export type SchemeTransitionCssVariables = {
  root:
    | '--scheme-transition-size'
    | '--scheme-transition-radius'
    | '--scheme-transition-color'
    | '--scheme-transition-intensity'
    | '--scheme-transition-animation-duration'
    | '--scheme-transition-glow-size'
    | '--scheme-transition-justify-content';
};

export interface SchemeTransitionBaseProps {
  /** LED color from theme */
  color?: MantineColor;

  /** LED size */
  size?: MantineSize | (string & {}) | number;

  /** Border radius */
  radius?: MantineRadius | (string & {}) | number;

  /** Controls LED on/off state */
  value?: boolean;

  /** Light intensity (0-100) */
  intensity?: number;

  /** Enable animation */
  animate?: boolean;

  /** Animation type; one of 'pulse', 'flash', 'breathe', 'blink', 'glow', or 'none' */
  animationType?: SchemeTransitionAnimationType;

  /** Animation duration in seconds */
  animationDuration?: number;

  /** Label content */
  label?: React.ReactNode;

  /** Label position */
  labelPosition?: 'left' | 'right';

  /** `justify-content` CSS property */
  justify?: StyleProp<React.CSSProperties['justifyContent']>;
}

export interface SchemeTransitionProps
  extends BoxProps, SchemeTransitionBaseProps, StylesApiProps<SchemeTransitionFactory> {}

export type SchemeTransitionFactory = PolymorphicFactory<{
  props: SchemeTransitionProps;
  defaultComponent: 'div';
  defaultRef: HTMLDivElement;
  stylesNames: SchemeTransitionStylesNames;
  variant: SchemeTransitionVariant;
  vars: SchemeTransitionCssVariables;
}>;

const defaultProps: Partial<SchemeTransitionProps> = {
  color: 'green',
  size: 'sm',
  radius: 'xl',
  value: true,
  variant: 'flat',
  intensity: 80,
  animate: false,
  animationType: 'none',
  animationDuration: 1.5,
  labelPosition: 'right',
};

const varsResolver = createVarsResolver<SchemeTransitionFactory>(
  (theme, { size, radius, color, intensity, animationDuration, justify }) => {
    return {
      root: {
        '--scheme-transition-size': getSize(size, 'scheme-transition-size'),
        '--scheme-transition-radius': radius === undefined ? undefined : getRadius(radius),
        '--scheme-transition-color': getThemeColor(color, theme),
        '--scheme-transition-intensity': intensity !== undefined ? `${intensity / 100}` : '0.8',
        '--scheme-transition-animation-duration':
          animationDuration !== undefined ? `${animationDuration}s` : '1.5s',
        '--scheme-transition-glow-size': `calc(var(--scheme-transition-size) * 0.6)`,
        '--scheme-transition-justify-content': String(justify) || 'center',
      },
    };
  }
);

export const SchemeTransition = polymorphicFactory<SchemeTransitionFactory>((_props) => {
  const props = useProps('SchemeTransition', defaultProps, _props);
  const {
    size,
    radius,
    color,
    intensity,
    animationDuration,
    value,
    animate,
    animationType,
    variant,
    label,
    labelPosition,
    justify,

    classNames,
    style,
    styles,
    unstyled,
    vars,
    className,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<SchemeTransitionFactory>({
    name: 'SchemeTransition',
    props,
    classes,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
  });

  return (
    <Box
      {...getStyles('root')}
      {...others}
      mod={[{ 'label-position': labelPosition }, mod]}
      __vars={{
        '--label-fz': getFontSize(size),
        '--label-lh': getSize(size, 'label-lh'),
      }}
    >
      <Box
        {...getStyles('scheme-transition')}
        variant={variant}
        data-value={value || undefined}
        data-animate={animate && value ? animationType : undefined}
      >
        <Box {...getStyles('glow')} />
        <Box {...getStyles('light')} />
      </Box>
      {label && <Box {...getStyles('label')}>{label}</Box>}
    </Box>
  );
});

SchemeTransition.classes = classes;
SchemeTransition.displayName = 'SchemeTransition';
