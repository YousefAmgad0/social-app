
import { AxiosError, isAxiosError } from 'axios'

export function isNetworkError(error: unknown): boolean {
  return (
    isAxiosError(error) &&
    error.code === AxiosError.ERR_NETWORK
  )
}
