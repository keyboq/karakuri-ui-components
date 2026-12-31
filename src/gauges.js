// The piston pin travels on a fixed circle. Solve the crosshead position
// analytically so its connecting rod has the same length across the stroke.
function pistonPosition(p){
  const a=Math.PI*(1+p)
  const [x,y]=crank(51,49,25,a)
  const u=x+Math.sqrt(89**2-(49-y)**2)
  return {x,y,u,a,tilt:Math.atan2(49-y,u-x)}
}
function travelFace(scene){
  const pump=scene==='crank'
  const drawing=pump?`<div class="bore"><i class="piston metal"><b class="pin"></b></i></div>
    <i class="wheel"><i class="axle"></i><i class="pin"></i></i>
    <i class="rod metal"><b class="pin"></b><b class="pin"></b></i>`:`
    <i class="extension small metal"><b class="glass"></b></i>
    <i class="extension middle metal"></i><i class="extension outer metal"></i>
    <i class="eyepiece"></i><i class="collar metal"><b class="pin"></b></i>`
  return {label:pump?'Travel':'Length',view:`<div class="case face">
    <div class="well box" aria-hidden="true"><div class="mechanism">${drawing}</div></div>
    <label class="target well"><b class="rule" aria-hidden="true"><i class="thumb metal"><b class="pin"></b></i></b>
      <input class="under" type="range"></label>
    </div><div class="read"><span data-label></span><output aria-hidden="true"></output></div>`,css:`
    :host{--size:266px}.case{padding:9px;border-radius:19px}.box{display:grid;place-items:center;overflow:hidden;border-radius:12px;
      background:radial-gradient(ellipse at 37% 20%,#3a4244,#11171d)}
    .mechanism{position:relative;width:min(216px,100%);aspect-ratio:216/98;container-type:inline-size}
    .target{display:block;height:44px;position:relative;border-radius:24px;margin-top:7px}
    .rule{position:absolute;top:21px;left:20px;right:20px;height:4px;background:linear-gradient(to right,var(--light) var(--at),#090807 var(--at));border-radius:4px}
    .rule:before{content:"";position:absolute;bottom:9px;left:0;width:100%;height:4px;background:repeating-linear-gradient(90deg,#fff9 0 1px,transparent 1px 5%)}
    .thumb{position:absolute;top:2px;left:var(--at);width:30px;height:30px;border-radius:50%;transform:translate(-50%,-50%);
      border:1px solid #fffb;display:grid;place-items:center}
    .under{inset-inline:12px;width:calc(100% - 24px);cursor:ew-resize;touch-action:pan-y}
    .read{display:flex;justify-content:space-between;gap:10px;padding:10px 4px 0}
    .read>*{min-width:0;overflow-wrap:anywhere}output{font-variant-numeric:tabular-nums}
    .wheel{position:absolute;display:grid;place-items:center;left:23.611%;top:50%;width:70%;aspect-ratio:1;
      transform:translate(-50%,-50%) rotate(var(--phase))}
    .bore{position:absolute;width:43%;height:46%;left:47%;top:27%;background:#110c08a6;
      border-block:6px solid #aa926c;box-shadow:0 1px #fff9,inset 0 2px 4px #0006}
    .piston{height:33%;position:absolute;top:33.5%;width:17%;left:var(--end);display:grid;place-items:center;
      border-radius:3px;transform:translateX(-50%);outline:1px solid #331e0a}
    .piston:after{content:"";position:absolute;left:64%;width:90%;top:-78%;bottom:-78%;background:var(--finish);
      box-shadow:0 0 0 1px #0009;border-radius:2px}
    .rod{position:absolute;height:9%;width:41.2037%;left:var(--x);top:var(--y);transform-origin:0 50%;transform:translateY(-50%) rotate(var(--tilt))}
    .rod .pin{position:absolute;top:50%;width:6cqw;height:6cqw;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 1px var(--edge)}
    .rod .pin:last-child{left:100%}.rod .pin:first-child{left:0}
    .extension,.eyepiece,.collar{position:absolute;top:50%;border-radius:4px;transform:translateY(-50%);box-shadow:0 2px 3px #090807}
    .extension:before,.collar:before{content:"";position:absolute;inset:0;border-radius:inherit;
      background:linear-gradient(#140c0770,#fff6 19%,transparent 40%,#11080387 84%,#fffa)}
    .extension:after{content:"";position:absolute;inset:0 4px 0 auto;width:3px;border-inline:1px solid #2e11048c}
    .small{width:26%;height:23%;left:calc(26% + 40% * var(--fraction))}
    .middle{width:31%;height:30%;left:calc(21% + 20% * min(1,2 * var(--fraction)))}
    .outer{width:35%;height:39%;left:12%}.eyepiece{width:6%;left:7%;height:27%;background:linear-gradient(#090706,#a89c82,#1d1714)}
    .collar{width:6%;left:22%;height:52%;display:grid;place-items:center}
    .glass{position:absolute;right:-5px;height:128%;width:16%;top:-14%;border-radius:40% 90% 90% 40%;
      background:radial-gradient(ellipse at 65% 27%,#fff,#79dad6 23%,#126172 49%,#131b27 80%);border:2px solid var(--tint)}
    @media(forced-colors:active){.target,.box{forced-color-adjust:none}}
  `,draw(host){
    if(!pump)return
    const {x,y,u,a,tilt}=pistonPosition(host.fraction)
    const style=host.container.style
    style.setProperty('--x',x/216*100+'%')
    style.setProperty('--y',y/98*100+'%')
    style.setProperty('--end',(u/216-.47)/.43*100+'%')
    style.setProperty('--phase',a+'rad')
    style.setProperty('--tilt',tilt+'rad')
  }}
}

