import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useAssets, useDeleteAsset } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/StatusBadge"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function AssetsPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data: assets, isLoading, isError } = useAssets(businessId!, search || undefined)
  const deleteAsset = useDeleteAsset(businessId!)

  return (
    <ListPageShell
      title={t("assets.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!assets || assets.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/assets/new`}>
          <Button>{t("assets.new")}</Button>
        </Link>
      }
    >
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("assets.name")}</th>
                  <th className="px-4 py-3 font-medium">{t("assets.category")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("assets.purchaseCost")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("assets.currentValue")}</th>
                  <th className="px-4 py-3 font-medium">{t("assets.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {assets?.map((a) => (
                  <tr key={a.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3">
                      <Link to={`/app/${businessId}/assets/${a.id}`} className="font-medium text-brand-600 hover:text-brand-700">
                        {a.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-text-primary">{a.category || "--"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                      {Math.floor(a.purchase_cost / 100).toLocaleString()}₫
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                      {a.current_value != null ? `${Math.floor(a.current_value / 100).toLocaleString()}₫` : "--"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/app/${businessId}/assets/${a.id}/edit`} className="text-xs text-brand-600 hover:text-brand-700">
                          {t("common.edit")}
                        </Link>
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteAsset.mutate(a.id) }}
                          className="text-xs text-danger hover:opacity-80 cursor-pointer"
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ListPageShell>
  )
}
