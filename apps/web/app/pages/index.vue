<script setup lang="ts">
import { ref } from 'vue'

const quickGames = [
  { id: 'guess', name: 'Викторина', art: 'quiz' },
  { id: 'draw', name: 'Рисование', art: 'draw' },
  { id: 'poll', name: 'Голосование', art: 'poll' },
] as const

const code = ref('')
function join() {
  const c = code.value.trim().toUpperCase()
  if (c.length === 4) navigateTo(`/play/${c}`)
}

useDootSeo({
  description:
    'Викторины, рисование и игры для компании. Ведущий открывает игру на большом экране, участники подключаются с телефонов.',
})
</script>

<template>
  <main>
    <div class="wrap">
      <section class="arcade-hero">
        <div class="arcade-intro">
          <h1>Играем<br />вместе</h1>
          <NuxtLink to="/explore" class="btn btn-primary btn-lg">
            Выбрать игру <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>
        <img class="arcade-art" src="/arcade/hero.png" alt="" fetchpriority="high" />
        <form class="arcade-join panel" @submit.prevent="join">
          <label for="room-code">Код комнаты</label>
          <input
            id="room-code"
            v-model="code"
            placeholder="ABCD"
            maxlength="4"
            minlength="4"
            required
            autocapitalize="characters"
            autocomplete="off"
            spellcheck="false"
            @input="code = code.toUpperCase()"
          />
          <button type="submit" class="btn btn-primary">Войти</button>
        </form>
      </section>

      <section class="quick-games" aria-labelledby="quick-games-title">
        <h2 id="quick-games-title">Игры</h2>
        <div class="quick-grid">
          <NuxtLink v-for="game in quickGames" :key="game.id" :to="'/game/' + game.id" class="quick-game">
            <span>{{ game.name }}</span>
            <img :src="'/arcade/' + game.art + '.png'" alt="" />
          </NuxtLink>
        </div>
      </section>

      <p class="project-credit">
        Оригинальный Doot создан <a href="https://hack.build">hack.build</a>.
        © 2026 участники проекта Doot ·
        <a href="https://github.com/virgilvox/doot-games/blob/main/LICENSE">Лицензия MIT</a>
      </p>
    </div>
  </main>
</template>

<style scoped>
.project-credit {
  margin: 0;
  padding: 8px 0 24px;
  color: var(--ink-soft);
  font-size: 13px;
  line-height: 1.5;
  text-align: center;
}

.project-credit a {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
