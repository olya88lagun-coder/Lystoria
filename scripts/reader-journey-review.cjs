const {chromium}=require("playwright-core"),assert=require("node:assert/strict")
const f=require(process.env.RUNNER_TEMP+"/fixtures.json")
f.access.guest=false
const base="http://127.0.0.1:4317"
const ids=["eugene-onegin","master-and-margarita","the-prestige","severance"]
const names=["Евгений Онегин","Мастер и Маргарита","Престиж","Разделение"]
async function test(browser,width,k){
  const height=width===390?844:900,id=ids[k],book=k<2,film=k===2
  let lastTarget
  const page=await browser.newPage({viewport:{width,height},isMobile:width<768,hasTouch:width<768,reducedMotion:"reduce"})
  page.setDefaultTimeout(4400)
  const q=s=>page.locator(s),click=async s=>q(s).first().click(),wait=async(ms=260)=>page.waitForTimeout(ms)
  const trace=async n=>{
    await wait()
    const values=await page.evaluate(()=>[location.search+location.hash, document.documentElement.scrollWidth,...Array.from(document.querySelectorAll("button,textarea,select,summary,[role=tab]")).filter(e=>e.getBoundingClientRect().height&&!e.closest("header.topbar")).slice(0,48).map(e=>(e.id||String(e.className).split(" ")[0]||e.localName)+":"+String(e.getAttribute('aria-label')||e.innerText||e.placeholder||'').trim().slice(0,28))])
    for(let i=0;i<values.length;i+=9)console.log("TRACE",k,n,values.slice(i,i+9).join("|"))
  }
  const snap=async n=>{let a=await page.screenshot({type:"jpeg",quality:46,animations:"disabled"});for(let line of a.toString("base64").match(/.{1,3000}/g))console.log("FRAME "+n+k+"_"+width+" "+line)}
  page.on("pageerror",e=>console.log("BROWSER",k,e.message.slice(0,165)))
  await page.route("**/*",async r=>{
    const req=r.request(),u=new URL(req.url()),p=u.pathname
    if(u.origin!==base)return r.abort()
    if(!p.startsWith("/api/"))return r.continue()
    if(/^\/api\/media\/(places|portraits|scenes|chapters|maps|artwork)\/[a-z0-9_\-\/]+\.(webp|png|jpg)$/i.test(p)){
      const path="content/media/"+p.slice(11)
      if(require("fs").existsSync(path))return r.fulfill({path})
    }
    const b=req.method()==="POST"?req.postDataJSON()||{}:{},m=b.bookmark||{}
    if(p==="/api/access")return r.fulfill({json:f.access})
    if(p==="/api/progress")return r.fulfill({json:{bookmark:m}})
    if(p==="/api/world"){const key=b.workId+(m.index||m.episode||(m.seconds===7800&&m.label==='Фильм просмотрен'?1:0)); console.log('PAYLOAD',k,key,f[key]?.depth);return r.fulfill({json:f[key]||{}})}
    if(p==="/api/ai"){lastTarget=b.discussionTarget;console.log('FOX',k,JSON.stringify(b.discussionTarget));return r.fulfill({json:{reply:"Вспомним выбранный эпизод вместе.",bookmark:m,mode:"local"}})}
    return r.continue()
  })
  try{
    await page.goto(base+"/",{timeout:18000});await wait(520)
    await q('#story-search').fill(names[k])
    await click('a[href="/work/'+id+'"]')
    await q(book?"#reading-cover":"#watch-progress").waitFor()
    await wait(500)
    if(book){
      await click("#reading-cover header > div > button")
      if(k===0){
        if(!(await q('#master-read-chapter').isVisible()))await click('button[aria-controls="master-progress-editor"]')
        await q('#master-read-chapter').selectOption("3")
        await click('#master-progress-editor .master-primary')
      }else{
        await page.getByText("Я уже читаю",{exact:true}).click()
        await q('.moon-picker select[aria-label="Глава"]').selectOption("3")
        await click('.moon-picker .moon-action')
      }
    }else if(film){
      await click('#watch-progress .film-viewing-summary button')
      await q('#watch-progress select').first().selectOption('finished')
      await click('.film-progress-editor .master-primary')
    }else{
      await click('#watch-progress .master-secondary')
      await q('.series-progress-mode-card').nth(1).click()
      await q('.series-progress-episode select').selectOption("3")
      await click('.series-progress-actions .master-primary')
    }
    await wait(600)
    const mark=async()=>await page.evaluate(id=>JSON.parse(localStorage.getItem("echo-state-v2"))?.progress?.[id]?.bookmark,id)
    console.log("MARK",k,await mark())
    assert.ok((await mark()).seconds===7800||(await mark()).index===3||(await mark()).episode===3)
    await wait(100)
    const world=book?'a[data-screen=world]':film?'#prestige-tab-world':'#series-tab-severance-world'
    const records=book?'a[data-screen=diary]':film?'#prestige-tab-records':'#series-tab-severance-records'
    await click(world)
    const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow')
    const check=async(n,fun)=>{try{await fun();await fits();console.log("PASS",k,width,n)}catch(e){console.log('ISSUE',k,width,n,page.url(),e.message.slice(0,320));await trace(n);await snap('err'+n);process.exitCode=1;await page.keyboard.press('Escape');await wait()}}
    const fox=async(trigger,kind,back)=>{
      await trigger.waitFor()
      const href=page.url()
      await trigger.click()
      const d=q('dialog[open].story-discussion')
      await d.waitFor()
      const backLink=d.locator(".discussion-return button").first()
      assert.equal((await backLink.innerText()).trim(),{character:"К герою",scene:k===3?"К серии":"К сцене",place:"К месту"}[kind])
      lastTarget=null
      await d.locator("textarea").last().fill("Что важно в этом эпизоде?")
      await d.locator(".work-ai-send").last().click()
      await d.getByText("Вспомним выбранный эпизод вместе.",{exact:false}).last().waitFor()
      assert.equal(lastTarget?.kind,kind)
      assert.ok(lastTarget.id)
      if(kind==="scene")await snap("fox")
      if(back==="history")await page.goBack()
      else if(back==="esc")await page.keyboard.press('Escape')
      else await backLink.click()
      await d.waitFor({state:"hidden"});await wait()
      assert.equal(page.url(),href)
      assert.ok(await trigger.evaluate(e=>e===document.activeElement),"lost focus at " +kind)
    }
    await wait()
    if(book){
      await check("scene",async()=>{await fox(q(".moon-invitation .moon-action:visible").first(),"scene")})
      for(const [j,kind] of ["character","place"].entries())await check(kind,async()=>{
        await click(world)
        await q('.moon-doors button:visible').nth(j).click()
        await wait()
        if(j===1&&await q('.reading-tool .school-map-pin:visible').count()>1)await q('.reading-tool .school-map-pin:visible').nth(1).click()
        const buttons=q('.reading-tool button:visible').filter({hasText:/[Лл]ис|Обсудить/})
        await fox(buttons.first(),kind,j?"esc":"history")
        await click('.reading-return')
      })
      await check("review",async()=>{
        await click('a[data-screen=path]')
        if(k===0) await page.getByRole("button",{name:"Письмо",exact:true}).click()
        let href=page.url()
        await q("#reading-path button:visible").filter({hasText:k===0?"Ключевые сцены":"Разбор главы"}).first().click()
        await click(".reading-return")
        await wait()
        assert.equal(page.url(),href)
      })
    }else if(film){
      await check("character",async()=>{
        await q('.pf-doors button').first().click()
        if(width===390)await click('button[aria-label="Следующий герой"]')
        else await q('.pf-faces button').nth(1).click()
        await fox(q(".pf-ask").first(),"character","history")
      })
      await check("place",async()=>{
        await click(world);await click('.pf-extras button');await fox(q(".prestige-place-card-action").last(),"place","esc")
      })
      await check("scene",async()=>{
        await click(world);await q(".pf-doors button").nth(1).click();await q('.pf-axis button').last().click();await q('.pf-strip button').nth(2).click()
        await fox(q(".pf-event .pf-ask"),"scene")
        await click('.pf-actions .pf-link');await q('.pf-analysis').waitFor()
        console.log('CHOICE',k,(await q(".pf-reading h3").innerText()),await q('.pf-back-scene').count())
        await click('.pf-back-scene')
        await q('.pf-event h2').filter({hasText:'Дневники'}).waitFor()
        assert.equal(await q('.pf-axis button').last().getAttribute("aria-pressed"),'true')
      })
    }else{
      await check("scene",async()=>{
        assert.equal(await q('.case-numbers button').nth(2).getAttribute('aria-pressed'),'true')
        assert.equal(await q('.case-numbers button').nth(3).isDisabled(),true)
        await q(".case-numbers button").nth(1).click()
        await click(".case-reading summary")
        await fox(q('.case-actions button').first(),"scene")
        assert.equal(await q('.case-numbers button').nth(1).getAttribute('aria-pressed'),'true')
        assert.equal(await q('.case-reading[open]').count(),1)
      })
      await check("character",async()=>await fox(q(".film-character-card-action").nth(1),"character","history"))
      await check("place",async()=>{
        await page.getByRole("button",{name:"Места и события",exact:true}).click()
        await fox(q(".prestige-place-card-action").last(),"place","esc")
      })
    }
    const msg="Мысль после знакомства с историей "+k
    await check('save',async()=>{
      await click(records)
      if(k===1)await click('.moon-journal-actions .moon-action:visible')
      const area=q(k===1?'textarea[rows="4"]:visible':'textarea[aria-label="Новая мысль о произведении"]:visible').first()
      await area.fill(msg)
      const save=()=>click(k===1?'form .moon-journal-actions .moon-action:visible':'.diary-save-button:visible')
      await page.evaluate(()=>{window.initialWrite=Storage.prototype.setItem;Storage.prototype.setItem=function(key,v){if(key==="echo-state-v2")throw new DOMException("Full","QuotaExceededError");return window.initialWrite.call(this,key,v)}})
      await save()
      await page.getByText("Не удалось сохранить запись.",{exact:false}).first().waitFor()
      assert.equal(await area.inputValue(),msg)
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("echo-state-v2")).notes.length),0)
      await page.evaluate(()=>{Storage.prototype.setItem=window.initialWrite})
      await save()
      await page.waitForFunction(msg=>JSON.parse(localStorage.getItem("echo-state-v2")).notes.some(x=>x.text.includes(msg)),msg)
    })
    await check("diary",async()=>{
      await page.goto(base+"/room",{timeout:14000})
      await page.getByRole('link',{name:'К записи',exact:true}).first().click()
      const note=q('.note-card').filter({hasText:msg}).first()
      await note.waitFor()
      await wait(650)
      console.log('NOTE',k,width,page.url(),await note.evaluate(e=>[e.getBoundingClientRect().top,e.getBoundingClientRect().bottom]))
      await snap("record")
      await page.reload({timeout:12500});await note.waitFor()
    })
    await page.goto(base+"/",{timeout:14000});await wait(500)
    const resume=q('.room-resume .copper-button');console.log('RESUME',k,await resume.getAttribute("href"),await resume.innerText())
    await resume.click();await wait(820)
    await fits()
    if(book)await q("#reading-path").waitFor()
    else if(film)await q(".pf-doors").waitFor()
    else assert.equal(await q('.case-numbers button').nth(2).getAttribute("aria-pressed"),"true")
    const now=await mark()
    assert.ok(book?now.index===3:film?now.seconds===7800:now.episode===3)
    if(k>=2)console.log("INSET",k,width,await q("#watch-sections").evaluate(e=>[e.getBoundingClientRect().top,document.querySelector('.story-header')?.getBoundingClientRect().bottom]))
    await snap('resume')
    const setBook=async n=>{
      if(k===0){
        await click('button[aria-controls="master-progress-editor"]')
        await q('#master-read-chapter').selectOption(String(n))
        await click('#master-progress-editor .master-primary')
      }else{
        await page.getByRole('button',{name:"Изменить главу",exact:true}).first().click()
        await q('.moon-picker select[aria-label="Часть"]').selectOption(n===33?"33":"1")
        await q('.moon-picker select[aria-label="Глава"]').selectOption(String(n))
        await click('.moon-picker .moon-action')
      }
      await wait(500)
      assert.equal((await mark()).index,n)
    }
    if(book){
      const end=k===0?8:33
      await setBook(end)
      await page.goto(base+"/",{timeout:15000})
      await q('.room-resume .copper-button').filter({hasText:"Обсудить финал"}).waitFor()
      await snap("end")
      await q('.landing-secondary').filter({hasText:"Вернуться к главе"}).first().click()
      await q("#reading-path").waitFor()
      await wait(420)
      assert.equal((await mark()).index,end)
      await setBook(1)
      await click('a[data-screen=world]')
      await q('.moon-invitation .moon-action:visible').first().click()
      const d=q('dialog[open].story-discussion')
      await d.locator("textarea").last().fill("Какая сцена открывает книгу?")
      await d.locator(".work-ai-send").last().click()
      await d.getByText("Вспомним выбранный эпизод вместе.",{exact:false}).last().waitFor()
      assert.equal(lastTarget?.kind,"scene")
      if(k===1)assert.equal(lastTarget.id,"master-chapter-1")
      else assert.ok(f[id+1].oneginScenes.some(scene=>scene.id===lastTarget.id))
      await page.keyboard.press("Escape")
    }else if(film){
      await click('#watch-progress .film-viewing-summary button')
      await q('#watch-progress select').first().selectOption('watching')
      await q('input[name=hours]').fill("0");await q('input[name=minutes]').fill("20")
      await click('.film-progress-editor .master-primary')
      await wait(650)
      assert.equal((await mark()).seconds,1200)
      await page.getByText("Сначала досмотрите фильм",{exact:true}).first().waitFor()
      assert.equal(await q('.pf-doors,.pf-timeline,.pf-analysis').count(),0)
      await page.goto(base+"/",{timeout:15000})
      assert.equal(await q('.room-resume .copper-button').getAttribute("href"),"/work/the-prestige#watch-progress")
      await q('.room-resume .copper-button').click();await q('#watch-progress').waitFor();await wait(400);await snap("end")
    }else{
      await click('#watch-progress .film-viewing-summary .master-secondary')
      await q('.series-progress-season-tab').last().click()
      await q('.series-progress-mode-card').nth(2).click()
      await click('.series-progress-actions .master-primary')
      await wait(520)
      assert.equal((await mark()).season,2)
      assert.equal((await mark()).episode,10)
      await page.reload({timeout:14000})
      await q('.case-file').waitFor()
      await wait(510)
      await snap("end")
      assert.equal(await q('.case-numbers button').nth(9).getAttribute("aria-pressed"),"true")
      await click('#watch-progress .film-viewing-summary .master-secondary')
      await q('.series-progress-season-tab').first().click()
      await q('.series-progress-mode-card').nth(1).click()
      await q('.series-progress-episode select').selectOption("1")
      await click('.series-progress-actions .master-primary')
      await wait(600)
      assert.equal((await mark()).episode,1)
      assert.equal((await mark()).season,1)
      assert.ok(await q('.case-numbers button').nth(1).isDisabled())
    }
    console.log("ENDPOINT",k,width,await mark())
    await page.goto(base+"/diary",{timeout:15000})
    const card=q(".note-card").filter({hasText:msg}).first()
    await card.getByText("Изменить запись",{exact:true}).click()
    await q(".note-card textarea").first().fill(msg+" дополнение")
    await click(".note-card button[type=submit]")
    await card.getByText("В корзину",{exact:true}).click()
    await q(".notes-views button").last().click()
    await q(".note-card button").filter({hasText:"Восстановить запись"}).first().click()
    await q(".notes-views button").first().click()
    await q(".note-card").filter({hasText:"дополнение"}).first().waitFor()
    await fits()
    console.log("RECOVER",width,k)
    console.log("DONE",k,page.url(),await mark())
  }catch(e){console.log("ERR",k,page.url(),e.stack.slice(0,430));await trace("error");await snap("err");process.exitCode=1}finally{await page.close()}
}
async function extra(browser,width){
  const height=width===390?844:900
  const page=await browser.newPage({viewport:{width,height},isMobile:width<768,hasTouch:width<768,reducedMotion:"reduce"})
  const q=s=>page.locator(s)
  page.setDefaultTimeout(5300)
  page.on("response",res=>{if(res.status()>=400&&/api\/(world|progress|access)/.test(res.url())){console.log("APIERR",res.status(),res.url());process.exitCode=1}})
  await page.route("**/api/world", async r=>{await new Promise(ok=>setTimeout(ok,700));await r.continue().catch(()=>{})})
  await page.route(/https:\/\/([^/]+\.)?yandex\.(ru|com|net)\//,r=>r.abort())
  const go=async path=>{await page.goto(base+path,{timeout:14500});await page.waitForTimeout(470)}
  const snap=async n=>{let a=await page.screenshot({type:"jpeg",quality:44,animations:"disabled"});for(let line of a.toString("base64").match(/.{1,3000}/g))console.log("FRAME "+n+"_"+width+" "+line)}
  try{
    for(let id of ["eugene-onegin","anna-karenina","crime-and-punishment","dead-souls","master-and-margarita"])try{
      if(id!=="eugene-onegin")await page.evaluate(id=>{
        const state=JSON.parse(localStorage.getItem("echo-state-v2"))
        state.progress[id]={workId:id,status:"in_progress",bookmark:{kind:"chapter",index:3,label:"Глава 3"}}
        localStorage.setItem("echo-state-v2",JSON.stringify(state))
      },id)
      await go('/catalog/books/school/'+id)
      const msg="Личная запись о начале "+id
      await q('#lesson-answer').fill(msg)
      await q('.lesson-actions button').click()
      await page.getByRole('link',{name:'Открыть ответ'}).waitFor()
      if(id==="eugene-onegin"){
        await go("/")
        assert.ok(!(await q("body").innerText()).includes(msg))
        await q("a.fox-reminder").filter({hasText:"К моему ответу"}).click()
      }else await page.getByRole('link',{name:'Открыть ответ'}).click()
      const note=q('.note-card').filter({hasText:msg}).first()
      await note.waitFor();await page.waitForTimeout(1450)
      const rect=await note.evaluate(e=>[e.getBoundingClientRect().top,e.getBoundingClientRect().bottom,e===document.activeElement])
      console.log('SLOW',id,width,rect)
      if(id==="anna-karenina"||id==="crime-and-punishment")await snap(id)
      assert.ok(rect[0]>117&&rect[1]<height-(width===390?65:0),'outside viewport')
      assert.ok(rect[2],'lost focus')
      const pos=await page.evaluate(id=>JSON.parse(localStorage.getItem("echo-state-v2")).progress[id]?.bookmark.index||0,id)
      assert.equal(pos,id==="eugene-onegin"?0:3)
      await note.getByRole("link",{name:"К вопросу"}).click()
      await q('#lesson-answer').waitFor()
    }catch(e){console.log("ISSUE slow",width,id,e.message.slice(0,210));process.exitCode=1}
    for(let [k,id] of ids.entries()){
      let kind=k<2?"books":k===2?"films":"series"
      if(k>1){
        await go('/work/'+id+'?tab=world')
        await page.getByText("Нужен доступ к миру",{exact:true}).first().waitFor()
        assert.equal(await q(".pf-doors,.case-file").count(),0)
        await q("#watch-progress .film-viewing-summary .master-secondary").click()
        const login=page.getByRole('button',{name:"Войти, чтобы сохранить"})
        await snap('login-'+id)
        await login.click()
        await q('dialog.signin-modal[open]').waitFor()
        await page.keyboard.press('Escape');await q('dialog.signin-modal').waitFor({state:"hidden"})
        assert.equal(await q('.pf-doors,.case-file').count(),0)
        console.log('GATE',width,id)
      }
      for(const filter of ['ready=1','level=world','ready=1&level=world']){
        await go('/catalog/'+kind+'?'+filter)
        const tile=q('article').filter({has:q('h3 a[href="/work/'+id+'"]')}).first()
        assert.equal((await tile.locator('.tile-readiness').innerText()).trim(),'Мир создан')
        if(filter.includes("&")){
          await tile.locator('.tile-facts button').click()
          await tile.locator('dialog[open]').waitFor()
          const scope=await tile.locator('dialog .sheet-coverage').innerText()
          console.log("CATALOG",id,width,scope)
          assert.equal(scope,["Восемь глав · 32 сцены","Две части · 32 главы и эпилог","Вводная часть до просмотра · полный разбор после фильма","Сезоны 1–2 · 19 серий · тест после финала сезона"][k])
          await page.keyboard.press("Escape")
        }
      }
    }
  }catch(e){console.log("ISSUE guest",width,page.url(),e.message.slice(0,280));await snap("guest");process.exitCode=1}finally{await page.close()}
}
;(async()=>{let b=await chromium.launch({channel:"chrome",headless:true});try{for(let width of [390,1366])for(let k=0;k<4;k+=2)await Promise.all([test(b,width,k),test(b,width,k+1)])}finally{await b.close()}})()
