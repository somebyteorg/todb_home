<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { useClipboard, useTitle } from '@vueuse/core'
  import { ArrowLeft, Images, Pencil } from '@lucide/vue'
  import { useRoute, useRouter } from 'vue-router'
  import { getPerson } from '@/api'
  import type { PersonDetail } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppModal from '@/components/AppModal.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import DetailHero from '@/components/DetailHero.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import ExternalIdPanel from '@/components/ExternalIdPanel.vue'
  import ImageLibraryPanel from '@/components/ImageLibraryPanel.vue'
  import LoadingBlock from '@/components/LoadingBlock.vue'
  import LockButton from '@/components/LockButton.vue'
  import PermissionBar from '@/components/PermissionBar.vue'
  import { canManageContainer } from '@/composables/resourceAccess'
  import { relationTypes } from '@/config/relation'
  import { genderLabel, personAgeLabel, personAgeTooltip, personKindLabel } from '@/dict/person'
  import { useSignStore } from '@/stores/sign'
  import PersonExternalPanel from '@/views/person/components/PersonExternalPanel.vue'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const person = ref<PersonDetail | null>(null)
  const loading = ref(false)
  const error = ref('')
  const pageTitle = useTitle('todb')
  const imageModalOpen = ref(false)
  const canEditPerson = computed(() => canManageContainer(person.value?.is_can_edit ?? undefined, person.value?.is_lock, sign))
  const aliasList = computed(() => person.value?.also_known_as?.filter(Boolean) || [])
  const genderText = computed(() => genderLabel(person.value?.gender))
  const ageText = computed(() => personAgeLabel(person.value?.birthday, person.value?.deathday))
  const ageTooltip = computed(() => personAgeTooltip(person.value?.birthday, person.value?.deathday))
  const kindText = computed(() => personKindLabel(person.value?.is_virtual))
  const alternateNames = computed(() => [person.value?.original_name, ...aliasList.value].filter(Boolean).join(' / '))
  const personCode = computed(() => (person.value ? `todbp-${person.value.person_id}` : ''))
  const { copy: copyPersonCode, copied: copiedPersonCode, isSupported: isPersonCodeCopySupported } = useClipboard({ source: personCode })

  function copyPersonCodeTag() {
    const selectedText = window.getSelection()?.toString() || ''

    if (selectedText && personCode.value.includes(selectedText)) {
      return
    }

    if (personCode.value && isPersonCodeCopySupported.value) {
      void copyPersonCode(personCode.value)
    }
  }

  async function load() {
    loading.value = true
    error.value = ''

    try {
      const id = String(route.params.id)
      person.value = await getPerson(id)
      pageTitle.value = `${person.value.name} | todb`
    } catch (err) {
      error.value = err instanceof Error ? err.message : '资料加载失败'
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    void load()
  })
</script>

<template>
  <div class="grid gap-5">
    <div class="flex items-center justify-between gap-3">
      <AppButton variant="ghost" @click="router.back()">
        <ArrowLeft :size="16" />
        返回人员
      </AppButton>
      <AppButton v-if="person && canEditPerson" :to="`/person/${person.person_id}/edit`" variant="primary">
        <Pencil :size="16" />
        编辑
      </AppButton>
    </div>

    <LoadingBlock v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />

    <template v-else-if="person">
      <DetailHero :title="person.name" :description="null" empty-description="" :poster="person.image_profile" :backdrop="person.image_backdrop">
        <template #actions>
          <AppButton size="icon" class="shadow-sm" aria-label="更多图片" @click="imageModalOpen = true">
            <Images :size="16" />
          </AppButton>
          <ExternalIdPanel :relation-type="relationTypes.person" :relation-id="person.person_id" :can-edit="canEditPerson" />
          <PermissionBar compact :relation-type="relationTypes.person" :relation-id="person.person_id" :can-edit="canEditPerson" hide-lock />
          <LockButton :relation-type="relationTypes.person" :relation-id="person.person_id" :locked="Boolean(person.is_lock)" @change="person.is_lock = $event" />
        </template>
        <template #poster-corner>
          <span v-if="kindText" class="rounded bg-slate-950/80 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">{{ kindText }}</span>
          <span v-if="person.is_adult" class="rounded bg-rose-600/90 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">成人</span>
        </template>
        <template #title-line>
          <div class="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
            <h1 class="text-2xl font-semibold tracking-normal text-slate-950 sm:text-3xl">{{ person.name }}</h1>
            <template v-if="genderText">
              <span class="text-slate-400">/</span>
              <span class="text-sm font-medium text-slate-600 sm:text-base">{{ genderText }}</span>
            </template>
            <span v-if="ageText" class="text-slate-400">/</span>
            <AppTooltip v-if="ageText" :text="ageTooltip" side="bottom">
              <template #trigger>
                <span class="cursor-help text-sm font-medium text-slate-600 sm:text-base">{{ ageText }}</span>
              </template>
            </AppTooltip>
          </div>
        </template>
        <template #title-extra>
          <p v-if="alternateNames" class="text-sm text-slate-500">{{ alternateNames }}</p>
        </template>
        <template #extra>
          <div class="grid gap-3">
            <p v-if="person.tagline" class="text-sm font-medium leading-6 text-slate-600">{{ person.tagline }}</p>
            <p v-if="person.biography" class="whitespace-pre-line text-sm leading-6 text-slate-700">{{ person.biography }}</p>
          </div>
        </template>
        <template #meta>
          <div class="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span
              class="inline-flex h-7 select-text items-center rounded-md border px-2.5 text-xs font-semibold transition"
              :class="copiedPersonCode ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'"
              :title="copiedPersonCode ? '已复制' : '点击复制'"
              role="button"
              tabindex="0"
              @click="copyPersonCodeTag"
              @keydown.enter.prevent="copyPersonCodeTag"
              @keydown.space.prevent="copyPersonCodeTag"
            >
              {{ personCode }}
            </span>
            <template v-if="person.birthplace">
              <span class="text-slate-400">/</span>
              <span>{{ person.birthplace }}</span>
            </template>
          </div>
        </template>
      </DetailHero>

      <PersonExternalPanel :person-id="person.person_id" :can-edit="canEditPerson" />

      <AppModal :open="imageModalOpen" title="更多图片" size="xl" @close="imageModalOpen = false">
        <ImageLibraryPanel :relation-type="relationTypes.person" :relation-id="person.person_id" :types="['profile', 'backdrop']" :can-edit="canEditPerson" />
      </AppModal>
    </template>
  </div>
</template>
