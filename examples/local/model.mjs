import { createHash } from 'node:crypto'
import { readFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const dir = 'models/zh-en'
if (
  ['encoder.int8.onnx', 'decoder.onnx', 'joiner.int8.onnx', 'tokens.txt'].every(
    (file) => existsSync(dir + '/' + file),
  )
)
  process.exit(0)
mkdirSync(dir, { recursive: true })
const archive = 'models/voice-model.tar.bz2'
const url =
  'https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/assets/460927283'
execFileSync(
  'curl',
  [
    '-fL',
    '--retry',
    '3',
    '-H',
    'Accept: application/octet-stream',
    url,
    '-o',
    archive,
  ],
  { stdio: 'inherit' },
)
if (
  createHash('sha256').update(readFileSync(archive)).digest('hex') !==
  '8a6fca056e1a342546edd78be4d50274e2c01898e7b8ae8fc336f6410319c399'
)
  throw Error('Model checksum mismatch')
execFileSync('tar', ['xjf', archive, '--strip-components', '1', '-C', dir])
rmSync(archive)
