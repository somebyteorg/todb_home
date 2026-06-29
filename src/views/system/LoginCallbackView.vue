<script setup lang="ts">
  import { onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { LoaderCircle } from '@lucide/vue'
  import { getUserInfo } from '@/api'
  import { useSignStore } from '@/stores/sign'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()

  onMounted(async () => {
    const apiKey = typeof route.query.api_key === 'string' ? route.query.api_key : ''

    if (apiKey) {
      sign.setToken(apiKey)

      try {
        const info = await getUserInfo()
        sign.setUserInfo(info)
      } catch {
        await sign.signOut()
      }
    }

    await router.replace('/')
  })
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <div class="app-surface flex items-center gap-3 rounded-xl px-5 py-4 text-sm text-slate-700 dark:text-slate-200">
      <LoaderCircle class="animate-spin text-sky-600" :size="20" />
      正在完成登录
    </div>
  </div>
</template>
