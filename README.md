![Voxora — Voice in motion](https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/cover.png)

<p align="center">
  <a href="https://www.npmjs.com/package/voxora">npm</a> ·
  <a href="https://garfield-wuu.github.io/Voxora/"><b>Try it live</b></a> ·
  <a href="https://github.com/Garfield-Wuu/Voxora/releases/download/v0.2.1/playground.html">Download the playground</a> ·
  <a href="https://github.com/Garfield-Wuu/Voxora/blob/main/README.zh-CN.md">简体中文</a>
</p>

# Voxora

**Turn streaming captions into moving type.** As someone speaks, a field of dots or ASCII characters rises with the sound. Particles lift off the crest and settle into the letters of the transcript.

Voxora is a browser-native Web Component. Give it text from your speech recognizer, a chat stream, or a text field. Add audio samples if you want the motion to follow a real voice. The component has zero runtime dependencies.

## Quick Start

**Using a coding agent?** Copy this one line into a chat with your project open.

```text
Follow https://garfield-wuu.github.io/Voxora/llms.txt to add Voxora particle captions using this app’s framework and package manager, bind the existing text stream or add a demo input, then verify the result and tell me where to preview it.
```

**Try it first.** Type in the [playground](https://garfield-wuu.github.io/Voxora/). Open **Motion & colors**, tune the preview, then choose **Agent** and click **Copy prompt** to take your settings with you.

![Two Voxora components rendering the same phrase in ASCII and dots](https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/preview.gif)

### Add it yourself

Install once, then choose [React](#react), [Vue](#vue) or the browser example below.

```sh
npm install voxora
```

If your registry has not synced [v0.2.1](https://github.com/Garfield-Wuu/Voxora/releases/tag/v0.2.1), download `voxora-0.2.1.tgz` and run `npm install ./voxora-0.2.1.tgz`.

Paste this into your browser entry module and start the app. Type in the input to see particles form words. No microphone or API key needed.

```js
import 'voxora'

const input = document.createElement('input')
input.placeholder = 'Type a sentence'
const caption = document.createElement('voxora-caption')
caption.theme = 'frost'
input.oninput = () => { caption.transcript = input.value }
document.body.append(input, caption)
```

Already streaming text? Pass the **full current sentence** to `transcript` on every update. For plain HTML, skip npm, download [voxora.js](https://github.com/Garfield-Wuu/Voxora/releases/download/v0.2.1/voxora.js) beside your page and serve this HTML over HTTP.

```html
<script type="module" src="./voxora.js"></script>
<voxora-caption theme="frost" transcript="Hello, Voxora."></voxora-caption>
```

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
