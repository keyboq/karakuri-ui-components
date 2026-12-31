// Readouts expose a single accessible value. Decorative scale marks and the
// extra positions on each number wheel stay out of the accessibility tree.
class KarakuriMeter extends NumericInstrument {
  design(){
    const boiler=this.scene==='boiler'
    const scale=Array.from({length:31},(_,i)=>{
      const major=i%5===0
      return `<path transform="rotate(${(i-15)*6} 100 94)" d="M100 13v${major?13:6}" stroke="${i>=26?'#fa7759':'#ffefc9'}" stroke-width="${major?2.8:1.2}"/>`
    }).join('')
    const css=`
      :host{--size:240px}
      .unit{padding:10px;border-radius:22px}
      .boiler{border-radius:50% 50% 13% 13% / 70% 70% 18% 18%}
      .well{position:relative;overflow:hidden;border-radius:14px;padding:0 10px 9px}
      .boiler .well{border-radius:inherit;background:radial-gradient(ellipse at bottom,#3a3c39,#1d2020 74%,#090e10)}
      .dial{display:block;width:100%;overflow:visible}
      .needle{transform-origin:100px 94px;transform:rotate(calc((var(--pos) - .5)*180deg));transition:transform .42s cubic-bezier(.18,.68,.35,1)}
      .line{display:flex;align-items:center;justify-content:center;font-size:13px;gap:8px;min-height:28px;padding:4px 0 0}
      .val{font:700 17px/1.25 ui-monospace,monospace;letter-spacing:.035em;color:#fff3cd}
      .pin{position:absolute;bottom:11px;left:9px}
      .pin+.pin{right:9px;left:auto}
      .boiler .line{padding-inline:14px}
      .unit:not(.boiler) .well{padding:13px 15px}
      .beam{height:63px;position:relative;background:linear-gradient(to top,#c2b18c52 1px,transparent 1px) 0 0/100% 50%}
      .arm{position:absolute;width:90%;left:5%;top:45%;height:7px;border-radius:6px;transform:rotate(calc((var(--pos) - .5)*26deg));transition:transform .35s}
      .weight{position:absolute;left:var(--at);top:50%;transform:translate(-50%,-50%);width:15px;height:20px;border-radius:3px;transition:left .35s}
      .weight:after{content:"";position:absolute;top:-6px;left:50%;border:4px solid transparent;border-top-color:#fa806c;transform:translateX(-50%)}
      .support{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:36px;height:42px;clip-path:polygon(45% 0,55% 0,100% 100%,0 100%)}
      .pivot{top:50%;left:50%;transform:translate(-50%,-50%);width:16px;height:16px}
      .ruler{height:9px;background:repeating-linear-gradient(to right,#ffefc9 0 1px,transparent 1px 5%);border-right:1px solid #ffefc9}
      .tube{margin:9px 0;height:21px;background:#0f1413;box-shadow:inset 0 1px 2px #000,0 1px #fff4;border-radius:18px;overflow:hidden;position:relative}
      .tube:after{content:"";position:absolute;inset:2px 3px;border-radius:18px;background:linear-gradient(#fff2 0%,#fff9 22%,#fff1 35%,transparent 48%,#0006)}
      .liquid{display:block;height:100%;width:var(--at);background:linear-gradient(90deg,#0d736b,#6feacc);border-right:2px solid #ddfff4;transition:width .33s}
      .column .line,.fulcrum .line{justify-content:space-between}
    `
    const tool=boiler?`<svg class="dial" viewBox="0 0 200 113" aria-hidden="true">
        <path d="M12 94a88 88 0 0 1 176 0" fill="none" stroke="#f3ebd363"/>${scale}
        <g font-size="14" font-family="ui-monospace,monospace" fill="#fff3cd" text-anchor="middle"><text x="100" y="45" class="middle"></text><text x="22" y="110" class="low"></text><text x="178" y="110" class="high"></text></g>
        <g class="needle"><path d="M99 15h2l3 79 3 14H93l3-14Z" fill="#f9784e" stroke="#54291b"/><circle cx="100" cy="94" r="9" fill="#211911" stroke="var(--light)" stroke-width="2"/><circle cx="100" cy="94" r="4" fill="var(--tint)"/></g>
      </svg>`:this.scene==='fulcrum'?
      '<div class="beam"><i class="support metal"></i><i class="metal arm"><i class="weight metal"></i></i><i class="pin pivot"></i></div>':
      '<div class="ruler"></div><div class="tube"><i class="liquid"></i></div>'
    const view=`<div class="well" role="meter"><div aria-hidden="true">${tool}</div>
      <div class="line"><span class="cut" data-label></span><span class="val cut"></span></div>
      ${boiler?'<i class="pin"></i><i class="pin"></i>':''}</div>`
    return {css,view,label:'Level'}
  }
  bind(){this.container.classList.add('face')}
  render(){
    const {min,max,fraction,value}=this
    const gauge=this.$('.well')
    gauge.setAttribute('aria-label',this.label)
    for(const [prop,n] of Object.entries({min,max,now:value}))gauge.setAttribute('aria-value'+prop,n)
    this.$('.val').textContent=value
    if(this.scene==='boiler'){
      for(const [cls,v] of [['low',min],['high',max],['middle',Number(((min+max)/2).toPrecision(8))]]){
        this.$('.'+cls).textContent=String(v).length>5?'':v
      }
    }
    this.container.style.setProperty('--pos',fraction)
    this.container.style.setProperty('--at',fraction*100+'%')
  }
}
define('karakuri-meter',KarakuriMeter)

