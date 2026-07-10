import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SystemConfig {
  id: string
  key: string
  value: string
  description: string | null
}

export function AdminConfigPage() {
  const { t } = useTranslation()

  const { data: configs, isLoading } = useQuery<SystemConfig[]>({
    queryKey: ["admin", "config"],
    queryFn: () => api.get("/admin/config"),
  })

  if (isLoading) return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">{t("admin.config")}</h1>

      <Card>
        <CardHeader>
          <CardTitle>{t("admin.config")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left text-sm text-text-muted">
                <th className="px-4 py-3 font-medium">Key</th>
                <th className="px-4 py-3 font-medium">Value</th>
                <th className="px-4 py-3 font-medium">{t("common.description")}</th>
              </tr>
            </thead>
            <tbody>
              {configs?.map((c) => (
                <tr key={c.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                  <td className="px-4 py-3 font-mono text-sm text-text-primary">{c.key}</td>
                  <td className="px-4 py-3 font-mono text-sm text-text-primary">{c.value}</td>
                  <td className="px-4 py-3 text-text-muted">{c.description || "--"}</td>
                </tr>
              ))}
              {(!configs || configs.length === 0) && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-sm text-text-muted">
                    {t("common.noData")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
