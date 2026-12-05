import { SchemeTransitionFactory } from '@gfazioli/mantine-scheme-transition';
import type { StylesApiData } from '../components/styles-api.types';

export const SchemeTransitionStylesApi: StylesApiData<SchemeTransitionFactory> = {
  selectors: {
    root: 'Root element',
    'scheme-transition': 'LED element',
    label: 'Label element',
    glow: 'Outer glow effect element',
    light: 'Inner light reflection element',
  },

  vars: {
    root: {
      '--scheme-transition-size': 'Controls LED width and height',
      '--scheme-transition-radius': 'Controls border radius',
      '--scheme-transition-color': 'Controls LED base color',
      '--scheme-transition-intensity': 'Controls brightness intensity (0-1)',
      '--scheme-transition-animation-duration': 'Controls animation duration',
      '--scheme-transition-glow-size': 'Controls outer glow size',
      '--scheme-transition-justify-content': 'Controls label and LED alignment',
    },
  },

  modifiers: [
    {
      modifier: 'data-value',
      selector: 'root',
      condition: '`value` prop is true',
    },
    {
      modifier: 'data-animate',
      selector: 'root',
      value: 'pulse | flash | breathe | blink | glow',
      condition: '`animate` prop is true and `value` is true',
    },
    {
      modifier: 'data-variant',
      selector: 'root',
      value: 'flat | 3d',
      condition: 'Based on `variant` prop',
    },
  ],
};
