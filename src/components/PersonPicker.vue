<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { Plus, Search, X } from '@lucide/vue'
  import { queryPeople } from '@/api'
  import type { PersonListItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import ClearableInput from '@/components/ClearableInput.vue'

  const props = defineProps<{
    modelValue: number[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: number[]]
  }>()

  const keyword = ref('')
  const loading = ref(false)
  const results = ref<PersonListItem[]>([])
  const knownPeople = ref<PersonListItem[]>([])

  const selectedSet = computed(() => new Set(props.modelValue))
  const selectedPeople = computed(() =>
    props.modelValue.map(
      (id) =>
        knownPeople.value.find((person) => person.person_id === id) || {
          person_id: id,
          name: `人员 ${id}`,
          original_name: null,
          tagline: null,
          biography: null,
          birthday: null,
          deathday: null,
          gender: null,
          birthplace: null,
          is_virtual: null,
          is_adult: false,
          image_profile: null,
          image_backdrop: null,
        },
    ),
  )

  async function search() {
    loading.value = true

    try {
      const result = await queryPeople({ name: keyword.value, page_size: 10 })
      results.value = result.items
      const merged = [...knownPeople.value]

      for (const person of result.items) {
        if (!merged.some((item) => item.person_id === person.person_id)) {
          merged.push(person)
        }
      }

      knownPeople.value = merged
    } finally {
      loading.value = false
    }
  }

  function add(person: PersonListItem) {
    if (selectedSet.value.has(person.person_id)) {
      return
    }

    if (!knownPeople.value.some((item) => item.person_id === person.person_id)) {
      knownPeople.value = [...knownPeople.value, person]
    }

    emit('update:modelValue', [...props.modelValue, person.person_id])
  }

  function remove(personId: number) {
    emit(
      'update:modelValue',
      props.modelValue.filter((id) => id !== personId),
    )
  }
</script>

<template>
  <div class="grid gap-3">
    <div class="flex gap-2">
      <ClearableInput v-model="keyword" placeholder="搜索姓名" />
      <AppButton :disabled="loading" @click="search">
        <Search :size="15" />
        搜索
      </AppButton>
    </div>
    <div v-if="results.length" class="grid gap-2 rounded-md border border-slate-200 bg-white p-2">
      <button v-for="person in results" :key="person.person_id" type="button" class="flex items-center gap-3 rounded-md p-2 text-left transition hover:bg-sky-50" @click="add(person)">
        <AppImage :src="person.image_profile" :alt="person.name" ratio="profile" class="h-12 w-8 shrink-0 rounded" />
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-medium text-slate-900">{{ person.name }}</span>
          <span class="block truncate text-xs text-slate-500">{{ person.original_name || `编号 ${person.person_id}` }}</span>
        </span>
        <Plus v-if="!selectedSet.has(person.person_id)" :size="15" class="text-slate-400" />
      </button>
    </div>
    <div v-if="selectedPeople.length" class="flex flex-wrap gap-2">
      <button
        v-for="person in selectedPeople"
        :key="person.person_id"
        type="button"
        class="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700"
        @click="remove(person.person_id)"
      >
        {{ person.name }}
        <span class="text-sky-500">#{{ person.person_id }}</span>
        <X :size="13" />
      </button>
    </div>
    <p v-else class="text-xs text-slate-400">尚未选择艺人。</p>
  </div>
</template>
