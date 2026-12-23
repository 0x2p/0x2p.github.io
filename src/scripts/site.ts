import { animateNight } from './night'
const select = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)
const button = (id: string) => select<HTMLButtonElement>(id)!
const input = (id: string) => select<HTMLInputElement>(id)!
const audio = () => select<HTMLAudioElement>('#audio')!
const arabic = () => document.documentElement.lang === 'ar'

const initialVolume=.12
let level=initialVolume
let mixer: { context:AudioContext; gain:GainNode } | undefined
let nativeVolume=true

function setVolume(track: HTMLAudioElement, value:number) {
  level=value
  if (nativeVolume) {
    try {
      track.volume=value
      nativeVolume=Math.abs(track.volume-value)<.001
    } catch { nativeVolume=false }
  }
  // Some mobile browsers leave element volume fixed at 1. Use a gain
  // node in that case, created only from a user gesture.
  if(mixer) {
    const {gain,context}=mixer
    gain.gain.setTargetAtTime(value,context.currentTime,.012)
  }
}

function enableMixer(track:HTMLAudioElement) {
  if(nativeVolume) return
  if(!mixer && window.AudioContext) {
    const context=new AudioContext()
    const gain=context.createGain()
    gain.gain.value=level
    context.createMediaElementSource(track).connect(gain).connect(context.destination)
    mixer={context,gain}
  }
  if(!mixer) throw new Error('Volume control unavailable')
  if(mixer.context.state!=='running') void mixer.context.resume()
}

function updatePlayer() {
  const track = audio()
  const active = !track.paused && !track.muted && level>0
  const label = arabic() ? (active?'كتم الموسيقى':'تشغيل الموسيقى') : (active?'Mute music':'Play music')
  const play = button('#play')
  play.setAttribute('aria-label',label)
  play.title = label
  play.classList.toggle('playing',active)
  input('#volume').value = String(level)
  input('#volume').style.setProperty('--level', level*100+'%')
}

function autoHideDock(signal:AbortSignal) {
  const dock=select('.dock')!
  const music=select('.music')!
  const mobile=matchMedia('(max-width:1024px), (max-width:1380px) and (any-pointer:coarse)')
  let anchor=window.scrollY
  let followingLink=false
  let timer=0

  function show(){
    dock.classList.remove('is-hidden')
    anchor=window.scrollY
  }
  function release(){ followingLink=false }
  function holdUntilSettled(){
    followingLink=true
    clearTimeout(timer)
    timer=window.setTimeout(release,180)
  }
  function onScroll(){
    if(!mobile.matches) return
    if(followingLink) { holdUntilSettled(); show(); return }
    // Clamp elastic scrolling at either edge on touch screens.
    const y=Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight))
    if(y<36 || dock.querySelector(':focus-visible') || music.matches('.expanded') || input('#volume').matches(':active')){
      show()
      return
    }
    const delta=y-anchor
    if(delta>=16 || delta<=-5){
      dock.classList.toggle('is-hidden',delta>0)
      anchor=y
    }
  }
  dock.addEventListener('focusin',show)
  dock.querySelector('nav')!.addEventListener('click',holdUntilSettled)
  mobile.addEventListener('change',show,{signal})
  window.addEventListener('scroll',onScroll,{passive:true,signal})
  for(const event of ['pointerdown','wheel','keydown']) {
    window.addEventListener(event,release,{passive:true,signal})
  }
  signal.addEventListener('abort',()=>clearTimeout(timer))
}

