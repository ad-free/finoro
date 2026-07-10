import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"

export interface PeriodSummary {
  total_income: number
  total_expense: number
  net: number
  transaction_count: number
  income_count: number
  expense_count: number
}

export interface MonthlySummary {
  month: string
  income: number
  expense: number
  net: number
}

export interface PnLReport {
  period_start: string
  period_end: string
  total_income: number
  total_expense: number
  net_profit: number
  income_breakdown: Array<{ category_name: string; amount: number; percentage: number }>
  expense_breakdown: Array<{ category_name: string; amount: number; percentage: number }>
}

export interface RecentTransaction {
  id: string
  type: string
  amount: number
  description: string | null
  transaction_date: string
  category_name: string | null
  vendor_name: string | null
}

export function usePeriodSummary(businessId: string, dateFrom: string, dateTo: string) {
  return useQuery<PeriodSummary>({
    queryKey: ["reports", "summary", businessId, dateFrom, dateTo],
    queryFn: () => api.get(`/businesses/${businessId}/reports/summary`, { date_from: dateFrom, date_to: dateTo }),
    enabled: !!businessId,
  })
}

export function useMonthlySummaries(businessId: string, year: number) {
  return useQuery<MonthlySummary[]>({
    queryKey: ["reports", "monthly", businessId, year],
    queryFn: () => api.get(`/businesses/${businessId}/reports/monthly`, { year }),
    enabled: !!businessId,
  })
}

export function usePnLReport(businessId: string, dateFrom: string, dateTo: string) {
  return useQuery<PnLReport>({
    queryKey: ["reports", "pnl", businessId, dateFrom, dateTo],
    queryFn: () => api.get(`/businesses/${businessId}/reports/pnl`, { date_from: dateFrom, date_to: dateTo }),
    enabled: !!businessId,
  })
}

export function useRecentTransactions(businessId: string, limit = 10) {
  return useQuery<RecentTransaction[]>({
    queryKey: ["reports", "recent", businessId, limit],
    queryFn: () => api.get(`/businesses/${businessId}/reports/recent`, { limit }),
    enabled: !!businessId,
  })
}
