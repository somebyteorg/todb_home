<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { useTitle } from '@vueuse/core'
  import { RouterLink, RouterView, useRoute } from 'vue-router'
  import { BookOpen, Film, Home, LogIn, LogOut, Moon, Music, RotateCcwKey, ShieldCheck, Sun, UserCircle, Users } from '@lucide/vue'
  import { getUserInfo, rotateApiKey, updateAdultVisibility, upgradeUserRole } from '@/api'
  import AppButton from '@/components/AppButton.vue'
  import AppModal from '@/components/AppModal.vue'
  import ConfirmProvider from '@/components/ConfirmProvider.vue'
  import CopyButton from '@/components/CopyButton.vue'
  import { notify } from '@/composables/notification'
  import { useSignStore } from '@/stores/sign'
  import { useThemeStore } from '@/stores/theme'

  const route = useRoute()
  const pageTitle = useTitle('todb')
  watch(
    () => route.fullPath,
    () => {
      pageTitle.value = 'todb'
    },
    { immediate: true },
  )
  const sign = useSignStore()
  const theme = useThemeStore()
  const updatingAdult = ref(false)
  const inviteModalOpen = ref(false)
  const editGuideModalOpen = ref(false)
  const upgradingUser = ref(false)
  const resettingKey = ref(false)

  const navItems = [
    { label: '首页', to: '/', icon: Home, enabled: true },
    { label: '视频', to: '/video', icon: Film, enabled: true },
    { label: '音乐', to: '/music', icon: Music, enabled: true },
    { label: '人员', to: '/person', icon: Users, enabled: true },
  ]
  const roleLabels: Record<string, string> = {
    admin: '管理员',
    dev: '开发者',
    edit: '维护者',
    user: '用户',
  }
  const userRoleText = computed(() => {
    const knownRoles = ['admin', 'dev', 'edit', 'user']
    const labels = knownRoles.filter((role) => sign.roles.includes(role)).map((role) => roleLabels[role])
    const customRoles = sign.roles.filter((role) => !knownRoles.includes(role))

    labels.push(...customRoles)

    return labels.join('、')
  })

  function isActive(path: string) {
    if (path === '/') {
      return route.path === '/'
    }

    return route.path.startsWith(path)
  }

  function login() {
    window.location.href = '/api/sign'
  }

  async function logout() {
    await sign.signOut()
  }

  async function toggleAdultMode() {
    if (updatingAdult.value) {
      return
    }

    updatingAdult.value = true

    try {
      const result = await updateAdultVisibility()
      sign.setShowAdult(result.show_adult)
    } finally {
      updatingAdult.value = false
    }
  }

  async function joinCommunity() {
    if (upgradingUser.value) {
      return
    }

    upgradingUser.value = true

    try {
      const result = await upgradeUserRole()
      sign.setRoles(result.roles)
      inviteModalOpen.value = false
      notify({ message: '加入成功。', tone: 'success' })
      editGuideModalOpen.value = true
    } catch {
      notify({ message: '加入失败，请稍后再试。', tone: 'error' })
    } finally {
      upgradingUser.value = false
    }
  }

  async function resetApiKey() {
    if (resettingKey.value) {
      return
    }

    resettingKey.value = true

    try {
      const result = await rotateApiKey()
      sign.setToken(result.api_key)
      notify({ message: '密钥已重置。', tone: 'success' })
    } catch {
      notify({ message: '重置密钥失败，请稍后再试。', tone: 'error' })
    } finally {
      resettingKey.value = false
    }
  }

  async function refreshUserInfo() {
    if (!sign.isSignedIn) {
      return
    }

    try {
      const info = await getUserInfo()
      sign.setUserInfo(info)
    } catch {
      await sign.signOut()
    }
  }

  onMounted(() => {
    theme.applyTheme()
    void refreshUserInfo()
  })
</script>

