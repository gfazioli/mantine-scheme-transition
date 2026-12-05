import { Button, Code, Group, MantineProvider, Stack, Text } from '@mantine/core';
import React from 'react';
import { SchemeToggle, type SchemeToggleProps } from './SchemeToggle';
import { useColorSchemeTransition } from './use-color-scheme-transition';

export default {
  title: 'Components/SchemeToggle',
  args: {
    transition: 'circle',
    duration: 500,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    reducedMotion: 'instant',
    keepTransitions: false,
    variant: 'default',
    size: 'lg',
  },
  argTypes: {
    transition: { control: 'select', options: ['circle', 'wipe', 'curtain', 'dissolve', 'none'] },
    duration: { control: { type: 'range', min: 100, max: 3000, step: 50 } },
    easing: {
      control: 'select',
      options: ['cubic-bezier(0.4, 0, 0.2, 1)', 'ease', 'ease-out', 'ease-in', 'linear'],
    },
    reducedMotion: { control: 'select', options: ['instant', 'dissolve', 'animate'] },
    variant: {
      control: 'select',
      options: ['default', 'filled', 'light', 'outline', 'subtle', 'transparent'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
  },
};

// The global decorator forces the scheme from the toolbar, and a forced scheme cannot be
// switched: each story has its own provider, which owns <html>
function Unforced({ children }: { children: React.ReactNode }) {
  return <MantineProvider>{children}</MantineProvider>;
}

export function Usage(props: SchemeToggleProps) {
  return (
    <Unforced>
      <Group justify="space-between">
        <Text>Click the toggle: the new scheme spreads from the pointer.</Text>
        <SchemeToggle {...props} />
      </Group>
    </Unforced>
  );
}

export function Transitions() {
  return (
    <Unforced>
      <Group>
        {(['circle', 'wipe', 'curtain', 'dissolve', 'none'] as const).map((transition) => (
          <Stack key={transition} align="center" gap={4}>
            <SchemeToggle transition={transition} size="xl" />
            <Code>{transition}</Code>
          </Stack>
        ))}
      </Group>
    </Unforced>
  );
}

function SharedController() {
  const controller = useColorSchemeTransition({ transition: 'wipe' });
  return (
    <Group>
      <SchemeToggle controller={controller} />
      <Button variant="default" onClick={() => controller.toggle()}>
        No event: starts from the toggle
      </Button>
      <Button variant="default" onClick={() => controller.toggle({ x: 0, y: 0 })}>
        From the top left corner
      </Button>
    </Group>
  );
}

export function Controller() {
  return (
    <Unforced>
      <SharedController />
    </Unforced>
  );
}
