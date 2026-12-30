const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const base = 'https://lystoria.ru'
const books = [['master-and-margarita',30,12,'Фагот',33,'mikhail-bulgakov']]
async function check(browser,width) {
  const page=await browser.newPage({viewport:{width,height:width<720?844:900},isMobile:width<720,hasTouch:width<720})
  page.setDefaultTimeout(9500)
  const visit=async path=>{
    let r=await page.goto(base+path+"#lystoria-qa",{waitUntil:'domcontentloaded',timeout:22000})
    if(!r)r=await page.reload({waitUntil:"domcontentloaded"})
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
        await page.locator('#portrait-ivan').evaluate(el=>el.scrollIntoView({block:'start'}))
        await snap('start')
      }
      const select=page.locator('.cp-tools select')
      const input=page.locator('.cp-fields input')
      const line=label=>page.locator('.cp-groups button').filter({hasText:label})
      await line('Ершалаим').click()
      assert.equal(await cards.count(),10)
      await fits()
      if([390,1366].includes(width)){
        await page.locator('.cp-groups').evaluate(el=>el.scrollIntoView({block:'start'}))
        await snap('jerusalem')
      }
      await input.fill(q)
      await page.locator('.cp-show-all').click()
      assert.equal(await cards.count(),1)
      await cards.locator('summary').click()
      await contrast()
      await cards.evaluateAll(els=>els[0].scrollIntoView({block:'start'}))
      if([390,1366].includes(width))await snap('fagot')
      await cards.locator('details button').first().click()
      await page.waitForFunction(()=>document.activeElement?.id.startsWith('portrait-'))
      assert.equal(await cards.count(),count)
      await select.selectOption('1')
      assert.equal(await cards.count(),5)
      assert.ok(await line('Ершалаим').isDisabled())
      await select.selectOption('2')
      await line('Ершалаим').click()
      await page.locator('#portrait-pilate summary').click()
      await page.locator('#portrait-pilate details button').filter({hasText:'Незнакомец'}).click()
      await page.waitForFunction(()=>document.activeElement?.id==='portrait-woland')
      await select.selectOption('11')
      await input.fill('Фагот')
      assert.equal(await cards.count(),0)
      await select.selectOption('12')
      assert.equal(await cards.count(),1)
      await input.fill('Маргарита')
      await select.selectOption('18')
      assert.equal(await cards.count(),0)
      await select.selectOption('19')
      assert.equal(await cards.count(),1)
      await select.selectOption('18')
      assert.equal(await cards.count(),0)
      await page.locator('.cp-count button').click()
      await select.selectOption('33')
      await page.locator('.mm-voices summary').click()
      assert.equal(await page.locator('.mm-voices li').count(),4)
      await fits()
      if([390,1366].includes(width)){
        await page.locator('.mm-voices').evaluate(el=>el.scrollIntoView({block:'start'}))
        await snap('voices')
        await page.locator('.mm-voices summary').click()
        await select.selectOption('0')
        await page.locator('.cp-grid').evaluate(el=>el.scrollIntoView({block:'start'}))
        await snap('portraits')
      }
      await page.locator('.cp-mast a').click()
      await page.locator('.moon-cover').waitFor()
      await fits()
      console.log('OK guest, canonical, portraits, search, ties, back',width,id)
      if([390,1366].includes(width)){
        for(const route of ['/work/'+id,'/catalog/books/school/'+id,'/catalog/books/authors/'+author,...(id==='eugene-onegin'?['/together/onegin']:[])]){
          await visit(route)
          await page.waitForLoadState('load')
          await page.locator('a[href="'+path+'"]').first().waitFor({state:'attached'})
          await fits()
          if(route.startsWith('/work/')){
            await page.locator('.moon-shortcuts').waitFor()
            await page.locator('.moon-action:enabled').first().waitFor();await snap('cover')
            await page.locator('.moon-shortcuts a[href="'+path+'"]').click()
            await page.locator('.cp-grid').waitFor()
            await fits()
          }
          console.log('LINK OK',width,route)
        }
      }
    }catch(e){console.log('CHECK',width,id,e.stack.slice(0,600));process.exitCode=1}
  }
  if(![390,1366].includes(width)){await page.close();return}
  for(const filters of ['ready=1','level=world','level=world&ready=1']){
    await visit('/catalog/books?'+filters)
    await page.waitForLoadState('load')
    for(const [id] of books){
      const badge=page.locator('article').filter({has:page.locator('h3 a[href="/work/'+id+'"]')}).first().locator('.tile-readiness')
      assert.equal((await badge.innerText()).trim(),'Мир создан');console.log('FILTER',width,filters,id,await badge.innerText())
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
      assert.match((await tile.locator('dialog .sheet-coverage').allTextContents()).join(""),/32 главы и эпилог/)
      console.log('SHEET',await tile.locator('dialog .sheet-coverage').allTextContents(),await tile.locator('dialog .sheet-reading a').last().getAttribute('href'),await tile.locator('dialog a[href$="/characters"]').count())
      await page.keyboard.press('Escape')
    }
  }
  for (const id of ["eugene-onegin","dead-souls","crime-and-punishment","anna-karenina","master-and-margarita"]){
    await visit('/work/'+id)
    const cover=page.locator('header[class$="-cover"]').filter({has:page.locator('h1')}).first()
    await cover.waitFor()
    await page.waitForLoadState('load')
    await page.evaluate(()=>document.fonts.ready)
    const lesson = '/catalog/books/school/'+id
    const hero = '/catalog/books/'+id+'/characters'
    const a=page.locator('a[href="'+lesson+'"]')
    const b=page.locator('a[href="'+hero+'"]')
    console.log('COVER',width,id,'lesson',await a.count(),'people',await b.count())
    if(width===390 && id!=='master-and-margarita')await snap(id)
    await b.first().click()
    await page.locator('.cp-grid').waitFor()
    const next=page.locator('a[href="'+lesson+'"]').first()
    console.log('INDIRECT',width,id,await next.count(),await next.evaluate(el=>Math.round(el.getBoundingClientRect().top)))
    await next.click()
    await page.locator('.lesson-task h2').waitFor()
    console.log("LESSON",width,id,await page.locator('.lesson-task h2').innerText())
  }
  await page.close()
}
;(async()=>{
  for (let retry=0;retry<20;retry++){
    if((await (await fetch(base+'/api/health')).text()).includes('c1b5d448c2072f1114b2f587c0645e7d8a2e21e5')) break
    await new Promise(r=>setTimeout(r,12000))
  }
  const health=await fetch(base+'/api/health')
  console.log('DEPLOY',health.status,(await health.text()).slice(0,230))
  assert.equal((await (await fetch(base+'/api/health')).json()).sha,'c1b5d448c2072f1114b2f587c0645e7d8a2e21e5')
  const map=await (await fetch(base+'/sitemap.xml')).text()
  console.log('SITEMAP',map.match(/https:\/\/lystoria.ru\/catalog\/books\/[\w-]+\/characters/g))
  assert.ok(map.includes('/catalog/books/master-and-margarita/characters'))
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{for(const w of [390,1366])await check(browser,w).catch(e=>{console.log('ERR',w,e.message);process.exitCode=1})}finally{await browser.close()}
})()
