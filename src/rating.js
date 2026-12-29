// Five native radios. The selected position also has a visible mark, so the
// result can be read independently of colour and motion.
class KarakuriRating extends Instrument {
  get value(){
    const n=Number(this.getAttribute('value'))
    return Number.isFinite(n)?Math.min(5,Math.max(0,Math.round(n))):0
  }
  set value(n){this.setAttribute('value',String(n))}
  design(){
    const wheels=this.scene==='wheels'
    const items=Array.from({length:5},(_,i)=>`<label class="target">
      <input class="under" name="score" value="${i+1}" type="radio">
      <span class="unitMark" aria-hidden="true">${wheels?'<b class="axle"></b><i class="pin"></i>':'<b class="ruby"></b>'}</span>
    </label>`)
    return {label:'Rating',view:`<div class="face" role="radiogroup"><div class="well">${items.join('')}</div></div>
      <span class="caption"><span data-label></span> <output aria-hidden="true"></output></span>`,css:`
      :host{--size:290px}
      .face{border-radius:34px;padding:8px}
      .well{border-radius:27px;padding:4px 9px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
      .target{display:grid;position:relative;min-height:48px;place-items:center;cursor:pointer;border-radius:50%}
      .target:has(input:checked)::after{content:'';width:14px;height:3px;position:absolute;bottom:-2px;
        background:white;border-radius:3px}
      .caption{display:flex;justify-content:center;gap:12px;margin-top:10px;align-items:baseline;overflow-wrap:anywhere}
      output{flex:none;font:700 14px/1.4 ui-monospace,monospace}
      .wheels .unitMark{width:100%}
      .unitMark{display:grid;place-items:center;position:relative;width:min(100%,42px);aspect-ratio:1;
        transition:filter .25s,transform .3s;filter:saturate(0) brightness(.68)}
      .lit .unitMark{filter:drop-shadow(0 1px 3px #100807)}
      .axle{inset:-45.238095%;transition:transform .48s cubic-bezier(.2,.8,.25,1);transform:rotate(var(--turn))}
      .target:nth-child(2n) .axle{transform:rotate(calc(15deg - var(--turn)))}
      .pin{position:relative;width:10px;height:10px}
      .ruby{display:block;position:absolute;inset:4%;background:var(--ruby) center/contain no-repeat}
      .gems .unitMark{transform:translateY(2px) scale(.82)}
      .gems .lit .unitMark{transform:translateY(-1px) scale(1);filter:drop-shadow(0 0 4px #ff754c80)}
      @media(forced-colors:active){.target:has(input:checked){outline:2px solid Highlight}}
    `}
  }
  bind(){
    this.radios=Array.from(this.shadowRoot.querySelectorAll('input'))
    this.radios.forEach((el,i)=>{
      el.setAttribute('aria-label',(i+1)+' / 5')
      el.addEventListener('input',event=>{
        event.stopPropagation()
        if(el.checked){this.value=i+1;this.emit('input')}
      })
      el.addEventListener('change',event=>{event.stopPropagation();this.emit('change')})
    })
  }
  render(){
    const n=this.value
    this.$('[role=radiogroup]').setAttribute('aria-label',this.label)
    this.radios.forEach((el,i)=>{
      el.checked=n===i+1
      el.parentElement.classList.toggle('lit',i<n)
    })
    this.container.style.setProperty('--turn',(n*90)+'deg')
    this.$('output').textContent=(n||'–')+' / 5'
  }
}
define('karakuri-rating',KarakuriRating)
