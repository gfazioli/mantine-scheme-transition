import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';
import { MantineDemo } from '@mantinex/demo';
import { SchemeToggleIconStylesApi } from '../styles-api/SchemeToggleIcon.styles-api';

const code = `
import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';

function Demo() {
  return <SchemeToggle.Icon{{props}} size={64} />;
}
`;

function Demo(props: any) {
  return <SchemeToggle.Icon {...props} size={64} />;
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: SchemeToggleIconStylesApi,
  component: Demo,
  code,
  centered: true,
};
