import { SchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { SchemeTransition } from '@gfazioli/mantine-scheme-transition';

function Demo() {
  return (
    <Paper p="xl" withBorder>
      <Stack gap="lg">
        <Title order={3}>System Status Panel</Title>
        
        <SimpleGrid cols={2}>
          <Stack gap="md">
            <Text fw={500} size="sm">Network</Text>
            <Stack gap="xs">
              <SchemeTransition value label="Internet" color="green" labelPosition="left" />
              <SchemeTransition value label="LAN" color="green" labelPosition="left" />
              <SchemeTransition value={false} label="VPN" color="gray" labelPosition="left" />
            </Stack>
          </Stack>

          <Stack gap="md">
            <Text fw={500} size="sm">Services</Text>
            <Stack gap="xs">
              <SchemeTransition
                value
                label="Database"
                color="green"
                labelPosition="left"
                animate
                animationType="pulse"
              />
              <SchemeTransition value label="API Server" color="green" labelPosition="left" />
              <SchemeTransition value label="Cache" color="yellow" labelPosition="left" />
            </Stack>
          </Stack>

          <Stack gap="md">
            <Text fw={500} size="sm">Resources</Text>
            <Stack gap="xs">
              <SchemeTransition value label="CPU Load" color="green" labelPosition="left" />
              <SchemeTransition value label="Memory" color="yellow" labelPosition="left" />
              <SchemeTransition
                value
                label="Disk Space"
                color="red"
                labelPosition="left"
                animate
                animationType="flash"
              />
            </Stack>
          </Stack>

          <Stack gap="md">
            <Text fw={500} size="sm">Security</Text>
            <Stack gap="xs">
              <SchemeTransition value label="Firewall" color="green" labelPosition="left" />
              <SchemeTransition value label="SSL Cert" color="green" labelPosition="left" />
              <SchemeTransition value label="Auth Service" color="green" labelPosition="left" />
            </Stack>
          </Stack>
        </SimpleGrid>
      </Stack>
    </Paper>
  );
}
`;

function Demo() {
  return (
    <Paper p="xl" withBorder>
      <Stack gap="lg">
        <Title order={3}>System Status Panel</Title>

        <SimpleGrid cols={2}>
          <Stack gap="md">
            <Text fw={800}>Network</Text>
            <Paper withBorder p="md">
              <Stack gap="xs">
                <SchemeTransition
                  label="Internet"
                  color="green"
                  labelPosition="left"
                  justify="space-between"
                />
                <SchemeTransition
                  label="LAN"
                  color="green"
                  labelPosition="left"
                  justify="space-between"
                />
                <SchemeTransition
                  value={false}
                  label="VPN"
                  color="gray"
                  labelPosition="left"
                  justify="space-between"
                />
              </Stack>
            </Paper>
          </Stack>

          <Stack gap="md">
            <Text fw={800}>Services</Text>
            <Paper withBorder p="md">
              <Stack gap="xs">
                <SchemeTransition
                  value
                  label="Database"
                  color="green"
                  labelPosition="left"
                  animate
                  animationType="blink"
                  justify="space-between"
                />
                <SchemeTransition
                  label="API Server"
                  color="green"
                  labelPosition="left"
                  justify="space-between"
                />
                <SchemeTransition
                  label="Cache"
                  color="yellow"
                  labelPosition="left"
                  justify="space-between"
                />
              </Stack>
            </Paper>
          </Stack>

          <Stack gap="md">
            <Text fw={800}>Resources</Text>
            <Paper withBorder p="md">
              <Stack gap="xs">
                <SchemeTransition
                  label="CPU Load"
                  color="green"
                  labelPosition="left"
                  justify="space-between"
                  animate
                  animationType="glow"
                />
                <SchemeTransition
                  label="Memory"
                  color="yellow"
                  labelPosition="left"
                  justify="space-between"
                />
                <SchemeTransition
                  value
                  label="Disk Space"
                  color="red"
                  labelPosition="left"
                  animate
                  animationType="flash"
                  justify="space-between"
                />
              </Stack>
            </Paper>
          </Stack>

          <Stack gap="md">
            <Text fw={800}>Security</Text>
            <Paper withBorder p="md">
              <Stack gap="xs">
                <SchemeTransition
                  label="Firewall"
                  color="green"
                  labelPosition="left"
                  justify="space-between"
                />
                <SchemeTransition
                  label="SSL Cert"
                  color="green"
                  labelPosition="left"
                  justify="space-between"
                  value={false}
                />
                <SchemeTransition
                  label="Auth Service"
                  color="green"
                  labelPosition="left"
                  justify="space-between"
                />
              </Stack>
            </Paper>
          </Stack>
        </SimpleGrid>
      </Stack>
    </Paper>
  );
}

export const statusPanel: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
