import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import {
  useDocumentDetail,
  useTriggerExtraction,
  useConfirmExtraction,
} from "./hooks"
import { useCategories as useTxCategories, type Category } from "@/features/transactions/hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatVND } from "@/lib/money"

export function DocumentDetailPage() {
  const { businessId, documentId } = useParams<{ businessId: string; documentId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data, isLoading, isError } = useDocumentDetail(businessId!, documentId)
  const extractDoc = useTriggerExtraction(businessId!)
  const confirmDoc = useConfirmExtraction(businessId!)
  const { data: categories } = useTxCategories(businessId!, "expense")

  const [categoryId, setCategoryId] = useState("")
  const [amount, setAmount] = useState("")

  const doc = data?.document
  const ext = data?.extracted_data
  const isConfirmed = ext?.is_confirmed

  const handleConfirm = async () => {
    if (!categoryId) return
    try {
      await confirmDoc.mutateAsync({
        documentId: documentId!,
        category_id: categoryId,
        type: "expense",
        vendor_name: ext?.vendor_name || undefined,
        description: doc?.original_filename,
        transaction_date: ext?.invoice_date || undefined,
        amount: amount ? Math.round(parseFloat(amount.replace(/[,.]/g, "")) * 100) : undefined,
        is_cash: true,
      })
      navigate(`/app/${businessId}/transactions`)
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

  if (isError || !doc) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-danger">{t("common.error")}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => navigate(`/app/${businessId}/documents`)}
          className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer"
        >
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{doc.original_filename}</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("documents.documentInfo")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">{t("common.status")}</span>
              <span className="font-medium text-text-primary">{t(doc.status)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("documents.fileType")}</span>
              <span className="font-medium text-text-primary uppercase">{doc.file_type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("documents.fileSize")}</span>
              <span className="font-medium text-text-primary">
                {(doc.file_size / 1024 / 1024).toFixed(1)} MB
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("common.date")}</span>
              <span className="font-medium text-text-primary">
                {new Date(doc.created_at).toLocaleDateString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("documents.extractedData")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!ext && doc.status === "uploaded" && (
              <div className="flex flex-col items-center gap-3 py-6">
                <p className="text-sm text-text-muted">{t("documents.notExtracted")}</p>
                <Button onClick={() => extractDoc.mutate(documentId!)} disabled={extractDoc.isPending}>
                  {extractDoc.isPending ? t("common.loading") : t("documents.extract")}
                </Button>
              </div>
            )}

            {ext && (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">{t("transaction.vendor")}</span>
                  <span className="font-medium text-text-primary">{ext.vendor_name || "--"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t("transaction.amount")}</span>
                  <span className="font-medium text-text-primary">{formatVND(ext.grand_total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t("documents.invoiceDate")}</span>
                  <span className="font-medium text-text-primary">{ext.invoice_date || "--"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t("documents.dueDate")}</span>
                  <span className="font-medium text-text-primary">{ext.due_date || "--"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t("documents.confidence")}</span>
                  <span className="font-medium text-text-primary">
                    {ext.confidence_score ? `${Math.round(ext.confidence_score * 100)}%` : "--"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t("documents.source")}</span>
                  <span className="font-medium text-text-primary">{ext.extraction_source}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">{t("documents.statusLabel")}</span>
                  <span className="font-medium text-text-primary">
                    {isConfirmed ? t("documents.statusConfirmed") : t("documents.statusExtracted")}
                  </span>
                </div>
                {ext.raw_text && (
                  <div className="pt-2">
                    <p className="mb-1 text-text-muted">{t("documents.rawText")}</p>
                    <pre className="max-h-40 overflow-auto rounded bg-surface-secondary p-2 text-xs text-text-primary">
                      {ext.raw_text}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {ext && !isConfirmed && (
              <div className="space-y-4 border-t border-border pt-4">
                <h3 className="font-medium text-text-primary">{t("documents.confirmTitle")}</h3>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("transaction.category")}</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="">{t("transaction.selectCategory")}</option>
                      {categories?.map((cat: Category) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-muted">{t("transaction.amount")}</label>
                    <input
                      type="text"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder={ext.grand_total ? String(Math.floor(ext.grand_total / 100)) : "0"}
                      className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>
                <Button onClick={handleConfirm} disabled={!categoryId || confirmDoc.isPending} className="w-full">
                  {confirmDoc.isPending ? t("common.loading") : t("documents.confirmButton")}
                </Button>
              </div>
            )}

            {ext && isConfirmed && (
              <div className="rounded-lg bg-income/10 p-4 text-center text-sm text-income">
                {t("documents.alreadyConfirmed")}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {data?.line_items && data.line_items.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("documents.lineItems")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("common.description")}</th>
                  <th className="px-4 py-3 font-medium">{t("documents.quantity")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("documents.unitPrice")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("common.total")}</th>
                </tr>
              </thead>
              <tbody>
                {data.line_items.map((item) => (
                  <tr key={item.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 text-text-primary">{item.description || "--"}</td>
                    <td className="px-4 py-3 text-text-primary">{item.quantity ?? "--"}</td>
                    <td className="px-4 py-3 text-right text-text-primary">{formatVND(item.unit_price)}</td>
                    <td className="px-4 py-3 text-right font-medium text-text-primary">{formatVND(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