<template>
  <ConfirmProvider>
    <div class="min-h-screen text-slate-900 transition-colors dark:text-slate-100">
      <header
        class="fixed inset-x-0 top-0 z-40 border-b border-white/70 bg-white/76 shadow-sm shadow-slate-950/5 backdrop-blur-xl transition-colors dark:border-slate-700/70 dark:bg-slate-900/78 dark:shadow-black/10"
      >
        <div class="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <RouterLink to="/" class="flex h-10 shrink-0 items-center rounded-lg px-1 text-xl font-black tracking-[0.18em] text-slate-950 transition-colors dark:text-white"> TODB </RouterLink>
          <nav class="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            <component
              :is="item.enabled ? RouterLink : 'span'"
              v-for="item in navItems"
              :key="item.label"
              :to="item.enabled ? item.to : undefined"
              class="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-all"
              :class="[
                item.enabled
                  ? isActive(item.to)
                    ? 'bg-white text-sky-700 shadow-sm ring-1 ring-sky-100 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-400/20'
                    : 'text-slate-600 hover:bg-white/72 hover:text-slate-950 hover:shadow-sm dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                  : 'cursor-not-allowed text-slate-300 dark:text-slate-700',
              ]"
            >
              <component :is="item.icon" :size="16" stroke-width="1.9" />
              {{ item.label }}
            </component>
          </nav>
          <div class="flex shrink-0 items-center gap-2">
            <button
              type="button"
              class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white/90 text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-white hover:text-slate-950 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white dark:focus:ring-offset-slate-950"
              :aria-label="theme.isDark ? '切换为日间主题' : '切换为夜间主题'"
              :title="theme.isDark ? '切换为日间主题' : '切换为夜间主题'"
              @click="theme.toggleTheme"
            >
              <Sun v-if="theme.isDark" :size="18" />
              <Moon v-else :size="18" />
            </button>
            <div v-if="sign.isSignedIn" class="group relative">
              <button
                type="button"
                class="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white/90 px-2.5 text-left shadow-sm transition hover:border-slate-300 hover:bg-white hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-900/90 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:focus:ring-offset-slate-950"
              >
                <img v-if="sign.avatar" :src="sign.avatar" alt="" class="h-6 w-6 rounded-full object-cover" />
                <UserCircle v-else class="text-slate-500 dark:text-slate-400" :size="20" />
                <span class="hidden max-w-28 truncate text-xs font-semibold text-slate-800 dark:text-slate-100 sm:block">{{ sign.username || '已登录' }}</span>
              </button>
              <div
                class="invisible absolute right-0 top-full z-50 w-56 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
              >
                <div
                  class="rounded-xl border border-slate-200 bg-white/96 p-2 shadow-xl shadow-slate-950/10 backdrop-blur-xl transition-colors dark:border-slate-700 dark:bg-slate-900/96 dark:shadow-black/30"
                >
                  <div v-if="userRoleText" class="border-b border-slate-100 px-2 py-2 dark:border-slate-800">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex min-w-0 items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <ShieldCheck class="shrink-0" :size="13" />
                        <span class="truncate">{{ userRoleText }}</span>
                      </div>
                      <button
                        type="button"
                        class="inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-sky-700 transition hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-500/15"
                        @click="editGuideModalOpen = true"
                      >
                        <BookOpen :size="13" />
                        编辑指南
                      </button>
                    </div>
                  </div>
                  <button
                    v-else
                    type="button"
                    class="mb-1 flex w-full items-center gap-2 rounded-md border-b border-slate-100 px-2 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-50 dark:border-slate-800 dark:text-sky-300 dark:hover:bg-sky-500/15"
                    @click="inviteModalOpen = true"
                  >
                    <Users :size="15" />
                    诚邀共建
                  </button>
                  <div class="grid gap-1" :class="userRoleText ? 'pt-2' : ''">
                    <button
                      type="button"
                      class="flex items-center justify-between gap-3 rounded-md px-2 py-2 text-sm text-slate-700 transition hover:bg-slate-100 disabled:cursor-wait disabled:opacity-70 dark:text-slate-200 dark:hover:bg-slate-800"
                      :disabled="updatingAdult"
                      @click="toggleAdultMode"
                    >
                      <span class="inline-flex items-center gap-2">
                        <ShieldCheck :size="15" />
                        成人模式
                      </span>
                      <span class="relative inline-flex h-5 w-9 items-center rounded-full transition" :class="sign.showAdult ? 'bg-sky-600' : 'bg-slate-200'" aria-hidden="true">
                        <span class="dark-keep-white inline-block h-4 w-4 rounded-full bg-white transition" :class="sign.showAdult ? 'translate-x-4' : 'translate-x-0.5'" />
                      </span>
                    </button>
                    <div class="grid grid-cols-2 gap-1">
                      <CopyButton :text="sign.user_token" label="复制密钥" copied-label="已复制" size="md" variant="ghost" class="rounded-md" />
                      <button
                        type="button"
                        class="inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-wait disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                        :disabled="resettingKey"
                        @click="resetApiKey"
                      >
                        <RotateCcwKey :size="13" />
                        {{ resettingKey ? '重置中' : '重置密钥' }}
                      </button>
                    </div>
                    <button
                      type="button"
                      class="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                      @click="logout"
                    >
                      <LogOut :size="15" />
                      退出登录
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <AppButton v-else size="sm" variant="primary" @click="login">
              <LogIn :size="16" />
              登录
            </AppButton>
          </div>
        </div>
      </header>
      <main class="mx-auto" :class="route.path === '/' ? 'max-w-none px-0 pt-16' : 'max-w-7xl px-4 pb-12 pt-24 sm:px-6 lg:px-8'">
        <RouterView v-slot="{ Component, route: viewRoute }">
          <KeepAlive>
            <component :is="Component" v-if="viewRoute.meta.keepAlive" :key="viewRoute.name || viewRoute.path" />
          </KeepAlive>
          <component :is="Component" v-if="!viewRoute.meta.keepAlive" :key="viewRoute.fullPath" />
        </RouterView>
      </main>
      <AppModal :open="inviteModalOpen" title="欢迎一起共建 TODB" @close="inviteModalOpen = false">
        <div class="space-y-5">
          <div class="space-y-2 text-sm leading-6 text-slate-600">
            <p>你可以自由完善条目、纠正错漏、补充最新资讯。</p>
            <p>让我们一起，打造更完善的资料库。</p>
          </div>
          <div class="flex justify-end gap-2">
            <AppButton variant="ghost" @click="inviteModalOpen = false">取消</AppButton>
            <AppButton variant="primary" :disabled="upgradingUser" @click="joinCommunity">
              {{ upgradingUser ? '加入中...' : '加入' }}
            </AppButton>
          </div>
        </div>
      </AppModal>
      <AppModal :open="editGuideModalOpen" title="编辑指南" @close="editGuideModalOpen = false">
        <div class="space-y-5">
          <div class="space-y-3 text-sm leading-6">
            <div class="rounded-md border border-sky-100 bg-sky-50 px-4 py-3">
              <p class="font-semibold text-sky-800">1. TMDB 有这个条目：请前往 TMDB 修改后再来 TODB 进行同步</p>
            </div>
            <div class="rounded-md border border-amber-100 bg-amber-50 px-4 py-3">
              <p class="font-semibold text-amber-800">2. 必须在 TODB 改：修改后请将修改的内容锁定防止被同步覆盖</p>
            </div>
            <div class="rounded-md border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p class="font-semibold text-emerald-800">3. TMDB 条目不对：请新建一个 TODB 条目进行维护</p>
            </div>
            <p class="rounded-md bg-slate-100 px-4 py-3 text-slate-700">总结：TMDB 条目改 TMDB；TODB 本地修改要锁定；不是同一个资源就新建。</p>
          </div>
          <div class="flex justify-end">
            <AppButton variant="primary" @click="editGuideModalOpen = false">知道了</AppButton>
          </div>
        </div>
      </AppModal>
    </div>
  </ConfirmProvider>
</template>
