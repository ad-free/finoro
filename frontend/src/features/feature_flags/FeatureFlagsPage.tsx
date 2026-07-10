import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams } from "react-router-dom"
import { useFeatureFlags, useCreateFeatureFlag, useUpdateFeatureFlag, useDeleteFeatureFlag } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function FeatureFlagsPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const { data: flags, isLoading, isError } = useFeatureFlags(businessId!)
  const createFlag = useCreateFeatureFlag(businessId!)
  const updateFlag = useUpdateFeatureFlag(businessId!)
  const deleteFlag = useDeleteFeatureFlag(businessId!)

  const [newKey, setNewKey] = useState("")

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newKey.trim()) return
    try {
      await createFlag.mutateAsync({ flag_key: newKey.trim() })
      setNewKey("")
    } catch {
      alert(t("common.error"))
    }
  }

  const handleToggle = (flag: { id: string; is_enabled: boolean }) => {
    updateFlag.mutate({ id: flag.id, data: { is_enabled: !flag.is_enabled } })
  }

  return (
    <ListPageShell
      title={t("featureFlags.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={false}
    >
      <Card>
        <CardHeader className="pb-3">
          <form onSubmit={handleCreate} className="flex items-end gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("featureFlags.new")}</label>
              <input
                type="text"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder={t("featureFlags.key")}
                required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <Button type="submit" disabled={createFlag.isPending}>
              {createFlag.isPending ? t("common.loading") : t("featureFlags.create")}
            </Button>
          </form>
        </CardHeader>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("featureFlags.key")}</th>
                  <th className="px-4 py-3 font-medium">{t("featureFlags.isEnabled")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.date")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {flags?.map((flag) => (
                  <tr key={flag.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 font-medium text-text-primary">{flag.flag_key}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggle(flag)}
                        disabled={updateFlag.isPending}
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                          flag.is_enabled
                            ? "bg-income/10 text-income hover:bg-income/20"
                            : "bg-surface text-text-muted hover:bg-surface-secondary"
                        }`}
                      >
                        {flag.is_enabled ? t("featureFlags.enabled") : t("featureFlags.disabled")}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-text-muted">{new Date(flag.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => { if (confirm(t("common.confirm") + "?")) deleteFlag.mutate(flag.id) }}
                        disabled={deleteFlag.isPending}
                        className="text-xs text-danger hover:opacity-80 cursor-pointer disabled:opacity-50"
                      >
                        {t("common.delete")}
                      </button>
                    </td>
                  </tr>
                ))}
                {(!flags || flags.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center text-sm text-text-muted">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ListPageShell>
  )
}
