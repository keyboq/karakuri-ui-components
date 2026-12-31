// Native labels and inputs give the small mechanisms their full hit area.
function foldingCheck(scene){
  const mark=scene==='shutters'
    ? '<span class="yes"></span>'+ '<i class="blade"></i>'.repeat(4)
    : '<i class="short"></i><i class="long"></i><i class="pin"></i>'
  return {label:'Select',view:`<label class="target"><input type="checkbox" class="under">
    <span class="face" aria-hidden="true"><b class="well">${mark}</b></span>
    <span data-label></span></label>`,css:`
    .target{min-height:56px;display:flex;align-items:center;position:relative;gap:13px;border-radius:11px;text-align:start}
    .face{display:block;width:58px;height:58px;padding:7px;border-radius:13px;flex:none}
    .well{position:relative;display:grid;height:44px;width:44px;border-radius:8px;overflow:hidden;align-content:stretch;transition:background-color .28s}
    .active .well{background:#276553;box-shadow:inset 0 2px 5px #000a,inset 0 0 0 1px #12483f}
    .shutters .well{grid-template-rows:repeat(4,1fr);perspective:130px}
    .blade{display:block;width:100%;height:100%;position:relative;transform-origin:50% 50%;border-bottom:1px solid #181511;
      background:linear-gradient(to bottom,#c3b599 0%,#675d50 40%,#37332e 95%);transition:transform .34s ease,opacity .12s .11s}
    .active .blade{transform:rotateX(-90deg);opacity:0}
    .yes{position:absolute;left:10px;top:11px;width:24px;height:14px;border-left:5px solid #fffcdf;border-bottom:5px solid #fffcdf;transform:rotate(-45deg);opacity:0;transition:opacity .17s}
    .active .yes{opacity:1}
    .semaphore .well{border-radius:50%}.semaphore .face{border-radius:50%}
    .semaphore .well i{position:absolute;left:17px;top:26px;transform:translate(-50%,-50%);transition:transform .32s cubic-bezier(.3,.7,.2,1)}
    .semaphore .well :is(.short,.long){border-radius:4px;height:6px;transform-origin:3px center;box-shadow:0 2px 2px #0007;
      background:linear-gradient(#dbd4ca,#9a958d);transition:transform .3s ease}
    .semaphore .well .short{width:15px;transform:translate(-3px,-3px) rotate(-90deg)}
    .semaphore .well .long{width:26px;transform:translate(-3px,-3px) rotate(-90deg)}
    .semaphore.active .well .short{transform:translate(-3px,-3px) rotate(-135deg)}
    .semaphore.active .well .long{transform:translate(-3px,-3px) rotate(-44deg)}
    .semaphore.active .well :is(.short,.long){background:linear-gradient(#fff,#fbeab9)}
    .semaphore.active .well .pin{transform:translate(-50%,-50%) rotate(-45deg)}
    [data-label]{min-width:0;overflow-wrap:anywhere}
    @media(forced-colors:active){.face{forced-color-adjust:none}.active [data-label]{text-decoration:underline}}`}
}

function indicatorBank(scene){
  const belt=scene==='belt'
  const options=Array.from({length:3},(_,i)=>`<label class="target">
    <input class="under" type="radio" name="position" value="${i}"><span class="cut"></span>
    ${belt?'':'<i class="light ring" aria-hidden="true"><b class="led"></b><b class="screen"></b></i>'}</label>`).join('')
  const carriage=`<div class="well casing" aria-hidden="true"><div class="run">
     <i class="pulley left metal"><b class="pin"></b></i><i class="pulley right metal"><b class="pin"></b></i>
     <i class="marker metal"><b class="pin"></b></i>
  </div></div>`
  return {label:'Mode',view:`<div class="face" role="radiogroup">${belt?carriage:''}<div class="keys well">${options}</div></div>`,css:`
    :host{--size:282px}.face{padding:9px;border-radius:17px}
    .keys{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-radius:10px}
    .target{min-height:51px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;position:relative;
      text-align:center;cursor:pointer;border-radius:9px;transition:background-color .18s}
    .target:has(:checked){background-color:#185c51;box-shadow:inset 0 2px 5px #0008}
    .target:has(:checked) .cut{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
    .cut{font-size:14px;max-width:100%;padding:3px 0}
    .light{display:grid;place-items:center;order:-1;height:36px;width:36px;background:#171613;overflow:hidden;
      box-shadow:0 1px 0 #fff5,inset 0 0 0 2px #0f0d09,inset 0 0 5px 3px #040403}
    .led{width:31px;height:31px;transition:filter .26s}
    .target:has(:checked) .led{filter:brightness(1.1) drop-shadow(0 0 5px #90e884)}
    .screen{position:absolute;inset:2px 1px 35% 1px;background:linear-gradient(160deg,#827868,#4a443e 33%,#181512);
      border:1px solid #b6a47f59;border-bottom:2px solid #958464;border-radius:50% 50% 0 0;transition:transform .29s ease}
    .target:has(:checked) .screen{transform:translateY(-90%)}
    .casing{overflow:hidden;padding:21px 0 12px;border-radius:9px;margin-bottom:6px}
    .run{width:66.666667%;position:relative;margin:auto;height:28px}
    .run:before{content:"";position:absolute;inset:0 -14px;border:3px solid #92724e;border-radius:16px;box-shadow:0 2px 3px #000}
    .pulley{height:25px;width:25px;top:14px;position:absolute;border-radius:50%;display:grid;place-items:center;
      transform:translate(-50%,-50%) rotate(var(--spin));transition:transform .42s ease}
    .pulley:before{content:"";position:absolute;inset:3px;border-radius:50%;background:repeating-conic-gradient(#27190c9e 0deg 40deg,transparent 40deg 90deg)}
    .left{left:0}.right{left:100%}.pin{position:relative}
    .marker{position:absolute;left:var(--stop);top:1.5px;width:27px;height:18px;border-radius:5px;transform:translate(-50%,-50%);
      display:grid;place-items:center;transition:left .42s ease;outline:1px solid #180e08}
    .marker:before{content:"";position:absolute;bottom:100%;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:8px solid #f19644}
    @media(forced-colors:active){.light,.casing{forced-color-adjust:none}.target:has(:checked){outline:2px solid Highlight}}`,
    draw(host){
      if(!belt)return
      const run=host.$('.run')
      const position=()=>{
        const p=host.value/2
        run.style.setProperty('--stop',p*100+'%')
        run.style.setProperty('--spin',p*run.getBoundingClientRect().width/12.5+'rad')
      }
      position()
      if(!host.disposeFace){
        const observer=new ResizeObserver(position)
        observer.observe(run)
        host.disposeFace=()=>observer.disconnect()
      }
    }}
}
Object.assign(registry.faces??={},{shutters:foldingCheck,semaphore:foldingCheck,signalbox:indicatorBank,belt:indicatorBank})
