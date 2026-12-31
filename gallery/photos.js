// Gallery helper only. Originals and object URLs are never stored, added
// to the shared demo URL, or copied into an exported component.
window.KarakuriPhotoTrial = function photoTrial(control,container){
  const ja=document.documentElement.lang.startsWith('ja')
  const tr=(a,b)=>ja?a:b
  const root=document.createElement('div')
  root.className='photoTrial'
  container.append(root)
  const shadow=root.attachShadow({mode:'open'})
  const text=tr('自分の写真で試す','Try your own photos')
  shadow.innerHTML=`
    <style>
      :host{display:block;margin-top:18px;font:inherit;line-height:1.55;min-width:0;max-width:100%}
      *{box-sizing:border-box}
      .photos{padding:16px 0 0;border-top:1px solid #96836255}
      .fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      .file,button{font:inherit;font-size:14px;font-weight:650;cursor:pointer}
      .file{position:relative;border-radius:12px;min-height:48px;display:flex;align-items:center;justify-content:center;
        gap:6px;text-align:center;padding:7px;background:#fffdf8;border:1px solid #918064;color:#3a2d1c}
      .file:has(input:focus-visible),button:focus-visible{outline:3px solid #2476ab;outline-offset:3px}
      .file:hover{background:#f8efdc}
      .file input{opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer}
      .file input::file-selector-button{cursor:pointer}
      button{min-height:44px;color:#744426;background:transparent;border:0;text-underline-offset:3px;
        text-decoration:underline;padding:2px 0}
      .heading{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap}
      p{font-size:13px;margin:10px 0 0;max-width:64ch;color:#64594a}
      .chosen{border-color:#395745;background:#edf3ea;color:#203c2d}
      .message{color:#812f1a}
      .message:empty{margin:0}
      @media(forced-colors:active){.file{border:1px solid ButtonText}}
    </style>
    <div class="photos" role="group" aria-label="${text}">
      <div class="heading"><strong>${text}</strong><button type="button" hidden>${tr('見本に戻す','Reset photos')}</button></div>
      <div class="fields"></div>
      <p>${tr('写真はこのブラウザ内だけで表示します。共有URLや書き出すHTMLには含まれません。','Photos stay in this browser. Shared links and exported HTML contain only the sample artwork.')}</p>
      <p class="message" role="status"></p>
    </div>`
  const reset=shadow.querySelector('button')
  const msg=shadow.querySelector('.message')
  const slots=['before','after'].map((side,index)=>{
    const label=document.createElement('label')
    const caption=index?tr('右の写真','Right photo'):tr('左の写真','Left photo')
    const input=document.createElement('input')
    input.type='file'
    input.accept='image/png,image/jpeg,image/webp,image/avif'
    input.setAttribute('aria-label',caption)
    label.className='file'
    const title=document.createElement('span')
    title.textContent=caption
    label.append(title,input)
    shadow.querySelector('.fields').append(label)
    let current,pending
    const cancel=()=>{
      if(pending)URL.revokeObjectURL(pending)
      pending=null
    }
    const clear=()=>{
      cancel()
      if(current){URL.revokeObjectURL(current.src);current.remove();current=null}
      label.classList.remove('chosen')
      title.textContent=caption
    }
    input.onchange=async()=>{
      const file=input.files[0]
      if(!file)return
      input.value=''
      cancel()
      msg.textContent=''
      if(!input.accept.split(',').includes(file.type)){
        msg.textContent=tr('JPEG、PNG、WebP、AVIF の写真を選んでください。','Choose a JPEG, PNG, WebP or AVIF image.')
        return
      }
      const image=new Image()
      image.alt=caption
      image.slot=side
      const url=pending=URL.createObjectURL(file)
      image.src=url
      reset.hidden=false
      try{
        await image.decode()
        if(pending!==url)return
        pending=null
        clear()
        current=image
        control.append(image)
        label.classList.add('chosen')
        title.textContent='✓ '+caption
      }catch{
        if(pending!==url)return
        cancel()
        msg.textContent=tr('写真を読み込めません。別の画像を選んでください。','Could not open this image. Try another file.')
      }
    }
    return clear
  })
  reset.onclick=()=>{
    for(const clear of slots)clear()
    msg.textContent=''
    reset.hidden=true
    shadow.querySelector('input').focus({preventScroll:true})
  }
  return ()=>{for(const clear of slots)clear();root.remove()}
}

// On KEYBOQ component pages the host is present before the deferred script runs.
if(document.getElementById('localCompare')){
  window.KarakuriPhotoTrial(document.querySelector('karakuri-compare'),document.getElementById('localCompare'))
}
