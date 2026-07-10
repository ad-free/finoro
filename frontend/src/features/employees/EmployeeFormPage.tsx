import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useEmployee, useCreateEmployee, useUpdateEmployee } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function EmployeeFormPage() {
  const { businessId, employeeId } = useParams<{ businessId: string; employeeId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!employeeId
  const { data: existing } = useEmployee(businessId!, employeeId)
  const createEmp = useCreateEmployee(businessId!)
  const updateEmp = useUpdateEmployee(businessId!)

  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState("")
  const [salary, setSalary] = useState("")
  const [salaryType, setSalaryType] = useState("monthly")
  const [joinedAt, setJoinedAt] = useState("")

  useEffect(() => {
    if (existing) {
      setFullName(existing.full_name)
      setPhone(existing.phone || "")
      setEmail(existing.email || "")
      setRole(existing.role || "")
      setSalary(existing.salary != null ? String(Math.floor(existing.salary / 100)) : "")
      setSalaryType(existing.salary_type || "monthly")
      setJoinedAt(existing.joined_at)
    }
  }, [existing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) return
    const data = {
      full_name: fullName.trim(),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      role: role.trim() || undefined,
      salary: salary ? Math.round(parseFloat(salary.replace(/[,.]/g, "")) * 100) : undefined,
      salary_type: salaryType,
      joined_at: joinedAt || new Date().toISOString().split("T")[0],
    }
    try {
      if (isEdit) {
        await updateEmp.mutateAsync({ id: employeeId!, data })
      } else {
        await createEmp.mutateAsync(data)
      }
      navigate(`/app/${businessId}/employees`)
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
        <button onClick={() => navigate(`/app/${businessId}/employees`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{isEdit ? t("employees.edit") : t("employees.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("employees.edit") : t("employees.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("common.name")} *</label>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("common.phone")}</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("common.email")}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("employees.role")}</label>
                <input type="text" value={role} onChange={(e) => setRole(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("employees.salaryType")}</label>
                <select value={salaryType} onChange={(e) => setSalaryType(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="monthly">{t("employees.monthly")}</option>
                  <option value="hourly">{t("employees.hourly")}</option>
                  <option value="per_shift">{t("employees.perShift")}</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("employees.salary")}</label>
                <input type="text" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("employees.joinedAt")}</label>
                <input type="date" value={joinedAt} onChange={(e) => setJoinedAt(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createEmp.isPending || updateEmp.isPending}>
                {(createEmp.isPending || updateEmp.isPending) ? t("common.loading") : t("common.save")}
              </Button>
              <button type="button" onClick={() => navigate(`/app/${businessId}/employees`)}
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
