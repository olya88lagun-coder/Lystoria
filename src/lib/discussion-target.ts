import { moonChapterLabel, moonSceneId } from "./master-book-chapters"
import { crimeChapterLabel, crimeSceneId } from "./crime-chapters"
import { isUnlocked } from "./bookmark"
import type { Bookmark, ChatMessage, World } from "./types"

export type DiscussionTarget = { kind: "character" | "place" | "scene"; id: string }
export type DiscussionSubject = DiscussionTarget & { key: string; label: string; facts: string; prompts: string[] }

const masterTopics: Record<string, string[]> = {
  "character:berlioz": ["berlioz-certainty", "prediction-and-choice"],
  "character:ivan": ["ponds-strangeness", "ivan-not-believed"],
  "character:woland": ["who-is-woland", "prediction-and-choice", "variety-expose"],
  "character:pilate": ["pilate-choice", "pilate-indirect-orders", "pilate-release"],
  "character:yeshua": ["pilate-choice", "two-plots"],
  "character:korovyev": ["documents-and-fear", "retinue-role", "variety-expose"],
  "character:behemoth": ["retinue-role", "variety-expose"],
  "character:master": ["master-novel-line", "master-and-criticism", "manuscript-return", "peace-and-light"],
  "character:margarita": ["margarita-choice", "margarita-love-fear", "flight-and-mercy", "ball-endurance", "frida-request"],
  "place:patriarch-ponds": ["ponds-strangeness", "berlioz-certainty", "who-is-woland", "prediction-and-choice"],
  "place:moscow-day": ["ivan-not-believed", "documents-and-fear", "flight-and-mercy"],
  "place:herod-palace": ["pilate-choice", "two-plots", "pilate-indirect-orders"],
  "place:pilate-layer": ["two-plots", "pilate-choice", "levi-helplessness", "pilate-release"],
  "place:apartment": ["apartment-mystery", "retinue-role", "ball-endurance", "frida-request"],
  "place:variety-theatre": ["variety-expose"],
}

const littlePrinceTopics: Record<string, string[]> = {
  "character:pilot": ["drawing-one", "who-is-prince", "flower-and-engine", "well-search", "what-well-means", "open-ending"],
  "character:prince": ["who-is-prince", "small-home", "flower-and-engine", "why-leave-rose", "what-is-tame", "return-and-parting"],
  "character:rose": ["rose-words", "why-leave-rose", "rose-garden", "what-is-tame", "open-ending"],
  "character:king": ["king-orders"],
  "character:vain": ["vain-listening"],
  "character:drunkard": ["drunkard-circle"],
  "character:businessman": ["which-adult-worst"],
  "character:lamplighter": ["why-lamplighter"],
  "character:geographer": ["geographer-distance"],
  "character:snake": ["what-snake-offers", "return-and-parting"],
  "character:fox": ["what-is-tame"],
  "place:desert": ["who-is-prince", "small-home", "flower-and-engine", "what-snake-offers", "well-search", "return-and-parting"],
  "place:b612": ["why-adults", "baobab-care", "sunset-sadness", "rose-words", "why-leave-rose"],
  "place:king-asteroid": ["king-orders"],
  "place:rose-garden": ["rose-garden", "what-is-tame"],
  "place:wheat-field": ["what-is-tame"],
  "place:well": ["well-search", "what-well-means"],
}

const harryTopics: Record<string, string[]> = {
  "character:harry": ["mirror", "stone", "lily"],
  "character:ron": ["trio", "mirror", "troll"],
  "character:hagrid": ["letter", "fluffy"],
  "character:vernon": ["letter"],
  "character:petunia": ["letter", "lily"],
  "character:dudley": ["letter"],
  "character:draco": ["choice"],
  "character:molly": ["choice", "letter"],
  "character:percy": ["choice"],
  "character:fred": ["choice", "snape"],
  "character:george": ["choice", "snape"],
  "character:ginny": ["choice"],
  "character:nearly-headless-nick": ["choice"],
  "character:mcgonagall": ["troll", "snape"],
  "character:oliver-wood": ["snape"],
  "place:diagon-alley": ["letter"],
  "character:hermione": ["troll", "trio", "snape"],
  "character:snape": ["snape"],
  "character:quirrell": ["snape", "stone", "lily"],
  "character:dumbledore": ["mirror", "stone", "neville"],
  "character:neville": ["neville"],
  "place:mirror": ["mirror", "stone"],
  "place:chess": ["trio"],
  "place:great-hall": ["neville"],
  "place:hogwarts": ["trio", "snape"],
}

