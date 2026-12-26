<p align="center">
  <a href="https://garfield-wuu.github.io/Voxora/">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/brand/poster.png">
      <img width="100%" src="https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/brand/hero.gif" alt="Voxora · Orange dots and blue ASCII characters rise from a wave and form captions. Open the playground.">
    </picture>
  </a>
</p>

<h3 align="center">Live captions that rise from a wave of particles.</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/voxora"><img alt="npm version" src="https://img.shields.io/npm/v/voxora?label=npm&amp;color=ff805a&amp;logo=npm&amp;logoColor=ff805a&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="https://github.com/Garfield-Wuu/Voxora/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/Garfield-Wuu/Voxora/ci.yml?branch=main&amp;label=CI&amp;color=71dfbb&amp;logo=githubactions&amp;logoColor=71dfbb&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="#react"><img alt="React 18 and 19" src="https://img.shields.io/badge/React-18%20%2F%2019-80dcff?logo=react&amp;logoColor=80dcff&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="#vue"><img alt="Vue 3.5+" src="https://img.shields.io/badge/Vue-3.5%2B-72dfab?logo=vuedotjs&amp;logoColor=72dfab&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="https://github.com/Garfield-Wuu/Voxora/blob/main/src/index.ts"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-1c1b26?logo=typescript&amp;logoColor=78baff&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="https://github.com/Garfield-Wuu/Voxora/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/License-MIT-e5c2ff?logo=opensourceinitiative&amp;logoColor=e5c2ff&amp;style=flat&amp;labelColor=1c1b26" /></a>
</p>

<p align="center">
  <a href="https://garfield-wuu.github.io/Voxora/"><strong>Playground ↗</strong></a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#themes-and-motion">Themes</a> ·
  <a href="#component-api">API</a> ·
  <a href="https://garfield-wuu.github.io/Voxora/llms.txt">Agent</a> ·
  <a href="https://github.com/Garfield-Wuu/Voxora/blob/main/README.zh-CN.md">简体中文</a>
</p>

Give **Voxora** a line of text from a voice assistant, a chat stream or a text field. A wave of dots or ASCII characters builds the caption as you type. Change “meet at six” to “meet at noon” and only the ending moves. Add audio samples to follow the speaker’s rhythm.

