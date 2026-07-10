import { Outlet, Link, useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useAuth } from "@/hooks/useAuth"
import { Shield, Users, Building2, Settings, FileText, ArrowLeft } from "lucide-react"

const adminNav = [
  { icon: Users, labelKey: "admin.users", path: "/admin/users" },
  { icon: Building2, labelKey: "admin.businesses", path: "/admin/businesses" },
  { icon: Settings, labelKey: "admin.config", path: "/admin/config" },
  { icon: FileText, labelKey: "admin.auditLog", path: "/admin/audit-logs" },
]

export function AdminLayout() {
  const { t } = useTranslation()
  const location = useLocation()
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 flex-col border-r border-border bg-surface">
        <div className="flex items-center gap-2 px-6 py-5">
          <Shield size={20} className="text-brand-600" />
          <span className="text-lg font-bold text-text-primary">{t("app.name")} Admin</span>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {adminNav.map((item) => {
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  location.pathname.startsWith(item.path)
                    ? "bg-brand-50 text-brand-700"
                    : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                }`}
              >
                <item.icon size={18} />
                {t(item.labelKey)}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-border px-4 py-4 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            {t("common.back")}
          </Link>
          <div className="px-3 text-xs text-text-muted">{user?.display_name}</div>
          <button
            onClick={logout}
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            {t("auth.logout")}
          </button>
        </div>
      </aside>

      <main className="flex-1 bg-surface-secondary p-6">
        <Outlet />
      </main>
    </div>
  )
}
