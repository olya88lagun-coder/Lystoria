const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const id='hero-of-our-time', url='https://lystoria.ru', work=url+'/work/'+id
async function test(browser,w){
 const ctx=await browser.newContext({viewport:{width:w,height:w===390?844:900},isMobile:w<700,hasTouch:w<700,locale:'ru-RU'})
 await ctx.route(/https?:\/\/[^/]*mc\.yandex\./i, route=>route.fulfill({status:200,contentType:'application/javascript',body:''}))
 const p=await ctx.newPage()
 p.setDefaultTimeout(14000)
 p.setDefaultNavigationTimeout(90000)
 const errors=[]
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log('DIAG',w,stage,m.type(),m.text().replace(/\s+/g,' ').slice(0,690))})
 p.on('console',m=>{if(m.type()==="error"&&!(stage==="fox"&&m.text().includes("401")))errors.push(m.text().slice(0,255))})
 p.on('pageerror',e=>errors.push(e.message.slice(0,180)))
 p.on('response',r=>{if(r.status()>=400) console.log('HTTP',w,r.status(),r.url().slice(0,120))})
 let stage='cover'
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first()
 const c=async name=>{stage=String(name);await btn(name).click()}
 const see=async (text)=>{stage=String(text);await p.getByText(text,{exact:false}).first().waitFor()}
 const nav=async path=>{stage=path;const r=await p.goto(url+path,{waitUntil:'load'});assert.equal(r.status(),200);await p.waitForTimeout(1300)}
 const check=async (label,frame=false)=>{
   stage=label
   await p.waitForTimeout(350)
   const state=await p.evaluate(async()=>{
     await document.fonts.ready
     await Promise.all([...document.querySelectorAll('article img')].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})))
     return [document.documentElement.scrollWidth,window.innerWidth,[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src).slice(0,4)]
   })
   console.log('PASS',w,label,JSON.stringify(state))
   if(frame){
     const a=await p.screenshot({type:'jpeg',quality:42,animations:'disabled'})
     for(let line of a.toString('base64').match(/.{1,3300}/g)) console.log('FRAME '+label+w+' '+line)
   }
   assert.ok(state[0]<=state[1]+1,'overflow on '+label)
   assert.deepEqual(state[2],[])
 }
 async function move(n){await c('Изменить закладку');await p.locator('select[name=chapter]').selectOption(''+n);await c('Поставить закладку')}
 const attempt=async(task)=>{try{await task()}catch(e){console.log('ISSUE',w,stage,String(e).slice(0,500),JSON.stringify(errors));console.log('VIEW',(await p.locator('body').innerText()).slice(-820));process.exitCode=1}}
 try{
   await attempt(async()=>{
   await nav('/work/'+id);await btn(/Начать путь|Продолжить чтение/).waitFor();await check('cover')
   if(await btn('Продолжить чтение').isVisible()){
     await c('Моя закладка');await p.locator('select[name=chapter]').selectOption('0');await c('Поставить закладку')
   } else await c('Начать путь')
   await see('Предисловие прочитано');await check('entry')
   await c('Предисловие прочитано');await see('Чей портрет');await check('first')
   await c(/Прочитано · Бэла/);await see('Право уйти');await move(5);await see('В темноте');await c(/Прочитано · Княжна Мери/);await see('Стакан у источника');await check('path')
   await c(/Печорин остужает/);await see('Княжна помогает Грушницкому')
   await p.locator('article textarea').first().fill('Мой пример у источника')
   await c('Сохранить мысль');await see('Сохранено в дневнике')
   await c('Дневник');await p.getByText('Мой пример у источника').last().waitFor();await p.reload();await p.getByText('Мой пример у источника').last().waitFor();await check('diary')
   await c('Мой путь');await c(/Княжна Мери ↗/);await see('Детали портрета');await check('person')
   await c('Вернуться к сцене');await c(/Пятигорск на карте/);await see('Обсудить место');await check('map')
   await c('Вернуться к сцене');await c('Обсудить сцену с Лисом');await see('Стакан у источника');await check('fox')
   const result=p.waitForResponse(r=>r.request().method()==='POST'&&r.url().includes('/api/ai'),{timeout:19000}).catch(()=>null)
   await p.locator('.fox-suggestions button').first().click()
   const response=await result;assert.equal(response?.status(),401)
   assert.match((await response.json()).error,/Для этого разговора нужен вход/)
   await see('Для этого разговора нужен вход')
   console.log("GUEST_GATE",w,"expected 401 and visible sign-in notice")
   await c('Вернуться к сцене');await c('Кто это видел?');await see('Сравнить с разбором');await p.getByText("Сравнить с разбором").click()
   await p.locator('article textarea').first().fill("Вторая мысль после сравнения")
   await c("Сохранить мысль");await see('Сохранено в дневнике');await check('voices')
   await c('Мой путь');await c('Обсудить сцену с Лисом');await check('reopen')
   assert.ok((await p.locator('article').first().innerText()).includes('Для этого разговора нужен вход'))
   })
   await attempt(async()=>{
   await nav('/work/'+id+'?tab=path');await move(24);await see('Время рассказа');await c(/Прочитано · Фаталист/);await see('Сомнение и поступок');await check('end')
   await c('Мир книги');await see('Герои и связи');await check('world',true)
   await c(/^Карта/);await c('7. Казачья станица');await check('atlas')
   await c('Мир книги');await c(/^События и словарь/);await see('Время Печорина')
   await p.getByText('Словарь · 20').click();await p.getByLabel('Поиск по словарю').fill('Фатализм');await check('glossary')
   await c('Мир книги');await c(/^Галерея/);await p.locator('figure').first().waitFor();assert.equal(await p.locator('article figure').count(),33);await check('gallery')
   await c('Мир книги');await c(/^К уроку/);await see('Проверить понимание');await check('study')
   await p.getByText('Мастерская сочинения').click()
   await p.getByLabel('Что я думаю').fill('Черновик о сомнении')
   await c('Сохранить в дневнике');await see('Сохранено в дневнике')
   for(let i=1;i<=15;i++){
     stage='question'+i
     await p.locator('[aria-live=polite] button[aria-pressed=false]:enabled').last().click()
     await c(i===15?'Посмотреть результат':'Следующий вопрос')
   }
   await c('Сохранить результат');await see('Результат сохранён');await check('all15')
   await c('Мой путь');await move(2);await see('Право уйти')
   await c('Дневник');await see('Мои мысли о книге')
   assert.doesNotMatch(await p.locator('article').first().innerText(),/Мой пример у источника|Черновик о сомнении|Вулич|Весь роман/)
   await check('rollback')
   await c('Мой путь');await move(25);await see('Сомнение и поступок')
   await c('Дневник');await see('Мои мысли о книге')
   const allnotes=await p.locator('article').first().textContent()
   for(let text of ['Мой пример у источника','Вторая мысль после сравнения','Черновик о сомнении','Весь роман'])assert.ok(allnotes.includes(text),'lost '+text)
   await check('restored',w===390)
   })
   await attempt(async()=>{
   for(let filter of ['ready=1','level=world']){
     await nav('/catalog?q=Печорин&'+filter)
     const tile=p.locator('article.story-tile').filter({hasText:'Герой нашего времени'}).first()
     await tile.locator('.tile-readiness').waitFor()
     assert.match(await tile.innerText(),/Мир создан/)
     await tile.scrollIntoViewIfNeeded()
     await check('tile')
     await tile.getByRole('button',{name:/Что внутри/}).click()
     await tile.locator('dialog[open]').waitFor()
     assert.match(await tile.locator('dialog[open]').innerText(),/25 остановок/)
     await check('sheet')
   }
   })
   await attempt(async()=>{
   await nav('/catalog/books/'+id+'/characters?chapter=25');await see('Печорин и его окружение')
   await p.locator('article input[type=search]').pressSequentially('Вулич',{delay:100});await p.getByRole('heading',{name:'Поручик Вулич'}).waitFor();await check('directory')
   await c(/Печорин ↗/);await see('Офицер. Впервые')
   await p.locator('article button[aria-pressed] img').first().scrollIntoViewIfNeeded()
   await check('grid')
   await p.locator('select[name=chapter]').selectOption('2')
   await c('Показать героев')
   await p.waitForURL('**/characters?chapter=2')
   await see('В «Бэле» мы знаем Печорина')
   assert.equal(await p.locator('article button[aria-pressed] img').count(),7)
   assert.doesNotMatch(await p.locator('article').first().innerText(),/Вулич|Вернер/)
   await check('directoryRollback')
   await nav('/catalog/books/school/'+id);await see('Читать предисловие');await check('lesson')
   await p.locator('#lesson-answer').fill('Важное местоимение');await c('Сохранить в дневник');await see('Ответ сохранён в дневнике.');await p.getByRole('link',{name:'Открыть ответ'}).click();await see('Важное местоимение');await check('lessonReturn')
   await nav('/catalog/books/authors/mikhail-lermontov');await see('Как пять повестей стали одним романом');await check('author')
   })
   console.log('FINISHED',w,JSON.stringify(errors));assert.equal(errors.length,0)
 }catch(e){console.log('ISSUE',w,stage,String(e).slice(0,520),JSON.stringify(errors));console.log('VIEW',(await p.locator('body').innerText()).slice(-1200));process.exitCode=1}
 finally{await ctx.close()}
}
;(async()=>{const wanted='63ce207d2c21868f8b6ab10fea646df5a2d1dff3'
 let sha
 for (let i=0;i<45;i++){
   try{
     const state=await (await fetch(url+'/api/health',{signal:AbortSignal.timeout(11000),cache:'no-store'})).json()
     if(state.sha!==sha)console.log("HEALTH",state.status,state.sha)
     sha=state.sha
     if(sha===wanted && state.status==='ok')break
   }catch(e){console.log('HEALTH',e.message,e.cause?.code)}
   await new Promise(r=>setTimeout(r,12000))
 }
 assert.equal(sha,wanted)
 const pages=['/work/'+id,'/catalog/books/'+id+'/characters','/catalog/books/school/'+id,'/catalog/books/authors/mikhail-lermontov']
 const sitemap=await(await fetch(url+'/sitemap.xml')).text()
 for (const path of pages){
   const r=await fetch(url+path)
   const html=await r.text()
   const canon=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
   const noindex=/<meta name="robots" content="[^"]*noindex/i.test(html)
   console.log('PUBLIC',path,r.status,canon,sitemap.includes('<loc>'+url+path+'</loc>'),noindex)
   if(r.status!==200||canon!==url+path||!sitemap.includes('<loc>'+url+path+'</loc>')||noindex)process.exitCode=1
 }
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{for(let w of [1366,390]) await test(browser,w)}finally{await browser.close()}})()
