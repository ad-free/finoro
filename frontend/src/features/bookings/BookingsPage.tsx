import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useAppointments, useDeleteAppointment } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/StatusBadge"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function BookingsPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data: appointments, isLoading, isError } = useAppointments(businessId!, search || undefined)
  const deleteAppt = useDeleteAppointment(businessId!)

  return (
    <ListPageShell
      title={t("bookings.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!appointments || appointments.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/bookings/new`}>
          <Button>{t("bookings.new")}</Button>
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
                  <th className="px-4 py-3 font-medium">{t("bookings.startAt")}</th>
                  <th className="px-4 py-3 font-medium">{t("bookings.endAt")}</th>
                  <th className="px-4 py-3 font-medium">{t("bookings.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {appointments?.map((appt) => (
                  <tr key={appt.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 font-medium text-text-primary">{appt.title}</td>
                    <td className="px-4 py-3 text-text-muted">
                      {new Date(appt.start_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-text-muted">
                      {appt.end_at ? new Date(appt.end_at).toLocaleString() : "--"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={appt.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/app/${businessId}/bookings/${appt.id}/edit`} className="text-xs text-brand-600 hover:text-brand-700">
                          {t("common.edit")}
                        </Link>
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteAppt.mutate(appt.id) }}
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
