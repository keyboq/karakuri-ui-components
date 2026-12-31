// Five native radio buttons remain individually focusable. The fixed bar
// marks the exact score even when effects or colour are unavailable.
function awardFace(scene){
  const flowers=scene==='rosette'
  const part=flowers?`<i class="flower">${Array.from({length:8},(_,i)=>`<b class="petal metal" style="--a:${45*i}deg"></b>`).join('')}<i class="pin"></i></i>`:
    '<i class="socket"></i><i class="bulb"><i class="wire"></i></i>'
  const lamps=Array.from({length:5},(_,i)=>`<label class="target">
    <input class="under" type="radio" name="score" value="${i+1}">
    <span class="indicator" aria-hidden="true" style="--order:${i}">${part}</span></label>`)
  return {label:'Rating',view:`<div class="face" role="radiogroup"><div class="row well">${lamps.join('')}</div></div>
    <div class="caption"><span data-label></span><output aria-hidden="true"></output></div>`,css:`
    :host{--size:286px}
    .face{border-radius:16px;padding:9px}
    .row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:6px 4px 9px;border-radius:10px}
    .target{display:grid;position:relative;place-items:center;min-height:53px;border-radius:7px}
    .target:has(:checked)::after{content:"";width:15px;height:3px;border-radius:2px;position:absolute;bottom:-3px;background:#f7f3de}
    .indicator{position:relative;display:grid;place-items:center;width:min(100%,43px);aspect-ratio:1;min-height:35px}
    .socket{width:53%;height:29%;border-radius:2px 2px 42% 42%;position:absolute;bottom:2%;z-index:1;
      background:linear-gradient(to right,#170f0b5e 4%,#ffffff40 40%,#0005 90%),repeating-linear-gradient(#a7905e 0px 2px,#5d422b 2px 4px)}
    .bulb{width:66%;height:70%;position:absolute;bottom:17%;border-radius:50% 50% 44% 44% / 46% 46% 54% 54%;
      background:radial-gradient(ellipse at 30% 17%,#ffffffdb,#cfdded20 21%,#8098a11f 55%,#8e9b9557);
      box-shadow:inset 0 0 0 1px #c8dee957;transform:translateY(12%);transition:transform .24s,box-shadow .3s}
    .bulb:after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse at 50% 57%,#fffbd8,#ffc643aa 47%,#ff983e88);opacity:0;transition:opacity .24s}
    .wire{position:absolute;left:37%;bottom:0;height:57%;width:26%;border:1.5px solid #a49377;border-bottom:0;border-radius:10px 10px 0 0}
    .lit .wire{border-color:white;box-shadow:0 0 5px #fff185;z-index:1}
    .lit .bulb{transform:translateY(-11%);box-shadow:0 0 9px #ff9d3466,inset 0 0 0 1px #fce091}
    .lit .bulb:after{opacity:1}
    .flower{position:absolute;inset:0;display:grid;place-items:center;filter:grayscale(1) brightness(.7);transition:filter .25s}
    .flower .pin{position:relative;border-radius:50%;box-shadow:0 0 0 2px #573710;transition:transform .4s}
    .petal{width:25%;height:40%;border-radius:70% 70% 40% 40%;position:absolute;top:3%;left:37.5%;transform-origin:50% 118%;
      transform:rotate(calc(var(--a) - 40deg)) scale(.48,.62);transition:transform .42s cubic-bezier(.2,.85,.22,1)}
    .lit .flower{filter:none}.lit .flower .pin{transform:rotate(120deg)}
    .lit .petal{transform:rotate(var(--a)) scale(1)}
    .lit :is(.bulb,.petal,.pin),.lit .bulb:after{transition-delay:calc(var(--order)*33ms)}
    .caption{display:flex;justify-content:center;align-items:baseline;gap:12px;margin-top:9px;overflow-wrap:anywhere}
    output{font:700 14px/1.2 ui-monospace,monospace;flex:none}
    @media(forced-colors:active){.indicator{forced-color-adjust:none}.target:has(:checked){outline:2px solid Highlight}}`}
}
function panelFace(scene){
  const roll=scene==='scrollwork'
  const icon=roll?'<i class="sheet"></i><i class="roller top metal"></i><i class="roller bottom metal"></i>':
    '<i class="door left metal"><b class="pin"></b></i><i class="door right metal"><b class="pin"></b></i>'
  return {label:'Details',view:`<div class="housing face">
      <button type="button" class="well" part="control" aria-controls="panel">
        <i class="symbol" aria-hidden="true">${icon}</i>
        <span data-label></span><i class="chevron" aria-hidden="true"></i>
      </button>
      <div part="panel" hidden id="panel"><slot></slot></div>
    </div>`,css:`
    :host{--size:315px}.housing{padding:7px;border-radius:16px}
    button{width:100%;min-height:57px;padding:9px 16px 9px 12px;display:flex;align-items:center;gap:13px;border-radius:10px;text-align:left}
    .symbol{display:block;position:relative;width:36px;height:34px;flex:none;perspective:95px}
    .chevron{width:10px;height:10px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .3s;flex:none}
    [aria-expanded=true] .chevron{transform:rotate(225deg)}
    [data-label]{flex:1;overflow-wrap:anywhere}
    .sheet{position:absolute;left:5px;right:5px;top:5px;height:23px;background:linear-gradient(#e4c88d,#fff3cf 37%,#dbbb7b);transition:transform .38s ease;transform-origin:top;transform:scaleY(.45)}
    .sheet:before{content:"";position:absolute;inset:6px 4px 2px;background:repeating-linear-gradient(#715338a1 0 1px,transparent 1px 4px)}
    .roller{position:absolute;left:0;right:0;height:7px;border-radius:4px;transition:transform .38s ease}
    .roller:after{content:"";position:absolute;inset:0;border-radius:4px;background:linear-gradient(#fff6,#fff1 35%,#1008037a)}
    .top{top:2px}.bottom{top:13px}
    [aria-expanded=true] .sheet{transform:scaleY(1)}[aria-expanded=true] .bottom{transform:translateY(12px) rotateX(360deg)}
    .doors .symbol{border-radius:3px;background:radial-gradient(#ffd786,#59341d 72%);box-shadow:0 0 0 1px #baa176}
    .door{position:absolute;top:0;bottom:0;width:50%;border-radius:2px;border:1px solid #24170f50;transition:transform .45s cubic-bezier(.25,.7,.22,1)}
    .door:before{content:"";position:absolute;inset:3px;border:1px solid #14080050}
    .door .pin{position:absolute;top:39%;height:7px;width:7px}
    .left{left:0;transform-origin:left}.right{right:0;transform-origin:right}
    .left .pin{right:2px}.right .pin{left:2px}
    [aria-expanded=true] .left{transform:rotateY(-78deg)}
    [aria-expanded=true] .right{transform:rotateY(78deg)}
    #panel{color:#382719;background:#fff9ec;border-radius:7px;margin-top:7px;padding:15px;
      text-align:left;font:400 14px/1.75 system-ui,sans-serif;overflow-wrap:anywhere}
    .scrollwork #panel{background:linear-gradient(#e3d0a3,#fff6de 12px,#f9edcf calc(100% - 12px),#d6bc87);border-block:4px solid var(--edge)}
    @media(forced-colors:active){.symbol{forced-color-adjust:none}}`}
}
Object.assign(registry.faces??={},{filament:awardFace,rosette:awardFace,scrollwork:panelFace,doors:panelFace})
