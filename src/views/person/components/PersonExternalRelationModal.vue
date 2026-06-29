<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { Check, Search } from '@lucide/vue'
  import { queryPeople, setExternalPersonRelation } from '@/api'
  import type { ExternalPersonItem, PersonListItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import AppModal from '@/components/AppModal.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import { genderLabel } from '@/dict/person'
  import PersonEllipsisText from '@/views/person/components/PersonEllipsisText.vue'

  const props = defineProps<{
    open: boolean
    sourceType: string
    item: ExternalPersonItem | null
  }>()

  const emit = defineEmits<{
    close: []
    saved: [payload: { relationId: string | number; personId: number }]
  }>()

  const keyword = ref('')
  const loading = ref(false)
  const savingId = ref<number | null>(null)
  const error = ref('')
  const results = ref<PersonListItem[]>([])

  function boolLabel(value: boolean | number | null | undefined, trueLabel: string, falseLabel: string) {
    if (value === null || value === undefined) {
      return ''
    }

    return value === true || value === 1 ? trueLabel : falseLabel
  }

  function resultMeta(person: PersonListItem) {
    return [person.name, genderLabel(person.gender), boolLabel(person.is_virtual, '虚拟人物', '非虚拟人物'), person.is_adult ? '成人' : '非成人'].filter(Boolean)
  }

  async function search() {
    loading.value = true
    error.value = ''

    try {
      const result = await queryPeople({ name: keyword.value, page_size: 10 })
      results.value = result.items
    } catch (err) {
      error.value = err instanceof Error ? err.message : '内部人员搜索失败。'
    } finally {
      loading.value = false
    }
  }

  async function choose(person: PersonListItem) {
    if (!props.item || person.person_id === props.item.person_id) {
      return
    }

    savingId.value = person.person_id
    error.value = ''

    try {
      await setExternalPersonRelation({
        type: props.sourceType,
        relation_id: props.item.relation_id,
        person_id: person.person_id,
      })
      emit('saved', { relationId: props.item.relation_id, personId: person.person_id })
    } catch (err) {
      error.value = err instanceof Error ? err.message : '关联失败，请稍后重试。'
    } finally {
      savingId.value = null
    }
  }

  watch(
    () => props.open,
    (open) => {
      if (!open || !props.item) {
        return
      }

      keyword.value = props.item.name || ''
      results.value = []
      error.value = ''
      void search()
    },
  )
</script>

<template>
  <AppModal :open="open && Boolean(item)" title="关联内部人员" description="选择一个内部人员，外部人员会挂到这条内部资料下。" size="lg" @close="emit('close')">
    <div v-if="item" class="grid gap-4">
      <div class="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-3">
        <AppImage :src="item.image_profile" :alt="item.name" ratio="profile" class="h-16 w-11 shrink-0 rounded border border-slate-100" />
        <div class="min-w-0">
          <h3 class="truncate text-sm font-semibold text-slate-950">{{ item.name }}</h3>
          <p v-if="genderLabel(item.gender)" class="mt-1 text-xs text-slate-500">{{ genderLabel(item.gender) }}</p>
        </div>
      </div>

      <div class="flex gap-2">
        <ClearableInput v-model="keyword" placeholder="搜索内部人员姓名" />
        <AppButton :disabled="loading" @click="search">
          <Search :size="15" />
          搜索
        </AppButton>
      </div>

      <p v-if="error" class="rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ error }}</p>
      <div v-if="loading" class="rounded-md border border-slate-200 bg-white p-5 text-center text-sm text-slate-500">正在搜索内部人员</div>
      <div v-else-if="results.length" class="grid gap-2">
        <div v-for="person in results" :key="person.person_id" class="grid grid-cols-[56px_1fr_auto] items-center gap-3 rounded-md border border-slate-200 bg-white p-2">
          <AppImage :src="person.image_profile" :alt="person.name" ratio="profile" class="h-16 w-11 shrink-0 rounded" />
          <div class="min-w-0">
            <div class="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1 text-sm">
              <template v-for="(text, index) in resultMeta(person)" :key="`${person.person_id}-${index}`">
                <span v-if="index > 0" class="text-slate-400">/</span>
                <span :class="index === 0 ? 'truncate font-semibold text-slate-950' : 'text-slate-600'">{{ text }}</span>
              </template>
            </div>
            <p v-if="person.original_name" class="mt-1 truncate text-xs text-slate-500">{{ person.original_name }}</p>
            <PersonEllipsisText :text="person.tagline" muted />
          </div>
          <AppButton size="sm" variant="primary" :disabled="savingId !== null || person.person_id === item.person_id" @click="choose(person)">
            <Check :size="14" />
            {{ person.person_id === item.person_id ? '已关联' : '选择' }}
          </AppButton>
        </div>
      </div>
      <p v-else class="rounded-md border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">没有匹配的内部人员。</p>
    </div>
  </AppModal>
</template>
