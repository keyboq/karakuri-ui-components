// A face contains only the moving artwork. Sliders and steppers retain their
// standard native inputs, form behaviour, buttons, limits and accessible values.
const benchGradient = `<defs>
  <linearGradient id="steel" x2="0" y2="1">
    <stop stop-color="#fff3d7"/><stop offset=".15" stop-color="#d5ab6b"/>
    <stop offset=".65" stop-color="#9e6431"/><stop offset=".95" stop-color="#efc884"/>
  </linearGradient>
  <linearGradient id="nickel" x2="0" y2="1">
    <stop stop-color="#edf2ed"/><stop offset=".48" stop-color="#a6acae"/><stop offset="1" stop-color="#585e61"/>
  </linearGradient>
</defs>`
function apertureShape(p) {
  // A fixed pin on the outer ring and a tangent to the opening define
  // each blade. Neighbours share their radial cut and the same corner.
  const hole=2+32*p, radius=49, offset=Math.acos(hole/radius)-Math.PI/8
  return Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4, b=a-offset, r=hole/Math.cos(Math.PI/8)
    return {x:r*Math.cos(b),y:r*Math.sin(b),pinX:radius*Math.cos(a),pinY:radius*Math.sin(a)}
  })
}
function jackPose(p) {
  // The feet slide towards one another while both 113-unit arms stay rigid.
  const half=54-23*p
  return {left:110-half,right:110+half,top:118-Math.sqrt(113**2-4*half**2)}
}
function benchSlider(scene) {
  const lens=scene==='aperture'
  const parts=lens?
    `<svg viewBox="-65 -65 130 130" class="camera">
      <defs>
        <radialGradient id="glass" cx=".43" cy=".38" r=".68">
          <stop stop-color="#23535f"/><stop offset=".52" stop-color="#0e1c31"/><stop offset=".83" stop-color="#2e6871"/><stop offset="1" stop-color="#010714"/>
        </radialGradient>
        <linearGradient id="blade" x2=".8" y2="1">
          <stop stop-color="#cfd5d8"/><stop offset=".4" stop-color="#727982"/><stop offset="1" stop-color="#34363c"/>
        </linearGradient>
      </defs>
      <circle r="63" stroke="#f2d59c" stroke-width=".65" fill="#0f1114"/>
      <circle r="58" stroke="#ded3c7" stroke-width="2" stroke-dasharray="1 4.062" fill="none"/>
      <circle r="50" fill="url(#glass)"/>
      <path d="M-21 -11Q -17 -23 0 -23" fill="none" stroke="#c9f4ff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="14" cy="15" rx="7" ry="2" fill="#91b7fd" opacity=".34" transform="rotate(-27 14 15)"/>
      <g stroke="#1c2126" stroke-linejoin="round" stroke-width=".8" fill="url(#blade)" class="leaves">${'<path/>'.repeat(8)}</g>
      <circle r="51" stroke="#937247" stroke-width="5" fill="none"/>
      <circle r="53" stroke="#f3d692" fill="none"/>
      ${apertureShape(0).map(b=>`<circle cx="${b.pinX}" cy="${b.pinY}" r="1.7" stroke="#221e1b" fill="#fae2a7"/>`).join('')}
    </svg>`:
    `<svg viewBox="0 0 220 142" class="lift">
      ${benchGradient}
      <defs><pattern id="grooves" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 0l3 6" stroke="#30210b" stroke-width="1.4"/></pattern></defs>
      <rect x="24" y="114" width="172" height="9" rx="4" fill="url(#nickel)"/>
      <rect x="24" y="115" width="172" height="6" fill="url(#grooves)"/>
      <rect x="25" y="126" width="170" height="7" rx="3" fill="url(#steel)"/>
      <g class="platform"><rect x="31" y="-10" width="158" height="11" rx="4" fill="url(#steel)"/><rect x="36" y="-1" width="148" height="3" rx="1" fill="#543922"/></g>
      <g stroke-linecap="round" stroke-width="10"><line stroke="url(#nickel)"/><line stroke="url(#steel)"/></g>
      <g fill="#554b3a" stroke="#f5e3b6" stroke-width="2">${'<circle r="4.5"/>'.repeat(5)}</g>
    </svg>`
  return {label:lens?'Aperture':'Height',view:`<div class="case face"><div class="well illustration" aria-hidden="true">${parts}</div>
      <label class="target well"><i class="rule" aria-hidden="true"><b class="head metal"><i class="pin"></i></b></i><input type="range" class="under"></label>
    </div><div class="read"><span data-label></span><output aria-hidden="true"></output></div>`,
    css:`:host{--size:264px}.case{padding:10px;border-radius:22px}
      .illustration{display:grid;place-items:center;border-radius:14px;padding:6px;background:radial-gradient(ellipse at 50% 32%,#343f44,#12161a)}
      svg{display:block;max-width:100%;height:auto}.camera{width:139px}.lift{width:214px}
      .target{display:block;margin-top:8px;height:44px;position:relative;border-radius:24px}
      .rule{position:absolute;top:20px;left:20px;right:20px;height:4px;background:linear-gradient(to right,var(--light) var(--at),#080706 var(--at));border-radius:4px}
      .rule:before{content:"";position:absolute;bottom:9px;left:0;width:100%;height:4px;background:repeating-linear-gradient(90deg,#eee9 0 1px,transparent 1px 5%)}
      .head{position:absolute;top:2px;left:var(--at);width:30px;height:30px;display:grid;place-items:center;transform:translate(-50%,-50%);border-radius:50%;border:1px solid #fffb}
      .under{inset-inline:12px;width:calc(100% - 24px);cursor:ew-resize;touch-action:pan-y}
      .read{display:flex;align-items:baseline;justify-content:center;gap:12px;overflow-wrap:anywhere;margin-top:9px}
      output{font:700 17px/1.1 ui-monospace,monospace}
      @media(forced-colors:active){.under{opacity:1}.rule{visibility:hidden}.illustration{forced-color-adjust:none}}`,
    draw(host){
      const p=host.fraction
      if(lens){
        const corners=apertureShape(p)
        host.shadowRoot.querySelectorAll('.leaves path').forEach((el,i)=>{
          const a=corners[(i+7)%8],b=corners[i]
          el.setAttribute('d',`M${a.x} ${a.y}L${b.x} ${b.y}L${b.pinX} ${b.pinY}A49 49 0 0 0 ${a.pinX} ${a.pinY}Z`)
        })
      }else{
        const {left,right,top}=jackPose(p)
        const ends=[[left,118],[right,118],[right,top],[left,top],[110,(118+top)/2]]
        host.$('.platform').setAttribute('transform','translate(0 '+top+')')
        host.shadowRoot.querySelectorAll('line').forEach((el,i)=>{
          for(const [j,key] of ['x1','y1','x2','y2'].entries())el.setAttribute(key,ends[i+(j>1?2:0)][j%2])
        })
        host.shadowRoot.querySelectorAll('circle').forEach((el,i)=>{
          el.setAttribute('cx',ends[i][0]);el.setAttribute('cy',ends[i][1])
        })
      }
    }}
}

