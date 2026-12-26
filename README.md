![Voxora — Voice in motion](docs/cover.png)

<p align="center">
  <a href="https://garfield-wuu.github.io/Voxora/"><b>Try it live</b></a> ·
  <a href="https://github.com/Garfield-Wuu/Voxora/releases/download/v0.1.0/playground.html">Download the playground</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

# Voxora

**Turn streaming captions into moving type.** As someone speaks, a field of dots or ASCII characters rises with the sound. Particles lift off the crest and settle into the letters of the transcript.

Voxora is a browser-native Web Component. Give it text from your speech recognizer, a chat stream, or a text field. Add audio samples if you want the motion to follow a real voice. The component has zero runtime dependencies.

![Two Voxora components rendering the same phrase in ASCII and dots](docs/preview.gif)

## Quick start

Download [voxora.js](https://github.com/Garfield-Wuu/Voxora/releases/download/v0.1.0/voxora.js) and put it next to your HTML file. Serve the directory with a local web server.

```html
<script type="module" src="./voxora.js"></script>

<voxora-caption
  variant="dots"
  transcript="Find a quiet place to watch the sunrise tomorrow."
></voxora-caption>
```

For a bundler project, install the versioned package directly from GitHub Releases.

```sh
npm install https://github.com/Garfield-Wuu/Voxora/releases/download/v0.1.0/garfield-wuu-voxora-0.1.0.tgz
```

```ts
import '@garfield-wuu/voxora'

const caption = document.createElement('voxora-caption')
caption.variant = 'ascii'
document.body.append(caption)

const input = document.createElement('input')
input.placeholder = 'Type a sentence'
input.oninput = () => { caption.transcript = input.value }
document.body.append(input)
```

The import registers the element. In server-rendered apps, load the module on the client after mount.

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

![A Chinese transcript forming from live audio samples](docs/speech.gif)

[Run the local speech example](examples/local/) to try a microphone or an audio file with an English/Chinese recognizer. It downloads a model on first use. The standalone playground uses text alone. The component never requests microphone access, stores recordings or sends network requests.

## Component API

| Input | Default | Behavior |
| --- | --- | --- |
| `transcript` attribute or property | Empty | Replace the current text. The display scrolls to the last two lines. |
| `variant` attribute or property | `dots` | Choose `dots` or `ascii`. |
| `density` attribute | `1` | Set flying particle density from 0 to 3. |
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

Use a dark background for the white particles. The text alternative exposes the full current transcript through a status region. Reduced-motion mode renders settled text immediately. Offscreen instances suspend animation.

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

[Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
