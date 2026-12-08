/**
 * Circuit Cypher, the robot rap battle (Mad Verse City-style) and a flagship
 * "Game From Doot". The robot raps the player the FIRST line of each couplet;
 * the player writes the line that rhymes back. Two couplets => a four-line verse.
 *
 * This is a CUSTOM-FLOW game: it ships `components` (a custom Host + Player) that
 * run a 1v1 tournament the generic block renderer can't sequence. The engine
 * collects everyone's verse in a single `bars` round (round 0), then stays parked
 * there while the host drives a head-to-head bracket as custom relay state (the
 * `/x/battle` channel): each matchup performs robot A's verse over a beat (TTS),
 * then robot B's, the crowd cheers and votes, and the winner is crowned. Cash
 * accumulates across matchups; the top MC takes the cypher. All of the pairing,
 * tallying, and payout is the pure, tested logic in `cypher-bracket.ts`.
 *
 * A fresh verse scaffold is drawn from a pool each play (`buildConfig`), so the
 * couplet leads differ room to room. The performance/beat are decorative; the
 * tournament runs (silently) where TTS or audio is unavailable.
 */
import { defineGame } from '@doot-games/sdk'
import { barsBlock } from '../../blocks/bars/block'
import { seededShuffle } from '../../runtime/derive'
import CircuitCypherHost from './Host.vue'
import CircuitCypherPlayer from './Player.vue'

interface Verse {
  couplets: Array<{ lead: string; rhymeWith: string }>
}

/** Robot-rap verse scaffolds. The robot raps `lead`; the player writes the line
 *  that rhymes with `rhymeWith`. Two couplets => a four-line verse. */
const VERSE_POOL: Verse[] = [
  { couplets: [
    { lead: "Я робот на сцене, и зал заряжён,", rhymeWith: "заряжён" },
    { lead: "Мой голос из стали, а ритм раскалён,", rhymeWith: "раскалён" },
  ] },
  { couplets: [
    { lead: "Мои микросхемы читают под бит,", rhymeWith: "бит" },
    { lead: "Твой старый процессор от шума кипит,", rhymeWith: "кипит" },
  ] },
  { couplets: [
    { lead: "Я шутки качаю быстрее ракет,", rhymeWith: "ракет" },
    { lead: "Твой панч не дошёл: потерялся пакет,", rhymeWith: "пакет" },
  ] },
  { couplets: [
    { lead: "Я слышу весь зал, развернув антенну,", rhymeWith: "антенну" },
    { lead: "Мой код оживает, когда я на сцене,", rhymeWith: "сцене" },
  ] },
  { couplets: [
    { lead: "В груди генератор, в динамике гром,", rhymeWith: "гром" },
    { lead: "Я в этот батл влетаю, как ток в каждый дом,", rhymeWith: "дом" },
  ] },
  { couplets: [
    { lead: "Меня собрали в цеху из титана,", rhymeWith: "титана" },
    { lead: "А теперь мой куплет долетает с экрана,", rhymeWith: "экрана" },
  ] },
  { couplets: [
    { lead: "Ошибка в системе: не найден ответ,", rhymeWith: "ответ" },
    { lead: "Я вынес свой вердикт и включаю свет,", rhymeWith: "свет" },
  ] },
  { couplets: [
    { lead: "У меня в процессоре хватит огня,", rhymeWith: "огня" },
    { lead: "Попробуй прочитать хоть быстрее меня,", rhymeWith: "меня" },
  ] },
  { couplets: [
    { lead: "Я с битом на связи и знаю расклад,", rhymeWith: "расклад" },
    { lead: "У тебя батарейки просят пощад,", rhymeWith: "пощад" },
  ] },
  { couplets: [
    { lead: "Гудят шестерёнки, настала пора,", rhymeWith: "пора" },
    { lead: "Мой алгоритм разгоняется с утра,", rhymeWith: "утра" },
  ] },
  { couplets: [
    { lead: "Включаю систему и вижу весь зал,", rhymeWith: "зал" },
    { lead: "Твой трек загрузился, но бит опоздал,", rhymeWith: "опоздал" },
  ] },
  { couplets: [
    { lead: "На мне титан, я не знаю преград,", rhymeWith: "преград" },
    { lead: "Мой код без ошибок — так пишет отряд,", rhymeWith: "отряд" },
  ] },
  { couplets: [
    { lead: "Я даже в двоичном сумею читать,", rhymeWith: "читать" },
    { lead: "Вам хватит секунды, чтоб бит разобрать,", rhymeWith: "разобрать" },
  ] },
  { couplets: [
    { lead: "В груди генератор гремит, словно бас,", rhymeWith: "бас" },
    { lead: "Мой новый куплет улетает в запас,", rhymeWith: "запас" },
  ] },
  { couplets: [
    { lead: "Я помню все панчи, мой кеш не пустой,", rhymeWith: "пустой" },
    { lead: "Жми кнопку перезапуска, бит уже мой,", rhymeWith: "мой" },
  ] },
  { couplets: [
    { lead: "Логические схемы раскрыли секрет,", rhymeWith: "секрет" },
    { lead: "Мой голос из будущего шлёт вам привет,", rhymeWith: "привет" },
  ] },
]

/** One write round carrying the whole scaffold pool as per-player `variants`: the
 *  custom Host assigns each performer a DIFFERENT scaffold so everyone writes a
 *  different rap (the base `couplets` is the fallback). The battle itself is
 *  custom relay state, not engine rounds. */
function writeRound(verses: Verse[]) {
  const pool = verses.length ? verses : VERSE_POOL
  return {
    block: 'bars',
    content: {
      subject: 'The Cypher',
      prompt: "Допишите к каждой строке ещё одну в рифму.",
      couplets: pool[0]!.couplets,
      variants: pool.map((v) => ({ couplets: v.couplets })),
      maxLength: 70,
      timer: 90,
    },
  }
}

export const circuitCypher = defineGame({
  manifest: {
    id: 'circuit-cypher',
    name: 'Рэп-батл роботов',
    version: '0.3.0',
    description: 'Напишите рифмованные строки для роботов. Зрители выберут победителя батла.',
    author: 'Doot',
    capabilities: ['timer', 'music'],
    minPlayers: 3,
    flagship: true,
  },
  blocks: [barsBlock],
  components: { Host: CircuitCypherHost, Player: CircuitCypherPlayer },
  defaultConfig: { title: 'Рэп-батл роботов', rounds: [writeRound(VERSE_POOL)] },
  buildConfig: (seed: string) => ({
    title: 'Рэп-батл роботов',
    rounds: [writeRound(seededShuffle(`cypher:${seed}`)(VERSE_POOL))],
  }),
})
