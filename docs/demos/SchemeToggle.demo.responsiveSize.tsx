import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';
import { Group, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';
import { Group, Text } from '@mantine/core';

function Demo() {
  return (
    <Group>
      <SchemeToggle size={{ base: 'md', sm: 'xl' }} />
      <Text size="sm">Resize the window: md on small screens, xl from the sm breakpoint</Text>
    </Group>
  );
}
`;

function Demo() {
  return (
    <Group>
      <SchemeToggle size={{ base: 'md', sm: 'xl' }} />
      <Text size="sm">Resize the window: md on small screens, xl from the sm breakpoint</Text>
    </Group>
  );
}

export const responsiveSize: MantineDemo = {
  type: 'code',
  defaultExpanded: false,
  component: Demo,
  code,
  centered: true,
};