const crimeTopics: Record<string, string[]> = {
  "character:raskolnikov": ["city", "help", "horse", "two-victims", "theory", "confession-sonya", "admission", "renewal"],
  "character:alyona": ["city", "two-victims"],
  "character:marmeladov": ["help"],
  "character:katerina": ["help"],
  "character:dunya": ["letter", "dunya-choice"],
  "character:pulcheria": ["letter"],
  "character:razumikhin": ["razumikhin-care"],
  "character:lizaveta": ["horse", "two-victims"],
  "character:nastasya": ["razumikhin-care"],
  "character:luzhin": ["dunya-choice", "luzhin-accusation"],
  "character:sonya": ["lazarus", "luzhin-accusation", "confession-sonya", "renewal"],
  "character:porfiry": ["theory", "nikolai", "porfiry"],
  "character:svidrigailov": ["letter", "dunya-choice"],
  "character:nikolai": ["nikolai"],
  "character:lebezyatnikov": ["luzhin-accusation"],
  "place:garret": ["city", "letter", "razumikhin-care"],
  "place:staircase": ["city", "two-victims"],
  "place:sennaya": ["horse"],
  "place:bridge": ["city"],
  "place:sonya-room": ["lazarus", "confession-sonya", "renewal"],
}

const soulsTopics: Record<string, string[]> = {
  "character:chichikov": ["arrival", "papers", "ball", "departure"],
  "character:manilov": ["manilov"],
  "character:korobochka": ["korobochka", "rumor"],
  "character:nozdrev": ["nozdrev"],
  "character:sobakevich": ["sobakevich", "papers"],
  "character:plyushkin": ["plyushkin", "papers"],
  "character:selifan": ["arrival", "departure"],
  "character:petrushka": ["arrival", "departure"],
  "character:governor": ["arrival", "ball"],
  "character:pleasant-lady": ["rumor"],
  "character:lady-all": ["rumor"],
  "character:postmaster": ["officials"],
  "place:town": ["arrival", "ball"],
  "place:road": ["manilov", "korobochka", "departure"],
  "place:manilov": ["manilov"],
  "place:korobochka": ["korobochka"],
  "place:nozdrev": ["nozdrev"],
  "place:sobakevich": ["sobakevich"],
  "place:plyushkin": ["plyushkin"],
  "place:chamber": ["papers"],
  "place:ball": ["ball"],
  "place:rumor": ["rumor"],
  "place:officials": ["officials"],
}

const janeEyreTopics: Record<string, string[]> = {
  "character:c-mary": ["moor-door", "legacy"],
  "character:c-reed": ["red-room"],
  "character:c-brocklehurst": ["lowood-accusation"],
  "character:c-helen": ["helen-faith", "lowood-accusation"],
  "character:c-jane": ["red-room", "helen-faith", "governess-place", "garden-promise", "leaving-thornfield", "duty-feeling", "ferndean-return"],
  "character:c-fairfax": ["governess-place"],
  "character:c-adele": ["governess-place"],
  "character:c-rochester": ["first-meeting", "night-alarm", "garden-promise", "wedding-interrupt", "ferndean-return"],
  "character:c-blanche": ["blanche-contrast"],
  "character:c-bertha": ["wedding-interrupt"],
  "character:c-st-john": ["moor-door", "legacy", "duty-feeling"],
  "character:c-diana": ["moor-door", "legacy", "duty-feeling"],
  "place:p-red-room": ["red-room"],
  "place:p-lowood": ["helen-faith", "lowood-accusation"],
  "place:p-library": ["governess-place", "first-meeting"],
  "place:p-garden": ["garden-promise", "blanche-contrast"],
  "place:p-moor-house": ["moor-door", "duty-feeling"],
  "place:p-ferndean": ["ferndean-return"],
}

