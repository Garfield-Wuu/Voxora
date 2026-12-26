const { themes, parameters } = customElements.get('voxora-caption')
let selection = 'mono'
function themeFor(variant) {
  if (selection !== 'duo') return selection
  return variant === 'ascii' ? 'frost' : 'ember'
}
function syncColors() {
  const view = Array.from(captions).find((v) => v.variant === $('style').value)
  for (const [key, picker] of colors) {
    picker.value =
      view.style.getPropertyValue('--voxora-' + key) || themes[view.theme][key]
  }
}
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
const guide = 'https://garfield-wuu.github.io/Voxora/llms.txt'
let copyTimer
let copyLabel
function snippet() {
  const current = themeFor($('style').value)
  const framework = $('framework').value
  const agent = framework === 'Agent' || framework === 'zh'
  clearTimeout(copyTimer)
  copyLabel = agent ? 'Copy prompt' : 'Copy code'
  $('copy').textContent = copyLabel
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
    if (agent) attrs.push(name + '=' + v)
    else
      attrs.push(
        react
          ? name + '={' + v + '}'
          : (web ? '' : ':') + name + '="' + v + '"',
      )
  }
  const custom = {}
  for (const [key, picker] of colors) {
    if (picker.value !== themes[current][key])
      custom['--voxora-' + key] = picker.value
  }
  if (agent) {
    for (const [key, value] of Object.entries(custom))
      attrs.push(key + '=' + value)
    const settings = attrs.join(', ')
    $('code').textContent =
      framework === 'zh'
        ? `请按 ${guide} 为当前项目接入 Voxora 粒子字幕（${settings}），自动匹配框架和包管理器，优先绑定现有文本流，没有就用输入框演示，运行验证后告诉我在哪里预览。`
        : `Follow ${guide} to add Voxora particle captions (${settings}) using this app’s framework and package manager, bind the existing text stream or add a demo input, then verify the result and tell me where to preview it.`
    return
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
  selection = name
  $('variantHint').hidden = name !== 'duo'
  for (const btn of $('themes').children)
    btn.setAttribute('aria-pressed', String(btn.textContent === name))
  for (const view of captions) {
    view.theme = themeFor(view.variant)
    for (const key of colors.keys())
      view.style.removeProperty('--voxora-' + key)
  }
  syncColors()
  snippet()
}
for (const [key, theme] of Object.entries({
  duo: { wave: 'linear-gradient(120deg,#73cdff 50%,#ff8356 50%)' },
  ...themes,
})) {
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
      if (selection !== 'duo' || view.variant === $('style').value)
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
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => ($('copy').textContent = copyLabel), 1600)
}
$('framework').onchange = snippet
$('style').onchange = () => {
  syncColors()
  snippet()
}
select('duo')
function revealSettings() {
  if (location.hash === '#settings') $('settings').open = true
}
window.addEventListener('hashchange', revealSettings)
revealSettings()
