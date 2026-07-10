import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"

interface IndustryTemplate {
  id: string
  name: string
  slug: string
  description: string | null
  enabled_modules: string[]
  is_active: boolean
}

interface Business {
  id: string
  name: string
  slug: string
  industry_template_id: string
  enabled_modules: string[]
  tax_id: string | null
  address: string | null
  phone: string | null
  is_active: boolean
  created_at: string
}

export function useTemplates() {
  return useQuery<IndustryTemplate[]>({
    queryKey: ["industry-templates"],
    queryFn: () => api.get("/businesses/industry-templates"),
    staleTime: Infinity,
  })
}

export function useBusinesses() {
  return useQuery<Business[]>({
    queryKey: ["businesses"],
    queryFn: () => api.get("/businesses"),
    staleTime: 30_000,
  })
}

export function useBusiness(id: string | undefined) {
  return useQuery<Business>({
    queryKey: ["business", id],
    queryFn: () => api.get(`/businesses/${id}`),
    enabled: !!id,
  })
}

export function useCreateBusiness() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: {
      name: string
      industry_template_id: string
      slug?: string
      tax_id?: string
      address?: string
      phone?: string
    }) => api.post<Business>("/businesses", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businesses"] })
    },
  })
}

export function useActiveBusinessId() {
  const stored = localStorage.getItem("active_business_id")
  return stored || null
}

export function setActiveBusinessId(id: string) {
  localStorage.setItem("active_business_id", id)
}

export type { Business, IndustryTemplate }
