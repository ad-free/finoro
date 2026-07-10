import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useAsset, useCreateAsset, useUpdateAsset } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function AssetFormPage() {
  const { businessId, assetId } = useParams<{ businessId: string; assetId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!assetId
  const { data: existing } = useAsset(businessId!, assetId)
  const createAsset = useCreateAsset(businessId!)
  const updateAsset = useUpdateAsset(businessId!)

  const [name, setName] = useState("")
  const [category, setCategory] = useState("")
  const [purchaseDate, setPurchaseDate] = useState("")
  const [purchaseCost, setPurchaseCost] = useState("")
  const [usefulLifeYears, setUsefulLifeYears] = useState("")
  const [salvageValue, setSalvageValue] = useState("")
  const [status, setStatus] = useState("active")
  const [serialNumber, setSerialNumber] = useState("")
  const [location, setLocation] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setCategory(existing.category || "")
      setPurchaseDate(existing.purchase_date)
      setPurchaseCost(String(Math.floor(existing.purchase_cost / 100)))
      setUsefulLifeYears(existing.useful_life_years != null ? String(existing.useful_life_years) : "")
      setSalvageValue(existing.salvage_value != null ? String(Math.floor(existing.salvage_value / 100)) : "")
      setStatus(existing.status)
      setSerialNumber(existing.serial_number || "")
      setLocation(existing.location || "")
      setNotes(existing.notes || "")
    }
  }, [existing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !purchaseDate || !purchaseCost) return
    const data = {
      name: name.trim(),
      category: category.trim() || undefined,
      purchase_date: purchaseDate,
      purchase_cost: Math.round(parseFloat(purchaseCost.replace(/[,.]/g, "")) * 100),
      useful_life_years: usefulLifeYears ? parseInt(usefulLifeYears, 10) : undefined,
      salvage_value: salvageValue ? Math.round(parseFloat(salvageValue.replace(/[,.]/g, "")) * 100) : undefined,
      status,
      serial_number: serialNumber.trim() || undefined,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
    }
    try {
      if (isEdit) {
        await updateAsset.mutateAsync({ id: assetId!, data })
      } else {
        await createAsset.mutateAsync(data)
      }
      navigate(`/app/${businessId}/assets`)
    } catch {
      alert(t("common.error"))
    }
  }

  if (isEdit && !existing) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/assets`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{isEdit ? t("assets.edit") : t("assets.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("assets.edit") : t("assets.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.name")} *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.category")}</label>
                <input type="text" value={category} onChange={(e) => setCategory(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.purchaseDate")} *</label>
                <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.purchaseCost")} *</label>
                <input type="text" value={purchaseCost} onChange={(e) => setPurchaseCost(e.target.value)} placeholder="VND" required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.usefulLifeYears")}</label>
                <input type="number" value={usefulLifeYears} onChange={(e) => setUsefulLifeYears(e.target.value)} min="1"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.salvageValue")}</label>
                <input type="text" value={salvageValue} onChange={(e) => setSalvageValue(e.target.value)} placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.status")}</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="active">{t("assets.active")}</option>
                  <option value="disposed">{t("assets.disposed")}</option>
                  <option value="maintenance">{t("assets.maintenance")}</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.serialNumber")}</label>
                <input type="text" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.location")}</label>
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("assets.notes")}</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createAsset.isPending || updateAsset.isPending}>
                {(createAsset.isPending || updateAsset.isPending) ? t("common.loading") : t("common.save")}
              </Button>
              <button type="button" onClick={() => navigate(`/app/${businessId}/assets`)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-text-primary hover:bg-surface-secondary cursor-pointer">
                {t("common.cancel")}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
