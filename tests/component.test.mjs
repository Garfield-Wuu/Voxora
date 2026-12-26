import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const url = new URL('../dist/playground.html', import.meta.url).href
let browser
before(async () => {
  browser = await chromium.launch()
})
after(async () => {
  await browser?.close()
})
async function open(t, width = 1150, reducedMotion = 'no-preference') {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    reducedMotion,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (req) => {
    if (!req.url().startsWith('file:')) errors.push(req.url())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.goto(url)
  await page.waitForFunction(
    () => customElements.get('voxora-caption') !== undefined,
    null,
    { timeout: 5000 },
  )
  return page
}
test('both variants render, update independently, pause and reset', async (t) => {
  const p = await open(t)
  const pixels = () =>
    p.evaluate(() =>
      Array.from(document.querySelectorAll('voxora-caption'), (e) =>
        e.shadowRoot.querySelector('canvas').toDataURL(),
      ),
    )
  await p.waitForTimeout(400)
  const first = await pixels()
  assert.notEqual(first[0], first[1])
  await p.click('#pause')
  const frozen = await pixels()
  await p.waitForTimeout(200)
  assert.deepEqual(await pixels(), frozen)
  await p.click('#pause')
  await p.waitForTimeout(200)
  assert.notDeepEqual(await pixels(), frozen)
  assert.deepEqual(
    await p.evaluate(() => {
      const [a, b] = document.querySelectorAll('voxora-caption')
      a.transcript = 'turn on the light'
      a.transcript = 'turn on the lights'
      b.reset()
      return [a.shadowRoot.querySelector('span').textContent, b.transcript]
    }),
    ['turn on the lights', ''],
  )
})
test('reduced motion, hostile text, long CJK input and phone layout', async (t) => {
  const p = await open(t, 320, 'reduce')
  const value = '<svg onload=alert(1)>🌙今天想看海。'.repeat(7)
  await p.fill('#phrase', value)
  assert.deepEqual(
    await p.evaluate(() => {
      const el = document.querySelector('voxora-caption')
      return [
        document.documentElement.scrollWidth <= innerWidth,
        el.transcript,
        el.shadowRoot.querySelector('svg'),
      ]
    }),
    [true, value, null],
  )
  const pixels = () =>
    p
      .locator('voxora-caption')
      .first()
      .locator('canvas')
      .evaluate((el) => el.toDataURL())
  const before = await pixels()
  await p.waitForTimeout(150)
  assert.equal(await pixels(), before)
  await p.click('#sample')
  assert.notEqual(await pixels(), before)
})
test('PCM input, audio decay, detach and reconnect', async (t) => {
  const p = await open(t)
  const energy = () =>
    p.evaluate(() => {
      const c = document
        .querySelector('voxora-caption')
        .shadowRoot.querySelector('canvas')
      const data = c
        .getContext('2d')
        .getImageData(0, c.height * 0.45, c.width, c.height * 0.55).data
      let sum = 0
      for (let i = 3; i < data.length; i += 4) sum += data[i]
      return sum
    })
  await p.evaluate(() => {
    const el = document.querySelector('voxora-caption')
    el.reset()
    const parent = el.parentNode
    el.remove()
    parent.append(el)
    el.pushAudio(new Float32Array())
  })
  await p.waitForTimeout(130)
  const quiet = await energy()
  await p.evaluate(() => {
    window.feed = setInterval(
      () =>
        document
          .querySelector('voxora-caption')
          .pushAudio(new Float32Array(512).fill(0.3)),
      20,
    )
  })
  await p.waitForTimeout(330)
  const loud = await energy()
  assert(loud > quiet * 2)
  await p.evaluate(() => clearInterval(window.feed))
  await p.waitForTimeout(850)
  assert((await energy()) < loud / 2)
})

test('presets, per-instance CSS, clamped tuning and snippet generation', async (t) => {
  const p = await open(t, 375)
  await p.click('#themes button:text("paper")')
  await p.click('#settings summary')
  const host = p.locator('voxora-caption').first()
  assert.equal(
    await host.evaluate((e) => getComputedStyle(e).backgroundColor),
    'rgb(245, 243, 238)',
  )
  await p.fill('#flight', '0.75')
  await p.fill('#colors input[type=color] >> nth=3', '#ffee22')
  await p.selectOption('#framework', 'Vue')
  const code = await p.textContent('#code')
  assert.match(code, /voxora\/vue/)
  assert.match(code, /:flight="0.75"/)
  assert.match(code, /--voxora-wave: #ffee22/)
  await p.selectOption('#framework', 'React')
  assert.match(await p.textContent('#code'), /flight=\{0.75\}/)
  await p.click('#defaults')
  assert.equal(await host.getAttribute('theme'), 'mono')
  assert.equal(await host.getAttribute('flight'), '0.47')
  const values = await host.evaluate((el) => {
    el.setAttribute('density', '99')
    el.setAttribute('speed', 'oops')
    el.setAttribute('amplitude', '-1')
    el.style.setProperty('--voxora-particle', '#de1234')
    el.theme = 'toString'
    return [
      el.motion.density,
      el.motion.speed,
      el.motion.amplitude,
      el.theme,
      document.body.scrollWidth,
    ]
  })
  assert.deepEqual(values, [3, 1, 0, 'mono', 375])
})

test('agent prompts export settings in one sentence without transcript data', async (t) => {
  const p = await open(t, 360)
  await p.fill('#phrase', 'Private transcript')
  await p.click('#themes button:text("jade")')
  await p.click('#settings summary')
  await p.selectOption('#style', 'ascii')
  await p.fill('#flight', '0.72')
  await p.fill('#colors input[type=color] >> nth=3', '#885522')
  for (const language of ['Agent', 'zh']) {
    await p.selectOption('#framework', language)
    const prompt = await p.textContent('#code')
    assert.match(prompt, /Voxora\/llms\.txt/)
    assert.match(prompt, /theme="jade"/)
    assert.match(prompt, /variant="ascii"/)
    assert.match(prompt, /flight=0.72/)
    assert.match(prompt, /--voxora-wave=#885522/)
    assert.match(prompt, language === 'zh' ? /输入框/ : /demo input/)
    assert.doesNotMatch(prompt, /Private transcript|\n/)
    assert.equal(await p.textContent('#copy'), 'Copy prompt')
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 360)
  }
  await p.selectOption('#framework', 'HTML')
  assert.equal(await p.textContent('#copy'), 'Copy code')
  assert.match(await p.textContent('#code'), /<voxora-caption/)
})

test('Duo exports one real theme at a time and preserves independent overrides', async (t) => {
  const p = await open(t, 390)
  await p.goto(url + '#settings')
  const views = p.locator('voxora-caption')
  await p.waitForSelector('#colors input')
  assert.deepEqual(
    await views.evaluateAll((els) => els.map((el) => el.theme)),
    ['frost', 'ember'],
  )
  assert.match(await p.textContent('#code'), /theme="ember"/)
  const wave = p.locator('#colors input').nth(3)
  await wave.fill('#e312ab')
  assert.deepEqual(
    await views.evaluateAll((els) =>
      els.map((el) => el.style.getPropertyValue('--voxora-wave')),
    ),
    ['', '#e312ab'],
  )
  await p.selectOption('#style', 'ascii')
  assert.equal(await wave.inputValue(), '#67c7fa')
  assert.match(await p.textContent('#code'), /theme="frost"/)
  assert.doesNotMatch(await p.textContent('#code'), /#e312ab|theme="duo"/)
  await p.selectOption('#framework', 'React')
  await p.selectOption('#style', 'dots')
  assert.equal(await wave.inputValue(), '#e312ab')
  assert.match(await p.textContent('#code'), /#e312ab/)
  await p.click('#themes button:text("jade")')
  assert.doesNotMatch(await p.textContent('#code'), /#e312ab/)
  assert.equal(await p.isVisible('#variantHint'), false)
})
