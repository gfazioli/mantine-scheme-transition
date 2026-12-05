import { useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button, Group, ThemeIcon } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconSparkles } from '@tabler/icons-react';
import { useRef } from 'react';

const code = `
import { useRef } from 'react';
import { useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button, Group, ThemeIcon } from '@mantine/core';
import { IconSparkles } from '@tabler/icons-react';

function Demo() {
  const logoRef = useRef<HTMLDivElement>(null);
  const { toggle } = useColorSchemeTransition();

  return (
    <Group>
      <ThemeIcon ref={logoRef} size="xl" radius="xl" variant="light">
        <IconSparkles />
      </ThemeIcon>
      {/* The event: from the pointer, or from the button with the keyboard */}
      <Button variant="default" onClick={toggle}>
        From the pointer
      </Button>
      {/* An element: from its centre */}
      <Button variant="default" onClick={() => toggle(logoRef.current)}>
        From the icon
      </Button>
      {/* A point of the viewport, in CSS pixels */}
      <Button variant="default" onClick={() => toggle({ x: 0, y: 0 })}>
        From the corner
      </Button>
    </Group>
  );
}
`;

function Demo() {
  const logoRef = useRef<HTMLDivElement>(null);
  const { toggle } = useColorSchemeTransition();

  return (
    <Group>
      <ThemeIcon ref={logoRef} size="xl" radius="xl" variant="light">
        <IconSparkles />
      </ThemeIcon>
      {/* The event: from the pointer, or from the button with the keyboard */}
      <Button variant="default" onClick={toggle}>
        From the pointer
      </Button>
      {/* An element: from its centre */}
      <Button variant="default" onClick={() => toggle(logoRef.current)}>
        From the icon
      </Button>
      {/* A point of the viewport, in CSS pixels */}
      <Button variant="default" onClick={() => toggle({ x: 0, y: 0 })}>
        From the corner
      </Button>
    </Group>
  );
}

export const origin: MantineDemo = {
  type: 'code',
  defaultExpanded: false,
  component: Demo,
  code,
  centered: true,
};
