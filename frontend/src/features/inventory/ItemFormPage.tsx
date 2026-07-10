import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useInventoryItem, useCreateInventoryItem, useUpdateInventoryItem } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ItemFormPage() {
  const { businessId, itemId } = useParams<{ businessId: string; itemId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!itemId
  const { data: existingItem } = useInventoryItem(businessId!, itemId)
  const createItem = useCreateInventoryItem(businessId!)
  const updateItem = useUpdateInventoryItem(businessId!)

  const [name, setName] = useState("")
  const [sku, setSku] = useState("")
  const [unit, setUnit] = useState("piece")
  const [minStock, setMinStock] = useState("")
  const [costPrice, setCostPrice] = useState("")
  const [sellingPrice, setSellingPrice] = useState("")

  useEffect(() => {
    if (existingItem) {
      setName(existingItem.name)
      setSku(existingItem.sku || "")
      setUnit(existingItem.unit)
      setMinStock(existingItem.min_stock_level != null ? String(existingItem.min_stock_level) : "")
      setCostPrice(existingItem.cost_price != null ? String(Math.floor(existingItem.cost_price / 100)) : "")
      setSellingPrice(existingItem.selling_price != null ? String(Math.floor(existingItem.selling_price / 100)) : "")
    }
  }, [existingItem])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const data = {
      name: name.trim(),
      sku: sku.trim() || undefined,
      unit,
      min_stock_level: minStock ? parseFloat(minStock) : undefined,
      cost_price: costPrice ? Math.round(parseFloat(costPrice.replace(/[,.]/g, "")) * 100) : undefined,
      selling_price: sellingPrice ? Math.round(parseFloat(sellingPrice.replace(/[,.]/g, "")) * 100) : undefined,
    }

    try {
      if (isEdit) {
        await updateItem.mutateAsync({ id: itemId!, data })
      } else {
        await createItem.mutateAsync(data)
      }
      navigate(`/app/${businessId}/inventory`)
    } catch {
      alert(t("common.error"))
    }
  }

  if (isEdit && !existingItem) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/inventory`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{isEdit ? t("inventory.edit") : t("inventory.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("inventory.edit") : t("inventory.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("common.name")} *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">SKU</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("inventory.unit")}</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="piece">{t("inventory.unitPiece")}</option>
                <option value="kg">{t("inventory.unitKg")}</option>
                <option value="liter">{t("inventory.unitLiter")}</option>
                <option value="box">{t("inventory.unitBox")}</option>
                <option value="meter">{t("inventory.unitMeter")}</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("inventory.minStock")}</label>
              <input
                type="number"
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                min="0"
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("inventory.costPrice")}</label>
                <input
                  type="text"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("inventory.sellingPrice")}</label>
                <input
                  type="text"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createItem.isPending || updateItem.isPending}>
                {(createItem.isPending || updateItem.isPending) ? t("common.loading") : t("common.save")}
              </Button>
              <button
                type="button"
                onClick={() => navigate(`/app/${businessId}/inventory`)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-text-primary hover:bg-surface-secondary cursor-pointer"
              >
                {t("common.cancel")}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
