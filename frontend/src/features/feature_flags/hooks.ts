import { createCrudHooks } from "@/lib/crud-hooks"

export interface FeatureFlag {
  id: string
  business_id: string | null
  flag_key: string
  is_enabled: boolean
  created_at: string
}

const {
  useList: useFeatureFlags,
  useCreate: useCreateFeatureFlag,
  useUpdate: useUpdateFeatureFlag,
  useDelete: useDeleteFeatureFlag,
} = createCrudHooks<FeatureFlag, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/feature-flags",
  queryKey: "feature-flags",
})

export { useFeatureFlags, useCreateFeatureFlag, useUpdateFeatureFlag, useDeleteFeatureFlag }
