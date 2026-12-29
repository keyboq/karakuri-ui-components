// Produce a private, static preview. It never writes to a production checkout.
import {cpSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const root=fileURLToPath(new URL('..',import.meta.url))
const target=join(root,'preview','products','karakuri-ui')
process.argv.push('--portable')
await import('../build.mjs')
mkdirSync(target,{recursive:true})
for(const entry of ['assets','karakuri.js','LICENSE','examples','gallery','index.html']){
  cpSync(join(root,entry),join(target,entry),{recursive:true})
}
if(!readFileSync(join(target,'index.html'),'utf8').includes('noindex')){
  throw new Error('The preview must retain its noindex marker.')
}
writeFileSync(join(root,'preview','index.html'),
  '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex,nofollow">'+
  '<title>Karakuri UI · KEYBOQ</title><meta http-equiv="refresh" content="0;url=./products/karakuri-ui/index.html">'+
  '<a href="./products/karakuri-ui/index.html">Karakuri UI</a>')
console.log(target)
