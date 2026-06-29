<script setup lang="ts">
  import { computed } from 'vue'
  import { X } from '@lucide/vue'

  const props = withDefaults(
    defineProps<{
      modelValue: string | number | null
      type?: string
      placeholder?: string
      required?: boolean
      disabled?: boolean
      maxlength?: number
      min?: string | number
      max?: string | number
      rows?: number
      multiline?: boolean
      showCount?: boolean
    }>(),
    {
      type: 'text',
      placeholder: '',
      required: false,
      disabled: false,
      multiline: false,
      rows: 4,
      maxlength: undefined,
      min: undefined,
      max: undefined,
      showCount: false,
    },
  )

  const emit = defineEmits<{
    'update:modelValue': [value: string | number | null]
  }>()

  function update(value: string) {
    if (value === '') {
      emit('update:modelValue', null)
      return
    }

    if (props.type === 'number') {
      let nextValue = Number(value)
      const minValue = props.min === undefined ? null : Number(props.min)
      const maxValue = props.max === undefined ? null : Number(props.max)

      if (!Number.isFinite(nextValue)) {
        emit('update:modelValue', null)
        return
      }

      if (minValue !== null && Number.isFinite(minValue)) {
        nextValue = Math.max(minValue, nextValue)
      }

      if (maxValue !== null && Number.isFinite(maxValue)) {
        nextValue = Math.min(maxValue, nextValue)
      }

      emit('update:modelValue', nextValue)
      return
    }

    emit('update:modelValue', value)
  }

  function clear() {
    emit('update:modelValue', null)
  }

  const valueLength = computed(() => String(props.modelValue ?? '').length)
</script>

<template>
  <div class="relative">
    <textarea
      v-if="multiline"
      :value="modelValue ?? ''"
      :rows="rows"
      :required="required"
      :disabled="disabled"
      :maxlength="maxlength"
      :placeholder="placeholder"
      class="form-input resize-y pr-10"
      @input="update(($event.target as HTMLTextAreaElement).value)"
    />
    <input
      v-else
      :value="modelValue ?? ''"
      :type="type"
      :required="required"
      :disabled="disabled"
      :maxlength="maxlength"
      :min="min"
      :max="max"
      :placeholder="placeholder"
      class="form-input pr-10"
      @input="update(($event.target as HTMLInputElement).value)"
    />
    <button
      v-if="modelValue !== null && modelValue !== '' && !disabled"
      type="button"
      class="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      aria-label="清空"
      @click="clear"
    >
      <X :size="14" />
    </button>
    <div v-if="showCount && maxlength" class="mt-1 text-right text-xs text-slate-400 dark:text-slate-500">{{ valueLength }} / {{ maxlength }}</div>
  </div>
</template>
