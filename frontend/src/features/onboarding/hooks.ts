import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"

export interface OnboardingProgress {
  id: string
  current_step: string
  steps_completed: Record<string, boolean>
  is_completed: boolean
  completed_at: string | null
  created_at: string
  updated_at: string | null
}

export function useOnboarding(businessId: string) {
  return useQuery<OnboardingProgress>({
    queryKey: ["onboarding", businessId],
    queryFn: () => api.get(`/businesses/${businessId}/onboarding`),
    enabled: !!businessId,
  })
}

export function useUpdateOnboarding(businessId: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      current_step: string
      steps_completed: Record<string, boolean>
      is_completed?: boolean
    }) => {
      return api.put<OnboardingProgress>(`/businesses/${businessId}/onboarding`, {
        ...data,
        is_completed: data.is_completed ?? false,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["onboarding", businessId] })
    },
  })
}
