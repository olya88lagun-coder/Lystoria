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
    if(p==="/api/world"){const key=b.workId+(m.index||m.episode||(m.seconds?1:0)); console.log('PAYLOAD',k,key,f[key]?.depth);return r.fulfill({json:f[key]||{}})}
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
    await snap('path')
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
      assert.equal((await backLink.innerText()).trim(),{character:"К герою",scene:"К сцене",place:"К месту"}[kind])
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
        await trace(kind)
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
        await click('button[aria-label="Следующий герой"]')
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
      await click(k===1?'form .moon-journal-actions .moon-action:visible':'.diary-save-button:visible')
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
    await snap('resume')
    console.log("DONE",k,page.url(),await mark())
  }catch(e){console.log("ERR",k,page.url(),e.stack.slice(0,430));await trace("error");await snap("err");process.exitCode=1}finally{await page.close()}
}
;(async()=>{let b=await chromium.launch({channel:"chrome",headless:true});try{for(let k=0;k<4;k++)await test(b,390,k)}finally{await b.close()}})()
