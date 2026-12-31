(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const url = new URL(location.href)
  const originalTitle=document.title
  let lang = url.searchParams.get('lang') === 'en' ? 'en' : 'ja'
  const tr = (ja,en) => lang === 'ja' ? ja : en
  const {items,finishes,kinds,styles,switches}=KarakuriCatalogue(tr)
  const selected=(list,key,fallback=list[0][0])=>list.find(x=>x[0]===url.searchParams.get(key))?.[0]||fallback
  let theme=selected(finishes,'theme'), kind=selected(kinds,'kind'), style=selected(styles,'style')
  let subtype=kind==='switch'?selected(switches,'switch','all'):'all'
  const hash=new URLSearchParams(url.hash.slice(1))
  const solo=items.find(entry=>entry.id===hash.get('demo'))
  const numeric=new Set(['compare','range','meter','counter','select','loader','slider','stepper','choice','tabs','pager','rating'])
  const checks=new Set(['switch','contact','check','playback'])
  const bounded=(entry,n)=>{
    const [min,max]=KarakuriExport.limits(entry.kind)
    return Number.isFinite(n)?Math.round(Math.min(max,Math.max(min,n))):entry.value
  }
  const query=$('search')
  query.value=(url.searchParams.get('q')||'').slice(0,80)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const icons={
    all:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    switch:'<rect x="2" y="6" width="20" height="12" rx="6"/><circle cx="15.5" cy="12" r="2.8" fill="currentColor"/>',
    button:'<path d="M5 15h14a2 2 0 0 1 2 2v2H3v-2a2 2 0 0 1 2-2ZM6 15v-5a6 6 0 0 1 12 0v5M9 10a3 3 0 0 1 3-3"/>',
    loader:'<path d="M21 12a9 9 0 1 1-9-9m4 1 1 .5m3 3 .5 1"/><path d="M12 12l4-4"/>',
    check:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m7 12 3.5 3.5L17 9"/>',
    choice:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
    compare:'<path d="M12 2v20M9 5H3v14h6m6-14h6v14h-6M8 10l-2 2 2 2m8-4 2 2-2 2"/>',
    range:'<path d="M3 12h18M6 5v14M18 5v14M4 5h4m8 14h4"/>',
    slider:'<path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
    stepper:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M5 12h4m6 0h4m-2-2v4"/>',
    meter:'<path d="M3 17a9.3 9.3 0 1 1 18 0H3Zm9-3 4-6M5 12h1m12 0h1M12 5v2"/><circle cx="12" cy="14" r="1"/>',
    counter:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M7 10h1v5m6-5h3v2l-3 2v1h3M11 5v14"/>',
    select:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 12h4m3-1 2.5 3 2.5-3"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    playback:'<path d="M4 5v14l9-7-9-7Zm12 1v12m4-12v12"/>',
    color:'<path d="M12 2c-2 5-7 9-7 13a7 7 0 0 0 14 0c0-4-5-8-7-13ZM9 15c0 2 1 3 3 3"/>',
    date:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18m-13 4h3m4 0h1m-8 3h3"/>',
    time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    tabs:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 10h20M9 4v6m6-6v6"/>',
    pager:'<path d="m7 8-4 4 4 4m10-8 4 4-4 4M12 8v8"/>',
    rating:'<path d="m12 3 3 6 6.5 1-4.8 4.7 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 10 9 9Z"/>',
    disclosure:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 7 4 3 4-3M3 14h18"/>',
    external:'<path d="M13 4h7v7M20 4 9 15M10 5H4v15h15v-6"/>',
    link:'<path d="m9 15 6-6M11 7l3-3a4.2 4.2 0 0 1 6 6l-3 3m-4 4-3 3a4.2 4.2 0 0 1-6-6l3-3"/>',
    code:'<path d="M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
    play:'<path d="M6 4l13 8-13 8Z" fill="currentColor"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="5"/>',
    again:'<path d="M4 10a8 8 0 11.6 6M4 4v6h6"/>',
    auto:'<path d="M12 12C9 7 8 6 6 6a6 6 0 000 12c2 0 3-1 6-6s4-6 6-6a6 6 0 010 12c-2 0-3-1-6-6Z"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>'
  }
  const svg=key=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>'
  function button(cls, text, fn) {
    const el=document.createElement('button')
    el.className=cls
    el.innerHTML=text
    el.addEventListener('click',fn)
    return el
  }
  function pressed(el,on) {el.setAttribute('aria-pressed',String(on))}
  function address(demo=false){
    const copy=new URL(url)
    copy.hash=''
    copy.search=''
    if(lang==='en')copy.searchParams.set('lang','en')
    if(theme!=='gold')copy.searchParams.set('theme',theme)
    if(!demo){
      if(kind!=='all')copy.searchParams.set('kind',kind)
      if(style!=='all')copy.searchParams.set('style',style)
      if(subtype!=='all')copy.searchParams.set('switch',subtype)
      if(query.value.trim())copy.searchParams.set('q',query.value.trim())
    }
    return copy
  }
  function demoURL(entry,caption,options){
    const copy=address(true)
    const params=new URLSearchParams({demo:entry.id})
    if(caption&&caption!==entry.label())params.set('label',caption)
    if(options.transparent!==undefined)params.set('background',options.transparent?'clear':'painted')
    if(options.checked)params.set('checked','1')
    if(Number.isFinite(options.duration))params.set('duration',String(options.duration))
    if(options.open)params.set('open','1')
    if(Number.isFinite(options.value))params.set('value',options.value)
    if(entry.kind==='range'&&Number.isFinite(options.end))params.set('end',options.end)
    copy.hash=params.toString()
    return copy.href
  }
  function reflect(){
    const next=address(!!solo)
    if(solo)next.hash=url.hash
    try {history.replaceState(null,'',next)} catch { /* Local files can still open the explicit links. */ }
  }
  const storyURL=id=>'examples/theatre.html?lang='+lang+'&theme='+theme+(id?'&scene='+id:'')+
    (solo&&['clear','painted'].includes(hash.get('background'))?'&background='+hash.get('background'):'')
  const inTheatre=e=>e.style==='tale'||e.style==='myth'
  function setMaterial(next){
    theme=next
    for(const b of $('finishes').children)pressed(b,b.dataset.metal===theme)
    const [,ja,en]=finishes.find(row=>row[0]===theme)
    $('finishName').textContent=tr(ja,en)
    for(const c of $('collection').querySelectorAll('[theme]'))c.setAttribute('theme',theme)
    for(const link of document.querySelectorAll('.tryLink'))link.refresh()
    $('theatre').href=storyURL($('theatre').dataset.scene)
    for(const a of $('collection').querySelectorAll('.storyLink'))a.href=storyURL(a.dataset.scene)
    reflect()
  }
  const categoryID=entry=>entry.category
  const matchesKind=entry=>kind==='all'||(entry.category===kind&&(subtype==='all'||entry.subtype===subtype))
  const matchesStyle=entry=>style==='all'||entry.style===style||(style==='new'&&entry.isNew)
  const normal=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
  function queryMatch(){
    const terms=normal(query.value).trim().split(/\s+/)
    return entry=>terms.every(t=>normal(entry.search).includes(t))
  }
  function filter(id=null,series=null,variant='all'){
    if(id!==null){kind=id;subtype=variant}
    if(series!==null)style=series
    if(id!==null&&series===null&&!items.some(e=>matchesKind(e)&&matchesStyle(e)))style='all'
    if(series!==null&&id===null&&!items.some(e=>matchesKind(e)&&matchesStyle(e))){
      if(subtype!=='all')subtype='all'
      if(!items.some(e=>matchesKind(e)&&matchesStyle(e)))kind='all'
    }
    renderCollection()
    reflect()
    if(id!==null&&$('toolbar').getBoundingClientRect().top<0)$('toolbar').scrollIntoView({block:'start'})
  }
  function reset(){
    query.value=''
    filter('all','all')
  }
  function selection(menu,rows,handler){
    menu.replaceChildren()
    for(const [id,ja,en] of rows){
      const all=menu.id==='kindSelect'?tr('すべての種類','All types'):tr('全シリーズ','All series')
      menu.add(new Option(id==='all'?all:tr(ja,en),id))
    }
    menu.onchange=()=>handler(menu.value)
  }
  function renderOptions(){
    selection($('kindSelect'),kinds,id=>filter(id))
    selection($('styleSelect'),styles,id=>filter(null,id))
    const categories=$('categories')
    categories.replaceChildren()
    for(const [id,ja,en] of kinds){
      const b=button('',svg(id)+'<span>'+tr(ja,en)+'</span><small></small>',()=>filter(id))
      b.dataset.kind=id
      categories.append(b)
    }
    $('styles').replaceChildren()
    for(const [id,ja,en] of styles){
      const b=button('',tr(ja,en),()=>filter(null,id))
      b.dataset.style=id
      $('styles').append(b)
    }
    $('switchTypes').replaceChildren()
    for(const [id,ja,en] of [['all','全種類','All types'],...switches]){
      const b=button('',tr(ja,en),()=>filter('switch',null,id))
      b.dataset.variant=id
      $('switchTypes').append(b)
    }
    $('finishes').replaceChildren()
    for(const [id,ja,en] of finishes){
      const b=button('','',()=>setMaterial(id))
      b.title=tr(ja,en)
      b.setAttribute('aria-label',tr(ja,en))
      b.dataset.metal=id
      $('finishes').append(b)
    }
    setMaterial(theme)
  }
  function updateFilters(entries,match){
    // Category totals describe the active series and search, independent of
    // the selected type. An empty series can still lead to the full category.
    const counts=new Map(),available=new Set(['all'])
    for(const entry of items){
      if(!matchesStyle(entry))continue
      const id=categoryID(entry)
      available.add(id)
      if(!match(entry))continue
      for(const key of ['all',id])counts.set(key,(counts.get(key)||0)+1)
    }
    for(const b of $('categories').children){
      const id=b.dataset.kind
      b.lastElementChild.textContent=available.has(id)?counts.get(id)||0:'–'
      if(available.has(id))b.removeAttribute('title')
      else b.title=tr('このシリーズにはありません。全シリーズから表示します。','No designs in this series. Opens this category across all series.')
      pressed(b,id===kind)
    }
    for(const b of $('styles').children)pressed(b,b.dataset.style===style)
    $('switchTypes').hidden=kind!=='switch'
    for(const b of $('switchTypes').children)pressed(b,b.dataset.variant===subtype)
    $('kindSelect').value=kind
    $('styleSelect').value=style
    const n=entries.length
    const prefix=kinds.find(row=>row[0]===kind)
    $('count').textContent=tr((kind==='all'?'部品':prefix[1])+'　'+n+' 件',n+' '+(n===1?'component':'components'))
    const firstStory=entries.find(inTheatre)
    $('theatre').hidden=!firstStory
    $('theatre').dataset.scene=firstStory?.id||''
    $('theatre').href=storyURL(firstStory?.id)
    $('theatre').textContent=tr('からくり小劇場へ →','Puppet theatre →')
    $('empty').hidden=n!==0
    $('clear').hidden=kind===style&&style==='all'&&!query.value
  }
  query.addEventListener('input',()=>{renderCollection();reflect()})
  $('clear').onclick=$('reset').onclick=reset

  // Demo time is confined to this gallery. A loader never invents progress on a user's page.
  const demos=new Set()
  function demo(element,index,name){
    const div=document.createElement('div')
    div.className='demo'
    const play=button('play','',toggle)
    const range=document.createElement('input')
    range.type='range'
    range.step='1'
    range.min='0'
    range.max='100'
    range.value=reduce.matches?'100':'0'
    range.setAttribute('aria-label',name+tr('の進捗率',' progress'))
    const auto=button('auto',svg('auto')+tr('進捗不明','Unknown'),changeMode)
    auto.title=tr('進捗率がわからないときの動きを試す','Try an indeterminate loader')
    const duration=6600+index%3*300
    let frame,previous,playing=!reduce.matches,inView=false,loop=false,elapsed=reduce.matches?duration:0
    const control={
      div,
      visibility(visible){inView=visible;schedule()},
      suspend(){cancelAnimationFrame(frame);observer?.disconnect();ready.disconnect()},
      reduceMotion(){
        if(!reduce.matches)return
        playing=false
        elapsed=duration
        if(!loop)renderProgress()
        schedule()
      },
      reschedule:schedule
    }
    const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
      control.visibility(entries.at(-1).isIntersecting)
    },{threshold:.15}):null
    if(observer)observer.observe(element)
    else inView=true
    const ready=new MutationObserver(()=>schedule())
    ready.observe(element,{attributes:true,attributeFilter:['data-ready','data-error']})
    function renderProgress(){
      const v=100*Math.min(1,elapsed/duration)
      element.value=v
      range.value=String(Math.floor(v+1e-8))
    }
    function actions(){
      pressed(auto,loop)
      range.disabled=loop
      const key=playing?'pause':(!loop&&elapsed>=duration?'again':'play')
      const text=key==='pause'?tr('一時停止','Pause'):key==='again'?tr('もう一度','Replay'):tr('再生','Play')
      play.innerHTML=svg(key)+text
      play.setAttribute('aria-label',name+' · '+text)
      play.disabled=loop&&reduce.matches
    }
    function schedule(){
      cancelAnimationFrame(frame)
      previous=null
      const active=playing&&inView&&!document.hidden
      element.paused=loop?!active:!playing&&elapsed<duration
      actions()
      if(active&&!loop&&(element.hasAttribute('data-ready')||element.hasAttribute('data-error'))) frame=requestAnimationFrame(step)
    }
    function step(now){
      elapsed=Math.min(duration,elapsed+Math.max(0,Math.min(80,now-(previous??now))))
      previous=now
      renderProgress()
      if(elapsed>=duration){playing=false;actions()}
      else frame=requestAnimationFrame(step)
    }
    function toggle(){
      if(!playing&&!loop&&elapsed>=duration){
        elapsed=0
        renderProgress()
      }
      playing=!playing
      schedule()
    }
    function changeMode(){
      loop=!loop
      if(loop){
        element.value=null
        playing=!reduce.matches
      }else{
        elapsed=reduce.matches?duration:0
        renderProgress()
        playing=!reduce.matches
      }
      schedule()
    }
    range.addEventListener('input',()=>{
      playing=false
      elapsed=duration*Number(range.value)/100
      element.paused=false
      element.value=Number(range.value)
      schedule()
    })
    renderProgress()
    div.append(play,range,auto)
    demos.add(control)
    schedule()
    return div
  }
  document.addEventListener('visibilitychange',()=>demos.forEach(d=>d.reschedule()))
  reduce.addEventListener('change',()=>demos.forEach(d=>d.reduceMotion()))
  const state=new Map()
  const captionFor=entry=>solo&&hash.get('label')?.trim().slice(0,60)||entry.label()
  function preset(entry){
    if(state.has(entry.id))return state.get(entry.id)
    const options={done:tr('完了','Complete')}
    if(solo && ['clear','painted'].includes(hash.get('background')))options.transparent=hash.get('background')==='clear'
    if(checks.has(entry.kind)) options.checked=solo?hash.get('checked')==='1':entry.kind==='switch'&&!!entry.scene
    if(entry.kind==='switch'&&solo&&hash.has('duration')){
      const ms=Number(hash.get('duration'))
      if(Number.isFinite(ms)&&ms>0)options.duration=Math.max(100,Math.min(10000,Math.round(ms)))
    }
    if(entry.kind==='disclosure')options.open=!!solo&&hash.get('open')==='1'
    if(numeric.has(entry.kind))options.value=solo&&hash.has('value')?bounded(entry,Number(hash.get('value'))):entry.value
    if(entry.kind==='range'){
      const end=solo&&hash.has('end')?Number(hash.get('end')):entry.end
      options.end=Math.max(options.value,Number.isFinite(end)?bounded(entry,end):entry.end)
    }
    return options
  }
  function attach(entry,stage,container,i,link){
    const {kind}=entry
    const options=preset(entry)
    const template=document.createElement('template')
    // Markup escapes every editable string. Scene, kind and theme come from the catalogue.
    template.innerHTML=KarakuriExport.markup(entry,theme,captionFor(entry),options)
    stage.classList.toggle('clear',!!options.transparent)
    stage.replaceChildren(template.content)
    const control=stage.querySelector('karakuri-'+kind)
    const output=document.createElement('span')
    if(kind==='switch'){
      output.className='state'
      output.setAttribute('aria-hidden','true')
      stage.append(output)
    }
    const sync=()=>{
      if(kind==='switch')output.textContent=control.checked?'ON':'OFF'
      if(checks.has(kind))options.checked=control.checked
      else if(kind==='disclosure')options.open=control.open
      else if(numeric.has(kind)&&kind!=='loader')options.value=control.value
      if(kind==='range')options.end=control.end
      state.set(entry.id,options)
      link.refresh()
    }
    sync()
    for(const event of ['input','change','toggle'])control.addEventListener(event,sync)
    if(kind==='meter'||kind==='counter'){
      const demo=document.createElement('label')
      demo.className='demo testValue'
      const field=document.createElement('input')
      field.type='range'
      field.min=0
      field.max=kind==='counter'?Math.max(2500,control.value):100
      field.value=control.value
      field.setAttribute('aria-label',entry.name()+tr('の値を試す',' test value'))
      field.oninput=()=>{control.value=field.valueAsNumber;sync()}
      demo.append(tr('数値を試す','Try a value'),field)
      container.append(demo)
    }
    if(kind==='compare'&&solo)disposePhotos=window.KarakuriPhotoTrial(control,container)
    if(kind==='loader'&&!solo)container.append(demo(control,i,entry.name()))
    if(kind==='loader'&&solo) {
      const progress=button('outlined',tr('進捗デモを試す','Run progress demo'),()=>{
        progress.replaceWith(demo(control,0,entry.name()))
      })
      container.append(progress)
    }
  }
  let observe,disposePhotos
  function renderCollection(){
    disposePhotos?.()
    disposePhotos=null
    demos.forEach(d=>d.suspend())
    demos.clear()
    observe?.disconnect()
    const list=$('collection')
    list.replaceChildren()
    const match=queryMatch()
    const entries=solo?[solo]:items.filter(e=>matchesKind(e)&&matchesStyle(e)&&match(e))
    updateFilters(entries,match)
    list.classList.toggle('dense',!solo&&entries.length>=3&&entries.every(entry=>entry.style==='simple')&&entries.length%3===0)
    observe='IntersectionObserver' in window?new IntersectionObserver(changes=>{
      for(const change of changes){
        if(!change.isIntersecting||!change.target.isConnected)continue
        observe.unobserve(change.target)
        change.target.activate()
      }
    },{rootMargin:'440px 0px'}):null
    entries.forEach((entry,i)=>{
      const article=document.createElement('article')
      const panel=entry.style==='simple'||entry.kind==='button'
      const scene=document.createElement('div')
      scene.className='scene '+(panel?'panel':entry.kind==='loader'?'loading':'stage')
      const caption=document.createElement('div')
      caption.className='caption'
      const title=document.createElement('div')
      title.className='title'
      const group=styles.find(row=>row[0]===entry.style)
      const kicker=document.createElement('span')
      kicker.className='kicker'
      kicker.textContent=(inTheatre(entry)?tr(group[1],group[2])+' / ':'')+entry.sub()
      const heading=document.createElement(solo?'h1':'h2')
      heading.textContent=entry.name()
      const copy=button('copyLink',svg('code')+'HTML',()=>openExport(entry))
      copy.setAttribute('aria-haspopup','dialog')
      copy.setAttribute('aria-label',entry.name()+tr('のHTMLと見本URL',' HTML and preview URL'))
      const link=document.createElement('a')
      link.target='_blank'
      link.rel='noopener noreferrer'
      link.className='tryLink'
      link.title=tr('別タブで試す','Try in a new tab')
      link.innerHTML=tr('試す','Try')+svg('external')
      link.setAttribute('aria-label',entry.name()+tr('を別タブで試す',' · Try in a new tab'))
      link.refresh=()=>{link.href=demoURL(entry,captionFor(entry),preset(entry))}
      link.refresh()
      const summary=document.createElement('p')
      summary.textContent=entry.detail()
      if(entry.kind==='compare'&&!solo){
        link.textContent=tr('自分の写真で試す →','Try your photos →')
        link.setAttribute('aria-label',entry.name()+tr('を自分の写真で試す',' · Try your photos'))
        link.className='storyLink'
        kicker.append(link)
      }
      title.append(heading)
      if(!solo&&entry.kind!=='compare')title.append(link)
      title.append(copy)
      if(inTheatre(entry)){
        const story=document.createElement('a')
        story.className='storyLink'
        story.dataset.scene=entry.id
        story.href=storyURL(entry.id)
        story.textContent=tr('小劇場で見る →','Theatre →')
        story.setAttribute('aria-label',entry.name()+tr('を小劇場で見る',' · Open in the theatre'))
        kicker.append(story)
      }
      caption.append(kicker,title,summary)
      article.dataset.id=entry.id
      article.dataset.kind=entry.kind
      article.append(scene,caption)
      list.append(article)
      article.activate=()=>{
        attach(entry,scene,caption,i,link)
        article.removeAttribute('aria-busy')
      }
      if(!observe||i<2||solo)article.activate()
      else{
        article.setAttribute('aria-busy','true')
        observe.observe(article)
      }
    })
  }

  let current, delivery, bundle, generation=0, transparent=true, lastTag
  function updateExport(selfHosted,finishLoading=false){
    const keep=finishLoading && $('notice').dataset.copied==='yes'
    delivery=selfHosted
    pressed($('portable'),!selfHosted)
    pressed($('hosted'),selfHosted)
    $('copy').disabled=$('save').disabled=!bundle
    if(!keep){
      delete $('notice').dataset.copied
      $('fallback').hidden=true
      $('fallback').value=''
    }
    $('save').innerHTML=svg('download')+(selfHosted?tr('ZIPを保存','Save ZIP'):tr('HTMLを保存','Save HTML'))
    $('copy').innerHTML=svg('copy')+(selfHosted?tr('タグをコピー','Copy tag'):tr('HTMLをコピー','Copy HTML'))
    $('advice').textContent=selfHosted?tr('ZIPを展開し、HTMLと同じ場所に置いてください。','Unzip beside your HTML.'):''
    const caption=$('customLabel').value.trim()||current.label()
    const options={done:tr('完了','Complete')}
    if(checks.has(current.kind))options.checked=$('startOn').checked
    if(current.kind==='switch'&&Number.isFinite($('seconds').valueAsNumber)){
      options.duration=Math.max(100,Math.min(10000,Math.round(1000*$('seconds').valueAsNumber)))
    }
    if(current.kind==='disclosure')options.open=$('startOn').checked
    if(numeric.has(current.kind))options.value=bounded(current,$('initialValue').valueAsNumber)
    if(current.kind==='range'){
      const end=$('initialEnd').valueAsNumber
      options.end=Math.max(options.value,Number.isFinite(end)?bounded(current,end):current.end)
    }
    options.transparent=transparent
    $('openDemo').href=demoURL(current,caption,options)
    bundle?.customize(caption,options)
    const tag=bundle?.control||KarakuriExport.markup(current,theme,caption,options)
    $('sample').textContent=selfHosted?KarakuriExport.scriptTag+'\n'+tag:tag
    if(tag!==lastTag){
      $('proof').innerHTML=tag
      lastTag=tag
    }
    if(bundle&&!keep)$('notice').textContent=selfHosted?
      tr('ZIPの保存も必要です。','Save the ZIP as well.'):
      tr('<body> 内に貼り付けてください。','Paste inside <body>.')
  }
  function hint(kind){
    if(kind==='range')return tr('上のつまみで下限、下のつまみで上限を選びます。<code>value</code> と <code>end</code> で取得できます。範囲は <code>min</code> と <code>max</code>、刻みは <code>step</code> で指定します。',
      'Use the upper handle for the minimum and the lower handle for the maximum. Read <code>value</code> and <code>end</code>. Set the scale with <code>min</code>, <code>max</code> and <code>step</code>.')
    if(kind==='compare')return tr('自分の写真を見比べるには、タグの内側に <code>&lt;img slot="before" src="before.jpg" alt="変更前"&gt;</code> と <code>&lt;img slot="after" src="after.jpg" alt="変更後"&gt;</code> を入れます。写真が別ファイルの場合は、HTMLと一緒に配置してください。',
      'To compare your photos, place <code>&lt;img slot="before" src="before.jpg" alt="Before"&gt;</code> and <code>&lt;img slot="after" src="after.jpg" alt="After"&gt;</code> inside the element. Keep the image files alongside the HTML.')
    if(kind==='loader')return tr('初期値が空なら進捗が不明なときの表示になります。進捗がわかる場合は、処理に合わせて <code>document.querySelector("karakuri-loader").value = 75</code> のように更新します。',
      'Leave the value blank to loop. For known progress, update <code>document.querySelector("karakuri-loader").value = 75</code> as work advances.')
    if(['counter','meter'].includes(kind))return tr('表示専用の部品です。<code>value</code> に数値を入れると動きます。下のスライダーは見本用です。','Set <code>value</code> to update this readout. The test slider is only in the gallery.')
    if(kind==='search')return tr('<code>input</code> で文字を、Enter キーの <code>search</code> で検索の合図を受け取れます。入力した文字は見本URLに入りません。','Use <code>input</code> for edits and <code>search</code> for Enter. The demo URL omits your query.')
    if(kind==='select')return tr('<code>options</code> に選択肢を | 区切りで指定します。<code>change</code> で先頭を0とする番号を取得できます。','Separate choices in <code>options</code> with | and read the zero-based index on <code>change</code>.')
    if(['color','time','date'].includes(kind))return tr('初期値は HTML の <code>value</code> で指定します。<code>change</code> で選んだ値を取得できます。','Set the initial <code>value</code> in the HTML. On <code>change</code>, read <code>event.target.value</code>.')
    if(kind==='playback')return tr('音や映像は含まれません。<code>change</code> で <code>checked</code> を読み、プレーヤーと連動させます。','This button is silent. On <code>change</code>, use <code>checked</code> to control your player.')
    if(checks.has(kind))return tr('<code>change</code> イベントで <code>event.target.checked</code> を読むと、オンかオフかがわかります。',
      'Listen for <code>change</code> and read <code>event.target.checked</code> for the new state.')
    if(kind==='button')return tr('実際の動作は <code>click</code> に登録します。部品が自動で送信や撮影を行うことはありません。',
      'Connect your action to <code>click</code>. There is no built-in camera or network access.')
    if(kind==='disclosure')return tr('タグの中に開いたときの文章を書きます。<code>toggle</code> で <code>event.target.open</code> を確認できます。',
      'Place your content between the tags. On <code>toggle</code>, read <code>event.target.open</code>.')
    if(kind==='tabs')return tr('見出しは <code>options</code>、各タブの中身は <code>slot="panel-0"</code> などの要素で設定します。左右キーでも切り替えられます。','Set the labels with <code>options</code> and fill the three <code>panel-0</code> to <code>panel-2</code> slots. Arrow keys switch tabs.')
    if(kind==='pager')return tr('ページ数は <code>max</code> で指定します。内容の切り替えは <code>change</code> で <code>event.target.value</code> を受け取って実装します。','Set the page count with <code>max</code>. On <code>change</code>, read <code>event.target.value</code> and load that page in your app.')
    if(kind==='rating')return tr('未選択は0、評価は1〜5です。<code>name</code> を追加すると選んだ評価をフォームで送信できます。','Zero means unrated. Choose 1–5 and set <code>name</code> to submit a score with a form.')
    if(kind==='choice')return tr('選択肢は <code>options</code> に「|」で区切って3つ書きます。<code>value</code> は左から 0、1、2 です。',
      'Enter three labels separated by | in <code>options</code>. <code>value</code> is 0, 1 or 2, from left to right.')
    return tr('範囲と刻みは <code>min</code>、<code>max</code>、<code>step</code> で指定します。<code>input</code> イベントで <code>event.target.value</code> を読めます。',
      'Set <code>min</code>, <code>max</code> and <code>step</code>. Read <code>event.target.value</code> on <code>input</code>.')
  }
  function openExport(entry){
    current=entry
    bundle=null
    const initial=preset(entry)
    $('exportTitle').textContent=entry.name()
    $('labelTitle').textContent=['switch','contact','choice','tabs','pager','select'].includes(entry.kind)?tr('読み上げ用の名前','Accessible name'):tr('表示名','Label')
    $('customLabel').value=captionFor(entry)
    $('customLabel').placeholder=entry.label()
    $('preset').hidden=!numeric.has(entry.kind)
    $('presetTitle').textContent=entry.kind==='loader'?tr('初期値（%）','Start (%)'):['choice','select'].includes(entry.kind)?tr('初期位置（0〜2）','Position (0–2)'):tr('初期値','Start value')
    const [min,max]=KarakuriExport.limits(entry.kind)
    $('initialValue').min=min
    $('initialValue').max=max
    if(['rating','pager','tabs'].includes(entry.kind))$('presetTitle').textContent=tr('初期値','Start')+' ('+min+'–'+max+')'
    $('upperPreset').hidden=entry.kind!=='range'
    if(entry.kind==='range')$('presetTitle').textContent=tr('下限','From')
    $('endTitle').textContent=tr('上限','To')
    $('initialEnd').value=initial.end??''
    $('initialValue').value=initial.value??''
    $('initialValue').placeholder=entry.kind==='loader'?tr('進捗不明','Unknown'):String(entry.value??'')
    $('togglePreset').hidden=!checks.has(entry.kind)&&entry.kind!=='disclosure'
    $('switchTitle').textContent=entry.kind==='disclosure'?tr('開いて開始','Start open'):entry.kind==='check'?tr('選択済みにする','Start checked'):tr('オンで開始','Start on')
    $('timing').hidden=entry.kind!=='switch'
    $('durationTitle').textContent=tr('動く時間（秒）','Duration (s)')
    $('seconds').value=initial.duration?String(initial.duration/1000):''
    $('seconds').placeholder=tr('自動','Auto')
    $('startOn').checked=!!(initial.checked||initial.open)
    const metal=finishes.find(f=>f[0]===theme)
    $('material').textContent='KARAKURI UI   /   '+tr(metal[1],metal[2])
    $('openDemo').innerHTML=tr('別タブで試す','Try in a new tab')+svg('external')
    $('copyURL').innerHTML=svg('link')+tr('見本のURLをコピー','Copy preview URL')
    $('advanced').open=false
    $('advancedTitle').textContent=tr('設定とコード','Settings and code')
    $('scenery').setAttribute('aria-label',tr('背景','Background'))
    $('unpainted').textContent=tr('背景なし','Transparent')
    $('painted').textContent=tr('背景あり','With background')
    $('portable').textContent=tr('ひとつのHTML','Single HTML')
    $('hosted').textContent=tr('ファイルを分ける','Separate files')
    $('hook').innerHTML=hint(entry.kind)
    delivery=false
    prepareExport(initial.transparent!==false)
    $('export').showModal()
    $('export').scrollTop=0
  }
  async function prepareExport(clear){
    const request=++generation
    transparent=clear
    pressed($('unpainted'),clear)
    pressed($('painted'),!clear)
    bundle=null
    $('notice').textContent=tr('準備中…','Preparing…')
    updateExport(delivery)
    try{
      const ready=await KarakuriExport.prepare(current,theme,current.label(),lang,clear)
      if(request!==generation)return
      bundle=ready
      updateExport(delivery,true)
    }catch(e){
      if(request!==generation)return
      $('notice').textContent=e.message==='portable'?
        tr('ソースから直接開く場合は、先に node build.mjs --portable を実行してください。','Run node build.mjs --portable before copying from a local source checkout.'):
        tr('素材を読み込めません。ファイル一式が揃っているか確認してください。','Assets unavailable. Check that the script and images are present.')
    }
  }
  $('export').addEventListener('close',()=>{
    // A queued close from the previous item can arrive after a fast reopen.
    if($('export').open)return
    generation++
    $('proof').replaceChildren()
    lastTag=null
    bundle=null
    $('fallback').value=''
  })
  for(const field of ['customLabel','initialValue','initialEnd','startOn','seconds'])$(field).addEventListener('input',()=>updateExport(delivery))
  $('seconds').addEventListener('change',()=>{
    const n=$('seconds').valueAsNumber
    $('seconds').value=Number.isFinite(n)?String(Math.max(.1,Math.min(10,Math.round(n*1000)/1000))):''
    updateExport(delivery)
  })
  $('initialValue').addEventListener('change',()=>{
    const value=bounded(current,$('initialValue').valueAsNumber)
    $('initialValue').value=value??''
    if(current.kind==='range'&&value>$('initialEnd').valueAsNumber)$('initialEnd').value=value
    updateExport(delivery)
  })
  $('initialEnd').addEventListener('change',()=>{
    const end=$('initialEnd').valueAsNumber
    $('initialEnd').value=Math.max(bounded(current,$('initialValue').valueAsNumber),Number.isFinite(end)?bounded(current,end):current.end)
    updateExport(delivery)
  })
  $('unpainted').onclick=()=>{if(!transparent)prepareExport(true)}
  $('painted').onclick=()=>{if(transparent)prepareExport(false)}
  $('save').onclick=()=>bundle?.download(delivery)
  $('portable').onclick=()=>updateExport(false)
  $('hosted').onclick=()=>updateExport(true)
  $('copy').onclick=()=>{if(bundle)copyText(delivery?bundle.short:bundle.inline,false)}
  $('copyURL').onclick=()=>copyText($('openDemo').href,true)
  async function copyText(text,isURL){
    const request=generation
    let copied=false
    const field=$('fallback')
    field.hidden=true
    try{
      await navigator.clipboard.writeText(text)
      copied=true
    }catch{
      if(request!==generation)return
      field.value=text
      field.hidden=false
      field.focus()
      field.select()
      try{copied=document.execCommand('copy')}catch{ /* Selected text remains available. */ }
      if(copied){field.hidden=true;$(isURL?'copyURL':'copy').focus()}
    }
    if(request!==generation)return
    $('notice').textContent=!copied?tr('下の選択範囲をコピーしてください。','Copy the selected text below.'):
      isURL?tr('URLをコピーしました。','URL copied.'):tr('HTMLをコピーしました。','HTML copied.')
    $('notice').dataset.copied='yes'
    if(!copied)field.scrollIntoView({block:'nearest'})
  }
  for(const dialog of document.querySelectorAll('dialog')){
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return
      const r=dialog.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
    })
  }

  function translate(){
    document.documentElement.lang=lang
    document.title=solo?solo.name()+' · Karakuri UI — KEYBOQ':tr(originalTitle,'Karakuri UI — Mechanical Web Components by KEYBOQ')
    $('how').textContent=$('introTitle').textContent=tr('使い方','How to use')
    $('lang').textContent=tr('English','日本語')
    $('lang').lang=tr('en','ja')
    $('skip').textContent=tr('作品に移動する','Skip to components')
    $('single').hidden=!solo
    document.body.classList.toggle('solo',!!solo)
    if(solo){
      $('back').href=address().href
      $('back').textContent=tr('← 部品一覧へ','← All components')
      $('detailCategory').textContent='KARAKURI UI   /   '+tr(...finishes.find(f=>f[0]===theme).slice(1))
    }
    query.placeholder=tr('部品名や動きで検索','Search by name or action')
    const attrs={kindSelect:['種類','Category'],styleSelect:['シリーズ','Series'],styles:['シリーズ','Series'],collection:['コンポーネント','Components'],
      switchTypes:['スイッチの種類','Switch type'],finishes:['素材','Material'],search:['部品を検索','Search components']}
    for(const [id,pair] of Object.entries(attrs))$(id).setAttribute('aria-label',tr(...pair))
    $('kindLabel').textContent=tr('種類で探す','Components')
    $('sources').textContent=tr('作品の出典','Story sources')
    $('tagline').textContent=tr('Webで動く、小さなからくり。','Small mechanical wonders for the web.')
    $('usage').textContent=tr('部品を動かして、好きな素材で使えます。','Try the controls, then choose a finish for your site.')
    $('manual').textContent=tr('組み込み方を見る →','How to embed →')
    $('clear').textContent=tr('絞り込みを解除 ×','Clear filters ×')
    $('reset').textContent=tr('すべての部品を見る','Show all components')
    $('empty').firstElementChild.textContent=tr('条件に合う部品はありません。','No matches for these filters.')
    for(const b of document.querySelectorAll('.close'))b.setAttribute('aria-label',tr('閉じる','Close'))
    $('guide').innerHTML=tr(
      '<h3>1　触ってみる</h3><p>スイッチを押したり、つまみを回したりしてみてください。丸い素材見本で色や木目を変えられます。ローディングの進み具合はスライダーで試せます。</p>'+
      '<h3>2　別のタブで開く</h3><p>各部品の「試す」で、見本をひとつだけ開けます。「HTML」から「見本のURLをコピー」を選べば、新しいタブのアドレスバーにも貼れます。</p>'+
      '<h3>3　自分のサイトに置く</h3><p>初期設定は「背景なし」です。見本の背景を残す場合は「背景あり」を選びます。「HTMLをコピー」で、スクリプトが動くページの &lt;body&gt; 内に貼ります。ファイルで試すなら「HTMLを保存」で保存し、そのファイルを開いてください。「設定とコード」で「ファイルを分ける」を選ぶと、JSと画像をまとめたZIPを保存できます。</p>'+
      '<h3>ライセンス</h3><p>個人でも商用でも無料で使えます。再配布時はコードに含まれる著作権表示と <a href="LICENSE">MITライセンス</a> を残してください。</p>',
      '<h3>1　Try the controls</h3><p>Flip a switch or turn a dial. Select a finish using the material samples. Scrub a loader with its progress slider.</p>'+
      '<h3>2　Open a new tab</h3><p>Choose Try to open a single component. In HTML, use Copy preview URL for a link you can paste into your browser’s address bar.</p>'+
      '<h3>3　Embed on your site</h3><p>Exports are transparent by default. Select With background to keep the backdrop. Choose Copy HTML and paste it inside the &lt;body&gt; of a page that allows scripts. You can also save and open a single HTML file. To host the script and images separately, select Separate files in Settings and code and save the ZIP.</p>'+
      '<h3>License</h3><p>Free for personal and commercial use. Keep the copyright and <a href="LICENSE">MIT license</a> notices included in the script.</p>')
    const example=document.createElement('a')
    example.href='examples/connected.html?lang='+lang
    example.textContent=tr('実際の読み込みに連動する例を見る →','Try a real image-loading example →')
    const theatre=document.createElement('a')
    theatre.href=storyURL()
    theatre.textContent=tr('からくり小劇場で童話や神話をゆっくり動かす →','Explore fairy tales and myths in slow motion →')
    $('guide').append(example,document.createElement('br'),theatre)
    renderOptions()
    renderCollection()
  }
  $('lang').onclick=()=>{
    lang=tr('en','ja')
    for(const saved of state.values())saved.done=tr('完了','Complete')
    translate()
  }
  $('manual').onclick=$('how').onclick=()=>$('instructions').showModal()
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#collection')return
    if(solo||new URLSearchParams(location.hash.slice(1)).has('demo'))location.reload()
  })
  translate()
})()
