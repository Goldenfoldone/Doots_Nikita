<script setup lang="ts">
import { flagshipGames, gameCatalog } from '@doot-games/games/catalog'
import { themeList } from '@doot-games/themes'
import { GameCover } from '@doot-games/ui'
import { computed, ref } from 'vue'

interface SavedGameSummary {
  id: string
  pluginId: string
  title: string
  themeId: string
  visibility: 'private' | 'unlisted' | 'public'
  authorName: string | null
  authorHandle: string | null
  description: string | null
  coverImage: string | null
  createdAt: number
}
const { data: pub } = await useFetch<{ games: SavedGameSummary[] }>('/api/games')
const publicGames = computed(() => pub.value?.games ?? [])
const gameByType = (id: string) => gameCatalog.find((game) => game.id === id)
const typeName = (id: string) => gameByType(id)?.name ?? id

// ---- filters -------------------------------------------------------------
const search = ref('')
const typeFilter = ref<string>('all')
const themeFilter = ref<string>('all')
const types = computed(() => gameCatalog.map((c) => ({ id: c.id, name: c.name })))

useDootSeo({
  title: 'Каталог игр Doot',
  description: 'Готовые игры Doot и игры сообщества. Любую можно провести на большом экране.',
})

const q = computed(() => search.value.trim().toLowerCase())
function textMatch(title: string, type: string) {
  return !q.value || title.toLowerCase().includes(q.value) || typeName(type).toLowerCase().includes(q.value)
}

// "Games From Doot": ready-to-play flagships, hosted directly. Listed
// alphabetically by name for a predictable, scannable grid.
const doot = computed(() =>
  flagshipGames
    .filter((g) => typeFilter.value === 'all' || g.id === typeFilter.value)
    .filter((g) => themeFilter.value === 'all') // flagships are theme-agnostic
    .filter((g) => textMatch(g.name, g.id))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name)),
)
// Community: public games published by others.
const community = computed(() =>
  publicGames.value
    .filter((g) => typeFilter.value === 'all' || g.pluginId === typeFilter.value)
    .filter((g) => themeFilter.value === 'all' || g.themeId === themeFilter.value)
    .filter((g) => textMatch(g.title, g.pluginId)),
)

// Spotlight Retro Arcade in the top feature slot (fall back to the first flagship
// if it is ever removed).
const FEATURED_ID = 'retro-arcade'
const featured = computed(
  () => flagshipGames.find((g) => g.id === FEATURED_ID) ?? flagshipGames[0] ?? null,
)
</script>

