import './SchemeToggle.demo.customTransition.module.css';
import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';
import { Group, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const tsxCode = `
import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';
import { Group, Text } from '@mantine/core';
import './Demo.module.css';

function Demo() {
  return (
    <Group>
      <SchemeToggle transition="diamond" duration={700} size="xl" />
      <Text size="sm">
        A transition the package does not know, drawn by the CSS in Demo.module.css
      </Text>
    </Group>
  );
}
`;

const cssCode = `:global(:root[data-scheme-transition='diamond']::view-transition-new(root)) {
  animation: diamond var(--scheme-transition-duration) var(--scheme-transition-easing) both;
}

@keyframes diamond {
  from {
    clip-path: polygon(
      var(--scheme-transition-x) var(--scheme-transition-y),
      var(--scheme-transition-x) var(--scheme-transition-y),
      var(--scheme-transition-x) var(--scheme-transition-y),
      var(--scheme-transition-x) var(--scheme-transition-y)
    );
  }

  to {
    clip-path: polygon(
      var(--scheme-transition-x)
        calc(var(--scheme-transition-y) - var(--scheme-transition-radius) * 1.42),
      calc(var(--scheme-transition-x) + var(--scheme-transition-radius) * 1.42)
        var(--scheme-transition-y),
      var(--scheme-transition-x)
        calc(var(--scheme-transition-y) + var(--scheme-transition-radius) * 1.42),
      calc(var(--scheme-transition-x) - var(--scheme-transition-radius) * 1.42)
        var(--scheme-transition-y)
    );
  }
}
`;

function Demo() {
  return (
    <Group>
      <SchemeToggle transition="diamond" duration={700} size="xl" />
      <Text size="sm">
        A transition the package does not know, drawn by the CSS in Demo.module.css
      </Text>
    </Group>
  );
}

export const customTransition: MantineDemo = {
  type: 'code',
  defaultExpanded: false,
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code: tsxCode, language: 'tsx' },
    { fileName: 'Demo.module.css', code: cssCode, language: 'scss' },
  ],
  centered: true,
};
