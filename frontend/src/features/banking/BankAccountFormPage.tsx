import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useBankAccount, useCreateBankAccount, useUpdateBankAccount } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function BankAccountFormPage() {
  const { businessId, accountId } = useParams<{ businessId: string; accountId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!accountId
  const { data: existing } = useBankAccount(businessId!, accountId)
  const createAccount = useCreateBankAccount(businessId!)
  const updateAccount = useUpdateBankAccount(businessId!)

  const [accountName, setAccountName] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [bankName, setBankName] = useState("")
  const [branch, setBranch] = useState("")
  const [swiftCode, setSwiftCode] = useState("")

  useEffect(() => {
    if (existing) {
      setAccountName(existing.account_name)
      setAccountNumber(existing.account_number)
      setBankName(existing.bank_name)
      setBranch(existing.branch || "")
      setSwiftCode(existing.swift_code || "")
    }
  }, [existing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!accountName.trim() || !accountNumber.trim() || !bankName.trim()) return
    const data = {
      account_name: accountName.trim(),
      account_number: accountNumber.trim(),
      bank_name: bankName.trim(),
      branch: branch.trim() || undefined,
      swift_code: swiftCode.trim() || undefined,
    }
    try {
      if (isEdit) {
        await updateAccount.mutateAsync({ id: accountId!, data })
      } else {
        await createAccount.mutateAsync(data)
      }
      navigate(`/app/${businessId}/banking`)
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
        <button onClick={() => navigate(`/app/${businessId}/banking`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{isEdit ? t("banking.edit") : t("banking.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("banking.edit") : t("banking.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.accountName")} *</label>
              <input type="text" value={accountName} onChange={(e) => setAccountName(e.target.value)} required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.accountNumber")} *</label>
                <input type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.bankName")} *</label>
                <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.branch")}</label>
                <input type="text" value={branch} onChange={(e) => setBranch(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.swiftCode")}</label>
                <input type="text" value={swiftCode} onChange={(e) => setSwiftCode(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createAccount.isPending || updateAccount.isPending}>
                {(createAccount.isPending || updateAccount.isPending) ? t("common.loading") : t("common.save")}
              </Button>
              <button type="button" onClick={() => navigate(`/app/${businessId}/banking`)}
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