const flowersForAlgernonTopics: Record<string, string[]> = {
  "character:c-charlie": ["voice-form", "bakery-respect", "consent-experiment", "algernon-mirror", "what-better", "final-dignity"],
  "character:c-alice": ["voice-form", "alice-bond", "what-better"],
  "character:c-nemur": ["consent-experiment", "public-science"],
  "character:c-strauss": ["consent-experiment", "public-science"],
  "character:c-bert": ["consent-experiment", "algernon-mirror"],
  "character:c-algernon": ["algernon-mirror", "final-dignity"],
  "character:c-fay": ["alice-bond", "what-better"],
  "character:c-rose": ["final-dignity"],
  "character:c-matt": ["final-dignity"],
  "character:c-norma": ["final-dignity"],
  "place:p-bakery": ["bakery-respect", "voice-form"],
  "place:p-classroom": ["voice-form", "alice-bond"],
  "place:p-laboratory": ["consent-experiment", "algernon-mirror", "public-science"],
  "place:p-room": ["voice-form", "final-dignity"],
  "place:p-park": ["final-dignity"],
}

const orwellTopics: Record<string, string[]> = {
  "character:c01": [
    "diary",
    "memory",
    "records",
    "private-life",
    "ending"
  ],
  "character:c02": [
    "private-life",
    "room",
    "fear",
    "ending"
  ],
  "character:c03": [
    "trust",
    "confession",
    "truth",
    "power"
  ],
  "character:c04": [
    "old-things",
    "room",
    "hidden-screen"
  ],
  "character:c05": [
    "newspeak",
    "disappearance"
  ],
  "character:c06": [
    "confession"
  ],
  "character:c07": [
    "diary",
    "power",
    "ending"
  ],
  "character:c08": [
    "book"
  ],
  "character:c09": [
    "private-life"
  ],
  "character:c10": [
    "records",
    "confession"
  ],
  "character:c11": [
    "diary"
  ],
  "character:c12": [
    "memory"
  ],
  "place:p01": [
    "diary",
    "memory"
  ],
  "place:p02": [
    "records",
    "newspeak"
  ],
  "place:p03": [
    "old-things",
    "hidden-screen"
  ],
  "place:p04": [
    "old-things",
    "room",
    "hidden-screen"
  ],
  "place:p05": [
    "memory",
    "private-life"
  ],
  "place:p06": [
    "confession",
    "truth",
    "power",
    "fear"
  ]
}

const prestigeTopics: Record<string, string[]> = {
  "character:angier": ["diaries", "tesla-machine", "cost-of-prestige"],
  "character:borden": ["transported-man", "diaries", "cost-of-prestige"],
  "character:cutter": ["three-parts", "cost-of-prestige"],
  "character:olivia": ["diaries", "cost-of-prestige"],
  "character:sarah": ["transported-man", "cost-of-prestige"],
  "character:julia": ["cost-of-prestige"],
  "character:tesla": ["tesla-machine"],
  "character:alley": ["tesla-machine"],
  "character:fallon": ["transported-man", "cost-of-prestige"],
  "character:jess": ["cost-of-prestige"],
  "place:stage": ["three-parts", "transported-man", "cost-of-prestige"],
  "place:workshop": ["three-parts", "transported-man"],
  "place:tesla-lab": ["tesla-machine"],
  "place:borden-home": ["transported-man", "cost-of-prestige"],
}

const poetsTopics: Record<string, string[]> = {
  "character:keating": ["photos","pages","voice","march","permission","desks"],
  "character:neil": ["permission","statement","voice"],
  "character:todd": ["voice","desks","statement"],
  "character:charlie": ["march","pages"],
  "character:perry": ["permission","statement"],
  "character:nolan": ["statement","pages","desks"],
  "place:header": ["photos","statement"],
  "place:class": ["pages","voice","desks"],
  "place:dorm": ["permission","voice"],
  "place:cave": ["photos","voice"],
  "place:stage": ["permission","statement"],
  "place:yard": ["march"],
}

const trumanTopics: Record<string, string[]> = {
  "character:truman": ["lens", "loop", "fiji", "storm", "door"],
  "character:meryl": ["cocoa", "loop"],
  "character:marlon": ["friend"],
  "character:sylvia": ["fiji", "door"],
  "character:christof": ["friend", "storm", "door"],
  "character:kirk": ["friend", "storm"],
  "place:header": ["loop", "lens"],
  "place:kitchen": ["cocoa"],
  "place:beach": ["fiji"],
  "place:pier": ["friend"],
  "place:studio": ["lens", "friend", "storm"],
  "place:sea": ["storm", "door"],
}