// External Geneva motion. The pin is tangent to a radial slot at ±60°.
// One driver revolution gives a 60° index with a stationary dwell on each end.
function genevaPose(turns){
  const step=Math.floor(turns),turn=2*Math.PI*(turns-step-.5)
  const a=Math.min(Math.PI/3,Math.max(-Math.PI/3,turn))
  const out=step*Math.PI/3+Math.PI/6+Math.atan2(27*Math.sin(a),54-27*Math.cos(a))
  return {output:out,driver:-turn}
}
function indexWheel(host){
  const wheel=host.$('.star'),pin=host.$('.drive'),n=(host.value-host.min)/host.step
  const place=v=>{
    const {output,driver}=genevaPose(v)
    wheel.setAttribute('transform','rotate('+output*180/Math.PI+' 693 535)')
    pin.setAttribute('transform','rotate('+driver*180/Math.PI+' 1233 535)')
  }
  const state=host.turnState
  if(state?.wheel===wheel&&state.n===n)return
  const previous=state?.n
  host.disposeFace?.()
  host.turnState={wheel,n}
  if(state?.wheel!==wheel||Math.abs(n-previous)>1.000001||reduced()){
    place(n);return
  }
  const start=performance.now()
  let frame
  const move=now=>{
    const p=reduced()?1:clamp((now-start)/490)
    place(p===1?n:previous+(n-previous)*p)
    if(p<1)frame=requestAnimationFrame(move)
  }
  frame=requestAnimationFrame(move)
  host.disposeFace=()=>cancelAnimationFrame(frame)
}
function benchStepper(scene){
  const star=scene==='maltese'
  const picture=star?
    `<svg class="malta" viewBox="0 0 1820 1070">
      ${benchGradient}
      <circle cx="1233" cy="535" r="321" fill="#3e4244" stroke="#baa680" stroke-width="15"/>
      <defs><mask id="slots" maskUnits="userSpaceOnUse" x="0" y="0" width="1820" height="1070"><circle cx="693" cy="535" r="467.65" fill="white"/>
        ${Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60} 693 535)">
          <circle cx="1233" cy="535" r="228" fill="black"/>
          <rect x="919" y="494" width="300" height="82" rx="41" transform="rotate(30 693 535)" fill="black"/>
          <circle cx="913" cy="535" r="45" fill="black"/>
        </g>`).join('')}
      </mask></defs>
      <g class="star"><circle cx="693" cy="535" r="467.65" mask="url(#slots)" fill="url(#steel)"/>
        <circle cx="693" cy="535" r="127" fill="#4b351d" stroke="#d4b074" stroke-width="12"/>
      </g>
      <g class="drive">
        <rect x="928" y="488" width="365" height="94" rx="47" fill="url(#nickel)" stroke="#1c1d1c" stroke-width="6"/>
        <circle cx="963" cy="535" r="31" stroke="#512112" stroke-width="8" fill="#ff6541"/>
      </g>
      <g stroke="#14191e" stroke-width="11" fill="url(#nickel)"><circle cx="693" cy="535" r="65"/><circle cx="1233" cy="535" r="65"/></g>
      <path d="M658 499l70 72m466 -71l78 70" stroke="#1a1b1b" stroke-width="18"/>
    </svg>`:
    `<div class="rods">${Array.from({length:3},()=>`<div class="rod">${Array.from({length:9},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>`).join('')}</div>`
  return {label:'Quantity',view:`<span data-label></span><div class="case face">
    <div class="diagram well" aria-hidden="true">${picture}</div>
    <div class="keys"><button class="well" type="button">−</button>
    <div class="counter well" role="status" aria-atomic="true"><span class="number"></span></div>
    <button class="well" type="button">+</button></div></div>`,css:`
      :host{--size:246px}.case{border-radius:20px;padding:10px}.diagram{display:grid;place-items:center;border-radius:12px;overflow:hidden}
      .malta{display:block;width:180px;max-width:100%;height:auto;background:#242629}
      .maltese .diagram{background:#242629}
      .rods{padding:9px 7px;display:grid;gap:6px;width:100%}.rod{height:21px;position:relative}
      .rod::before{content:'';position:absolute;top:9px;height:4px;width:100%;left:0;background:linear-gradient(#eee1b9,#756039)}
      .rod i{display:block;position:absolute;background:radial-gradient(ellipse at 43% 23%,#d89c60,#924828 46%,#441808);left:calc(var(--i)*8%);top:1px;width:7.7%;height:20px;box-shadow:inset 0 1px #fee3ac8a,0 2px 2px #100a09;border-radius:48%;transition:transform .32s ease}
      .rod i:not(.counted){transform:translateX(363.64%);background:radial-gradient(ellipse at 42% 20%,#f9df9c,#a2793c 52%,#58341e)}
      .keys{margin-top:8px;display:flex;align-items:center;gap:8px}.keys button{width:44px;height:44px;border-radius:50%;font-size:26px;line-height:1;flex:none}
      button:active:enabled{transform:translateY(2px)}button:disabled{opacity:.6}
      .counter{border-radius:9px;flex:1;min-width:0;height:44px;display:grid;place-items:center;overflow:hidden;font:700 22px/1.1 ui-monospace,monospace}
      [data-label]{display:block;margin:0 0 8px;text-align:center;overflow-wrap:anywhere}
      @media(forced-colors:active){.diagram{forced-color-adjust:none}}`,
    draw(host){
      if(star)return indexWheel(host)
      const n=host.value
      host.$('.diagram').hidden=!Number.isInteger(n)||n<0||n>999
      host.shadowRoot.querySelectorAll('.rod').forEach((row,i)=>{
        const digit=Math.floor(n/(10**(2-i)))%10
        Array.from(row.children).forEach((bead,j)=>bead.classList.toggle('counted',j<digit))
      })
    }}
}
Object.assign(registry.faces??={},{aperture:benchSlider,jack:benchSlider,maltese:benchStepper,abacus:benchStepper})
