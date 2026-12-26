// Send mono PCM in small blocks to the loopback recognizer. The worklet's
// output is silent: microphone monitoring would otherwise cause feedback.
const processor = `
class Tap extends AudioWorkletProcessor {
  constructor(){
    super()
    this.block=new Float32Array(1024)
    this.n=0
    this.port.onmessage=()=>{
      if(this.n)this.port.postMessage(this.block.slice(0,this.n))
      this.port.postMessage(null)
    }
  }
  process(inputs){
    const channels=inputs[0]
    if(channels.length){
      for(let i=0;i<channels[0].length;i++){
        let s=0
        for(const channel of channels)s+=channel[i]
        this.block[this.n++]=s/channels.length
        if(this.n===this.block.length){
          this.port.postMessage(this.block)
          this.n=0
        }
      }
    }
    return true
  }
}
registerProcessor('voxora-input',Tap)`

type Actions = {
  samples: (s: Float32Array) => void
  text: (value: string) => void
  status: (s: string) => void
  end: (s: string) => void
}
export class Input {
  context?: AudioContext
  media?: MediaStream
  file?: HTMLAudioElement
  socket?: WebSocket
  tap?: AudioWorkletNode
  closing = false
  closed = false
  timeout?: number
  constructor(private actions: Actions) {}
  async start(file?: File) {
    const a = this.actions
    try {
      a.status(file ? 'Opening audio…' : 'Waiting for microphone access…')
      const ctx = (this.context = new AudioContext())
      const resumed = ctx.resume()
      let source: AudioNode
      if (file) {
        const audio = (this.file = new Audio(URL.createObjectURL(file)))
        audio.onended = () => this.stop()
        audio.onerror = () => this.finish('Try a WAV or MP3 file.')
        source = ctx.createMediaElementSource(audio)
        source.connect(ctx.destination)
      } else {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        })
        if (this.closed) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        this.media = stream
        stream
          .getTracks()
          .forEach((track) => (track.onended = () => this.stop()))
        source = ctx.createMediaStreamSource(stream)
      }
      await resumed
      if (this.closed) return
      const url = URL.createObjectURL(
        new Blob([processor], { type: 'text/javascript' }),
      )
      try {
        await ctx.audioWorklet.addModule(url)
      } finally {
        URL.revokeObjectURL(url)
      }
      if (this.closed) return
      const tap = (this.tap = new AudioWorkletNode(ctx, 'voxora-input'))
      const ws = (this.socket = new WebSocket(
        'ws://' + location.host + '/listen',
      ))
      let committed = '',
        last = ''
      ws.onmessage = (e) => {
        if (this.closed) return
        const { text, final, done } = JSON.parse(e.data)
        const separator =
          /[a-z0-9.!?]$/i.test(committed) && /^[a-z0-9]/i.test(text) ? ' ' : ''
        last = (committed + separator + text).replace(
          /([，。！？、]) +(?=[\u3400-\u9fff])/g,
          '$1',
        )
        a.text(last)
        if (final) committed = last
        if (done)
          this.finish(last ? 'Transcription complete.' : 'No speech detected.')
      }
      ws.onclose = (e) => this.finish('Connection closed ' + e.code)
      ws.onerror = () => this.finish('Start the local server first.')
      ws.onopen = async () => {
        if (this.closed) return
        ws.send(String(ctx.sampleRate))
        tap.port.onmessage = ({ data }) => {
          if (ws.readyState !== WebSocket.OPEN) return
          if (!data) {
            tap.port.onmessage = null
            ws.send('end')
            this.release()
            return
          }
          if (ws.bufferedAmount > 2000000) {
            this.finish('Recognizer overloaded. Please restart.')
            return
          }
          a.samples(data)
          ws.send(data.buffer)
        }
        source.connect(tap)
        tap.connect(ctx.destination)
        a.status(file ? 'Transcribing audio locally…' : 'Listening locally…')
        if (this.file)
          try {
            await this.file.play()
          } catch {
            this.finish('Could not play this file. Try a WAV file.')
          }
      }
    } catch (e) {
      this.finish(
        e instanceof DOMException && e.name === 'NotAllowedError'
          ? 'Microphone denied. Try a file instead.'
          : 'Audio unavailable. Check your device and permissions.',
      )
    }
  }
  release() {
    this.media?.getTracks().forEach((track) => track.stop())
    if (this.file) {
      this.file.onended = this.file.onerror = null
      this.file.pause()
      URL.revokeObjectURL(this.file.src)
      this.file = undefined
    }
    if (this.context?.state !== 'closed') void this.context?.close()
  }
  stop() {
    if (this.closing || this.closed) return
    this.closing = true
    this.media?.getTracks().forEach((track) => track.stop())
    this.file?.pause()
    if (this.tap && this.socket?.readyState === WebSocket.OPEN) {
      this.actions.status('Finishing…')
      this.tap.port.postMessage('flush')
      this.timeout = window.setTimeout(
        () => this.finish('Transcription timed out.'),
        4000,
      )
    } else this.finish('Stopped.')
  }
  finish(status: string) {
    if (this.closed) return
    this.closed = true
    clearTimeout(this.timeout)
    this.release()
    this.socket?.close()
    this.actions.end(status)
  }
}
