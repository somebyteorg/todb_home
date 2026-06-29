<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { Plus, Search, X } from '@lucide/vue'
  import { queryPeople } from '@/api'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import { genderLabel, isVirtualPerson } from '@/dict/person'

  type ArtistPerson = {
    person_id?: number | null
    person_id_spotify?: number | null
    id?: number | null
    name: string
    original_name?: string | null
    gender?: string | null
    is_virtual?: boolean | number | string | null
    is_adult?: boolean | null
    tagline?: string | null
    image_profile?: string | null
  }

  const props = withDefaults(
    defineProps<{
      modelValue: number[]
      initialPeople?: ArtistPerson[]
    }>(),
    {
      initialPeople: () => [],
    },
  )

  const emit = defineEmits<{
    'update:modelValue': [value: number[]]
  }>()

  const keyword = ref('')
  const loading = ref(false)
  const results = ref<ArtistPerson[]>([])
  const knownPeople = ref<ArtistPerson[]>([])

  const selectedSet = computed(() => new Set(props.modelValue))
  const selectedPeople = computed(() => props.modelValue.map((id) => knownPeople.value.find((person) => personId(person) === id)).filter((person): person is ArtistPerson => Boolean(person)))
  const missingSelectedCount = computed(() => props.modelValue.length - selectedPeople.value.length)
  const unlinkedInitialPeople = computed(() => props.initialPeople.map(normalizePerson).filter((person) => !personId(person)))

  function personId(person: ArtistPerson) {
    return person.person_id ?? null
  }

  function normalizePerson(person: ArtistPerson): ArtistPerson {
    return {
      ...person,
      person_id: person.person_id ?? null,
    }
  }

  function displayPersonId(person: ArtistPerson) {
    return person.person_id
  }

  function personKey(person: ArtistPerson) {
    return personId(person) ?? `unlinked:${person.name}:${person.original_name || ''}`
  }

  function canAdd(person: ArtistPerson) {
    const id = personId(person)
    return id !== null && !selectedSet.value.has(id)
  }

  function removeSelected(person: ArtistPerson) {
    const id = personId(person)

    if (id !== null) {
      remove(id)
    }
  }

  function mergeKnown(people: ArtistPerson[]) {
    const merged = [...knownPeople.value]

    for (const rawPerson of people) {
      const person = normalizePerson(rawPerson)
      const id = personId(person)

      if (id === null) {
        continue
      }

      const index = merged.findIndex((item) => personId(item) === id)

      if (index === -1) {
        merged.push(person)
      } else {
        merged[index] = { ...merged[index], ...person }
      }
    }

    knownPeople.value = merged
  }

  async function search() {
    loading.value = true

    try {
      const result = await queryPeople({ name: keyword.value, page_size: 10 })
      results.value = result.items
      mergeKnown(result.items)
    } finally {
      loading.value = false
    }
  }

  function add(person: ArtistPerson) {
    const id = personId(person)

    if (id === null || selectedSet.value.has(id)) {
      return
    }

    mergeKnown([person])
    emit('update:modelValue', [...props.modelValue, id])
  }

  function remove(id: number) {
    emit(
      'update:modelValue',
      props.modelValue.filter((item) => item !== id),
    )
  }

  function secondLine(person: ArtistPerson) {
    const id = personId(person)
    return [`#${id}`, person.original_name, person.tagline].filter(Boolean).join(' / ')
  }

  function unlinkedPersonText(person: ArtistPerson) {
    return [person.name, person.original_name, person.tagline].filter(Boolean).join(' / ')
  }

  watch(
    () => props.initialPeople,
    (people) => mergeKnown(people),
    { immediate: true, deep: true },
  )
</script>

<template>
  <div class="grid gap-3">
    <div class="flex gap-2">
      <ClearableInput v-model="keyword" placeholder="搜索艺人姓名" />
      <AppButton :disabled="loading" @click="search">
        <Search :size="15" />
        {{ loading ? '搜索中' : '搜索' }}
      </AppButton>
    </div>

    <div v-if="results.length" class="grid gap-2 rounded-md border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
      <button
        v-for="person in results"
        :key="personKey(person)"
        type="button"
        class="grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-md p-2 text-left transition hover:bg-sky-50 dark:hover:bg-sky-500/10"
        :class="!personId(person) ? 'cursor-not-allowed opacity-70' : ''"
        :disabled="!personId(person)"
        @click="add(person)"
      >
        <AppImage :src="person.image_profile" :alt="person.name" ratio="profile" class="h-16 w-11 shrink-0 rounded border border-slate-100 dark:border-slate-800" />
        <span class="min-w-0">
          <span class="flex min-w-0 flex-wrap items-center gap-1.5">
            <span class="truncate text-sm font-semibold text-slate-950 dark:text-slate-50">{{ person.name }}</span>
            <span v-if="genderLabel(person.gender)" class="text-xs text-slate-500 dark:text-slate-400">/ {{ genderLabel(person.gender) }}</span>
            <span v-if="isVirtualPerson(person.is_virtual)" class="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">虚拟</span>
            <span v-if="person.is_adult" class="rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">成人</span>
          </span>
          <span v-if="secondLine(person)" class="mt-1 block truncate text-xs text-slate-500 dark:text-slate-400">{{ secondLine(person) }}</span>
        </span>
        <Plus v-if="canAdd(person)" :size="15" class="shrink-0 text-slate-400" />
        <span v-else-if="!personId(person)" class="shrink-0 rounded bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-200">未关联内部资料</span>
      </button>
    </div>

    <div
      v-if="unlinkedInitialPeople.length"
      class="grid gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200"
    >
      <div class="font-medium">以下艺人没有关联内部资料，不能保存为艺人：</div>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="person in unlinkedInitialPeople"
          :key="personKey(person)"
          class="max-w-full truncate rounded-md border border-amber-200 bg-white/70 px-2 py-1 dark:border-amber-400/30 dark:bg-slate-950/30"
        >
          {{ unlinkedPersonText(person) }}
        </span>
      </div>
    </div>

    <div v-if="selectedPeople.length" class="flex flex-wrap gap-2">
      <button
        v-for="person in selectedPeople"
        :key="personKey(person)"
        type="button"
        class="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700 transition hover:border-sky-300 hover:bg-sky-100 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-200 dark:hover:bg-sky-500/20"
        @click="removeSelected(person)"
      >
        {{ person.name }}<span v-if="displayPersonId(person)" class="text-sky-500 dark:text-sky-300">#{{ displayPersonId(person) }}</span>
        <X :size="13" />
      </button>
    </div>
    <div
      v-if="missingSelectedCount > 0 || !selectedPeople.length"
      class="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200"
    >
      <template v-if="missingSelectedCount > 0">当前资料中有 {{ missingSelectedCount }} 个艺人没有可用的内部人员资料，请选择已关联内部资料的艺人。</template>
      <template v-else>尚未选择艺人，请搜索并选择已关联内部资料的艺人。</template>
    </div>
  </div>
</template>
