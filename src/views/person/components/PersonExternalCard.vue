<script setup lang="ts">
  import { computed } from 'vue'
  import { ExternalLink, Link, Link2Off, UserRound } from '@lucide/vue'
  import type { ExternalPersonItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import ExternalIdPanel from '@/components/ExternalIdPanel.vue'
  import { relationTypes } from '@/config/relation'
  import { externalPersonUrl, genderLabel, personAgeLabel, personAgeTooltip, personKindLabel } from '@/dict/person'
  import PersonEllipsisText from '@/views/person/components/PersonEllipsisText.vue'

  const props = withDefaults(
    defineProps<{
      item: ExternalPersonItem
      sourceType: string
      canEdit?: boolean
      compact?: boolean
      showInternalAction?: boolean
      showLinkAction?: boolean
      showUnlinkAction?: boolean
    }>(),
    {
      canEdit: false,
      compact: false,
      showInternalAction: true,
      showLinkAction: true,
      showUnlinkAction: true,
    },
  )

  defineEmits<{
    link: [item: ExternalPersonItem]
    unlink: [item: ExternalPersonItem]
  }>()

  const isRelated = computed(() => props.item.person_id !== null && props.item.person_id !== undefined)
  const externalUrl = computed(() => externalPersonUrl(props.sourceType, props.item))
  const isTmdb = computed(() => props.sourceType === 'tmdb')
  const genderText = computed(() => genderLabel(props.item.gender))
  const ageText = computed(() => personAgeLabel(props.item.birthday, props.item.deathday))
  const ageTooltip = computed(() => personAgeTooltip(props.item.birthday, props.item.deathday))
  const kindText = computed(() => personKindLabel(props.item.is_virtual))
</script>

<template>
  <article class="app-card-hover h-full rounded-xl border border-slate-200/80 bg-white/88 p-3 dark:border-slate-800 dark:bg-slate-900/88">
    <div class="grid h-full gap-3" :class="compact ? 'grid-cols-[54px_1fr]' : 'grid-cols-[82px_1fr] sm:grid-cols-[96px_1fr]'">
      <div class="relative">
        <AppImage :src="item.image_profile" :alt="item.name" ratio="profile" class="rounded-lg border border-slate-100 ring-1 ring-slate-900/5 dark:border-slate-800 dark:ring-white/10" />
        <div v-if="kindText || item.is_adult" class="absolute left-2 top-2 flex max-w-[calc(100%-1rem)] flex-wrap gap-1">
          <span v-if="kindText" class="inline-flex items-center rounded bg-slate-950/80 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">{{ kindText }}</span>
          <span v-if="item.is_adult" class="inline-flex items-center rounded bg-rose-600/90 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">成人</span>
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-3">
        <div class="grid min-w-0 gap-2">
          <div v-if="isTmdb" class="grid min-w-0 gap-2">
            <div class="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1 text-sm">
              <h3 class="truncate font-semibold text-slate-950 dark:text-slate-50">{{ item.name }}</h3>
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
            <p v-if="item.original_name" class="truncate text-xs text-slate-500 dark:text-slate-400">{{ item.original_name }}</p>
            <PersonEllipsisText :text="item.tagline" muted />
            <PersonEllipsisText :text="item.biography" :lines="2" />
          </div>

          <div v-else class="min-w-0">
            <h3 class="truncate text-sm font-semibold text-slate-950 dark:text-slate-50">{{ item.name }}</h3>
            <p v-if="item.original_name" class="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{{ item.original_name }}</p>
          </div>
        </div>

        <div class="mt-auto flex flex-wrap items-center gap-2">
          <ExternalIdPanel v-if="isTmdb" :relation-type="relationTypes.personExtTmdb" :relation-id="item.relation_id" :can-edit="canEdit" readonly />
          <AppButton v-if="showInternalAction && isRelated" size="sm" variant="ghost" :to="`/person/${item.person_id}`" @click.stop>
            <UserRound :size="14" />
            内部资料
          </AppButton>
          <a
            v-if="externalUrl"
            :href="externalUrl"
            target="_blank"
            rel="noreferrer"
            class="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white/90 px-3 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-white hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            @click.stop
          >
            <ExternalLink :size="14" />
            打开
          </a>
          <AppButton v-if="canEdit && showLinkAction" size="sm" variant="primary" @click.stop="$emit('link', item)">
            <Link :size="14" />
            {{ isRelated ? '改关联' : '关联' }}
          </AppButton>
          <AppButton v-if="canEdit && showUnlinkAction && isRelated" size="sm" variant="danger" @click.stop="$emit('unlink', item)">
            <Link2Off :size="14" />
            取消关联
          </AppButton>
        </div>
      </div>
    </div>
  </article>
</template>
