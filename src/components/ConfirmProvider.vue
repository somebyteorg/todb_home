<script setup lang="ts">
  import { provide, reactive, ref } from 'vue'
  import AppButton from '@/components/AppButton.vue'
  import { confirmKey, type ConfirmOptions } from '@/composables/confirm'

  const visible = ref(false)
  const options = reactive<Required<ConfirmOptions>>({
    title: '',
    message: '',
    confirmText: '确认',
    cancelText: '取消',
    tone: 'primary',
  })

  let resolver: ((value: boolean) => void) | null = null

  function confirm(nextOptions: ConfirmOptions) {
    options.title = nextOptions.title
    options.message = nextOptions.message
    options.confirmText = nextOptions.confirmText || '确认'
    options.cancelText = nextOptions.cancelText || '取消'
    options.tone = nextOptions.tone || 'primary'
    visible.value = true

    return new Promise<boolean>((resolve) => {
      resolver = resolve
    })
  }

  function close(value: boolean) {
    visible.value = false
    resolver?.(value)
    resolver = null
  }

  provide(confirmKey, { confirm })
</script>

<template>
  <slot />
  <Teleport to="body">
    <div v-if="visible" class="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
      <div class="w-full max-w-md rounded-xl border border-slate-200 bg-white/96 p-5 shadow-2xl shadow-slate-950/15 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/96 dark:shadow-black/40">
        <h2 class="text-base font-semibold text-slate-950 dark:text-slate-50">{{ options.title }}</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{{ options.message }}</p>
        <div class="mt-5 flex justify-end gap-2">
          <AppButton variant="ghost" @click="close(false)">{{ options.cancelText }}</AppButton>
          <AppButton :variant="options.tone === 'danger' ? 'danger' : 'primary'" @click="close(true)">
            {{ options.confirmText }}
          </AppButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
