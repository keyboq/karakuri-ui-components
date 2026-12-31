// Keep platform text, validity, labels, IME handling and picker dialogs.
// The mechanical readout is decorative and excluded from the accessible name.
function stationSelector(scene){
  const junction=scene==='junction'
  const art='<i class="notch"></i>'+(junction?
    '<i class="entry"></i><i class="branch"></i><i class="branch upper"></i><i class="branch lower"></i><b class="tongue metal"><i class="pin"></i></b>':
    '<i class="rails"></i><b class="floor mono"></b>')
  return {art,label:'Choose',style:`
    .junction .notch{border-radius:12px}
    .entry,.branch{position:absolute;top:21px;left:4px;width:14px;height:7px;border-block:2px solid #c5af85}
    .branch{left:35px;width:9px}.upper{top:9px;left:32px;transform:rotate(-31deg)}.lower{top:33px;left:32px;transform:rotate(31deg)}
    .tongue{position:absolute;left:13px;top:21px;width:23px;height:7px;border-radius:4px;transform-origin:3px 50%;
      transform:rotate(var(--route));transition:transform .32s}
    .tongue .pin{position:absolute;top:-2px;left:-2px}
    .liftgate .notch{border-radius:9px}
    .rails{position:absolute;inset:4px 6px;border-inline:3px solid #ac9166;background:repeating-linear-gradient(#d7c9a8aa 0 1px,transparent 1px 5px)}
    .floor{position:absolute;height:21px;width:27px;top:4px;left:10.5px;display:grid;place-items:center;
      background:linear-gradient(#fff5d0,#c8a67a);color:#25190c;border-radius:4px;box-shadow:0 2px 3px #100805;
      transform:translateY(var(--travel));transition:transform .32s;letter-spacing:0}
  `,update(n){
    const f=this.choices.length===1 ? .5 : n/(this.choices.length-1)
    this.container.style.setProperty('--route',((f-.5)*62)+'deg')
    this.container.style.setProperty('--travel',(19*f)+'px')
    if(!junction){
      const plate=this.$('.floor')
      plate.textContent=String(n+1)
      plate.style.fontSize=Math.min(14,33/plate.textContent.length)+'px'
    }
  }}
}
function stationSearch(scene){
  const radar=scene==='radar'
  const art=radar?
    '<i class="notch"></i><i class="grid"></i><i class="scan"></i><i class="blip"></i>':
    '<i class="notch"></i><i class="paper"></i><i class="roller metal"></i><i class="striker metal"><b class="pin"></b></i>'
  return {art,label:'Search',style:`
    .radar :is(.grid,.scan){position:absolute;inset:3px;border-radius:50%}
    .radar .grid{background:linear-gradient(transparent 49%,#86dcc860 50%,transparent 52%),
      linear-gradient(90deg,transparent 49%,#86dcc860 50%,transparent 52%),
      repeating-radial-gradient(#133a32 0 5px,#659487 6px,#11372e 7px 9px)}
    .scan{background:conic-gradient(from 65deg,transparent 0 270deg,#95fad493 357deg,#ccffdd 358deg)}
    .blip{position:absolute;left:31px;top:14px;width:4px;height:4px;border-radius:50%;background:#e3ffb8;box-shadow:0 0 6px #98ffc6}
    .typebar .notch{border-radius:10px}
    .paper{position:absolute;top:5px;left:11px;right:11px;height:24px;background:#faeac0;overflow:hidden;border-radius:2px}
    .paper:after{content:"";position:absolute;inset:3px;background:repeating-linear-gradient(#75573a 0 1px,transparent 1px 5px)}
    .roller{display:block;position:absolute;left:5px;right:5px;height:7px;top:25px;border-radius:4px}
    .striker{position:absolute;bottom:7px;left:11px;height:4px;width:23px;transform-origin:3px 50%;border-radius:3px}
    .striker:before{content:"";position:absolute;right:0;top:-2px;width:8px;height:8px;border-radius:2px;background:var(--finish)}
    .striker .pin{position:absolute;top:-3px;left:-2px}
  `,update(value,old){
    if(old===undefined||old===value)return
    if(radar){
      this.pulse(this.$('.scan'),[{transform:'rotate(-1turn)'},{transform:'rotate(0)'}],560)
    }else{
      this.pulse(this.$('.striker'),[{transform:'none'},{transform:'rotate(-56deg)'},{transform:'none'}],240)
      this.pulse(this.$('.paper'),[{transform:'translateY(4px)'},{transform:'none'}],260)
    }
  }}
}