const shawshankTopics: Record<string, string[]> = {
  "character:andy": ["beer", "music", "poster", "promise"],
  "character:red": ["wager", "brooks", "promise"],
  "character:brooks": ["brooks"],
  "character:norton": ["tommy", "poster"],
  "character:hadley": ["beer", "tommy"],
  "character:tommy": ["tommy"],
  "place:header": ["wager"],
  "place:yard": ["wager", "music", "promise"],
  "place:block": ["poster", "tommy"],
  "place:roof": ["beer"],
  "place:library": ["brooks", "music"],
  "place:buxton": ["promise"],
}

const shutterIslandTopics: Record<string, string[]> = {
  "character:teddy": ["marshals-arrival", "who-to-trust", "dreams-dolores", "lighthouse-truth", "fact-vs-story"],
  "character:chuck": ["marshals-arrival", "who-to-trust", "lighthouse-truth"],
  "character:cawley": ["missing-patient", "who-to-trust", "lighthouse-truth", "fact-vs-story"],
  "character:naehring": ["who-to-trust", "ward-c"],
  "character:dolores": ["dreams-dolores", "fact-vs-story"],
  "character:rachel": ["missing-patient", "marshals-arrival"],
  "character:noyce": ["ward-c", "who-to-trust"],
  "place:ferry": ["marshals-arrival"],
  "place:ashecliffe": ["marshals-arrival", "missing-patient", "who-to-trust"],
  "place:office": ["missing-patient", "who-to-trust", "lighthouse-truth"],
  "place:corridor": ["ward-c"],
  "place:lighthouse": ["lighthouse-truth", "fact-vs-story"],
  "place:cemetery": ["dreams-dolores", "fact-vs-story"],
}

const stalkerTopics: Record<string, string[]> = {
  "character:stalker": ["zone-trust", "desire-words", "room-threshold", "film-not-picnic"],
  "character:writer": ["writer-doubt", "desire-words", "room-threshold"],
  "character:professor": ["professor-aim", "desire-words", "room-threshold"],
  "character:wife": ["film-not-picnic", "zone-trust"],
  "character:daughter": ["film-not-picnic", "slow-looking"],
  "place:cafe": ["zone-trust", "desire-words"],
  "place:railway": ["slow-looking", "film-not-picnic", "zone-trust"],
  "place:flooded-ruins": ["slow-looking", "zone-trust"],
  "place:tunnel": ["zone-trust", "writer-doubt"],
  "place:sand-hall": ["desire-words", "professor-aim", "room-threshold"],
}

const eugeneOneginTopics: Record<string, string[]> = {
  "character:onegin": ["who-is-onegin", "garden-talk", "name-day-crack", "winter-morning", "late-petersburg"],
  "character:tatiana": ["two-sisters", "why-letter", "garden-talk", "reading-the-study", "late-petersburg", "essay-compose"],
  "character:lenskii": ["two-sisters", "name-day-crack", "winter-morning"],
  "character:olga": ["two-sisters", "name-day-crack"],
  "place:petersburg-youth": ["who-is-onegin", "creation-story", "onegin-stanza"],
  "place:larin-drawing-room": ["two-sisters", "essay-compose"],
  "place:writing-desk": ["why-letter"],
  "place:garden-path": ["garden-talk"],
  "place:winter-clearing": ["winter-morning"],
  "place:onegin-study": ["reading-the-study"],
  "place:petersburg-hall": ["late-petersburg"],
}

const arrivalTopics: Record<string, string[]> = {
  "character:louise": ["first-question", "language-time", "louise-choice", "memory-future"],
  "character:ian": ["first-question", "language-time", "weapon-gift", "science-boundary"],
  "character:weber": ["first-question", "weapon-gift"],
  "character:halpern": ["weapon-gift", "science-boundary"],
  "character:shang": ["shang-call", "weapon-gift"],
  "character:heptapod": ["first-question", "language-time", "weapon-gift"],
  "place:lecture-hall": ["first-question"],
  "place:field-camp": ["shang-call", "weapon-gift", "science-boundary"],
  "place:contact-chamber": ["first-question", "language-time", "weapon-gift"],
  "place:linguistics-desk": ["language-time", "science-boundary"],
  "place:lakeside-house": ["louise-choice", "memory-future"],
  "place:ship-passage": ["first-question", "language-time"],
}

