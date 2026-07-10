import { useTranslation } from "react-i18next"

export function LanguageSwitcher() {
  const { i18n } = useTranslation()

  const toggleLang = () => {
    const next = i18n.language === "en" ? "vi" : "en"
    i18n.changeLanguage(next)
  }

  return (
    <button
      type="button"
      onClick={toggleLang}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium text-text-secondary hover:bg-surface-secondary hover:text-text-primary transition-colors cursor-pointer"
      title={i18n.language === "en" ? "Tiếng Việt" : "English"}
    >
      {i18n.language === "en" ? "VI" : "EN"}
    </button>
  )
}
