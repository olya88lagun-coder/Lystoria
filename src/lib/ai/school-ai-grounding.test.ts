import {afterEach,expect,test,vi} from "vitest"
import {runAi} from "./gateway"
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()})
test.each(["master-and-margarita","eugene-onegin","crime-and-punishment"])("%s distinguishes evidence from an earlier assistant claim",async(workId)=>{
  vi.stubEnv("YANDEX_API_KEY","test-key")
  vi.stubEnv("YANDEX_FOLDER_ID","test-folder")
  const provider=vi.fn().mockResolvedValue({ok:true,json:async()=>({choices:[{message:{content:"Ответ по сцене."}}]})})
  vi.stubGlobal("fetch",provider)
  await runAi({feature:"companion",workId,bookmark:{kind:"chapter",index:1,label:"Глава 1"},message:"Сравни манеру героев по первой главе.",history:[{role:"assistant",content:"Иван открыт к новым идеям."}]})
  const prompt=JSON.parse(provider.mock.calls[0][1].body).messages[0].content as string
  expect(prompt).toMatch(/Предыдущие ответы ассистента не являются источником фактов/)
  expect(prompt).toContain("Наблюдение по тексту")
  expect(prompt).toContain("Возможное прочтение")
  if(workId==="master-and-margarita"){
    expect(prompt).toContain("Канта")
    expect(prompt).toContain("Соловки")
    expect(prompt).toContain("поддерживает атеистическую позицию")
    expect(prompt).not.toMatch(/вечный приют|Какую цену Маргарита/)
  }else{
    expect(prompt).not.toMatch(/Канта|Соловки|Пилат/)
  }
})

test("provider refusal gives a verified comparison without retrying",async()=>{
  vi.stubEnv("YANDEX_API_KEY","test-key")
  vi.stubEnv("YANDEX_FOLDER_ID","test-folder")
  const provider=vi.fn().mockResolvedValue({ok:true,json:async()=>({choices:[{message:{content:"Я не могу обсуждать эту тему."}}]})})
  vi.stubGlobal("fetch",provider)
  const result=await runAi({feature:"companion",workId:"master-and-margarita",bookmark:{kind:"chapter",index:1,label:"Глава 1"},message:"Перепроверь вывод об открытости Ивана новым идеям. В первой главе он поддерживает атеизм Берлиоза и предлагает отправить Канта в Соловки. Чем различаются их манеры, а не убеждения?"})
  expect(provider).toHaveBeenCalledTimes(1)
  expect(result).toMatchObject({mode:"local",fallbackReason:"provider_refused",preparedAnswer:true})
  expect(result.reply).toContain("Канта")
  expect(result.reply).toContain("Наблюдение по тексту")
  expect(result.reply).toContain("Возможное прочтение")
})
