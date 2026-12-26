let input
function lock(on) {
  for (const el of [
    phrase,
    $('sample'),
    $('replay'),
    $('pause'),
    $('fileButton'),
  ])
    el.disabled = on
  $('microphone').textContent = on ? 'Stop' : 'Use mic'
}
function start(file) {
  if (input) {
    input.stop()
    return
  }
  phrase.value = ''
  replay()
  lock(true)
  input = new Input({
    status: (s) => ($('notice').textContent = s),
    text: (s) => {
      phrase.value = s
      update()
    },
    samples: (s) => captions.forEach((el) => el.pushAudio(s)),
    end: (s) => {
      $('notice').textContent = s
      input = undefined
      lock(false)
    },
  })
  input.start(file)
}
$('microphone').onclick = () => start()
$('fileButton').onclick = () => $('file').click()
$('file').onchange = (e) => {
  const file = e.target.files[0]
  if (file) start(file)
  e.target.value = ''
}
$('notice').textContent = 'Local transcription · Audio stays on this computer.'
window.addEventListener('pagehide', () => input?.finish('Stopped.'))
