import { SchemeToggle, useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconMoonStars, IconSunHigh } from '@tabler/icons-react';

const code = `
import { SchemeToggle, useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button, Group } from '@mantine/core';
import { IconMoonStars, IconSunHigh } from '@tabler/icons-react';

function Demo() {
  const { toggle } = useColorSchemeTransition();

  return (
    <Group>
      {/* Your own icons: the sun shows in light, the moon in dark */}
      <SchemeToggle
        lightIcon={<IconSunHigh stroke={1.5} />}
        darkIcon={<IconMoonStars stroke={1.5} />}
      />

      {/* Swapped: the icon of the scheme you would get, as in Mantine's docs */}
      <SchemeToggle
        variant="light"
        lightIcon={<IconMoonStars stroke={1.5} />}
        darkIcon={<IconSunHigh stroke={1.5} />}
      />

      {/* Any content in place of the icons */}
      <SchemeToggle variant="outline" size="xl" radius="xl" fw={700}>
        Aa
      </SchemeToggle>

      {/* The pair alone, in another trigger */}
      <Button variant="default" leftSection={<SchemeToggle.Icon />} onClick={toggle}>
        Color scheme
      </Button>
    </Group>
  );
}
`;

function Demo() {
  const { toggle } = useColorSchemeTransition();

  return (
    <Group>
      {/* Your own icons: the sun shows in light, the moon in dark */}
      <SchemeToggle
        lightIcon={<IconSunHigh stroke={1.5} />}
        darkIcon={<IconMoonStars stroke={1.5} />}
      />

      {/* Swapped: the icon of the scheme you would get, as in Mantine's docs */}
      <SchemeToggle
        variant="light"
        lightIcon={<IconMoonStars stroke={1.5} />}
        darkIcon={<IconSunHigh stroke={1.5} />}
      />

      {/* Any content in place of the icons */}
      <SchemeToggle variant="outline" size="xl" radius="xl" fw={700}>
        Aa
      </SchemeToggle>

      {/* The pair alone, in another trigger */}
      <Button variant="default" leftSection={<SchemeToggle.Icon />} onClick={toggle}>
        Color scheme
      </Button>
    </Group>
  );
}

export const icons: MantineDemo = {
  type: 'code',
  defaultExpanded: false,
  component: Demo,
  code,
  centered: true,
};