function stationPigment(scene){
  const sample=scene==='vial'
  const art='<i class="notch"></i>'+(sample?
    '<b class="flask"><i class="ink"></i></b><i class="neck metal"></i>':
    '<i class="roundel"><i class="glass"></i></i><i class="pin"></i>')
  return {art,label:'Pick a colour',style:`
    input{position:absolute;inset:0;opacity:0;height:100%;z-index:4}
    .read{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:7px 10px;flex-wrap:wrap}
    .caption{font-size:13px;padding:0;overflow-wrap:anywhere;white-space:normal}
    .code{display:inline-flex;align-items:center;gap:7px;color:#fff9ea}
    .code:before{content:"";display:block;width:16px;height:16px;border-radius:4px;background:var(--ink);border:1px solid #fffa}
    .vial .notch{border-radius:12px}
    .flask{position:absolute;top:13px;left:10px;width:28px;height:30px;border-radius:9px 9px 7px 7px;overflow:hidden;
      background:#c0e3e746;border:1px solid #fff9d9ce}
    .ink{position:absolute;top:8px;bottom:-7px;left:-7px;right:-7px;border-top:1px solid #fff7fbd6;background:var(--ink)}
    .flask:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(95deg,#fff0,#fffc 18%,#fff0 30%,transparent 70%,#100d13a6)}
    .neck{position:absolute;top:6px;left:16px;width:16px;height:11px;border-radius:3px}
    .roundel,.glass{position:absolute;inset:4px;border-radius:50%;background:var(--ink);border:1px solid #fff8ca}
    .glass{inset:0;border:none;background:repeating-conic-gradient(#fff5,#fff0 20deg,#0005 42deg,#f9d897 44deg 45deg);
      box-shadow:inset 1px 2px 5px #fff9,inset -3px -4px 7px #2018008c;transform:rotate(var(--glass-angle,0deg));transition:transform .38s}
    .roundel:after{content:"";position:absolute;inset:8px;transform:rotate(45deg);border:1px solid #fffcba9e}
    .pin{position:absolute;left:19px;top:19px}
  `,update(value,old){
    this.update(value,old)
    if(!old||value===old)return
    if(sample)this.pulse(this.$('.ink'),['-15deg','9deg','-4deg','0deg'].map(a=>({transform:'rotate('+a+')'})),445)
    else{
      this.glassSteps=(this.glassSteps||0)+1
      this.container.style.setProperty('--glass-angle',this.glassSteps*45+'deg')
    }
  }}
}

