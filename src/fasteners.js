// Small mechanical controls share their native keyboard and form semantics
// with the original faces. Decorative parts never intercept the pointer.
function catchPlate(scene){
  const lid=scene==='porthole'
  return {label:'Select',view:`<label class="target"><input type="checkbox" class="under">
    <span class="face" aria-hidden="true"><i class="well">
      ${lid?'<b class="cover metal"><i class="pin"></i></b>':'<b class="claw metal"></b><b class="claw metal"></b>'}
      <b class="tick"></b></i></span><span data-label></span></label>`,css:`
    .target{display:flex;align-items:center;gap:12px;min-height:58px;position:relative;border-radius:14px;text-align:start}
    [data-label]{min-width:0;overflow-wrap:anywhere}
    .face{padding:6px;border-radius:14px;flex:none}
    .well{position:relative;display:block;width:49px;height:44px;overflow:hidden;border-radius:10px}
    .tick{position:absolute;top:12px;left:14px;width:21px;height:12px;border:solid #fff8dc;border-width:0 0 5px 5px;
      transition:opacity .18s,transform .28s;opacity:0;transform:rotate(-45deg) scale(.4);filter:drop-shadow(0 1px 1px #1f1005)}
    .active .tick{opacity:1;transform:rotate(-45deg) scale(1)}
    .active .well{background:#126552}
    .porthole :is(.face,.well,.cover){border-radius:50%}.porthole .well{width:44px}.porthole .tick{left:11px}
    .cover{position:absolute;inset:4px;box-shadow:0 2px 4px #070401, inset 0 0 0 2px #fffc;transition:transform .37s;transform-origin:5px 50%}
    .cover:before{content:"";position:absolute;inset:6px;box-shadow:0 -1px #fff7,inset 0 1px 2px #381900c7;border-radius:50%}
    .pin{position:absolute;top:13px;left:0}
    .active .cover{transform:rotate(-145deg)}
    .claw{position:absolute;top:4px;left:0;border-radius:3px;height:36px;width:12px;transition:transform .32s;transform:translateX(-8px)}
    .claw:before,.claw:after{position:absolute;content:"";left:100%;width:15px;height:6px;background:var(--finish)}
    .claw:before{top:0}.claw:after{bottom:0}
    .claw:nth-child(2){right:0;left:auto;transform:rotate(180deg) translateX(-8px)}
    .claw:nth-child(2):before,.claw:nth-child(2):after{width:10px}
    .active .claw:first-child{transform:translateX(0)}.active .claw:nth-child(2){transform:rotate(180deg)}
    @media(forced-colors:active){.face{forced-color-adjust:none}.active [data-label]{text-decoration:underline}}
  `}
}
function shiftPlate(scene){
  const dial=scene==='compass'
  const art=dial?'<div class="well dialbox" aria-hidden="true"><div class="arc"></div><i class="pointer"><b class="knob"></b></i></div>':''
  const keys=Array.from({length:3},()=>`<label class="target"><input type="radio" class="under" name="shift">
    <span class="cut"></span>${dial?'':'<i class="well tube" aria-hidden="true"><b class="ram metal"></b></i>'}</label>`).join('')
  return {label:'Mode',view:`<div role="radiogroup" class="face">${art}<div class="well bank">${keys}</div></div>`,css:`
    :host{--size:282px}.face{padding:8px;border-radius:18px}
    .bank{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-radius:11px}
    .target{min-height:46px;position:relative;border-radius:10px;display:flex;align-items:center;flex-direction:column;justify-content:center;
      gap:6px;padding:5px 2px;text-align:center;transition:background-color .2s}
    .cut{max-width:100%;font-size:14px;line-height:1.7}
    .target:has(:checked){color:#fffeda;background:#185d54;box-shadow:inset 0 2px 4px #0008}
    .target:has(:checked) .cut{text-decoration:underline;text-underline-offset:4px}
    .dialbox{margin-bottom:6px;border-radius:11px;position:relative;height:76px;overflow:hidden}
    .arc{position:absolute;top:9px;width:120px;height:120px;left:50%;margin-left:-60px;border-radius:50%;
      background:repeating-conic-gradient(from -56deg,#ffeeca 0deg 1.5deg,transparent 1.6deg 11deg);
      mask:radial-gradient(transparent 62%,#000 63%)}
    .pointer{display:block;position:absolute;bottom:7px;left:50%;height:50px;width:4px;margin-left:-2px;background:#f89d55;
      transform-origin:center bottom;transform:rotate(var(--angle));border-radius:4px;transition:transform .38s cubic-bezier(.23,.8,.38,1)}
    .knob{width:35px;height:35px;inset:auto auto -17px -16px}
    .tube{position:relative;display:block;order:-1;width:32px;height:39px;border-radius:6px;overflow:hidden;background:linear-gradient(90deg,#090503,#4b4138,#090503)}
    .ram{position:absolute;left:10px;top:8px;bottom:-4px;width:12px;transition:transform .29s cubic-bezier(.3,.75,.24,1)}
    .ram:before{content:"";position:absolute;height:12px;width:28px;left:-8px;top:-5px;background:var(--finish);border-radius:5px;box-shadow:0 2px 2px #150906,inset 0 1px 1px white}
    .target:has(:checked) .ram{transform:translateY(20px)}
    @media(forced-colors:active){.dialbox,.tube{forced-color-adjust:none}.target:has(:checked){outline:2px solid Highlight}}
  `}
}

