import { createCrudHooks } from "@/lib/crud-hooks"

export interface Customer {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  tax_code: string | null
  total_purchases: number
  loyalty_points: number
  notes: string | null
  is_active: boolean
  created_at: string
  updated_at: string | null
}

const {
  useList: useCustomers,
  useGet: useCustomer,
  useCreate: useCreateCustomer,
  useUpdate: useUpdateCustomer,
  useDelete: useDeleteCustomer,
} = createCrudHooks<Customer, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/customers",
  queryKey: "customers",
})

export { useCustomers, useCustomer, useCreateCustomer, useUpdateCustomer, useDeleteCustomer }
