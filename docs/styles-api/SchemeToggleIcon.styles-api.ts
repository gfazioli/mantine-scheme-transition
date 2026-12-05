import type { SchemeToggleIconFactory } from '@gfazioli/mantine-scheme-transition';
import type { StylesApiData } from '../components/styles-api.types';

export const SchemeToggleIconStylesApi: StylesApiData<SchemeToggleIconFactory> = {
  selectors: {
    root: 'Root element, holds both icons',
    light: 'Wrapper of the icon shown while the scheme is light',
    dark: 'Wrapper of the icon shown while the scheme is dark',
  },

  vars: {
    root: {
      '--scheme-toggle-icon-size': 'Width and height of the icon, 1.25em when nothing sets it',
    },
  },

  modifiers: [
    {
      modifier: 'data-animated',
      selector: 'root',
      condition: 'animated prop is true (default): the icons swap in step with a running reveal',
    },
  ],
};
