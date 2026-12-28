import {afterEach,expect,test,vi} from "vitest"
import {runAi} from "./gateway"
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()})
const question="Все восемь глав прочитаны. Как в финальном ответе Татьяны различить сказанное героиней и возможную трактовку её решения?"
function provider(answer="Ответ"){
  vi.stubEnv("YANDEX_API_KEY","test-key");vi.stubEnv("YANDEX_FOLDER_ID","test-folder")
  const mock=vi.fn().mockResolvedValue({ok:true,json:async()=>({choices:[{message:{content:answer}}]})})
  vi.stubGlobal("fetch",mock);return mock
}
test("the selected Onegin stanza reaches the provider only at the saved chapter", async () => {
  const mock = provider()
  for (const index of [2, 3]) {
    await runAi({
      feature: "companion", workId: "eugene-onegin",
      bookmark: { kind: "chapter", index, label: "Глава " + index },
      discussionTarget: { kind: "scene", id: "iii-letter" },
      message: "Что меняется в голосе рассказчика?",
    })
  }
  const [early, open] = mock.mock.calls.map(call => JSON.parse(call[1].body).messages[0].content)
  expect(early).not.toContain("Выбранная тема разговора: Письмо.")
  expect(early).not.toContain("Я к вам пишу")
  expect(open).toContain("Выбранная тема разговора: Письмо.")
  expect(open).toContain("Я к вам пишу — чего же боле?")
  expect(open).toContain("Перед письмом рассказчик называет себя переводчиком")
  expect(open).not.toContain("Но я другому отдана")
})

test("final oral reply is grounded at chapter eight and hidden before it",async()=>{
  const mock=provider()
  for(const index of [7,8])await runAi({feature:"companion",workId:"eugene-onegin",bookmark:{kind:"chapter",index,label:`Глава ${index}`},message:question,history:[{role:"assistant",content:"Финальный ответ Татьяны дан в письме."}]})
  const early=JSON.parse(mock.mock.calls[0][1].body).messages[0].content
  const late=JSON.parse(mock.mock.calls[1][1].body).messages[0].content
  expect(early).not.toContain("финальный ответ — устный разговор")
  expect(late).toContain("финальный ответ — устный разговор")
  expect(late).toContain("не письмо")
  expect(late).toContain("намерена хранить верность мужу")
})
test("refusal of a final-scene question has a sourced prepared answer",async()=>{
  const mock=provider("Я не могу обсуждать эту тему.")
  const answer=await runAi({feature:"companion",workId:"eugene-onegin",bookmark:{kind:"chapter",index:8,label:"Глава 8"},message:question})
  expect(mock).toHaveBeenCalledTimes(1)
  expect(answer).toMatchObject({mode:"local",fallbackReason:"provider_refused",preparedAnswer:true})
  expect(answer.reply).toContain("финальный ответ — устный разговор")
})
