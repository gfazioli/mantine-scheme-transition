import { SchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Group } from '@mantine/core';
import { SchemeTransition } from '@gfazioli/mantine-scheme-transition';

function Demo() {
  return (
    <Group>
      <SchemeTransition color="red" />
      <SchemeTransition color="green" />
      <SchemeTransition color="blue" />
      <SchemeTransition color="yellow" />
      <SchemeTransition color="orange" />
      <SchemeTransition color="cyan" />
      <SchemeTransition color="pink" />
      <SchemeTransition color="violet" />
    </Group>
  );
}
`;

export const colors: MantineDemo = {
  type: 'code',
  component: () => (
    <Group>
      <SchemeTransition color="red" />
      <SchemeTransition color="green" />
      <SchemeTransition color="blue" />
      <SchemeTransition color="yellow" />
      <SchemeTransition color="orange" />
      <SchemeTransition color="cyan" />
      <SchemeTransition color="pink" />
      <SchemeTransition color="violet" />
    </Group>
  ),
  code,
  defaultExpanded: false,
};
