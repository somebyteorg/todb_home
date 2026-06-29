<script setup lang="ts">
  import { computed } from 'vue'
  import type { PersonListItem } from '@/api/types'
  import AppImage from '@/components/AppImage.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import { genderLabel, personAgeLabel, personAgeTooltip } from '@/dict/person'
  import PersonEllipsisText from '@/views/person/components/PersonEllipsisText.vue'

  const props = defineProps<{
    item: PersonListItem
  }>()

  const genderText = computed(() => genderLabel(props.item.gender))
  const ageText = computed(() => personAgeLabel(props.item.birthday, props.item.deathday))
  const ageTooltip = computed(() => personAgeTooltip(props.item.birthday, props.item.deathday))
</script>

<template>
  <RouterLink :to="`/person/${item.person_id}`" class="app-card-hover group block rounded-xl border border-slate-200/80 bg-white/88 dark:border-slate-800 dark:bg-slate-900/88">
    <article class="grid grid-cols-[82px_1fr] gap-3 p-3 sm:grid-cols-[96px_1fr]">
      <div class="relative">
        <AppImage :src="item.image_profile" :alt="item.name" ratio="profile" class="rounded-lg border border-slate-100 ring-1 ring-slate-900/5 dark:border-slate-800 dark:ring-white/10" />
        <span v-if="item.is_adult" class="absolute left-2 top-2 inline-flex items-center rounded bg-rose-600/90 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">成人</span>
      </div>

      <div class="grid min-w-0 grid-rows-[auto_auto_minmax(0,1fr)] gap-2">
        <div class="min-w-0">
          <div class="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1 text-sm">
            <h3 class="truncate font-semibold text-slate-950 group-hover:text-sky-700 dark:text-slate-50 dark:group-hover:text-sky-300">{{ item.name }}</h3>
            <template v-if="genderText">
              <span class="text-slate-400">/</span>
              <span class="text-slate-600 dark:text-slate-300">{{ genderText }}</span>
            </template>
            <span v-if="ageText" class="text-slate-400">/</span>
            <AppTooltip v-if="ageText" :text="ageTooltip" side="bottom">
              <template #trigger>
                <span class="cursor-help text-slate-600 dark:text-slate-300">{{ ageText }}</span>
              </template>
            </AppTooltip>
          </div>
          <p v-if="item.original_name" class="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{{ item.original_name }}</p>
        </div>

        <PersonEllipsisText :text="item.tagline" muted />
        <PersonEllipsisText :text="item.biography" :lines="2" />
      </div>
    </article>
  </RouterLink>
</template>
