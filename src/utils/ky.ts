import ky from 'ky'
import NProgress from 'nprogress'
import { notify } from '@/composables/notification'
import signStore from '@/stores/sign'

export { ky }

NProgress.configure({ showSpinner: true })

async function notifyValidationError(response: Response) {
  try {
    const data = (await response.clone().json()) as { message?: string }

    if (data.message) {
      notify({
        title: '请求错误',
        message: data.message,
        tone: 'error',
      })
    }
  } catch {
    notify({
      title: '请求错误',
      message: '请求参数有误',
      tone: 'error',
    })
  }
}

const instance = ky.create({
  timeout: 1000 * 30,
  retry: 0,
  hooks: {
    beforeRequest: [
      (request) => {
        NProgress.start()

        const token = signStore().user_token

        if (token) {
          request.headers.set('Authorization', `Bearer ${token}`)
        }
      },
    ],
    afterResponse: [
      async (_request, _options, response) => {
        NProgress.done()

        switch (response.status) {
          case 401:
            await signStore().signOut()
            break
          case 403:
          case 422:
          case 429:
            await notifyValidationError(response)
            break
          default:
            break
        }
      },
    ],
    beforeError: [
      (error) => {
        NProgress.done()
        return error
      },
    ],
  },
})

export default instance