function navigation() {
  const nav=select('nav')!
  const marker=select('.nav-track')!
  const links=Array.from(nav.querySelectorAll('a'))
  let current=links.find(el=>el.hasAttribute('aria-current'))!
  function move(link:HTMLElement){
    marker.style.width=link.offsetWidth+'px'
    marker.style.transform='translateX('+link.offsetLeft+'px)'
  }
  const reset=()=>move(current)
  const sections=links.slice(1).map(link=>document.getElementById(link.hash.slice(1)))
  function updateSection(){
    const last=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2
    const next=window.scrollY<12 ? links[0] : last || sections[1]!.getBoundingClientRect().top<innerHeight*.4
      ? links[2] : sections[0]!.getBoundingClientRect().top<innerHeight*.4 ? links[1] : links[0]
    if(current===next)return
    current.removeAttribute('aria-current')
    current=next
    current.setAttribute('aria-current',current===links[0]?'page':'location')
    reset()
  }
  const controller=new AbortController()
  const {signal}=controller
  autoHideDock(signal)
  if(sections.every(Boolean)) {
    window.addEventListener('scroll',updateSection,{passive:true,signal})
    window.addEventListener('resize',updateSection,{signal})
    updateSection()
  }
  const music=select('.music')!
  music.onpointerleave=()=>music.classList.remove('dismissed')
  music.addEventListener('focusin',()=>music.classList.remove('dismissed'))
  music.addEventListener('focusout',e=>{
    if(!music.contains(e.relatedTarget as Node))music.classList.remove('expanded')
  })
  document.addEventListener('pointerdown',e=>{
    if(!music.contains(e.target as Node))music.classList.remove('expanded')
  },{signal})
  links.forEach(link=>{
    link.onpointerenter=e=>{if(e.pointerType==='mouse')move(link)}
    link.onfocus=()=>move(link)
  })
  nav.onpointerleave=reset
  nav.addEventListener('focusout',reset)
  const observer=new ResizeObserver(reset)
  observer.observe(nav)
  links.forEach(link=>observer.observe(link))
  reset()
  requestAnimationFrame(()=>marker.classList.add('ready'))
  document.addEventListener('astro:before-swap',()=>{controller.abort();observer.disconnect()},{once:true})
}

function setLayout(mode: string) {
  const list = mode==='list'
  select('.cards')?.classList.toggle('rows',list)
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(el=>{
    el.setAttribute('aria-pressed', String((el.dataset.view==='list')===list))
  })
}

document.addEventListener('click',event=>{
  const target = event.target as Element
  if(target.closest('#play')){
    const music=select('.music')!
    music.classList.remove('dismissed')
    if(event.isTrusted && matchMedia('(hover:none)').matches)music.classList.add('expanded')
    const track = audio()
    const status = select('#audio-status')!
    status.textContent=''
    if (level===0) { setVolume(track,initialVolume); track.muted=false }
    else track.muted=track.paused ? false : !track.muted
    try { enableMixer(track) } catch {
      status.textContent=arabic()?'استخدم أزرار صوت الجهاز':'Use device volume controls'
    }
    if (track.paused) track.play().catch(()=>{status.textContent=arabic()?'تعذر تشغيل الموسيقى':'Could not play music'})
    updatePlayer()
  }
  const view = target.closest<HTMLButtonElement>('[data-view]')?.dataset.view
  if(view){
    setLayout(view)
    try { localStorage.setItem('0x2p-layout',view) } catch {}
  }
  const shot = target.closest<HTMLButtonElement>('[data-shot]')
  if(shot) {
    document.querySelectorAll('[data-shot]').forEach(el=>el.setAttribute('aria-pressed',String(el===shot)))
    document.querySelectorAll<HTMLImageElement>('.enlarge img, dialog[data-focus] img').forEach(img=>{
      img.src=shot.dataset.shot!
      img.alt=shot.textContent!.trim()
      if(img.closest('.enlarge') && matchMedia('(prefers-reduced-motion:no-preference)').matches)
        img.animate([{opacity:.5,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
    })
  }
  const dialog = select<HTMLDialogElement>('dialog[data-focus]')
  if(target.closest('.enlarge') && dialog) {
    dialog.showModal()
    const focus=Number(dialog.dataset.focus)
    const offset=dialog.scrollWidth*focus-dialog.clientWidth/2
    dialog.scrollLeft=arabic()?offset-dialog.scrollWidth+dialog.clientWidth:offset
  }
  if(target===dialog || target.closest('.dismiss')) dialog?.close()
})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && select('.music')?.matches(':focus-within,:hover,.expanded')){
    const music=select('.music')!
    if(document.activeElement===input('#volume'))button('#play').focus()
    music.classList.remove('expanded')
    music.classList.add('dismissed')
  }
})
document.addEventListener('input',event=>{
  const el=event.target as HTMLInputElement
  if(el.id==='volume') {
    const track=audio()
    setVolume(track,el.valueAsNumber)
    track.muted=false
    updatePlayer()
  }
})

