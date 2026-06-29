<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { RefreshCw, Search } from '@lucide/vue'
  import { getExternalPeople, setExternalPersonRelation } from '@/api'
  import type { ExternalPersonItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import FormField from '@/components/FormField.vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import { useConfirm } from '@/composables/confirm'
  import { externalPersonTypeLabel, externalPersonTypes } from '@/dict/person'
  import PersonExternalCard from '@/views/person/components/PersonExternalCard.vue'

  type ExternalAssociation = {
    sourceType: string
    item: ExternalPersonItem
  }

  const props = withDefaults(
    defineProps<{
      personId: string | number
      canEdit?: boolean
    }>(),
    {
      canEdit: false,
    },
  )

  const { confirm } = useConfirm()
  const current = ref<ExternalAssociation[]>([])
  const currentLoading = ref(false)
  const activeType = ref(externalPersonTypes[0]?.value || 'tmdb')
  const searchName = ref('')
  const searchRelationId = ref('')
  const searchResults = ref<ExternalPersonItem[]>([])
  const searching = ref(false)
  const savingRelationId = ref<string | number | null>(null)
  const error = ref('')
  const hasSearchInput = computed(() => Boolean(String(searchName.value || '').trim() || String(searchRelationId.value || '').trim()))

  async function loadCurrent() {
    currentLoading.value = true
    error.value = ''

    try {
      const results = await Promise.all(
        externalPersonTypes.map(async (type) => ({
          sourceType: type.value,
          result: await getExternalPeople({ type: type.value, person_id: props.personId, page_size: 50 }),
        })),
      )
      current.value = results.flatMap((entry) => entry.result.items.map((item) => ({ sourceType: entry.sourceType, item })))
    } catch (err) {
      error.value = err instanceof Error ? err.message : '外部人员关联加载失败。'
    } finally {
      currentLoading.value = false
    }
  }

  async function searchExternal() {
    if (!hasSearchInput.value) {
      error.value = '请填写外部姓名或外部人员ID后再搜索。'
      return
    }

    searching.value = true
    error.value = ''

    try {
      const result = await getExternalPeople({
        type: activeType.value,
        relation_name: searchName.value,
        relation_id: searchRelationId.value,
        is_relation: '0',
        page_size: 12,
      })
      searchResults.value = result.items
    } catch (err) {
      error.value = err instanceof Error ? err.message : '外部人员搜索失败。'
    } finally {
      searching.value = false
    }
  }

  async function linkExternal(item: ExternalPersonItem) {
    savingRelationId.value = item.relation_id
    error.value = ''

    try {
      await setExternalPersonRelation({ type: activeType.value, relation_id: item.relation_id, person_id: props.personId })
      const linkedItem = { ...item, person_id: Number(props.personId) || null }
      current.value = [
        ...current.value.filter((association) => !(association.sourceType === activeType.value && association.item.relation_id === item.relation_id)),
        { sourceType: activeType.value, item: linkedItem },
      ]
      searchResults.value = searchResults.value.filter((result) => result.relation_id !== item.relation_id)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '关联失败，请稍后重试。'
    } finally {
      savingRelationId.value = null
    }
  }

  async function unlinkExternal(association: ExternalAssociation) {
    const ok = await confirm({
      title: '取消外部关联',
      message: `确定取消 ${externalPersonTypeLabel(association.sourceType)} 人员“${association.item.name}”与当前内部人员的关联吗？`,
      confirmText: '取消关联',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    savingRelationId.value = association.item.relation_id
    error.value = ''

    try {
      await setExternalPersonRelation({ type: association.sourceType, relation_id: association.item.relation_id, person_id: null })
      current.value = current.value.filter((item) => !(item.sourceType === association.sourceType && item.item.relation_id === association.item.relation_id))

      if (association.sourceType === activeType.value) {
        const unlinkedItem = { ...association.item, person_id: null }
        const existsInResults = searchResults.value.some((item) => item.relation_id === association.item.relation_id)

        if (!existsInResults) {
          searchResults.value = [unlinkedItem, ...searchResults.value]
        } else {
          searchResults.value = searchResults.value.map((item) => (item.relation_id === association.item.relation_id ? unlinkedItem : item))
        }
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '取消关联失败，请稍后重试。'
    } finally {
      savingRelationId.value = null
    }
  }

  watch(
    () => props.personId,
    () => {
      void loadCurrent()
    },
  )

  onMounted(() => {
    void loadCurrent()
  })
</script>

<template>
  <SectionPanel title="外部人员关联">
    <template #actions>
      <AppButton size="sm" variant="ghost" :disabled="currentLoading" @click="loadCurrent">
        <RefreshCw :size="14" />
        刷新
      </AppButton>
    </template>

    <div class="grid gap-4">
      <p v-if="error" class="rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ error }}</p>

      <div v-if="currentLoading" class="py-6 text-center text-sm text-slate-500">正在读取外部关联</div>
      <div v-else-if="current.length" class="grid gap-3">
        <PersonExternalCard
          v-for="association in current"
          :key="`${association.sourceType}-${association.item.relation_id}`"
          :item="association.item"
          :source-type="association.sourceType"
          :can-edit="canEdit"
          :show-internal-action="false"
          :show-link-action="false"
          @unlink="unlinkExternal(association)"
        />
      </div>
      <p v-else class="rounded-md border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">暂未关联外部人员。</p>

      <div v-if="canEdit" class="grid gap-3 border-t border-slate-100 pt-4">
        <div class="grid gap-3 md:grid-cols-[160px_1fr_180px_auto]">
          <FormField label="平台">
            <SearchableSelect v-model="activeType" :options="externalPersonTypes" :clearable="false" :searchable="false" />
          </FormField>
          <FormField label="外部姓名">
            <ClearableInput v-model="searchName" placeholder="按外部平台姓名搜索" />
          </FormField>
          <FormField label="外部人员ID">
            <ClearableInput v-model="searchRelationId" placeholder="平台里的编号" />
          </FormField>
          <div class="flex items-end">
            <AppButton class="w-full" :disabled="searching" @click="searchExternal">
              <Search :size="15" />
              搜索
            </AppButton>
          </div>
        </div>

        <div v-if="searching" class="py-5 text-center text-sm text-slate-500">正在搜索外部人员</div>
        <div v-else-if="searchResults.length" class="grid gap-3">
          <PersonExternalCard
            v-for="item in searchResults"
            :key="`${activeType}-${item.relation_id}`"
            :item="item"
            :source-type="activeType"
            :can-edit="savingRelationId === null"
            :show-unlink-action="false"
            @link="linkExternal"
          />
        </div>
      </div>
    </div>
  </SectionPanel>
</template>
