import type { Page } from '@playwright/test'

export async function dragHookUntilBite(page:Page,timeoutMs=90000){
  const canvas=page.locator('.pond-wrap canvas').first(),button=page.locator('.strike-button')
  const box=await canvas.boundingBox()
  if(!box)throw new Error('CANVAS_NOT_VISIBLE')
  const deadline=Date.now()+timeoutMs
  const rows=[.32,.45,.58,.7,.82]
  while(Date.now()<deadline){
    for(const row of rows){
      for(let column=2;column<=18;column++){
        const x=box.x+box.width*column/20,y=box.y+box.height*row
        await page.mouse.move(x,y,{steps:3})
        await page.mouse.down()
        await page.mouse.move(x+1,y+1,{steps:2})
        await page.mouse.up()
        for(let poll=0;poll<8;poll++){
          if(await button.isEnabled())return
          await page.waitForTimeout(100)
        }
      }
    }
  }
  throw new Error('BITE_NOT_REACHED_THROUGH_CANVAS')
}

export async function catchThroughCanvas(page:Page){
  await dragHookUntilBite(page)
  await page.waitForTimeout(180)
  await page.locator('.strike-button').click()
}

export async function tapHookUntilBite(page:Page,timeoutMs=90000){
  const canvas=page.locator('.pond-wrap canvas').first(),button=page.locator('.strike-button')
  const box=await canvas.boundingBox()
  if(!box)throw new Error('CANVAS_NOT_VISIBLE')
  const deadline=Date.now()+timeoutMs
  while(Date.now()<deadline){
    for(const row of [.32,.45,.58,.7,.82]){
      for(let column=2;column<=18;column++){
        await page.touchscreen.tap(box.x+box.width*column/20,box.y+box.height*row)
        for(let poll=0;poll<8;poll++){
          if(await button.isEnabled()){
            return
          }
          await page.waitForTimeout(100)
        }
      }
    }
  }
  throw new Error('BITE_NOT_REACHED_THROUGH_TOUCH')
}

export async function catchThroughTouch(page:Page,timeoutMs=90000){
  await tapHookUntilBite(page,timeoutMs)
  await page.waitForTimeout(180)
  await page.locator('.strike-button').tap()
}
