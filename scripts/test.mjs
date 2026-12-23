import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const require = createRequire(import.meta.url)
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:4328'
const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'})
const failures = []
const routes = fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('index.html')||p==='404.html').map(p=>'/'+p.replaceAll('\\','/').replace('index.html',''))
const links = new Set()
fs.mkdirSync('.qa',{recursive:true})
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  context.on('page', p=>p.on('pageerror',e=>failures.push(e.message)))
  page.on('pageerror',e=>failures.push(e.message))
  page.on('response',r=>{if(r.status()>=400 && !r.url().endsWith('404.html')) failures.push(r.status()+' '+r.url())})
  let musicRequests=0
  page.on('request',r=>{if(r.url().includes('.mp3')) musicRequests++})
  await page.goto(origin+'/')
  await page.waitForSelector('#entrance[open]')
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const entryIssues=await page.evaluate(async()=> (await window.axe.run('#entrance',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>v.id))
  assert.deepEqual(entryIssues,[])
  await page.click('[data-entry=quiet]')
  assert.equal(await page.isVisible('#entrance'),false)
  assert.equal(await page.evaluate(()=>document.querySelector('audio').paused),true)
  for (const route of routes) {
    await page.goto(origin+route)
    await page.evaluate(()=>document.fonts.ready)
    assert.equal(await page.isVisible("#entrance"),false)
    await page.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
    const checks=await page.evaluate(()=>({
      images:Array.from(document.images).filter(i=>!i.naturalWidth).map(i=>i.src),
      links:Array.from(document.links).map(i=>i.href),
      dir:document.documentElement.dir,
      lang:document.documentElement.lang,
      animations:document.getAnimations().length
    }))
    assert.equal(checks.dir,route.startsWith('/en/')?'ltr':'rtl')
    assert.equal(checks.lang,route.startsWith('/en/')?'en':'ar')
    assert.equal(checks.animations,0)
    assert.deepEqual(checks.images,[])
    for(const href of checks.links) links.add(href)
    for (const width of [320,360,390,600,760,768,820,900,1024,1280,1440,1920]) {
      await page.setViewportSize({width,height:900})
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      if(overflow>0)failures.push([route,width,overflow])
    }
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
    for(const width of [1440,390]){
      await page.setViewportSize({width,height:900})
      const issues=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
      if(issues.length) failures.push([route,width,issues])
    }
    console.log(route, 'checked')
  }
  assert.equal(musicRequests,0)
  for(const href of links){
    const u=new URL(href)
    if(u.origin!==origin)continue
    if(!routes.includes(u.pathname)) failures.push('Unknown route '+href)
    if(u.hash)assert.ok(fs.readFileSync('dist'+u.pathname+(u.pathname.endsWith('/')?'index.html':''),'utf8').includes('id="'+u.hash.slice(1)+'"'),href)
  }
  console.log(links.size,'distinct links,',musicRequests,'pre-play music requests')
  console.log('findings',JSON.stringify(failures))
  await page.goto(origin+'/')
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(()=>document.activeElement.className),'skip')
  for (const width of [390,820,1024,1440]) {
    await page.setViewportSize({width,height:900})
    const nav=await page.locator('nav').boundingBox()
    assert.ok(width<=1024 ? nav.y>790 && nav.y+nav.height<=900 : nav.y<90)
    assert.equal(await page.getByRole('navigation').getByRole('link').count(),3)
  }
  await page.setViewportSize({width:390,height:844})
  await page.click('nav a[href="/#updates"]')
  await page.waitForSelector('nav a[href="/#updates"][aria-current]')
  await page.click('nav a[href="/"]')
  await page.waitForFunction(()=>window.scrollY<12)
  await page.click('.intro .primary')
  await page.waitForURL('**/#projects')
  await page.click('[data-view=list]')
  await page.waitForSelector('.cards.rows')
  await page.reload()
  await page.waitForSelector('.cards.rows')
  await page.click('[data-view=grid]')
  await page.click('#play')
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>0.15)
  assert.equal(await page.locator('#seek,#options,#time,#mixer').count(),0)
  assert.equal(await page.locator('#volume').inputValue(),'0.12')
  await page.focus('#volume')
  await page.keyboard.press('ArrowLeft')
  const sound=()=>page.evaluate(()=>{const a=document.querySelector('audio');return [a.currentTime,a.volume,a.paused,a.duration]})
  console.log('sound',await sound())
  assert.equal((await sound())[1],.11)
  await page.keyboard.press('ArrowRight')
  assert.equal((await sound())[1],.12)
  const before=(await sound())[0]
  await page.keyboard.press('Escape')
  await page.click('.card[href="/muhawwil/"]')
  await page.waitForSelector('.gallery')
  await page.locator('[data-shot]').nth(1).click()
  assert.match(await page.getAttribute('.enlarge img','src'),/-1.webp$/)
  await page.click('.enlarge')
  await page.waitForSelector('dialog[open]')
  await page.keyboard.press('Escape')
  assert.ok(!await page.isVisible('dialog'))
  await page.click('.language')
  await page.waitForSelector('html[lang=en]')
  console.log('after navigation',await sound())
  assert.ok((await sound())[0]>=before && !(await sound())[2])
  await page.click('#play')
  assert.ok(await page.evaluate(()=>{const a=document.querySelector('audio');return a.muted && a.loop && !a.paused}))
  await page.click('#play')
  await page.evaluate(()=>{const a=document.querySelector('audio'); a.currentTime=a.duration-.22})
  await page.waitForFunction(()=>{const a=document.querySelector('audio');return a.currentTime<2 && !a.paused && !a.muted})
  await page.click('.back')
  await page.waitForSelector('.cards')
  await page.click('.card[href="/en/wasla/"]')
  await page.waitForSelector('.gallery')
  await page.goBack()
  await page.waitForSelector('.cards')
  const fresh=await context.newPage()
  await fresh.goto(origin+'/en/')
  await fresh.click('[data-entry=music]')
  await fresh.waitForFunction(()=>document.querySelector('audio').currentTime>0)
  assert.ok(await fresh.evaluate(()=>document.querySelector('audio').volume===.12 && !document.querySelector('audio').muted))
  await fresh.click('.card[href="/en/wasla/"]')
  await fresh.waitForSelector('.gallery')
  assert.ok(await fresh.evaluate(()=>!document.querySelector('#entrance').open && !document.querySelector('audio').paused))
  await fresh.close()
  console.log('interactions passed')
  assert.deepEqual(failures,[])
} finally { await browser.close() }
