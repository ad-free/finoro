import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useLease, useCreateLease, useUpdateLease } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function LeaseFormPage() {
  const { businessId, leaseId } = useParams<{ businessId: string; leaseId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!leaseId
  const { data: existing } = useLease(businessId!, leaseId)
  const createLease = useCreateLease(businessId!)
  const updateLease = useUpdateLease(businessId!)

  const [propertyName, setPropertyName] = useState("")
  const [tenantName, setTenantName] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [monthlyRent, setMonthlyRent] = useState("")
  const [depositAmount, setDepositAmount] = useState("")
  const [paymentDay, setPaymentDay] = useState("1")
  const [status, setStatus] = useState("active")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (existing) {
      setPropertyName(existing.property_name)
      setTenantName(existing.tenant_name)
      setStartDate(existing.start_date)
      setEndDate(existing.end_date || "")
      setMonthlyRent(existing.monthly_rent != null ? String(Math.floor(existing.monthly_rent / 100)) : "")
      setDepositAmount(existing.deposit_amount != null ? String(Math.floor(existing.deposit_amount / 100)) : "")
      setPaymentDay(String(existing.payment_day))
      setStatus(existing.status || "active")
      setNotes(existing.notes || "")
    }
  }, [existing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!propertyName.trim() || !tenantName.trim() || !startDate || !monthlyRent || !paymentDay) return
    const data = {
      property_name: propertyName.trim(),
      tenant_name: tenantName.trim(),
      start_date: startDate,
      end_date: endDate || undefined,
      monthly_rent: Math.round(parseFloat(monthlyRent.replace(/[,.]/g, "")) * 100),
      deposit_amount: depositAmount ? Math.round(parseFloat(depositAmount.replace(/[,.]/g, "")) * 100) : undefined,
      payment_day: parseInt(paymentDay, 10),
      status: status,
      notes: notes.trim() || undefined,
    }
    try {
      if (isEdit) {
        await updateLease.mutateAsync({ id: leaseId!, data })
      } else {
        await createLease.mutateAsync(data)
      }
      navigate(`/app/${businessId}/leases`)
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
        <button onClick={() => navigate(`/app/${businessId}/leases`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{isEdit ? t("leases.edit") : t("leases.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("leases.edit") : t("leases.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.propertyName")} *</label>
                <input type="text" value={propertyName} onChange={(e) => setPropertyName(e.target.value)} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.tenantName")} *</label>
                <input type="text" value={tenantName} onChange={(e) => setTenantName(e.target.value)} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.startDate")} *</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.endDate")}</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.monthlyRent")} *</label>
                <input type="text" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} placeholder="VND" required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.depositAmount")}</label>
                <input type="text" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.paymentDay")} *</label>
                <input type="number" value={paymentDay} onChange={(e) => setPaymentDay(e.target.value)} min={1} max={31} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.status")}</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="active">{t("leases.active")}</option>
                  <option value="expired">{t("leases.expired")}</option>
                  <option value="terminated">{t("leases.terminated")}</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("leases.notes")}</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createLease.isPending || updateLease.isPending}>
                {(createLease.isPending || updateLease.isPending) ? t("common.loading") : t("common.save")}
              </Button>
              <button type="button" onClick={() => navigate(`/app/${businessId}/leases`)}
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
