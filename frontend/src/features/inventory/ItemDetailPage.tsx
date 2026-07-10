import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useInventoryItem, useStockMovements, useCreateStockMovement } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ItemDetailPage() {
  const { businessId, itemId } = useParams<{ businessId: string; itemId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: item, isLoading, isError } = useInventoryItem(businessId!, itemId)
  const { data: movements } = useStockMovements(businessId!, itemId)
  const createMovement = useCreateStockMovement(businessId!)

  const [movementType, setMovementType] = useState("in")
  const [quantity, setQuantity] = useState("")
  const [notes, setNotes] = useState("")

  const handleMovement = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quantity || parseFloat(quantity) <= 0) return
    try {
      await createMovement.mutateAsync({
        item_id: itemId!,
        type: movementType,
        quantity: parseFloat(quantity),
        notes: notes || undefined,
      })
      setQuantity("")
      setNotes("")
    } catch {
      alert(t("common.error"))
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  if (isError || !item) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-danger">{t("common.error")}</p>
      </div>
    )
  }

  const isLowStock = item.min_stock_level != null && item.current_stock <= item.min_stock_level

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/inventory`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className={`text-2xl font-bold ${isLowStock ? "text-danger" : "text-text-primary"}`}>
          {item.name} {isLowStock && "⚠"}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("inventory.itemInfo")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">SKU</span>
              <span className="font-medium text-text-primary font-mono">{item.sku || "--"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("inventory.unit")}</span>
              <span className="font-medium text-text-primary">{item.unit}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("inventory.stock")}</span>
              <span className={`font-medium tabular-nums ${isLowStock ? "text-danger" : "text-text-primary"}`}>
                {item.current_stock}
                {item.min_stock_level != null && ` / min: ${item.min_stock_level}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("inventory.costPrice")}</span>
              <span className="font-medium text-text-primary tabular-nums">
                {item.cost_price != null ? `${Math.floor(item.cost_price / 100).toLocaleString()}₫` : "--"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("inventory.sellingPrice")}</span>
              <span className="font-medium text-text-primary tabular-nums">
                {item.selling_price != null ? `${Math.floor(item.selling_price / 100).toLocaleString()}₫` : "--"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("common.status")}</span>
              <span className={`font-medium ${item.is_active ? "text-income" : "text-text-muted"}`}>
                {item.is_active ? t("common.active") : t("common.inactive")}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("inventory.adjustStock")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleMovement} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">{t("inventory.movementType")}</label>
                <select
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="in">{t("inventory.stockIn")}</option>
                  <option value="out">{t("inventory.stockOut")}</option>
                  <option value="adjustment">{t("inventory.adjustment")}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">{t("inventory.quantity")}</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min="0"
                  step="any"
                  required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">{t("common.notes")}</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <Button type="submit" disabled={createMovement.isPending} className="w-full">
                {createMovement.isPending ? t("common.loading") : t("inventory.confirmMovement")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("inventory.movementHistory")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("common.date")}</th>
                  <th className="px-4 py-3 font-medium">{t("inventory.movementType")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("inventory.quantity")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.notes")}</th>
                </tr>
              </thead>
              <tbody>
                {movements?.map((m) => (
                  <tr key={m.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 text-text-muted">{m.moved_at}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        m.type === "in" ? "bg-income/10 text-income" : m.type === "out" ? "bg-expense/10 text-expense" : "bg-pending-bg text-pending-text"
                      }`}>
                        {m.type === "in" ? t("inventory.stockIn") : m.type === "out" ? t("inventory.stockOut") : t("inventory.adjustment")}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-right font-medium tabular-nums ${
                      m.type === "in" ? "text-income" : m.type === "out" ? "text-expense" : "text-text-primary"
                    }`}>
                      {m.type === "in" ? "+" : m.type === "out" ? "-" : "±"}{m.quantity}
                    </td>
                    <td className="px-4 py-3 text-text-muted">{m.notes || "--"}</td>
                  </tr>
                ))}
                {(!movements || movements.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-muted">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
