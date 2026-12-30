const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const base = 'https://lystoria.ru'
const books = [['anna-karenina',20,16,'Кознышев',239,'leo-tolstoy']]
async function check(browser,width) {
  const page=await browser.newPage({viewport:{width,height:width<720?844:900},isMobile:width<720,hasTouch:width<720})
  page.setDefaultTimeout(9500)
  const visit=async path=>{
    const r=await page.goto(base+path+'#lystoria-qa',{waitUntil:'domcontentloaded',timeout:22000})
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
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),"https://lystoria.ru"+path)
      await page.locator('.character-index img').evaluateAll(imgs=>Promise.all(imgs.map(x=>{x.loading='eager';return x.decode()})))
      await fits()
      const contrast=async()=> {
        const min=await page.locator('.cp-tools label, .cp-tools input, .cp-card header h2, .cp-card header p, .cp-card > p, .cp-card summary, .cp-card details button, .cp-card details button span, .cp-card .cp-refs a,.cp-card .cp-refs span,.cp-card .cp-detail').evaluateAll(items=>{
          function luminance(s) { const rgb=s.match(/[0-9]+/g).slice(0,3).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722 }
          return Math.min(...items.map(el=>(luminance(el.closest('.cp-tools')?'245 231 202':'247 236 215')+.05)/(luminance(getComputedStyle(el).color)+.05)))
        })
        console.log('Minimum contrast',width,min)
        assert.ok(min>=4.5)
      }
      await contrast()
      if([390,1366,320].includes(width))await snap(id)
      if([1366,390].includes(width)){
        await page.locator('#portrait-anna').evaluate(el=>el.scrollIntoView({block:'start'}))
        await snap('start')
      }
      const select=page.locator('.ak-position select').first()
      const chapter=page.locator('.ak-position select').last()
      await page.locator('.ak-families summary').click()
      await page.locator('.ak-families').evaluate(el=>el.scrollIntoView({block:'start'}))
      await fits()
      if([390,1366].includes(width))await snap('families')
      await page.locator('.ak-families button').filter({hasText:'Левин'}).first().click()
      await page.waitForFunction(()=>document.activeElement?.id==='portrait-levin')
      await select.selectOption('221')
      await chapter.selectOption(String(last))
      assert.equal(await page.locator('.ak-families li').count(),8)
      await fits()
      await page.locator('.cp-fields input').fill(q)
      await page.waitForFunction(()=>document.querySelectorAll('.cp-card').length===1)
      await cards.locator('summary').click()
      await contrast()
      await cards.evaluateAll(els=>els[0].scrollIntoView({block:'start'}))
      await fits()
      if([390,1366].includes(width))await snap(id+'-card')
      await cards.locator('details button').first().click()
      await page.waitForFunction(()=>document.activeElement?.id.startsWith('portrait-'))
      assert.equal(await cards.count(),count)
      await select.selectOption('1')
      assert.equal(await cards.count(),2)
      assert.equal(await page.locator('.ak-families').count(),0)
      await select.selectOption('125')
      await chapter.selectOption('129')
      assert.ok(!(await page.locator('#portrait-levin').textContent()).includes('ЖенаЕкатерина'))
      await chapter.selectOption('130')
      assert.ok((await page.locator('#portrait-levin').textContent()).includes('ЖенаЕкатерина'))
      if(width===390||width===1366){
        await page.locator('.cp-fields input').fill('Кити Левина')
        assert.equal(await cards.count(),1)
        await page.locator('.cp-tools').evaluate(el=>el.scrollIntoView({block:'start'}))
        await snap('married')
        await chapter.selectOption('129')
        assert.equal(await cards.count(),0)
        await page.locator('.cp-count button').click()
      }
      await select.selectOption('0')
      await fits()
      assert.equal(await page.locator('.ak-families li').count(),5)
      console.log('OK guest, canonical, portraits, search, ties, back',width,id)
      if([390,1366].includes(width)){
        for(const route of ['/work/'+id,'/catalog/books/school/'+id,'/catalog/books/authors/'+author,...(id==='eugene-onegin'?['/together/onegin']:[])]){
          await visit(route)
          await page.waitForLoadState('load')
          await page.locator('a[href="'+path+'"]').first().waitFor({state:'attached'})
          await fits()
          if(route.startsWith('/work/'))await snap('cover')
          console.log('links',route,await page.locator('a[href="'+path+'"]').count())
        }
      }
    }catch(e){console.log('CHECK',width,id,e.message.slice(0,400));process.exitCode=1}
  }
  if(![390,1366].includes(width)){await page.close();return}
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
      assert.equal(await tile.locator('dialog a[href$="/characters"]').count(),1)
      assert.match((await tile.locator('dialog .sheet-coverage').allTextContents()).join(""),/239/)
      console.log('SHEET',await tile.locator('dialog .sheet-coverage').allTextContents(),await tile.locator('dialog .sheet-reading a').last().getAttribute('href'),await tile.locator('dialog a[href$="/characters"]').count())
      await page.keyboard.press('Escape')
    }
  }
  await page.close()
}
;(async()=>{
  for(let n=0;n<16;n++){
    if((await (await fetch(base+'/api/health')).text()).includes('2f25ba2'))break
    await new Promise(resolve=>setTimeout(resolve,14000))
  }
  const health=await fetch(base+'/api/health')
  console.log('DEPLOY',health.status,(await health.text()).slice(0,230))
  assert.ok((await (await fetch(base+'/api/health')).text()).includes('2f25ba2'))
  const map=await (await fetch(base+'/sitemap.xml')).text()
  console.log('SITEMAP',map.match(/https:\/\/lystoria.ru\/catalog\/books\/[\w-]+\/characters/g))
  assert.ok(map.includes('/catalog/books/anna-karenina/characters'))
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{for(const w of [390,1366])await check(browser,w).catch(e=>{console.log('ERR',w,e.message);process.exitCode=1})}finally{await browser.close()}
})()
