import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useCategories, useTransaction, useCreateTransaction, useUpdateTransaction } from "./hooks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { ApiError } from "@/lib/api"

export function TransactionFormPage() {
  const { businessId, transactionId } = useParams<{ businessId: string; transactionId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!transactionId

  const { data: existingTx } = useTransaction(businessId!, transactionId)
  const [type, setType] = useState<"income" | "expense">("expense")
  const { data: categories } = useCategories(businessId!, type)
  const createTx = useCreateTransaction(businessId!)
  const updateTx = useUpdateTransaction(businessId!)

  const [categoryId, setCategoryId] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split("T")[0])
  const [vendorName, setVendorName] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (existingTx) {
      setType(existingTx.type)
      setCategoryId(existingTx.category_id)
      setAmount(String(Math.floor(existingTx.amount / 100)))
      setDescription(existingTx.description || "")
      setTransactionDate(existingTx.transaction_date)
      setVendorName(existingTx.vendor_name || "")
    }
  }, [existingTx])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!categoryId) { setError(t("transaction.selectCategory")); return }
    if (!amount || isNaN(Number(amount))) { setError(t("error.required")); return }

    const payload = {
      category_id: categoryId,
      type,
      amount: Math.round(Number(amount) * 100),
      description: description || undefined,
      transaction_date: transactionDate,
      vendor_name: vendorName || undefined,
    }

    try {
      if (isEdit) {
        await updateTx.mutateAsync({ id: transactionId!, data: payload })
      } else {
        await createTx.mutateAsync(payload)
      }
      navigate(`/app/${businessId}/transactions`)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError(t("error.serverError"))
      }
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          {isEdit ? t("transaction.edit") : t("transaction.new")}
        </h1>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-6">
            {error && (
              <div className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setType("expense"); setCategoryId("") }}
                className={`flex-1 rounded-lg border py-2 text-sm font-medium transition-colors cursor-pointer ${
                  type === "expense"
                    ? "border-expense bg-expense/10 text-expense"
                    : "border-border text-text-secondary hover:bg-surface-secondary"
                }`}
              >
                {t("transaction.expense")}
              </button>
              <button
                type="button"
                onClick={() => { setType("income"); setCategoryId("") }}
                className={`flex-1 rounded-lg border py-2 text-sm font-medium transition-colors cursor-pointer ${
                  type === "income"
                    ? "border-income bg-income/10 text-income"
                    : "border-border text-text-secondary hover:bg-surface-secondary"
                }`}
              >
                {t("transaction.income")}
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-text-primary">{t("transaction.category")}</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">{t("transaction.selectCategory")}</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <Input
              label={t("transaction.amount")}
              type="number"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />

            <Input
              label={t("transaction.date")}
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
            />

            <Input
              label={t("transaction.description")}
              type="text"
              placeholder="..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <Input
              label={t("transaction.vendor")}
              type="text"
              placeholder="..."
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
            />
          </CardContent>

          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={() => navigate(`/app/${businessId}/transactions`)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={createTx.isPending || updateTx.isPending}>
              {(createTx.isPending || updateTx.isPending) ? t("common.loading") : t("common.save")}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
