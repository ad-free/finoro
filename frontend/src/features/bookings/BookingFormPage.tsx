import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useAppointment, useCreateAppointment, useUpdateAppointment } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function BookingFormPage() {
  const { businessId, bookingId } = useParams<{ businessId: string; bookingId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!bookingId
  const { data: existing } = useAppointment(businessId!, bookingId)
  const createAppt = useCreateAppointment(businessId!)
  const updateAppt = useUpdateAppointment(businessId!)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [startAt, setStartAt] = useState("")
  const [endAt, setEndAt] = useState("")
  const [status, setStatus] = useState("scheduled")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (existing) {
      setTitle(existing.title)
      setDescription(existing.description || "")
      setStartAt(existing.start_at.slice(0, 16))
      setEndAt(existing.end_at ? existing.end_at.slice(0, 16) : "")
      setStatus(existing.status || "scheduled")
      setNotes(existing.notes || "")
    }
  }, [existing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !startAt) return
    const data = {
      title: title.trim(),
      description: description.trim() || undefined,
      start_at: startAt,
      end_at: endAt || undefined,
      status,
      notes: notes.trim() || undefined,
    }
    try {
      if (isEdit) {
        await updateAppt.mutateAsync({ id: bookingId!, data })
      } else {
        await createAppt.mutateAsync(data)
      }
      navigate(`/app/${businessId}/bookings`)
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
        <button onClick={() => navigate(`/app/${businessId}/bookings`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{isEdit ? t("bookings.edit") : t("bookings.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("bookings.edit") : t("bookings.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("common.name")} *</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("bookings.description")}</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
                className="min-h-[80px] w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("bookings.startAt")} *</label>
                <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("bookings.endAt")}</label>
                <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("bookings.status")}</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="scheduled">{t("bookings.scheduled")}</option>
                  <option value="completed">{t("bookings.completed")}</option>
                  <option value="cancelled">{t("bookings.cancelled")}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("bookings.notes")}</label>
                <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createAppt.isPending || updateAppt.isPending}>
                {(createAppt.isPending || updateAppt.isPending) ? t("common.loading") : t("common.save")}
              </Button>
              <button type="button" onClick={() => navigate(`/app/${businessId}/bookings`)}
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
