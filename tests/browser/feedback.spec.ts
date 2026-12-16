import { expect, test, type Page } from '@playwright/test'

async function openCamera(page: Page) {
  for (const selector of ['.shell','#test','[data-tool=release]','.a','.b','[data-tool=hand]','.shell','[data-tool=inspect]','.link']) {
    await page.locator(selector).click()
  }
}

async function closeCamera(page: Page) {
  for (const selector of ['[data-tool=adjust]','.link','[data-tool=hand]','.well.cover','[data-tool=release]','[data-tray=fastener_a]','[data-tray=fastener_b]']) {
    await page.locator(selector).click()
  }
}

test('sound starts on interaction, produces distinct test cues and respects mute', async ({page}) => {
  // Observe the real Web Audio buffers being sent to Chrome. No microphone.
  const impacts: {duration: number, peak: number}[] = []
  await page.exposeFunction('recordCue', (duration: number,peak: number) => impacts.push({duration,peak}))
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function(...args) {
      const buffer = this.buffer!
      const peak = buffer.getChannelData(0).reduce((max,n) => Math.max(max, Math.abs(n)), 0)
      const log = window as Window & {recordCue?: (duration:number,peak:number) => void}
      log.recordCue?.(buffer.duration,peak)
      start.apply(this,args)
    }
  })
  await page.goto('/')
  const sound = page.getByRole('switch',{name:'Sound'})
  await expect(sound).toBeChecked()
  expect(impacts).toEqual([])
  await page.locator('.shell').click()
  await page.locator('#test').click()
  await expect.poll(() => impacts.length).toBe(2)
  const failed = impacts[1]!
  await sound.press('Space')
  await expect(sound).not.toBeChecked()
  await page.reload()
  await expect(sound).not.toBeChecked()
  await openCamera(page)
  await closeCamera(page)
  expect(impacts).toHaveLength(2)
  await sound.press('Enter')
  await page.keyboard.press('t')
  await expect(page.locator('#indicator')).toHaveText('Passed')
  await expect.poll(() => impacts.length).toBe(4)
  expect(impacts.at(-1)!.duration).toBeGreaterThan(failed.duration)
  for (const {peak} of impacts) {
    expect(peak).toBeGreaterThan(.01)
    expect(peak).toBeLessThan(.5)
  }
})

test('system reduced motion and unavailable audio allow full play with visual feedback', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.addInitScript(() => {
    Object.defineProperty(window,'AudioContext',{value:undefined})
    Object.defineProperty(window,'localStorage',{get() { throw new Error('storage blocked') }})
    Element.prototype.animate = () => { throw new Error('Unexpected motion') }
  })
  const errors: Error[] = []
  page.on('pageerror',e => errors.push(e))
  await page.goto('/')
  await expect(page.locator('#motion')).not.toBeChecked()
  await expect(page.locator('#sound')).toBeDisabled()
  await openCamera(page)
  await expect(page.locator('#slot')).toBeVisible()
  await expect(page.locator('#message')).toContainText('displaced')
  await closeCamera(page)
  await page.locator('#test').click()
  await expect(page.locator('#indicator')).toHaveText('Passed')
  expect(errors).toEqual([])
})

test('reversals, motion switches and restart clear in-flight pieces', async ({page}) => {
  // Hold each flight open so cleanup is exercised independently of CPU speed.
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function(...args) {
      const effect = animate.apply(this,args)
      if (this.matches('.transfer')) effect.pause()
      return effect
    }
  })
  await page.goto('/')
  const moving = page.locator('.transfer')
  const motion = page.getByRole('switch',{name:'Motion'})
  await page.locator('.shell').click()
  await page.keyboard.press('t')
  await page.keyboard.press('2')
  await page.locator('.a').click()
  await expect(moving).toHaveCount(1)
  await page.locator('[data-tray=fastener_a]').click()
  await expect(moving).toHaveCount(1)
  await expect(page.locator('#count')).toHaveText('0 / 3')
  await page.locator('.a').click()
  await page.locator('.b').click()
  await expect(moving).toHaveCount(2)
  await motion.click()
  await expect(moving).toHaveCount(0)
  await expect(page.locator('.well.token .mini').first()).toHaveCSS('opacity','1')
  await page.reload()
  await expect(motion).not.toBeChecked()
  await motion.click()
  await openCamera(page)
  await expect(moving).toHaveCount(3)
  await page.locator('#restart').click()
  await page.locator('[value=reset]').click()
  await expect(moving).toHaveCount(0)
  await expect(page.locator('#cover')).toBeVisible()
  await expect(page.locator('#count')).toHaveText('0 / 3')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(motion).not.toBeChecked()
})

for (const [width,height] of [[1024,700],[1280,720],[1440,900]] as const) {
  test(`desktop artwork and controls at ${width}×${height}`, async ({page},info) => {
    await page.setViewportSize({width,height})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto('/')
    await page.evaluate(async () => { await document.fonts.ready })
    for (const view of ['front','interior'] as const) {
      if (view === 'interior') await openCamera(page)
      await page.mouse.move(0,0)
      const problems = await page.evaluate(() => {
        const bad: string[] = []
        if (document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight)
          bad.push('viewport overflow')
        const model = document.querySelector('.model')!.getBoundingClientRect()
        const hint = document.querySelector('#hint')!.getBoundingClientRect()
        const label = document.querySelector('.view')!.getBoundingClientRect()
        if (model.bottom > hint.top + 1 || model.top < label.bottom - 1) bad.push('art overlaps labels')
        const controls = document.querySelectorAll<HTMLElement>('button:enabled, h1, h2, #message, blockquote')
        for (const control of controls) {
          const {left,top,right,bottom,width,height} = control.getBoundingClientRect()
          if (!width || !height) continue
          if (left < 0 || top < 0 || right > innerWidth || bottom > innerHeight)
            bad.push(control.outerHTML.slice(0,80))
          if (control.matches('button') && !control.contains(document.elementFromPoint(left+width/2,top+height/2)))
            bad.push('obstructed ' + control.outerHTML.slice(0,80))
        }
        return bad
      })
      expect(problems).toEqual([])
      if (view === 'front') {
        await expect(page.locator('#cover')).toBeVisible()
        await expect(page.locator('#interior')).toBeHidden()
      } else {
        await expect(page.locator('#cover')).toBeHidden()
        await expect(page.locator('#slot')).toBeVisible()
        await expect(page.locator('.well .mini:visible')).toHaveCount(3)
        const tile = await page.locator('#link-piece').boundingBox()
        const slot = await page.locator('#slot').boundingBox()
        expect(tile!.y).toBeLessThan(slot!.y)
      }
      const path = info.outputPath(`${view}-${width}.png`)
      await page.screenshot({path})
      await info.attach(view,{path,contentType:'image/png'})
    }
  })
}
