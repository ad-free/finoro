import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useEmployees, useDeleteEmployee } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function EmployeesPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data: employees, isLoading, isError } = useEmployees(businessId!, search || undefined)
  const deleteEmp = useDeleteEmployee(businessId!)

  return (
    <ListPageShell
      title={t("employees.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!employees || employees.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/employees/new`}>
          <Button>{t("employees.new")}</Button>
        </Link>
      }
    >
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("common.name")}</th>
                  <th className="px-4 py-3 font-medium">{t("employees.role")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.phone")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("employees.salary")}</th>
                  <th className="px-4 py-3 font-medium">{t("employees.salaryType")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {employees?.map((emp) => (
                  <tr key={emp.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3">
                      <Link to={`/app/${businessId}/employees/${emp.id}`} className="font-medium text-brand-600 hover:text-brand-700">
                        {emp.full_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-text-primary">{emp.role || "--"}</td>
                    <td className="px-4 py-3 text-text-muted">{emp.phone || "--"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                      {emp.salary != null ? `${Math.floor(emp.salary / 100).toLocaleString()}₫` : "--"}
                    </td>
                    <td className="px-4 py-3 text-text-primary">{emp.salary_type || "--"}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${emp.is_active ? "bg-income/10 text-income" : "bg-surface text-text-muted"}`}>
                        {emp.is_active ? t("common.active") : t("common.inactive")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/app/${businessId}/employees/${emp.id}/edit`} className="text-xs text-brand-600 hover:text-brand-700">
                          {t("common.edit")}
                        </Link>
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteEmp.mutate(emp.id) }}
                          className="text-xs text-danger hover:opacity-80 cursor-pointer"
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ListPageShell>
  )
}
