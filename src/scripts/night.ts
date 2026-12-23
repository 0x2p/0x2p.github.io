// Coordinates in the 1024 × 576 glade. The artwork and the animated layer crop together.
const patches = [
  [178,480,1.2],[242,430,1],[333,398,.87],[410,354,.68],[500,322,.65],
  [605,351,.7],[724,394,.87],[805,441,1],[680,506,1.2],[556,510,1.12],[867,526,1.3]
]
const pulse = (phase:number) => .5+.5*Math.sin(phase)

export function animateNight(canvas: HTMLCanvasElement) {
  const ctx=canvas.getContext('2d')
  if(!ctx) return
  const c=ctx
  // Paint reusable soft light once. The three beams have independent cloud cover.
  const haze=document.createElement('canvas')
  haze.width=haze.height=128
  const h=haze.getContext('2d')!
  const g=h.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#e5fbff')
  g.addColorStop(.36,'#81dfff80')
  g.addColorStop(1,'#47afff00')
  h.fillStyle=g
  h.fillRect(0,0,128,128)
  function glow(x:number,y:number,w:number,r:number,power:number,angle=0) {
    c.save()
    c.globalAlpha=power
    c.translate(x,y)
    c.rotate(angle)
    c.drawImage(haze,-w,-r,w*2,r*2)
    c.restore()
  }
  const flowers=patches.flatMap(([x,y,scale],k)=>Array.from({length:7},(_,j)=>{
    const phase=k*52+j*8.3
    return {x:x+(j-3)*10,y:y+Math.sin(phase)*19,scale:scale*(.6+pulse(phase*4)*.55),phase}
  }))
  function draw(t:number) {
    c.clearRect(0,0,1024,576)
    const day=pulse(t*.85)
    c.fillStyle='#00132b'
    c.globalAlpha=.05+.22*(1-day)
    c.fillRect(0,0,1024,576)
    c.globalCompositeOperation='screen'
    glow(489,134,106,370,.03+.39*day,.408)
    glow(470,403,240,104,.02+.26*day)
    glow(753,148,29,325,.04+.4*pulse(t*1.2+1),.46)
    glow(788,158,25,324,.04+.3*pulse(t*.97+3),.46)
    glow(700,335,110,60,.2*pulse(t*1.2+1))
    for(let i=0;i<92;i++){
      const phase=i*18.473
      const v=(t*(.034+.036*pulse(phase))+i*.618)%1
      const x=106+((i*313)%810)+Math.sin(phase+t*.8)*14
      const y=504-v*410
      const alpha=Math.sin(v*Math.PI)*(.2+.8*pulse(t*1.72+phase))
      const size=i%5===0?2.2:1.2
      glow(x,y,size*6,size*6,.6*alpha)
      c.globalAlpha=alpha
      c.fillStyle='#e2fcff'
      c.fillRect(x-size/2,y-size/2,size,size)
    }
    c.globalCompositeOperation='source-over'
    // Anchored stems bend in a travelling breeze, with shorter flowers trailing the gust.
    for(const {x,y,scale,phase} of flowers){
      const wind=Math.sin(1.82*t-x*.022)+.35*Math.sin(3*t+phase)
      const lean=wind*scale*5
      const height=(21+Math.sin(phase)*4)*scale
      c.save()
      c.translate(x,y)
      c.strokeStyle='#54b5a7'
      c.lineWidth=scale*1.3
      c.globalAlpha=.7
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(0,-height*.6,lean,-height)
      c.stroke()
      c.translate(lean,-height)
      c.rotate(.22*wind)
      c.scale(scale,scale)
      c.globalAlpha=.85
      for(let j=0;j<5;j++){
        c.rotate(Math.PI*2/5)
        c.fillStyle=j%2?'#84bfff':'#508fda'
        c.fillRect(-1.7,-5.5,3.4,5)
        c.fillStyle='#bef0ff'
        c.fillRect(-1,-6,2,2.5)
      }
      c.fillStyle='#fffce3'
      c.fillRect(-1.5,-1.5,3,3)
      c.restore()
      const spark=pulse(phase+t*1.5)**6
      if(spark>.03) glow(x+lean,y-height,16,16,.56*spark)
    }
  }

  let timer=0, visible=false
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function sync(){
    clearInterval(timer)
    if(!visible||document.hidden||reduced.matches||entrance?.open) return
    const render=()=>draw(performance.now()/1000)
    render()
    timer=window.setInterval(render,1000/24)
  }
  const entrance=canvas.closest('.landscape') ? document.querySelector<HTMLDialogElement>('#entrance') : null
  entrance?.addEventListener('close',sync,{once:true})
  const watch=new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting;sync() })
  watch.observe(canvas)
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',sync)
  document.addEventListener('astro:before-swap',()=>{
    clearInterval(timer)
    watch.disconnect()
    reduced.removeEventListener('change',sync)
    document.removeEventListener('visibilitychange',sync)
  },{once:true})
}
