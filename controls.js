const { themes, parameters } = customElements.get('voxora-caption')
let current = 'mono'
const names = {
  density: 'Particles',
  speed: 'Speed',
  flight: 'Flight',
  glow: 'Glow',
  spread: 'Width',
  amplitude: 'Height',
  sensitivity: 'Mic gain',
}
const sliders = new Map()
const colors = new Map()
function snippet() {
  const framework = $('framework').value
  const react = framework === 'React'
  const web = framework === 'HTML'
  const tag = web ? 'voxora-caption' : 'VoxoraCaption'
  const attrs = [
    'variant="' + $('style').value + '"',
    'theme="' + current + '"',
  ]
  for (const [name, slider] of sliders) {
    if (slider.valueAsNumber === parameters[name][2]) continue
    const v = slider.value
    attrs.push(
      react ? name + '={' + v + '}' : (web ? '' : ':') + name + '="' + v + '"',
    )
  }
  const custom = {}
  for (const [key, picker] of colors) {
    if (picker.value !== themes[current][key])
      custom['--voxora-' + key] = picker.value
  }
  if (Object.keys(custom).length) {
    attrs.push(
      react
        ? 'style={' + JSON.stringify(custom) + '}'
        : 'style="' +
            Object.entries(custom)
              .map(([k, v]) => k + ': ' + v)
              .join('; ') +
            '"',
    )
  }
  attrs.push(
    web
      ? 'transcript="Hello, Voxora."'
      : react
        ? 'transcript={text}'
        : ':transcript="text"',
  )
  const intro = web
    ? "import 'voxora'"
    : "import { VoxoraCaption } from 'voxora/" + framework.toLowerCase() + "'"
  const element =
    '<' +
    tag +
    '\n  ' +
    attrs.join('\n  ') +
    (web ? '\n></' + tag + '>' : '\n/>')
  $('code').textContent = react
    ? intro +
      '\n\nexport default function Caption({ text }) {\n  return (\n    ' +
      element.split('\n').join('\n    ') +
      '\n  )\n}'
    : web
      ? '<script type="module" src="./voxora.js"><' + '/script>\n' + element
      : '<script setup>\n' +
        intro +
        '\nconst text = "Hello, Voxora."\n<' +
        '/script>\n\n<template>\n' +
        element +
        '\n</template>'
}
function select(name) {
  current = name
  for (const btn of $('themes').children)
    btn.setAttribute('aria-pressed', String(btn.textContent === name))
  for (const [key, picker] of colors) picker.value = themes[name][key]
  for (const view of captions) {
    view.theme = name
    for (const key of colors.keys())
      view.style.removeProperty('--voxora-' + key)
  }
  snippet()
}
for (const [key, theme] of Object.entries(themes)) {
  const btn = document.createElement('button')
  btn.textContent = key
  btn.style.setProperty(
    '--chip',
    key === 'paper' ? theme.background : theme.wave,
  )
  btn.onclick = () => select(key)
  $('themes').append(btn)
}
for (const [name, [min, max, value]] of Object.entries(parameters)) {
  const label = document.createElement('label')
  const input = document.createElement('input')
  const out = document.createElement('output')
  Object.assign(input, {
    type: 'range',
    min,
    max,
    step: name === 'flight' ? 0.01 : 0.05,
    value,
    id: name,
  })
  input.oninput = () => {
    for (const view of captions) view.setAttribute(name, input.value)
    out.value = input.valueAsNumber.toFixed(2) + (name === 'flight' ? 's' : '×')
    snippet()
  }
  label.append(names[name], input, out)
  $('sliders').append(label)
  sliders.set(name, input)
  input.oninput()
}
for (const key of Object.keys(themes.mono)) {
  const picker = document.createElement('input')
  const label = document.createElement('label')
  picker.type = 'color'
  picker.oninput = () => {
    for (const view of captions)
      view.style.setProperty('--voxora-' + key, picker.value)
    snippet()
  }
  label.append(picker, key)
  $('colors').append(label)
  colors.set(key, picker)
}
$('tune').onclick = () => {
  $('settings').open = true
  $('settings').scrollIntoView({ block: 'nearest' })
  $('settings').querySelector('summary').focus()
}
$('defaults').onclick = () => {
  for (const [name, input] of sliders) {
    input.value = parameters[name][2]
    input.oninput()
  }
  select('mono')
}
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('code').textContent)
    $('copy').textContent = 'Copied'
  } catch {
    getSelection().selectAllChildren($('code'))
    $('copy').textContent = 'Selected'
  }
  setTimeout(() => ($('copy').textContent = 'Copy code'), 1600)
}
$('framework').onchange = $('style').onchange = snippet
select('mono')
