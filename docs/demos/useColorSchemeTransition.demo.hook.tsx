import { useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button, Group, SegmentedControl, type MantineColorScheme } from '@mantine/core';
import { useMounted } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button, Group, SegmentedControl, type MantineColorScheme } from '@mantine/core';
import { useMounted } from '@mantine/hooks';

function Demo() {
  // The stored scheme is unknown on the server: render the control once mounted
  const mounted = useMounted();
  const { colorScheme, toggle, setColorScheme, ref } = useColorSchemeTransition({
    transition: 'wipe',
  });

  return (
    <Group>
      <Button variant="default" onClick={toggle}>
        Switch scheme
      </Button>
      {mounted && (
        // onChange has no event: the reveal starts from the element holding ref
        <SegmentedControl
          ref={ref}
          value={colorScheme}
          onChange={(value) => setColorScheme(value as MantineColorScheme)}
          data={['light', 'dark', 'auto']}
        />
      )}
    </Group>
  );
}
`;

function Demo() {
  // The stored scheme is unknown on the server: render the control once mounted
  const mounted = useMounted();
  const { colorScheme, toggle, setColorScheme, ref } = useColorSchemeTransition({
    transition: 'wipe',
  });

  return (
    <Group>
      <Button variant="default" onClick={toggle}>
        Switch scheme
      </Button>
      {mounted && (
        // onChange has no event: the reveal starts from the element holding ref
        <SegmentedControl
          ref={ref}
          value={colorScheme}
          onChange={(value) => setColorScheme(value as MantineColorScheme)}
          data={['light', 'dark', 'auto']}
        />
      )}
    </Group>
  );
}

export const hook: MantineDemo = {
  type: 'code',
  defaultExpanded: false,
  component: Demo,
  code,
  centered: true,
};
