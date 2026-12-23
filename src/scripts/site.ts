import { animateNight } from './night'
const select = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)
const button = (id: string) => select<HTMLButtonElement>(id)!
const input = (id: string) => select<HTMLInputElement>(id)!
const audio = () => select<HTMLAudioElement>('#audio')!
const arabic = () => document.documentElement.lang === 'ar'

function updatePlayer() {
  const track = audio()
  const active = !track.paused && !track.muted && track.volume>0
  const label = arabic() ? (active?'كتم الموسيقى':'تشغيل الموسيقى') : (active?'Mute music':'Play music')
  const play = button('#play')
  play.setAttribute('aria-label',label)
  play.title = label
  play.classList.toggle('playing',active)
  input('#volume').value = String(track.volume)
  input('#volume').style.setProperty('--level', track.volume*100+'%')
}

function menu(open:boolean) {
  button('#menu').setAttribute('aria-expanded',String(open))
  select('nav')!.classList.toggle('visible',open)
  if(open)select('nav [aria-current]')?.focus({preventScroll:true})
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
    const next=last || sections[1]!.getBoundingClientRect().top<innerHeight*.4
      ? links[2] : sections[0]!.getBoundingClientRect().top<innerHeight*.4 ? links[1] : links[0]
    if(current===next)return
    current.removeAttribute('aria-current')
    current=next
    current.setAttribute('aria-current',current===links[0]?'page':'location')
    reset()
  }
  const controller=new AbortController()
  const {signal}=controller
  if(sections.every(Boolean)) {
    window.addEventListener('scroll',updateSection,{passive:true,signal})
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
  if(target.closest('#menu'))menu(button('#menu').ariaExpanded!=='true')
  else menu(false)
  if(target.closest('#play')){
    const music=select('.music')!
    music.classList.remove('dismissed')
    if(event.isTrusted && matchMedia('(hover:none)').matches)music.classList.add('expanded')
    const track = audio()
    const status = select('#audio-status')!
    status.textContent=''
    if (track.volume===0) { track.volume=.12; track.muted=false }
    else track.muted=track.paused ? false : !track.muted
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
  if(event.key==='Escape' && button('#menu').ariaExpanded==='true'){
    menu(false)
    button('#menu').focus()
  }
})
document.addEventListener('input',event=>{
  const el=event.target as HTMLInputElement
  if(el.id==='volume') { audio().volume=el.valueAsNumber; audio().muted=false }
})

// Sweep the night sky away in staggered, pixel-sized steps.
function revealSite(gate: HTMLDialogElement) {
  const columns = Math.min(48, Math.ceil(innerWidth / 28))
  const frames = Array.from({length: 28}, (_, frame) => {
    const edge = Array.from({length: columns}, (_, column) => {
      const x = column / columns
      const lag = Math.abs(x - .5) * 14 + (column * 7 % 5)
      const y = Math.max(0, Math.min(100, Math.round((frame-lag)*7)))
      return `${100*x}% ${y}%,${100*(column+1)/columns}% ${y}%`
    })
    return {clipPath:`polygon(0 100%,${edge.join(',')},100% 100%)`}
  })
  gate.querySelector('.entry-menu')!.animate([
    {opacity:1}, {opacity:0,transform:'translateY(-22px) scale(1.04)'}
  ],{duration:240,fill:'forwards'})
  return gate.animate(frames,{duration:720,easing:'cubic-bezier(.42,0,.26,1)',fill:'forwards'}).finished
}

let entered = false
function entrance(){
  const gate = select<HTMLDialogElement>('#entrance')!
  document.documentElement.classList.remove('entering')
  if(entered) return
  try { if(sessionStorage.getItem('0x2p-entered')) return } catch {}
  gate.showModal()
  animateNight(gate.querySelector('canvas')!)
  function enter(music:boolean, animate:boolean){
    if(entered)return
    entered=true
    try { sessionStorage.setItem('0x2p-entered','1') } catch {}
    if(music && audio().paused) button('#play').click()
    if(animate && matchMedia('(prefers-reduced-motion:no-preference)').matches) {
      revealSite(gate).then(()=>gate.close(),()=>gate.close())
    } else gate.close()
  }
  gate.oncancel=e=>{ e.preventDefault(); enter(false,false) }
  gate.querySelectorAll<HTMLButtonElement>('[data-entry]').forEach(btn=>{
    btn.onclick=e=>enter(btn.dataset.entry==='music',e.detail>0)
  })
}

const initialized=new WeakSet<HTMLAudioElement>()
document.addEventListener('astro:page-load',()=>{
  const track=audio()
  if(!initialized.has(track)){
    initialized.add(track)
    track.volume=0.12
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
    document.querySelectorAll('.detail .gallery,.detail .section-head,.detail article,.detail .change,.install,.detail-copy>p,.detail-copy .actions').forEach(el=>observer.observe(el))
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