One Web Component, zero runtime dependencies. The core is **5.1 KiB gzipped** in [v0.2.1](https://github.com/Garfield-Wuu/Voxora/releases/tag/v0.2.1).

## Quick Start

### Give this to your coding agent

```text
Follow https://garfield-wuu.github.io/Voxora/llms.txt to add Voxora particle captions using this app’s framework and package manager, bind the existing text stream or add a demo input, then verify the result and tell me where to preview it.
```

Want a specific look? Open [Motion & colors](https://garfield-wuu.github.io/Voxora/#settings), tune the preview, then choose **Agent** → **Copy prompt**. The prompt includes your settings and leaves out your transcript.

### Install it yourself

```sh
npm install voxora
```

Choose [React](#react), [Vue](#vue) or paste this into your browser entry module. Start typing to see the particles move.

```js
import 'voxora'

const input = document.createElement('input')
input.placeholder = 'Type a sentence'
const caption = document.createElement('voxora-caption')
caption.theme = 'frost'
input.oninput = () => { caption.transcript = input.value }
document.body.append(input, caption)
```

<details>
<summary><strong>Plain HTML and offline preview</strong></summary>

Already streaming text? Pass the **full current sentence** to `transcript` on every update. For plain HTML, skip npm, download [voxora.js](https://github.com/Garfield-Wuu/Voxora/releases/latest/download/voxora.js) beside your page and serve this HTML over HTTP.

```html
<script type="module" src="./voxora.js"></script>
<voxora-caption theme="frost" transcript="Hello, Voxora."></voxora-caption>
```

**Offline** · [Download the standalone playground](https://github.com/Garfield-Wuu/Voxora/releases/latest/download/playground.html) and open it directly in a browser.

</details>

## React

```tsx
import { useRef } from 'react'
import { VoxoraCaption } from 'voxora/react'
import type { VoxoraCaption as CaptionElement } from 'voxora'

export function Caption({ text }: { text: string }) {
  const view = useRef<CaptionElement>(null)
  return (
    <VoxoraCaption ref={view} transcript={text}
      theme="frost" variant="dots" density={1.2} flight={0.42} />
  )
}
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VoxoraCaption, type VoxoraHandle } from 'voxora/vue'

const text = ref('Let your voice find its own color.')
const view = ref<VoxoraHandle | null>(null)
</script>

<template>
  <VoxoraCaption ref="view" :transcript="text"
    theme="jade" variant="ascii" :spread="1.15" />
</template>
```

React 18–19 and Vue 3.5 are optional peers. Import only the adapter your app uses. Both adapters render the same tag on the server and animate after mounting. Call `view.current?.pushAudio(samples)` in React or `view.value?.pushAudio(samples)` in Vue. For a controlled reset, also set the parent text to an empty string.

## Themes and motion

![Mono, Frost, Ember, Jade, Paper and a custom color palette](https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/themes.png)

The playground opens in **Duo** to compare Frost in ASCII with Ember in dots. Choose **ASCII** or **Dots** in the export menu to edit its colors and copy a matching snippet.

Select `mono` (default), `frost`, `ember`, `jade` or `paper`. Override individual colors with CSS variables on the host. In the [playground](https://garfield-wuu.github.io/Voxora/), open **Motion & colors** to tune the look and copy HTML, React or Vue code. The snippet uses sample text so a private transcript stays out of the clipboard.

```css
voxora-caption {
  --voxora-background: #21162c;
  --voxora-wave: #bc87ed;
  --voxora-particle: #ffcae5;
  --voxora-text: #fbeaff;
  --voxora-muted: #cbb3ce;
  --voxora-radius: 20px;
}
```

Set the following numeric attributes or framework props. The renderer clamps values to the listed range. Flight duration applies to new particles. Speed changes visual time only.

| Parameter | Range | Default | Effect |
| --- | --- | --- | --- |
| `density` | 0–3 | 1 | Flying particle count |
| `speed` | 0.25–2 | 1 | Playback rate |
| `amplitude` | 0–1.5 | 1 | Crest height |
| `spread` | 0.5–1.6 | 1 | Crest width |
| `flight` | 0.15–1 | 0.47 | Nominal travel time in seconds |
| `glow` | 0–2 | 1 | Particle and crest glow |
| `sensitivity` | 0.25–4 | 1 | PCM input gain, ignored in text mode |

## Connect a voice stream

Pass the **whole current hypothesis** on each update. For example, when a recognizer changes “turn on the light” to “turn on the lights”, only the new suffix needs particles. If your service emits token deltas, accumulate them first.

```ts
// Call from your recognizer's partial and final result handlers.
function onTranscript(text: string) {
  caption.transcript = text
}

// Optional. Call as mono PCM blocks arrive from your audio pipeline.
function onAudio(samples: Float32Array) {
  caption.pushAudio(samples)
}
```

The local demo below transcribes a synthetic Mandarin sentence as it plays. The first characters land while the speaker is still talking.

![A Chinese transcript forming from live audio samples](https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/speech.gif)

[Run the local speech example](https://github.com/Garfield-Wuu/Voxora/tree/main/examples/local) to try a microphone or an audio file with an English/Chinese recognizer. It downloads a model on first use. The standalone playground uses text alone. The component never requests microphone access, stores recordings or sends network requests.

## Component API

| Input | Default | Behavior |
| --- | --- | --- |
| `transcript` attribute or property | Empty | Replace the current text. The display scrolls to the last two lines. |
| `variant` attribute or property | `dots` | Choose `dots` or `ascii`. |
| `placeholder` attribute | `Listening…` | Text shown before the first update. |
| `paused` boolean attribute or property | Off | Freeze animation. Remove the attribute to resume. |
| `pushAudio(samples)` | Optional | Feed mono Float32Array blocks in the range −1 to 1. Audio controls the crest, text controls the letters. |
| `reset()` | — | Clear the transcript and return to text-driven animation. |

```css
voxora-caption {
  max-width: 600px;
  --voxora-background: #171719;
  --voxora-radius: 20px;
}
```

The text alternative exposes the full current transcript through a status region. Reduced-motion mode renders settled text immediately. Offscreen instances suspend animation.

## Development

Use Node.js 22.12+ and a modern browser with Canvas 2D, Custom Elements and Intl.Segmenter.

```sh
git clone https://github.com/Garfield-Wuu/Voxora.git
cd Voxora
npm ci
npx playwright install chromium
npm test
npm run demo
```

Open http://127.0.0.1:4180/ or double-click `dist/playground.html` after building.

The renderer targets short, left-to-right captions. Send sentence-sized segments and reset between turns for long sessions. Complex script shaping and right-to-left layout are not yet supported. Browser tests run in Chromium.

[Contributing](https://github.com/Garfield-Wuu/Voxora/blob/main/CONTRIBUTING.md) · [Changelog](https://github.com/Garfield-Wuu/Voxora/blob/main/CHANGELOG.md) · [MIT license](https://github.com/Garfield-Wuu/Voxora/blob/main/LICENSE)
