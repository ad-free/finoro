import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { createCrudHooks } from "@/lib/crud-hooks"

export interface Asset {
  id: string
  name: string
  category: string | null
  purchase_date: string
  purchase_cost: number  // VND×100
  useful_life_years: number | null
  salvage_value: number | null  // VND×100
  current_value: number | null  // VND×100
  status: string  // "active", "disposed", "maintenance"
  serial_number: string | null
  location: string | null
  notes: string | null
  created_at: string
  updated_at: string | null
}

export interface MaintenanceRecord {
  id: string
  asset_id: string
  performed_at: string
  description: string
  cost: number | null  // VND×100
  vendor: string | null
  notes: string | null
  created_at: string
}

export interface Depreciation {
  id: string
  asset_id: string
  method: string
  useful_life_years: number
  salvage_value: number
  annual_amount: number
  start_date: string
  is_active: boolean
  created_at: string
}

const {
  useList: useAssets,
  useGet: useAsset,
  useCreate: useCreateAsset,
  useUpdate: useUpdateAsset,
  useDelete: useDeleteAsset,
} = createCrudHooks<Asset, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/assets",
  queryKey: "assets",
})

export { useAssets, useAsset, useCreateAsset, useUpdateAsset, useDeleteAsset }

export function useMaintenanceRecords(businessId: string, assetId?: string) {
  return useQuery<MaintenanceRecord[]>({
    queryKey: ["assets", businessId, "maintenance", assetId],
    queryFn: () => api.get(`/businesses/${businessId}/assets/${assetId}/maintenance`, { page: 1, per_page: 50 }),
    enabled: !!businessId && !!assetId,
  })
}

export function useCreateMaintenance(businessId: string, assetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      performed_at: string
      description: string
      cost?: number
      vendor?: string
      notes?: string
    }) => api.post(`/businesses/${businessId}/assets/${assetId}/maintenance`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["assets", businessId, "maintenance", assetId] }) },
  })
}

export function useDeleteMaintenance(businessId: string, assetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/businesses/${businessId}/assets/${assetId}/maintenance/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["assets", businessId, "maintenance", assetId] }) },
  })
}

export function useDepreciations(businessId: string, assetId?: string) {
  return useQuery<Depreciation[]>({
    queryKey: ["assets", businessId, "depreciation", assetId],
    queryFn: () => api.get(`/businesses/${businessId}/assets/${assetId}/depreciation`, { page: 1, per_page: 50 }),
    enabled: !!businessId && !!assetId,
  })
}

export function useCreateDepreciation(businessId: string, assetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      method: string
      useful_life_years: number
      salvage_value: number
      annual_amount: number
      start_date: string
      is_active?: boolean
    }) => api.post(`/businesses/${businessId}/assets/${assetId}/depreciation`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["assets", businessId, "depreciation", assetId] }) },
  })
}

export function useUpdateDepreciation(businessId: string, assetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Depreciation> }) =>
      api.patch(`/businesses/${businessId}/assets/${assetId}/depreciation/${id}`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["assets", businessId, "depreciation", assetId] }) },
  })
}

export function useDeleteDepreciation(businessId: string, assetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/businesses/${businessId}/assets/${assetId}/depreciation/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["assets", businessId, "depreciation", assetId] }) },
  })
}
