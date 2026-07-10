import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useBusinesses, setActiveBusinessId } from "@/hooks/useBusinesses"
import { Building2, Check, ChevronDown, Plus } from "lucide-react"

interface BusinessSelectorProps {
  currentBusinessId: string
}

export function BusinessSelector({ currentBusinessId }: BusinessSelectorProps) {
  const { data: businesses, isLoading } = useBusinesses()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)

  const current = businesses?.find((b) => b.id === currentBusinessId)

  const handleSelect = (id: string) => {
    setActiveBusinessId(id)
    setIsOpen(false)
    navigate(`/app/${id}`)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-medium text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
      >
        <Building2 size={16} className="text-text-muted" />
        <span className="max-w-[160px] truncate">
          {isLoading ? "..." : current?.name || "Select business"}
        </span>
        <ChevronDown size={14} className="text-text-muted" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-1 w-64 rounded-lg border border-border bg-surface shadow-lg">
            <div className="p-1">
              {businesses?.map((b) => (
                <button
                  key={b.id}
                  onClick={() => handleSelect(b.id)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                    b.id === currentBusinessId
                      ? "bg-brand-50 text-brand-700"
                      : "text-text-primary hover:bg-surface-secondary"
                  }`}
                >
                  <Building2 size={16} className="shrink-0 text-text-muted" />
                  <span className="flex-1 truncate">{b.name}</span>
                  {b.id === currentBusinessId && <Check size={14} className="shrink-0 text-brand-600" />}
                </button>
              ))}
            </div>

            <div className="border-t border-border p-1">
              <button
                onClick={() => {
                  setIsOpen(false)
                  navigate("/create-business")
                }}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-text-secondary hover:bg-surface-secondary transition-colors cursor-pointer"
              >
                <Plus size={16} />
                <span>New business</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