class KarakuriCounter extends NumericInstrument {
  get max(){return this.hasAttribute('max')?super.max:Math.max(99999,this.min+1)}
  set max(value){super.max=value}
  design(){
    const css=`
      :host{--size:270px}
      .unit{padding:11px;border-radius:15px}
      .well{display:flex;gap:5px;align-items:center;padding:9px;border-radius:10px}
      .well>.pin{align-self:center}
      .panel{overflow:hidden;flex:auto;min-width:0}
      .wheels{display:flex;gap:3px;align-items:center;justify-content:center}
      .window{flex:1;min-width:0;position:relative;overflow:hidden;border-radius:4px;font:700 25px/1 ui-monospace,monospace;text-align:center;height:46px}
      .window:after{content:"";position:absolute;inset:0;box-shadow:inset 0 2px 4px #000c,inset 0 -3px 6px #0008;border-radius:inherit}
      .number{display:grid;place-items:center;position:absolute;inset:0}
      .miles .window{background:linear-gradient(#86775f,#fff4d9 40%,#f3e7cd 64%,#8f7f69);color:#221f1e}
      .miles .window:last-child{color:#8b2121}
      .name{display:block;font-size:12px;text-align:center;margin:6px 0 0;color:#f3e5c8}
      .gear{position:relative;flex:0 0 23px;height:34px;overflow:hidden}
      .gear i{width:61px;height:61px;inset:-14px -19px;transition:transform .4s;transform:rotate(var(--spin))}
      .flaps .window{background:linear-gradient(#69635b,#443f39 49%,#231f1a 50%,#3c3834)}
      .flaps .window:after{background:linear-gradient(transparent 48%,#0b0a09 49% 51%,#fffa 52%,transparent 53%)}
      .punch .panel{padding:4px 0;background:linear-gradient(90deg,#b8a98b,#fff9df 12%,#fff5d0 90%,#b9a881);color:#2c2922}
      .punch .window{font:600 22px/1 ui-monospace,monospace;height:35px}
      .punch .window:after{box-shadow:none;border-right:1px dashed #6e61552b}
      .punch .panel:before,.punch .panel:after{content:"";display:block;height:5px;background:radial-gradient(circle,#24201c 2px,transparent 2.4px) center/11px 5px}
      .punch .name{color:#553522;border-top:1px solid #a5997c;margin:0 9px 4px;padding-top:3px}
      .text{text-align:center;overflow-wrap:anywhere;font:600 15px ui-monospace,monospace}
      .punch .text{color:#2c2922}
    `
    const side=this.scene==='miles'?'<span class="gear"><i class="axle"></i></span>':'<i class="pin"></i>'
    const view=`<div class="well">${side}<div class="panel"><output class="wheels"></output><span class="name cut" data-label></span></div>${side}</div>`
    return {css,view,label:'Count'}
  }
  bind(){
    this.container.classList.add('face')
    this.last=null
  }
  render(){
    const n=this.value, out=this.$('output')
    out.setAttribute('aria-label',this.label)
    out.setAttribute('aria-live','polite')
    out.setAttribute('aria-atomic','true')
    const number=Number.isInteger(n)&&n>=0&&n<=99999?String(n).padStart(5,'0'):''
    if(!number){
      out.className='text'
      out.textContent=n
      this.last=null
      return
    }
    if(this.last===null){
      out.className='wheels'
      out.innerHTML='<span class="window"><span class="number"></span></span>'.repeat(5)
    }
    const dir=n<this.last?-1:1
    for(const [i,cell] of [...out.children].entries()){
      const digit=cell.firstElementChild
      if(digit.textContent===number[i])continue
      const old=digit.textContent
      digit.textContent=number[i]
      if(!old||reduced()||!digit.animate)continue
      const opts={duration:280+(4-i)*32,easing:'cubic-bezier(.2,.6,.35,1)'}
      const flip=this.scene==='flaps',punch=this.scene==='punch'
      const offset=v=>flip?'perspective(80px) rotateX('+v*89+'deg)':punch?'translateX('+v*100+'%)':'translateY('+v*100+'%)'
      digit.getAnimations().forEach(a=>a.cancel())
      if(cell.lastElementChild!==digit)cell.lastElementChild.remove()
      const ghost=digit.cloneNode()
      ghost.setAttribute('aria-hidden','true')
      ghost.textContent=old;cell.append(ghost)
      this.animatePart(ghost,[{transform:'none'},{transform:offset(-dir),opacity:0}],opts,()=>ghost.remove())
      this.animatePart(digit,[{transform:offset(dir),opacity:0},{transform:'none'}],opts)
    }
    this.last=n
    this.container.style.setProperty('--spin',n*30+'deg')
  }
}
define('karakuri-counter',KarakuriCounter)
