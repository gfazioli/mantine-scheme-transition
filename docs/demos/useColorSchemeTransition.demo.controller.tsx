import { SchemeToggle, useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button, Group, Kbd, Menu, Text } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { SchemeToggle, useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button, Group, Kbd, Menu, Text } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';

function Demo() {
  const controller = useColorSchemeTransition({ transition: 'curtain' });
  // A KeyboardEvent has no pointer: the reveal starts from the toggle, which holds the ref
  useHotkeys([['mod + shift + U', controller.toggle]]);

  return (
    <Group>
      <SchemeToggle controller={controller} />
      <Menu>
        <Menu.Target>
          <Button variant="default">Menu</Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item leftSection={<SchemeToggle.Icon />} onClick={controller.toggle}>
            Toggle color scheme
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
      <Text size="sm" c="dimmed">
        or press <Kbd>⌘</Kbd> / <Kbd>Ctrl</Kbd> + <Kbd>Shift</Kbd> + <Kbd>U</Kbd>
      </Text>
    </Group>
  );
}
`;

function Demo() {
  const controller = useColorSchemeTransition({ transition: 'curtain' });
  // A KeyboardEvent has no pointer: the reveal starts from the toggle, which holds the ref
  useHotkeys([['mod + shift + U', controller.toggle]]);

  return (
    <Group>
      <SchemeToggle controller={controller} />
      <Menu>
        <Menu.Target>
          <Button variant="default">Menu</Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item leftSection={<SchemeToggle.Icon />} onClick={controller.toggle}>
            Toggle color scheme
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
      <Text size="sm" c="dimmed">
        or press <Kbd>⌘</Kbd> / <Kbd>Ctrl</Kbd> + <Kbd>Shift</Kbd> + <Kbd>U</Kbd>
      </Text>
    </Group>
  );
}

export const controller: MantineDemo = {
  type: 'code',
  defaultExpanded: false,
  component: Demo,
  code,
  centered: true,
};
