import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { createCrudHooks } from "@/lib/crud-hooks"

export interface Employee {
  id: string
  full_name: string
  phone: string | null
  email: string | null
  role: string | null
  salary: number | null
  salary_type: string | null
  tax_id: string | null
  bank_account: string | null
  joined_at: string
  is_active: boolean
  created_at: string
  updated_at: string | null
}

export interface PayrollRecord {
  id: string
  employee_id: string
  period_start: string
  period_end: string
  gross_amount: number
  deductions: number
  net_amount: number
  status: string
  paid_at: string | null
  notes: string | null
  created_at: string
}

const {
  useList: useEmployees,
  useGet: useEmployee,
  useCreate: useCreateEmployee,
  useUpdate: useUpdateEmployee,
  useDelete: useDeleteEmployee,
} = createCrudHooks<Employee, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/employees",
  queryKey: "employees",
})

export { useEmployees, useEmployee, useCreateEmployee, useUpdateEmployee, useDeleteEmployee }

export function usePayrollRecords(businessId: string, employeeId?: string) {
  return useQuery<PayrollRecord[]>({
    queryKey: ["payroll", businessId, employeeId],
    queryFn: () => api.get(`/businesses/${businessId}/payroll`, { employee_id: employeeId, page: 1, per_page: 50 }),
    enabled: !!businessId,
  })
}

export function useCreatePayroll(businessId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      employee_id: string
      period_start: string
      period_end: string
      gross_amount: number
      deductions?: number
      notes?: string
    }) => api.post(`/businesses/${businessId}/payroll`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["payroll", businessId] }) },
  })
}

export function useUpdatePayroll(businessId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { status?: string; paid_at?: string; notes?: string } }) =>
      api.patch(`/businesses/${businessId}/payroll/${id}`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["payroll", businessId] }) },
  })
}
