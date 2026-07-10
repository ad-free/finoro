import { createCrudHooks } from "@/lib/crud-hooks"

export interface Lease {
  id: string
  property_name: string
  tenant_name: string
  start_date: string
  end_date: string | null
  monthly_rent: number
  deposit_amount: number | null
  payment_day: number
  status: string
  notes: string | null
  created_at: string
  updated_at: string | null
}

const {
  useList: useLeases,
  useGet: useLease,
  useCreate: useCreateLease,
  useUpdate: useUpdateLease,
  useDelete: useDeleteLease,
} = createCrudHooks<Lease, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/leases",
  queryKey: "leases",
})

export { useLeases, useLease, useCreateLease, useUpdateLease, useDeleteLease }
