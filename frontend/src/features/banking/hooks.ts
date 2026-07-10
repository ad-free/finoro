import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { createCrudHooks } from "@/lib/crud-hooks"

export interface BankAccount {
  id: string
  account_name: string
  account_number: string
  bank_name: string
  branch: string | null
  swift_code: string | null
  is_active: boolean
  created_at: string
  updated_at: string | null
}

export interface BankTransaction {
  id: string
  bank_account_id: string
  transaction_date: string
  description: string | null
  reference: string | null
  debit_amount: number | null
  credit_amount: number | null
  balance: number | null
  matched_transaction_id: string | null
  created_at: string
}

const {
  useList: useBankAccounts,
  useGet: useBankAccount,
  useCreate: useCreateBankAccount,
  useUpdate: useUpdateBankAccount,
  useDelete: useDeleteBankAccount,
} = createCrudHooks<BankAccount, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/bank-accounts",
  queryKey: "bank-accounts",
})

export { useBankAccounts, useBankAccount, useCreateBankAccount, useUpdateBankAccount, useDeleteBankAccount }

export function useBankTransactions(businessId: string, accountId?: string) {
  return useQuery<BankTransaction[]>({
    queryKey: ["bank-transactions", businessId, accountId],
    queryFn: () => api.get(`/businesses/${businessId}/bank-accounts/${accountId}/transactions`, { page: 1, per_page: 100 }),
    enabled: !!businessId && !!accountId,
  })
}

export function useBankTransaction(businessId: string, accountId: string | undefined, id: string | undefined) {
  return useQuery<BankTransaction>({
    queryKey: ["bank-transactions", businessId, accountId, id],
    queryFn: () => api.get(`/businesses/${businessId}/bank-accounts/${accountId}/transactions/${id}`),
    enabled: !!businessId && !!accountId && !!id,
  })
}

export function useCreateBankTransaction(businessId: string, accountId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      transaction_date: string
      description?: string
      reference?: string
      debit_amount?: number
      credit_amount?: number
      balance?: number
    }) => api.post(`/businesses/${businessId}/bank-accounts/${accountId}/transactions`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["bank-transactions", businessId, accountId] }) },
  })
}

export function useDeleteBankTransaction(businessId: string, accountId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/businesses/${businessId}/bank-accounts/${accountId}/transactions/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["bank-transactions", businessId, accountId] }) },
  })
}
