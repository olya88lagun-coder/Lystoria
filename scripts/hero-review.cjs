const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const id='hero-of-our-time', url='http://127.0.0.1:4318', work=url+'/work/'+id
async function test(browser,w){
 const ctx=await browser.newContext({viewport:{width:w,height:w===390?844:900},isMobile:w<700,hasTouch:w<700,locale:'ru-RU'})
 const p=await ctx.newPage()
 p.setDefaultTimeout(14000)
 p.setDefaultNavigationTimeout(90000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,180)))
 p.on('response',r=>{if(r.status()>=400) console.log('HTTP',w,r.status(),r.url().slice(0,120))})
 let stage='cover'
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first()
 const c=async name=>{stage=String(name);await btn(name).click()}
 const see=async (text)=>{stage=String(text);await p.getByText(text,{exact:false}).first().waitFor()}
 const nav=async path=>{stage=path;const r=await p.goto(url+path,{waitUntil:'domcontentloaded'});assert.equal(r.status(),200)}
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
 try{
   await nav('/work/'+id);await btn('Начать путь').waitFor();await check('cover',true)
   await c('Начать путь');await see('Предисловие прочитано');await check('entry')
   await c('Предисловие прочитано');await see('Чей портрет');await check('first')
   await move(6);await see('Стакан у источника');await check('path',true)
   await c(/Печорин остужает/);await see('Княжна помогает Грушницкому')
   await p.getByLabel('Моя мысль',{exact:true}).fill('Мой пример у источника')
   await c('Сохранить мысль');await see('Сохранено в дневнике')
   await c('Дневник');await see('Мой пример у источника');await p.reload();await see('Мой пример у источника');await check('diary')
   await c('Мой путь');await c(/Княжна Мери ↗/);await see('Детали портрета');await check('person',w===390)
   await c('Вернуться к сцене');await c(/Пятигорск на карте/);await see('Обсудить место');await check('map')
   await c('Вернуться к сцене');await c('Обсудить сцену с Лисом');await see('Стакан у источника');await check('fox')
   await c('Вернуться к сцене');await c('Кто это видел?');await see('Сравнить с разбором');await check('voices')
   await c('Мой путь');await move(25);await see('Сомнение и поступок');await check('end')
   await c('Мир книги');await see('Герои и связи');await check('world',w===390)
   await c(/^Карта/);await c('7. Казачья станица');await check('atlas',w===1366)
   await c('Мир книги');await c(/^События и словарь/);await see('Время Печорина')
   await p.getByText('Словарь · 20').click();await p.getByLabel('Поиск по словарю').fill('Повествователь');await check('glossary')
   await c('Мир книги');await c(/^Галерея/);await p.locator('figure').first().waitFor();assert.equal(await p.locator('article figure').count(),33);await check('gallery')
   await c('Мир книги');await c(/^К уроку/);await see('Проверить понимание');await check('study',w===390)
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
   await nav('/catalog/books/'+id+'/characters?chapter=25');await see('Печорин и его окружение')
   await p.getByLabel('Найти героя').fill('Вулич');await see('Поручик Вулич');await check('directory')
   await nav('/catalog/books/school/'+id);await see('Читать предисловие');await check('lesson')
   await nav('/catalog/books/authors/mikhail-lermontov');await see('Как пять повестей стали одним романом');await check('author')
   await nav('/catalog/books');await check('catalog')
   console.log('FINISHED',w,JSON.stringify(errors));assert.equal(errors.length,0)
 }catch(e){console.log('ISSUE',w,stage,String(e).slice(0,520),JSON.stringify(errors));console.log('VIEW',(await p.locator('body').innerText()).slice(-1200));process.exitCode=1}
 finally{await ctx.close()}
}
;(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true})
 try{for(let w of [1366,390]) await test(browser,w)}finally{await browser.close()}})()
