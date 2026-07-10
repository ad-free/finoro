import { createCrudHooks } from "@/lib/crud-hooks"

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string
  body: string
  data: Record<string, unknown> | null
  is_read: boolean
  read_at: string | null
  created_at: string
  updated_at: string | null
}

const {
  useList: useNotifications,
  useGet: useNotification,
  useCreate: useCreateNotification,
  useUpdate: useUpdateNotification,
  useDelete: useDeleteNotification,
} = createCrudHooks<Notification, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/notifications",
  queryKey: "notifications",
})

export { useNotifications, useNotification, useCreateNotification, useUpdateNotification, useDeleteNotification }
