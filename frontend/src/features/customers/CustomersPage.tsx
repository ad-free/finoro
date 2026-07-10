import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useCustomers, useDeleteCustomer } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function CustomersPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data: customers, isLoading, isError } = useCustomers(businessId!, search || undefined)
  const deleteCust = useDeleteCustomer(businessId!)

  return (
    <ListPageShell
      title={t("customers.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!customers || customers.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/customers/new`}>
          <Button>{t("customers.new")}</Button>
        </Link>
      }
    >
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("common.name")}</th>
                  <th className="px-4 py-3 font-medium">{t("customers.phone")}</th>
                  <th className="px-4 py-3 font-medium">{t("customers.email")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("customers.totalPurchases")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("customers.loyaltyPoints")}</th>
                  <th className="px-4 py-3 font-medium">{t("customers.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {customers?.map((cust) => (
                  <tr key={cust.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 font-medium text-text-primary">{cust.name}</td>
                    <td className="px-4 py-3 text-text-muted">{cust.phone || "--"}</td>
                    <td className="px-4 py-3 text-text-muted">{cust.email || "--"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                      {cust.total_purchases > 0 ? `${Math.floor(cust.total_purchases / 100).toLocaleString()}₫` : "--"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                      {cust.loyalty_points}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cust.is_active ? "bg-income/10 text-income" : "bg-surface text-text-muted"}`}>
                        {cust.is_active ? t("common.active") : t("common.inactive")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/app/${businessId}/customers/${cust.id}/edit`} className="text-xs text-brand-600 hover:text-brand-700">
                          {t("common.edit")}
                        </Link>
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteCust.mutate(cust.id) }}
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
