import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface AdminBusiness {
  id: string
  name: string
  slug: string
  enabled_modules: string[]
  is_active: boolean
  created_at: string
}

export function AdminBusinessesPage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)

  const { data: businesses, isLoading } = useQuery<AdminBusiness[]>({
    queryKey: ["admin", "businesses", page],
    queryFn: () => api.get("/admin/businesses", { page, per_page: 20 }),
  })

  if (isLoading) return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">{t("admin.businesses")}</h1>

      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left text-sm text-text-muted">
                <th className="px-4 py-3 font-medium">{t("common.name")}</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">{t("common.status")}</th>
                <th className="px-4 py-3 font-medium">Modules</th>
                <th className="px-4 py-3 font-medium">{t("common.date")}</th>
              </tr>
            </thead>
            <tbody>
              {businesses?.map((b) => (
                <tr key={b.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                  <td className="px-4 py-3 font-medium text-text-primary">{b.name}</td>
                  <td className="px-4 py-3 text-text-muted">{b.slug}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      b.is_active ? "bg-income/10 text-income" : "bg-expense/10 text-expense"
                    }`}>
                      {b.is_active ? t("common.active") : t("common.inactive")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{b.enabled_modules?.length || 0}</td>
                  <td className="px-4 py-3 text-text-muted">{b.created_at?.slice(0, 10)}</td>
                </tr>
              ))}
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
