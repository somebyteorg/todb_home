import { inject, type InjectionKey } from 'vue'

export type ConfirmOptions = {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  tone?: 'danger' | 'primary'
}

export type ConfirmApi = {
  confirm: (options: ConfirmOptions) => Promise<boolean>
}

export const confirmKey: InjectionKey<ConfirmApi> = Symbol('confirm')

export function useConfirm() {
  const api = inject(confirmKey)

  if (!api) {
    throw new Error('Confirm provider is not installed')
  }

  return api
}
