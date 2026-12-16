import { test, expect, type Page, webkit } from '@playwright/test'
import { existsSync } from 'node:fs'

// Mount only the production assets under /demo/. An absolute asset URL or
// remote dependency would escape the prefix and fail the test.
async function demo(page:Page){
  const errors:string[]=[]
  const origin='http://127.0.0.1:4174'
  await page.route('**/*',async route=>{
    const url=route.request().url()
    if(url.startsWith('data:')||url.startsWith('blob:'))return route.continue()
    if(!url.startsWith(origin+'/demo/')){
      errors.push(url)
      return route.abort()
    }
    const response=await route.fetch({url:url.replace('/demo/','/')})
    if(!response.ok())errors.push(url)
    await route.fulfill({response})
  })
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:1024,height:700})
  await page.goto(origin+'/demo/')
  await expect(page.getByRole('heading',{name:'The Silent Click'})).toBeVisible()
  await page.goto(origin+'/demo/autocord/')
  await expect(page.locator('#newGame')).toBeFocused()
  const key=(k:string)=>page.keyboard.press(k)
  await key('Enter')
  for(let i=0;i<3;i++)await key('Tab')
  await key('Enter')
  await expect(page.locator('#caseNumber')).toBeVisible()
  await key('Tab')
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('327')
  await key('Enter')
  await expect(page.locator('.orderList')).toContainText('#0327')
  await page.locator('#take').press('Enter')
  await expect(page.locator('#model')).toBeFocused()
  await expect(page.locator('#motion')).toHaveAttribute('aria-pressed','false')
  await key('t')
  await expect(page.locator('#status')).toContainText('Shutter only')
  await key('Escape')
  await expect(page.locator('#resume')).toBeFocused()
  await key('Escape')
  await expect(page.locator('#desk')).toBeHidden()
  await page.evaluate(()=>document.fonts.ready)
  const metrics=await page.evaluate(()=>({
    width:document.body.scrollWidth,
    startup:Math.round(performance.getEntriesByType('navigation')[0]!.duration),
    resources:performance.getEntriesByType('resource').length,
    overflow:['service','checks','lab'].filter(id=>{
      const e=document.getElementById(id)!
      return e.scrollWidth>e.clientWidth+1
    }),
  }))
  console.log('Nested static demo',metrics)
  expect(metrics.width).toBe(1024)
  expect(metrics.overflow).toEqual([])
  expect(errors).toEqual([])
}

test('both production pages work under a static prefix with keyboard and reduced motion',async({page})=>demo(page))
test('WebKit static demo when installed',async()=>{
  test.skip(!existsSync(webkit.executablePath()),'No local Playwright WebKit executable')
  const browser=await webkit.launch()
  try{await demo(await browser.newPage())}finally{await browser.close()}
})
