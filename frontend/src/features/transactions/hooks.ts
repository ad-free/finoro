import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { createCrudHooks } from "@/lib/crud-hooks"

export interface Category {
  id: string
  parent_id: string | null
  name: string
  slug: string
  type: "income" | "expense"
  icon: string | null
  color: string | null
  sort_order: number
  is_system: boolean
}

export interface Transaction {
  id: string
  category_id: string
  type: "income" | "expense"
  amount: number
  description: string | null
  transaction_date: string
  is_cash: boolean
  document_id: string | null
  vendor_name: string | null
  status: string
  created_at: string
  updated_at: string | null
}

export interface TransactionList {
  items: Transaction[]
  total: number
  page: number
  per_page: number
  pages: number
}

export interface TransactionFilters {
  page?: number
  per_page?: number
  type?: string
  category_id?: string
  date_from?: string
  date_to?: string
  status?: string
  sort_by?: string
  sort_dir?: string
}

export function useCategories(businessId: string, type?: string) {
  return useQuery<Category[]>({
    queryKey: ["categories", businessId, type],
    queryFn: () =>
      api.get(`/businesses/${businessId}/categories`, type ? { type } : undefined),
    enabled: !!businessId,
  })
}

export function useTransactions(businessId: string, filters: TransactionFilters) {
  const params: Record<string, string | number | boolean | undefined> = {
    page: filters.page ?? 1,
    per_page: filters.per_page ?? 20,
    type: filters.type,
    category_id: filters.category_id,
    date_from: filters.date_from,
    date_to: filters.date_to,
    status: filters.status,
    sort_by: filters.sort_by ?? "transaction_date",
    sort_dir: filters.sort_dir ?? "desc",
  }

  return useQuery<TransactionList>({
    queryKey: ["transactions", businessId, params],
    queryFn: () => api.get(`/businesses/${businessId}/transactions`, params),
    enabled: !!businessId,
  })
}

const {
  useGet: useTransaction,
  useCreate: useCreateTransaction,
  useUpdate: useUpdateTransaction,
  useDelete: useDeleteTransaction,
} = createCrudHooks<Transaction, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/transactions",
  queryKey: "transactions",
  queryKeySingle: "transaction",
})

export { useTransaction, useCreateTransaction, useUpdateTransaction, useDeleteTransaction }
