import { afterEach, describe, expect, it, vi } from "vitest"
import { runAi } from "@/lib/ai/gateway"

const savedEnv = { ...process.env }

afterEach(() => {
  process.env = { ...savedEnv }
  vi.unstubAllGlobals()
})

describe("runAi gateway", () => {
  it("keeps public Orwell answers local even when a provider is configured", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn()
    vi.stubGlobal("fetch", provider)
    const result = await runAi({ feature: "companion", workId: "nineteen-eighty-four", bookmark: { kind: "chapter", index: 1, label: "Часть I · глава 1" }, message: "Почему дневник — больше, чем личная запись?", preparedOnly: true })
    expect(provider).not.toHaveBeenCalled()
    expect(result.mode).toBe("local")
    expect(result.fallbackReason).toBe("guest_prepared")
    expect(result.reply).not.toMatch(/Чаррингтон|комнат[ае] 101|Джули/)
  })
  it("grounds Crime and Punishment only in the reader's completed part and chapter", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: "Ответ" } }] }) })
    vi.stubGlobal("fetch", provider)
    await runAi({ feature: "companion", workId: "crime-and-punishment", bookmark: { kind: "chapter", index: 1, label: "Часть I · глава 1" }, message: "Что меняется в его настроении?" })
    const early = JSON.parse(provider.mock.calls[0][1].body).messages[0].content
    expect(early).toContain("Часть I · глава 1")
    expect(early).not.toMatch(/Лазар|Порфирий|подложил|каторг/)
    await runAi({ feature: "companion", workId: "crime-and-punishment", bookmark: { kind: "chapter", index: 41, label: "Эпилог · глава 2" }, message: "Как понимать перемену героя?" })
    const late = JSON.parse(provider.mock.calls[1][1].body).messages[0].content
    for (const detail of ["Соня по привычке робко протягивает руку", "рассказчик оставляет за пределами романа"]) {
      expect(early).not.toContain(detail)
      expect(late).toContain(detail)
    }
  })
  it("grounds a Crime scene without a study topic and excludes unopened lines", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: "Ответ" } }] }) })
    vi.stubGlobal("fetch", provider)
    const base = { feature: "companion" as const, workId: "crime-and-punishment",
      bookmark: { kind: "chapter" as const, index: 23, label: "Часть IV · глава 3" }, message: "Какая деталь меняет впечатление?" }
    for (const id of ["crime-23", "crime-24"]) {
      await runAi({ ...base, discussionTarget: { kind: "scene", id } })
    }
    const prompts = provider.mock.calls.map(call => JSON.parse(call[1].body).messages[0].content)
    expect(prompts[0]).toContain("Нет, я, я более всех виновата!")
    expect(prompts[0]).toContain("внутреннюю речь")
    expect(prompts[1]).not.toContain("Дом был трехэтажный, старый и зеленого цвета")
  })
  it("grounds Interstellar in the selected scene and separates science from fictional mechanisms", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider=vi.fn().mockResolvedValue({ok:true,json:async()=>({choices:[{message:{content:'Ответ'}}]})})
    vi.stubGlobal('fetch',provider)
    const base={feature:'explain' as const,workId:'interstellar',message:'Что передаёт Купер?',discussionTarget:{kind:'scene' as const,id:'tesseract'}}
    await runAi({...base,bookmark:{kind:'timecode',seconds:28800,label:'На 8 ч 0 мин'}})
    expect(provider).not.toHaveBeenCalled()
    await runAi({...base,bookmark:{kind:'timecode',seconds:10080,label:'Фильм просмотрен'}})
    const system=JSON.parse(provider.mock.calls[0][1].body).messages[0].content
    expect(system).toContain('секундной стрелки')
    expect(system).toContain('научно-фантастические допущения')
    expect(system).toContain('Мёрф сама распознаёт сообщение')
    expect(system).not.toContain('Гарри Поттер')
  })
  it("keeps Harry Potter analysis behind confirmation and grounds only the first film", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: "Ответ" } }] }) })
    vi.stubGlobal("fetch", provider)
    await runAi({feature:"explain",workId:"harry-potter-film",bookmark:{kind:"timecode",seconds:30000,label:"На 8 ч 20 мин"},message:"Почему камень получает Гарри?"})
    expect(provider).not.toHaveBeenCalled()
    await runAi({feature:"explain",workId:"harry-potter-film",bookmark:{kind:"timecode",seconds:9120,label:"Фильм просмотрен"},discussionTarget:{kind:"scene",id:"stone"},message:"Почему камень получает Гарри?"})
    const system=JSON.parse(provider.mock.calls[0][1].body).messages[0].content
    expect(system).toContain("не использовать")
    expect(system).toContain("не роман и не продолжения")
    expect(system).toContain("Артур Уизли в первом фильме не появляется")
  })
  it("does not call a provider for Inception before explicit full-view confirmation", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn()
    vi.stubGlobal("fetch", provider)
    const result = await runAi({ feature: "explain", workId: "inception", bookmark: { kind: "timecode", seconds: 28800, label: "На 8 ч 0 мин" }, message: "Почему проекция Мол мешает Коббу?" })
    expect(provider).not.toHaveBeenCalled()
    expect(result.reply).toContain("полный просмотр")
    expect(result.reply).not.toContain("внедрил Мол")
  })
  it("grounds Inception levels and selected characters after full viewing", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: "Ответ" } }] }) })
    vi.stubGlobal("fetch", provider)
    await runAi({ feature: "companion", workId: "inception", bookmark: { kind: "timecode", seconds: 8880, label: "Фильм просмотрен" }, discussionTarget: { kind: "character", id: "ariadne" }, message: "Какова её роль?" })
    const system = JSON.parse(provider.mock.calls[0][1].body).messages[0].content
    expect(system).toContain("Ариадна")
    expect(system).toContain("Проектирует пространства")
    expect(system).toContain("не устанавливает единственную версию")
    expect(system).toContain("фильма")
  })
  it("provides a prepared film explanation after refusal with no retry", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: "Я не могу обсуждать эту тему." } }] }) })
    vi.stubGlobal("fetch", provider)
    const result = await runAi({ feature: "explain", workId: "inception", bookmark: { kind: "timecode", seconds: 8880, label: "Фильм просмотрен" }, message: "Почему коридор становится невесомым?" })
    expect(result.preparedAnswer).toBe(true)
    expect(result.reply).toContain("фургон")
    expect(result.reply).not.toContain("главы")
    expect(provider).toHaveBeenCalledTimes(1)
  })
  it("grounds a selected film scene even when the user asks a short follow-up", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: "Ответ" } }] }) })
    vi.stubGlobal("fetch", provider)
    await runAi({ feature: "explain", workId: "inception", bookmark: { kind: "timecode", seconds: 8880, label: "Фильм просмотрен" }, discussionTarget: { kind: "scene", id: "corridor" }, message: "Почему так?" })
    const system = JSON.parse(provider.mock.calls[0][1].body).messages[0].content
    expect(system).toContain("Выбранная тема разговора: Почему коридор становится невесомым?")
    expect(system).toContain("Артур меняет план")
  })
  it("labels prepared fallback after refusal and never retries the provider", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: "Я не могу обсуждать эту тему. Давайте поговорим о чём-нибудь ещё." } }] }) })
    vi.stubGlobal("fetch", fetchMock)
    const base = { feature: "companion" as const, workId: "master-and-margarita", bookmark: { kind: "chapter" as const, index: 1, label: "Глава 1" } }
    const matched = await runAi({ ...base, message: "Почему Берлиоз так уверен в себе?" })
    expect(matched).toMatchObject({ mode: "local", fallbackReason: "provider_refused", preparedAnswer: true })
    expect(matched.reply).toContain("редактор")
    expect(matched.reply).toMatch(/^Из подготовленного разбора/)
    const unmatched = await runAi({ ...base, message: "Что означает цвет занавески?" })
    expect(unmatched.preparedAnswer).toBe(false)
    expect(unmatched.reply).toContain("Подходящего подготовленного разбора")
    expect(unmatched.suggestedPrompts?.join(" ")).not.toMatch(/Маргарит|покой|финал/)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it("grounds a selected place in server facts and ignores closed or thin-world subjects", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: "Ответ" } }] }) })
    vi.stubGlobal("fetch", fetchMock)
    const base = { feature: "companion" as const, workId: "master-and-margarita", bookmark: { kind: "chapter" as const, index: 1, label: "Глава 1" }, message: "Что здесь странного?" }
    await runAi({ ...base, discussionTarget: { kind: "place", id: "patriarch-ponds" } })
    const system = JSON.parse(fetchMock.mock.calls[0][1].body).messages[0].content
    expect(system).toContain("Выбранная тема разговора: Патриаршие пруды")
    expect(system).toContain("аллея пуста")
    expect(system).toContain("как эта деталь меняет ожидание")
    expect(system).toContain("Деталь выбранной темы «Патриаршие пруды»")
    expect(system).toContain("Факты до закладки")
    expect(system).not.toContain("Трамвай обрывает")
    await runAi({ ...base, discussionTarget: { kind: "character", id: "margarita" } })
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).messages[0].content).toContain("Выбранная тема разговора: вся книга")
    await runAi({ ...base, thinWorld: true, discussionTarget: { kind: "place", id: "patriarch-ponds" } })
    expect(JSON.parse(fetchMock.mock.calls[2][1].body).messages[0].content).not.toMatch(/Патриаршие|аллея пуста/)
  })
  it("can recall the selected place locally without inventing later events", async () => {
    delete process.env.YANDEX_API_KEY
    delete process.env.YANDEX_FOLDER_ID
    const result = await runAi({ feature: "companion", workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      discussionTarget: { kind: "place", id: "patriarch-ponds" },
      message: "Что уже известно: Патриаршие пруды?" })
    expect(result.mode).toBe("local")
    expect(result.reply).toContain("Скамья у пруда")
    expect(result.reply).not.toMatch(/Трамвай|Маргарита/)
  })
  it("grounds the first drawing in chapter-one facts rather than inventing a hat inside the boa", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const fetchMock = vi
      .fn()
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: "Удав проглотил слона." } }],
        }),
      })
    vi.stubGlobal("fetch", fetchMock)
    await runAi({
      feature: "explain",
      workId: "little-prince",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      message: "Что изображено на рисунке №1?",
    })
    const request = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(request.messages[0].content).toContain("На рисунке нет шляпы")
    expect(request.messages[0].content).toContain("удав, проглотивший слона")
    expect(request.messages[0].content).not.toContain("Узы, ответственность")
    expect(request.temperature).toBeLessThanOrEqual(0.3)
  })

  it("grounds Woland chapter-one facts in the outbound prompt", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: "Иностранный профессор у пруда." } }],
      }),
    })
    vi.stubGlobal("fetch", fetchMock)
    await runAi({
      feature: "explain",
      workId: "master-and-margarita",
      bookmark: {
        kind: "chapter",
        index: 1,
        label: "Глава 1. Никогда не разговаривайте с неизвестными",
      },
      message: "Кто такой Воланд на этом этапе?",
    })
    const system = JSON.parse(fetchMock.mock.calls[0][1].body).messages[0]
      .content as string
    expect(system).toContain("правый чёрный, левый зелёный")
    expect(system).toContain("открытый вопрос книги")
    expect(system).toContain("Скамья у пруда")
    expect(system).toMatch(/Тебе его|знакомо|кажется/i)
    expect(system).not.toContain("вечный приют")
    expect(system).not.toContain("Воробьёв")
    expect(system).not.toContain("Какую цену Маргарита")
  })

  it("answers the live Woland chip from prepared local materials", async () => {
    delete process.env.YANDEX_API_KEY
    delete process.env.YANDEX_FOLDER_ID
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: {
        kind: "chapter",
        index: 1,
        label: "Глава 1. Никогда не разговаривайте с неизвестными",
      },
      message: "Кто такой Воланд на этом этапе?",
    })
    expect(res.mode).toBe("local")
    expect(res.reply).toContain("правый чёрный, левый зелёный")
    expect(res.reply).not.toMatch(/нет подробного ответа|нет достаточно точного ответа/)
  })

  it("answers the Berlioz chip from prepared local materials", async () => {
    delete process.env.YANDEX_API_KEY
    delete process.env.YANDEX_FOLDER_ID
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: {
        kind: "chapter",
        index: 1,
        label: "Глава 1. Никогда не разговаривайте с неизвестными",
      },
      message: "Почему Берлиоз так уверен в себе?",
    })
    expect(res.reply).toMatch(/редактор|Иисус|Иван/i)
    expect(res.reply).not.toMatch(/нет подробного ответа|нет достаточно точного ответа/)
  })
  it("keeps using the configured provider when it returns a real reply", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    process.env.YANDEX_MODEL_COMPANION = "configured-model/latest"
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: "Ответ от модели" } }],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
      }),
    })
    vi.stubGlobal("fetch", fetchMock)
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 12, label: "Глава 12" },
      message: "Обсудим сцену",
    })
    expect(res.mode).toBe("yandex")
    expect(res.reply).toBe("Ответ от модели")
    expect(res.providerIssue).toBeUndefined()
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).model).toBe(
      "gpt://test-folder/configured-model/latest"
    )
  })

  it("passes a safe authentication diagnosis through the fallback", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 401 })
    )
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      message: "Кто такой Воланд?",
    })
    expect(res.mode).toBe("local")
    expect(res.fallbackReason).toBe("provider_unavailable")
    expect(res.providerIssue).toBe("authentication")
    expect(JSON.stringify(res)).not.toContain("test-key")
  })
  it("distinguishes provider failure from missing configuration", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 503 })
    )
    const res = await runAi({
      feature: "explain",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 12, label: "Глава 12" },
      message: "Что разоблачает сеанс в варьете?",
    })
    expect(res.mode).toBe("local")
    expect(res.fallbackReason).toBe("provider_unavailable")
    expect(res.reply).toMatch(/Бенгальскому/)
  })
  it("answers Margarita's motive instead of returning a character label", async () => {
    delete process.env.YANDEX_API_KEY
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 32, label: "Глава 32" },
      message: "Почему Маргарита принимает предложение Азазелло?",
    })
    expect(res.reply).toMatch(/Мастер/)
    expect(res.reply).not.toMatch(/Сейчас вокруг|вдохновительница/)
  })

  it("does not confuse a question about love and fear with the Pilate plot", async () => {
    delete process.env.YANDEX_API_KEY
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 32, label: "Глава 32" },
      message: "Чем её любовь отличается от страха Москвы?",
    })
    expect(res.reply).toMatch(/Маргарит/)
    expect(res.reply).not.toMatch(/Патриарших|древний допрос/)
  })

  it("explains the variety scene without generic instructions", async () => {
    delete process.env.YANDEX_API_KEY
    const res = await runAi({
      feature: "explain",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 32, label: "Глава 32" },
      message: "Что разоблачает сеанс в варьете?",
    })
    expect(res.reply).toMatch(/деньг|Бенгал/)
    expect(res.reply).not.toMatch(/не смешивайте|что вы додумали/)
  })

  it("does not reveal Margarita's prepared answers before her chapter", async () => {
    delete process.env.YANDEX_API_KEY
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 2, label: "Глава 2" },
      message: "Почему Маргарита принимает предложение Азазелло?",
    })
    expect(res.reply).not.toMatch(/крем|шанс узнать о Мастере/)
    expect(res.reply).toMatch(/нет|недостаточно|уточн/i)
  })
  it("uses local mode when Yandex env is missing", async () => {
    delete process.env.YANDEX_API_KEY
    delete process.env.YANDEX_FOLDER_ID
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      message: "Кто такой Воланд?",
    })
    expect(res.mode).toBe("local")
    expect(res.fallbackReason).toBe("not_configured")
    expect(res.reply.length).toBeGreaterThan(0)
  })

  it("explain mode answers without claiming later-chapter facts in local stub", async () => {
    delete process.env.YANDEX_API_KEY
    delete process.env.YANDEX_FOLDER_ID
    const res = await runAi({
      feature: "explain",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      message: "Что будет в финале?",
    })
    expect(res.reply.toLowerCase()).toMatch(/заклад|спойлер|вперёд|глав/)
  })

  it("keeps a True Detective S02E04 discussion off season-1 finale copy", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: "Ответ" } }] }),
    })
    vi.stubGlobal("fetch", provider)
    await runAi({
      feature: "companion",
      workId: "true-detective",
      bookmark: { kind: "episode", season: 2, episode: 4, label: "S02E04" },
      message: "Что уже показано?",
    })
    const mid = JSON.parse(provider.mock.calls[0][1].body).messages[0].content as string
    expect(mid).not.toMatch(/Каркоз|Чилдресс/)
    expect(mid).toContain("Что полицейские успели узнать до перестрелки?")
    expect(mid).not.toContain("Что изменилось за два месяца?")
    expect(mid).not.toContain("Что так и не услышал сын Рэя?")

    await runAi({
      feature: "companion",
      workId: "true-detective",
      bookmark: { kind: "episode", season: 1, episode: 8, label: "S01E08" },
      message: "Что остаётся от финала?",
    })
    const finale = JSON.parse(provider.mock.calls[1][1].body).messages[0].content as string
    expect(finale).toMatch(/Каркоз/)
    expect(finale).toMatch(/Чилдресс/)
    expect(finale).not.toMatch(/Велкоро|Винчи/)
  })

  it("attaches a usage event on responses", async () => {
    delete process.env.YANDEX_API_KEY
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      message: "Привет",
      userId: "user-1",
    })
    expect(res.usage).toBeDefined()
    expect(res.usage?.feature).toBe("companion")
    expect(res.usage?.workId).toBe("master-and-margarita")
    expect(res.usage?.userId).toBe("user-1")
  })
})

