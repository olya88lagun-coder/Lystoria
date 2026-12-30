const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
async function account(browser,w){
 const base="http://127.0.0.1:4318",url=base+"/work/master-and-margarita?tab=path"
 const ctx=await browser.newContext({viewport:{width:w,height:w<700?844:900},isMobile:w<700,hasTouch:w<700,locale:"ru-RU"})
 const p=await ctx.newPage()
 p.setDefaultTimeout(45000)
 const click=name=>p.getByRole("button",{name,exact:true}).first().click()
 const section=p.locator('[aria-label="Вопрос к главе"]')
 const opened=[]
 p.on('response',r=>{if(r.url().match(/\/api\/(progress|world|ai|auth\/me|auth\/verify-code|auth\/request-code)$/))opened.push([r.url().split('/').pop(),r.status()])})
 let stage="start"
 try{
 stage="request"
 const email="reading-qa-"+w+"@example.test", headers={origin:base}
 const issue=await ctx.request.post(base+"/api/auth/request-code",{data:{email},headers})
 assert.equal(issue.status(),200)
 const issued=await issue.json()
 assert.equal(issued.delivered,"dev-log")
 stage="verify"
 const verified=await ctx.request.post(base+"/api/auth/verify-code",{data:{email,code:issued.devCode},headers})
 assert.equal(verified.status(),200)
 stage="check session"
 assert.equal((await (await ctx.request.get(base+"/api/auth/me")).json()).authenticated,true)

 const workId='master-and-margarita',bookmark={kind:'chapter',index:1,label:'Глава 1'}
 await p.addInitScript(({workId,bookmark})=>{
   if(!localStorage.getItem("echo-state-v2"))localStorage.setItem("echo-state-v2",JSON.stringify({
    progress:{[workId]:{workId,bookmark,status:'in_progress',rating:null,liked:false,lastActiveAt:new Date().toISOString()}},
    notes:[],chats:[],streak:{count:0,lastActiveDate:null},sparks:0
   }))
 },{workId,bookmark})
 p.setDefaultTimeout(19000)
 stage="open scene"
 const scene=()=>p.getByRole('button',{name:/Обсудить с лисом/i}).first().click({timeout:39000})
 const chat=p.getByRole("textbox",{name:"Ваш вопрос лису"})
 const log=p.getByRole("log")
 const question='Что случится с Берлиозом в следующей?'
 await p.goto(url,{timeout:80000})
 await scene()
 await chat.fill(question)
 stage="ask"
 const request=p.waitForResponse(r=>r.url().endsWith('/api/ai'))
 await click("Отправить")
 const answer=await (await request).json()
 console.log("AI",w,answer.mode,answer.fallbackReason,answer.reply?.slice(0,132))
 assert.equal(answer.fallbackReason,'reading_boundary')
 assert.match(answer.reply,/Кто из двоих у пруда/)
 await log.getByText(answer.reply,{exact:false}).first().waitFor()
 await p.getByText(/Лис ответил по прочитанному/).first().waitFor()
 stage="reload"
 const localChats=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("echo-state-v2")).chats.map(m=>[m.role,m.discussionKey]))
 console.log('BEFORE',w,await localChats())
 await p.goto(base+'/work/master-and-margarita?tab=path',{timeout:45000})
 await p.reload()
 await scene()
 await chat.waitFor()
 const restored=await localChats()
 console.log('AFTER',w,restored)
 assert.equal(restored.length,2)
 assert(restored.every(([,key])=>key.startsWith('scene:')))
 if(await p.getByText('Показать переписку',{exact:true}).isVisible())await click('Показать переписку')
 await log.getByText(question).waitFor()
 await log.getByText(answer.reply).waitFor()
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await log.scrollIntoViewIfNeeded()
 await p.evaluate(()=>document.fonts.ready)
 const shot=await p.screenshot({type:'jpeg',quality:55,animations:'disabled'})
 for(const line of shot.toString('base64').match(/.{1,3300}/g))console.log('FRAME chat'+w+' '+line)
 stage="book"
 await click("К разговору о книге")
 await p.getByText('Вы остановились на сцене',{exact:false}).first().waitFor()
 assert.equal(await p.getByText(question,{exact:true}).count(),0)
 console.log("PASS",w,"scene reply, reload, isolation and overflow",JSON.stringify(opened))
 }catch(e){console.log('ISSUE',w,stage,String(e).slice(0,450),JSON.stringify(opened));console.log('VIEW',(await p.locator('body').innerText()).slice(-1240));process.exitCode=1}
 finally{await ctx.close()}
}
;(async()=>{const browser=await chromium.launch({channel:"chrome",headless:true});try{for(const w of [390,1366])await account(browser,w)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
