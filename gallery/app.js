(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const url = new URL(location.href)
  let lang = url.searchParams.get('lang') === 'en' ? 'en' : 'ja'
  const tr = (ja,en) => lang === 'ja' ? ja : en
  const items = [
    ['loader','factory','歯車工場','Gear Foundry','歯車を一枚ずつ取り付け、最後に5枚が一緒に回ります。','Four wheels rise onto their shafts and join the first for one final spin.'],
    ['loader','spring','ゼンマイ仕掛け','Clockwork Songbird','ゼンマイを巻くと止まり木が上がり、小鳥が羽を広げます。','Wind the spring to raise the perch. The little bird spreads its wing.'],
    ['loader','railway','小さな機関車','Midnight Express','橋に線路が伸び、信号が変わると機関車が走り出します。','Track unfolds across the bridge. The signal lifts and the wheels roll.'],
    ['loader','watch','時計職人','The Watchmaker','文字盤と針を順に取り付け、ねじを締めると時を刻み始めます。','Seat the dial and hands. One last turn of the screw starts the clock.'],
    ['switch','town','ギアタウン','Gear Town','外枠から歯車がせり出し、時計塔のまわりに街が広がります。','Wheels extend from the housing and a town rises around its clock tower.'],
    ['switch','train','月を追う汽車','Moonlit Railway','赤い動輪を棒でつないだ機関車が、月明かりの峠を越えます。','Linked red wheels carry the locomotive across a moonlit pass.'],
    ['switch','mill','森の水車小屋','Woodland Mill','軒先の小さな歯車が、木の水車をゆっくり回します。','A little gear under the eaves sets the wooden waterwheel in motion.'],
    ['switch','cuckoo','時を告げる青い鳥','Bluebird Clock','歯車が回ると、小窓から青い鳥が顔を出しておじぎします。','The wheels turn and a bluebird bows from the little window.'],
    ['switch','wind','夕映えの風車','Sunset Windmill','ベルトで回転が伝わり、夕暮れの丘に四枚の羽根が広がります。','A belt drives four sails above the hills at sunset.'],
    ['switch','port','灯台の帰り道','Homeward Light','灯台が夜の海を照らし、タグボートが波を越えて港へ。','The lighthouse sweeps the sea as the tug heads home.'],
    ['switch','air','夕空の飛行船','Evening Airship','格納庫の屋根を越えて、飛行船が夕焼けの空へ浮かびます。','An airship lifts over the hangar and into the evening sky.','walnut'],
    ['switch','garden','花時計の庭','Clockwork Garden','花が左から順に開き、最後の一輪に小さなハチがやってきます。','Flowers open one by one. A tiny bee visits the last bloom.','walnut'],
    ['switch','fair','夜の遊園地','Night at the Fair','テントが立ち、ゴンドラを揺らしながら観覧車が姿を現します。','The tents rise, followed by a Ferris wheel with swinging gondolas.'],
    ['switch','sky','星を巻く天球儀','Pocket Orrery','つまみで夜空を広げ、天球儀の軌道に惑星を並べます。','Open a night sky and set the planets into orbit.','walnut'],
    ['switch','','ラックと歯車','Rack & Pinion','下枠の歯に沿って、丸い歯車が端から端まで一回転。','The wheel rolls exactly once along the toothed rim.','rack'],
    ['switch','','木のつまみ','Wooden Slider','なめらかな木目と細い縁取りのシンプルなスイッチ。','A smooth wooden thumb and a fine machined rim.','walnut'],
    ['button','camera','小さな暗箱','Pocket Camera','押すとレンズの絞りが閉じ、光がひとすじ差し込みます。','Press to close the iris, then catch a glint of light as it opens.'],
    ['button','letter','封蝋のポスト','The Letterpress','封をした手紙がローラーに吸い込まれ、次の一通が届きます。','The rollers draw in a sealed envelope and a new one slides into place.']
  ].map(([kind,scene,ja,en,detailJa,detailEn,type]) => ({
    kind,scene,type:type||'rack',name:()=>tr(ja,en),detail:()=>tr(detailJa,detailEn),
    label:()=>kind==='loader'?tr('読み込み中','Loading'):kind==='button'?
      (scene==='camera'?tr('撮影する','Capture'):tr('送信する','Send')):tr(ja,en)
  }))
  const finishes = [
    ['gold','ゴールド','Gold','金','Gold'],
    ['silver','シルバー','Silver','銀','Silver'],
    ['copper','コッパー','Copper','銅','Copper'],
    ['maple','メープル','Maple','明るい木','Light wood'],
    ['walnut','ウォールナット','Walnut','暗い木','Dark wood']
  ]
  const kinds=[['loader','ローディング','Loaders'],['switch','スイッチ','Switches'],['button','ボタン','Buttons']]
  const selected=(list,key)=>list.find(x=>x[0]===url.searchParams.get(key))?.[0]||list[0][0]
  let theme=selected(finishes,'theme'), kind=selected(kinds,'kind')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const icons={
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
  function reflect(){
    url.searchParams.set('lang',lang)
    url.searchParams.set('theme',theme)
    url.searchParams.set('kind',kind)
    try { history.replaceState(null,'',url) } catch { /* Some file URLs cannot be rewritten. */ }
  }
  function setMaterial(next){
    theme=next
    for(const b of $('finishes').children) pressed(b,b.dataset.metal===theme)
    for(const c of $('collection').querySelectorAll('[theme]')) c.setAttribute('theme',theme)
    reflect()
  }
  function renderOptions(){
    $('categories').replaceChildren()
    for(const [id,ja,en] of kinds){
      const n=items.filter(item=>item.kind===id).length
      const b=button('',tr(ja,en)+' <small>'+n+'</small>',()=>{
        if(kind===id)return
        kind=id
        for(const el of $('categories').children)pressed(el,el===b)
        renderCollection()
        reflect()
      })
      b.dataset.kind=id
      pressed(b,kind===id)
      $('categories').append(b)
    }
    $('finishes').replaceChildren()
    for(const [id,ja,en,extraJa,extraEn] of finishes){
      const b=button('',tr(ja,en),()=>setMaterial(id))
      b.title=tr(extraJa,extraEn)
      b.setAttribute('aria-label',tr(ja+'（'+extraJa+'）',en+(extraEn!==en?' · '+extraEn:'')))
      b.dataset.metal=id
      pressed(b,theme===id)
      $('finishes').append(b)
    }
  }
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
    const duration=7200+index*300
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
  function renderCollection(){
    demos.forEach(d=>d.suspend())
    demos.clear()
    const list=$('collection')
    list.replaceChildren()
    const entries=items.filter(e=>e.kind===kind)
    list.setAttribute('aria-label',$('categories').querySelector('[aria-pressed=true]').textContent)
    entries.forEach((entry,i)=>{
      const article=document.createElement('article')
      const isToggle=kind==='switch'
      const scene=document.createElement('div')
      scene.className='scene'+((isToggle&&!entry.scene)||kind==='button'?' panel':'')
      const component=document.createElement('karakuri-'+kind)
      component.setAttribute('theme',theme)
      component.setAttribute('label',entry.label())
      if(isToggle){
        component.setAttribute('type',entry.type)
        component.checked=Boolean(entry.scene)
        const state=document.createElement('span')
        state.className='state'
        state.setAttribute('aria-hidden','true')
        const sync=()=>{state.textContent=component.checked?'ON':'OFF'}
        component.addEventListener('change',sync)
        sync()
        if(entry.scene){
          const stage=document.createElement('karakuri-stage')
          stage.setAttribute('scene',entry.scene)
          stage.append(component)
          scene.append(stage)
        }else scene.append(component)
        scene.append(state)
      }else{
        component.setAttribute('scene',entry.scene)
        if(kind==='loader'){
          component.setAttribute('complete-label',tr('完了','Complete'))
          component.value=reduce.matches?100:0
        }
        scene.append(component)
      }
      const caption=document.createElement('div')
      caption.className='caption'
      caption.innerHTML='<div class="title"><div><span class="num">'+String(i+1).padStart(2,'0')+
        '</span><h2>'+entry.name()+'</h2></div></div><p>'+entry.detail()+'</p>'
      const copy=button('copyLink',svg('code')+'HTML',()=>openExport(entry))
      copy.setAttribute('aria-haspopup','dialog')
      copy.setAttribute('aria-label',entry.name()+tr('のHTML',' HTML'))
      caption.firstElementChild.append(copy)
      article.dataset.id=entry.scene||entry.type
      article.append(scene,caption)
      list.append(article)
      if(kind==='loader')caption.append(demo(component,i,entry.name()))
    })
  }

  let current, delivery, bundle, generation=0
  function updateExport(selfHosted){
    delivery=selfHosted
    pressed($('portable'),!selfHosted)
    pressed($('hosted'),selfHosted)
    $('copy').disabled=$('save').disabled=!bundle
    $('fallback').hidden=true
    $('fallback').value=''
    $('save').innerHTML=svg('download')+(selfHosted?tr('ZIPを保存','Save ZIP'):tr('HTMLを保存','Save HTML'))
    $('copy').innerHTML=svg('copy')+tr('HTMLをコピー','Copy HTML')
    $('advice').textContent=selfHosted?
      tr('ZIPを展開し、karakuri.js と assets をページと同じ階層に置きます。共通のスクリプトは1回だけ読み込んでください。',
        'Unpack the ZIP. Place karakuri.js and assets next to your page. Load the shared script once.') :
      tr('下のタグに画像とスクリプトを加えてコピーします。ページの本文に貼るだけで動きます。',
        'Copy includes the tag below, its images and the script. Paste it into the body of your page.')
    const caption=$('customLabel').value.trim()||current.label()
    const options={checked:$('startOn').checked,value:$('initialValue').valueAsNumber,done:tr('完了','Complete')}
    bundle?.customize(caption,options)
    const tag=bundle?.control||KarakuriExport.markup(current,theme,caption,options)
    $('sample').textContent=selfHosted?KarakuriExport.scriptTag+'\n'+tag:tag
    if(bundle){
      const kb=Math.ceil((selfHosted?bundle.hostedSize:bundle.payload)/1024)
      $('notice').textContent=selfHosted?
        tr('スクリプトと画像'+bundle.count+'点で約'+kb+' KB','Script and '+bundle.count+' images · about '+kb+' KB'):
        tr('コピーするHTMLは約'+kb+' KBです。','About '+kb+' KB of HTML, including assets.')
    }
  }
  async function openExport(entry){
    const request=++generation
    current=entry
    bundle=null
    $('exportTitle').textContent=entry.name()
    $('labelTitle').textContent=entry.kind==='switch'?tr('読み上げ用の名前','Accessible name'):tr('表示名','Label')
    $('customLabel').value=entry.label()
    $('customLabel').placeholder=entry.label()
    $('preset').hidden=entry.kind!=='loader'
    $('presetTitle').textContent=tr('初期値（%）','Start (%)')
    $('initialValue').value=''
    $('initialValue').placeholder=tr('進捗不明','Unknown')
    $('togglePreset').hidden=entry.kind!=='switch'
    $('switchTitle').textContent=tr('オンで開始','Start on')
    $('startOn').checked=false
    const metal=finishes.find(f=>f[0]===theme)
    $('material').textContent='KARAKURI UI   /   '+tr(metal[1],metal[2])
    $('portable').textContent=tr('ひとつのHTML','Single HTML')
    $('hosted').textContent=tr('ファイルを分ける','Separate files')
    $('notice').textContent=tr('素材を準備しています…','Preparing assets…')
    $('hook').innerHTML=entry.kind==='loader'?
      tr('初期値を空にすると動き続けます。進捗がわかる場合は、処理に合わせて <code>document.querySelector("karakuri-loader").value = 75</code> のように更新します。',
        'Leave the value blank to loop. For known progress, update <code>document.querySelector("karakuri-loader").value = 75</code> as work progresses.'):
      entry.kind==='switch'?tr('切り替えは <code>change</code> イベントで受け取り、<code>event.target.checked</code> で状態を取得できます。',
        'Listen for <code>change</code> and read <code>event.target.checked</code> to use the switch state.'):
      tr('表示名は <code>label</code> で変更できます。実際の送信や撮影は、設置先で <code>click</code> に処理を登録してください。',
        'Edit <code>label</code> for the caption. Connect your own action to <code>click</code>. There is no built-in camera or network access.')
    updateExport(false)
    $('export').showModal()
    try {
      const ready=await KarakuriExport.prepare(entry,theme,entry.label(),lang)
      if(request!==generation)return
      bundle=ready
      updateExport(delivery)
    }catch(e){
      if(request!==generation)return
      $('notice').textContent=e.message==='portable'?
        tr('ソースから直接開く場合は、先に node build.mjs --portable を実行してください。','Run node build.mjs --portable before copying from a local source checkout.'):
        tr('素材を読み込めません。ファイル一式が揃っているか確認してください。','Assets unavailable. Check that the script and images are present.')
    }
  }
  $('export').addEventListener('close',()=>{
    generation++
    bundle=null
    $('fallback').value=''
  })
  for(const field of ['customLabel','initialValue','startOn']){
    $(field).addEventListener('input',()=>updateExport(delivery))
  }
  $('initialValue').addEventListener('change',()=>{
    if($('initialValue').value!=='')$('initialValue').value=Math.round(Math.min(100,Math.max(0,$('initialValue').valueAsNumber)))
  })
  $('save').onclick=()=>bundle?.download(delivery)
  $('portable').onclick=()=>updateExport(false)
  $('hosted').onclick=()=>updateExport(true)
  $('copy').onclick=async()=>{
    if(!bundle)return
    const request=generation
    const text=delivery?bundle.short:bundle.inline
    let copied=false
    try{
      await navigator.clipboard.writeText(text)
      copied=true
    }catch{
      if(request!==generation)return
      const field=$('fallback')
      field.value=text
      field.hidden=false
      field.focus()
      field.select()
      try{copied=document.execCommand('copy')}catch{ /* Selectable text remains available. */ }
      if(copied){field.hidden=true;$('copy').focus()}
    }
    if(request===generation)$('notice').textContent=copied?
      tr('HTMLをコピーしました。','HTML copied.'):
      tr('下の選択範囲をコピーしてください。','Copy the selected text below.')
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
    $('how').textContent=$('introTitle').textContent=tr('使い方','How to use')
    $('lang').textContent=tr('English','日本語')
    $('lang').lang=tr('en','ja')
    $('categories').setAttribute('aria-label',tr('種類','Category'))
    $('finishes').setAttribute('aria-label',tr('素材','Material'))
    $('tagline').innerHTML=tr('Webで動く、小さなからくり。<br>好きな素材を選んで、HTMLをコピー。',
      'Little machines for the web.<br>Choose a finish and copy the HTML.')
    for(const b of document.querySelectorAll('.close'))b.setAttribute('aria-label',tr('閉じる','Close'))
    $('guide').innerHTML=tr(
      '<h3>1　動かしてみる</h3><p>読み込みの進み具合はスライダーで変更できます。「進捗不明」を押すと、待ち時間がわからないときの動きに切り替わります。スイッチとボタンは直接押してください。</p>'+
      '<h3>2　素材を選ぶ</h3><p>ゴールド（金）、シルバー（銀）、コッパー（銅）、メープル（明るい木）、ウォールナット（暗い木）から選べます。</p>'+
      '<h3>3　自分のサイトに置く</h3><p>各作品の「HTML」からコピーして、スクリプトを使えるページに貼ります。外部ファイルを使う場合はZIPを展開してください。サンプルの読み込み時間はこのページだけの演出です。</p>'+
      '<h3>ライセンス</h3><p>個人でも商用でも無料で使えます。再配布時はコードに含まれる著作権表示と <a href="LICENSE">MITライセンス</a> を残してください。</p>',
      '<h3>1　Try the movement</h3><p>Scrub the progress slider or select Unknown for an indeterminate loop. Press the switches and buttons directly.</p>'+
      '<h3>2　Choose a finish</h3><p>Pick gold, silver, copper, light maple or dark walnut.</p>'+
      '<h3>3　Use it on your site</h3><p>Open HTML and paste it into a page that allows scripts, or unpack the ZIP to host the files yourself. Timed progress is only a demonstration on this page.</p>'+
      '<h3>License</h3><p>Free for personal and commercial use. Keep the copyright and <a href="LICENSE">MIT license</a> notices included in the script.</p>')
    renderOptions()
    renderCollection()
    const example=document.createElement('a')
    example.href='examples/connected.html?lang='+lang
    example.textContent=tr('実際の読み込みに連動する例を見る →','Try a real image-loading example →')
    $('guide').append(example)
  }
  $('lang').onclick=()=>{
    lang=tr('en','ja')
    translate()
    reflect()
  }
  $('how').onclick=()=>$('instructions').showModal()
  translate()
})()
