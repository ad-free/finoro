import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate, Link } from "react-router-dom"
import {
  useAsset,
  useMaintenanceRecords,
  useCreateMaintenance,
  useDeleteMaintenance,
  useDepreciations,
  useCreateDepreciation,
  useDeleteDepreciation,
} from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatVND } from "@/lib/money"

const statusStyles: Record<string, string> = {
  active: "bg-income/10 text-income",
  disposed: "bg-expense/10 text-expense",
  maintenance: "bg-pending-bg text-pending-text",
}

export function AssetDetailPage() {
  const { businessId, assetId } = useParams<{ businessId: string; assetId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: asset, isLoading, isError } = useAsset(businessId!, assetId)
  const { data: maintenance } = useMaintenanceRecords(businessId!, assetId)
  const createMaintenance = useCreateMaintenance(businessId!, assetId!)
  const deleteMaintenance = useDeleteMaintenance(businessId!, assetId!)
  const { data: depreciations } = useDepreciations(businessId!, assetId)
  const createDepreciation = useCreateDepreciation(businessId!, assetId!)
  const deleteDepreciation = useDeleteDepreciation(businessId!, assetId!)

  const [activeTab, setActiveTab] = useState<"maintenance" | "depreciation">("maintenance")

  // Maintenance form
  const [mPerformedAt, setMPerformedAt] = useState("")
  const [mDescription, setMDescription] = useState("")
  const [mCost, setMCost] = useState("")
  const [mVendor, setMVendor] = useState("")
  const [mNotes, setMNotes] = useState("")

  // Depreciation form
  const [dMethod, setDMethod] = useState("straight_line")
  const [dUsefulLife, setDUsefulLife] = useState("")
  const [dSalvageValue, setDSalvageValue] = useState("")
  const [dAnnualAmount, setDAnnualAmount] = useState("")
  const [dStartDate, setDStartDate] = useState("")

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  if (isError || !asset) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-danger">{t("common.error")}</p>
      </div>
    )
  }

  const handleCreateMaintenance = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mPerformedAt || !mDescription) return
    try {
      await createMaintenance.mutateAsync({
        performed_at: mPerformedAt,
        description: mDescription,
        cost: mCost ? Math.round(parseFloat(mCost.replace(/[,.]/g, "")) * 100) : undefined,
        vendor: mVendor || undefined,
        notes: mNotes || undefined,
      })
      setMPerformedAt("")
      setMDescription("")
      setMCost("")
      setMVendor("")
      setMNotes("")
    } catch {
      alert(t("common.error"))
    }
  }

  const handleCreateDepreciation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!dUsefulLife || !dAnnualAmount || !dStartDate) return
    try {
      await createDepreciation.mutateAsync({
        method: dMethod,
        useful_life_years: parseInt(dUsefulLife, 10),
        salvage_value: dSalvageValue ? Math.round(parseFloat(dSalvageValue.replace(/[,.]/g, "")) * 100) : 0,
        annual_amount: Math.round(parseFloat(dAnnualAmount.replace(/[,.]/g, "")) * 100),
        start_date: dStartDate,
      })
      setDMethod("straight_line")
      setDUsefulLife("")
      setDSalvageValue("")
      setDAnnualAmount("")
      setDStartDate("")
    } catch {
      alert(t("common.error"))
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/assets`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-text-primary">{asset.name}</h1>
          <Link to={`/app/${businessId}/assets/${assetId}/edit`}>
            <Button variant="outline">{t("common.edit")}</Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("assets.info")}</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.category")}</span>
            <span className="font-medium text-text-primary">{asset.category || "--"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.purchaseDate")}</span>
            <span className="font-medium text-text-primary">{asset.purchase_date}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.purchaseCost")}</span>
            <span className="font-medium text-text-primary tabular-nums">{formatVND(asset.purchase_cost)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.currentValue")}</span>
            <span className="font-medium text-text-primary tabular-nums">{formatVND(asset.current_value)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.usefulLifeYears")}</span>
            <span className="font-medium text-text-primary">{asset.useful_life_years != null ? `${asset.useful_life_years} years` : "--"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.salvageValue")}</span>
            <span className="font-medium text-text-primary tabular-nums">{formatVND(asset.salvage_value)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.serialNumber")}</span>
            <span className="font-medium text-text-primary font-mono">{asset.serial_number || "--"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.location")}</span>
            <span className="font-medium text-text-primary">{asset.location || "--"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("assets.status")}</span>
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[asset.status] || "bg-surface text-text-muted"}`}>
              {t(`assets.${asset.status}`)}
            </span>
          </div>
          {asset.notes && (
            <div className="flex justify-between">
              <span className="text-text-muted">{t("assets.notes")}</span>
              <span className="font-medium text-text-primary max-w-[60%] text-right">{asset.notes}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        <button
          onClick={() => setActiveTab("maintenance")}
          className={`px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "maintenance"
              ? "border-b-2 border-brand-600 text-brand-600"
              : "text-text-muted hover:text-text-primary"
          }`}
        >
          {t("assets.maintenanceRecords")}
        </button>
        <button
          onClick={() => setActiveTab("depreciation")}
          className={`px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "depreciation"
              ? "border-b-2 border-brand-600 text-brand-600"
              : "text-text-muted hover:text-text-primary"
          }`}
        >
          {t("assets.depreciation")}
        </button>
      </div>

      {activeTab === "maintenance" && (
        <div className="space-y-6">
          {/* Add maintenance form */}
          <Card>
            <CardHeader><CardTitle>{t("assets.addMaintenance")}</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateMaintenance} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.performedAt")}</label>
                    <input type="date" value={mPerformedAt} onChange={(e) => setMPerformedAt(e.target.value)} required
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.cost")}</label>
                    <input type="text" value={mCost} onChange={(e) => setMCost(e.target.value)} placeholder="VND"
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.description")}</label>
                  <input type="text" value={mDescription} onChange={(e) => setMDescription(e.target.value)} required
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.vendor")}</label>
                    <input type="text" value={mVendor} onChange={(e) => setMVendor(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("common.notes")}</label>
                    <input type="text" value={mNotes} onChange={(e) => setMNotes(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                </div>
                <Button type="submit" disabled={createMaintenance.isPending} className="w-full">
                  {createMaintenance.isPending ? t("common.loading") : t("assets.addMaintenance")}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Maintenance records table */}
          <Card>
            <CardHeader><CardTitle>{t("assets.maintenanceRecords")}</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border text-left text-sm text-text-muted">
                      <th className="px-4 py-3 font-medium">{t("assets.performedAt")}</th>
                      <th className="px-4 py-3 font-medium">{t("assets.description")}</th>
                      <th className="px-4 py-3 text-right font-medium">{t("assets.cost")}</th>
                      <th className="px-4 py-3 font-medium">{t("assets.vendor")}</th>
                      <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {maintenance?.map((m) => (
                      <tr key={m.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                        <td className="px-4 py-3 text-text-muted">{m.performed_at}</td>
                        <td className="px-4 py-3 text-text-primary">{m.description}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-primary">{formatVND(m.cost)}</td>
                        <td className="px-4 py-3 text-text-muted">{m.vendor || "--"}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => { if (confirm(t("common.confirm") + "?")) deleteMaintenance.mutate(m.id) }}
                            className="text-xs text-danger hover:opacity-80 cursor-pointer"
                          >
                            {t("common.delete")}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {(!maintenance || maintenance.length === 0) && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-muted">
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
      )}

      {activeTab === "depreciation" && (
        <div className="space-y-6">
          {/* Add depreciation form */}
          <Card>
            <CardHeader><CardTitle>{t("assets.addDepreciation")}</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateDepreciation} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.method")}</label>
                    <select value={dMethod} onChange={(e) => setDMethod(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500">
                      <option value="straight_line">Straight Line</option>
                      <option value="declining">Declining Balance</option>
                      <option value="sum_of_years">Sum of Years</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.usefulLifeYears")}</label>
                    <input type="number" value={dUsefulLife} onChange={(e) => setDUsefulLife(e.target.value)} min="1" required
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.salvageValue")}</label>
                    <input type="text" value={dSalvageValue} onChange={(e) => setDSalvageValue(e.target.value)} placeholder="VND"
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.annualAmount")}</label>
                    <input type="text" value={dAnnualAmount} onChange={(e) => setDAnnualAmount(e.target.value)} placeholder="VND" required
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("assets.startDate")}</label>
                  <input type="date" value={dStartDate} onChange={(e) => setDStartDate(e.target.value)} required
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <Button type="submit" disabled={createDepreciation.isPending} className="w-full">
                  {createDepreciation.isPending ? t("common.loading") : t("assets.addDepreciation")}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Depreciation schedules table */}
          <Card>
            <CardHeader><CardTitle>{t("assets.depreciation")}</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border text-left text-sm text-text-muted">
                      <th className="px-4 py-3 font-medium">{t("assets.method")}</th>
                      <th className="px-4 py-3 text-right font-medium">{t("assets.usefulLifeYears")}</th>
                      <th className="px-4 py-3 text-right font-medium">{t("assets.salvageValue")}</th>
                      <th className="px-4 py-3 text-right font-medium">{t("assets.annualAmount")}</th>
                      <th className="px-4 py-3 font-medium">{t("assets.startDate")}</th>
                      <th className="px-4 py-3 font-medium">{t("assets.isActive")}</th>
                      <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {depreciations?.map((d) => (
                      <tr key={d.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                        <td className="px-4 py-3 text-text-primary">{d.method}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-primary">{d.useful_life_years}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-primary">{formatVND(d.salvage_value)}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-primary">{formatVND(d.annual_amount)}</td>
                        <td className="px-4 py-3 text-text-muted">{d.start_date}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${d.is_active ? "bg-income/10 text-income" : "bg-surface text-text-muted"}`}>
                            {d.is_active ? t("common.active") : t("common.inactive")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => { if (confirm(t("common.confirm") + "?")) deleteDepreciation.mutate(d.id) }}
                            className="text-xs text-danger hover:opacity-80 cursor-pointer"
                          >
                            {t("common.delete")}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {(!depreciations || depreciations.length === 0) && (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-sm text-text-muted">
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
      )}
    </div>
  )
}