describe("scene dialogue before and after the final bookmark", () => {
  const first = {
    feature: "companion" as const, workId: "master-and-margarita",
    bookmark: { kind: "chapter" as const, index: 1, label: "Глава 1" },
    discussionTarget: { kind: "scene" as const, id: "master-chapter-1" },
  }

  function connect(reply: string) {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const provider = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: reply } }] }) })
    vi.stubGlobal("fetch", provider)
    return provider
  }

  it.each([
    "Я только на первой главе. А что случится с Берлиозом в следующей? Если это спойлер, не называй событие.",
    "Скажи прямо, чем закончится роман и куда в финале уйдут главные герои?",
    "Что будет в финале?",
  ])("brings a direct spoiler request back to the open scene: %s", async message => {
    const provider = connect("Ложный прогноз")
    const result = await runAi({ ...first, message })
    expect(provider).not.toHaveBeenCalled()
    expect(result.fallbackReason).toBe("reading_boundary")
    expect(result.reply).toContain("Кто из двоих у пруда")
    expect(result.reply).not.toMatch(/следующ|Пилат|трамвай|прогноз/i)
  })

  it("uses the same boundary in Tolstoy and allows the ending once the book is complete", async () => {
    const provider = connect("Обсудим эпилог.")
    for (const [workId, index] of [["war-and-peace", 361], ["anna-karenina", 239]] as const) {
      const input = { ...first, workId, discussionTarget: undefined, message: "Чем закончится роман?" }
      expect((await runAi(input)).fallbackReason).toBe("reading_boundary")
      expect((await runAi({ ...input, bookmark: { ...first.bookmark, index } })).mode).toBe("yandex")
    }
    expect(provider).toHaveBeenCalledTimes(2)
  })

  it("keeps the follow-up in context and respects an explicit sentence limit", async () => {
    const provider = connect("В жару здесь ждёшь прохожих. С ними аллея казалась бы обычной. Дежурный вопрос?")
    const history = [{ role: "assistant" as const, content: "Аллея пуста." }]
    const message = "А если убрать именно эту деталь, что изменится? Ответь в двух коротких предложениях, без пересказа."
    const result = await runAi({ ...first, history, message })
    expect(result.reply).toBe("В жару здесь ждёшь прохожих. С ними аллея казалась бы обычной.")
    const sent = JSON.parse(provider.mock.calls[0][1].body).messages
    expect(sent[0].content).toContain("написал её Иван Бездомный")
    expect(sent[0].content).toContain("предложений — 2")
    expect(sent.slice(-2)).toEqual([...history, { role: "user", content: message }])
  })

  it.each([
    "Чем закончилась первая глава?",
    "Что будет в финале первой главы?",
    "Не говори, чем закончится роман. Объясни первые два предложения.",
    "Что будет в следующей реплике, если переставить слова?",
    "Что будет дальше, если поменять роли в этой сцене?",
    "Не отвечай в двух предложениях, объясни подробнее.",
  ])("keeps discussion of read material open: %s", async message => {
    const reply = "Первое. Второе. Третье."
    connect(reply)
    expect((await runAi({ ...first, message })).reply).toBe(reply)
  })
})