// Let the selected button dissolve into the same cool lights as the glade.
async function revealSite(gate: HTMLDialogElement, choice: HTMLButtonElement) {
  const box=choice.getBoundingClientRect()
  const light=document.createElement('div')
  light.className='entry-light'
  light.setAttribute('aria-hidden','true')
  light.style.left=box.left+box.width/2+'px'
  light.style.top=box.top+box.height/2+'px'
  gate.append(light)
  const ease='cubic-bezier(.2,.72,.28,1)'
  light.animate([
    {opacity:0,transform:'scale(.36)'},
    {opacity:.95,transform:'scale(.9)',offset:.32},
    {opacity:0,transform:'scale(1.9)'}
  ],{duration:690,fill:'both'})
  for(let i=0;i<16;i++){
    const mote=document.createElement('i')
    const angle=i*Math.PI/8
    const radius=60+(i*41)%84
    const x=radius*Math.cos(angle)
    const y=radius*Math.sin(angle)-44
    light.append(mote)
    mote.animate([
      {opacity:0,transform:'translate(0,0)'},
      {opacity:1,offset:.18},
      {opacity:0,transform:`translate(${x}px,${y}px)`}
    ],{duration:540,delay:(i%4)*18,easing:ease,fill:'both'})
  }
  gate.querySelectorAll('.entry-menu,.entry-language').forEach(el=>el.animate([
    {opacity:1},{opacity:0,transform:'translateY(-12px)'}
  ],{duration:260,easing:ease,fill:'forwards'}))
  document.querySelectorAll('.intro > *').forEach((el,i)=>el.animate([
    {opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}
  ],{duration:340,delay:280+i*52,easing:ease,fill:'backwards'}))
  try {
    await gate.animate([{opacity:1},{opacity:0}],{
      delay:160,duration:540,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'
    }).finished
  } finally {
    light.remove()
  }
}

let entered = false
function entrance(){
  const gate = select<HTMLDialogElement>('#entrance')!
  document.documentElement.classList.remove('entering')
  if(entered) return
  try { if(sessionStorage.getItem('0x2p-entered')) return } catch {}
  gate.showModal()
  animateNight(gate.querySelector('canvas')!)
  function enter(music:boolean, choice?:HTMLButtonElement){
    if(entered)return
    entered=true
    try { sessionStorage.setItem('0x2p-entered','1') } catch {}
    if(music && audio().paused) button('#play').click()
    if(choice && matchMedia('(prefers-reduced-motion:no-preference)').matches) {
      revealSite(gate,choice).then(()=>gate.close(),()=>gate.close())
    } else gate.close()
  }
  gate.oncancel=e=>{ e.preventDefault(); enter(false) }
  gate.querySelectorAll<HTMLButtonElement>('[data-entry]').forEach(btn=>{
    btn.onclick=e=>enter(btn.dataset.entry==='music',e.detail>0?btn:undefined)
  })
}

const initialized=new WeakSet<HTMLAudioElement>()
document.addEventListener('astro:page-load',()=>{
  const track=audio()
  if(!initialized.has(track)){
    initialized.add(track)
    mixer=undefined
    nativeVolume=true
    setVolume(track,initialVolume)
    for (const event of ['play','pause','volumechange']) track.addEventListener(event,updatePlayer)
  }
  updatePlayer()
  entrance()
  navigation()
  document.querySelectorAll<HTMLAnchorElement>('a[href^="https://"]:not([href$=".exe"])').forEach(a=>{
    a.target='_blank'
    a.rel='noopener'
  })
  const motionOK=matchMedia('(prefers-reduced-motion: no-preference)')
  if(motionOK.matches){
    const observer=new IntersectionObserver(entries=>{
      let order=0
      for(const entry of entries) if(entry.isIntersecting) {
        observer.unobserve(entry.target)
        if(motionOK.matches) entry.target.animate(
          [{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],
          {duration:560,delay:Math.min(order++,3)*85,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})
      }
    },{threshold:.07})
    document.querySelectorAll('.gallery,.section-head,article,.change,.card,.gallery-tabs button,.install,.detail-copy>p,.detail-copy .actions').forEach(el=>observer.observe(el))
    document.addEventListener('astro:before-swap',()=>observer.disconnect(),{once:true})
  }
  try { setLayout(localStorage.getItem('0x2p-layout') || 'grid') } catch {}
  const scene=select('.scene')
  if(scene) {
    animateNight(scene.querySelector('canvas')!)
    const motion=matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)')
    const light=select('.starlight')!
    scene.parentElement!.onpointermove=e=>{
      if(!motion.matches) return
      const box=scene.getBoundingClientRect()
      const x=arabic()?e.clientX:box.right-e.clientX
      light.style.transform='translate3d('+x+'px,'+(e.clientY-box.top)+'px,0)'
    }
  }
})
