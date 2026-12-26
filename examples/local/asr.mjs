import sherpa from 'sherpa-onnx-node'
import { fileURLToPath } from 'node:url'
import { accessSync } from 'node:fs'
function model(name) {
  const file = fileURLToPath(new URL('./models/zh-en/' + name, import.meta.url))
  accessSync(file)
  return file
}

const recognizer = new sherpa.OnlineRecognizer({
  featConfig: { sampleRate: 16000, featureDim: 80 },
  modelConfig: {
    transducer: {
      encoder: model('encoder.int8.onnx'),
      decoder: model('decoder.onnx'),
      joiner: model('joiner.int8.onnx'),
    },
    tokens: model('tokens.txt'),
    numThreads: 2,
    provider: 'cpu',
    debug: 0,
  },
  decodingMethod: 'greedy_search',
  enableEndpoint: 1,
  rule1MinTrailingSilence: 2.4,
  rule2MinTrailingSilence: 1.1,
  rule3MinUtteranceLength: 24,
})

// Send the whole current utterance on each revision. Clients keep committed
// segments locally. No transcript or audio is persisted by this service.
export function transcriber(sampleRate, send) {
  const stream = recognizer.createStream()
  let previous = ''
  return (samples) => {
    const done = !samples
    stream.acceptWaveform({
      sampleRate,
      samples: samples ?? new Float32Array(Math.round(sampleRate * 0.75)),
    })
    if (done) stream.inputFinished()
    while (recognizer.isReady(stream)) recognizer.decode(stream)
    const text = recognizer.getResult(stream).text.trim()
    const final = done || recognizer.isEndpoint(stream)
    if (text !== previous || final) send({ text, final, done })
    previous = text
    if (final && !done) {
      recognizer.reset(stream)
      previous = ''
    }
  }
}
