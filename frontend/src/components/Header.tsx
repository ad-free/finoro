import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { BusinessSelector } from "@/components/BusinessSelector"
import { Menu } from "lucide-react"

interface HeaderProps {
  businessId: string
  onMenuClick: () => void
}

export function Header({ businessId, onMenuClick }: HeaderProps) {
  return (
    <header className="flex h-16 items-center gap-4 border-b border-border bg-surface px-4 md:px-6">
      <button
        onClick={onMenuClick}
        className="text-text-secondary hover:text-text-primary md:hidden cursor-pointer"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1" />

      <BusinessSelector currentBusinessId={businessId} />
      <LanguageSwitcher />
    </header>
  )
}
