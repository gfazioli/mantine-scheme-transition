import {
  ActionIcon,
  createVarsResolver,
  factory,
  useProps,
  useRandomClassName,
  useStyles,
  type ActionIconProps,
  type ActionIconVariant,
  type ElementProps,
  type Factory,
  type MantineSize,
  type StyleProp,
  type StylesApiProps,
} from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import React from 'react';
import { SchemeToggleIcon, type SchemeToggleIconProps } from './SchemeToggleIcon';
import { SchemeToggleMediaVariables } from './SchemeToggleMediaVariables';
import {
  useColorSchemeTransition,
  type ColorSchemeTransitionController,
  type UseColorSchemeTransitionOptions,
} from './use-color-scheme-transition';
import classes from './SchemeToggle.module.css';

export type SchemeToggleStylesNames = 'root';

export type SchemeToggleCssVariables = {
  root: '--scheme-toggle-size' | '--scheme-toggle-icon-size';
};

export interface SchemeToggleProps
  extends
    Omit<ActionIconProps, 'size' | 'children' | 'classNames' | 'styles' | 'vars' | 'attributes'>,
    StylesApiProps<SchemeToggleFactory>,
    // The transition callbacks below take the names of the button's CSS transition events
    ElementProps<'button', 'color' | 'onTransitionStart' | 'onTransitionEnd'>,
    Pick<
      UseColorSchemeTransitionOptions,
      | 'transition'
      | 'duration'
      | 'easing'
      | 'reducedMotion'
      | 'keepTransitions'
      | 'onTransitionStart'
      | 'onTransitionEnd'
    > {
  /** Width and height of the button. Supports responsive values: `{ base: 'md', sm: 'xl' }` @default 'lg' */
  size?: StyleProp<MantineSize | `input-${MantineSize}` | number | (string & {})>;

  /** A controller from useColorSchemeTransition, to share one engine with other triggers. When set, the transition props of this component are ignored */
  controller?: ColorSchemeTransitionController;

  /** Icon shown while the scheme is light @default a sun */
  lightIcon?: React.ReactNode;

  /** Icon shown while the scheme is dark @default a moon */
  darkIcon?: React.ReactNode;

  /** Props of the inner SchemeToggle.Icon */
  iconProps?: SchemeToggleIconProps;

  /** Replaces the icon pair altogether */
  children?: React.ReactNode;
}

export type SchemeToggleFactory = Factory<{
  props: SchemeToggleProps;
  ref: HTMLButtonElement;
  stylesNames: SchemeToggleStylesNames;
  vars: SchemeToggleCssVariables;
  variant: ActionIconVariant;
  staticComponents: {
    Icon: typeof SchemeToggleIcon;
  };
}>;

const defaultProps: Partial<SchemeToggleProps> = {
  variant: 'default',
  size: 'lg',
  'aria-label': 'Toggle color scheme',
  transition: 'circle',
  reducedMotion: 'instant',
  keepTransitions: false,
};

const varsResolver = createVarsResolver<SchemeToggleFactory>(() => ({
  root: {
    // Set only by a responsive size, through SchemeToggleMediaVariables
    '--scheme-toggle-size': undefined as unknown as string,
    // 55% of the button, in SchemeToggle.module.css
    '--scheme-toggle-icon-size': undefined as unknown as string,
  },
}));

/**
 * The colour scheme toggle: an ActionIcon with a sun and a moon, whose click reveals the new
 * scheme from the pointer. Every ActionIcon prop applies.
 */
export const SchemeToggle = factory<SchemeToggleFactory>((_props) => {
  const props = useProps('SchemeToggle', defaultProps, _props);
  const {
    transition,
    duration,
    easing,
    reducedMotion,
    keepTransitions,
    onTransitionStart,
    onTransitionEnd,
    controller,
    lightIcon,
    darkIcon,
    iconProps,
    children,
    size,
    variant,
    onClick,
    ref,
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

  const getStyles = useStyles<SchemeToggleFactory>({
    name: 'SchemeToggle',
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

  // Called always, hooks are unconditional; a controller from outside takes its place
  const own = useColorSchemeTransition<HTMLButtonElement>({
    transition,
    duration,
    easing,
    reducedMotion,
    keepTransitions,
    onTransitionStart,
    onTransitionEnd,
  });
  const ctrl = controller ?? own;
  const mergedRef = useMergedRef(ref, ctrl.ref);
  const responsiveClassName = useRandomClassName();
  const responsive = typeof size === 'object' && size !== null;

  return (
    <>
      {responsive && (
        <SchemeToggleMediaVariables size={size} selector={`.${responsiveClassName}`} />
      )}
      <ActionIcon
        {...getStyles('root', { className: responsive ? responsiveClassName : undefined })}
        {...others}
        ref={mergedRef}
        variant={variant}
        size={responsive ? 'var(--scheme-toggle-size)' : (size as ActionIconProps['size'])}
        unstyled={unstyled}
        mod={[{ transitioning: ctrl.transitioning }, mod]}
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          if (!event.defaultPrevented) ctrl.toggle(event);
        }}
      >
        {children ?? <SchemeToggleIcon lightIcon={lightIcon} darkIcon={darkIcon} {...iconProps} />}
      </ActionIcon>
    </>
  );
});

SchemeToggle.classes = classes;
SchemeToggle.displayName = 'SchemeToggle';
SchemeToggle.Icon = SchemeToggleIcon;
