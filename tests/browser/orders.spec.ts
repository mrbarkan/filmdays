import {expect,test,type Page} from '@playwright/test'

const issues=new WeakMap<Page,string[]>()
test.beforeEach(async({page})=>{
  const errors:string[]=[]
  issues.set(page,errors)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(!/^(http:\/\/127\.0\.0\.1:4174\/|data:|blob:)/.test(r.url()))errors.push(r.url())})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/autocord/')
  await expect(page.locator('#newGame')).toBeVisible()
})
test.afterEach(({page})=>{expect(issues.get(page)).toEqual([])})
function driver(page:Page){
  const id=(key:string)=>page.locator('#'+key)
  const click=async(...items:string[])=>{for(const item of items)await id(item).click()}
  const level=async(name:string)=>page.locator('[data-level="'+name+'"][aria-pressed]').click()
  const begin=async(n:number,mode:string)=>{
    await click('newGame')
    await page.locator('[data-order]').nth(n).click()
    await level(mode)
    await click('take')
    await expect(id('lab')).toHaveAttribute('data-level',mode)
  }
  const reload=async()=>{await page.reload();await click('continue')}
  return {id,click,begin,reload,level}
}

for(const [n,mode,customer,expected,faults] of [
  [0,'apprentice','Rosa','145',['optics','shutter','selector','leather','drive','focus','parallax']],
  [1,'technician','Theo','42',['optics','focus','parallax']],
  [2,'master','Mei','65',['drive','shutter']],
] as const){
  test(mode+' · receives, diagnoses, quotes, services and returns '+customer+'’s camera',async({page})=>{
    test.setTimeout(55000)
    const {id,click,begin,reload}=driver(page)
    await begin(n,mode)
    await expect(id('jobStep')).toHaveText('Inspection')
    await expect(id('readReport')).toContainText(customer)
    if(mode!=='apprentice'){
      await expect(page.locator('.prompt')).toHaveCount(0)
      await expect(id('part-lens')).toContainText('Point')
      await click('part-lens')
      if(mode==='technician'){
        await expect(id('part-lens')).toHaveText('Taking lens')
        await click('getHint','getHint')
        await expect(id('hint')).not.toBeEmpty()
      }else{
        await expect(id('part-lens')).toContainText('Point')
        await expect(id('getHint')).toBeHidden()
        await expect(id('work')).toBeHidden()
      }
    }
    await click('test','part-leather','part-lens')
    await id('handRack').fill('95')
    if(n!==2){
      await click('openInstruments','probe-focus','probe-parallax')
      if(n===0)await click('probe-selector')
      await page.keyboard.press('Escape')
    }
    await click('orderSheet','fault-winding','diagnoseOrder')
    await expect(id('deskMessage')).not.toBeEmpty()
    await click('fault-winding',...faults.map(f=>'fault-'+f),'diagnoseOrder')
    await expect(page.locator('.sum')).toContainText(expected+' credits')
    if(n===1){
      await reload()
      await expect(id('jobStep')).toHaveText('Estimate')
      await click('orderSheet')
      await expect(page.locator('.sum')).toContainText(expected+' credits')
    }
    await click('approve')
    await expect(id('deskMessage')).toContainText('approved')
    await click('repairOrder')
    if(n!==2){
      await click('choose-clean','part-lens','spot0','spot1','spot2','spot3','spot4','spot5')
      await page.keyboard.press('Escape')
    }
    if(n!==1){
      await click('choose-hand','part-leather','choose-driver','part-left','part-right','choose-hand','part-board','part-lens')
      if(n===0){
        await reload()
        await expect(id('count')).toHaveText('5 / 6')
        await expect(id('physical-lens')).toBeEnabled()
      }
      await click('test')
      await expect(id('status')).toContainText('Shutter only')
      await click('choose-clean','part-shutter')
      if(n===0)await click('choose-hand','part-detent','choose-replace','tray-detent','tray-leather','choose-hand','tray-detent')
      await click('choose-oil','part-helicoid','choose-hand','tray-lens','tray-board','choose-driver','tray-left','tray-right','choose-hand','tray-leather')
    }
    if(n!==2){
      await click('choose-adjust','part-lever')
      await id('focus').fill('0')
      await id('parallax').fill('0')
      await page.keyboard.press('Escape')
    }
    await expect(id('jobStep')).toHaveText('Test')
    await click('test')
    await expect(id('jobStep')).toHaveText('Collection')
    if(n===2)await reload()
    await click('test','returnCamera')
    await expect(id('desk')).toContainText('Camera collected')
    await expect(id('desk')).toContainText(customer)
    await expect(page.locator('.summary')).toContainText(expected)
    if(n===1)await expect(page.locator('.summary')).toContainText('Hints2')
    await click('homeDesk')
    await page.reload()
    await expect(id('continue')).toHaveCount(0)
    await click('newGame')
    await page.locator('[data-order]').nth(n).click()
    await expect(id('take')).toContainText('View receipt')
    await click('take','again','replaceSlot')
    await expect(id('jobStep')).toHaveText('Inspection')
    await expect(id('stamp')).toBeHidden()
  })
}

