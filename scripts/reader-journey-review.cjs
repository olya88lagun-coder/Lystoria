const assert = require('node:assert/strict')
;(async()=>{
 const base="https://lystoria.ru"
 const health=await fetch(base+"/api/health",{cache:"no-store",signal:AbortSignal.timeout(15000)}).then(r=>r.json())
 console.log("RELEASE",health.status,health.sha)
 for(const path of ["/catalog/books","/work/war-and-peace","/catalog/books/war-and-peace/characters"]){
   const r=await fetch(base+path,{signal:AbortSignal.timeout(15000)})
   console.log("GET",path,r.status);assert.equal(r.status,200)
   await r.text()
 }
 assert.equal(health.status,"ok")
})().catch(e=>{console.error(e);process.exit(1)})