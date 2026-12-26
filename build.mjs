import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
await build({
  entryPoints: ['src/index.ts'],
  target: 'es2022',
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/voxora.js',
})
const js = readFileSync('dist/voxora.js', 'utf8')
const template = readFileSync('playground.html', 'utf8').replace(
  '// controls',
  () => readFileSync('controls.js', 'utf8'),
)
writeFileSync(
  'dist/playground.html',
  template.replace(
    '<!--component-->',
    () => '<script type="module">' + js + '</script>',
  ),
)
const { outputFiles } = await build({
  entryPoints: ['examples/local/audio.ts'],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'AudioInput',
})
const local = readFileSync('dist/playground.html', 'utf8')
  .replace(
    '<!--local-->',
    '<button id="microphone">Use mic</button><button id="fileButton">Audio file</button><input type="file" id="file" accept="audio/*" hidden>',
  )
  .replace(
    '// local-input',
    () =>
      outputFiles[0].text +
      '\nconst {Input}=AudioInput;\n' +
      readFileSync('examples/local/connect.js', 'utf8'),
  )
writeFileSync('dist/local.html', local)

// Share the same registration and class identity across framework entry points.
await build({
  entryPoints: ['src/react.ts', 'src/vue.ts'],
  outdir: 'dist',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  external: ['vue', 'react'],
  plugins: [
    {
      name: 'share-core',
      setup(builder) {
        builder.onResolve({ filter: /^\.\/index\.js$/ }, () => ({
          path: './voxora.js',
          external: true,
        }))
      },
    },
  ],
})
