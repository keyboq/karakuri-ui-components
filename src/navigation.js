// Panel identifiers are scoped to the shadow root, so copied instances can
// coexist. The three content slots take ordinary, author-supplied HTML.
class KarakuriTabs extends Instrument {
  get value(){
    const v=Number(this.getAttribute('value'))
    return Number.isInteger(v)&&v>=0&&v<=2?v:0
  }
  set value(v){this.setAttribute('value',String(v))}
  get options(){
    const labels=(this.getAttribute('options')||'').split('|').map(s=>s.trim()).filter(Boolean)
    return labels.length===3?labels:['I','II','III']
  }
  get focusTarget(){return this.keys?.[this.value]}
  design(){
    const positions=[0,1,2]
    const view=`<div class="face">
      <div class="well track" role="tablist">
        ${positions.map(i=>`<button part="tab" id="key${i}" type="button" role="tab" aria-controls="body${i}"><span class="cut"></span></button>`).join('')}
        <div class="index" aria-hidden="true">${['rail','gantry'].includes(this.scene)?'<b class="axle"></b><i class="pin"></i>':''}</div>
      </div>
      ${positions.map(i=>`<div id="body${i}" role="tabpanel" part="panel" aria-labelledby="key${i}" tabindex="0"><slot name="panel-${i}"></slot></div>`).join('')}
    </div>`
    return {label:'Sections',view,css:`
      :host{--size:344px}
      .face{padding:8px;border-radius:17px}
      .track{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));position:relative;border-radius:11px;
        padding-bottom:15px;isolation:isolate}
      button{min-height:47px;color:#e7ded2;min-width:0;padding:4px 6px;border-radius:8px;font-size:14px}
      button[aria-selected=true]{color:var(--light)}
      button:focus-visible{outline-offset:-3px}
      .track:after{content:'';position:absolute;bottom:9px;left:9%;right:9%;height:3px;background:#070607;
        border-bottom:1px solid #675341;border-radius:5px;z-index:-2}
      .index{position:absolute;width:33.3333%;bottom:11px;transform:translateX(calc(var(--v)*100%));
        transition:transform .42s cubic-bezier(.2,.75,.15,1);pointer-events:none}
      .axle,.pin{top:0;left:50%;width:36px;height:36px;transform:translate(-50%,-50%) rotate(calc(var(--v)*var(--travel,1.5turn)));
        transition:transform .42s cubic-bezier(.2,.75,.15,1)}
      .pin{width:9px;height:9px;position:absolute}
      [role=tabpanel]{margin-top:8px;border-radius:10px;padding:14px 16px;overflow-wrap:anywhere;
        text-align:start;color:#352b22;background:#fffaf0;font:400 14px/1.7 system-ui}
      .gantry .track{padding:44px 0 0}
      .gantry .track:after{top:27px;bottom:auto;left:5%;right:5%;height:5px;background:var(--finish);border:0}
      .gantry .index{top:16px;bottom:auto}
      .gantry .index:before{content:"";position:absolute;top:0;left:50%;transform:translate(-50%,-50%);border-radius:50%;
        width:27px;height:27px;background:#1d1b18}
      .gantry .index:after{content:"";position:absolute;top:15px;left:calc(50% - 6px);
        border:solid transparent;border-width:8px 6px 0;border-top-color:#f99144}
      .gantry .axle{width:42px;height:42px}
      .gantry button[aria-selected=true]{background:#1c594c;text-decoration:underline;text-underline-offset:4px}
      .folders .track{padding:16px 3px 0;gap:3px;background:#1e1915;overflow:hidden}
      .folders :is(.track:after,.index){display:none}
      .folders button{background:linear-gradient(170deg,#d4bd95,#bda579);color:#21190f;
        border-radius:8px 8px 0 0;position:relative;transform:translateY(8px);transition:transform .31s;padding-bottom:12px}
      .folders button:before{content:"";position:absolute;top:-4px;left:9%;width:43%;height:7px;background:#d4bd95;border-radius:5px 8px 0 0}
      .folders [aria-selected=true]{background:#fffaf0;color:#382715;transform:translateY(0);text-decoration:underline;text-underline-offset:5px}
      .folders [aria-selected=true]:before{background:#fffaf0}
      .folders [role=tabpanel]{margin-top:0;border-radius:0 0 11px 11px}
      .keybank .track{padding:3px 0}
      .keybank .track:after{display:none}
      .keybank button{color:#eee8df}
      .keybank [aria-selected=true]{color:white;text-shadow:0 1px 2px #061213}
      .keybank .index{background:linear-gradient(#366c58,#174234);inset:3px auto 3px 0;border-radius:9px;
        box-shadow:inset 0 1px 2px #ffffffa0,inset 0 -3px 3px #10080770,0 2px 5px #0007;z-index:-1}
      .keybank .index:after{content:'';display:block;position:absolute;bottom:5px;left:40%;right:40%;height:2px;background:var(--light)}
      @media(forced-colors:active){[aria-selected=true]{outline:2px solid Highlight;outline-offset:-3px}}
    `}
  }
  select(index){
    if(this.inactive)return
    const changed=this.value!==index
    this.value=index
    this.focus({preventScroll:true})
    if(changed)this.commit()
  }
  bind(){
    const options=this.options
    if(['rail','gantry'].includes(this.scene))this.rolling(this.$('.track'),width=>width/3)
    this.keys=Array.from(this.shadowRoot.querySelectorAll('[role=tab]'))
    this.keys.forEach((button,i)=>{
      button.firstElementChild.textContent=options[i]
      button.title=options[i]
      button.onclick=()=>this.select(i)
      button.onkeydown=event=>{
        const keys={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}
        if(!Object.hasOwn(keys,event.key)||event.altKey||event.metaKey||event.ctrlKey)return
        event.preventDefault()
        this.select(keys[event.key])
      }
    })
  }
  render(){
    const selected=this.value
    this.$('[role=tablist]').setAttribute('aria-label',this.label)
    this.keys.forEach((button,i)=>{
      button.setAttribute('aria-selected',String(i===selected))
      button.tabIndex=i===selected?0:-1
      const panel=this.$('#body'+i)
      panel.hidden=i!==selected
      panel.tabIndex=this.inactive?-1:0
    })
    this.container.style.setProperty('--v',String(selected))
  }
}
define('karakuri-tabs',KarakuriTabs)