const inceptionTopics: Record<string, string[]> = {
  "character:cobb": ["mal", "saito", "ending"],
  "character:ariadne": ["dream", "mal", "limbo"],
  "character:arthur": ["corridor", "kicks"],
  "character:eames": ["charles", "idea", "limbo"],
  "character:yusuf": ["corridor", "kicks", "limbo"],
  "character:fischer": ["charles", "limbo", "idea"],
  "character:saito": ["dream", "saito"],
  "character:mal": ["mal", "ending"],
  "character:browning": ["charles", "idea"],
  "character:maurice": ["charles", "idea"],
  "place:flight": ["dream", "saito", "ending"],
  "place:city": ["charles", "corridor", "kicks"],
  "place:hotel": ["charles", "corridor", "kicks"],
  "place:snow": ["idea", "limbo", "kicks"],
  "place:limbo": ["mal", "limbo", "saito"],
}

const interstellarTopics: Record<string, string[]> = {
  'character:cooper':['time','messages','tesseract'],
  'character:murph':['messages','tesseract','ending'],
  'character:brand':['mann','slingshot','ending'],
  'character:tom':['messages','ending'],
  'character:donald':['messages','plans'],
  'character:doyle':['time'],
  'character:case':['time','docking','slingshot'],
  'character:professor-brand':['plans'],
  'character:romilly':['time','messages'],
  'character:mann':['mann','plans','docking'],
  'character:tars':['tesseract','docking','slingshot'],
  'place:farm':['messages','tesseract','ending'],
  'place:endurance':['messages','docking','slingshot'],
  'place:miller':['time'],
  'place:mann-planet':['mann'],
  'place:tesseract':['tesseract','ending'],
}

