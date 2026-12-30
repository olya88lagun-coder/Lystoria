const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto'),sharp=require('sharp')
const media={"portraits/war-and-peace/p01.webp":"589bc5f70a4906939573bfbcb904d3d29e18022d9cbd976fdfb66e1c8294de25","portraits/war-and-peace/p02.webp":"1c7c94a2e15b99e354d0dba43ab03d06844444674c6077b3278bd610c962d532","portraits/war-and-peace/p03.webp":"283c8578ab88fb45260443fee944a5213b5e15a4022b797f759fd76bc6a3474e","portraits/war-and-peace/p04.webp":"f57ad48cd90de0ce56e808e0859666d19e07d0c620aeeeae95a39176cc03a2fb","portraits/war-and-peace/p05.webp":"9b79ef8b4428b7ab724699a75c2784cf5f17ae6947440a8d6de96cd5bed9c3a8","portraits/war-and-peace/p06.webp":"5cfba4366182fd30110a9219423b4a59b492033fe2a5a1a1275f4996e4f11b56","portraits/war-and-peace/p07.webp":"6997d45ba11bbf81e5cffb1ac1b1c46d33457e7716418f186e3474c464c1a5c1","portraits/war-and-peace/p08.webp":"b6d368e97e1b4fbf8b469b1e552bb1b233ec950f3cf6daacd4523375d5d0f113","portraits/war-and-peace/p09.webp":"9266f525f4d1f29e4d6e0da577e5f0a8dfc84b7662e13487a24f540eb7a96e1d","portraits/war-and-peace/p10.webp":"db7ff8003d926ec0d80c622c04cbf21b42117381a6f79b0521d17b0841b1a034","portraits/war-and-peace/p11.webp":"943561711a3b6021f7d0e8136fa28b64056026b33f03340efe67fcd6df7d4146","portraits/war-and-peace/p12.webp":"72e14d3b7e67ed12f4e15f8d301eb430b53dbeda60b377db5fbc71c14b90a7bd","portraits/war-and-peace/p13.webp":"0ab9935804ad3ad46d4fc73e2f9e59d932bffc884beb3cc4e142ca1262cfc8b2","portraits/war-and-peace/p14.webp":"04fc4a43fe248440bcfae3f5d8c91e214bf83022d0f54b0b5a066999f4bcae46","portraits/war-and-peace/p15.webp":"1bb21c712a852b1d4f4b29f24c0f55cb064e2ec701b75ca5e7517d157149e495","portraits/war-and-peace/p16.webp":"8053eaa77226c48de271d60c8b53581a25a42a5d739e5f221543b7566f9b6403","portraits/war-and-peace/p17.webp":"b846dd01c29204a512395da4557d446942d6593afb77bf817b9efd2bf26b9768","portraits/war-and-peace/p18.webp":"d8d5600652e6f8f60869e84c748a1558b87fcaf9d4ca19e62b120ae2b7ebd26b","portraits/war-and-peace/p19.webp":"6a5c54b5ab6b9a4782ea7fc2c9fb3b5d266a99d3f50ee9c68aca1a61ddaa06e6","portraits/war-and-peace/p20.webp":"bbc27221a0064e6fc5806038b6f02f073685f50126abcf9c8a6dbafa9f19fa87","portraits/war-and-peace/p21.webp":"839bec13339a18ff07d9dc36a1f92ae544f78b38b825483f4cf37d5ceda351e0","portraits/war-and-peace/p22.webp":"53a50e1730f510a5adb57faee42fd74f2dce934f8ca692b3ed10aa928e533a56","portraits/war-and-peace/p23.webp":"3a4c449d95e41b79ee983697d01cd6ac0d7c464d36f0ff0eab8eca4e1583d4b4","portraits/war-and-peace/p24.webp":"12b8168970ad666799051dbaf222cf2ba44dc53e2dbaeaf8e0542acb393492c7","places/war-and-peace/01.webp":"7b28e5e72d3aae050fc364ed937490d429aa82e8a98cf531266888f3dbbe8866","places/war-and-peace/02.webp":"efe991bc35103b9a7fd121602c0ecca504e5f6a400c96820ed56496f418a6d8a","places/war-and-peace/03.webp":"109e1d236e976ef142eb1154d7424d49ff5a81b57cb653417210396962a3ec38","places/war-and-peace/04.webp":"21dfe045ae1a825f59d542f8ebcea1e43ed609da812b9913c11b5cdc5d9912f6","places/war-and-peace/05.webp":"1c16ec327fc473cf1871ddef30ea06b7dcfe9f560946630a97f13ffc762c29b5","places/war-and-peace/06.webp":"68803f66ab9a356646c3e1fd73cda6b8d1a15870511cc707816b976b3e5d4132","places/war-and-peace/07.webp":"ed767c6036e002ea34af6160df28c8c9c8379cf5970209e739877952f6ce55dd","places/war-and-peace/08.webp":"5b1de90af7ea16f0e2e68b33cf87321c80fda428d6d76647fca4521c843f7059","places/war-and-peace/atlas.webp":"6f76991c90d3403144a92216c5e08c74bc838a24fd73ff3f255b89833e34d2c2","brand/covers/war-and-peace.webp":"6be305dc7353d0cdf36e2e4d2c76a8193464ae36dbf2352ec12a561ed9ee2ef2","places/war-and-peace/study-1.webp":"91b2797259bf8cb27dfe9931c2cde49952ac1275d6200c00963d16446a3035d2","places/war-and-peace/study-2.webp":"8c115b877bc4f899a6f52d9112ac828647ae7c6ba1bdd27271324f7de14c9390","places/war-and-peace/study-3.webp":"71779c62369caf495ea1d712d22dd196bce0168c9bb54a1f3456201c95aa53a0","places/war-and-peace/study-4.webp":"978edb2d955c0f7227c6b21433607434e5f4d8c70dcf923c463329775465eddc","places/war-and-peace/study-5.webp":"837f96cf0417d5430346d06e90db0318cd4181bc40209595332221ca5a29b2f4","places/war-and-peace/study-6.webp":"bd278bf1c406d05e8f814a4bc655062c505946e9586381ee61daf574df0db31f","places/war-and-peace/study-7.webp":"e40135b0737928973beb74123c26b56595212ea87590379d3d6117dcc37c9389","places/war-and-peace/study-8.webp":"c97d02ed67cdec679fcd34c6edf5c5a4f37501960172dbb6f9827c5cb6aeda6c","places/war-and-peace/study-9.webp":"0eee3817916d675dc787812572625cf60805046c240267bdab4d6328c200206f","places/war-and-peace/study-10.webp":"b21b91eee1d785aa774695cecd7d767ccbc3cab95910c46d9c579595542749c7","places/war-and-peace/study-11.webp":"0bfb46adb3131a212fd677f2763abc246058bb741605c9080be38ddfa12b02fb","places/war-and-peace/study-12.webp":"88f072496a3b14666faea39509aa95fd53d0dff092ae38e77de769d5781a4513","places/war-and-peace/study-13.webp":"8fc481030b9eacb65ee1f8b66c14b6824e8d047eb443f9394be6f8b2d2bf172c","places/war-and-peace/study-14.webp":"31b7c410f2923eddd534648507e73f137b120d81daa7c4cb089e891518b3feda","places/war-and-peace/study-15.webp":"6e1cad319c34fa56463d3ba39ba6720efd662cc4930cc33badf65f6e0b1f75a0","places/war-and-peace/study-16.webp":"87cf6601815b6acd0d5db0235c7155e7fa6301da11232b4b64eac36da5ef89f2","places/war-and-peace/study-17.webp":"05ecf61d188660553076a70f3aa0d6309b2eae34a19c8dd49805165b01c59a47","places/war-and-peace/study-18.webp":"fe0d30a14c3cc9a3631c2ceef58ce4239e166b0e2c5d9640c85f938c8fa96f73","places/war-and-peace/study-19.webp":"341c4c9c9ebde16116ec216da733ffc66754f15dac4ef73e69cb6d70a2e2f90d","places/war-and-peace/study-20.webp":"eeb607268dbf3eec64a5acd52f69d01e42f349ba6c52fe8a1c17655071edae10","places/war-and-peace/study-21.webp":"4b34a20229750ac0193f8a7d816d56123d5b4aacdb138c4bb0bf9c36e63b44b3","places/war-and-peace/study-22.webp":"5ee45f1137b4b6a2fc61494f33286c1cbe330643e2bba99b66a63af20440da61","places/war-and-peace/study-23.webp":"b13c3bb5f1c73d1e171663d2706fdcd63532131b30209a472edff8716a415a2a","places/war-and-peace/study-24.webp":"910db31e7bea4ea239b0994b8b3207210d60511e94a51a0fb92f1549f7a72fd5","places/war-and-peace/study-25.webp":"7604b47797ee5d3be4f8e0fd7bfc933fb3f62f0880bbc37b313b7c645ac6916b","places/war-and-peace/study-26.webp":"18c2b2b35a4c1ea55c6a7caf74549115ffe32d1dc29be567062575c2e0067934","places/war-and-peace/study-27.webp":"4e59c35609b5d7b22e4d80be94ded7c84c548ae7e13195f3d01f6c15a578de1f","places/war-and-peace/study-28.webp":"d01341c37d69db087dfc4538113d3616d88a5b4a7fa8088d5da187abcf4e8c0a","places/war-and-peace/study-29.webp":"6439de7a7d5b58f890cca59f2beec12207e04fb297acf3135cfed54bdad68d50","places/war-and-peace/study-30.webp":"7170091b8cfd019b21d1dca89ed76280a5e7af7b55d36d00f1e5a11cc83e5300","places/war-and-peace/study-31.webp":"81f0684469e6380bc511b9d823722265fafd3c8e4312b72f11369cd8cec1dd05","places/war-and-peace/study-32.webp":"a20aad700f584701d715adee50ecb5236c0f090adf19d3383b0e371763d3f737","places/war-and-peace/study-33.webp":"59e348ac75985add0e2d0c5af1498ae45974a8afa052e5cdfa77be3f1b19bc05","places/war-and-peace/study-34.webp":"98efd1be835fdb65b1b0bfd6c733690e9a445035d0904a4de2894d12ae39db48","places/war-and-peace/study-35.webp":"a71e9043756706777dc6a3058fe53a2f6dd0514ff14613da44ff2d76361c873d","places/war-and-peace/study-36.webp":"71d08b5605dc1d07abcaa9419bd5ffc2a7cc4a61b584028dba85ea4415fec405"}
for(const [file,hash] of Object.entries(media)){
 const bytes=fs.readFileSync("content/media/"+file)
 assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"),hash,file)
}
console.log('PASS media',Object.keys(media).length)
async function frame(p,name,w){
 const pic=await sharp(await p.screenshot()).resize({width:Math.min(w,800)}).jpeg({quality:74}).toBuffer()
 for(let line of pic.toString('base64').match(/.{1,4000}/g))console.log('FRAME',name+'_'+w,line)
}
async function measure(browser){
 const ctx=await createGuest(browser,{viewport:{width:390,height:840},isMobile:true,hasTouch:true,locale:"ru-RU"})
 try{
 const p=await ctx.newPage()
 await p.addInitScript(()=>{window.loadedAt=0; new PerformanceObserver(list=>{window.loadedAt=list.getEntries().at(-1)?.startTime || 0}).observe({type:"largest-contentful-paint",buffered:true})})
 await p.goto("https://lystoria.ru/work/war-and-peace")
 const start=p.getByRole('button',{name:"Начать путь",exact:true})
 await start.waitFor()
 await p.locator('article header img').first().evaluate(el=>el.decode())
 await p.waitForTimeout(550)
 const result=await p.evaluate(()=>({lcp:Math.round(window.loadedAt),fcp:Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime??0),transferKB:Math.round([...performance.getEntriesByType("navigation"),...performance.getEntriesByType("resource")].reduce((sum,e)=>sum+e.transferSize,0)/1024)}))
 const begin=Date.now()
 await start.click()
 await p.getByRole('button',{name:'Первая глава прочитана',exact:true}).waitFor()
 console.log("MEASURE 390 cold production",result,'start-to-controls ms',Date.now()-begin)
 }finally{await ctx.close()}
}
async function test(browser,w) {
 const ctx=await createGuest(browser,{viewport:{width:w,height:w<700?840:970},isMobile:w<700,hasTouch:w<700,locale:'ru-RU'})
 const p=await ctx.newPage(), root="https://lystoria.ru",url=root+'/work/war-and-peace'
 p.setDefaultTimeout(26000)
 const errs=[]
 p.on('pageerror',e=>errs.push(e.message))
 const click=name=>p.getByRole("button",{name,exact:true}).first().click(), wait=async()=>{await p.waitForTimeout(240);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))}
 const section=p.locator('[aria-label="Вопрос к главе"]')
 const mark=async (v,part,n)=>{
  await click('Обложка');await click('Моя закладка')
  const selects=p.locator('#reading-position select')
  for(const [i,a] of [v,part,n].entries())await selects.nth(i).selectOption(String(a))
  await click('Прочитано до этой главы')
  await section.waitFor()
  await wait()
 }
 try{
 for (const filter of ['ready=1','level=world']) {
 await p.goto(root+'/catalog/books?q='+encodeURIComponent('Война и мир')+'&'+filter)
 const tile=p.locator('article.story-tile').filter({has:p.locator('a[href="/work/war-and-peace"]')})
 await tile.locator('.tile-readiness').filter({hasText:'Мир создан'}).waitFor()
 await tile.locator('.tile-scope').filter({hasText:'Четыре тома и эпилог · 361 глава'}).waitFor()
 await wait()
 await tile.getByRole('button',{name:/Что внутри/}).click()
 const sheet=p.getByRole('dialog')
 await sheet.getByRole('heading',{name:'Что внутри'}).waitFor()
 await sheet.getByRole('link',{name:'История создания'}).waitFor()
 const characters=sheet.getByRole('link',{name:'Герои и связи'})
 assert.equal(await characters.getAttribute('href'),'/catalog/books/war-and-peace/characters')
 if([390,1440].includes(w)&&filter==="ready=1")await frame(p,"card",w)
 if(filter==="ready=1"){
 await characters.click()
 await p.getByRole('heading',{name:/Герои «Войны и мира»/}).waitFor()
 }else{
 await p.keyboard.press('Escape')
 await tile.locator('h3 a').first().click()
 await p.waitForURL(/work\/war-and-peace/)
 }}
 console.log('PASS catalog', w)
 await p.goto(url);await wait()
 await p.getByRole('button',{name:'Начать путь'}).waitFor()
 await p.locator('article header img').first().evaluate(i=>i.decode())
 if([320,390,1440].includes(w))await frame(p,'cover',w)
 await click("Мир книги");await wait()
 await p.getByText(/После первой отметки/).waitFor()
 assert.equal(await p.getByRole('button',{name:'Герои',exact:true}).count(),0)
 await click('Обложка')
 await click("Начать путь");await click("Первая глава прочитана")
 await section.waitFor();await wait()
 const checkReading=async (phrase,shot)=>{
 const target=section.locator('details').filter({hasText:'На что обратил внимание Лис'})
 await target.locator("summary").click()
 await target.getByText(phrase,{exact:false}).waitFor()
 await target.evaluate(el=>el.scrollIntoView({block:'center'}))
 await wait()
 if([320,390,1440].includes(w)&&shot)await frame(p,shot,w)
 await target.locator("summary").click()
 }
 await checkReading("Переставьте приветствие","commentary")
 const scenes=p.getByRole('group',{name:"Эпизоды главы"})
 const thought=section.locator('textarea')
 await scenes.locator('button').last().click()
 await section.getByRole('heading',{name:/Что вы услышали в словах князя/}).waitFor()
 await scenes.evaluate(el=>window.scrollTo({top:scrollY+el.getBoundingClientRect().top-90,behavior:"instant"}));await wait()
 if([320,390,1440].includes(w))await frame(p,"scene",w)
 await click('У меня другой ответ')
 await thought.fill("Расчёт князя")
 await scenes.locator('button').first().click()
 await click('У меня другой ответ')
 assert.equal(await thought.inputValue(),"")
 await scenes.locator('button').last().click()
 await thought.waitFor()
 assert.equal(await thought.inputValue(),"Расчёт князя")
 await click("Сохранить в дневник")
 await click("К записям")
 await p.locator('summary').filter({hasText:"Князь Василий Курагин"}).click()
 await p.getByText(/Расчёт князя/).first().waitFor()
 await click("Мой путь")
 await scenes.locator('button').first().click()
 const start=await section.locator("h3").innerText()
 await section.locator('[role=group] button').first().click()
 const field=section.locator('textarea')
 const choice=await field.inputValue()
 assert(choice.length>3)
 await p.reload();await field.waitFor();assert.equal(await field.inputValue(),choice)
 await click('У меня другой ответ');await field.fill('Моя первая мысль')
 await p.reload();await field.waitFor();assert.equal(await field.inputValue(),'Моя первая мысль')
 await click("Сохранить в дневник");await click("Отменить сохранение")
 await field.fill("Первая мысль после правки");await click("Сохранить в дневник");await click("К записям")
 await p.getByText(/Первая мысль после правки/).first().waitFor()
 await click("Мир книги");await wait()
 if([390,1440].includes(w))await frame(p,'world',w)
 await click("Карта");await wait()
 assert.equal(await p.getByRole("button",{name:"6. Бородино"}).count(),0)
 await click('Мир книги');await click('Лис');await wait()
 await p.getByRole('heading',{name:"Разговор с Лисом"}).waitFor()
 await p.locator('summary').filter({hasText:'Подсказка без входа'}).click()
 await p.getByText("Сверить с текстом",{exact:true}).first().waitFor()
 await click('Мир книги');await click('К уроку');await wait()
 await p.getByRole('heading',{name:'Проверить себя'}).waitFor()
 const lesson=p.getByRole('link',{name:/Два отрывка из первой главы/})
 await lesson.waitFor()


 assert.equal(await p.getByRole('heading',{name:'К уроку',exact:true}).count(),1)
 assert.equal(await p.locator('h2:visible').filter({hasText:'Проверить себя'}).count(),1)
 assert.equal(await p.locator('h2:visible').filter({hasText:'Мастерская сочинения'}).count(),1)
 await wait()
 if([320,390,1440].includes(w))await frame(p,'lesson',w)
 const q=p.locator('summary').filter({hasText:'Как рассказчик даёт понять'})
 console.log('Question',w,await q.boundingBox())
 await q.click()
 await click("Описывает вышивку мундира")
 await p.getByText(/Попробуйте ещё раз. Мундир указывает/).waitFor()
 await click("Сравнивает князя с часами")
 await p.getByText(/Верно. Часы продолжают/).waitFor()
 await click('Пройти ещё раз')
 await q.click()
 await p.getByRole('link',{name:/К мастерской сочинения/}).click()
 const title=p.getByRole('heading',{name:'Мастерская сочинения'})
 await title.waitFor()
 await wait()
 if([1440,390].includes(w))await frame(p,"studio",w)
 console.log('Essay',w,await title.boundingBox())
 const thesis=p.getByRole('textbox',{name:'Мой тезис',exact:true})
 await thesis.fill("Василий произносит любезность, не задумываясь.")
 await click("Сохранить черновик")
 await p.getByText(/Черновик сохранён/).first().waitFor()
 console.log('PASS lesson test, essay draft',w)
 await click('Вернуться в мир книги')
 await p.getByRole('heading',{name:'Мир книги',exact:true}).waitFor()
 await wait()

 await p.goto(root+'/catalog/books/war-and-peace/characters')
 await p.getByText(/Открыто 2 из 24/).waitFor()
 await p.getByRole('button',{name:/Изменить главу/}).click()
 await p.locator('#reading-position select').nth(2).selectOption("9")
 await click('Показать героев')
 await p.getByText(/Открыто 14 из 24|Открыто 13 из 24/).first().waitFor()
 await click('Ростовы')
 await wait()
 if([390,1440].includes(w))await frame(p,'cast',w)
 await p.getByRole('button',{name:'Вера Ростова',exact:true}).click()
 await p.getByRole('dialog').getByText(/старшая дочь Ильи Андреевича/).waitFor()
 await p.keyboard.press('Escape')
 await p.goto(url+'?tab=path')
 await section.waitFor()
 assert.equal(await section.locator('h3').innerText(),start)
 assert.deepEqual(errs,[])
 console.log("PASS",w)
 }catch(e){
 console.log("FAILED",w,String(e).slice(0,580), (await p.locator("body").innerText()).slice(0,900),errs)
 await frame(p,'error',w)
 throw e
 }finally{await ctx.close()}
}
async function createGuest(browser,options){
 const ctx=await browser.newContext(options)
 await ctx.route(/https?:\/\/[^/]*(?:yandex\.|yastatic\.|metrika)/,r=>r.abort())
 return ctx
}
const root='https://lystoria.ru'
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function checkStatic(){
 const xml=await fetch(root+'/sitemap.xml',{signal:AbortSignal.timeout(25000)}).then(r=>r.text())
 for(const path of ['/catalog/books/war-and-peace/characters','/work/war-and-peace'])assert(xml.includes(path),path+' missing from sitemap')
 console.log('PASS live sitemap')
 const files=Object.entries(media)
 await Promise.all([1,2,3].map(async()=>{
 while(files.length){
 const [file,hash]=files.shift()
 for(let k=0;k<3;k++){
 try{
 const r=await fetch(root+'/api/media/'+file,{signal:AbortSignal.timeout(25000)})
 assert.equal(r.status,200,file)
 const bytes=Buffer.from(await r.arrayBuffer())
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),hash,file)
 break
 }catch(e){if(k===2)throw e;await sleep(2100)}
 }
 }
 }))
 console.log('PASS live media',Object.keys(media).length)
}
;(async()=>{
 const sha="9231e28f6814bb3476bd929814792ec836ffe427"
 for(let i=0;i<50;i++){
 const a=await fetch(root+'/api/health',{cache:'no-store',signal:AbortSignal.timeout(14000)}).then(r=>r.json()).catch(e=>{console.log('Fetch error',e.message,e.cause?.code);return null})
 console.log("LIVE",a?.sha,a?.status)
 if(a?.sha===sha && a.status==='ok')break
 if(i===49)throw Error('Release not available')
 await sleep(14000)
 }
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 await measure(browser)
 const results=await Promise.allSettled([checkStatic(),(async()=>{for(const w of [390,1440,320,768,1024]){await test(browser,w)}})()])
 for(const r of results)if(r.status==="rejected")throw r.reason
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})