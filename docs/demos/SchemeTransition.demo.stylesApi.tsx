import { SchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { MantineDemo } from '@mantinex/demo';
import { SchemeTransitionStylesApi } from '../styles-api/SchemeTransition.styles-api';

const code = `
import { SchemeTransition } from "@gfazioli/mantine-json-tree";
import { data } from './data';

function Demo() {
  return (
    <SchemeTransition{{props}} variant="3d" label="Example Label" size="xl" />
  );
}
`;

function Demo(props: any) {
  return <SchemeTransition {...props} variant="3d" label="Example Label" size="xl" />;
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: SchemeTransitionStylesApi,
  component: Demo,
  code,
  centered: true,
};