function scorePlate(scene){
  const jewel=scene==='pearls'
  const cells=Array.from({length:5},(_,i)=>`<label class="target">
    <input class="under" type="radio" name="score" value="${i+1}">
    <i aria-hidden="true" class="stand"><b></b></i></label>`).join('')
  return {label:'Rating',view:`<div class="face"><div class="well" role="radiogroup">${cells}</div></div>
    <span class="read"><span data-label></span><output aria-hidden="true"></output></span>`,css:`
    :host{--size:288px}.face{padding:8px;border-radius:17px}
    .well{border-radius:10px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:4px 0}
    .target{display:grid;place-items:center;position:relative;min-height:51px;min-width:0;border-radius:6px}
    .stand{position:relative;display:grid;place-items:center;width:min(40px,90%);perspective:85px}
    .stand:before{content:"";background:var(--finish);position:absolute;border-radius:3px;box-shadow:0 2px 1px #10080090}
    .stand b{display:block;position:relative;transition:transform .44s ease,filter .35s ease;filter:saturate(0) brightness(.53)}
    .lit b{filter:none}
    ${jewel?`.stand{height:53px}.stand:before{width:5px;top:1px;bottom:1px}
    .stand b{width:min(26px,100%);aspect-ratio:1;background:var(--ruby) center/contain no-repeat;transform:translateY(12px) rotate(135deg)}
    .lit b{transform:translateY(-12px) rotate(0deg)}`:`
    .stand:before{width:100%;height:4px}.stand b{width:97%;aspect-ratio:1;background:linear-gradient(135deg,#efaa28,#fff1a0 45%,#b95b0c 70%,#ffdd63);
      clip-path:polygon(50% 0,65% 33%,100% 37%,74% 62%,82% 98%,50% 80%,18% 98%,26% 62%,0 37%,35% 33%)}
    .lit b{transform:rotateY(180deg)}`}
    .read{display:flex;justify-content:space-between;align-items:center;gap:9px;padding:10px 3px 0}
    [data-label]{min-width:0;overflow-wrap:anywhere}output{white-space:nowrap;font-variant-numeric:tabular-nums}
    @media(forced-colors:active){.stand{forced-color-adjust:none}.lit{outline:2px solid Highlight}}
  `}
}
function hingedPanel(scene){
  const fan=scene==='fan'
  const icon=fan?'<i class="leaf metal"></i>'.repeat(7)+'<b class="pin"></b>':
    '<i class="box metal"><b class="pull"></b></i><i class="box metal"><b class="pull"></b></i>'
  return {label:'Details',view:`<div class="face">
    <button type="button" aria-controls="panel" class="well" part="control">
      <span class="device" aria-hidden="true">${icon}</span><span data-label></span><i class="more" aria-hidden="true"></i>
    </button><div id="panel" hidden part="panel"><slot></slot></div></div>`,css:`
    :host{--size:315px}.face{padding:7px;border-radius:16px}
    button{display:flex;gap:14px;align-items:center;text-align:left;width:100%;padding:10px 15px;min-height:56px;border-radius:11px}
    [data-label]{flex:1;min-width:0;overflow-wrap:anywhere}.device{position:relative;flex:none;width:49px;height:36px}
    .more{width:15px;height:2px;border-radius:2px;background:currentColor;flex:none}
    .more:after{content:"";display:block;width:100%;height:100%;background:currentColor;transform:rotate(90deg);transition:transform .25s}
    [aria-expanded=true] .more:after{transform:none}
    .leaf{height:29px;width:8px;position:absolute;left:20px;bottom:4px;border-radius:3px 3px 6px 6px;transform-origin:50% 90%;
      transform:rotate(calc(var(--leaf) * 3deg));transition:transform .41s cubic-bezier(.2,.75,.22,1)}
    .leaf:before{content:"";background:#7a231d;position:absolute;inset:5px 0 19px}
    ${Array.from({length:7},(_,i)=>`.leaf:nth-child(${i+1}){--leaf:${i-3}}`).join('')}
    [aria-expanded=true] .leaf{transform:rotate(calc(var(--leaf) * 16deg))}
    .device .pin{position:absolute;left:19px;bottom:1px}
    .drawer .device{width:40px;border-radius:4px;box-shadow:inset 0 0 0 2px #aa8b58;background:#160f0b;perspective:90px}
    .box{position:absolute;inset:3px 3px auto;height:14px;display:grid;place-items:center;border-radius:2px;transition:transform .31s}
    .box+.box{top:19px}.pull{width:15px;height:4px;border-radius:4px;background:linear-gradient(#42240c,#fceed0,#493223);box-shadow:0 1px 2px #150900}
    [aria-expanded=true] .box+.box{transform:translateZ(13px) translateY(2px) rotateX(-9deg)}
    #panel{margin-top:7px;border-radius:9px;background:#fff9ed;color:#30241a;padding:16px;text-align:left;
      font:400 14px/1.75 system-ui,sans-serif;overflow-wrap:anywhere}
    @media(forced-colors:active){.device{forced-color-adjust:none}}
  `}
}
Object.assign(registry.faces??={},{
  clasp:catchPlate,porthole:catchPlate,compass:shiftPlate,pistons:shiftPlate,
  stars:scorePlate,pearls:scorePlate,fan:hingedPanel,drawer:hingedPanel
})
