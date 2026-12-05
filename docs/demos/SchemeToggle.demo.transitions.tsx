import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';
import { Code, Group, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';
import { Code, Group, Stack } from '@mantine/core';

function Demo() {
  return (
    <Group>
      {(['circle', 'wipe', 'curtain', 'dissolve'] as const).map((transition) => (
        <Stack key={transition} align="center" gap={4}>
          <SchemeToggle transition={transition} size="xl" />
          <Code>{transition}</Code>
        </Stack>
      ))}
    </Group>
  );
}
`;

function Demo() {
  return (
    <Group>
      {(['circle', 'wipe', 'curtain', 'dissolve'] as const).map((transition) => (
        <Stack key={transition} align="center" gap={4}>
          <SchemeToggle transition={transition} size="xl" />
          <Code>{transition}</Code>
        </Stack>
      ))}
    </Group>
  );
}

export const transitions: MantineDemo = {
  type: 'code',
  defaultExpanded: false,
  component: Demo,
  code,
  centered: true,
};
