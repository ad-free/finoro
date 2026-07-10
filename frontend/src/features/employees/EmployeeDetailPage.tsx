import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate, Link } from "react-router-dom"
import { useEmployee, usePayrollRecords, useCreatePayroll, useUpdatePayroll } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatVND } from "@/lib/money"

export function EmployeeDetailPage() {
  const { businessId, employeeId } = useParams<{ businessId: string; employeeId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: emp, isLoading, isError } = useEmployee(businessId!, employeeId)
  const { data: payrolls } = usePayrollRecords(businessId!, employeeId)
  const createPayroll = useCreatePayroll(businessId!)
  const updatePayroll = useUpdatePayroll(businessId!)

  const [periodStart, setPeriodStart] = useState("")
  const [periodEnd, setPeriodEnd] = useState("")
  const [grossAmount, setGrossAmount] = useState("")
  const [deductions, setDeductions] = useState("0")
  const [payrollNotes, setPayrollNotes] = useState("")

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  if (isError || !emp) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-danger">{t("common.error")}</p>
      </div>
    )
  }

  const handleCreatePayroll = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!periodStart || !periodEnd || !grossAmount) return
    try {
      await createPayroll.mutateAsync({
        employee_id: employeeId!,
        period_start: periodStart,
        period_end: periodEnd,
        gross_amount: Math.round(parseFloat(grossAmount.replace(/[,.]/g, "")) * 100),
        deductions: Math.round(parseFloat(deductions.replace(/[,.]/g, "")) * 100),
        notes: payrollNotes || undefined,
      })
      setPeriodStart("")
      setPeriodEnd("")
      setGrossAmount("")
      setDeductions("0")
      setPayrollNotes("")
    } catch {
      alert(t("common.error"))
    }
  }

  const handleMarkPaid = (id: string) => {
    updatePayroll.mutate({ id, data: { status: "paid" } })
  }

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/employees`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-text-primary">{emp.full_name}</h1>
          <Link to={`/app/${businessId}/employees/${employeeId}/edit`}>
            <Button variant="outline">{t("common.edit")}</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t("employees.info")}</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">{t("employees.role")}</span>
              <span className="font-medium text-text-primary">{emp.role || "--"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("common.phone")}</span>
              <span className="font-medium text-text-primary">{emp.phone || "--"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("common.email")}</span>
              <span className="font-medium text-text-primary">{emp.email || "--"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("employees.salary")}</span>
              <span className="font-medium text-text-primary tabular-nums">{formatVND(emp.salary)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("employees.salaryType")}</span>
              <span className="font-medium text-text-primary">{emp.salary_type || "--"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("employees.joinedAt")}</span>
              <span className="font-medium text-text-primary">{emp.joined_at}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("common.status")}</span>
              <span className={`font-medium ${emp.is_active ? "text-income" : "text-text-muted"}`}>
                {emp.is_active ? t("common.active") : t("common.inactive")}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("payroll.create")}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCreatePayroll} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("payroll.periodStart")}</label>
                  <input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} required
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("payroll.periodEnd")}</label>
                  <input type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} required
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("payroll.grossAmount")}</label>
                  <input type="text" value={grossAmount} onChange={(e) => setGrossAmount(e.target.value)} placeholder="VND" required
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("payroll.deductions")}</label>
                  <input type="text" value={deductions} onChange={(e) => setDeductions(e.target.value)} placeholder="VND"
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">{t("common.notes")}</label>
                <input type="text" value={payrollNotes} onChange={(e) => setPayrollNotes(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <Button type="submit" disabled={createPayroll.isPending} className="w-full">
                {createPayroll.isPending ? t("common.loading") : t("payroll.create")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("payroll.history")}</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("payroll.period")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("payroll.grossAmount")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("payroll.deductions")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("payroll.netAmount")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {payrolls?.map((pr) => (
                  <tr key={pr.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 text-text-primary">{pr.period_start} → {pr.period_end}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">{formatVND(pr.gross_amount)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-expense">{formatVND(pr.deductions)}</td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-income">{formatVND(pr.net_amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        pr.status === "paid" ? "bg-income/10 text-income" : pr.status === "draft" ? "bg-pending-bg text-pending-text" : "bg-expense/10 text-expense"
                      }`}>
                        {pr.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {pr.status === "draft" && (
                        <button onClick={() => handleMarkPaid(pr.id)}
                          className="text-xs text-brand-600 hover:text-brand-700 cursor-pointer">
                          {t("payroll.markPaid")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {(!payrolls || payrolls.length === 0) && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-text-muted">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
