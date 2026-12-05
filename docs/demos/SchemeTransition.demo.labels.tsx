import { SchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Badge, Group, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Badge, Group, Stack } from '@mantine/core';
import { SchemeTransition } from '@gfazioli/mantine-scheme-transition';

function Demo() {
  return (
    <Stack gap="lg">
      <Group>
        <SchemeTransition label="Power" />
        <SchemeTransition value={false} label="Standby" color="gray" />
      </Group>

      <Group>
        <SchemeTransition label="Online" labelPosition="left" color="green" />
        <SchemeTransition label="Active" labelPosition="right" color="blue" />
      </Group>

      <Group>
        <SchemeTransition
          label={<Badge size="sm" variant="light">Custom Label</Badge>}
          color="violet"
        />
      </Group>
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack gap="lg">
      <Group>
        <SchemeTransition label="Power" />
        <SchemeTransition value={false} label="Standby" color="gray" />
      </Group>

      <Group>
        <SchemeTransition label="Online" labelPosition="left" color="green" />
        <SchemeTransition label="Active" labelPosition="right" color="blue" />
      </Group>

      <Group>
        <SchemeTransition
          label={
            <Badge size="sm" variant="light">
              Custom Label
            </Badge>
          }
          color="violet"
        />
      </Group>
    </Stack>
  );
}

export const labels: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
