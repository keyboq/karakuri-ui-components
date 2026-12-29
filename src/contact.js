class KarakuriContact extends Instrument {
  design(){
    const shapes={
      lever:'<i class="gate well"><b class="shaft metal"></b><u></u></i>',
      rocker:'<i class="well mount"><b class="rock"><u>Ⅰ</u><u>○</u></b></i>',
      rotary:'<i class="dial well ring"><b class="knob"></b></i>',
      pull:'<i class="sleeve well ring"><b class="axle"></b><u class="pin"></u></i><i class="chain"><b class="metal"></b></i>'
    }
    const view=`<button part="control" type="button" role="switch">
      <span aria-hidden="true" class="case face"><i class="pin"></i><i class="pin"></i>
      <i class="led"></i>${shapes[this.scene]}<b class="mono read"></b></span></button>`
    const css=`
      :host{--size:122px}
      button{margin:auto;max-width:100%;border-radius:16px;display:flex;flex-direction:column;align-items:center}
      .case{display:grid;place-items:center;width:110px;height:114px;border-radius:19px;isolation:isolate}
      .case>.pin{position:absolute;top:9px;left:9px}
      .case>.pin+.pin{top:auto;left:auto;bottom:9px;right:9px;transform:rotate(-24deg)}
      .led{position:absolute;top:6px;left:calc(50% - 7px)}
      .read{font-size:11px;position:absolute;bottom:7px;color:#fff4de;background:#241f1d;
        border-radius:5px;line-height:16px;width:37px;letter-spacing:.09em}
      .active .read{color:#9affba}
      .gate{display:block;height:64px;width:32px;border:3px solid #2d2523;border-radius:24px;position:relative}
      .shaft{display:block;width:14px;height:34px;border-radius:8px;position:absolute;left:6px;top:22px;
        transform-origin:50% 7px;transform:perspective(160px) rotateX(33deg);
        transition:transform .29s cubic-bezier(.35,.01,.29,1.2)}
      .active .shaft{transform:perspective(160px) rotateX(147deg)}
      .shaft::before{content:"";position:absolute;left:-4px;top:-4px;width:22px;height:22px;
        background:radial-gradient(circle at 40% 28%,#fdfbf3,#aaa29a 26%,#100c0a 70%);border-radius:50%}
      .gate u{position:absolute;top:11px;left:-5px;width:36px;height:36px;
        background:var(--ruby) center/contain no-repeat;filter:drop-shadow(0 3px 3px #0005);
        transform:translateY(21px);transition:transform .29s cubic-bezier(.35,.01,.29,1.2)}
      .active .gate u{transform:translateY(-21px)}
      .lever .read{right:8px;bottom:33px;font-size:10px;width:27px}
      .mount{display:grid;position:relative;place-items:center;border-radius:8px;width:54px;height:65px;perspective:120px}
      .rock{display:flex;background:linear-gradient(#4d4644,#262324 67%,#100e0d);
        flex-direction:column;align-items:center;justify-content:space-around;line-height:1;font-style:normal;
        width:46px;height:62px;border-radius:6px;color:#fff4de;text-shadow:0 1px 2px #120e0b;
        box-shadow:inset 0 2px 2px #ffffff6b,0 6px 5px #0008;transition:transform .25s,box-shadow .25s;
        transform:rotateX(-24deg)}
      .active .rock{transform:rotateX(24deg);box-shadow:inset 0 -1px 2px #ffffff56,0 -5px 5px #0007}
      .rock u{text-decoration:none;font:600 15px/1 system-ui}
      .rotary .led{display:none}
      .dial{width:70px;height:70px;margin-bottom:9px}
      .dial::before,.dial::after{position:absolute;content:"";background:#32261e;top:1px;left:4px;
        width:3px;height:8px;border-radius:4px;transform:rotate(-40deg)}
      .dial::after{left:auto;right:4px;transform:rotate(40deg)}
      .knob{transform:rotate(-42deg);transition:transform .32s cubic-bezier(.45,.01,.08,1.1)}
      .active .knob{transform:rotate(42deg)}
      .pull .case{height:90px}
      .pull button{padding-bottom:53px}
      .pull .read{bottom:11px;left:7px;width:31px}
      .pull .led{left:14px;top:38px}
      .sleeve{position:absolute;display:grid;place-items:center;width:57px;height:57px;left:37px;top:15px}
      .sleeve .axle{inset:-27%}
      .sleeve .pin{z-index:1}
      .chain{display:block;position:absolute;height:78px;top:47px;left:87px;width:4px;
        background:repeating-linear-gradient(to bottom,#59402c 0 1px,#f4dfaa 1px 3px,#6b5131 3px 4px);
        z-index:-1;transform-origin:top}
      .chain b{display:block;position:absolute;width:19px;height:23px;bottom:-10px;left:-7px;border-radius:9px 9px 13px 13px}
      .active .chain{transform:translateY(-9px)}
      .active .axle{transform:rotate(-24deg)}
      @media(forced-colors:active){.read{color:ButtonText}}
    `
    return {view,css,label:'Power'}
  }
  bind(){
    this.btn=this.$('button')
    this.btn.onclick=()=>{
      if(this.inactive)return
      this.checked=!this.checked
      this.commit()
      if(this.scene==='pull'&&!reduced()){
        const y=this.checked?0:-9, z=this.checked?-9:0
        for(const [id,move] of [['.chain',v=>'translateY('+v+'px)'],['.axle',v=>'rotate('+(v*8/3)+'deg)']]){
          this.$(id).animate([y,14,z-2,z].map(v=>({transform:move(v)})),{duration:460,easing:'ease-in-out'})
        }
      }
    }
  }
  render(){
    this.btn.setAttribute('aria-label',this.label)
    this.btn.setAttribute('aria-checked',String(this.checked))
    this.$('.read').textContent=this.checked?'ON':'OFF'
  }
}
define('karakuri-contact',KarakuriContact)
