import { useTranslation } from "react-i18next"
import { Link, useLocation } from "react-router-dom"
import {
  LayoutDashboard,
  ArrowLeftRight,
  FileText,
  Package,
  Users,
  BarChart3,
  X,
  Building2,
  Calendar,
  Bell,
  ChefHat,
  Wrench,
  Landmark,
  Flag,
  Contact,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"

const navItems = [
  { icon: LayoutDashboard, labelKey: "nav.dashboard", path: "" },
  { icon: ArrowLeftRight, labelKey: "nav.transactions", path: "transactions" },
  { icon: Contact, labelKey: "nav.customers", path: "customers" },
  { icon: Calendar, labelKey: "nav.bookings", path: "bookings" },
  { icon: Building2, labelKey: "nav.leases", path: "leases" },
  { icon: ChefHat, labelKey: "nav.recipes", path: "recipes" },
  { icon: Wrench, labelKey: "nav.assets", path: "assets" },
  { icon: Landmark, labelKey: "nav.banking", path: "banking" },
  { icon: FileText, labelKey: "nav.documents", path: "documents" },
  { icon: Package, labelKey: "nav.inventory", path: "inventory" },
  { icon: Users, labelKey: "nav.employees", path: "employees" },
  { icon: Bell, labelKey: "nav.notifications", path: "notifications" },
  { icon: Flag, labelKey: "nav.featureFlags", path: "feature-flags" },
  { icon: BarChart3, labelKey: "nav.reporting", path: "reporting" },
]

interface SidebarProps {
  businessId: string
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ businessId, isOpen, onClose }: SidebarProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const { user, logout } = useAuth()

  const currentPath = location.pathname.split("/").pop() || ""

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 flex h-full w-64 flex-col bg-brand-sidebar transition-transform md:static md:z-auto md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5">
          <Link to={`/app/${businessId}`} className="text-xl font-bold text-white">
            Finoro
          </Link>
          <button
            onClick={onClose}
            className="text-brand-sidebar-text hover:text-white md:hidden cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const isActive = currentPath === item.path
            return (
              <Link
                key={item.path}
                to={`/app/${businessId}/${item.path}`}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-brand-sidebar-text hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon size={18} />
                {t(item.labelKey)}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-white/10 px-4 py-4">
          <div className="mb-2 px-2 text-xs text-brand-sidebar-text/60">
            {user?.display_name}
          </div>
          <button
            onClick={logout}
            className="w-full rounded-lg px-2 py-2 text-left text-sm text-brand-sidebar-text hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            {t("auth.logout")}
          </button>
        </div>
      </aside>
    </>
  )
}
