import {chromium} from 'playwright'
import fs from 'node:fs'
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'})
const results=[]
try {
  for (const width of [1440,390]) for (const path of ['/','/wasla/','/muhawwil/']){
    const page=await browser.newPage({viewport:{width,height:width===390?844:900}})
    const cdp=await page.context().newCDPSession(page)
    if(width===390){
      await cdp.send('Network.enable')
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:400000,uploadThroughput:150000})
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
    }
    await page.addInitScript(()=>{
      window.cls=0
      new PerformanceObserver(list=>{
        for(const entry of list.getEntries()) if(!entry.hadRecentInput)window.cls+=entry.value
      }).observe({type:'layout-shift',buffered:true})
      new PerformanceObserver(list=>{
        window.lcp=Math.round(list.getEntries().at(-1).startTime)
      }).observe({type:'largest-contentful-paint',buffered:true})
    })
    await page.goto((process.env.PREVIEW_URL||'http://127.0.0.1:4328')+path)
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForFunction(()=>window.lcp>0,undefined,{timeout:8000})
    await page.waitForTimeout(850)
    results.push({path,width,...await page.evaluate(()=>({
      lcpMs:window.lcp,cls:+window.cls.toFixed(4),
      bytes:['navigation','resource'].flatMap(type=>performance.getEntriesByType(type)).reduce((s,e)=>s+e.transferSize,0)
    }))})
    await page.close()
  }
  console.table(results)
  fs.mkdirSync('.qa',{recursive:true})
  fs.writeFileSync('.qa/performance.json',JSON.stringify(results,null,2))
} finally { await browser.close() }
