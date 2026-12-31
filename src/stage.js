// Each scene is an independently compressed crop. These are the bounds in the
// original art coordinates, before downsampling the crops for the browser.
const storyArt = {
  town: [0, 0, 1536, 928], port: [0, 0, 612.2, 620], air: [0, 680, 621.84, 485],
  garden: [585.72, 790, 332.62, 349], fair: [0, 0, 1254, 1150], sky: [0, 30, 1254, 1146],
  mill: [0, 0, 1254, 569], wind: [0, 565, 1254, 689],
  train: [0, 0, 1254, 608], cuckoo: [0, 575, 1254, 668],
  ...Object.fromEntries([...Object.keys(fables),...Object.keys(quarter)].map(id => [id, []]))
};
function storyFiles(mode, theme, transparent=false) {
  if (Object.hasOwn(quarter,mode)) return quarterFiles(mode,theme,transparent);
  const files=transparent ? {} : { sky: 'backdrop-' + mode };
  if (Object.hasOwn(fables, mode)) return Object.assign(files,taleFiles(mode, theme));
  files.art='story-' + mode;
  const teeth = { town: [10, 12, 18], mill: [10, 12, 18], wind: [10, 18], cuckoo: [12, 18] };
  for (const n of teeth[mode] || [])
    files[n] = theme + '-cog' + n;
  if (['air','port','garden','fair','sky'].includes(mode))
    files.screw=theme==='gold'?'screw':theme+'-screw';
  if(mode==='garden')Object.assign(files,{
    bee:'garden-bee',wing:'garden-wing',leaf:'garden-leaf',petal:'garden-petal'
  });
  if(mode==='air')Object.assign(files,{craft:'craft-airship',rotor:'craft-propeller'});
  if(mode==='port')Object.assign(files,{craft:'craft-boat',rotor:'craft-paddle'});
  if (mode === 'train' || mode === 'cuckoo')
    files.pin = theme === 'gold' ? 'screw' : theme + '-screw';
  return files;
}
class Story extends HTMLElement {
  static observedAttributes = ['scene','transparent'];
  get transparent() { return this.hasAttribute('transparent'); }
  set transparent(value) { this.toggleAttribute('transparent', Boolean(value)); }
  connectedCallback() {
    upgrade(this, ['transparent']);
    this.connectSwitch(this.querySelector('karakuri-switch'));
  }
  attributeChangedCallback(name, before, after) {
    if (this.isConnected && before !== after && !Object.hasOwn(this, 'transparent'))
      this.connectSwitch(this.querySelector('karakuri-switch'), true);
  }
  connectSwitch(el, refresh = false) {
    if (!el?.btn || !this.isConnected || (this.el === el && !refresh))
      return;
    this.stop?.();
    this.removeAttribute('data-ready');
    this.removeAttribute('data-error');
    const mode = this.getAttribute('scene');
    if (!Object.hasOwn(storyArt, mode)) {
      this.setAttribute('data-error', 'scene');
      if (this.shadowRoot)
        this.shadowRoot.innerHTML = '<slot></slot>';
      return;
    }
    this.el = el;
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const town = mode === 'town';
    const clear = this.transparent;
    const tale = Object.hasOwn(fables, mode);
    const render = Object.hasOwn(quarter, mode) ? t => quarterFrame(illustration, t, mode) :
      tale ? t => fables[mode](illustration, t) :
      {town:village,port:voyage,air:voyage,garden,fair,sky:astro,mill,wind,train,cuckoo}[mode];
    const [cropX, cropY, cropW, cropH] = storyArt[mode];
    shadow.innerHTML = `<style>
:host{display:block;position:relative;aspect-ratio:680/500;isolation:isolate;overflow:clip;border-radius:inherit}
:host(:not([transparent])){background:#171514}
canvas,div{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}
div{background-size:cover;background-position:center}
div:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 36%,#09051aa1 112%),linear-gradient(transparent 65%,#09061394)}
::slotted(karakuri-switch){--karakuri-min-height:0px;position:absolute;left:10.294%;top:39.4%;width:79.412%!important;margin:0!important;z-index:1}
canvas:last-child{z-index:2}:host([hidden]){display:none}
</style>${clear ? '' : '<div></div>'}<canvas width="1360" height="1000" aria-hidden="true"></canvas><slot></slot>${town ? '<canvas width="1360" height="1000"></canvas>' : ''}`;
    const sky = shadow.querySelector('div'), [c, overlay] = [...shadow.querySelectorAll('canvas')].map(a => {
      const ratio = Math.min(2, Math.max(1, Math.ceil(this.clientWidth * (window.devicePixelRatio || 1) / 680)));
      a.width = 680 * ratio;
      a.height = 500 * ratio;
      const g = a.getContext('2d');
      g.scale(ratio, ratio);
      g.imageSmoothingQuality = 'high';
      return g;
    });
    const names = storyFiles(mode, finish(el), clear);
    const { art, sky: backdrop, pin: pinArt, ...gears } = Object.fromEntries(Object.entries(names).map(([id, name]) => [id, load(name)]));
    const illustration = painter(c, gears, finish(el), !clear);
    if (sky) sky.style.backgroundImage = 'url("' + backdrop.src + '")';
    function pic(x, y, w, h, dx, dy, dw, dh) {
      const sx = art.naturalWidth / cropW, sy = art.naturalHeight / cropH;
      c.drawImage(art, (x - cropX) * sx, (y - cropY) * sy, w * sx, h * sy, dx, dy, dw, dh);
    }
    function glow(x, y, r, alpha, color = '255,189,80') {
      if (clear) return;
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
      g.addColorStop(1, 'rgba(' + color + ',0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function clipAtFrame() {
      c.beginPath();
      c.rect(0, 0, 680, 260);
      c.clip();
    }
    function wheel(g, x, y, n, angle) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.shadowColor = '#160700cc';
      g.shadowBlur = 9;
      g.shadowOffsetY = 5;
      g.drawImage(gears[n], -60, -60, 120, 120);
      g.restore();
    }
    // A link carries two meshing gears. Include its change of direction
    // in the rolling constraint, so gears stay in phase while unfolding.
    function mate(a, n, m, d) { return d + Math.PI + (n * (d - a) - Math.PI) / m; }
    function link(g, x, y, u, v, w = 10) {
      g.save();
      g.translate(x, y);
      g.rotate(Math.atan2(v - y, u - x));
      const len = Math.hypot(u - x, v - y);
      g.drawImage(el.base, 315, 86, 450, 38, 0, -w / 2, len, w);
      g.restore();
    }
    function drive(t) {
      const pitch = Math.PI * 5.25, half = pitch * 11, Y = 244.25;
      const phase = 36 * t, turn = Math.PI / 2 + Math.PI / 12 - phase * tau / 12;
      const g = overlay;
      // Recover switch time, so the rise isn't accelerated twice by smoothstep.
      const u = .5 + Math.sin(Math.asin(2 * t - 1) / 3);
      const lift = ease(u / .70), reach = ease((u - .24) / .49), seat = ease((u - .70) / .30);
      const swing = Math.PI / 2 * ease((u - .31) / .66);
      for (const sign of [-1, 1]) {
        // In the parked pose the tip of the lead gear is just behind the lip.
        // Hoist the train vertically, then pivot the large gear out on its carrier.
        const x = 340 + sign * (128 + (half - 128) * reach), ay = 424 - 228 * lift + (Y - 196) * seat;
        const bend = .98 * ease((u - .36) / .24) * (1 - ease((u - .60) / .37));
        const phi = -Math.PI / 2 + sign * swing, psi = -Math.PI / 2 - sign * bend;
        const bx = x + 73.5 * Math.cos(phi), by = ay + 73.5 * Math.sin(phi);
        const cx = bx + 78.75 * Math.cos(psi), cy = by + 78.75 * Math.sin(psi);
        const a = mate(turn, 10, 18, phi), b = mate(a, 18, 12, psi);
        // Pass the rim only at maximum lift, clear of every tooth.
        const layer = u < .70 ? c : g;
        c.save();
        clipAtFrame();
        if (ay < 256)
          link(c, x, ay, x, 256, 19);
        wheel(c, x, Y + 72 * (1 - ease((u - .64) / .36)), 12, turn);
        link(layer, x, ay, bx, by, 14);
        link(layer, bx, by, cx, cy, 14);
        wheel(layer, x, ay, 10, turn);
        wheel(layer, bx, by, 18, a);
        wheel(layer, cx, cy, 12, b);
        c.restore();
      }
    }
    function village(t) {
      // The foundation extends behind the solid frame throughout its lift.
      c.save();
      clipAtFrame();
      const lift = ease((t - .06) / .94), bottom = 254 + (1 - lift) * 236;
      c.translate(340, bottom);
      c.scale(.261, .251);
      c.translate(-768, -922);
      pic(0, 0, 1536, 928, 0, 0, 1536, 928);
      c.save();
      c.translate(771, 525);
      const ivory = c.createRadialGradient(-11, -18, 0, 0, 0, 64);
      ivory.addColorStop(0, '#fff4cc');
      ivory.addColorStop(1, '#e9c797');
      c.fillStyle = ivory;
      c.beginPath();
      c.arc(0, 0, 59, 0, tau);
      c.fill();
      for (let [len, ang, w] of [[38, -1.04 + tau * t / 12, 8], [59, tau * t, 5]]) {
        c.save();
        c.rotate(ang);
        c.fillStyle = '#27190d';
        c.beginPath();
        c.moveTo(-w, 8);
        c.lineTo(0, -len);
        c.lineTo(w, 8);
        c.fill();
        c.restore();
      }
      c.fillStyle = '#b07419';
      c.beginPath();
      c.arc(0, 0, 7, 0, tau);
      c.fill();
      c.restore();
      for (let [x, y, r, n, a] of [[1363, 666, 55, 18, -36 * tau * t / 18], [774, 686, 47, 12, tau * t * 3]]) {
        c.save();
        c.translate(x, y);
        c.fillStyle = '#311902';
        c.beginPath();
        c.arc(0, 0, r, 0, tau);
        c.fill();
        c.scale(r / (n * 2.625 + 2), r / (n * 2.625 + 2));
        wheel(c, 0, 0, n, a);
        c.restore();
      }
      for (let x of [133, 289, 522, 1020, 1193])
        glow(x, 666, 95, .31 * lift);
      for (let i = 0; i < 14; i++) {
        let u = clamp((t - .42 - i * .018) * 3.1);
        glow(1323 + (i % 2) * 69 + 103 * u + Math.sin(i * 12) * 47, 432 - u * 312, 34 + 96 * u, .46 * Math.sin(Math.PI * u), '255,227,188');
      }
      c.restore();
      drive(t);
    }
    function voyage(t) {
      const sea = mode === 'port', f = ease(t / .74), u = ease((t - .12) / .88);
      const d=illustration, {bar,sprite}=d;
      c.save();
      clipAtFrame();
      if (sea) {
        const y = 263 + (1 - f) * 215;
        pic(0, 0, 610, 620, 116, y - 210, 206, 210);
        const lamp = 116 + 247 / 610 * 206, ly = y - 166;
        c.save();
        // The light stays behind the rim until the lantern itself emerges.
        c.globalAlpha *= sweep(f,.32,.47);
        c.translate(lamp, ly);
        c.rotate(clear ? -.11+.42*u : -.63 + 1.01 * u);
        let beam = c.createLinearGradient(0, 0, 397, 0);
        beam.addColorStop(0, '#fffada34');
        beam.addColorStop(.45, '#ffee9912');
        beam.addColorStop(1, '#ffdf8e00');
        c.globalCompositeOperation = 'screen';
        c.fillStyle = beam;
        for (let j = 1; j < (clear ? 6 : 18); j++) {
          let d = 5 + 4.6 * j;
          c.beginPath();
          c.moveTo(0, -6);
          c.lineTo(415, -d);
          c.lineTo(415, d);
          c.lineTo(0, 6);
          c.fill();
        }
        glow(0, 0, 56, .96);
        c.restore();
        c.save();
        const x=256+181*u, h=206+182*(1-f);
        const phase=181*u/29;
        // The paddle and the small crank on the aft deck share a rigid tie.
        bar(207,h+30,525,h+30,8);
        c.translate(x,h);
        sprite('craft',0,0,189,144,0,.498,.787);
        sprite('rotor',0,0,58,58,phase,.50,.496);
        const [dx,dy]=crank(0,0,11.4,phase);
        balance(d,-59,-13,15,phase);
        rod(d,dx,dy,dx-59,dy-13,4);
        d.pin(dx,dy,3.5,phase);
        d.pin(dx-59,dy-13,3.5,phase);
        for (let k = 0; k < 9; k++) {
          const v = (t*2+k/9)%1;
          glow(-23-v*75,-104-v*52,5+18*v,(1-v)*.62,'246,236,209');
        }
        c.restore();
      }
      else {
        // Equal throws keep the cabin level. Both lower pivots stay
        // inside the housing through the whole arc, including reversal.
        const theta=2.03+3.02*u, phase=theta*6;
        const [x,h]=crank(410,295,146,theta);
        for(const offset of [-31,31])rod(d,410+offset,295,x+offset,h,4.7);
        const y = 264 + 207 * (1 - f);
        pic(0,680,621,475,134,y-156,211,161);
        c.save();
        c.translate(x,h);
        sprite('craft',0,0,208,146,0,.527,.907);
        // A horizontal drive shaft and a screw projected at a shallow angle.
        bar(4,0,62,-4,6);
        bar(62,-4,74,-4,7);
        balance(d,0,0,9,phase);
        c.save();
        c.translate(74,-4);
        c.scale(.37,1);
        sprite('rotor',0,0,13,61,phase,.5,.492);
        c.restore();
        bearing(d,74,-4,3.7);
        c.restore();
      }
      c.restore();
    }
    function garden(t) {
      const d=illustration, {bar,sprite}=d;
      c.save();
      clipAtFrame();
      // A long arm under the lip carries the bee right across the garden.
      // The breast wheel drives a pinned wing at the top of the thorax.
      const flight=sweep(t,.075,1), angle=2.82+2.80*flight;
      const [bx,by]=crank(337,263,191,angle);
      rod(d,337,263,bx,by,3.2);
      // Five telescopic stems. The spring leaf on each side pivots on
      // the same cross pin. Petals fan out on a second, concentric shaft.
      for(let j=0;j<5;j++){
        const lift=sweep(t,.056*j,.51+.089*j);
        const open=sweep(t,.22+.079*j,.61+.089*j);
        const x=176+j*82, y=310-(310-[174,148,128,148,176][j])*lift;
        const r=[35,39,47,39,35][j], turn=-Math.PI*1.38*open;
        const node=y+48;
        bar(x,y,x,Math.max(265,node),8);
        for(const side of [-1,1]){
          c.save();
          c.translate(x,node);
          c.scale(side,1);
          sprite('leaf',0,0,20,44,.13+1.05*open,.411,.935);
          c.restore();
        }
        bearing(d,x,node,4);
        if(j%2){
          // The two pink rosettes fold edge-on to enter the case.
          c.save();
          c.translate(x,y);
          c.rotate(-.55+.55*open);
          c.scale(.10+.90*Math.sin(open*Math.PI/2),1);
          pic(586,802,325,332,-r,-r,2*r,2*r);
          c.restore();
          d.dot(x,y,r*.36,'#4b2113');
        }else{
          for(let i=0;i<12;i++){
            const a=(i-5.5)*(tau/12)*(.07+.93*open)+.057*turn;
            sprite('petal',x,y,r*.414,r*1.07,a,.51,.93);
          }
        }
        const size=r*(j%2?.389:.34);
        balance(d,x,y,size,turn);
        const [u,v]=crank(x,y,size*.57,turn);
        const p=sliderHeight(u,-v,x,31);
        rod(d,u,v,x,-p,2.55);
        d.pin(u,v,2.8,turn);
        d.pin(x,-p,3,turn);
      }
      c.save();
      c.translate(bx,by);
      if(!el.checked && t<1)c.scale(-1,1);
      birdWing(d,'bee','wing',0,0,.08*Math.cos(flight*tau),flight*tau*3,.75,true);
      c.restore();
      c.restore();
    }
    function fair(t) {
      const h = ease(t / .99);
      c.save();
      clipAtFrame();
      c.translate(340, 126 + 265 * (1 - h));
      for (let k of [-1, 1]) {
        c.save();
        c.rotate(-k * .33);
        if (el.base.naturalWidth) {
          c.translate(0, 143);
          c.rotate(-Math.PI / 2);
          c.drawImage(el.base, 315, 86, 450, 38, 0, -7, 143, 14);
        }
        c.restore();
        c.save();
        c.translate(k * 125, 138);
        pic(637, 35, 614, 647, -61, -130, 122, 130);
        c.restore();
      }
      c.save();
      // Drive from a pulley at the foot of the wheel. The belt is
      // behind the spokes, the suspended cars and the ruby at the hub.
      const phase=t * tau * .41;
      belt(illustration,0,0,49,101,12,3.2);
      balance(illustration,49,101,15.2,phase);
      c.rotate(phase);
      pic(6, 43, 629, 637, -112, -112, 221, 224);
      c.restore();
      bearing(illustration,0,0,9.8);
      for (let k = 0; k < 8; k++) {
        let a = (k / 8 + t * .41) * tau;
        c.save();
        c.translate(101 * Math.cos(a), 101 * Math.sin(a));
        c.rotate(.32 * Math.sin(t * tau * 2 + a) * Math.sin(Math.PI * t));
        pic(10, 762, 237, 388, -13, -5, 26, 40);
        c.restore();
      }
      c.restore();
    }
    function astro(t) {
      const f = ease(t / .9);
      c.save();
      clipAtFrame();
      c.translate(340, 249 + 251 * (1 - f));
      pic(0, 30, 1254, 831, -185, -239, 370, 242);
      // Planets ride fixed-length arms on four concentric sleeves.
      // They fan out from the sides instead of growing from a point.
      const planets=[
        [0,224,17,3.68,165],[230,219,23,5.61,150],
        [450,364,45,4.57,151],[814,209,13,5.13,145]
      ];
      const points=planets.map(([sx,w,size,stop,r],i)=>{
        const u=sweep(t,.05+i*.052,.81+i*.061);
        const start=stop<4.7 ? Math.PI-.28 : tau+.36;
        const a=start+(stop-start)*u;
        const [px,py]=crank(0,-12,r,a);
        rod(illustration,0,-12,px,py,3.3);
        return {sx,w,size,u,px,py};
      });
      for(const {sx,w,size,u,px,py} of points){
        c.save();
        c.translate(px,py);
        c.rotate((u-1)*.9);
        const height=size*2*222/w;
        pic(sx,950,w,226,-size,-height/2,2*size,height);
        c.restore();
      }
      balance(illustration,0,-12,24,t*tau);
      bearing(illustration,0,-12,6);
      c.restore();
    }
    // The same t drives every axle, including during a reversal.
    function rotor(x, y, a, box, hub, scaleX, scaleY = scaleX) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(scaleX, scaleY);
      pic(...box, box[0] - hub[0], box[1] - hub[1], box[2], box[3]);
      c.restore();
    }
    function pin(x, y, r) {
      c.save();
      c.translate(x, y);
      c.scale(r / 72, r / 72);
      c.drawImage(pinArt, -73, -73, 146, 146);
      c.restore();
    }
    function mill(t) {
      c.save();
      clipAtFrame();
      const y = 244 + 224 * (1 - ease(t / .75));
      pic(0, 0, 638, 556, 158, y - 222, 255, 222);
      const a = -.6 * t * tau - .25, phi = 2.81, psi = 2.92;
      const x = 440, h = y - 81, x2 = x + 78.75 * Math.cos(phi), h2 = h + 78.75 * Math.sin(phi);
      const x3 = x2 + 73.5 * Math.cos(psi), h3 = h2 + 73.5 * Math.sin(psi);
      const b = mate(a, 12, 18, phi);
      glow(287, y - 125, 76, .36 * t);
      rotor(x, h, a, [641, 0, 610, 569], [942, 287], .276, .285);
      link(c, x3, h3, x2, h2, 13);
      link(c, x2, h2, x, h, 13);
      wheel(c, x, h, 12, a);
      wheel(c, x2, h2, 18, b);
      wheel(c, x3, h3, 10, mate(b, 18, 10, psi));
      for (let i = 0; i < 18; i++) {
        const u = (i / 18 + t * 1.8) % 1;
        glow(x + 65 + 31 * u, h + 46 - 108 * u * (1 - u) + 44 * u, 2 + i % 4, .8 * (1 - u) * ease((t - .45) * 3), '186,244,255');
      }
      c.restore();
    }
    function wind(t) {
      c.save();
      clipAtFrame();
      const h = 113 + 242 * (1 - ease(t / .77)), a = t * tau * .72 + .08;
      pic(77, 565, 487, 674, 257, h - 88, 166, 226);
      // Tangents between equal pulleys stay parallel as the tower rises.
      for (const s of [-1, 1]) {
        const x = 340 + s * 110, y = h + 90, d = Math.atan2(90, 110 * s), angle = a;
        for (const side of [-1, 1]) {
          const u = side * 13 * Math.sin(d), v = -side * 13 * Math.cos(d);
          link(c, 340 + u, h + v, x + u, y + v, 4);
        }
        const phi = s > 0 ? -.49 : Math.PI + .49;
        const bx = x + 73.5 * Math.cos(phi), by = y + 73.5 * Math.sin(phi);
        link(c, x, y, bx, by, 12);
        link(c, bx, by, x + s * 15, h + 140, 10);
        wheel(c, bx, by, 10, mate(angle, 18, 10, phi));
        wheel(c, x, y, 18, angle);
      }
      rotor(340, h, a, [627, 581, 627, 644], [935, 887], .248);
      c.restore();
    }
    function train(t) {
      c.save();
      clipAtFrame();
      // The wheels roll over the rail with travel = radius * angle.
      const rise = ease(t / .55), u = ease((t - .23) / .77), x = 258 + 143 * u, y = 230 + 205 * (1 - rise);
      const a = 1.56 + (x - 258) / 33, px = 16 * Math.cos(a), py = 16 * Math.sin(a);
      link(c, 153, y + 4, 527, y + 4, 10);
      c.translate(x, y);
      pic(0, 118, 622, 359, -134, -195, 268, 155);
      glow(110, -143, 32, .68 * rise);
      for (const j of [-85, 0, 85]) {
        rotor(j, -33, a, [650, 8, 589, 600], [941, 307], 66 / 544, 66 / 564);
      }
      link(c, -85 + px, -33 + py, 85 + px, -33 + py, 9);
      for (const j of [-85, 0, 85])
        pin(j + px, -33 + py, 6);
      for (let j = 0; j < 16; j++) {
        const v = clamp((t - .32 - j * .037) / .4);
        glow(82 - v * (54 + j * 4), -192 - v * (37 + j % 3 * 14), 11 + v * 24, .48 * Math.sin(v * Math.PI), '242,235,214');
      }
      c.restore();
    }
    function cuckoo(t) {
      c.save();
      clipAtFrame();
      const y = 244 + 227 * (1 - ease(t / .66)), angle = t * tau * .86;
      pic(0, 575, 626, 668, 229, y - 228, 222, 236);
      // Each crank drives a horizontal sliding bar through a 106-unit rod.
      const hinge = y - 128, phase = (1 - t) * 1.29 * tau;
      const crankX = 13 * Math.cos(phase), crankY = 13 * Math.sin(phase);
      let push = 0;
      for (const s of [-1, 1]) {
        const x = 340 + s * 128, h = y - 42, d = s === 1 ? -1.02 : Math.PI + 1.02;
        const bx = x + 78.75 * Math.cos(d), by = h + 78.75 * Math.sin(d);
        link(c, x, h, bx, by, 12);
        link(c, bx, by, 340 + s * 90, y - 117, 11);
        wheel(c, x, h, 18, s * angle);
        wheel(c, bx, by, 12, mate(s * angle, 18, 12, d));
        const px = bx - s * crankX, py = by - crankY, reach = Math.sqrt(106 ** 2 - (py - hinge) ** 2);
        const rx = px - s * reach;
        link(c, px, py, rx, hinge, 7);
        pin(px, py, 6);
        pin(rx, hinge, 5);
        push = clamp((crankX + reach - 91) / 26);
      }
      // A hinged perch reaches forward from the opening, then the bird bows.
      const out = ease((t - .55) / .25) * push, nod = ease((t - .78) / .22);
      if (out > 0) {
        const dx = -26 * out, dy = 4 * out;
        link(c, 340, hinge, 340 + dx, hinge + dy, 6);
        c.save();
        c.translate(340 + dx, hinge + dy);
        c.rotate(-.38 * Math.sin(Math.PI * nod));
        c.scale(out, out);
        pic(629, 690, 625, 469, -35, -68, 94, 70);
        c.restore();
      }
      c.restore();
    }
    let seed = 39, rand = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    const stars = clear ? [] : Array.from({ length: 34 }, () => [rand() * 680, rand() * 500, rand() * 2, rand() * 6]);
    const parts = [art, backdrop, pinArt, ...Object.values(gears), el.base, el.thumb].filter(Boolean);
    function draw(t) {
      c.clearRect(0, 0, 680, 500);
      overlay?.clearRect(0, 0, 680, 500);
      if (sky) sky.style.opacity = .64 + .36 * t;
      if (!t || !parts.every(i => i.naturalWidth))
        return;
      c.save();
      c.save();
      c.globalAlpha *= ease(t * 7);
      for (let [x, y, r, z] of stars) {
        let yy = y + (1 - t) * 85, xx = x + Math.sin(z + t * 3) * 13;
        if (r > 1.4)
          glow(xx, yy, 8, .37 * t);
        c.fillStyle = '#ffefbf99';
        c.beginPath();
        c.arc(xx, yy, r * .69, 0, tau);
        c.fill();
      }
      c.restore();
      render(t);
      c.restore();
    }
    el.renderStory = draw;
    draw(el.progress ?? +el.checked);
    Promise.resolve()
      .then(() => Promise.all(parts.map(i => i.decode())))
      .then(() => {
        if (el.renderStory !== draw) return;
        draw(el.progress ?? +el.checked);
        this.setAttribute('data-ready','');
      })
      .catch(() => {
        if (el.renderStory === draw) this.setAttribute('data-error','image');
      });
    this.stop = el.detachArt = () => {
      if (el.renderStory === draw)
        delete el.renderStory;
      this.el = null;
      delete el.detachArt;
      this.stop = null;
    };
  }
  disconnectedCallback() { this.stop?.(); }
}
define('karakuri-stage', Story);
