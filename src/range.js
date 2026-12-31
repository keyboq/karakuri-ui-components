// Two form values on one scale. The controls occupy separate touch lanes
// above and below the graduation so even coincident ends remain reachable.
class KarakuriRange extends NumericInstrument {
  static observedAttributes=[...Instrument.observedAttributes,'end','lang','low-label','high-label']
  connectedCallback(){
    if(!this.initial)this.initialEnd=this.getAttribute('end')
    super.connectedCallback()
    upgrade(this,['end'])
  }
  get end(){
    const n=Number(this.getAttribute('end'))
    return this.quantize(this.hasAttribute('end')&&Number.isFinite(n)?n:this.max)
  }
  set end(n){this.setAttribute('end',String(Math.max(this.value,Number(n))))}
  get value(){return Math.min(super.value,this.end)}
  set value(n){super.value=Math.min(Number(n),this.end)}
  formResetCallback(){
    if(this.initialEnd==null)this.removeAttribute('end')
    else this.setAttribute('end',this.initialEnd)
    super.formResetCallback()
  }
  design(){
    const css=`
      :host{--size:316px}
      .target{display:block;border-radius:18px;padding:9px}
      .dial{position:relative;border-radius:12px;padding:0 24px}
      .axis{position:relative;height:96px;display:block}
      .axis:before{content:"";position:absolute;left:0;right:0;top:39px;height:18px;
        background:repeating-linear-gradient(90deg,#fff5d78c 0 1px,transparent 1px 5%) center center/100% 6px no-repeat,
          repeating-linear-gradient(90deg,#fff5d7db 0 1px,transparent 1px 25%) center center/100% 14px no-repeat;
        border-right:1px solid #fff5d7b0}
      .span{position:absolute;left:var(--lo);right:calc(100% - var(--hi));top:46px;
        height:4px;background:var(--light);border-radius:5px}
      .carriage{position:absolute;top:23px;left:var(--lo);width:36px;height:34px;
        transform:translate(-50%,-50%);display:grid;place-items:center}
      .top{--mark:#6ec8e1}
      .bottom{top:73px;left:var(--hi);--mark:#ff9978}
      .handle{display:block;position:absolute;inset:1px 3px;border-radius:6px;
        box-shadow:inset 0 1px 1px #ffffffe6,inset 0 -2px 3px #0007,0 2px 4px #100a05ad;background:var(--finish)}
      .handle:after{content:"";display:block;width:4px;height:13px;
        background:var(--mark);position:absolute;left:calc(50% - 2px);top:100%;border-radius:1px}
      .bottom .handle:after{top:auto;bottom:100%}
      .pin{position:relative}
      .track{position:absolute;z-index:1;height:48px;top:0;left:-22px;width:calc(var(--hi) + 44px);
        opacity:0;margin:0;appearance:none;cursor:ew-resize;touch-action:pan-y}
      .high{top:48px;left:calc(var(--lo) - 22px);width:calc(100% - var(--lo) + 44px)}
      .track::-webkit-slider-thumb{appearance:none;height:44px;width:44px}
      .track::-moz-range-thumb{height:44px;width:44px;border:none}
      .track:focus-visible+.carriage{outline:3px solid #91deff;outline-offset:2px;border-radius:7px}
      .readout{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 15px;align-items:center;
        margin-top:11px;overflow-wrap:anywhere}
      output{font:700 16px/1.2 ui-monospace,monospace;letter-spacing:.02em}
      .calipers .axis{background:linear-gradient(#0a0805,#524e41 40%,#17120e) center center/100% 24px no-repeat}
      .calipers .handle{border-radius:7px 7px 1px 12px}
      .calipers .bottom .handle{border-radius:1px 12px 7px 7px}
      .calipers .top .handle:after,.calipers .bottom .handle:after{
        background:var(--finish);height:27px;width:10px;left:calc(50% - 10px);
        clip-path:polygon(0 0,100% 0,100% 100%,53% 95%,0 53%)}
      .calipers .bottom .handle:after{left:50%;transform:rotate(180deg)}
      .bobbin .handle{inset:0;border-radius:50%;border:3px double #392414;transform:rotate(var(--spin))}
      .bobbin .handle:after{left:4px;top:4px;bottom:4px;width:auto;height:auto;right:4px;
        border-radius:50%;background:conic-gradient(#371404,#b9311b,#ef9e6c,#972715,#651811,#e97342,#371404)}
      .bobbin .handle:before{content:"";position:absolute;left:13px;top:1px;
        width:5px;height:5px;border-radius:50%;background:#1f130d}
      .bobbin .span{background:linear-gradient(#cb331a,#ffc18d,#ae280c)}
      .bobbin .carriage:before{content:"";position:absolute;width:4px;top:30px;height:14px;
        background:linear-gradient(90deg,#cb331a,#ffc18d,#ae280c)}
      .bobbin .bottom:before{bottom:30px;top:auto}
      .brackets .handle{inset:5px 0;border-radius:3px;background:var(--finish)}
      .brackets .handle:before{content:"";position:absolute;inset:5px 3px;
        background:repeating-linear-gradient(90deg,#15080380 0 2px,#fff4 2px 3px,transparent 3px 5px)}
      .brackets .handle:after{left:calc(50% - 5px);width:9px;height:24px;border:3px solid var(--light);
        border-width:0 0 3px 4px;background:transparent}
      .brackets .bottom .handle:after{transform:rotate(180deg)}
      .brackets .span{opacity:.45;height:22px;top:37px;background:repeating-linear-gradient(90deg,var(--light) 0 3px,transparent 3px 5px)}
      .thermoscale .handle{inset:1px 3px;border-radius:50%;border:2px solid var(--light);
        background:radial-gradient(circle at 33% 28%,#fff 1%,var(--mark) 20%,#131314 88%)}
      .thermoscale .handle:after{width:12px;left:calc(50% - 6px);clip-path:polygon(0 0,100% 0,50% 100%)}
      .thermoscale .bottom .handle:after{transform:rotate(180deg)}
      .thermoscale .span{height:7px;top:44px;box-shadow:inset 0 1px 2px #fffc;
        background:linear-gradient(90deg,#55b9ff,#b0f2e6,#ffb766,#fa5d39)}
      @media(forced-colors:active){.track{opacity:1;appearance:auto}.axis i{display:none}}
    `
    const lane=(input,position)=>`<input class="track ${input}" type="range">
      <i aria-hidden="true" class="carriage ${position}"><i class="handle"></i><i class="pin"></i></i>`
    return {label:'Range',css,view:`
      <div class="target face"><div class="dial well"><div class="axis">
        <i class="span" aria-hidden="true"></i>${lane('low','top')}${lane('high','bottom')}
      </div></div></div>
      <div class="readout"><span data-label></span><output aria-hidden="true"></output></div>`}
  }
  bind(){
    for(const [selector,key] of [['.low','value'],['.high','end']]){
      const input=this.$(selector)
      input.oninput=e=>{
        e.stopPropagation()
        this[key]=input.valueAsNumber
        this.emit('input')
      }
      input.onchange=e=>{e.stopPropagation();this.emit('change')}
    }
    // The belt unwraps by the distance travelled at the spool radius.
    const axis=this.$('.axis')
    const update=()=>this.container.style.setProperty('--turns',(axis.clientWidth/(tau*16))+'turn')
    this.measure=new ResizeObserver(update)
    this.measure.observe(axis)
    update()
  }
  render(){
    const {min,step,value,end}=this
    const last=this.quantize(this.max)
    const fraction=v=>last===min?0:clamp((v-min)/(last-min))
    const english=!this.matches(':lang(ja)')
    const low=this.$('.low'),high=this.$('.high')
    Object.assign(low,{min,max:end,step,value})
    Object.assign(high,{min:value,max:last,step,value:end})
    low.setAttribute('aria-label',this.label+' '+(this.getAttribute('low-label')||(english?'Minimum':'下限')))
    high.setAttribute('aria-label',this.label+' '+(this.getAttribute('high-label')||(english?'Maximum':'上限')))
    for(const [n,k,selector] of [[value,'--lo','.top'],[end,'--hi','.bottom']]){
      this.container.style.setProperty(k,fraction(n)*100+'%')
      this.$(selector).style.setProperty('--spin','calc(var(--turns,0turn)*'+fraction(n)+')')
    }
    this.$('output').textContent=value+' – '+end
  }
  sync(){
    super.sync()
    const name=this.getAttribute('name')
    if(!this.api||!name||this.inactive)return
    const data=new FormData()
    data.append(name,String(this.value))
    data.append(name,String(this.end))
    this.api.setFormValue(data)
  }
}
define('karakuri-range',KarakuriRange)