function incrementFace(scene){
  const wheel=scene==='ratchet'
  const mechanism=wheel?
    '<i class="ratchet-wheel"><b class="axle"></b><b class="pin"></b></i><i class="dog metal"><b class="pin"></b></i>':
    '<i class="spindle metal"></i>'+Array.from({length:9},(_,i)=>`<i class="disc metal" style="--step:${i}"></i>`).join('')
  return {label:'Count',view:`<span data-label></span><div class="face">
    <div class="diagram well" aria-hidden="true">${mechanism}</div>
    <div class="controls"><div class="well counter" role="status" aria-atomic="true"><span class="number"></span></div>
    <button class="well" type="button">−</button><button class="well" type="button">+</button></div></div>`,css:`
    :host{--size:251px}.face{display:grid;grid-template-columns:43% minmax(0,1fr);gap:8px;border-radius:17px;padding:9px}
    [data-label]{display:block;margin-bottom:8px;text-align:center;overflow-wrap:anywhere}
    .diagram{position:relative;overflow:hidden;border-radius:10px}
    .controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
    button{min-height:44px;border-radius:9px;font-size:24px;line-height:1}
    button:active:enabled{transform:translateY(2px)}button:disabled{opacity:.55}
    .counter{grid-column:1/-1;display:grid;place-items:center;overflow:hidden;height:45px;border-radius:9px}
    .number{font:700 23px/1.2 ui-monospace,monospace;letter-spacing:.04em}
    .ratchet-wheel{position:absolute;width:116px;height:116px;top:50%;left:50%;
      display:grid;place-items:center;transform:translate(-50%,-50%) rotate(var(--turn));transition:transform .27s ease-in-out}
    .dog{position:absolute;width:40px;height:8px;top:9px;left:calc(50% - 34px);transform-origin:4px 50%;
      border-radius:6px;transform:rotate(10deg)}
    .dog:after{position:absolute;content:"";inset:7px 0 -5px auto;width:10px;background:var(--finish);clip-path:polygon(0 0,100% 0,90% 100%)}
    .dog .pin{position:absolute;top:-2px;left:-2px}
    .spindle{position:absolute;top:8px;bottom:7px;left:50%;width:7px;margin-left:-3.5px;border-radius:6px}
    .disc{position:absolute;bottom:7px;left:18%;width:64%;height:12px;outline:1px solid #251309cf;
      border-radius:50%;transition:transform .28s,opacity .2s;transform:translateY(-98px);opacity:0}
    .disc.seated{opacity:1;transform:translateY(calc(var(--step) * -8px))}
    .disc:before{content:"";position:absolute;inset:0 0 36%;border-radius:50%;background:#fff2cf36;border-bottom:1px solid #45220a9c}
    @media(forced-colors:active){.diagram{forced-color-adjust:none}}
  `,draw(host){
    if(wheel){
      if(host.lastTurn!==undefined&&host.lastTurn!==host.value){
        const pawl=host.$('.dog')
        pawl.getAnimations?.().forEach(a=>a.cancel())
        host.animatePart(pawl,[{transform:'rotate(10deg)'},{transform:'rotate(-5deg)'},{transform:'rotate(10deg)'}],
          {duration:270,easing:'ease-in-out'})
      }
      host.lastTurn=host.value
    }else{
      const n=Math.floor(Math.abs(host.value))%10
      host.shadowRoot.querySelectorAll('.disc').forEach((el,i)=>el.classList.toggle('seated',i<n))
    }
  }}
}

