<script setup lang="ts">
  import { computed } from 'vue'
  import { X } from '@lucide/vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import type { DictItem } from '@/dict'

  const props = defineProps<{
    modelValue: string[]
    options: DictItem[]
    placeholder?: string
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: string[]]
  }>()

  const selectedSet = computed(() => new Set(props.modelValue))
  const availableOptions = computed(() =>
    props.options
      .filter((item) => !selectedSet.value.has(item.code))
      .map((item) => ({
        value: item.code,
        label: `${item.name} / ${item.english} (${item.code})`,
        keywords: `${item.name} ${item.english} ${item.code}`,
      })),
  )

  const selectedItems = computed(() => props.modelValue.map((code) => props.options.find((item) => item.code === code) || { code, name: code, english: code }))

  function addSelected(value: string | number | null) {
    if (!value) {
      return
    }

    emit('update:modelValue', [...props.modelValue, String(value)])
  }

  function remove(code: string) {
    emit(
      'update:modelValue',
      props.modelValue.filter((item) => item !== code),
    )
  }
</script>

<template>
  <div class="grid gap-2">
    <SearchableSelect :model-value="null" :options="availableOptions" :placeholder="placeholder || '搜索并选择'" :clearable="false" @update:model-value="addSelected" />
    <div v-if="selectedItems.length" class="flex flex-wrap gap-2">
      <button
        v-for="item in selectedItems"
        :key="item.code"
        type="button"
        class="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700"
        @click="remove(item.code)"
      >
        {{ item.name }} ({{ item.code }})
        <X :size="13" />
      </button>
    </div>
    <p v-else class="text-xs text-slate-400">尚未选择。</p>
  </div>
</template>
