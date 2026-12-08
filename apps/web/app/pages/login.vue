<script setup lang="ts">
/** Sign in or create an account. Auth only gates saving games, you never need
 *  it to host or play. */
import { computed, ref } from 'vue'

const route = useRoute()
const session = authClient.useSession()
const redirectTo = computed(() => (typeof route.query.redirect === 'string' ? route.query.redirect : '/explore'))

// Already signed in? Move along.
if (import.meta.client && session.value?.data?.user) navigateTo(redirectTo.value)

// Open in register mode when arriving from a "Sign up" CTA (?signup=1 or ?mode=register).
const mode = ref<'login' | 'register'>(
  route.query.signup != null || route.query.mode === 'register' ? 'register' : 'login',
)
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)
// Carry a typed email over to the reset page so they don't retype it.
const forgotLink = computed(() => (email.value ? { path: '/forgot-password', query: { email: email.value } } : '/forgot-password'))

async function submit() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  const res =
    mode.value === 'register'
      ? await authClient.signUp.email({ email: email.value, password: password.value, name: email.value.split('@')[0] || 'Player' })
      : await authClient.signIn.email({ email: email.value, password: password.value })
  busy.value = false
  if (res.error) {
    error.value = res.error.message ?? 'Something went wrong.'
    return
  }
  await navigateTo(redirectTo.value)
}
</script>

<template>
  <AuthCard :kicker="mode === 'login' ? 'С возвращением' : 'Присоединяйтесь к Doot'" :title="mode === 'login' ? 'Войти' : 'Создать аккаунт'">
    <p class="auth-note">Аккаунт нужен, чтобы <strong>сохранять</strong> игры. Запускать игры и участвовать можно без аккаунта.</p>
    <form class="auth-form" @submit.prevent="submit">
      <label class="sf-field">
        <span class="sf-label">Электронная почта</span>
        <!-- autocomplete="username" (not "email") is what password managers key a
             saved credential on; type="email" still gives the email keyboard. -->
        <input v-model="email" class="sf-input" type="email" autocomplete="username" required placeholder="you@example.com" />
      </label>
      <label class="sf-field">
        <span class="sf-label">Пароль</span>
        <input
          v-model="password"
          class="sf-input"
          type="password"
          :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
          required
          minlength="8"
          placeholder="Минимум 8 символов"
        />
      </label>
      <NuxtLink v-if="mode === 'login'" class="linkbtn auth-forgot" :to="forgotLink">Забыли пароль?</NuxtLink>
      <button class="btn btn-primary btn-lg btn-block" type="submit" :disabled="busy">
        {{ busy ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Создать аккаунт' }}
      </button>
      <p v-if="error" class="sf-error" role="alert">{{ error }}</p>
    </form>
    <p class="auth-toggle">
      <template v-if="mode === 'login'">
        Впервые здесь?
        <button type="button" class="linkbtn" @click="mode = 'register'; error = ''">Создать аккаунт</button>
      </template>
      <template v-else>
        Уже есть аккаунт?
        <button type="button" class="linkbtn" @click="mode = 'login'; error = ''">Войти</button>
      </template>
    </p>
  </AuthCard>
</template>