<template>
  <main>
    <div class="wrap">
      <section class="section" style="padding-top: 34px">
        <div class="section-head" style="margin-bottom: 18px">
          <h1 class="catalog-title">Каталог игр</h1>
        </div>

        <div class="toolbar">
          <div class="search">
            <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            <input v-model="search" type="search" placeholder="Найти игру или тему" aria-label="Поиск игр" />
          </div>
          <div class="chips">
            <div class="chip-row">
              <span id="filter-type-lbl" class="filter-lbl">Тип</span>
              <div class="chip-scroll" role="group" aria-labelledby="filter-type-lbl">
                <button class="chip" :class="{ on: typeFilter === 'all' }" :aria-pressed="typeFilter === 'all'" @click="typeFilter = 'all'">Все</button>
                <button v-for="t in types" :key="t.id" class="chip" :class="{ on: typeFilter === t.id }" :aria-pressed="typeFilter === t.id" @click="typeFilter = t.id">{{ t.name }}</button>
              </div>
            </div>
            <div class="chip-row">
              <span id="filter-theme-lbl" class="filter-lbl">Оформление</span>
              <div class="chip-scroll" role="group" aria-labelledby="filter-theme-lbl">
                <button class="chip" :class="{ on: themeFilter === 'all' }" :aria-pressed="themeFilter === 'all'" @click="themeFilter = 'all'">Все</button>
                <button v-for="t in themeList" :key="t.id" class="chip" :class="{ on: themeFilter === t.id }" :aria-pressed="themeFilter === t.id" @click="themeFilter = t.id">{{ t.name }}</button>
              </div>
            </div>
          </div>
        </div>

        <!-- featured Game From Doot -->
        <NuxtLink v-if="featured && !q && typeFilter === 'all' && themeFilter === 'all'" :to="`/game/${featured.id}`" class="feature">
          <div class="fcontent">
            <span class="fkick">Готовая игра Doot</span>
            <h2>{{ featured.name }}</h2>
            <p>{{ featured.description }}</p>
            <span class="btn btn-primary">Открыть игру</span>
          </div>
          <div class="fart"><GameCover :title="featured.name" :type="featured.id" :height="200" /></div>
        </NuxtLink>
      </section>

      <!-- Games From Doot: ready to play -->
      <section v-if="doot.length" class="section">
        <div class="section-head"><div><span class="kicker">Готово к запуску</span><h2>Игры Doot</h2></div></div>
        <div class="grid catalog-grid">
          <NuxtLink v-for="g in doot" :key="g.id" :to="`/game/${g.id}`" class="card catalog-card">
            <GameCover :title="g.name" :type="g.id" ratio="16 / 9" />
            <div class="card-body">
              <h3 class="card-title">{{ g.name }}</h3>
              <p class="card-desc">{{ g.description }}</p>
              <span class="card-cta">Открыть игру &rarr;</span>
            </div>
          </NuxtLink>
        </div>
      </section>

      <!-- Community: public games -->
      <section class="section">
        <div class="section-head"><div><span class="kicker">Игры сообщества</span><h2>Открытые игры</h2></div></div>
        <div v-if="community.length" class="grid catalog-grid">
          <div v-for="g in community" :key="g.id" class="card card-link catalog-card">
            <NuxtLink :to="`/g/${g.id}`" class="card-stretch" :aria-label="`${g.title}, view and host`" />
            <GameCover :title="g.title" :type="g.pluginId" :image="g.coverImage" ratio="16 / 9" />
            <div class="card-body">
              <h3 class="card-title">{{ g.title }}</h3>
              <p v-if="g.description?.trim() || gameByType(g.pluginId)" class="card-desc">
                {{ g.description?.trim() || gameByType(g.pluginId)?.description }}
              </p>
              <div class="card-meta">
                <span class="badge type">{{ typeName(g.pluginId) }}</span>
                <span class="badge">{{ g.themeId }}</span>
              </div>
              <NuxtLink v-if="g.authorHandle" :to="`/u/@${g.authorHandle}`" class="card-by card-by-link">от @{{ g.authorHandle }}</NuxtLink>
              <p v-else-if="g.authorName" class="card-by">от {{ g.authorName }}</p>
              <span class="card-cta">Открыть игру &rarr;</span>
            </div>
          </div>
        </div>
        <p v-else class="empty">
          Публичных игр пока нет. <NuxtLink to="/create" class="explore-link">Создайте игру</NuxtLink> и откройте к ней доступ, чтобы она появилась здесь.
        </p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.catalog-title {
  font-size: clamp(36px, 6vw, 64px);
  font-weight: 900;
  letter-spacing: -.05em;
}
.catalog-grid {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 255px), 1fr));
  gap: 20px;
}
.catalog-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: linear-gradient(160deg, var(--surface), var(--surface-2));
}
.catalog-card :deep(.cover) {
  flex: none;
  background-color: #100d25;
}
.catalog-card .card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 9px;
  padding: 18px;
}
.catalog-card .card-title {
  font-weight: 850;
  line-height: 1.15;
  overflow-wrap: anywhere;
}
.catalog-card .card-cta {
  align-self: flex-start;
  margin-top: auto;
  padding: 7px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary) 10%, var(--surface));
}
.catalog-card:hover .card-cta,
.catalog-card:focus-within .card-cta {
  background: var(--primary);
  color: var(--primary-ink);
}
.toolbar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 26px;
}
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--surface);
  border: var(--bd) solid var(--line);
  border-radius: 999px;
  padding: 13px 20px;
  box-shadow: var(--shadow-sm);
}
.search input {
  border: none;
  outline: none;
  background: transparent;
  font-size: 16px;
  font-weight: 600;
  width: 100%;
  color: var(--ink);
  font-family: inherit;
}
.search input::placeholder {
  color: var(--mute);
}
.search .ic {
  flex: none;
  width: 20px;
  height: 20px;
  stroke: currentColor;
  fill: none;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  color: var(--ink-soft);
}
.chips {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
/* One quiet, single-line row per filter group. The chips scroll sideways rather
   than wrapping into a tall block that crowds the page. */
.chip-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.chip-scroll {
  display: flex;
  gap: 9px;
  align-items: center;
  overflow-x: auto;
  flex-wrap: nowrap;
  padding-bottom: 2px;
  scrollbar-width: thin;
  -ms-overflow-style: none;
  scroll-snap-type: x proximity;
}
.chip-scroll::-webkit-scrollbar {
  height: 5px;
}
.chip-scroll::-webkit-scrollbar-thumb {
  background: var(--line);
  border-radius: 999px;
}
.filter-lbl {
  flex: none;
  width: 46px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--mute);
}
.chip {
  flex: none;
  scroll-snap-align: start;
  border: var(--bd) solid var(--line-soft);
  background: var(--surface);
  border-radius: 999px;
  padding: 8px 15px;
  font-weight: 700;
  font-size: 13px;
  color: var(--ink-soft);
  cursor: pointer;
  transition: all 0.12s;
  font-family: inherit;
}
.chip:hover {
  border-color: var(--line);
  color: var(--ink);
}
.chip.on {
  background: var(--ink);
  color: var(--bg);
  border-color: var(--line);
}
.feature {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  background: var(--surface);
  border: var(--bd) solid var(--line);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow);
  text-decoration: none;
  color: inherit;
  transition: transform 0.12s, box-shadow 0.12s;
}
.feature:hover {
  transform: translate(-2px, -3px);
  box-shadow: var(--shadow), var(--glow) color-mix(in srgb, var(--primary) 30%, transparent);
}
.fcontent {
  padding: 24px 26px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
}
.fkick {
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--primary);
  font-weight: 500;
}
.fcontent h2 {
  font-size: clamp(24px, 3vw, 30px);
  font-weight: 800;
  margin: 8px 0 8px;
  letter-spacing: -0.02em;
}
.fcontent p {
  font-size: 15px;
  color: var(--ink-soft);
  line-height: 1.45;
  margin-bottom: 16px;
  max-width: 42ch;
}
.fart {
  position: relative;
  min-height: 150px;
}
.fart :deep(.cover) {
  height: 100% !important;
  border-bottom: none;
  border-left: var(--bd) solid var(--line);
}
.card-desc {
  font-size: 14px;
  color: var(--ink-soft);
  line-height: 1.5;
  margin: 0 0 12px;
  overflow-wrap: anywhere;
}
.card-by {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-soft);
}
.card-cta {
  display: inline-block;
  margin-top: 4px;
  color: var(--primary);
  font-weight: 800;
  font-size: 14px;
}
.explore-link {
  color: var(--primary);
  font-weight: 700;
}
.empty {
  color: var(--ink-soft);
  padding: 16px 0 28px;
}
@media (max-width: 860px) {
  .feature {
    grid-template-columns: 1fr;
  }
  .fart {
    min-height: 160px;
    order: -1;
  }
  .fart :deep(.cover) {
    border-left: none;
    border-bottom: var(--bd) solid var(--line);
  }
}
</style>
