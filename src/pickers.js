class KarakuriDate extends KarakuriField {
  ornament(){
    const art=this.scene==='calendar'?'<i class="sheet"></i>':
      '<i class="notch"><i class="axle"></i></i><i class="sheet"></i>'
    const style=`
      :host{--size:292px;container-type:inline-size}
      .sheet{display:grid;position:absolute;inset:4px 3px;place-items:center;background:linear-gradient(150deg,#fffcee,#e7d9b6);
        color:#2b201a;box-shadow:0 2px 0 #baaa89,0 4px 1px #553b23;border-radius:4px;font:800 21px/1 ui-monospace,monospace}
      .calendar .sheet{border-top:10px solid #953d27;transform-origin:top}
      .calendar .sheet:before,.calendar .sheet:after{content:"";position:absolute;top:-14px;left:7px;width:4px;height:10px;
        background:linear-gradient(90deg,#483323,#ece5d0,#483323);border-radius:2px}
      .calendar .sheet:after{left:auto;right:7px}
      .stampdate .sheet{inset:12px 6px;font-size:17px;box-shadow:0 2px 5px #231b0d98;border:1px solid #352312}
      .notch{overflow:hidden}
      .axle{inset:-2px;transform:rotate(var(--turn));transition:transform .45s}
      @container(max-width:227px){.motif{width:36px;height:36px}.sheet{font-size:15px}.stampdate .sheet{inset:9px 3px;font-size:13px}.target{padding:7px;gap:6px}
        input[type=date]{font-size:14px;padding-inline:4px}}
      @container(max-width:178px){.motif{display:none}}
    `
    return {art,style,label:'Date'}
  }
  update(n,old){
    const day=n.slice(-2)
    this.$('.sheet').textContent=day||'–'
    this.container.style.setProperty('--turn',Number(day)*30+'deg')
    if(n!==old&&old!==undefined)this.pulse(this.$('.sheet'),this.scene==='calendar'?
      [{transform:'perspective(90px) rotateX(-78deg)'},{transform:'none'}]:
      [{transform:'translateY(-5px)'},{transform:'none'}])
  }
}
define('karakuri-date',KarakuriDate)

class KarakuriTime extends KarakuriField {
  ornament(){
    const art=this.scene==='regulator'?
      '<i class="clock"><i class="short"></i><i class="long"></i><i class="pin"></i></i>':
      '<i class="box"></i><i class="box"></i>'
    const style=`
      :host{--size:275px;container-type:inline-size}
      .clock{display:block;position:absolute;inset:0;border:2px solid #2a1b0d;border-radius:50%;background:
        radial-gradient(#f8efd4 0 49%,transparent 50%),repeating-conic-gradient(#4c3a29 0 3deg,#f8efd4 3deg 30deg);
        box-shadow:0 1px 2px #250f0999,inset 0 1px 4px #53301299}
      .clock i{position:absolute}
      .clock .pin{inset:50%;transform:translate(-50%,-50%);width:8px;height:8px}
      .short,.long{left:50%;bottom:50%;background:#262523;height:28%;width:4px;margin-left:-2px;border-radius:3px;
        transform-origin:center bottom;transform:rotate(var(--hour));transition:transform .35s}
      .long{height:41%;background:#ab372f;width:2px;margin-left:-1px;transform:rotate(var(--minute))}
      .fliptime .motif{display:flex;align-items:center;width:65px;gap:3px}
      .box{display:grid;place-items:center;position:relative;flex:1;height:39px;box-shadow:0 2px 2px #160f09a0;
        background:linear-gradient(#4d4844,#252526 49%,#151514 50%,#433f3c);border-radius:4px;font:700 19px/1 ui-monospace,monospace}
      .box:after{content:"";position:absolute;top:50%;width:100%;height:1px;background:#100f0db3}
      @container(max-width:228px){.target{padding:7px;gap:6px}.fliptime .motif{width:49px}.box{font-size:15px}input[type=time]{font-size:14px;padding-inline:4px}}
      @container(max-width:192px){.motif,.fliptime .motif{display:none}}
    `
    return {art,style,label:'Time'}
  }
  update(n,old){
    const [h,m]=n.split(':').map(Number)
    const clock=this.$('.clock')
    if(clock){
      clock.hidden=!n
      clock.style.setProperty('--hour',((h%12)*30+m/2)+'deg')
      clock.style.setProperty('--minute',m*6+'deg')
    }else{
      this.shadowRoot.querySelectorAll('.box').forEach((box,i)=>{
        const value=n.split(':')[i]||'–'
        if(value!==box.textContent&&old!==undefined)this.pulse(box,
          [{transform:'perspective(120px) rotateX(84deg)'},{transform:'none'}],245)
        box.textContent=value
      })
    }
  }
}
define('karakuri-time',KarakuriTime)
