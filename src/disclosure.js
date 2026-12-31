// The panel contains user-supplied light DOM. No HTML is parsed from labels.
class KarakuriDisclosure extends Instrument {
  get open(){return this.hasAttribute('open')}
  set open(on){this.toggleAttribute('open',!!on)}
  design(){
    const view=`<div class="face">
      <button part="control" class="well" type="button" aria-controls="panel">
        <i class="device" aria-hidden="true">${this.scene==='lock'?'<b class="axle"></b>':'<b class="arm metal"></b>'}<b class="pin"></b></i>
        <span data-label></span><i class="arrow" aria-hidden="true"></i>
      </button>
      <div id="panel" part="panel" hidden><slot></slot></div>
    </div>`
    const css=`
      :host{--size:315px}
      .face{border-radius:14px;padding:7px}
      button{display:flex;text-align:start;align-items:center;gap:12px;padding:8px 16px 8px 13px;
        width:100%;min-height:54px;border-radius:9px}
      [data-label]{flex:1;overflow-wrap:anywhere}
      .device{width:33px;height:33px;display:grid;position:relative;place-items:center;flex:none}
      .arrow{width:10px;height:10px;border-right:2px solid;border-bottom:2px solid;transform:rotate(45deg);transition:transform .3s}
      [aria-expanded=true] .arrow{transform:rotate(225deg)}
      .axle{inset:-25%;transition:transform .42s}
      .pin{z-index:1}
      .hinge .device{border-radius:50%;background:#100e0d}
      .arm{width:7px;height:32px;transform:rotate(90deg);transition:transform .32s;border-radius:6px;position:absolute}
      [aria-expanded=true] .arm{transform:rotate(0)}
      [aria-expanded=true] .axle{transform:rotate(150deg)}
      #panel{background:#fffaf2;color:#261b16;border-radius:7px;margin-top:6px;
        padding:15px;text-align:left;font:400 14px/1.75 system-ui,sans-serif;overflow-wrap:anywhere}
    `
    return {view,css,label:'Details'}
  }
  bind(){
    this.button=this.$('button')
    this.button.onclick=()=>{
      if(this.inactive)return
      this.open=!this.open
      const panel=this.$('#panel')
      panel.getAnimations?.().forEach(animation=>animation.cancel())
      if(this.open){
        const doors=this.scene==='doors'
        this.animatePart(panel,[
          {clipPath:doors?'inset(0 50% 0 50%)':'inset(0 0 100%)'},{clipPath:'inset(0 0 0%)'}
        ],{duration:doors?450:this.scene==='scrollwork'?380:250,easing:'ease-out'})
      }
      this.emit('toggle')
    }
  }
  render(){
    this.button.setAttribute('aria-expanded',String(this.open))
    this.$('#panel').hidden=!this.open
  }
}
define('karakuri-disclosure',KarakuriDisclosure)