// A page picker. Host applications supply the records and react to change.
class KarakuriPager extends Instrument {
  get max(){
    const n=Number(this.getAttribute('max'))
    return Number.isSafeInteger(n)&&n>0?Math.min(n,9999):5
  }
  set max(n){this.setAttribute('max',String(n))}
  get value(){
    const n=Math.floor(Number(this.getAttribute('value')))
    return Number.isFinite(n)?Math.min(this.max,Math.max(1,n)):1
  }
  set value(n){this.setAttribute('value',String(n))}
  design(){
    const view=`<nav class="face">
      <button type="button" class="well arrow" part="previous"><span aria-hidden="true">‹</span></button>
      ${this.scene==='waypoint'?'<i class="well compass" aria-hidden="true"><b class="pointer"></b><b class="pin"></b></i>':''}
      <span class="well list">
        ${this.scene==='roller'?'<i class="axle" aria-hidden="true"></i>':''}
        ${Array.from({length:3},()=>'<button type="button" part="number"></button>').join('')}
      </span>
      <button type="button" class="well arrow" part="next"><span aria-hidden="true">›</span></button>
    </nav>`
    return {label:'Page',view,css:`
      :host{--size:310px;container-type:inline-size}
      .face{padding:9px;border-radius:19px;display:flex;gap:6px;align-items:center}
      button{min-height:46px;min-width:0;border-radius:8px;font:700 16px/1 ui-monospace,monospace}
      button:focus-visible{outline-offset:-3px}
      .arrow{width:44px;font:700 29px/1 Georgia,serif;flex:none;border-radius:50%}
      .arrow span{display:block;transform:translateY(-2px)}
      .arrow:disabled{color:#aaa196}
      .arrow:enabled:active{transform:translateY(2px)}
      .list{flex:1;min-width:0;padding:4px;display:flex;position:relative;justify-content:center;border-radius:11px}
      .list button{flex:1;max-width:64px;position:relative;transition:color .2s,box-shadow .2s}
      [aria-current]{color:#fff;border:1px solid #fff4;box-shadow:inset 0 3px 3px #10070375;background:#1c5144}
      .roller .axle{width:54px;height:54px;top:0;left:-9px;transition:transform .32s;transform:rotate(var(--turn))}
      .roller .list{padding-left:36px;overflow:hidden}
      .roller button:not(.arrow){font-size:clamp(12px,5cqw,16px)}
      .folio .list button:not([aria-current]){background:linear-gradient(#f6eddb,#d0bda4);
        color:#2c211a;border:1px solid #433124;box-shadow:inset 0 -3px 2px #5f44274f}
      .folio .list button{border-radius:4px}
      .splice .list{padding:11px 4px;background:#161410;gap:3px}
      .splice .list:before,.splice .list:after{content:"";position:absolute;inset:3px 6px auto;
        height:5px;background:repeating-linear-gradient(90deg,#f7e4b0 0 6px,transparent 6px 12px);border-radius:1px;
        background-position:var(--feed) 0;transition:background-position .32s ease}
      .splice .list:after{top:auto;bottom:3px}
      .splice .list button{border-radius:3px;border:1px solid #a99b82}
      .splice [aria-current]{background:#ffeed1;color:#36210a;box-shadow:inset 0 0 0 3px #df9955}
      .waypoint .face{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:auto auto}
      .waypoint .arrow{grid-row:1/3}.waypoint .arrow:last-child{grid-column:3}
      .waypoint .list{grid-row:2;grid-column:2}
      .compass{grid-row:1;grid-column:2;height:44px;overflow:hidden;position:relative;border-radius:45px 45px 2px 2px;
        justify-self:center;width:100%;max-width:88px}
      .compass:before{content:"";position:absolute;top:4px;left:4px;right:4px;aspect-ratio:1;border-radius:50%;
        background:repeating-conic-gradient(from -1deg,#fceac9 0 2deg,transparent 2deg 15deg);
        mask:radial-gradient(transparent 52%,#000 53%)}
      .pointer{position:absolute;bottom:3px;left:50%;margin-left:-1.5px;border-radius:4px;
        height:30px;width:3px;background:#faa35a;transform-origin:center bottom;transform:rotate(var(--heading));transition:transform .35s}
      .compass .pin{position:absolute;bottom:-2px;left:calc(50% - 5px)}
      @container(max-width:269px){.roller .axle{display:none}.roller .list{padding-left:4px}
        .face{gap:4px;padding:7px}}
      @container(max-width:221px){.list button:not([aria-current]){display:none}}
      @media(forced-colors:active){[aria-current]{outline:2px solid Highlight;outline-offset:-3px}}
    `}
  }
  bind(){
    const [prev,next]=this.shadowRoot.querySelectorAll('.arrow')
    this.prev=prev;this.next=next
    this.pages=Array.from(this.shadowRoot.querySelectorAll('.list button'))
    prev.onclick=()=>this.select(this.value-1,prev)
    next.onclick=()=>this.select(this.value+1,next)
    for(const el of this.pages)el.onclick=()=>this.select(Number(el.textContent),el)
  }
  select(value,trigger){
    if(this.inactive||this.value===value)return
    const direction=Math.sign(value-this.value)
    this.value=value
    const current=this.$('[aria-current]')
    if(trigger.disabled||this.pages.includes(trigger))current.focus({preventScroll:true})
    if(!reduced()&&this.scene==='folio')current.animate(
      [{transform:'perspective(120px) rotateY('+(-65*direction)+'deg)'},{transform:'none'}],{duration:240})
    this.commit()
  }
  render(){
    const {value,max}=this
    const ja=this.closest('[lang]')?.getAttribute('lang')?.toLowerCase().startsWith('ja')
    this.$('nav').setAttribute('aria-label',this.label)
    this.prev.disabled=!!this.inactive||value<=1
    this.next.disabled=!!this.inactive||value>=max
    this.prev.setAttribute('aria-label',ja?'前のページ':'Previous page')
    this.next.setAttribute('aria-label',ja?'次のページ':'Next page')
    const first=Math.max(1,Math.min(value-1,max-2))
    this.pages.forEach((button,i)=>{
      const page=first+i
      button.hidden=page>max
      button.textContent=String(page)
      button.style.fontSize=page>=1000?'11px':page>=100?'13px':''
      button.setAttribute('aria-label',this.label+' '+page+' / '+max)
      if(page===value)button.setAttribute('aria-current','page')
      else button.removeAttribute('aria-current')
    })
    this.container.style.setProperty('--turn',((value-1)*60)+'deg')
    if(this.scene==='waypoint')this.container.style.setProperty('--heading',(max===1?0:(value-1)/(max-1)*168-84)+'deg')
    if(this.scene==='splice')this.container.style.setProperty('--feed',-(value-1)*36+'px')
  }
}
define('karakuri-pager',KarakuriPager)
