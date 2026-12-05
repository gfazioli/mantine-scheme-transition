# Mantine Scheme Transition

<img alt="Mantine Scheme Transition" src="https://github.com/gfazioli/mantine-scheme-transition/blob/master/logo.jpeg" />

<div align="center">

  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-scheme-transition?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-scheme-transition)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-scheme-transition?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-scheme-transition)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-scheme-transition?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-scheme-transition)
  ![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-scheme-transition?style=for-the-badge)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)  

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-scheme-transition.svg" width="880" alt="mantine-scheme-transition at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Scheme Transition](https://gfazioli.github.io/mantine-scheme-transition/) turns the light and dark switch of a Mantine app into a [view transition](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) that starts from the button you pressed: the new scheme spreads across the whole page as a circle, a wipe, a curtain or a dissolve. It ships a ready-made `SchemeToggle`, an `ActionIcon` with a sun and moon icon pair, and the `useColorSchemeTransition` hook for any other trigger: a menu item, a hotkey, a `SegmentedControl`.

Browsers without view transitions get Mantine's own instant switch, with the same result and no error.

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-scheme-transition/) → [Youtube Video](https://www.youtube.com/playlist?list=PL85tTROKkZrWyqCcmNCdWajpx05-cTal4) → [More Mantine Components](https://mantine-extensions.vercel.app/)

## Video tutorial

[![Add an animated dark mode toggle | Mantine Extensions Tutorial 06](https://i.ytimg.com/vi/6mE-NEA67i0/maxresdefault.jpg)](https://www.youtube.com/watch?v=6mE-NEA67i0)

**Add an animated dark mode toggle** (2:11): install Scheme Transition, put SchemeToggle in your header, pick a transition (circle, wipe, curtain, dissolve or none), switch from any button with the useColorSchemeTransition hook, share one controller with a hotkey and choose what reduced motion gets. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Features

- 🌗 **Four transitions**: `circle`, `wipe`, `curtain` and `dissolve`, plus `none`, with duration and easing
- 🎯 **Starts where you click**: from the pointer, from the centre of an element, from a point, or from the toggle for a hotkey or a keyboard press
- 🔘 **SchemeToggle**: an `ActionIcon` that keeps every `ActionIcon` prop, with a responsive `size` and icons that swap in step with the reveal
- 🪝 **Headless hook**: `useColorSchemeTransition` wraps Mantine's `toggle`, `setColorScheme` and `clearColorScheme`; one controller can drive several triggers
- 🎨 **Your own transitions**: an unknown name is written to the page with the origin and radius as CSS variables, for your stylesheet to draw
- ♿ **Reduced motion**: an instant switch by default, or a short cross-fade, or the transition anyway
- 🖥️ **Server rendering**: both icons are rendered and CSS shows the right one, so nothing changes on hydration
- 🎨 **Styles API** and **TypeScript** support, like every Mantine component

## Installation

```sh
npm install @gfazioli/mantine-scheme-transition
```
or 

```sh
yarn add @gfazioli/mantine-scheme-transition
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-scheme-transition/styles.css';
```

The stylesheet draws the transitions: without it the switch is the browser's plain cross-fade.

## Usage

```tsx
import { SchemeToggle } from '@gfazioli/mantine-scheme-transition';

function Demo() {
  return <SchemeToggle transition="circle" />;
}
```

Any other trigger can use the hook. Pass the click event and the reveal starts at the pointer:

```tsx
import { useColorSchemeTransition } from '@gfazioli/mantine-scheme-transition';
import { Button } from '@mantine/core';

function Demo() {
  const { toggle } = useColorSchemeTransition({ transition: 'wipe' });
  return <Button onClick={toggle}>Switch scheme</Button>;
}
```

## Browser support

The reveal runs where the browser has same-document view transitions: Chrome and Edge 111, Safari 18.0, Firefox 144, Opera 97 and Samsung Internet 23. Older browsers switch instantly, as Mantine does.

## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
