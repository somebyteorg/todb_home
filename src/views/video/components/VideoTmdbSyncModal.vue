<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { RefreshCw } from '@lucide/vue'
  import AppButton from '@/components/AppButton.vue'
  import AppModal from '@/components/AppModal.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import FormField from '@/components/FormField.vue'
  import { parseTmdbUrl, useTmdbSync } from '@/composables/tmdbSync'

  const props = defineProps<{
    open: boolean
  }>()

  const emit = defineEmits<{
    close: []
  }>()

  const syncUrl = ref<string | null>(null)
  const validationError = ref('')
  const tmdbSync = useTmdbSync()

  watch(
    () => props.open,
    (open) => {
      if (open) {
        syncUrl.value = null
        validationError.value = ''
        tmdbSync.error.value = ''
      }
    },
  )

  async function submitSync() {
    const payload = parseTmdbUrl(syncUrl.value)

    if (!payload) {
      validationError.value = '请填写有效的 TMDB 电影或剧集链接。'
      return
    }

    validationError.value = ''

    const ok = await tmdbSync.submit(payload)

    if (ok) {
      emit('close')
    }
  }
</script>

<template>
  <AppModal :open="open" title="同步外部视频" description="填写 TMDB 电影或剧集链接，系统会创建同步任务。" @close="$emit('close')">
    <form class="grid gap-4" @submit.prevent="submitSync">
      <FormField label="TMDB 链接" required>
        <ClearableInput v-model="syncUrl" required placeholder="https://www.themoviedb.org/movie/238 或 https://www.themoviedb.org/tv/1399" />
      </FormField>

      <p v-if="validationError || tmdbSync.error.value" class="rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-700">
        {{ validationError || tmdbSync.error.value }}
      </p>

      <div class="flex justify-end gap-2">
        <AppButton variant="ghost" @click="$emit('close')">取消</AppButton>
        <AppButton type="submit" variant="primary" :disabled="tmdbSync.syncing.value">
          <RefreshCw :size="15" />
          添加同步任务
        </AppButton>
      </div>
    </form>
  </AppModal>
</template>
