const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto'),sharp=require('sharp')
const hashes={"1":"91b2797259bf8cb27dfe9931c2cde49952ac1275d6200c00963d16446a3035d2","2":"8c115b877bc4f899a6f52d9112ac828647ae7c6ba1bdd27271324f7de14c9390","3":"71779c62369caf495ea1d712d22dd196bce0168c9bb54a1f3456201c95aa53a0","4":"978edb2d955c0f7227c6b21433607434e5f4d8c70dcf923c463329775465eddc","5":"837f96cf0417d5430346d06e90db0318cd4181bc40209595332221ca5a29b2f4","6":"bd278bf1c406d05e8f814a4bc655062c505946e9586381ee61daf574df0db31f","7":"e40135b0737928973beb74123c26b56595212ea87590379d3d6117dcc37c9389","8":"c97d02ed67cdec679fcd34c6edf5c5a4f37501960172dbb6f9827c5cb6aeda6c","9":"0eee3817916d675dc787812572625cf60805046c240267bdab4d6328c200206f","10":"b21b91eee1d785aa774695cecd7d767ccbc3cab95910c46d9c579595542749c7","11":"0bfb46adb3131a212fd677f2763abc246058bb741605c9080be38ddfa12b02fb","12":"88f072496a3b14666faea39509aa95fd53d0dff092ae38e77de769d5781a4513","13":"8fc481030b9eacb65ee1f8b66c14b6824e8d047eb443f9394be6f8b2d2bf172c","14":"31b7c410f2923eddd534648507e73f137b120d81daa7c4cb089e891518b3feda","15":"6e1cad319c34fa56463d3ba39ba6720efd662cc4930cc33badf65f6e0b1f75a0","16":"87cf6601815b6acd0d5db0235c7155e7fa6301da11232b4b64eac36da5ef89f2","17":"05ecf61d188660553076a70f3aa0d6309b2eae34a19c8dd49805165b01c59a47","18":"fe0d30a14c3cc9a3631c2ceef58ce4239e166b0e2c5d9640c85f938c8fa96f73","19":"341c4c9c9ebde16116ec216da733ffc66754f15dac4ef73e69cb6d70a2e2f90d","20":"eeb607268dbf3eec64a5acd52f69d01e42f349ba6c52fe8a1c17655071edae10","21":"4b34a20229750ac0193f8a7d816d56123d5b4aacdb138c4bb0bf9c36e63b44b3","22":"5ee45f1137b4b6a2fc61494f33286c1cbe330643e2bba99b66a63af20440da61","23":"b13c3bb5f1c73d1e171663d2706fdcd63532131b30209a472edff8716a415a2a","24":"910db31e7bea4ea239b0994b8b3207210d60511e94a51a0fb92f1549f7a72fd5","25":"7604b47797ee5d3be4f8e0fd7bfc933fb3f62f0880bbc37b313b7c645ac6916b","26":"18c2b2b35a4c1ea55c6a7caf74549115ffe32d1dc29be567062575c2e0067934","27":"4e59c35609b5d7b22e4d80be94ded7c84c548ae7e13195f3d01f6c15a578de1f","28":"d01341c37d69db087dfc4538113d3616d88a5b4a7fa8088d5da187abcf4e8c0a","29":"6439de7a7d5b58f890cca59f2beec12207e04fb297acf3135cfed54bdad68d50","30":"7170091b8cfd019b21d1dca89ed76280a5e7af7b55d36d00f1e5a11cc83e5300","31":"81f0684469e6380bc511b9d823722265fafd3c8e4312b72f11369cd8cec1dd05","32":"a20aad700f584701d715adee50ecb5236c0f090adf19d3383b0e371763d3f737","33":"59e348ac75985add0e2d0c5af1498ae45974a8afa052e5cdfa77be3f1b19bc05","34":"98efd1be835fdb65b1b0bfd6c733690e9a445035d0904a4de2894d12ae39db48","35":"a71e9043756706777dc6a3058fe53a2f6dd0514ff14613da44ff2d76361c873d","36":"71d08b5605dc1d07abcaa9419bd5ffc2a7cc4a61b584028dba85ea4415fec405"}
for(const [id,sum] of Object.entries(hashes)){
 const bytes=fs.readFileSync('content/media/places/war-and-peace/study-'+id+'.webp')
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),sum)
}
async function frame(p,name,w){
 const pic=await sharp(await p.screenshot()).resize({width:Math.min(w,800)}).jpeg({quality:74}).toBuffer()
 for(let line of pic.toString('base64').match(/.{1,4000}/g))console.log('FRAME',name+'_'+w,line)
}
async function test(browser,w) {
 const ctx=await browser.newContext({viewport:{width:w,height:w<700?840:970},isMobile:w<700,hasTouch:w<700,locale:'ru-RU'})
 const p=await ctx.newPage(), root="http://127.0.0.1:4317",url=root+'/work/war-and-peace'
 p.setDefaultTimeout(10000)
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
 await p.goto(url);await click("Открыть первую главу");await click("Первая глава прочитана")
 await section.waitFor();await wait()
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
 await mark(1,1,7)
 await section.locator('summary').filter({hasText:'Сопоставить'}).click()
 await section.getByText("Первая мысль после правки").waitFor()
 await mark(1,2,2)
 const img=p.locator('article figure img').first()
 await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode())
 await wait()
 if([390,1440].includes(w))await frame(p,'boots',w)
 await img.click();await p.getByRole('dialog').waitFor();await p.keyboard.press('Escape')
 await mark(1,1,3);await wait()
 if([390,1440].includes(w))await frame(p,'third',w)
 await mark(3,3,4)
 await p.getByText('Совет глазами Малаши',{exact:true}).first().waitFor()
 await click('Карта');await wait()
 await click('Герои');await wait()
 await click('К уроку');await wait()
 await mark(5,2,12)
 const end=await section.locator('h3').innerText()
 assert.match(end,/решению/)
 await click('Итоговый тест');await wait()
 await mark(1,1,1)
 assert.equal(await section.locator('h3').innerText(),start)
 assert(!(await p.locator('body').innerText()).includes(end))
 assert.deepEqual(errs,[])
 console.log("PASS",w)
 }catch(e){
 console.log("FAILED",w,String(e).slice(0,580), (await p.locator("body").innerText()).slice(0,900),errs)
 await frame(p,'error',w)
 throw e
 }finally{await ctx.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{for(const w of [390,1440,320,768,1024])await test(browser,w)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})