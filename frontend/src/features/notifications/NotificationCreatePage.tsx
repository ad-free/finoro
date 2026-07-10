import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useCreateNotification } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function NotificationCreatePage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const createNotif = useCreateNotification(businessId!)

  const [userId, setUserId] = useState("")
  const [type, setType] = useState("info")
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId.trim() || !title.trim() || !body.trim()) return
    try {
      await createNotif.mutateAsync({
        user_id: userId.trim(),
        type,
        title: title.trim(),
        body: body.trim(),
      })
      navigate(`/app/${businessId}/notifications`)
    } catch {
      alert(t("common.error"))
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/notifications`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{t("notifications.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("notifications.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("common.name")} *</label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="user_id"
                required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("notifications.type")} *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="info">{t("notifications.info")}</option>
                <option value="warning">{t("notifications.warning")}</option>
                <option value="error">{t("notifications.error")}</option>
                <option value="success">{t("notifications.success")}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("notifications.title")} *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("notifications.body")} *</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                rows={4}
                className="h-auto min-h-[100px] w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createNotif.isPending}>
                {createNotif.isPending ? t("common.loading") : t("common.save")}
              </Button>
              <button
                type="button"
                onClick={() => navigate(`/app/${businessId}/notifications`)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-text-primary hover:bg-surface-secondary cursor-pointer"
              >
                {t("common.cancel")}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
