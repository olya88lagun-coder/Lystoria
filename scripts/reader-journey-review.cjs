const { chromium }=require("playwright-core")
const assert=require("node:assert/strict")
const base="https://lystoria.ru"
const ids=["eugene-onegin","dead-souls","crime-and-punishment","anna-karenina","master-and-margarita"]
const query=["Онегин","Чичиков","Раскольников","Стива","Фагот"]
const coverage=["Восемь глав · 32 сцены","Первый том, 11 глав · 24 сцены по мере чтения","Шесть частей и эпилог · 41 глава","Восемь частей · 239 глав","Две части · 32 главы и эпилог"]
async function test(browser,width,height,saved){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<768,hasTouch:width<768,reducedMotion:"reduce"})
  const full=height===844||height===900
  const bad=[];page.on("response",r=>{if(r.status()>=400&&r.url().startsWith(base+"/api/"))bad.push([r.status(),r.url().split("?")[0]])})
  page.setDefaultTimeout(12500)
  await page.route(/https:\/\/([^/]+\.)?yandex\.(ru|com|net)\//,r=>r.abort())
  if(saved)await page.addInitScript(ids=>{
    if(!localStorage.getItem('echo-state-v2'))localStorage.setItem('echo-state-v2',JSON.stringify({progress:Object.fromEntries(ids.map(workId=>[workId,{workId,status:'in_progress',bookmark:{kind:"chapter",index:3,label:"Глава 3"}}]))}))
  },ids)
  page.on('pageerror',e=>console.log('BROWSER',e.message.slice(0,160)))
  const visit=async path=>{let r=await page.goto(base+path+'#lystoria-qa',{waitUntil:"domcontentloaded",timeout:16000});if(r)assert.equal(r.status(),200)}
  const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow")
  const snap=async name=>{
    const data=await page.screenshot({type:"jpeg",quality:51,animations:"disabled"})
    const lines=data.toString("base64").match(/.{1,3000}/g)
    lines.forEach(line=>console.log("FRAME "+name+width+" "+line))
  }
  const bounds=async el=>el.evaluate(e=>{const b=e.getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]})
  const cover=page.locator("#reading-cover")
  const first=cover.locator(".school-cover-links a").first(),cast=cover.locator(".school-cover-links a").last()
  const pair=cover.locator(".school-cover-pair")
  const primary=cover.locator("header > div > button").first()
  const waitCover=async()=>{
    await first.waitFor()
    if(saved)await primary.filter({hasText:"Продолжить"}).waitFor()
    else await pair.waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await fits()
  }
  for(const [k,id] of ids.entries())try{
    const work="/work/"+id, people='/catalog/books/'+id+'/characters',lesson='/catalog/books/school/'+id
    const checkMark=async()=>assert.equal(await page.evaluate(id=>JSON.parse(localStorage.getItem("echo-state-v2"))?.progress?.[id]?.bookmark?.index??0,id),saved?3:0)
    await page.waitForTimeout(16000)
    await visit(work)
    await waitCover()
    await page.waitForLoadState('load');await page.waitForTimeout(550)
    const size=await cover.locator(".school-cover-links a").evaluateAll(els=>els.map(el=>{let b=el.getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom),Math.round(b.width),Math.round(b.height)]}))
    console.log("POSITION",width,saved,id,JSON.stringify(size),saved?'':(await bounds(pair)).join('-'))
    if(!saved || k===3)await snap((saved?'saved-':'')+id)
    assert.ok(size.every(a=>a[1]<=height-(width<768?67:0)), 'links outside first screen')
    assert.equal(size[0][0],size[1][0])
    assert.equal(size.length,2)
    assert.ok(size.every(a=>a[3]>=44))
    assert.equal(await first.getAttribute('href'),lesson)
    assert.equal(await cast.getAttribute('href'),people)
    if(saved){
      assert.equal(await pair.count(),0)
      const mark=cover.locator("header > div > span").first()
      assert.ok((await bounds(mark))[1]<=size[0][0])
    }
    await checkMark()
    if(!saved&&full){
      const hash=(await pair.getAttribute("href")).split('#')[1]
      await pair.click()
      await page.locator('#'+hash).waitFor()
      await page.waitForFunction(hash=>{const b=document.getElementById(hash)?.getBoundingClientRect();return b?.top>=56 && b.top<innerHeight-130},hash,{timeout:3000})
      if(width===390&&k===3)await snap('dolly')
      await page.goBack()
      await waitCover()
    }
    if(full){
      await cast.click()
      await page.locator(".cp-grid").waitFor()
      await fits()
      const input=page.locator('.cp-fields input'),sel=page.locator('.cp-tools select').last()
      if(saved){
        await page.locator(".cp-help button").click()
        assert.equal(await sel.inputValue(),'3')
        await sel.selectOption("1")
        await checkMark()
      }else{
        await input.fill(query[k])
        await page.locator(".cp-card").first().waitFor()
        await input.fill('')
      }
      await page.locator(".cp-mast a").click()
      await waitCover()
    }
    await first.click()
    const prompt=page.locator("#lesson-title")
    await prompt.waitFor()
    await page.locator(".lesson-continue").waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await fits()
    console.log("PROMPT",width,saved,id,(await bounds(prompt)).join('-'),(await bounds(page.locator(".lesson-prompt p"))).join('-'))
    if(!saved&&[0,3].includes(k))await snap('task'+k)
    assert.ok((await bounds(prompt))[1]<height-(width<768?65:0))
    assert.equal(await page.locator(".lesson-lines figure").count()>=1,true)
    assert.equal(await page.locator("textarea#lesson-answer").count(),1)
    assert.equal(await page.locator(".lesson-continue").innerText(),saved?'К моей закладке':'Начать чтение')
    assert.equal(await page.locator('.lesson-lines a[href="'+people+'"]').count(),1)
    if(full){
      await page.locator('.lesson-mast a').click()
      const fromHistory=page.locator('#history-'+id+' .origin-question a[href="'+lesson+'"]')
      await fromHistory.waitFor()
      await fits()
      if(!saved&&k===2){
        await page.locator('#history-'+id+' .origin-question').evaluate(e=>e.scrollIntoView({block:'center'}))
        await snap("author")
      }
      await fromHistory.click()
      await prompt.waitFor()
      await page.locator('.lesson-continue').waitFor()
      assert.equal(new URL(page.url()).pathname,lesson)
      await checkMark()
      console.log("HISTORY OK",width,saved,id)
      await page.locator('.lesson-task details summary').first().click()
      await page.locator('.lesson-task details[open] p').first().waitFor()
      await page.locator('.lesson-nav a[href="'+work+'"]').click()
      await waitCover()
      await checkMark()
      await first.click()
      await page.locator(".lesson-continue").click()
      await page.locator("#reading-path").waitFor()
      await checkMark()
      if(saved || k===0){
        await visit(lesson)
        await page.locator(".lesson-continue").waitFor()
        const msg='Тестовая запись к главе '+id+' '+width+' '+saved
        await page.locator('#lesson-answer').fill(msg)
        await page.locator('.lesson-actions button').click()
        const answer=page.getByRole('link',{name:'Открыть ответ'})
        await answer.waitFor()
        await answer.click()
        const note=page.locator('.note-card').filter({hasText:msg}).first()
        await note.waitFor()
        await fits()
        await checkMark()
        await page.waitForTimeout(750);const section=await bounds(note)
        console.log("DIARY",id,width,saved,section, new URL(page.url()).pathname)
        if(k===0&&!saved)await snap('diary')
        await page.reload({waitUntil:'domcontentloaded'})
        await note.waitFor()
        await checkMark()
        console.log("RETURN",id,width,saved,await bounds(note))
      }
    }
    console.log('OK ROUTE',width,saved,id)
  }catch(e){console.log('ERR',width,saved,id,page.url(),e.stack.slice(0,525));process.exitCode=1;if(full&&k===0)await snap('err'+saved); if(k===1 && !full)break}
  if(full&&!saved){
    for(const filters of ['ready=1','level=world','ready=1&level=world']){
      await visit('/catalog/books?'+filters)
      await page.waitForLoadState("load")
      await fits()
      for(const [k,id] of ids.entries()){
        const tile=page.locator('article').filter({has:page.locator('h3 a[href="/work/'+id+'"]')}).first()
        assert.equal((await tile.locator('.tile-readiness').innerText()).trim(),'Мир создан')
        if(filters.includes('&')){
          const open=tile.locator('.tile-facts button')
          await open.click()
          if(!(await tile.locator('dialog[open]').count()))await open.click()
          await tile.locator('dialog[open]').waitFor()
          const count=await tile.locator('dialog a[href$="/characters"]').count()
          const scope=await tile.locator('dialog .sheet-coverage').textContent()
          console.log("SHEET",width,id,scope,count)
          assert.equal(scope,coverage[k]);assert.equal(count,1)
          await page.keyboard.press('Escape')
        }
      }
      console.log("OK FILTER",width,filters)
    }
  }
  console.log("HTTP",width,height,saved,bad.length,JSON.stringify(bad.slice(0,4)))
  assert.equal(bad.filter(b=>b[0]===429||b[0]>=500).length,0)
  await page.close()
  if(!saved)await new Promise(r=>setTimeout(r,46000))
}
; (async()=>{
  const sha="41b7c9b4f9014177b3b7eb8e419cd36117d4875e"
  for(let k=0;k<26;k++){
    let h=await fetch(base+"/api/health",{signal:AbortSignal.timeout(12000)}).then(async r=>{const reply=await r.text();console.log('HEALTH',r.status,reply.length);return r.ok&&reply.startsWith('{')?JSON.parse(reply):{}}).catch(()=>({}))
    if(h.sha===sha){console.log("DEPLOY",h.status,h.sha);break}
    if(k===25)throw Error("Waiting for "+sha+" got "+h.sha)
    await new Promise(r=>setTimeout(r,10000))
  }
  let map=''
  for(let i=0;i<4&&!map.includes('urlset');i++)map=await fetch(base+'/sitemap.xml').then(r=>r.text()).catch(()=>'')
  for(const id of ids)assert.ok(map.includes('/catalog/books/'+id+'/characters'))
  console.log('SITEMAP OK')
  const w=Number(process.argv[2]),h=w===390?844:900
  const browser=await chromium.launch({channel:"chrome",headless:true})
  try{for(const saved of w===390?[1]:[0,1])await test(browser,w,h,saved).catch(e=>{console.log("ERR outer",w,saved,e.stack.slice(0,420));process.exitCode=1})}finally{await browser.close()}
})()