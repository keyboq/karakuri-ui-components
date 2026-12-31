// Every picker uses the platform field. Decoration stays outside the editable
// text area so selection, IME composition and OS pickers keep working.
class KarakuriField extends Instrument {
  design(){
    const kind=this.kind
    const {art,style,label,update}=registry.ornaments?.[this.scene]?.(this.scene)??this.ornament()
    this.readout=update??this.update
    const control=kind==='select'?'<select></select>':'<input type="'+kind+'">'
    const css=`
      :host{--size:284px}
      .target{display:flex;align-items:center;gap:9px;position:relative;padding:10px;border-radius:17px}
      .well{position:relative;min-width:0;flex:1;display:flex;align-items:center;border-radius:9px;overflow:hidden;min-height:46px}
      .motif{position:relative;flex:none;width:48px;height:48px;pointer-events:none;color:#fff2ce}
      .notch{position:absolute;inset:0;border-radius:50%;background:linear-gradient(#151619,#3b3531);box-shadow:inset 0 2px 5px #0d0806,0 1px 1px #fff7}
      input,select{border:0;margin:0;padding:0 10px;min-width:0;width:100%;border-radius:9px;background:transparent;color:inherit;
        height:46px;font:600 16px/1.25 system-ui,sans-serif;outline:0!important;color-scheme:dark}
      option{background:#211d19;color:#fff6e0}
      input[type=search]{cursor:text}
      input::placeholder{color:#eee5d4;opacity:.85}
      .read{min-width:0;flex:1}
      .caption{display:block;font-size:12px;text-align:left;padding:3px 9px 0;line-height:1.25;color:#f9e5ba}
      input[type=date],input[type=time]{height:34px;padding:0 5px 2px 8px;font-size:16px;display:block}
      @media(forced-colors:active){.target:focus-within{outline:3px solid Highlight}.motif{forced-color-adjust:none}}
      ${style}
    `
    const caption=['date','time'].includes(kind)?'<span data-label class="caption cut"></span>':''
    const view=`<label class="face target">
        <span aria-hidden="true" class="motif">${art}</span>
        <span class="well"><span class="read">${caption}${control}</span></span>
      </label>`
    return {css,view,label}
  }
  get value(){
    if(this.kind==='select'||this.localName==='karakuri-select'){
      const n=Number(this.getAttribute('value'))
      return Number.isInteger(n)&&n>=0&&n<this.choices.length?n:0
    }
    const raw=this.getAttribute('value')||''
    if(this.localName==='karakuri-search')return raw.replace(/[\r\n]/g,'')
    // The browser normalises time, colour and invalid calendar dates.
    const input=this.$('input')
    if(input&&this.reading)return input.value
    const formatter=this.formatter??=document.createElement('input')
    formatter.type=this.localName.slice(9)
    formatter.value=raw
    return formatter.value
  }
  set value(next){this.setAttribute('value',String(next??''))}
  get choices(){
    const values=(this.getAttribute('options')||'').split('|').map(s=>s.trim()).filter(Boolean)
    return values.length?values:['A','B','C']
  }
  bind(){
    const input=this.$('input,select')
    this.previous=undefined
    if(this.kind==='select')this.choices.forEach((name,i)=>input.add(new Option(name,String(i))))
    for(const type of ['input','change'])input.addEventListener(type,e=>{
      e.stopPropagation()
      this.reading=true
      try{this.value=input.value}finally{this.reading=false}
      this.emit(type)
    })
    if(this.kind==='search')input.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.isComposing&&!e.repeat&&!this.inactive){
        this.emit('search')
      }
    })
  }
  render(){
    const input=this.$('input,select')
    input.setAttribute('aria-label',this.label)
    if(this.kind==='search')input.placeholder=this.label
    if(this.kind==='date'||this.kind==='time'){
      for(const key of ['min','max','step']){
        if(this.hasAttribute(key))input.setAttribute(key,this.getAttribute(key))
        else input.removeAttribute(key)
      }
    }
    const n=this.value
    if(!this.reading&&input.value!==String(n))input.value=n
    this.readout(n,this.previous)
    this.previous=n
    if(this.api?.setValidity){
      if(input.validity.valid||this.inactive)this.api.setValidity({})
      else{
        const flags={}
        for(const key of ['rangeUnderflow','rangeOverflow','stepMismatch','badInput'])if(input.validity[key])flags[key]=true
        this.api.setValidity(flags,input.validationMessage,input)
      }
    }
  }
  pulse(el,frames,duration=265){
    if(reduced()||!el?.animate)return
    el.getAnimations().forEach(a=>a.cancel())
    this.animatePart(el,frames,{duration,easing:'ease-out'})
  }
}
