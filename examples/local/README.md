# Local speech example

This optional demo adds **Use mic** and **Audio file** to the playground. It uses a separate Node process and a bilingual [X-ASR](https://github.com/Gilgamesh-J/X-ASR) model through [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). The component itself has no speech engine.

From the repository root, with Node.js 22.12+, curl and tar with bzip2 support installed, run

```sh
npm ci
npm run build
cd examples/local
npm ci
npm start
```

Open http://127.0.0.1:4181/ . Try a short WAV file first. **Use mic** prompts for access. **Stop** releases the microphone and flushes remaining audio. Press Ctrl+C in the terminal to close the server.

The first start downloads the [160 ms bilingual int8 model](https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-x-asr-160ms-streaming-zipformer-transducer-zh-en-punct-int8-2026-06-05.tar.bz2) from GitHub, about 134 MB compressed. The downloader checks the archive against the SHA-256 in model.mjs. Existing weights in models/zh-en are reused. The model is distributed separately under its own terms. Review the upstream project before redistribution.

The browser sends mono float PCM to the loopback server. The example does not log audio or transcripts. While listening, interim text appears in the input field. Stop recording before switching tasks. Use this as a local development example only. Do not expose the WebSocket to a network.

Tested on Apple Silicon with Chromium. Native bindings are platform specific. If a native package is missing, check that optional dependencies were installed. If port 4181 is busy, set VOXORA_PORT to another port and open the address printed at startup.
