const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const base = 'https://lystoria.ru'
const books = [['eugene-onegin',13,4,'Таня',8,'alexander-pushkin'],['dead-souls',15,12,'Ноздрев',11,'nikolai-gogol']]
async function check(browser,width) {
  const page=await browser.newPage({viewport:{width,height:width===390?844:850},isMobile:width===390,hasTouch:width===390})
  page.setDefaultTimeout(9500)
  const visit=async path=>{
    const r=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:22000})
    console.log(width,path,r.status())
    assert.equal(r.status(),200)
  }
  const snap=async name=>{
    const data=await page.screenshot({type:'jpeg',quality:55,animations:'disabled'})
    const lines=data.toString('base64').match(/.{1,3000}/g)
    lines.forEach(line=>console.log('FRAME '+name+width+' '+line))
    console.log('saved',name,width,data.length)
  }
  const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  for(const [id,count,images,q,last,author] of books){
    const path='/catalog/books/'+id+'/characters'
    try{
      await visit(path)
      await page.locator('.cp-grid').waitFor()
      await page.waitForLoadState('load');await page.evaluate(()=>document.fonts.ready)
      const cards=page.locator('.cp-card')
      assert.equal(await cards.count(),count)
      assert.equal(await page.locator('.cp-card img').count(),images)
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),base+path)
      await page.locator('.character-index img').evaluateAll(imgs=>Promise.all(imgs.map(x=>{x.loading='eager';return x.decode()})))
      await fits()
      await snap(id)
      const select=page.locator('.cp-fields select')
      if(id==='dead-souls'){
        await page.locator('.estate-route summary').click()
        assert.equal(await page.locator('.estate-route li').count(),5)
      }
      await select.selectOption(String(last))
      await page.locator('.cp-fields input').fill(q)
      await page.waitForFunction(()=>document.querySelectorAll('.cp-card').length===1)
      await cards.locator('summary').click()
      await cards.scrollIntoViewIfNeeded()
      await fits()
      await snap(id+'-card')
      await cards.locator('details button').first().click()
      await page.waitForFunction(()=>document.activeElement?.id.startsWith('portrait-'))
      assert.equal(await cards.count(),count)
      await select.selectOption('1')
      assert.ok(await cards.count()<count)
      console.log('OK guest, canonical, portraits, search, ties, back',width,id)
      if(width===1366){
        for(const route of ['/work/'+id,'/catalog/books/school/'+id,'/catalog/books/authors/'+author,...(id==='eugene-onegin'?['/together/onegin']:[])]){
          await visit(route)
          console.log('links',route,await page.locator('a[href="'+path+'"]').count())
        }
      }
    }catch(e){console.log('CHECK',width,id,e.message.slice(0,400));process.exitCode=1}
  }
  for(const filters of ['ready=1','level=world','level=world&ready=1']){
    await visit('/catalog/books?'+filters)
    await page.waitForLoadState('load')
    for(const [id] of books){
      const badge=page.locator('article').filter({has:page.locator('h3 a[href="/work/'+id+'"]')}).first().locator('.tile-readiness')
      console.log('FILTER',width,filters,id,await badge.innerText())
    }
  }
  for(const [id] of books){
    const tile=page.locator('article').filter({has:page.locator('h3 a[href="/work/'+id+'"]')}).first()
    if(await tile.count()){
      console.log('TILE',width,id,await tile.locator('.tile-readiness').textContent())
      const open=tile.locator('.tile-facts button')
      await open.click()
      if(!(await tile.locator('dialog[open]').count())) await open.click()
      await tile.locator('dialog[open]').waitFor()
      await snap(id+'-sheet')
      console.log('SHEET',await tile.locator('dialog .sheet-coverage').allTextContents(),await tile.locator('dialog .sheet-reading a').last().getAttribute('href'),await tile.locator('dialog a[href$="/characters"]').count())
      await page.keyboard.press('Escape')
    }
  }
  await page.close()
}
;(async()=>{
  const health=await fetch(base+'/api/health')
  console.log('DEPLOY',health.status,(await health.text()).slice(0,230))
  const map=await (await fetch(base+'/sitemap.xml')).text()
  console.log('SITEMAP',map.match(/https:\/\/lystoria.ru\/catalog\/books\/[\w-]+\/characters/g))
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{for(const w of [390,1366])await check(browser,w).catch(e=>{console.log(e.message);process.exitCode=1})}finally{await browser.close()}
})()