function stationDate(scene){
  const week=scene==='weekday'
  const art='<span class="notch"></span>'+(week?
    '<span class="days">'+'<i></i>'.repeat(7)+'</span>':'<b class="axle"></b><i class="index"></i>')+
    '<b class="window"></b>'
  return {art,label:'Date',style:`
    .days{position:absolute;inset:4px;border-radius:50%;transform:rotate(var(--turn));transition:transform .44s}
    .days i{position:absolute;top:0;left:17px;width:6px;height:6px;transform-origin:3px 20px;background:var(--finish);border-radius:50%}
    ${Array.from({length:7},(_,i)=>`.days i:nth-child(${i+1}){transform:rotate(${360*i/7}deg)}`).join('')}
    .days i:first-child{background:#ff9662;box-shadow:0 0 4px #ff863f}
    .axle{position:absolute;width:69px;height:69px;left:-10.5px;top:-10.5px;transform:rotate(var(--turn));transition:transform .41s}
    .index{position:absolute;left:21px;top:2px;width:6px;height:6px;background:#ffc587;clip-path:polygon(0 0,100% 0,50% 100%)}
    .window{position:absolute;inset:10px;color:#fff8e6;border-radius:50%;display:grid;place-items:center;
      background:linear-gradient(#160f0c,#37302d);border:1px solid #d8af74;text-align:center;font:700 12px/1.1 system-ui,sans-serif}
    .months .window{font-size:14px}.motif.empty .days,.motif.empty .index{opacity:.35}
  `,update(value,old){
    // valueAsDate is midnight UTC for a native calendar field. The weekday
    // must not fall back to yesterday for a visitor west of Greenwich.
    const date=this.$('input').valueAsDate
    const ja=this.closest('[lang]')?.getAttribute('lang')?.toLowerCase().startsWith('ja')
    const labels=ja?'日月火水木金土'.split(''):['Su','Mo','Tu','We','Th','Fr','Sa']
    const n=date?(week?date.getUTCDay():date.getUTCMonth()):0
    this.$('.motif').classList.toggle('empty',!date)
    this.container.style.setProperty('--turn',n*360/(week?7:12)+'deg')
    const cell=this.$('.window')
    cell.textContent=date?(week?labels[n]:String(n+1)):'–'
    if(old!==undefined&&value!==old)this.pulse(cell,[{transform:'rotateX(75deg)'},{transform:'none'}])
  }}
}
function stationTime(scene){
  const circle=scene==='dayarc'
  const art='<span class="notch"></span>'+(circle?
    '<i class="day"></i><i class="hand"></i><i class="pin"></i>':
    '<b class="rod hour"><i class="pin"></i></b><b class="rod minute"><i class="pin"></i></b>')
  return {art,label:'Time',style:`
    .day{position:absolute;inset:4px;border-radius:50%;background:linear-gradient(#315c7e 0 49%,#0c192d 50%)}
    .day:before{content:"";position:absolute;inset:0;border-radius:50%;
      background:repeating-conic-gradient(from -1.5deg,#fff1c6 0deg 3deg,transparent 3deg 15deg);
      mask:radial-gradient(transparent 52%,#000 54%)}
    .day:after{content:"";position:absolute;top:5px;left:17px;width:6px;height:6px;border-radius:50%;background:#fbd15d;box-shadow:0 24px #f0f5ff}
    .dayarc .pin{position:absolute;top:19px;left:19px}
    .hand{position:absolute;bottom:50%;left:22px;width:4px;height:18px;background:#fff5dd;border-radius:4px;
      transform:rotate(var(--clock));transform-origin:bottom;transition:transform .32s;box-shadow:0 0 1px #1a0805}
    .timebars .notch{border-radius:9px}
    .rod{position:absolute;left:9px;width:30px;height:4px;top:14px;background:linear-gradient(#d1b281,#695338);
      box-shadow:0 2px 2px #090706;border-radius:3px}
    .minute{top:30px}
    .rod .pin{position:absolute;width:13px;height:13px;top:2px;transform:translate(-50%,-50%);transition:left .32s}
    .hour .pin{left:var(--hours)}.minute .pin{left:var(--mins)}
    .empty :is(.hand,.rod .pin){visibility:hidden}
  `,update(value){
    const [h,m]=value?value.split(':').map(Number):[0,0]
    this.$('.motif').classList.toggle('empty',!value)
    const css=this.container.style
    css.setProperty('--clock',((h+m/60)*15-180)+'deg')
    css.setProperty('--hours',h/23*100+'%')
    css.setProperty('--mins',m/59*100+'%')
  }}
}
Object.assign(registry.ornaments??={},{
  junction:stationSelector,liftgate:stationSelector,radar:stationSearch,typebar:stationSearch,
  vial:stationPigment,kaleido:stationPigment,weekday:stationDate,months:stationDate,dayarc:stationTime,timebars:stationTime
})
