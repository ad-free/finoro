import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useCustomer, useCreateCustomer, useUpdateCustomer } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function CustomerFormPage() {
  const { businessId, customerId } = useParams<{ businessId: string; customerId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!customerId
  const { data: existing } = useCustomer(businessId!, customerId)
  const createCust = useCreateCustomer(businessId!)
  const updateCust = useUpdateCustomer(businessId!)

  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [address, setAddress] = useState("")
  const [taxCode, setTaxCode] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setPhone(existing.phone || "")
      setEmail(existing.email || "")
      setAddress(existing.address || "")
      setTaxCode(existing.tax_code || "")
      setNotes(existing.notes || "")
    }
  }, [existing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    const data = {
      name: name.trim(),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      tax_code: taxCode.trim() || undefined,
      notes: notes.trim() || undefined,
    }
    try {
      if (isEdit) {
        await updateCust.mutateAsync({ id: customerId!, data })
      } else {
        await createCust.mutateAsync(data)
      }
      navigate(`/app/${businessId}/customers`)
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
        <button onClick={() => navigate(`/app/${businessId}/customers`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{isEdit ? t("customers.edit") : t("customers.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("customers.edit") : t("customers.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("common.name")} *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("customers.phone")}</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("customers.email")}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("customers.address")}</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("customers.taxCode")}</label>
                <input type="text" value={taxCode} onChange={(e) => setTaxCode(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("customers.notes")}</label>
                <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createCust.isPending || updateCust.isPending}>
                {(createCust.isPending || updateCust.isPending) ? t("common.loading") : t("common.save")}
              </Button>
              <button type="button" onClick={() => navigate(`/app/${businessId}/customers`)}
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
