import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fs from 'node:fs'
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'})
const origin=process.env.PREVIEW_URL || 'http://127.0.0.1:4328'
fs.mkdirSync('.qa',{recursive:true})
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'})
 await page.goto(origin)
 await page.click('[data-entry=quiet]')
 await page.waitForSelector('#entrance',{state:'hidden'})
 await page.waitForFunction(()=>document.querySelector('.landscape canvas').getContext('2d').getImageData(350,130,1,1).data[3]>0)
 const regions={beam:[437,75,96,145],flowers:[185,383,160,105],rays:[720,125,92,110],pollen:[280,105,120,122]}
 const sample=()=>page.evaluate(regions=>{
  const ctx=document.querySelector('.landscape canvas').getContext('2d')
  return Object.entries(regions).map(([name,r])=>[name,ctx.getImageData(...r).data.reduce((sum,c)=>sum+c,0)])
 },regions)
 const start=await sample()
 const frames=[]
 for(let i=0;i<4;i++){
   frames.push(await page.screenshot({clip:{x:135,y:74,width:243,height:198}}))
   await page.waitForTimeout(625)
 }
 const end=await sample()
 for(const [i,[name,value]] of start.entries())assert.notEqual(end[i][1],value,name)
 console.log('animation regions verified',start,end)
 await sharp({create:{width:972,height:198,channels:3,background:'#000'}}).composite(frames.map((input,i)=>({input,left:243*i,top:0}))).png().toFile('.qa/glade.png')
 await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}))
 await page.waitForTimeout(300)
 const idle=await sample()
 await page.waitForTimeout(450)
 assert.deepEqual(await sample(),idle)
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 await page.waitForTimeout(300)
 assert.notDeepEqual(await sample(),idle)
 await page.emulateMedia({reducedMotion:'reduce'})
 const still=await sample()
 await page.waitForTimeout(550)
 assert.deepEqual(await sample(),still)
 assert.equal(await page.locator('.landscape canvas').isVisible(),false)
 console.log('offscreen pause, resume, reduced motion verified')
 await page.click('[data-view=list]')
 for (const width of [1440,375,320]){
  await page.setViewportSize({width,height:900})
  await page.locator('.cards').screenshot({path:'.qa/list-'+width+'.png'})
 }
}finally{await browser.close()}
