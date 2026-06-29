import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useSignStore = defineStore(
  'sign',
  () => {
    const username = ref('')
    const avatar = ref<string | null>(null)
    const user_token = ref('')
    const roles = ref<string[]>([])
    const showAdult = ref(false)
    const accountUrl = ref('')

    const isSignedIn = computed(() => Boolean(user_token.value))
    const hasRoles = computed(() => roles.value.length > 0)
    const canLock = computed(() => roles.value.includes('edit') || roles.value.includes('admin'))

    function setToken(token: string) {
      user_token.value = token
    }

    function setUserInfo(payload: { nickname?: string | null; avatar?: string | null; roles?: string[]; show_adult?: boolean; account_url?: string }) {
      username.value = payload.nickname || ''
      avatar.value = payload.avatar || null
      roles.value = payload.roles || []
      showAdult.value = Boolean(payload.show_adult)
      accountUrl.value = payload.account_url || ''
    }

    function setShowAdult(value: boolean) {
      showAdult.value = value
    }

    function setRoles(value: string[]) {
      roles.value = value
    }

    async function signOut() {
      username.value = ''
      avatar.value = null
      user_token.value = ''
      roles.value = []
      showAdult.value = false
      accountUrl.value = ''
    }

    return {
      username,
      avatar,
      user_token,
      roles,
      showAdult,
      accountUrl,
      isSignedIn,
      hasRoles,
      canLock,
      setToken,
      setUserInfo,
      setShowAdult,
      setRoles,
      signOut,
    }
  },
  {
    persist: true,
  },
)

export default useSignStore
