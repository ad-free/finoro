import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, Link } from "react-router-dom"
import { useNotifications, useUpdateNotification, useDeleteNotification } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/StatusBadge"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function NotificationsPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data: notifications, isLoading, isError } = useNotifications(businessId!, search || undefined)
  const updateNotif = useUpdateNotification(businessId!)
  const deleteNotif = useDeleteNotification(businessId!)

  return (
    <ListPageShell
      title={t("notifications.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!notifications || notifications.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/notifications/new`}>
          <Button>{t("notifications.new")}</Button>
        </Link>
      }
    >
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("notifications.type")}</th>
                  <th className="px-4 py-3 font-medium">{t("notifications.title")}</th>
                  <th className="px-4 py-3 font-medium">{t("notifications.body")}</th>
                  <th className="px-4 py-3 font-medium">{t("notifications.isRead")}</th>
                  <th className="px-4 py-3 font-medium">{t("notifications.sentAt")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {notifications?.map((notif) => (
                  <tr
                    key={notif.id}
                    className={`border-b border-border text-sm hover:bg-surface-secondary ${
                      !notif.is_read ? "font-semibold" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <StatusBadge status={notif.type} />
                    </td>
                    <td className="px-4 py-3 text-text-primary">{notif.title}</td>
                    <td className="px-4 py-3 text-text-muted max-w-xs truncate">{notif.body}</td>
                    <td className="px-4 py-3">
                      {notif.is_read ? (
                        <span className="text-xs text-text-muted">{t("notifications.isRead")}</span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-brand-500/10 px-2 py-0.5 text-xs font-medium text-brand-600">
                          {t("notifications.unread")}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-text-muted">
                      {new Date(notif.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {!notif.is_read && (
                          <button
                            onClick={() => updateNotif.mutate({ id: notif.id, data: { is_read: true } })}
                            disabled={updateNotif.isPending}
                            className="text-xs text-brand-600 hover:text-brand-700 cursor-pointer disabled:opacity-50"
                          >
                            {t("notifications.markRead")}
                          </button>
                        )}
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteNotif.mutate(notif.id) }}
                          disabled={deleteNotif.isPending}
                          className="text-xs text-danger hover:opacity-80 cursor-pointer disabled:opacity-50"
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
