class NumericInstrument extends Instrument {
  set min(n){this.setAttribute('min',String(n))}
  set max(n){this.setAttribute('max',String(n))}
  set step(n){this.setAttribute('step',String(n))}
  get min(){
    const n=Number(this.getAttribute('min'))
    return Number.isFinite(n)?n:0
  }
  get max(){
    const n=Number(this.getAttribute('max'))
    return this.hasAttribute('max')&&Number.isFinite(n)&&n>this.min?n:this.min+100
  }
  get step(){
    const n=Number(this.getAttribute('step'))
    return Number.isFinite(n)&&n>0?n:1
  }
  get value(){
    const n=Number(this.getAttribute('value'))
    const q=Number.isFinite(n)&&this.hasAttribute('value')?n:this.min
    const ticks=Math.min(Math.round((q-this.min)/this.step),Math.floor((this.max-this.min)/this.step+1e-9))
    // Round on the declared decimal grid. Significant figures alone keep
    // cancellation noise at zero, e.g. -1.2 + 12 * 0.1.
    const places=n=>{
      const [mantissa,exponent='0']=String(n).split('e')
      return (mantissa.split('.')[1]?.length||0)-Number(exponent)
    }
    const digits=Math.max(0,places(this.min),places(this.step))
    const aligned=this.min+Math.max(0,ticks)*this.step
    return Number(digits<=100?aligned.toFixed(digits):aligned.toPrecision(12))
  }
  set value(n){this.setAttribute('value',String(n))}
  get fraction(){return clamp((this.value-this.min)/(this.max-this.min))}
}
class KarakuriSlider extends NumericInstrument {
  design(){
    const css=`
      :host{--size:278px}
      .target{display:block;position:relative;border-radius:15px;padding:15px}
      .fader .track{display:block;position:relative;height:50px;border-radius:12px;overflow:hidden}
      .ticks{position:absolute;top:7px;bottom:7px;left:22px;right:22px;
        background:linear-gradient(var(--tint),var(--tint)) left 50% / var(--at) 4px no-repeat,
          repeating-linear-gradient(to right,#fffb 0 1px,transparent 1px 10%) left top/100% 5px no-repeat,
          repeating-linear-gradient(to right,#fffc 0 1px,transparent 1px 5%) left bottom/100% 3px no-repeat}
      .ticks:before{content:"";position:absolute;left:0;right:0;top:calc(50% - 3px);height:6px;
        background:linear-gradient(90deg,var(--light) var(--at),#09090a var(--at));border-radius:4px}
      .rail{display:block;position:absolute;left:22px;right:22px;top:50%}
      .fader .axle{left:var(--at);top:0;width:62px;height:62px;
        transform:translate(-50%,-50%) rotate(calc(var(--fraction)*var(--travel,720deg)));filter:drop-shadow(0 2px 2px #000)}
      .fader .pin{position:absolute;left:var(--at);top:0;transform:translate(-50%,-50%)}
      .under{cursor:ew-resize;touch-action:pan-y}
      .fader input{width:calc(100% - 59px);left:29.5px}
      input::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px}
      .dial .target{width:148px;height:148px;border-radius:50%;margin:0 auto;padding:10px}
      .dial .track{width:100%;height:100%;display:block;border-radius:50%}
      .graduations{display:block;position:absolute;inset:15px;border-radius:50%;background:repeating-conic-gradient(from -135deg,#fff2ce 0deg 1.3deg,transparent 1.3deg 13.5deg);
        mask:radial-gradient(circle at center,transparent 60%,black 61%),conic-gradient(from -135deg,black 271.4deg,transparent 271.5deg);
        mask-composite:intersect}
      .knob{inset:16%;transform:rotate(var(--rotation))}
      .mark{display:block;position:absolute;bottom:24px;left:calc(50% - 3px);width:6px;height:6px;border-radius:50%;background:var(--light)}
      .value{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:6px 14px;overflow-wrap:anywhere;margin-top:12px}
      output{font:700 17px/1.1 ui-monospace,monospace;min-width:3ch}
      @media(forced-colors:active){.under{opacity:1}}
    `
    return {css,view:`<label class="target face"><i class="track well" aria-hidden="true">
      ${this.scene==='fader'?'<b class="ticks"></b><b class="rail"><i class="axle"></i><i class="pin"></i></b>':
        '<b class="graduations"></b><b class="knob"></b><b class="mark"></b>'}
      </i><input class="under" type="range"></label>
      <div class="value"><span data-label></span><output aria-hidden="true"></output></div>`,label:'Level'}
  }
  bind(){
    const input=this.$('input')
    this.input=input
    if(this.scene==='fader')this.rolling(this.$('.rail'),width=>width)
    input.addEventListener('input',e=>{e.stopPropagation();this.value=input.valueAsNumber;this.emit('input')})
    input.addEventListener('change',e=>{e.stopPropagation();this.emit('change')})
    if(this.scene==='dial'){
      let pointer,changed
      const update=e=>{
        if(pointer!==e.pointerId||this.inactive)return
        const b=input.getBoundingClientRect()
        const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
        if(Math.hypot(x,y)<10)return
        const a=Math.atan2(x,-y)*180/Math.PI
        // The unused arc is a stop, not a shortcut from maximum to zero.
        const p=Math.abs(a)>135?(this.fraction>.5?1:0):clamp((a+135)/270)
        const old=this.value
        this.value=this.min+p*(this.max-this.min)
        if(this.value!==old){this.emit('input');changed=true}
      }
      input.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary||this.inactive)return
        e.preventDefault()
        input.focus({preventScroll:true})
        input.setPointerCapture(e.pointerId)
        pointer=e.pointerId;changed=false
        update(e)
      }
      input.onpointermove=update
      input.onlostpointercapture=()=>{
        pointer=null
        if(changed)this.emit('change')
        changed=false
      }
      input.style.touchAction='none'
      input.onclick=e=>e.preventDefault()
    }
  }
  render(){
    const {min,max,step,value}=this
    Object.assign(this.input,{min,max,step,value})
    this.input.setAttribute('aria-label',this.label)
    this.$('output').textContent=String(value)
    const p=this.fraction
    this.container.style.setProperty('--at',p*100+'%')
    this.container.style.setProperty('--fraction',p)
    this.container.style.setProperty('--rotation',(p*270-135)+'deg')
  }
}
define('karakuri-slider',KarakuriSlider)
class KarakuriStepper extends NumericInstrument {
  design(){
    const css=`
      :host{--size:238px}
      .face{display:flex;position:relative;align-items:center;gap:7px;border-radius:19px;padding:10px}
      button{border-radius:50%;height:46px;width:46px;flex:none;display:grid;place-items:center;
        color:#fff9ea;box-shadow:inset 0 2px 2px #fff4,0 3px 2px #100d0a85;transition:transform .15s;
        font:500 26px/1 system-ui;user-select:none}
      button:enabled:active{transform:translateY(2px)}
      button:disabled{color:#b9b3a7}
      .counter{height:48px;flex:1;min-width:0;overflow:hidden;position:relative;display:grid;place-items:center;border-radius:7px}
      .number{position:relative;z-index:1;font:700 24px/1 ui-monospace,monospace;letter-spacing:.055em;font-variant-numeric:tabular-nums}
      .drum .counter{background:linear-gradient(#080706,#413b34 50%,#1e1a18 51%,#110e0d)}
      .counter:after{content:"";position:absolute;left:0;top:50%;height:1px;width:100%;background:#0006}
      .vernier .counter{border-radius:25px;background:#22201d}
      .vernier .counter:after{display:none}
      .vernier .axle{top:-8px;left:-12px;width:66px;height:66px;transition:transform .25s;transform:rotate(var(--turn))}
      .vernier .number{margin-left:30px}
      [data-label]{display:block;text-align:center;margin-bottom:9px;overflow-wrap:anywhere}
      @media(forced-colors:active){button:disabled{color:GrayText}}
    `
    const view=`<span data-label></span><div class="face">
      <button type="button" class="well">−</button><div class="counter well" role="status" aria-atomic="true">
        ${this.scene==='vernier'?'<i class="axle" aria-hidden="true"></i>':''}
        <span class="number"></span></div><button type="button" class="well">+</button></div>`
    return {css,view,label:'Quantity'}
  }
  bind(){
    this.keys=[...this.shadowRoot.querySelectorAll('button')]
    this.keys.forEach((button,i)=>{
      button.onclick=()=>{
        if(this.inactive||button.disabled)return
        const direction=i?1:-1
        this.value=this.value+direction*this.step
        if(button.disabled)this.keys[1-i].focus({preventScroll:true})
        this.commit()
        if(!reduced())this.$('.number').animate([{transform:'translateY('+direction*26+'px)'},{transform:'none'}],
          {duration:180,easing:'ease-out'})
      }
    })
  }
  render(){
    const n=this.value
    this.keys.forEach((b,i)=>{
      b.setAttribute('aria-label',this.label+(i?' +':' −'))
      b.disabled=!!this.inactive||(i?n+this.step>this.max+this.step*1e-9:n<=this.min)
    })
    this.$('.counter').setAttribute('aria-label',this.label)
    const read=this.$('.number')
    read.textContent=Number.isInteger(n)&&n>=0?String(n).padStart(2,'0'):String(n)
    read.style.fontSize=Math.min(24,75/Math.max(1,read.textContent.length))+'px'
    this.container.style.setProperty('--turn',(n-this.min)/this.step*30+'deg')
  }
}
define('karakuri-stepper',KarakuriStepper)
