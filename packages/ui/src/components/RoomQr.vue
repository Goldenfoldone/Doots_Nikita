<script setup lang="ts">
import { ref } from 'vue'
import QrCode from './QrCode.vue'
import RosterChips from './RosterChips.vue'

type Players = InstanceType<typeof RosterChips>['$props']['players']

const props = withDefaults(defineProps<{ code: string; url: string; size?: number; players?: Players; teams?: string[] }>(), {
  size: 168,
  players: () => [],
})

const dialog = ref<HTMLDialogElement | null>(null)
const link = ref<HTMLInputElement | null>(null)
const copyStatus = ref('')

function open() {
  copyStatus.value = ''
  dialog.value?.showModal()
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(props.url)
    copyStatus.value = 'Ссылка скопирована'
  } catch {
    link.value?.focus()
    link.value?.select()
    copyStatus.value = 'Скопируйте выделенную ссылку'
  }
}
</script>

<template>
  <button
    type="button"
    class="qr-trigger"
    aria-haspopup="dialog"
    aria-label="Увеличить QR-код комнаты"
    title="Увеличить QR-код"
    @click="open"
  >
    <QrCode :value="url" :size="size" />
  </button>

  <dialog ref="dialog" class="room-qr-dialog" aria-label="Подключение к комнате">
    <header class="dialog-header">
      <h2>Подключение к комнате</h2>
      <button
        type="button"
        class="close"
        aria-label="Закрыть окно"
        autofocus
        @click="dialog?.close()"
      >×</button>
    </header>
    <div class="room-qr-content">
      <section class="join-panel" aria-label="Данные для входа">
        <p>Отсканируйте QR-код камерой телефона</p>
        <QrCode :value="url" :size="960" class="large-qr" />
        <div class="room-code">
          <span>Код комнаты</span>
          <strong>{{ code }}</strong>
        </div>
        <div class="link-row">
          <input ref="link" :value="url" aria-label="Ссылка на комнату" readonly />
          <button type="button" class="copy" @click="copyLink">Копировать ссылку</button>
        </div>
        <p class="copy-status" role="status">{{ copyStatus }}</p>
      </section>

      <section class="players-panel" aria-label="Подключившиеся игроки">
        <div class="players-header">
          <h3>Игроки в комнате</h3>
          <span class="player-count" aria-live="polite">{{ players.length }}</span>
        </div>
        <div class="players-list">
          <RosterChips
            :players="players"
            :teams="teams"
            :max="0"
            empty-text="Ждём подключения игроков"
          />
        </div>
      </section>
    </div>
  </dialog>
</template>

<style scoped>
.qr-trigger {
  display: inline-flex;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: transparent;
  cursor: zoom-in;
}
.qr-trigger:focus-visible {
  outline: 3px solid var(--primary, #8b5cf6);
  outline-offset: 4px;
}
.room-qr-dialog {
  box-sizing: border-box;
  position: fixed;
  inset: 0;
  width: min(94vw, 1500px);
  max-width: none;
  max-height: 92dvh;
  margin: auto;
  padding: clamp(14px, 2.3vw, 36px);
  border: 1px solid var(--line-soft, #9187aa);
  border-radius: clamp(18px, 3vw, 32px);
  background: color-mix(in srgb, var(--surface, #f8f6ff) 87%, transparent);
  backdrop-filter: blur(16px);
  color: var(--ink, #20173c);
  font-family: inherit;
  box-shadow: 0 24px 80px #170e344d;
  overflow: auto;
}
.room-qr-dialog::backdrop {
  background: #17112d66;
}
.dialog-header,
.players-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.dialog-header {
  margin-bottom: clamp(12px, 2vw, 24px);
}
.dialog-header h2 {
  margin: 0;
  font-size: clamp(20px, 3vw, 36px);
}
.close {
  flex: 0 0 44px;
  height: 44px;
  border: 1px solid var(--line-soft, #9187aa);
  border-radius: 12px;
  background: var(--surface-2, #eee8ff);
  color: inherit;
  font: inherit;
  font-size: 30px;
  line-height: 1;
  cursor: pointer;
}
.room-qr-content {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(12px, 2vw, 24px);
}
.join-panel,
.players-panel {
  min-width: 0;
  padding: clamp(12px, 2vw, 24px);
  border: 1px solid var(--line-soft, #9187aa);
  border-radius: 20px;
}
.join-panel {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 10px;
  text-align: center;
  background: color-mix(in srgb, var(--primary, #8b5cf6) 10%, transparent);
}
.join-panel p,
.players-header h3 {
  margin: 0;
}
.large-qr {
  display: block;
  width: clamp(180px, calc(100dvh - 350px), 540px);
  max-width: 100%;
  height: auto;
  box-sizing: border-box;
  border-radius: 16px;
}
.room-code {
  display: grid;
}
.room-code strong {
  color: var(--primary, #6243bb);
  font: 800 clamp(28px, 6vmin, 56px)/1.1 monospace;
  letter-spacing: 0.12em;
  overflow-wrap: anywhere;
}
.link-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  width: 100%;
}
.link-row input,
.copy {
  padding: 8px 12px;
  border: 1px solid var(--line-soft, #9187aa);
  border-radius: 10px;
  background: var(--surface, white);
  color: inherit;
  font: inherit;
}
.link-row input {
  flex: 1 1 180px;
  min-width: 0;
}
.copy {
  cursor: pointer;
  font-weight: 700;
}
.copy-status {
  min-height: 1.25em;
}
.players-panel {
  background: color-mix(in srgb, var(--surface-2, #eee8ff) 70%, transparent);
}
.players-header h3 {
  font-size: clamp(17px, 2vw, 25px);
}
.player-count {
  padding: 5px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary, #8b5cf6) 18%, var(--surface, white));
  font-weight: 800;
}
.players-list {
  margin-top: 16px;
  max-height: min(55dvh, 560px);
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 2px;
}
@media (max-width: 680px) {
  .room-qr-content {
    grid-template-columns: minmax(0, 1fr);
  }
  .players-list {
    max-height: 32dvh;
  }
}
</style>
