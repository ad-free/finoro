import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { createCrudHooks } from "@/lib/crud-hooks"

export interface InventoryItem {
  id: string
  name: string
  sku: string | null
  barcode: string | null
  category_id: string | null
  unit: string
  current_stock: number
  min_stock_level: number | null
  cost_price: number | null
  selling_price: number | null
  is_active: boolean
  created_at: string
  updated_at: string | null
}

export interface StockMovement {
  id: string
  item_id: string
  type: string
  quantity: number
  unit_cost: number | null
  total_cost: number | null
  notes: string | null
  moved_at: string
  created_at: string
}

const {
  useList: useInventoryItems,
  useGet: useInventoryItem,
  useCreate: useCreateInventoryItem,
  useUpdate: useUpdateInventoryItem,
  useDelete: useDeleteInventoryItem,
} = createCrudHooks<InventoryItem, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/inventory/items",
  queryKey: "inventory",
})

export { useInventoryItems, useInventoryItem, useCreateInventoryItem, useUpdateInventoryItem, useDeleteInventoryItem }

export function useLowStockItems(businessId: string) {
  return useQuery<Array<{ id: string; name: string; sku: string | null; current_stock: number; min_stock_level: number | null }>>({
    queryKey: ["inventory", businessId, "low-stock"],
    queryFn: () => api.get(`/businesses/${businessId}/inventory/low-stock`),
    enabled: !!businessId,
  })
}

export function useStockMovements(businessId: string, itemId?: string) {
  return useQuery<StockMovement[]>({
    queryKey: ["inventory", businessId, "movements", itemId],
    queryFn: () => api.get(`/businesses/${businessId}/inventory/movements`, { item_id: itemId, page: 1, per_page: 50 }),
    enabled: !!businessId,
  })
}

export function useCreateStockMovement(businessId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      item_id: string
      type: string
      quantity: number
      unit_cost?: number
      notes?: string
      moved_at?: string
    }) => api.post(`/businesses/${businessId}/inventory/movements`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["inventory", businessId] })
    },
  })
}
