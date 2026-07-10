import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useDocuments, useDeleteDocument, useTriggerExtraction } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/StatusBadge"
import { ListPageShell } from "@/components/ui/ListPageShell"

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentsPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [filterStatus, setFilterStatus] = useState<string>("")
  const { data: documents, isLoading, isError } = useDocuments(businessId!, filterStatus || undefined)
  const deleteDoc = useDeleteDocument(businessId!)
  const extractDoc = useTriggerExtraction(businessId!)

  return (
    <ListPageShell
      title={t("documents.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={false}
      headerExtra={
        <Link to={`/app/${businessId}/documents/upload`}>
          <Button>{t("documents.upload")}</Button>
        </Link>
      }
    >
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">{t("common.all")}</option>
              <option value="uploaded">{t("documents.statusUploaded")}</option>
              <option value="processing">{t("documents.statusProcessing")}</option>
              <option value="extracted">{t("documents.statusExtracted")}</option>
              <option value="confirmed">{t("documents.statusConfirmed")}</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("common.name")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("documents.fileType")}</th>
                  <th className="px-4 py-3 font-medium">{t("documents.fileSize")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.date")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {documents?.map((doc) => (
                  <tr key={doc.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3">
                      <Link
                        to={`/app/${businessId}/documents/${doc.id}`}
                        className="text-brand-600 hover:text-brand-700"
                      >
                        {doc.original_filename}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={doc.status} />
                    </td>
                    <td className="px-4 py-3 text-text-primary uppercase">{doc.file_type}</td>
                    <td className="px-4 py-3 text-text-muted">{formatSize(doc.file_size)}</td>
                    <td className="px-4 py-3 text-text-muted">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {doc.status === "uploaded" && (
                          <button
                            onClick={() => extractDoc.mutate(doc.id)}
                            disabled={extractDoc.isPending}
                            className="text-xs text-brand-600 hover:text-brand-700 cursor-pointer"
                          >
                            {t("documents.extract")}
                          </button>
                        )}
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteDoc.mutate(doc.id) }}
                          className="text-xs text-danger hover:opacity-80 cursor-pointer"
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!documents || documents.length === 0) && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-text-muted">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ListPageShell>
  )
}
