class KarakuriCheck extends Instrument {
  design(){
    const view=`<label class="target"><input type="checkbox" class="under">
      <i class="face" aria-hidden="true"><b class="well"><span class="tick"></span></b>
      ${this.scene==='flag'?'<span class="axle"></span>':'<span class="pin"></span>'}</i>
      <span data-label></span></label>`
    const css=`
      .target{display:flex;align-items:center;gap:14px;position:relative;min-height:56px;border-radius:10px;text-align:start}
      i{flex:none;display:grid;width:51px;height:51px;border-radius:12px;place-items:center}
      b{display:grid;place-items:center;width:36px;height:36px;overflow:hidden;border-radius:7px;position:relative}
      .tick{position:relative;display:grid;place-items:center;width:100%;height:100%;transform:translateY(105%);background:#215945;
        transition:transform .28s cubic-bezier(.2,.7,.2,1)}
      .tick::after{content:"";width:18px;height:9px;border:solid #fff9e8;border-width:0 0 4px 4px;
        transform:translateY(-2px) rotate(-45deg)}
      .active .tick{transform:translateY(0)}
      .axle{inset:auto -11px -8px auto;width:37px;height:37px;transition:transform .28s cubic-bezier(.2,.7,.2,1)}
      .active .axle{transform:rotate(-212deg)}
      .bolt .tick{transform:translateX(-105%)}
      .bolt.active .tick{transform:translateX(0)}
      .pin{position:absolute;bottom:-2px;left:1px;transition:transform .29s}
      .active .pin{transform:translateX(38px) rotate(180deg)}
      [data-label]{min-width:0;overflow-wrap:anywhere}
      @media(forced-colors:active){.tick::after{border-color:ButtonText}}
    `
    return {view,css,label:'Select'}
  }
  bind(){
    this.box=this.$('input')
    this.box.addEventListener('input',e=>{
      e.stopPropagation()
      this.checked=this.box.checked
      this.emit('input')
    })
    this.box.addEventListener('change',e=>{e.stopPropagation();this.emit('change')})
  }
  render(){this.box.checked=this.checked}
}
define('karakuri-check',KarakuriCheck)

class KarakuriChoice extends Instrument {
  get options(){
    const list=(this.getAttribute('options')||'').split('|').map(s=>s.trim()).filter(Boolean)
    return list.length===3 ? list : ['I','II','III']
  }
  get value(){
    const v=Number(this.getAttribute('value'))
    return Number.isInteger(v)&&v>=0&&v<=2?v:0
  }
  set value(n){this.setAttribute('value',String(n))}
  design(){
    const buttons=this.options.map((_,i)=>`<label class="target"><input class="under" type="radio" name="position" value="${i}"><span class="cut"></span></label>`)
    const view=`<div class="rack face" role="radiogroup"><div class="well">
      ${buttons.join('')}</div>${this.scene==='selector'?'<div class="dial ring well"><i class="knob"></i></div>':''}</div>`
    const css=`
      :host{--size:288px}
      .rack{border-radius:18px;padding:9px}
      .rack>.well:first-child{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:4px;border-radius:11px;gap:3px;position:relative}
      .target{position:relative;text-align:center;cursor:pointer;border-radius:7px;display:grid;align-items:center;
        min-height:44px;padding:4px 3px;transition:background-color .2s,box-shadow .2s,transform .2s}
      .bank .target{box-shadow:inset 0 1px #ffffff42,0 2px 2px #000; background:linear-gradient(#524d47,#2e2b27)}
      .cut{font:inherit;font-size:14px}
      .target:has(:checked){color:#fff7e2;background:#205647;box-shadow:inset 0 3px 5px #0007;transform:translateY(1px)}
      .target:has(:checked)::after{content:"";position:absolute;bottom:5px;left:42%;width:16%;height:2px;border-radius:6px;background:var(--light)}
      .selector .rack{padding:8px 10px 13px;border-radius:23px}
      .selector .target{border-radius:7px}
      .dial{width:82px;height:82px;margin:10px auto 0;cursor:ew-resize;touch-action:pan-y}
      .knob{transform:rotate(var(--angle));transition:transform .36s cubic-bezier(.3,.75,.24,1.13)}
      @media(forced-colors:active){.target:has(:checked){outline:2px solid Highlight}}
    `
    return {css,view,label:'Mode'}
  }
  bind(){
    this.boxes=Array.from(this.shadowRoot.querySelectorAll('input'))
    const options=this.options
    for(const [i,box] of this.boxes.entries()){
      box.nextElementSibling.textContent=options[i]
      box.title=options[i]
      box.addEventListener('input',e=>{e.stopPropagation();if(box.checked){this.value=i;this.emit('input')}})
      box.addEventListener('change',e=>{e.stopPropagation();this.emit('change')})
    }
    const dial=this.$('.dial')
    if(dial){
      let anchor
      dial.onpointerdown=e=>{
        if(this.inactive||e.button!==0)return
        anchor={x:e.clientX,n:this.value}
        dial.setPointerCapture(e.pointerId)
        this.focus()
      }
      dial.onpointercancel=()=>{anchor=null}
      dial.onpointerup=e=>{
        if(!anchor||this.inactive)return
        const dx=e.clientX-anchor.x
        const n=Math.abs(dx)<6?(anchor.n+1)%3:Math.min(2,Math.max(0,anchor.n+Math.sign(dx)))
        anchor=null
        if(n!==this.value){this.value=n;this.focus();this.commit()}
      }
    }
  }
  render(){
    this.$('[role]').setAttribute('aria-label',this.label)
    this.boxes.forEach((input,i)=>input.checked=i===this.value)
    this.container.style.setProperty('--angle',(this.value-1)*55+'deg')
  }
}
define('karakuri-choice',KarakuriChoice)
