<script lang="ts">
  import { ref as vueRef } from 'vue'

  const activeSelectId = vueRef<string | null>(null)
</script>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import type { CSSProperties } from 'vue'
  import { autoUpdate, flip, offset, shift, size, useFloating } from '@floating-ui/vue'
  import { ChevronDown, X } from '@lucide/vue'

  export type SelectOption = {
    value: string | number
    label: string
    keywords?: string
  }

  const props = withDefaults(
    defineProps<{
      modelValue: string | number | null
      options: SelectOption[]
      placeholder?: string
      disabled?: boolean
      clearable?: boolean
      searchable?: boolean
    }>(),
    {
      placeholder: '请选择',
      disabled: false,
      clearable: true,
      searchable: true,
    },
  )

  const emit = defineEmits<{
    'update:modelValue': [value: string | number | null]
  }>()

  const root = ref<HTMLElement | null>(null)
  const menu = ref<HTMLElement | null>(null)
  const open = ref(false)
  const query = ref('')
  const optionsMaxHeight = ref('240px')
  const selectId = `searchable-select-${Math.random().toString(36).slice(2)}`
  const dropdownMaxHeight = 320
  const dropdownMinHeight = 72
  const dropdownGap = 8

  const selectedOption = computed(() => props.options.find((item) => item.value === props.modelValue))
  const showSearch = computed(() => props.searchable && props.options.length > 5)
  const filteredOptions = computed(() => {
    if (!showSearch.value) {
      return props.options
    }

    const text = query.value.trim().toLowerCase()

    if (!text) {
      return props.options
    }

    return props.options.filter((item) => `${item.label} ${item.value} ${item.keywords || ''}`.toLowerCase().includes(text))
  })
  const floatingMiddleware = computed(() => [
    offset(dropdownGap),
    flip({ padding: dropdownGap }),
    shift({ padding: dropdownGap }),
    size({
      padding: dropdownGap,
      apply({ availableHeight, elements, rects }) {
        const panelHeight = Math.max(dropdownMinHeight, Math.min(dropdownMaxHeight, availableHeight))

        Object.assign(elements.floating.style, {
          width: `${rects.reference.width}px`,
          maxHeight: `${panelHeight}px`,
        })

        optionsMaxHeight.value = `${Math.max(48, panelHeight - (showSearch.value ? 60 : 16))}px`
      },
    }),
  ])
  const { floatingStyles, isPositioned, update } = useFloating(root, menu, {
    open,
    placement: 'bottom-start',
    strategy: 'fixed',
    transform: false,
    middleware: floatingMiddleware,
    whileElementsMounted: autoUpdate,
  })
  const menuStyle = computed<CSSProperties>(() => ({
    ...floatingStyles.value,
    visibility: isPositioned.value ? 'visible' : 'hidden',
  }))

  function select(value: string | number) {
    emit('update:modelValue', value)
    close()
  }

  function clear() {
    emit('update:modelValue', null)
    query.value = ''
  }

  async function toggleOpen() {
    if (props.disabled) {
      return
    }

    open.value = !open.value
    activeSelectId.value = open.value ? selectId : null

    if (open.value) {
      await nextTick()
      update()
    }
  }

  function close() {
    open.value = false
    if (activeSelectId.value === selectId) {
      activeSelectId.value = null
    }
    query.value = ''
  }

  function handleDocumentPointerDown(event: PointerEvent) {
    if (!open.value) {
      return
    }

    const target = event.target

    if (!(target instanceof Node)) {
      return
    }

    if (root.value?.contains(target) || menu.value?.contains(target)) {
      return
    }

    close()
  }

  watch(activeSelectId, (value) => {
    if (value !== selectId) {
      open.value = false
      query.value = ''
    }
  })

  watch(
    () => [filteredOptions.value.length, showSearch.value],
    async () => {
      if (!open.value) {
        return
      }

      await nextTick()
      update()
    },
  )

  onMounted(() => {
    document.addEventListener('pointerdown', handleDocumentPointerDown, true)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', handleDocumentPointerDown, true)
  })
</script>

<template>
  <div ref="root" class="relative">
    <div class="relative">
      <button type="button" class="form-input flex h-10 items-center justify-between gap-2 pr-16 text-left" :disabled="disabled" @click="toggleOpen">
        <span class="truncate" :class="selectedOption ? 'text-slate-900' : 'text-slate-400'">
          {{ selectedOption?.label || placeholder }}
        </span>
      </button>
      <button
        v-if="clearable && selectedOption && !disabled"
        type="button"
        class="absolute right-8 top-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        aria-label="清空"
        @click.stop="clear"
      >
        <X :size="13" />
      </button>
      <ChevronDown :size="15" class="pointer-events-none absolute right-3 top-3 text-slate-400" />
    </div>

    <Teleport to="body">
      <div
        v-if="open && !disabled"
        ref="menu"
        class="fixed z-[120] overflow-hidden rounded-xl border border-slate-200 bg-white/98 p-2 shadow-xl shadow-slate-950/10 backdrop-blur dark:border-slate-700 dark:bg-slate-900/98 dark:shadow-black/30"
        :style="menuStyle"
      >
        <div v-if="showSearch" class="relative">
          <input v-model="query" class="form-input h-9 pr-9" placeholder="搜索" />
          <button
            v-if="query"
            type="button"
            class="absolute right-2 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="清空"
            @click="query = ''"
          >
            <X :size="13" />
          </button>
        </div>
        <div class="overflow-auto" :class="showSearch ? 'mt-2' : ''" :style="{ maxHeight: optionsMaxHeight }">
          <button
            v-for="option in filteredOptions"
            :key="option.value"
            type="button"
            class="block w-full rounded-lg px-2 py-2 text-left text-sm transition hover:bg-sky-50 hover:text-sky-700 dark:hover:bg-sky-500/15 dark:hover:text-sky-200"
            :class="option.value === modelValue ? 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200' : 'text-slate-700 dark:text-slate-300'"
            @click="select(option.value)"
          >
            {{ option.label }}
          </button>
          <div v-if="filteredOptions.length === 0" class="px-2 py-4 text-center text-sm text-slate-400">没有匹配选项</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
