// The distributed classic script runs from a file, subdirectory or static server.
// Build with Node 20+ and no install. The portable index is only needed for file:// copying.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = name => readFileSync(name, 'utf8').replaceAll('\r\n','\n').trim()
const source = ['core', 'mechanics', 'automata', 'tales', 'folk', 'world', 'myths', 'quarter', 'plays', 'workshop', 'seasons', 'switch', 'stage', 'loaders', 'machines', 'carnival', 'displays', 'progress', 'actions', 'souvenirs', 'button',
  'instrument', 'fasteners', 'gauges', 'stationery', 'precision', 'signals', 'cabinet', 'contact', 'choose', 'numeric', 'range', 'compare', 'adjust', 'readouts', 'fields', 'selection', 'tint', 'pickers', 'playback', 'disclosure', 'navigation', 'rating', 'manifest']
const banner = '/*! Karakuri UI · KEYBOQ\n' + read('LICENSE') + '\n*/'
const code = banner + '\n;(() => {\n"use strict"\n' +
  source.map(name => '/* @part ' + name + ' */\n' + read('src/' + name + '.js')).join('\n\n') +
  '\n/* @part end */\n})()\n'
// A classic script has one function scope. A duplicate declaration would
// silently change an older scene when the full gallery is loaded.
const declarations=new Set()
for(const [,name] of code.matchAll(/^function (\w+)\(/gm)){
  if(declarations.has(name))throw Error('Duplicate top-level function: '+name)
  declarations.add(name)
}
writeFileSync('karakuri.js', code)

if (process.argv.includes('--portable')) {
  const files = {}
  for (const file of readdirSync('assets').filter(f => f.endsWith('.webp')).sort()) {
    files[file.slice(0, -5)] = 'data:image/webp;base64,' + readFileSync('assets/' + file).toString('base64')
  }
  writeFileSync('gallery/offline.js',
    'window.__karakuriOffline = ' + JSON.stringify({ code, files }) + '\n')
}
