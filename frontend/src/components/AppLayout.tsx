import { useState } from "react"
import { Outlet, useParams } from "react-router-dom"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"

export function AppLayout() {
  const { businessId } = useParams<{ businessId: string }>()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      <Sidebar
        businessId={businessId!}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex flex-1 flex-col">
        <Header
          businessId={businessId!}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
