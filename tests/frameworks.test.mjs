import { test } from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { createElement } from 'react'
import { renderToString as reactSSR } from 'react-dom/server'
import { h } from 'vue'
import { renderToString as vueSSR } from 'vue/server-renderer'
import { VoxoraCaption as ReactCaption } from 'voxora/react'
import { VoxoraCaption as VueCaption } from 'voxora/vue'

test('framework modules import and server render without the DOM', async () => {
  const props = { transcript: 'light < dark', theme: 'ember' }
  for (const html of [
    reactSSR(createElement(ReactCaption, props)),
    await vueSSR(h(VueCaption, props)),
  ]) {
    assert.match(html, /voxora-caption/)
    assert.match(html, /theme="ember"/)
    assert.match(html, /light &lt; dark/)
    assert.doesNotMatch(html, /paused/)
  }
})
test('React and Vue share one element, update props and expose audio handles', async (t) => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.setContent('<div id="react"></div><div id="vue"></div>')
  const { outputFiles } = await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
     import {VoxoraCaption as R} from 'voxora/react'
     import {VoxoraCaption as V} from 'voxora/vue'
     import {createElement,createRef} from 'react'
     import {createRoot} from 'react-dom/client'
     import {createApp,h,ref} from 'vue'
     const react=createRoot(document.querySelector('#react'))
     const r=createRef(), v=ref(null),data=ref({})
     const vue=createApp({render:()=>h(V,{...data.value,ref:v})})
     vue.mount('#vue')
     window.update=props=>{
       react.render(createElement(R,{...props,ref:r}))
       data.value=props
     }
     window.reset=()=>[v.value,r.current].forEach(api=>{
       api.pushAudio(new Float32Array([.4,.5]))
       api.reset()
     })
     window.cleanup=()=>{react.unmount();vue.unmount()}
     window.update({transcript:'Hello',variant:'ascii',theme:'ember',paused:true,amplitude:.65})
   `,
    },
    bundle: true,
    write: false,
    format: 'iife',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  await page.addScriptTag({ content: outputFiles[0].text })
  await page.waitForFunction(
    () =>
      document.querySelectorAll('voxora-caption[paused][transcript="Hello"]')
        .length === 2,
    null,
    { timeout: 3000 },
  )
  const inspect = () =>
    page
      .locator('voxora-caption')
      .evaluateAll((nodes) =>
        nodes.map((el) => [
          el.variant,
          el.theme,
          el.paused,
          el.getAttribute('amplitude'),
          el.transcript,
        ]),
      )
  assert.deepEqual(
    await inspect(),
    Array(2).fill(['ascii', 'ember', true, '0.65', 'Hello']),
  )
  await page.evaluate(() =>
    window.update({ transcript: '你好', theme: 'jade', paused: false }),
  )
  await page.waitForFunction(
    () =>
      document.querySelectorAll('voxora-caption[transcript="你好"]').length ===
      2,
    null,
    { timeout: 3000 },
  )
  assert.deepEqual(
    await inspect(),
    Array(2).fill(['dots', 'jade', false, null, '你好']),
  )
  await page.evaluate(() => window.reset())
  assert.deepEqual(
    (await inspect()).map((s) => s.at(-1)),
    ['', ''],
  )
  await page.evaluate(() => window.cleanup())
  assert.equal(await page.locator('voxora-caption').count(), 0)
  assert.deepEqual(errors, [])
})
