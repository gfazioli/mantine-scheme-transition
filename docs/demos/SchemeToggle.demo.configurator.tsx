import { SchemeToggle, type SchemeToggleProps } from '@gfazioli/mantine-scheme-transition';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';

function Demo() {
  return <SchemeToggle{{props}} />;
}
`;

// The configurator passes every control, the snippet leaves out the ones at their default: the
// duration is dropped at its default too, so dissolve runs its own 300 ms, as the snippet says
function Demo({ duration, ...others }: SchemeToggleProps) {
  return <SchemeToggle {...others} duration={duration === 500 ? undefined : duration} />;
}

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  centered: true,
  controls: [
    {
      type: 'select',
      prop: 'transition',
      initialValue: 'circle',
      libraryValue: 'circle',
      data: ['circle', 'wipe', 'curtain', 'dissolve', 'none'],
    },
    {
      type: 'number',
      prop: 'duration',
      initialValue: 500,
      libraryValue: 500,
      min: 100,
      max: 2000,
      step: 50,
    },
    {
      type: 'select',
      prop: 'easing',
      initialValue: 'cubic-bezier(0.4, 0, 0.2, 1)',
      libraryValue: 'cubic-bezier(0.4, 0, 0.2, 1)',
      data: [
        'cubic-bezier(0.4, 0, 0.2, 1)',
        'ease',
        'ease-out',
        'ease-in',
        'ease-in-out',
        'linear',
      ],
    },
    {
      type: 'select',
      prop: 'reducedMotion',
      initialValue: 'instant',
      libraryValue: 'instant',
      data: ['instant', 'dissolve', 'animate'],
    },
    {
      type: 'boolean',
      prop: 'keepTransitions',
      initialValue: false,
      libraryValue: false,
    },
    {
      type: 'select',
      prop: 'variant',
      initialValue: 'default',
      libraryValue: 'default',
      data: ['default', 'filled', 'light', 'outline', 'subtle', 'transparent', 'white', 'gradient'],
    },
    { type: 'size', prop: 'size', initialValue: 'lg', libraryValue: 'lg' },
    { type: 'size', prop: 'radius', initialValue: 'sm', libraryValue: 'sm' },
    { type: 'color', prop: 'color', initialValue: 'blue', libraryValue: 'blue' },
  ],
};
