class KarakuriColor extends KarakuriField {
  ornament(){
    const style=`
      input{position:absolute;inset:0;opacity:0;height:100%;z-index:4}
      .read{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;flex-wrap:wrap}
      .caption{font-size:13px;padding:0;overflow-wrap:anywhere;white-space:normal}
      .code{display:inline-flex;align-items:center;gap:7px;color:#fff9ea}
      .code:before{content:"";display:block;width:16px;height:16px;border-radius:4px;background:var(--ink);border:1px solid #fffa}
      .lens{position:absolute;inset:4px;overflow:hidden;border-radius:50%;background:var(--ink);box-shadow:0 1px 2px #0007,inset 0 0 0 1px #160d06}
      .lens:after,.bulbglass:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 1px 1px 5px #fff9,inset -2px -3px 6px #0006;
        background:radial-gradient(ellipse at 32% 24%,#fff9,transparent 18%)}
      .blades{position:absolute;inset:0;background:repeating-conic-gradient(#2a2927,#666460 49deg,#161514 50deg 51.428571deg);
        mask:radial-gradient(circle,transparent 0 43%,#000 45%)}
      .bulbglass{position:absolute;inset:4px 9px 14px;border:1px solid #f3e9c7;border-radius:50% 50% 44% 44%;
        background:var(--ink);box-shadow:0 0 12px var(--ink)}
      .bulbglass:before{content:"";position:absolute;inset:14px 9px 0;border:2px solid #ffedc0;border-bottom:0;transform:perspective(20px) rotateX(-25deg)}
      .thread{position:absolute;left:16px;top:32px;background:repeating-linear-gradient(170deg,#534935,#dad0ae 3px,#302f27 4px);width:16px;height:12px;border-radius:2px 2px 6px 6px}
    `
    const art='<span class="notch"></span>'+(this.scene==='prism'?'<i class="lens"><i class="blades"></i></i>':
      '<i class="bulbglass"></i><i class="thread"></i>')
    return {style,art,label:'Pick a colour'}
  }
  bind(){
    super.bind()
    const text=document.createElement('span')
    text.className='caption cut'
    text.dataset.label=''
    this.$('.read').append(text)
    const value=document.createElement('span')
    value.className='code mono'
    this.$('.read').append(value)
  }
  update(value,old){
    this.container.style.setProperty('--ink',value)
    this.$('.code').textContent=value.toUpperCase()
    if(this.scene==='prism'&&old&&old!==value)this.pulse(this.$('.blades'),[{transform:'scale(.55) rotate(-51deg)'},{transform:'none'}],330)
  }
}
define('karakuri-color',KarakuriColor)