function liftMeter(scene){
  const flying=scene==='altitude'
  const tool=flying?'<i class="craft"></i><i class="scale"></i>':
    '<i class="cord"></i><i class="wheel metal"><b class="pin"></b></i><i class="weight metal"></i><i class="weight metal"></i>'
  return {label:'Level',view:`<div class="well" role="meter"><div class="diagram" aria-hidden="true">${tool}</div>
    <div class="read"><span class="cut" data-label></span><span class="val cut"></span></div></div>`,css:`
    :host{--size:231px}.face{padding:9px;border-radius:21px}
    .well{border-radius:12px;overflow:hidden}.diagram{height:131px;position:relative;margin:auto;width:min(164px,100%)}
    .read{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:12px;border-top:1px solid #f3c27b50}
    .val{font:700 17px/1.3 ui-monospace,monospace;font-variant-numeric:tabular-nums;flex:none;max-width:65%}
    .altitude .well{background:linear-gradient(#111927,#2a5264 78%,#0e2027 78%)}
    .craft{position:absolute;width:84px;height:59px;top:66px;left:calc(50% - 54px);background:var(--mini-zeppelin) center/contain no-repeat;
      transform:translateY(calc(-61px * var(--pos)));transition:transform .38s}
    .scale{position:absolute;top:34px;left:calc(50% + 42px);height:62px;width:15px;border-left:1px solid #f6e7c7;
      background:repeating-linear-gradient(#e7d9c5 0 1px,transparent 1px 6.1px)}
    .scale:after{content:"";position:absolute;top:calc(100% - var(--at));left:-9px;width:27px;height:3px;background:#ffb356;border-radius:1px;transition:top .38s}
    .cord{position:absolute;border:3px solid #ead6ac;border-bottom:0;inset:8px auto auto 50%;
      transform:translateX(-50%);width:46px;height:25px;border-radius:24px 24px 0 0}
    .wheel{position:absolute;left:50%;top:31px;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;
      transform:translate(-50%,-50%) rotate(calc(var(--pos) * 152.78deg));transition:transform .4s}
    .wheel:before{content:"";position:absolute;inset:4px;border-radius:50%;background:repeating-conic-gradient(#160b0499 0 50deg,transparent 50deg 90deg)}
    .pin{position:relative}
    .weight{position:absolute;width:27px;height:21px;left:calc(50% - 35px);top:103px;border-radius:4px;
      transform:translateY(calc(var(--pos) * -57px));transition:transform .4s}
    .weight:before{content:"";position:absolute;left:12px;width:3px;height:calc(73px - var(--pos) * 57px);bottom:100%;background:#ead6ac;transition:height .4s}
    .weight:after{content:"";position:absolute;inset:5px;background:#2e190e77;border-radius:2px}
    .weight:last-child{left:calc(50% + 8px);top:46px;transform:translateY(calc(var(--pos) * 57px))}
    .weight:last-child:before{height:calc(16px + var(--pos) * 57px)}
    @media(forced-colors:active){.diagram{forced-color-adjust:none}}
  `}
}

