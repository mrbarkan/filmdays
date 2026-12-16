// With npm run dev on localhost:5173, run node tests/bench-performance.mjs.
// Fresh contexts, no user saves. Frame cadence is a local diagnostic, not a CI threshold.
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'

async function measure(page){
  await page.goto('http://localhost:5173/autocord/')
  await page.click('#newGame')
  await page.locator('[data-order]').last().click()
  await page.fill('#caseNumber','327')
  await page.click('#pickCase')
  await page.click('[data-level="technician"][aria-pressed]')
  await page.click('#take')
  await page.waitForTimeout(1000)
  await page.click('#test')
  await page.waitForTimeout(800)

  return page.evaluate(async()=>{
    const canvas=document.querySelector('#model')
    const slider=document.querySelector('#handRack')
    const stats={buffer:[canvas.width,canvas.height]}
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    async function sample(move){
      const times=[]
      let t=await frame()
      for(let i=0;i<55;i++){
        move(i)
        const n=await frame()
        if(i>4)times.push(n-t)
        t=n
      }
      times.sort((a,b)=>a-b)
      return {medianMs:times[25].toFixed(1),p95Ms:times[47].toFixed(1),avgFps:Math.round(50000/times.reduce((a,b)=>a+b,0))}
    }
    stats.turn=await sample(i=>canvas.dispatchEvent(new KeyboardEvent('keydown',{
      key:i%10<5?'ArrowLeft':'ArrowRight',bubbles:true,
    })))
    let mutations=0,writes=0
    const observer=new MutationObserver(ms=>mutations+=ms.length)
    observer.observe(document.querySelector('#service'),{childList:true,subtree:true})
    const save=Storage.prototype.setItem
    Storage.prototype.setItem=function(...args){writes++;return save.call(this,...args)}
    try{
      stats.focus=await sample(i=>{
        slider.value=String(i+1)
        slider.dispatchEvent(new Event('input',{bubbles:true}))
      })
      await new Promise(resolve=>setTimeout(resolve,330))
      return {...stats,writes,mutations}
    }finally{
      observer.disconnect()
      Storage.prototype.setItem=save
    }
  })
}

const chrome=existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
const browser=await chromium.launch({channel:chrome?'chrome':undefined})
try{
  for(const deviceScaleFactor of [1,2]){
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor})
    console.log(await measure(page))
    await page.close()
  }
}finally{
  await browser.close()
}
