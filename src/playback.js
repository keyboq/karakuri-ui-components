// Play/pause control, deliberately silent. Host applications own playback
// and can mirror pause, end and error events back to the checked property.
class KarakuriPlayback extends Instrument {
  design(){
    const art={
      flywheel:'<span class="drive"><b><i class="pin"></i></b><b><i class="pin"></i></b></span>',
      metronome:'<span class="beat"><i class="pendulum metal"></i><b class="pin"></b></span>',
      reels:'<span class="tape"></span><i class="reel metal"><i class="pin"></i></i><i class="reel metal"><i class="pin"></i></i>',
      record:'<i class="disc"><i class="pin"></i></i><i class="arm metal"><i class="pin"></i></i>',
      cylinder:'<span class="music"><i class="axle"></i><i class="barrel"></i><i class="teeth"></i></span>'
    }
    const view=`<button type="button" class="face">
      <span class="well" aria-hidden="true">${art[this.scene]}</span>
      <span data-label></span><i class="action well" aria-hidden="true"></i></button>`
    const css=`
      :host{--size:305px;container-type:inline-size}
      button{display:grid;grid-template-columns:103px minmax(0,1fr) 41px;gap:10px;align-items:center;width:100%;padding:10px;border-radius:18px;
        font-size:14px;line-height:1.32;--run:paused}
      [data-label]{display:block;text-wrap:balance;font-size:13px;border-radius:8px;background:#201c18;color:#fff4df;padding:6px;overflow-wrap:anywhere}
      button:active:enabled{transform:translateY(1px)}
      button:hover:enabled .action{filter:brightness(1.25)}
      .active.visible button:enabled{--run:running}
      .well{position:relative;display:flex;align-items:center;justify-content:center;gap:7px;height:62px;overflow:hidden;border-radius:11px}
      .action{width:41px;height:41px;border-radius:50%;box-shadow:inset 0 2px 4px #100b07,0 1px 1px #fff7}
      .action:before{content:"";width:0;height:0;border-style:solid;border-width:9px 0 9px 14px;
        border-color:transparent transparent transparent #ffeece;margin-left:3px}
      .active .action:before{border:solid #9ce7c5;border-width:0 5px;width:5px;margin:0;height:16px;box-sizing:content-box}
      .reel,.disc{position:relative;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;
        animation:drive 2s linear infinite;animation-play-state:var(--run)}
      .reel:before{content:"";position:absolute;inset:4px;background:radial-gradient(circle at 50% 19%,#211b18 0 4px,transparent 4.5px),
        radial-gradient(circle at 25% 66%,#211b18 0 4px,transparent 4.5px),radial-gradient(circle at 75% 66%,#211b18 0 4px,transparent 4.5px)}
      .pin{position:relative}
      .tape{position:absolute;top:10px;bottom:7px;left:8px;right:8px;border-radius:25px;border:2px solid #c88c55;transform:perspective(95px) rotateX(9deg)}
      .disc{margin-right:16px;width:53px;height:53px;box-shadow:0 2px 4px #0b0604;background:
        radial-gradient(#19100d 8%,#b64425 9% 23%,#d58d3d 24% 28%,transparent 29%),
        conic-gradient(#ffffff2e,transparent 24%,#ffffff2e 50%,transparent 74%,#ffffff2e),
        repeating-radial-gradient(#070608 0 1px,#363533 1px 1.6px,#121012 1.6px 3px);animation-duration:1.8s}
      .disc:after{content:"";position:absolute;inset:38% 42% auto;height:1px;background:#ffedc6}
      .arm{width:6px;height:42px;position:absolute;top:10px;left:78%;transform:rotate(4deg);transform-origin:50% 5px;transition:transform .35s}
      .arm:after{content:"";position:absolute;left:-4px;bottom:-2px;background:var(--light);width:10px;height:11px;border-radius:3px}
      .arm .pin{position:absolute;top:0;left:-3px}
      .active .arm{transform:rotate(35deg)}
      .music{position:absolute;inset:0;display:grid;place-items:center}
      .axle{inset:0 auto 0 -18px;width:62px;animation:drive 2s linear infinite;animation-play-state:var(--run)}
      .barrel{position:absolute;width:65%;height:68%;left:26%;top:10%;border-radius:5px;border-inline:4px solid var(--tint);
        background:linear-gradient(#120b04b8,transparent 30%,#fff6 42%,transparent 54%,#100703c4),
        radial-gradient(circle at 4px 4px,#342315 1.5px,transparent 2px) 0 0/13px 18px,
        radial-gradient(circle at 10px 13px,#342315 1.5px,transparent 2px) 0 0/23px 18px,var(--tint);
        animation:scroll 2s linear infinite;animation-play-state:var(--run)}
      .teeth{position:absolute;left:29%;width:58%;bottom:12%;height:25%;border-bottom:4px solid var(--light);
        background:repeating-linear-gradient(to right,#d3cbb8 0 3px,transparent 3px 5px)}
      .drive{width:96px;height:60px;position:relative;display:block}
      .drive b{position:absolute;width:64px;aspect-ratio:1;top:50%;translate:-50% -50%;
        display:grid;place-items:center;animation:drive 3s linear infinite;animation-play-state:var(--run)}
      .drive b:first-child{left:32px;background:var(--cog18) center/contain}
      .drive b+b{left:74px;background:var(--pinion) center/contain;rotate:165deg;animation-duration:2s;animation-direction:reverse}
      .beat{position:relative;display:block;width:50px;height:51px;overflow:visible}
      .beat:before{content:"";position:absolute;inset:1px 1px 0;background:linear-gradient(90deg,#3a2011,#966140,#321b10);
        clip-path:polygon(41% 0,59% 0,100% 100%,0 100%)}
      .beat:after{content:"";position:absolute;inset:8px 21px 12px;background:repeating-linear-gradient(#f6dc99 0 1px,transparent 1px 4px)}
      .beat .pin{position:absolute;bottom:2px;left:19px;z-index:2}
      .pendulum{position:absolute;z-index:1;bottom:7px;width:4px;height:42px;left:22px;border-radius:3px;transform-origin:bottom;
        animation:beat .63s ease-in-out infinite alternate;animation-play-state:var(--run)}
      .pendulum:before{content:"";position:absolute;top:9px;left:-4px;border-radius:2px;width:12px;height:7px;
        background:linear-gradient(#fffae1,#db9e38,#774319);box-shadow:0 1px 2px #1108029c}
      @keyframes beat{from{transform:rotate(-36deg)}to{transform:rotate(36deg)}}
      @media(prefers-reduced-motion:reduce){.drive b,.pendulum{animation:none}}
      @keyframes drive{to{transform:rotate(360deg)}}
      @keyframes scroll{to{background-position:0 0,0 54px,0 54px,0 0}}
      @container(max-width:264px){button{padding:8px;grid-template-columns:minmax(0,1fr) 41px;gap:6px}
        button .well:first-child{grid-column:1/-1} .tape,.music{left:50%;right:auto;width:90px;translate:-50%}
        .arm{left:calc(50% + 28px)}}
    `
    return {view,css,label:'Play / pause'}
  }
  bind(){
    this.$('button').addEventListener('click',()=>{
      this.checked=!this.checked
      this.commit()
    })
    if(typeof IntersectionObserver==='undefined')this.container.classList.add('visible')
    else{
      this.measure=new IntersectionObserver(entries=>{
        for(const e of entries)if(e.target===this.container)this.container.classList.toggle('visible',e.isIntersecting)
      })
      this.measure.observe(this.container)
    }
  }
  render(){
    this.$('button').setAttribute('aria-pressed',String(this.checked))
  }
}
define('karakuri-playback',KarakuriPlayback)
