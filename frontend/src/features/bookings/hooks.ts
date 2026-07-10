import { createCrudHooks } from "@/lib/crud-hooks"

export interface Appointment {
  id: string
  customer_id: string | null
  title: string
  description: string | null
  start_at: string
  end_at: string | null
  status: string
  employee_id: string | null
  notes: string | null
  created_at: string
  updated_at: string | null
}

const {
  useList: useAppointments,
  useGet: useAppointment,
  useCreate: useCreateAppointment,
  useUpdate: useUpdateAppointment,
  useDelete: useDeleteAppointment,
} = createCrudHooks<Appointment, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/appointments",
  queryKey: "appointments",
})

export { useAppointments, useAppointment, useCreateAppointment, useUpdateAppointment, useDeleteAppointment }
