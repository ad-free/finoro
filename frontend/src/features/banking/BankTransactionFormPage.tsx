import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useCreateBankTransaction } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function BankTransactionFormPage() {
  const { businessId, accountId } = useParams<{ businessId: string; accountId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const createTx = useCreateBankTransaction(businessId!, accountId!)

  const [transactionDate, setTransactionDate] = useState("")
  const [description, setDescription] = useState("")
  const [reference, setReference] = useState("")
  const [debitAmount, setDebitAmount] = useState("")
  const [creditAmount, setCreditAmount] = useState("")
  const [balance, setBalance] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!transactionDate) return
    const data = {
      transaction_date: transactionDate,
      description: description.trim() || undefined,
      reference: reference.trim() || undefined,
      debit_amount: debitAmount ? Math.round(parseFloat(debitAmount.replace(/[,.]/g, ""))) : undefined,
      credit_amount: creditAmount ? Math.round(parseFloat(creditAmount.replace(/[,.]/g, ""))) : undefined,
      balance: balance ? Math.round(parseFloat(balance.replace(/[,.]/g, ""))) : undefined,
    }
    try {
      await createTx.mutateAsync(data)
      navigate(`/app/${businessId}/banking/${accountId}`)
    } catch {
      alert(t("common.error"))
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/banking/${accountId}`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{t("banking.newTransaction")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("banking.newTransaction")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.transactionDate")} *</label>
              <input type="date" value={transactionDate} onChange={(e) => setTransactionDate(e.target.value)} required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.description")}</label>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.reference")}</label>
              <input type="text" value={reference} onChange={(e) => setReference(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.debitAmount")}</label>
                <input type="text" value={debitAmount} onChange={(e) => setDebitAmount(e.target.value)} placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.creditAmount")}</label>
                <input type="text" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)} placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("banking.balance")}</label>
                <input type="text" value={balance} onChange={(e) => setBalance(e.target.value)} placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createTx.isPending}>
                {createTx.isPending ? t("common.loading") : t("common.save")}
              </Button>
              <button type="button" onClick={() => navigate(`/app/${businessId}/banking/${accountId}`)}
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