const edenTopics: Record<string, string[]> = {
  "character:adam": ["father","eden","truth","gift","ending"],
  "character:charles": ["father","letters","cathy"],
  "character:samuel": ["home","eden","names","timshel"],
  "character:lee": ["lee","names","timshel","ending"],
  "character:cathy": ["cathy","truth","mother"],
  "character:cal": ["names","box","mother","gift","aron","ending"],
  "character:aron": ["names","box","gift","aron","ending"],
  "character:abra": ["box","abra","ending"],
  "character:cyrus": ["father","letters"], "character:liza": ["home","names"],
  "character:faye": ["faye"], "character:will": ["home","gift"],
  "place:faye": ["faye","truth","mother"], "place:forge": ["home"], "place:station": ["eden","lettuce"],
  "character:tom": ["care"], "character:dessie": ["care"],
  "place:valley": ["land","eden"], "place:hamilton": ["home","care"],
  "place:connecticut": ["father","letters"], "place:sanchez": ["eden","names","timshel"],
  "place:salinas": ["truth","lettuce","gift"], "place:kitchen": ["lee","names","timshel"],
}
export function resolveDiscussionTarget(
  world: World | null | undefined, bookmark: Bookmark, target?: DiscussionTarget | null,
  scenes?: readonly import("./onegin-scene-types").OneginScene[],
  crimeFocus?: readonly import("./crime-focus-types").CrimeFocus[],
  masterFocus?: readonly import("./master-book-focus-types").MasterFocus[],
): DiscussionSubject | null {
  if (!world || !target) return null
  if (target.kind === "scene") {
    if (world.workId === "eugene-onegin" && bookmark.kind === "chapter") {
      const selected = scenes?.find(s => s.id === target.id && s.chapter <= bookmark.index)
      if (selected) return {
        kind: "scene", id: selected.id, key: `scene:${selected.id}`, label: selected.title,
        facts: `${selected.locator}. «${selected.line}» ${selected.observation}`, prompts: [selected.question],
      }
    }
    if (world.workId === "master-and-margarita" && bookmark.kind === "chapter" && target.id.startsWith("master-chapter-")) {
      const page = masterFocus?.find(s => moonSceneId(s.chapter) === target.id && s.chapter <= bookmark.index)
      if (!page) return null
      // Keep earlier conversations from the chapter's original discussion prompt.
      const previous = world.confusionNodes.find(node =>
        node.unlockedAt.kind === "chapter" && node.unlockedAt.index === page.chapter)
      return {
        ...target, key: `scene:${previous?.id ?? target.id}`, label: page.title,
        facts: [moonChapterLabel(page.chapter), page.line && `«${page.line}»`, page.observation].filter(Boolean).join("\n"),
        prompts: [page.question],
      }
    }
    if (world.workId === "crime-and-punishment" && bookmark.kind === "chapter") {
      const page = crimeFocus?.find(s => crimeSceneId(s.chapter) === target.id && s.chapter <= bookmark.index)
      if (page) {
        // Keep the thread opened by earlier editions for this chapter.
        const previous = world.confusionNodes.find(node =>
          node.unlockedAt.kind === "chapter" && node.unlockedAt.index === page.chapter)
        return {
          ...target, key: `scene:${previous?.id ?? target.id}`, label: page.title,
          facts: [crimeChapterLabel(page.chapter), page.line && `«${page.line}»`, page.observation].filter(Boolean).join("\n"),
          prompts: [page.question],
        }
      }
    }
    const scene = world.confusionNodes.find(node => node.id === target.id && isUnlocked(node.unlockedAt, bookmark))
    if (!scene) return null
    return { ...target, key: `scene:${scene.id}`, label: (world.workId === "hero-of-our-time" && scene.shortTitle) || scene.title, facts: scene.summary ?? scene.title, prompts: [scene.title, ...(scene.discussionQuestion ? [scene.discussionQuestion] : [])] }
  }
  const entity = target.kind === "character" ? world.characters.find(c => c.id === target.id) : world.places.find(p => p.id === target.id)
  if (!entity?.name || !isUnlocked(entity.unlockedAt, bookmark)) return null
  const key = `${target.kind}:${entity.id}`
  const events = world.timeline.filter(e => isUnlocked(e.unlockedAt, bookmark) && (target.kind === "character" ? e.characterIds?.includes(entity.id) : e.placeIds?.includes(entity.id)))
  const ids = (world.workId === "east-of-eden" ? edenTopics : world.workId === "master-and-margarita" ? masterTopics : world.workId === "little-prince" ? littlePrinceTopics : world.workId === "harry-potter-film" ? harryTopics : world.workId === "inception" ? inceptionTopics : world.workId === "interstellar" ? interstellarTopics : world.workId === "crime-and-punishment" ? crimeTopics : world.workId === "dead-souls" ? soulsTopics : world.workId === "the-prestige" ? prestigeTopics : world.workId === "arrival" ? arrivalTopics : world.workId === "dead-poets-society" ? poetsTopics : world.workId === "truman-show" ? trumanTopics : world.workId === "shawshank-redemption" ? shawshankTopics : world.workId === "shutter-island" ? shutterIslandTopics : world.workId === "stalker" ? stalkerTopics : world.workId === "eugene-onegin" ? eugeneOneginTopics : world.workId === "nineteen-eighty-four" ? orwellTopics : world.workId === "jane-eyre" ? janeEyreTopics : world.workId === "flowers-for-algernon" ? flowersForAlgernonTopics : {})[key] ?? []
  const topics = ids.flatMap(id => world.confusionNodes.filter(n => n.id === id && isUnlocked(n.unlockedAt, bookmark)))
  const facts = [
    entity.name,
    "role" in entity ? entity.role : undefined,
    "note" in entity ? entity.note : undefined,
    ...events.map(e => e.label),
  ].filter((part): part is string => Boolean(part)).map(part => part.trim().replace(/[.!?]+$/, "")).join(". ")
  return { ...target, key, label: entity.name, facts,
    prompts: [...topics.slice(-3).map(n => n.title), `Что уже известно: ${entity.name}?`],
  }
}

export function discussionMessages(messages: ChatMessage[], workId: string, feature: "companion" | "explain", bookmark: Bookmark, key?: string) {
  return messages.filter(m => m.workId === workId && (m.feature ?? "companion") === feature && m.discussionKey === key && isUnlocked(m.bookmark, bookmark))
}
