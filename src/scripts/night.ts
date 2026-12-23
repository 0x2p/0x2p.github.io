// Coordinates are artwork pixels. The landscape wrapper crops and mirrors both layers together.
const stars = [
  [926,128,16],[445,183,12],[545,134,6],[631,86,5],[1103,87,6],
  [1089,184,7],[842,180,6],[1206,111,4],[595,207,4],[1014,119,5],
  [808,129,6],[1747,151,5],[198,185,4],[305,55,5],[458,75,5],
  [736,121,5],[1020,238,6],[1690,345,5],[1451,232,5],[1784,284,5],
  [1795,95,7],[630,174,4],[325,187,5],[526,218,4],[1165,273,5],
  [1284,190,5],[1150,53,4],[1385,118,6],[1510,76,4],[1908,201,5]
]
const village = [
  [723,544],[747,544],[783,544],[807,587],[830,587],[849,582],[865,590],
  [881,584],[899,591],[924,578],[923,590],[943,579],[949,591],[964,558],
  [962,575],[980,577],[989,591],[995,573],[1012,580],[1030,576],
  [1017,615],[1048,614],[1068,616],[1086,614],[1099,614]
]
const pulse = (a: number) => 0.5 + 0.5 * Math.sin(a)

export function animateNight(canvas: HTMLCanvasElement) {
  const ctx=canvas.getContext('2d')
  if(!ctx) return
  ctx.setTransform(.5,0,0,.5,0,0)
  function glow(color: string) {
    const pad=document.createElement('canvas')
    pad.width=pad.height=160
    const c=pad.getContext('2d')!
    const g=c.createRadialGradient(80,80,0,80,80,80)
    g.addColorStop(0,color+'ff')
    g.addColorStop(.35,color+'80')
    g.addColorStop(1,color+'00')
    c.fillStyle=g
    c.fillRect(0,0,160,160)
    return pad
  }
  const warm=glow('#ff973e'),cool=glow('#9dbeff')
  function light(src:HTMLCanvasElement,x:number,y:number,r:number,strength:number) {
    ctx!.globalAlpha=strength
    ctx!.drawImage(src,x-r,y-r,2*r,2*r)
  }

  // Wind bends each rising wisp. The stepped contours follow the pixel grid of the cabin.
  function chimney(t:number) {
    const c=ctx!
    for(let i=0;i<108;i++){
      const age=(i/108+t*.14)%1
      const y=352-age*204
      const phase=age*8.4-1.68+.48*Math.sin(t*.8-age*7)
      const bend=(42*Math.sin(phase)+37)*Math.min(age*3,1)
      const spread=age*32
      const x=313+bend-age*age*117+spread*Math.sin(11*age-1.56*t)
      const width=(4+age*19)*(1+.32*Math.sin(age*27-3.77*t))
      const strength=Math.pow(1-age,1.24)*(.22+.27*pulse(age*30-4.2*t))
      const left=Math.round((x-width)/4)*4
      const top=Math.round(y/4)*4
      const size=Math.round(width/2)*4
      c.fillStyle='#b4b0ee'
      c.globalAlpha=strength*.44
      c.fillRect(left-4,top-4,size+8,8)
      c.fillStyle='#e3d7ff'
      c.globalAlpha=strength
      c.fillRect(left,top,size,4)
      c.globalAlpha=strength*.72
      c.fillRect(Math.round((x+Math.sin(t*1.8-age*10)*spread*1.5)/4)*4,top,4,4)
    }
  }

  function draw(t:number) {
    const c=ctx!
    c.clearRect(0,0,2002,786)
    const moon=pulse(t*.81)
    c.fillStyle='#33427e'
    c.globalAlpha=.26*(1-moon)
    c.beginPath()
    c.arc(704,267,51,0,Math.PI*2)
    c.fill()
    c.globalCompositeOperation='lighter'
    light(cool,704,267,125+moon*76,.12+.32*moon)
    light(cool,704,267,67+moon*16,.25*moon)
    for(const [i,[x,y,size]] of stars.entries()){
      const w=pulse(t*(1.35+(i%7)*.37)+i*53)
      light(cool,x,y,size*2.2,w*.44)
      c.fillStyle='#eff6ff'
      c.globalAlpha=.04+.94*w*w
      const r=Math.round((1+w*size)/2)*2
      c.fillRect(x-1,y-r,2,2*r)
      c.fillRect(x-r,y-1,2*r,2)
      c.fillRect(x-2,y-2,4,4)
    }
    c.globalCompositeOperation='source-over'
    for(const [i,[x,y]] of village.entries()){
      const v=pulse(t*(1.05+(i%5)*.28)+i*14.5)
      c.fillStyle='#151f60'
      c.globalAlpha=(1-v)*.77
      c.fillRect(x-5,y-4,10,8)
      light(warm,x,y,9+v*10,.58*v)
      c.fillStyle='#fff7be'
      c.globalAlpha=v
      c.fillRect(x-2,y-2,5,4)
    }
    for(const [x,y,r] of [[420,465,65],[282,554,45],[408,557,72],[516,555,30]]){
      light(warm,x,y,r,.12+.26*pulse(t*1.75+x)+.08*pulse(t*4.6+y))
    }
    // Offset every trail and vary its trajectory on each pass.
    for(let i=0;i<11;i++){
      const cycle=t/(3.1+i*.32)+i*.618
      const u=cycle%1
      if(u>.32) continue
      const p=u/.32
      const seed=i*139+Math.floor(cycle)*71
      const x=165+(seed%1040)-p*204
      const y=18+(seed%95)+p*(88+seed%72)
      const power=Math.sin(Math.PI*p)**2
      for(let j=0;j<37;j++){
        c.fillStyle=j<3?'#fffaf2':'#acd3ff'
        c.globalAlpha=power*(1-j/37)**2
        c.fillRect(Math.round(x+j*3),Math.round(y-j*3*(88+seed%72)/204),4,j<4?4:2)
      }
      light(cool,x,y,17,.84*power)
    }
    chimney(t)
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
