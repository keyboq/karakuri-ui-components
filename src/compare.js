// Two stationary image planes, one travelling gate. Authors can replace
// either example with a named slot. The native range handles focus and touch.
class KarakuriCompare extends NumericInstrument {
  get value(){
    return this.hasAttribute('value')?super.value:this.quantize(this.min+(this.max-this.min)/2)
  }
  set value(n){super.value=n}
  design(){
    const css=`
      :host{--size:336px}
      .face{display:block;border-radius:17px;padding:9px}
      .window{display:block;position:relative;border-radius:10px;isolation:isolate;overflow:hidden;
        width:100%;aspect-ratio:1.87;min-height:126px;direction:ltr}
      .plane,.scene,slot{position:absolute;display:block;inset:0;pointer-events:none}
      .plane{overflow:hidden;background:#181717}
      .before{clip-path:inset(0 calc(100% - var(--at)) 0 0)}
      .scene{background:radial-gradient(ellipse at 50% 30%,#26455d,#0b1728)}
      .scene:before{content:"";position:absolute;inset:7% 14%;background:center/contain no-repeat;
        filter:drop-shadow(0 3px 3px #06030073)}
      .before .scene{background:radial-gradient(ellipse at 50% 10%,#633d27,#201510)}
      .alloy .before .scene:before{background-image:var(--gold-cog18)}
      .alloy .after .scene:before{background-image:var(--silver-cog18)}
      .alloy .scene:after{content:"";position:absolute;inset:43% 40%;background:var(--screw) center/contain no-repeat}
      .foliage .scene{background:linear-gradient(150deg,#fff7dd,#e8c6a2)}
      .foliage .before .scene{background:linear-gradient(150deg,#faffec,#bddabe)}
      .foliage .scene:before{background-image:var(--mini-acer);inset:4% 8%}
      .foliage .before .scene:before{filter:hue-rotate(90deg) saturate(.8) drop-shadow(0 3px 3px #07070157)}
      .enamel .scene{background:linear-gradient(150deg,#fffbef,#e9e5dc)}
      .enamel .scene:before{background-image:var(--mini-aka);inset:5%}
      .enamel .after .scene:before{filter:hue-rotate(202deg) saturate(.92) drop-shadow(0 3px 3px #07070145)}
      .nocturne .scene{background:radial-gradient(ellipse at 46% 100%,#537695,#101637)}
      .nocturne .before .scene{background:linear-gradient(#a6cced,#f4f9ff)}
      .nocturne .scene:before{background-image:var(--mini-snowhare);inset:8%}
      .nocturne .after .scene:before{filter:brightness(.68) drop-shadow(0 0 9px #e8edffa8)}
      ::slotted(*){display:block;width:100%;height:100%;object-fit:var(--karakuri-fit,cover);margin:0;pointer-events:none}
      .rule{position:absolute;inset:0 auto 0 var(--at);width:3px;transform:translateX(-50%);
        background:var(--light);box-shadow:0 0 2px 1px #000a}
      .runner{display:block;position:absolute;left:var(--at);top:50%;width:0;height:0}
      .runner:before,.runner:after{content:"";position:absolute;width:7px;height:7px;top:-4px;
        border:3px solid white;border-width:0 0 3px 3px;filter:drop-shadow(0 1px 2px #111)}
      .runner:before{right:22px;transform:rotate(45deg)}
      .runner:after{left:22px;transform:rotate(225deg)}
      .axle{width:61px;height:61px;inset:0;transform:translate(-50%,-50%) rotate(calc(var(--travel,720deg)*var(--fraction)));
        filter:drop-shadow(0 1px 2px #0008)}
      .pin{position:absolute;transform:translate(-50%,-50%);top:0;left:0}
      .foliage .runner{top:80%}
      .enamel .runner{top:82%}
      .runner .axle{border-radius:50%;background-color:transparent}
      .foliage .axle{width:72px;height:72px}
      .enamel .axle{width:56px;height:56px}
      .enamel .pin{width:15px;height:15px;background-image:var(--ruby)}
      .nocturne .runner{top:72%}
      .nocturne .arm{position:absolute;bottom:0;left:-3px;height:34px;width:6px;transform-origin:50% 100%;
        background:var(--finish);transform:rotate(calc((var(--fraction) - .5)*108deg))}
      .nocturne .arm:before{content:"";position:absolute;top:-4px;left:-5px;
        width:16px;height:16px;background:var(--screw) center/contain no-repeat}
      .target .under{appearance:none;width:calc(100% + 44px);left:-22px;touch-action:pan-y;cursor:ew-resize}
      .under::-webkit-slider-thumb{appearance:none;width:44px;height:44px}
      .under::-moz-range-thumb{width:44px;height:44px;border:none}
      .caption{display:flex;align-items:center;justify-content:space-between;gap:9px;overflow-wrap:anywhere;margin-top:10px}
      output{font:700 16px/1.2 ui-monospace,monospace}
      @media(forced-colors:active){.rule{background:CanvasText}.runner{outline:2px solid CanvasText}}
    `
    return {label:'Compare',css,view:`
      <label class="target face"><span class="window">
        <span class="plane after"><slot name="after"><i class="scene" aria-hidden="true"></i></slot></span>
        <span class="plane before"><slot name="before"><i class="scene" aria-hidden="true"></i></slot></span>
        <i aria-hidden="true" class="rule"></i>
        <i aria-hidden="true" class="runner"><i class="axle"></i><i class="arm"></i><i class="pin"></i></i>
        <input type="range" class="under">
      </span></label>
      <div class="caption"><span data-label></span><output aria-hidden="true"></output></div>`}
  }
  bind(){
    this.input=this.$('input')
    this.rolling(this.$('.window'),width=>width)
    this.input.oninput=e=>{
      e.stopPropagation()
      this.value=this.input.valueAsNumber
      this.emit('input')
    }
    this.input.onchange=e=>{e.stopPropagation();this.emit('change')}
  }
  render(){
    const {min,max,step,value,fraction}=this
    Object.assign(this.input,{min,max,step,value})
    this.input.setAttribute('aria-label',this.label)
    const percent=Math.round(fraction*100)+'%'
    this.input.setAttribute('aria-valuetext',percent)
    this.$('output').textContent=percent
    this.container.style.setProperty('--fraction',fraction)
    this.container.style.setProperty('--at',fraction*100+'%')
  }
}
define('karakuri-compare',KarakuriCompare)
