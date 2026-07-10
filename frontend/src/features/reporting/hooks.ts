import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"

export interface PeriodSummary {
  income: number
  expense: number
  net_profit: number
  transaction_count: number
}

export interface MonthlySummary {
  month: number
  income: number
  expense: number
  net_profit: number
}

export interface PnlReport {
  income: number
  expense: number
  net_profit: number
  gross_profit: number
  total_revenue: number
}

export interface CashFlow {
  inflows: number
  outflows: number
  net_cash_flow: number
  opening_balance: number
  closing_balance: number
}

export interface Budget {
  id: string
  name: string
  amount: number
  spent: number
  period_start: string
  period_end: string
  created_at: string
}

export function usePeriodSummary(businessId: string, startDate: string, endDate: string) {
  return useQuery<PeriodSummary>({
    queryKey: ["reports", "period-summary", businessId, startDate, endDate],
    queryFn: () => api.get(`/businesses/${businessId}/reports/period-summary`, { start_date: startDate, end_date: endDate }),
    enabled: !!businessId && !!startDate && !!endDate,
  })
}

export function useMonthlySummaries(businessId: string, year: number) {
  return useQuery<MonthlySummary[]>({
    queryKey: ["reports", "monthly", businessId, year],
    queryFn: () => api.get(`/businesses/${businessId}/reports/monthly`, { year }),
    enabled: !!businessId && !!year,
  })
}

export function usePnLReport(businessId: string, startDate: string, endDate: string) {
  return useQuery<PnlReport>({
    queryKey: ["reports", "pnl", businessId, startDate, endDate],
    queryFn: () => api.get(`/businesses/${businessId}/reports/pnl`, { start_date: startDate, end_date: endDate }),
    enabled: !!businessId && !!startDate && !!endDate,
  })
}

export function useCashFlow(businessId: string, startDate: string, endDate: string) {
  return useQuery<CashFlow>({
    queryKey: ["reports", "cash-flow", businessId, startDate, endDate],
    queryFn: () => api.get(`/businesses/${businessId}/reports/cash-flow`, { start_date: startDate, end_date: endDate }),
    enabled: !!businessId && !!startDate && !!endDate,
  })
}

export function useRecentTransactions(businessId: string, limit?: number) {
  return useQuery({
    queryKey: ["reports", "recent-transactions", businessId, limit],
    queryFn: () => api.get(`/businesses/${businessId}/reports/recent-transactions`, { limit: limit ?? 10 }),
    enabled: !!businessId,
  })
}

export function useBudgets(businessId: string) {
  return useQuery<Budget[]>({
    queryKey: ["budgets", businessId],
    queryFn: () => api.get(`/businesses/${businessId}/budgets`),
    enabled: !!businessId,
  })
}

export function useCreateBudget(businessId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      name: string
      amount: number
      spent?: number
      period_start: string
      period_end: string
    }) => api.post(`/businesses/${businessId}/budgets`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["budgets", businessId] }) },
  })
}

export function useDeleteBudget(businessId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/businesses/${businessId}/budgets/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["budgets", businessId] }) },
  })
}
