class NumericInstrument extends Instrument {
  set min(n){this.setAttribute('min',String(n))}
  set max(n){this.setAttribute('max',String(n))}
  set step(n){this.setAttribute('step',String(n))}
  get min(){
    const n=Number(this.getAttribute('min'))
    return Number.isFinite(n)?n:0
  }
  get max(){
    const n=Number(this.getAttribute('max'))
    return this.hasAttribute('max')&&Number.isFinite(n)&&n>this.min?n:this.min+100
  }
  get step(){
    const n=Number(this.getAttribute('step'))
    return Number.isFinite(n)&&n>0?n:1
  }
  get value(){
    const n=Number(this.getAttribute('value'))
    const q=Number.isFinite(n)&&this.hasAttribute('value')?n:this.min
    return this.quantize(q)
  }
  quantize(q){
    const ticks=Math.min(Math.round((q-this.min)/this.step),Math.floor((this.max-this.min)/this.step+1e-9))
    // Round on the declared decimal grid. Significant figures alone keep
    // cancellation noise at zero, e.g. -1.2 + 12 * 0.1.
    const places=n=>{
      const [mantissa,exponent='0']=String(n).split('e')
      return (mantissa.split('.')[1]?.length||0)-Number(exponent)
    }
    const digits=Math.max(0,places(this.min),places(this.step))
    const aligned=this.min+Math.max(0,ticks)*this.step
    return Number(digits<=100?aligned.toFixed(digits):aligned.toPrecision(12))
  }
  set value(n){this.setAttribute('value',String(n))}
  get fraction(){return clamp((this.value-this.min)/(this.max-this.min))}
}
