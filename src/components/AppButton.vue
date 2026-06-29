<script setup lang="ts">
  import { computed } from 'vue'
  import { RouterLink, type RouteLocationRaw } from 'vue-router'

  const props = withDefaults(
    defineProps<{
      to?: RouteLocationRaw
      as?: 'button' | 'span'
      variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
      size?: 'sm' | 'md' | 'icon'
      type?: 'button' | 'submit' | 'reset'
      disabled?: boolean
    }>(),
    {
      variant: 'secondary',
      size: 'md',
      type: 'button',
      disabled: false,
      as: 'button',
    },
  )

  const classes = computed(() => [
    'inline-flex items-center justify-center gap-2 rounded-lg border font-medium shadow-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950',
    props.size === 'sm' ? 'h-8 px-3 text-xs' : '',
    props.size === 'md' ? 'h-9 px-4 text-sm' : '',
    props.size === 'icon' ? 'h-8 w-8 p-0 text-xs' : '',
    props.variant === 'primary'
      ? 'border-sky-600 bg-sky-600 text-white shadow-sky-900/10 hover:border-sky-700 hover:bg-sky-700 hover:shadow-md active:translate-y-px dark:border-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 dark:hover:text-slate-950'
      : '',
    props.variant === 'secondary'
      ? 'border-slate-200 bg-white/90 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-950 hover:shadow-md active:translate-y-px dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
      : '',
    props.variant === 'ghost'
      ? 'border-transparent bg-transparent text-slate-600 shadow-none hover:bg-white/70 hover:text-slate-950 hover:shadow-sm active:translate-y-px dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
      : '',
    props.variant === 'danger'
      ? 'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100 hover:shadow-md active:translate-y-px dark:border-rose-400/30 dark:bg-rose-500/12 dark:text-rose-200 dark:hover:bg-rose-500/20'
      : '',
    props.disabled ? 'pointer-events-none opacity-50' : '',
  ])
</script>

<template>
  <RouterLink v-if="to" :to="to" :class="classes">
    <slot />
  </RouterLink>
  <span v-else-if="as === 'span'" :class="classes">
    <slot />
  </span>
  <button v-else :type="type" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>