// Read digits from the same normalised value as the accessible output.
// Fractions and out-of-range values keep the plain numeric fallback.
function registerFace(scene){
  const dials=scene==='needles'
  const banks=Array.from({length:5},()=>dials?
    '<i class="scale"><b class="pointer"></b></i>':'<i class="pins">'+'<b></b>'.repeat(9)+'</i>').join('')
  return {label:'Count',view:`<div class="well"><div aria-hidden="true" class="banks">${banks}</div>
    <output></output><span class="caption cut" data-label></span></div>`,css:`
    :host{--size:275px}.face{padding:9px;border-radius:17px}
    .well{border-radius:10px;padding:13px 11px 8px;text-align:center;overflow:hidden}
    .banks,.wheels{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:center;gap:5px}
    .banks{margin-bottom:7px}.caption{font-size:13px;margin-top:7px}
    .window{display:block;height:33px;overflow:hidden;position:relative;border-radius:4px;box-shadow:inset 0 1px 4px #0008,0 1px #fff3}
    .number{position:absolute;inset:0;display:grid;place-items:center;font:700 22px/1.1 ui-monospace,monospace;
      background:linear-gradient(#bbae92,#fff4d9 43%,#e1d3ad 73%,#ac9f84);color:#27170d}
    .text{font:700 21px/1.45 ui-monospace,monospace;overflow-wrap:anywhere}
    .scale{display:grid;place-items:center;width:94%;max-width:39px;aspect-ratio:1;border-radius:50%;position:relative;
      background:#171817;box-shadow:0 0 0 2px var(--tint),0 2px 1px 2px #080604;justify-self:center}
    .scale:before{content:"";position:absolute;inset:1px;border-radius:50%;background:repeating-conic-gradient(from -3deg,#eee4d0 0deg 6deg,transparent 6deg 36deg);mask:radial-gradient(transparent 47%,black 49%)}
    .pointer{position:absolute;top:7%;width:2px;height:43%;background:#ff9e63;transform-origin:bottom;
      transform:rotate(var(--phase));transition:transform .35s}
    .pointer:before{content:"";display:block;width:6px;height:6px;border-radius:50%;background:var(--light);position:absolute;bottom:-3px;left:-2px}
    .pins{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;padding:3px}
    .pins b{justify-self:center;width:100%;max-width:8px;aspect-ratio:1;border-radius:50%;background:var(--finish);
      transition:transform .24s,filter .24s;filter:brightness(.33);transform:scale(.73)}
    .pins .up{filter:brightness(1.27);transform:scale(1);box-shadow:0 1px 2px #0a0400,inset 0 1px #fffa}
    @media(forced-colors:active){.banks{forced-color-adjust:none}.number{color:CanvasText}}
  `,draw(host){
    const active=host.$('output').className==='wheels'
    host.$('.banks').hidden=!active
    if(!active)return
    const digits=String(host.value).padStart(5,'0')
    for(const [i,bank] of [...host.$('.banks').children].entries()){
      const digit=Number(digits[i])
      if(dials){
        const previous=Number(bank.dataset.angle??digit)
        const offset=((digit-previous)%10+15)%10-5
        bank.dataset.angle=previous+offset
        bank.style.setProperty('--phase',(previous+offset)*36+'deg')
      }else{
        [...bank.children].forEach((part,k)=>part.classList.toggle('up',k<digit))
      }
    }
  }}
}
Object.assign(registry.faces??={},{
  crank:travelFace,telescope:travelFace,ratchet:incrementFace,stack:incrementFace,
  altitude:liftMeter,pulley:liftMeter,needles:registerFace,studs:registerFace
})
