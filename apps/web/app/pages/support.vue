<script setup lang="ts">
import { DootLogo } from '@doot-games/ui'
</script>

<template>
  <main>
    <div class="wrap support">
      <div class="hero">
        <DootLogo :size="64" />
        <span class="kicker">Поддержать Doot</span>
        <h1>Сделано с любовью, <span class="hl">бесплатно для всех</span>.</h1>
        <p class="lead">
          Doot создан для друзей и всех, кто хочет поиграть вместе. Запуск и участие бесплатны, регистрация не нужна, а число участников не ограничено.
        </p>
        <p class="lead">
          Если Doot пригодился на вечеринке, встрече или уроке, вы можете поддержать проект. Взносы помогают оплачивать серверы, сохранять бесплатный доступ и создавать новые игры.
        </p>
        <div class="cta">
          <a class="btn btn-primary btn-lg" href="https://ko-fi.com/hackbuild" target="_blank" rel="noopener">
            ☕ Поддержать на Ko-fi
          </a>
          <a class="btn btn-ghost btn-lg" href="https://patreon.com/HackBuild" target="_blank" rel="noopener">
            Поддержать на Patreon
          </a>
        </div>
        <p class="madeby">
          Создатели проекта <b>Moheeb Zara</b> и <b>Danielle Marie Pereira</b> из
          <a href="https://hack.build" target="_blank" rel="noopener" class="hl-link">hack.build</a>. Спасибо, что играете!
        </p>
        <NuxtLink to="/explore" class="back">← Назад к играм</NuxtLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
.support {
  display: grid;
  place-items: center;
  min-height: 70vh;
  padding: 40px 24px;
}
.hero {
  max-width: 620px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}
.kicker {
  margin-top: 8px;
}
.hero h1 {
  font-size: clamp(34px, 6vw, 52px);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.05;
}
.hl {
  color: var(--primary);
}
.lead {
  font-size: 17px;
  line-height: 1.6;
  color: var(--ink-soft);
  max-width: 56ch;
}
.cta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin: 10px 0 6px;
}
.madeby {
  font-size: 15px;
  color: var(--ink-soft);
  line-height: 1.6;
  margin-top: 8px;
}
.madeby b {
  color: var(--ink);
}
.hl-link {
  color: var(--primary);
  font-weight: 700;
}
.back {
  margin-top: 16px;
  color: var(--ink-soft);
  font-weight: 700;
}
</style>
