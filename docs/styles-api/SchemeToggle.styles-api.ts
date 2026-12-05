import type { SchemeToggleFactory } from '@gfazioli/mantine-scheme-transition';
import type { StylesApiData } from '../components/styles-api.types';

export const SchemeToggleStylesApi: StylesApiData<SchemeToggleFactory> = {
  selectors: {
    root: 'Root element, the ActionIcon root (also has the mantine-ActionIcon-root class)',
  },

  vars: {
    root: {
      '--scheme-toggle-size': 'Width and height of the button, set only by a responsive size',
      '--scheme-toggle-icon-size': 'Size of the icon, 55% of the button by default',
    },
  },

  modifiers: [
    {
      modifier: 'data-transitioning',
      selector: 'root',
      condition: 'A scheme reveal started by its controller is running',
    },
    {
      modifier: 'data-variant',
      selector: 'root',
      value: 'default | filled | light | outline | subtle | transparent | white | gradient',
      condition: 'Based on the variant prop, as ActionIcon',
    },
    {
      modifier: 'data-size',
      selector: 'root',
      condition: 'A plain size name, as ActionIcon',
    },
    {
      modifier: 'data-disabled',
      selector: 'root',
      condition: 'disabled prop is set',
    },
    {
      modifier: 'data-loading',
      selector: 'root',
      condition: 'loading prop is set',
    },
  ],
};
