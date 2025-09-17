import {
  InvalidateQueryFilters,
  QueryKey,
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query'
import { HTTP_STATUS } from '../../constants'
import { CombinedErrorResponse } from '../../types'
import { errorMessage, toaster } from '../../utils/custom-functions'

function useApiPost<TInput, TResponse>(
  mutationKey: QueryKey,
  callback: (input: TInput) => Promise<TResponse>,
  options?: UseMutationOptions<TResponse, CombinedErrorResponse, TInput>,
) {
  const q = useQueryClient()

  return useMutation<TResponse, CombinedErrorResponse, TInput>({
    mutationKey,
    mutationFn: callback,
    ...options,
    onSuccess: (data, variables, context) => {
      for (let i = 1; i < mutationKey.length; i++) {
        q.invalidateQueries({ queryKey: [mutationKey[i]] } as InvalidateQueryFilters)
      }
      options?.onSuccess?.(data, variables, context)
    },
    onError: options?.onError ? ((error: CombinedErrorResponse) => {
      switch (error.status) {
        case HTTP_STATUS.UNAUTHORIZED:
          break
        default:
          toaster('error', errorMessage(error))
          break
      }
    }) : options?.onError,
  })
}

export default useApiPost
