import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface AuditLog {
  id: string
  business_id: string | null
  user_id: string | null
  action: string
  table_name: string
  record_id: string
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  ip_address: string | null
}

export function AdminAuditLogPage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)

  const { data: logs, isLoading } = useQuery<AuditLog[]>({
    queryKey: ["admin", "audit-logs", page],
    queryFn: () => api.get("/admin/audit-logs", { page, per_page: 50 }),
  })

  if (isLoading) return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">{t("admin.auditLog")}</h1>

      <Card>
        <CardHeader>
          <CardTitle>{t("admin.auditLog")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left text-sm text-text-muted">
                <th className="px-4 py-3 font-medium">{t("common.date")}</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Table</th>
                <th className="px-4 py-3 font-medium">Record</th>
                <th className="px-4 py-3 font-medium">User</th>
              </tr>
            </thead>
            <tbody>
              {logs?.map((log) => (
                <tr key={log.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                  <td className="px-4 py-3 text-text-muted whitespace-nowrap font-mono text-xs">{log.id.slice(0, 8)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-primary">{log.table_name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{log.record_id.slice(0, 8)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{log.user_id?.slice(0, 8) || "--"}</td>
                </tr>
              ))}
              {(!logs || logs.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-muted">
                    {t("common.noData")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="flex justify-center gap-2">
        <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          {t("common.back")}
        </Button>
        <Button variant="outline" onClick={() => setPage((p) => p + 1)}>
          {t("common.next")}
        </Button>
      </div>
    </div>
  )
}
