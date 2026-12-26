import {readFileSync as read, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {filename, archive, initial} from './data.js'
const raw=read(filename), data=archive(raw.toString())
assert.equal(createHash('sha256').update(raw).digest('hex'),'2e13eba58e4ccbfb9f3e8b28fd359bba337edd01717d6264ffc49f5b37fc590e')
assert.ok(data.checks.every(Boolean))
assert.deepEqual(Buffer.from(data.encode(data.runs)),raw)
assert.equal(initial().length,3)
for(const [,f] of read('sw.js','utf8').matchAll(/'\.\/([^']*)'/g))assert.ok(existsSync(f||'index.html'),f)
const manifest=JSON.parse(read('manifest.webmanifest'))
for(const {src} of manifest.icons)assert.ok(existsSync(src))
console.log('Verified 30 archived runs, exact CSV round-trip, project templates and offline assets.')
