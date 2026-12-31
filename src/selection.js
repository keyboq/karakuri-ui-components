class KarakuriSelect extends KarakuriField {
  ornament(){
    const design={
      telegraph:'<span class="notch"></span><i class="knob"></i><i class="hand"></i>',
      shuttle:'<span class="notch"><i class="axle"></i><i class="pin"></i></span><i class="rack metal"></i>',
      sign:'<i class="rod" style="left:25%"></i><i class="rod" style="left:75%"></i><i class="pin"></i><i class="board"></i>'
    }
    const style=`
      .knob,.hand,.axle,.rack,.board{transition:transform .36s cubic-bezier(.2,.74,.23,1)}
      .knob{transform:rotate(var(--angle))}
      .hand{position:absolute;top:50%;left:50%;height:18px;width:4px;margin:-18px -2px;border-radius:4px;background:#def9ef;
        border:1px solid #27403b;transform-origin:center bottom;transform:rotate(var(--angle))}
      .shuttle .motif{height:55px;width:52px;overflow:hidden;border-radius:11px}
      .shuttle .notch{overflow:hidden;border-radius:10px}
      .shuttle .axle{inset:-10px -6px -9px -16px;transform:rotate(var(--angle))}
      .shuttle .pin{position:absolute;left:10px;top:22px}
      .rack{display:block;position:absolute;left:34px;top:-28px;width:13px;height:110px;transform:translateY(var(--drive));border-radius:3px}
      .rack:after{content:"";position:absolute;right:100%;height:100%;width:5px;background:repeating-linear-gradient(to bottom,var(--tint) 0 5px,transparent 5px 10px)}
      .sign .motif{width:44px}
      .sign .pin{position:absolute;left:50%;transform:translateX(-50%);top:-1px}
      .sign .rod{position:absolute;top:6px;width:3px;height:20px;background:#352916}
      .board{position:absolute;display:grid;place-items:center;inset:12px 0 0;border-radius:5px;
        background:linear-gradient(#493929,#201b17);border:2px solid #d8c399;box-shadow:0 2px 2px #25190061;
        font:700 18px/1 ui-monospace,monospace;font-style:normal}
    `
    return {style,art:design[this.scene],label:'Choose'}
  }
  update(n,old){
    const f=n/Math.max(1,this.choices.length-1)-.5
    const {style}=this.container
    style.setProperty('--angle',f*(this.scene==='telegraph'?265:158)+'deg')
    style.setProperty('--drive',f*52+'px')
    if(this.scene==='sign'){
      const board=this.$('.board')
      board.textContent=String(n+1).padStart(2,'0')
      board.style.fontSize=n<99?'18px':'12px'
      if(n!==old&&old!==undefined)this.pulse(board,[{transform:'translateY(-9px) rotate(-7deg)'},{transform:'translateY(1px) rotate(2deg)'},{transform:'none'}],360)
    }
  }
}
define('karakuri-select',KarakuriSelect)

class KarakuriSearch extends KarakuriField {
  ornament(){
    const art=this.scene==='keys'?'<span class="keyboard">'+'<i class="key"></i>'.repeat(9)+'</span>':
      '<span class="notch"></span><i class="detail"></i><i class="glass"><i class="metal"></i></i>'
    const style=`
      :host{--size:305px}
      .keyboard{position:absolute;inset:-1px;display:grid;gap:2px;grid-template-columns:repeat(3,1fr);border-radius:8px;padding:4px;background:#241e19;box-shadow:inset 0 1px 4px #0a0605}
      .key{border:1px solid #cba774;border-radius:50%;aspect-ratio:1;background:radial-gradient(#f7ebce 0 14%,#544635 19%,#28211e 65%);box-shadow:0 2px 0 #000}
      .glass{position:absolute;inset:5px 13px 13px 5px;transition:transform .28s;border:3px solid #e5c489;box-shadow:0 0 0 2px #35251677,0 2px 4px #160d07;
        border-radius:50%;background:radial-gradient(ellipse at 33% 20%,#fff9,#55bcff20 45%,#b1ddfb60);transform:translateX(var(--x))}
      .glass i{width:7px;height:17px;position:absolute;left:20px;top:20px;border:1px solid #271f14;border-radius:4px;transform:rotate(-45deg);transform-origin:50% 0}
      .detail{position:absolute;left:16%;top:31%;height:12px;width:67%;background:repeating-linear-gradient(#dcc3a5 0 1px,transparent 1px 5px)}
      .loupe .target:focus-within .glass{scale:1.12}
    `
    return {style,art,label:'Search'}
  }
  update(n,old){
    const count=Array.from(n).length
    if(this.scene==='keys'){
      if(n!==old&&old!==undefined)this.pulse(this.shadowRoot.querySelectorAll('.key')[(count*5+4)%9],
        [{transform:'translateY(2px)',background:'#f6db9e'},{transform:'none'}],190)
    }else this.container.style.setProperty('--x',(-1+6*(1-Math.cos(count*.8)))+'px')
  }
}
define('karakuri-search',KarakuriSearch)
