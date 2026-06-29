<script setup lang="ts">
  defineProps<{
    label: string
    value?: string | number | null
  }>()
</script>

<template>
  <div class="min-w-0">
    <dt class="text-xs font-medium text-slate-500">{{ label }}</dt>
    <dd class="mt-1 truncate text-sm text-slate-900">
      <slot>{{ value || '未填写' }}</slot>
    </dd>
  </div>
</template>
