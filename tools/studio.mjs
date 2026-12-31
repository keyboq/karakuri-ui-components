// A standalone, offline motion inspector. Only include artwork used by
// the stage collection and playback controls. Do not load this on the website.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('..',import.meta.url))
process.chdir(root)
await import('../build.mjs')
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n')
const base=file=>fs.readFileSync(path.join(root,file)).toString('base64')
const runtime=read('karakuri.js')
const reg=vm.runInNewContext(runtime.replace(/\}\)\(\)\s*$/, 'return registry })()'), {document:{currentScript:null},HTMLElement:class{},customElements:{define(){},get(){}}})
const catalog=vm.runInNewContext(read('gallery/catalog.js')+';window.KarakuriCatalogue',{window:{}})
const pick=t=>catalog(t).items.filter(row=>row.kind==='switch'&&row.scene)
  .sort((a,b)=>Number(b.isNew)-Number(a.isNew))
const en=pick((ja,en)=>en)
const story=pick(ja=>ja).map((e,i)=>({id:e.id,isNew:e.isNew,name:[e.name(),en[i].name()],detail:[e.detail(),en[i].detail()],type:e.type}))
const assets=new Set()
const include=(kind,scene,theme,type)=>reg.filesFor(kind,scene,theme,type,false).forEach(name=>assets.add(name))
for(const {id,type} of story)for(const material of ['gold','silver','copper','maple','walnut'])include('switch',id,material,type)
for(const [kind,scene] of [['select','sign'],['playback','reels'],['choice','signalbox'],['slider','fader']])include(kind,scene,'gold','rack')
const table=Object.fromEntries([...assets].map(name=>[name,'data:image/webp;base64,'+base('assets/'+name+'.webp')]))
const js=runtime.replace('/*@karakuri-assets*/ {}',()=>JSON.stringify(table))
if(!js.includes('data:image/webp;base64,'))throw Error('Missing artwork')
const version=JSON.parse(read('package.json')).version
const html=`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>からくり映写室 · Karakuri UI</title>
<style>
/* ${read('gallery/OFL.txt').replaceAll('*/','* /')} */
@font-face{font-family:Zen;src:url(data:font/woff2;base64,${base('gallery/zen-maru.woff2')}) format('woff2');font-weight:700;font-display:swap}
*{box-sizing:border-box}
:root{--ink:#fff6e6;--gold:#edc78b;--karakuri-text:#fff6e6;--soft:#d7c7b2;--rule:#ffffff26}
body{margin:0;background:#171817;color:var(--ink);min-height:100svh;font:700 16px/1.6 Zen,system-ui,sans-serif}
body:before{content:'';position:fixed;inset:0;pointer-events:none;z-index:-1;background:radial-gradient(ellipse at 37% 36%,#322921,#171817 68%)}
main{width:min(1140px,93vw);margin:auto;padding:0 0 24px}
header,footer,.brand,.nav,.index,.row{display:flex;gap:12px;align-items:center;justify-content:space-between}
header{min-height:78px;padding:12px 0 13px;border-bottom:1px solid var(--rule)}
.brand{justify-content:flex-start;gap:9px;font-size:22px;letter-spacing:-.05em;line-height:1}
.brand img{width:33px;height:33px;filter:brightness(0) invert(1)}
.brand span{font-size:15px;letter-spacing:0;padding-left:18px;border-left:1px solid var(--rule);margin-left:9px;color:var(--gold);line-height:1.6}
button,select{cursor:pointer;color:inherit;font:inherit;background:transparent;border:1px solid #ffffff40;min-height:43px;font-size:15px}
button{border-radius:99px;padding:0 16px}
button:hover,select:hover{border-color:var(--gold);color:var(--gold)}
button:focus-visible,select:focus-visible,[tabindex]:focus-visible{outline:3px solid #fbdca8;outline-offset:5px}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 322px;align-items:center;gap:clamp(30px,5vw,72px);padding:clamp(22px,6vh,62px) 0}
.show,.desk{min-width:0}
h1{font-size:clamp(26px,3vw,38px);line-height:1.28;margin:0;letter-spacing:.01em;text-wrap:balance}
.headline{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 0 20px}
.nav{gap:8px}.nav button{font:400 25px Arial,sans-serif;line-height:1;padding:0;width:45px;height:45px}
.index,footer{font:700 13px/1.35 ui-monospace,Consolas,monospace;letter-spacing:.085em;color:var(--gold)}
.index{justify-content:flex-start;margin-bottom:10px}
#film{display:block;border-radius:19px;overflow:hidden;cursor:pointer;background:#120f0d;aspect-ratio:680/500;outline-offset:4px;box-shadow:0 0 0 1px #f5c88a36}
karakuri-stage{width:100%;pointer-events:none}#seek{--karakuri-text:#fff6e6}#film:active{outline:1px solid var(--gold)}
#desc{font-size:16px;color:var(--soft);margin:16px 0 0;text-wrap:pretty;line-height:1.85}
.desk{display:grid;justify-items:center;gap:18px}
.desk>div{width:min(100%,305px);display:grid;gap:6px;justify-items:center}
.desk .row{display:flex;width:100%;justify-content:space-between;color:var(--gold);font-size:14px}
select{border-radius:9px;padding:6px 11px;font-size:14px;background:#231f1b}
.step button{font-size:13px;min-height:40px;padding:0 6px;min-width:29%}.step button:disabled{opacity:.43;cursor:default}#tip{color:var(--soft);font-size:14px;line-height:1.85;border-top:1px solid var(--rule);padding-top:14px;margin:0;width:min(305px,100%)}
footer{border-top:1px solid var(--rule);padding-top:18px;color:var(--soft);letter-spacing:.025em;font-size:12px}
@media(max-width:820px){
 main{width:min(92vw,620px)}
 .grid{grid-template-columns:1fr;gap:22px}
 .desk{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;align-items:start}
 .desk>div{margin:0 auto}
 #tip{grid-column:1/-1;width:100%;text-align:center}
}
@media(max-width:620px){
 .desk{grid-template-columns:minmax(0,1fr);gap:15px}
 main{max-width:480px}header{min-height:64px}.brand{font-size:17px;gap:5px}.brand img{width:25px;height:25px}
 .brand span{font-size:13px;margin-left:4px;padding-left:9px}
 h1{font-size:clamp(21px,5.6vw,26px)}
 .index{font-size:11px;margin-bottom:6px}.headline{margin-bottom:13px}
 #lang{padding:0 10px;font-size:13px}
 .nav{gap:6px}.nav button{width:43px;height:43px}
 #desc{font-size:14px;margin-top:11px}.grid{padding-top:18px}
 .desk>div{gap:5px}.desk .row{font-size:13px}
 footer{font-size:10px}#tip{text-align:left;max-width:305px}
}
</style></head>
<body><main>
<header><div class="brand"><img alt="" src="data:image/png;base64,${base('gallery/kibokun.png')}">KEYBOQ<span id="title">からくり映写室</span></div><button id="lang">English</button></header>
<div class="grid">
<section class="show">
  <div class="index" id="index"></div>
  <div class="headline"><h1 aria-live="polite" id="name"></h1><div class="nav">
  <button id="prev">←</button><button id="next">→</button></div></div>
  <div id="film" role="button" tabindex="0"></div>
  <p id="desc"></p>
</section>
<section class="desk">
  <div><div class="row"><span id="playLabel"></span><span id="dir"></span></div><karakuri-playback id="run" scene="reels" theme="gold"></karakuri-playback></div>
  <div><karakuri-slider id="seek" scene="fader" min="0" max="100" value="0" step="1" theme="gold"></karakuri-slider><div class="row step"><button id="back"></button><button id="reverse"></button><button id="ahead"></button></div></div>
  <div><div class="row" id="speedLabel"></div><karakuri-choice id="speed" scene="signalbox" theme="gold" options="0.25×|0.5×|1×" value="1"></karakuri-choice></div>
  <div><div class="row" id="listLabel"></div><karakuri-select id="list" scene="sign" theme="gold"></karakuri-select></div>
  <div><div class="row"><label for="finish" id="material"></label><select id="finish"></select></div></div>
  <p id="tip"></p>
</section>
</div>
<footer><span>© KEYBOQ</span><span>KARAKURI UI　/　${version}</span></footer>
</main>
<script>${js}</script>
<script>
(()=>{
 const list=${JSON.stringify(story).replaceAll('<','\\u003c')}
 const $=id=>document.getElementById(id)
 const args=new URLSearchParams(location.search)
 let index=Math.max(0,list.findIndex(s=>s.id===args.get('scene')))
 let en=Number(args.get('lang')==='en'),t=1,dir=-1,frame=0,prev=0,sw
 const tr=(ja,eng)=>en?eng:ja
 const text=(key,j,e)=>$(key).textContent=tr(j,e)
 function pause(){cancelAnimationFrame(frame);frame=0;prev=0;$('run').checked=false}
 function paint(v){
    t=Math.max(0,Math.min(1,v))
    sw.paint(t)
    const n=Math.round(t*100)
    if($('seek').value!==n)$('seek').value=n
    if(t===1||t===0){pause();dir=t===1?-1:1}
    text('dir',dir===1?'開く →':'← 閉じる',dir===1?'Open →':'← Close')
    $('reverse').disabled=t<=0||t>=1
    $('back').disabled=t<=0
    $('ahead').disabled=t>=1
 }
 function loop(time){
    // The first tick at either endpoint must leave the resting position.
    const dt=Math.max(1,Math.min(time-prev,100))
    prev=time
    paint(t+dir*dt*[.25,.5,1][$('speed').value]/2400)
    if($('run').checked)frame=requestAnimationFrame(loop)
 }
 function play(go){
    pause()
    if(go){prev=performance.now();$('run').checked=true;frame=requestAnimationFrame(loop)}
 }
 function load(n){
    pause()
    index=(n+list.length)%list.length
    const item=list[index]
    $('list').value=index
    $('name').textContent=item.name[en]
    $('desc').textContent=item.detail[en]
    $('index').textContent='SCENE　'+String(index+1).padStart(2,'0')+'　/　'+list.length+(item.isNew?tr('　 新着','　 NEW'):'')
    const stage=document.createElement('karakuri-stage')
    stage.setAttribute('scene',item.id)
    stage.inert=true
    sw=document.createElement('karakuri-switch')
    sw.setAttribute('theme',$('finish').value)
    sw.setAttribute('type',item.type)
    sw.setAttribute('label',item.name[en])
    stage.append(sw)
    $('film').replaceChildren(stage)
    $('film').setAttribute('aria-label',item.name[en]+tr('を再生・一時停止',' · Play or pause'))
    paint(t)
 }
 function speak(){
    document.documentElement.lang=en?'en':'ja'
    text('title','からくり映写室','Karakuri Studio')
    document.title=$('title').textContent+' · Karakuri UI'
    text('lang','English','日本語')
    $('prev').setAttribute('aria-label',tr('前の作品','Previous scene'))
    $('next').setAttribute('aria-label',tr('次の作品','Next scene'))
    text('playLabel','歯車を動かす','Playback')
    text('speedLabel','再生速度','Speed')
    text('listLabel','作品を選ぶ','Scene')
    text('material','スイッチの素材','Switch finish')
    text('tip','画面を押すと動き、もう一度押すと止まります。つまみやコマ送りで、歯車と人形のつながりを観察できます。','Press the scene to play or pause. Drag the slider or step a frame at a time to trace how the gears move the figures.')
    for(const [key,name] of Object.entries({list:$('listLabel').textContent,run:tr('再生・一時停止','Play / Pause'),speed:$('speedLabel').textContent,seek:tr('開き具合（%）','Open (%)')}))$(key).setAttribute('label',name)
    $('list').setAttribute('options',list.map(s=>s.name[en]).join('|'))
    const last=$('finish').value
    $('finish').replaceChildren(...[['gold','ゴールド','Gold'],['silver','シルバー','Silver'],['copper','コッパー','Copper'],['maple','メープル','Maple'],['walnut','ウォールナット','Walnut']].map(row=>new Option(row[en+1],row[0])))
    $('finish').value=last||'gold'
    text('back','− 1コマ','− 1 frame')
    text('reverse','反転','Reverse')
    text('ahead','＋ 1コマ','+ 1 frame')
    load(index)
 }
 $('prev').onclick=()=>load(index-1)
 $('next').onclick=()=>load(index+1)
 $('reverse').onclick=()=>{dir*=-1;paint(t)}
 $('back').onclick=()=>{pause();paint((Math.round(t*100)-1)/100)}
 $('ahead').onclick=()=>{pause();paint((Math.round(t*100)+1)/100)}
 $('lang').onclick=()=>{en=1-en;speak()}
 $('finish').onchange=()=>load(index)
 $('list').addEventListener('change',()=>load($('list').value))
 $('seek').addEventListener('input',()=>{pause();paint($('seek').value/100)})
 $('run').addEventListener('change',()=>play($('run').checked))
 $('film').onclick=()=>play(!$('run').checked)
 $('film').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)$('film').click()}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 speak()
})()
</script>
</body></html>`
const dest=path.join(root,'preview','Karakuri-Studio.html')
fs.mkdirSync(path.dirname(dest),{recursive:true})
fs.writeFileSync(dest,html)
console.log(dest,story.length,'scenes,',assets.size,'assets,',Buffer.byteLength(html),'bytes')
