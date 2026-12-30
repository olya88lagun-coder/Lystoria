const {chromium}=require("playwright-core"),assert=require("node:assert/strict")
const f=require(process.env.RUNNER_TEMP+"/fixtures.json")
const base="http://127.0.0.1:4317"
const ids=["eugene-onegin","master-and-margarita","the-prestige","severance"]
const names=["Евгений Онегин","Мастер и Маргарита","Престиж","Разделение"]
async function test(browser,width,k){
  const height=width===390?844:900,id=ids[k],book=k<2,film=k===2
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
    const b=req.method()==="POST"?req.postDataJSON()||{}:{},m=b.bookmark||{}
    if(p==="/api/access")return r.fulfill({json:f.access})
    if(p==="/api/progress")return r.fulfill({json:{bookmark:m}})
    if(p==="/api/world"){const key=b.workId+(m.index||m.episode||(m.seconds?1:0)); console.log('PAYLOAD',k,key,f[key]?.depth);return r.fulfill({json:f[key]||{}})}
    if(p==="/api/ai"){console.log('FOX',k,JSON.stringify(b.discussionTarget));return r.fulfill({json:{reply:"Вспомним выбранный эпизод вместе.",bookmark:m,mode:"local"}})}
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
    await trace('path')
    await snap('path')
    const world=book?'a[data-screen=world]':film?'#prestige-tab-world':'#series-tab-severance-world'
    const records=book?'a[data-screen=diary]':film?'#prestige-tab-records':'#series-tab-severance-records'
    await click(world)
    await trace('world')
    await snap('world')
    await click(records)
    await trace('diary')
    await page.goto(base+"/",{timeout:14000});await wait(500)
    const resume=q('.room-resume .copper-button');console.log('RESUME',k,await resume.getAttribute("href"),await resume.innerText())
    await resume.click();await wait(820)
    await snap('resume')
    console.log("DONE",k,page.url(),await mark())
  }catch(e){console.log("ERR",k,page.url(),e.stack.slice(0,430));await trace("error");await snap("err");process.exitCode=1}finally{await page.close()}
}
;(async()=>{let b=await chromium.launch({channel:"chrome",headless:true});try{for(let k=0;k<4;k++)await test(b,390,k)}finally{await b.close()}})()
