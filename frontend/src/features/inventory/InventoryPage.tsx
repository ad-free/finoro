import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useInventoryItems, useDeleteInventoryItem } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function InventoryPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data: items, isLoading, isError } = useInventoryItems(businessId!, search || undefined)
  const deleteItem = useDeleteInventoryItem(businessId!)

  return (
    <ListPageShell
      title={t("inventory.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!items || items.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/inventory/new`}>
          <Button>{t("inventory.new")}</Button>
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
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">{t("inventory.unit")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("inventory.stock")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("inventory.costPrice")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("inventory.sellingPrice")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => {
                  const isLowStock = item.min_stock_level != null && item.current_stock <= item.min_stock_level
                  return (
                    <tr key={item.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                      <td className="px-4 py-3">
                        <Link
                          to={`/app/${businessId}/inventory/${item.id}`}
                          className={`font-medium hover:text-brand-600 ${isLowStock ? "text-danger" : "text-text-primary"}`}
                        >
                          {item.name}
                          {isLowStock && " ⚠"}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-text-muted">{item.sku || "--"}</td>
                      <td className="px-4 py-3 text-text-primary">{item.unit}</td>
                      <td className={`px-4 py-3 text-right font-medium tabular-nums ${isLowStock ? "text-danger" : "text-text-primary"}`}>
                        {item.current_stock}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                        {item.cost_price != null ? `${Math.floor(item.cost_price / 100).toLocaleString()}₫` : "--"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                        {item.selling_price != null ? `${Math.floor(item.selling_price / 100).toLocaleString()}₫` : "--"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${item.is_active ? "bg-income/10 text-income" : "bg-surface text-text-muted"}`}>
                          {item.is_active ? t("common.active") : t("common.inactive")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link to={`/app/${businessId}/inventory/${item.id}/edit`} className="text-xs text-brand-600 hover:text-brand-700">
                            {t("common.edit")}
                          </Link>
                          <button
                            onClick={() => { if (confirm(t("common.confirm") + "?")) deleteItem.mutate(item.id) }}
                            className="text-xs text-danger hover:opacity-80 cursor-pointer"
                          >
                            {t("common.delete")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ListPageShell>
  )
}