test('separate work in progress, practice, a loose leader and partial diagnosis persist',async({page})=>{
  const {begin,click,id,reload}=driver(page)
  await begin(0,'technician')
  await click('part-lens','orderSheet','fault-optics','backBench','mode-film','film-back','film-spool','film-load','gameMenu','toTitle')
  await begin(1,'master')
  await click('choose-clean','part-lens','spot0')
  await page.keyboard.press('Escape')
  await click('gameMenu','toTitle','sandboxGame','detach','gameMenu','toTitle')
  await reload()
  await expect(id('caseName')).toContainText('02')
  await click('part-lens')
  await expect(id('residue')).toHaveText('5 marks remaining')
  await page.keyboard.press('Escape')
  await click('gameMenu','toTitle','sandboxGame')
  await expect(id('sandCount')).toHaveText('1 / 374 out')
  await click('gameMenu','toTitle','newGame')
  await page.locator('[data-order]').first().click()
  await click('take')
  await expect(id('mode-film')).toHaveAttribute('aria-pressed','true')
  await expect(id('paperState')).toContainText('Loose leader')
  await click('mode-repair','orderSheet')
  await expect(id('fault-optics')).toBeChecked()
})

test('settings change the live scene and persist, including the workbench organizers',async({page})=>{
  const {id,click,begin}=driver(page)
  await page.setViewportSize({width:1440,height:900})
  await click('settings')
  const sample=()=>page.screenshot({clip:{x:830,y:290,width:310,height:390}})
  const before=await sample()
  await id('set-light').fill('47')
  await id('set-angle').fill('60')
  await id('set-warmth').fill('98')
  await click('set-equipment','set-sound')
  await expect.poll(async()=>(await sample()).equals(before)).toBe(false)
  await click('done')
  await page.reload()
  await click('settings')
  await expect(id('set-light')).toHaveValue('47')
  await expect(id('set-angle')).toHaveValue('60')
  await expect(id('set-warmth')).toHaveValue('98')
  await click('neutralLight','done')
  await begin(0,'apprentice')
  await expect(id('audio')).toHaveAttribute('aria-pressed','false')
  await expect(id('furniture')).toBeHidden()
  await click('equipment')
  await expect(id('furniture')).toBeVisible()
})

test('keyboard menu at 1024 × 700, damage limits, live difficulty changes and reset',async({page})=>{
  const {id,click,level}=driver(page)
  await page.setViewportSize({width:1024,height:700})
  await id('newGame').press('Enter')
  await id('take').press('Enter')
  await expect(id('guideMode')).toHaveText('Apprentice')
  expect(await page.evaluate(()=>document.body.scrollWidth)).toBe(1024)
  await page.setViewportSize({width:1280,height:720})
  await click('choose-hand','part-leather')
  const force=async(x:number,y:number)=>{
    await page.keyboard.press('x')
    await page.mouse.click(x,y)
  }
  await force(550,288)
  await expect(id('faults')).toBeHidden()
  await click('guideMode')
  await level('technician')
  await force(550,288)
  await expect(id('faults').locator('button')).toHaveCount(1)
  await force(310,236)
  await expect(id('faults').locator('button')).toHaveCount(1)
  await click('guideMode')
  await level('master')
  await force(310,236)
  await expect(id('faults').locator('button')).toHaveCount(2)
  await expect(id('count')).toHaveText('1 / 6')
  await click('reset','accept')
  await expect(id('jobStep')).toHaveText('Inspection')
  await expect(id('faults')).toBeHidden()
  await expect(id('undo')).toBeDisabled()
})

test('a storage error keeps the current session playable and visibly unsaved',async({page})=>{
  const {id,click,begin}=driver(page)
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('unavailable')}}))
  await page.reload()
  await expect(id('desk')).toContainText('Session only')
  await begin(2,'technician')
  await click('choose-hand','part-leather','mode-drive')
  await expect(id('driveCase')).toContainText('03')
  await click('mode-film')
  await expect(id('filmCase')).toContainText('03')
  await click('gameMenu','toTitle','continue','mode-repair')
  await expect(id('saveGame')).toHaveText('Session only')
  await expect(id('tray-leather')).toBeEnabled()
})

test('numbered walk-in · uncover, resume, retest, collect and take another job',async({page})=>{
  test.setTimeout(55000)
  const {click,id,reload}=driver(page)
  await page.keyboard.press('Enter')
  await page.locator('[data-order]').last().click()
  await id('caseNumber').fill('327')
  await page.keyboard.press('Enter')
  await expect(page.locator('.orderList')).toContainText('Walk-in #0327')
  await click('take','test','mode-film','film-crank')
  await expect(id('filmStatus')).toContainText('slips')
  await click('maintain-probe','film-back','maintain-seal')
  await reload()
  await expect(id('doorState')).toHaveText('Open')
  await click('maintain-winding','film-back','maintain-probe','film-crank')
  await expect(id('filmStatus')).toContainText('Advance passed')
  await click('mode-repair','choose-hand','part-leather','choose-inspect','part-left')
  await expect(id('status')).toContainText('brass')
  await click('orderSheet','fault-seal','fault-mismatch','fault-winding','diagnoseOrder')
  await expect(page.locator('.sum')).toContainText('52 credits')
  await click('approve','repairOrder','choose-driver','part-left','choose-replace','tray-left','choose-driver','tray-left','choose-hand','tray-leather')
  await expect(id('total')).toHaveText('9 / 9')
  await click('test','test','returnCamera')
  await expect(id('desk')).toContainText('9 of 9 checks passed')
  await click('moreJobs')
  await expect(id('caseNumber')).toHaveValue('328')
  await click('shuffle')
  await expect(id('caseNumber')).not.toHaveValue('328')
})

