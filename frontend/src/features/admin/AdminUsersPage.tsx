import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api, ApiError } from "@/lib/api"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface AdminUser {
  id: string
  email: string
  display_name: string
  is_platform_admin: boolean
  is_active: boolean
  locale: string
  created_at: string
  last_login_at: string | null
}

export function AdminUsersPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [error, setError] = useState("")

  const { data: users, isLoading } = useQuery<AdminUser[]>({
    queryKey: ["admin", "users", page],
    queryFn: () => api.get("/admin/users", { page, per_page: 20 }),
  })

  const toggleActive = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      api.patch(`/admin/users/${id}`, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
    onError: (err) => {
      if (err instanceof ApiError) setError(err.message)
    },
  })

  const toggleAdmin = useMutation({
    mutationFn: ({ id, is_platform_admin }: { id: string; is_platform_admin: boolean }) =>
      api.patch(`/admin/users/${id}`, { is_platform_admin }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
    onError: (err) => {
      if (err instanceof ApiError) setError(err.message)
    },
  })

  if (isLoading) return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">{t("admin.users")}</h1>

      {error && (
        <div className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</div>
      )}

      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left text-sm text-text-muted">
                <th className="px-4 py-3 font-medium">{t("common.name")}</th>
                <th className="px-4 py-3 font-medium">{t("common.email")}</th>
                <th className="px-4 py-3 font-medium">Admin</th>
                <th className="px-4 py-3 font-medium">{t("common.status")}</th>
                <th className="px-4 py-3 font-medium">{t("common.date")}</th>
                <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((u) => (
                <tr key={u.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                  <td className="px-4 py-3 font-medium text-text-primary">{u.display_name}</td>
                  <td className="px-4 py-3 text-text-muted">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.is_platform_admin ? "bg-brand-100 text-brand-700" : "bg-surface-secondary text-text-muted"
                    }`}>
                      {u.is_platform_admin ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.is_active ? "bg-income/10 text-income" : "bg-expense/10 text-expense"
                    }`}>
                      {u.is_active ? t("common.active") : t("common.inactive")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {u.created_at ? u.created_at.slice(0, 10) : "--"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleActive.mutate({ id: u.id, is_active: !u.is_active })}
                        disabled={toggleActive.isPending}
                      >
                        {u.is_active ? t("common.inactive") : t("common.active")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleAdmin.mutate({ id: u.id, is_platform_admin: !u.is_platform_admin })}
                        disabled={toggleAdmin.isPending}
                      >
                        {u.is_platform_admin ? "Demote" : "Promote"}
                      </Button>
                    </div>
                  </td>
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
