import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useLeases, useDeleteLease } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/StatusBadge"
import { formatVND } from "@/lib/money"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function LeasesPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data: leases, isLoading, isError } = useLeases(businessId!, search || undefined)
  const deleteLease = useDeleteLease(businessId!)

  return (
    <ListPageShell
      title={t("leases.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!leases || leases.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/leases/new`}>
          <Button>{t("leases.new")}</Button>
        </Link>
      }
    >
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("leases.propertyName")}</th>
                  <th className="px-4 py-3 font-medium">{t("leases.tenantName")}</th>
                  <th className="px-4 py-3 font-medium">{t("leases.startDate")}</th>
                  <th className="px-4 py-3 font-medium">{t("leases.endDate")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("leases.monthlyRent")}</th>
                  <th className="px-4 py-3 font-medium">{t("leases.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {leases?.map((lease) => (
                  <tr key={lease.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3">
                      <Link to={`/app/${businessId}/leases/${lease.id}`} className="font-medium text-brand-600 hover:text-brand-700">
                        {lease.property_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-text-primary">{lease.tenant_name}</td>
                    <td className="px-4 py-3 text-text-primary">{lease.start_date}</td>
                    <td className="px-4 py-3 text-text-muted">{lease.end_date || "--"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">{formatVND(lease.monthly_rent)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={lease.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/app/${businessId}/leases/${lease.id}/edit`} className="text-xs text-brand-600 hover:text-brand-700">
                          {t("common.edit")}
                        </Link>
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteLease.mutate(lease.id) }}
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