test('Master walk-in · T and a guessed list cannot bypass investigation',async({page})=>{
  const {id,click,level,reload}=driver(page)
  await click('newGame')
  await page.locator('[data-order]').last().click()
  await id('caseNumber').fill('327')
  await click('pickCase')
  await level('master')
  await click('take')
  await expect(id('checks')).toBeEmpty()
  await page.keyboard.press('t')
  await expect(id('status')).toContainText('Shutter only')
  await expect(id('lastFinding')).toContainText('on time')
  await click('orderSheet','fault-seal','fault-winding','fault-mismatch','diagnoseOrder')
  await expect(id('deskMessage')).toContainText('no supporting observation')
  await expect(id('approve')).toHaveCount(0)
  await click('backBench')
  await page.keyboard.press('i')
  await expect(id('probe-shutter')).toBeFocused()
  await click('openFilm')
  await expect(id('lightSignal')).toHaveText('—')
  await expect(id('crankSignal')).toHaveText('—')
  await click('maintain-probe','film-crank')
  await expect(id('lightSignal')).toHaveText('Light detected')
  await expect(id('crankSignal')).toHaveText('Slip')
  await reload()
  await expect(id('lightSignal')).toHaveText('Light detected')
  await click('mode-repair','orderSheet','diagnoseOrder')
  await expect(id('deskMessage')).toContainText('no supporting observation')
  await click('backBench','choose-hand','part-leather','choose-inspect','part-left','orderSheet','diagnoseOrder')
  await expect(id('approve')).toBeVisible()
})

test('instrument traces measure the actual mechanism before and after service',async({page})=>{
  const {id,begin,click}=driver(page)
  await begin(2,'technician')
  await click('openInstruments','probe-shutter')
  await expect(id('refValue')).toHaveText('144 ms')
  await expect(id('reading')).toHaveText('634 ms')
  await click('probe-drive')
  await expect(id('reading')).toHaveText('55%')
  await click('toOrder','fault-shutter','fault-drive','diagnoseOrder','approve','repairOrder')
  await click('choose-hand','part-leather','choose-driver','part-left','part-right','choose-hand','part-board','part-lens','choose-clean','part-shutter','choose-oil','part-helicoid')
  await click('openInstruments','probe-focus')
  await expect(id('probeFeedback')).toContainText('Refit')
  await expect(id('reading')).toHaveText('—')
  await click('probe-shutter')
  expect(await id('reading').innerText()).toBe(await id('refValue').innerText())
  await click('probe-drive')
  await expect(id('reading')).toHaveText('100%')
  await click('toOrder')
  await expect(page.locator('.brief')).toContainText('closes late')
  await expect(page.locator('.brief')).toContainText('binds')
})

test('one continuous focus sweep commits one save and leaves the service panel intact',async({page})=>{
  const {begin,id,reload}=driver(page)
  await begin(1,'technician')
  const result=await page.evaluate(async()=>{
    const slider=document.querySelector<HTMLInputElement>('#handRack')!
    let changes=0,writes=0
    const watcher=new MutationObserver(rows=>changes+=rows.length)
    watcher.observe(document.querySelector('#service')!,{childList:true,subtree:true})
    const save=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){if(k.endsWith('AC–02'))writes++;save.call(this,k,v)}
    try{
      for(let i=1;i<=55;i++){
        slider.value=String(i)
        slider.dispatchEvent(new Event('input',{bubbles:true}))
      }
      slider.dispatchEvent(new Event('change',{bubbles:true}))
      await Promise.resolve()
      return {changes,writes}
    }finally{watcher.disconnect();Storage.prototype.setItem=save}
  })
  expect(result.writes).toBe(1)
  expect(result.changes).toBeLessThan(70)
  await reload()
  await expect(id('handRack')).toHaveValue('55')
})

test('a magnified click inspects the taking glass despite a selected removal tool',async({page})=>{
  const {id,click,begin}=driver(page)
  await begin(1,'master')
  await click('choose-hand','openInstruments','useLoupe')
  await expect(id('stage')).toHaveAttribute('data-pointer','loupe')
  await page.mouse.click(530,427)
  await expect(id('lastFinding')).toContainText('Haze')
  await expect(id('count')).toHaveText('0 / 6')
  await page.keyboard.press('q')
  await expect(id('stage')).toHaveAttribute('data-pointer','select')
})
