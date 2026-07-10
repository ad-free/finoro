import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router-dom"
import { useTemplates, useCreateBusiness, setActiveBusinessId } from "@/hooks/useBusinesses"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { ApiError } from "@/lib/api"

export function CreateBusinessPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: templates, isLoading: templatesLoading } = useTemplates()
  const createBusiness = useCreateBusiness()

  const [name, setName] = useState("")
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [error, setError] = useState("")
  const [fieldError, setFieldError] = useState("")

  if (templatesLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!name.trim()) {
      setFieldError(t("error.required"))
      return
    }
    setFieldError("")

    if (!selectedTemplate) return

    try {
      const business = await createBusiness.mutateAsync({
        name: name.trim(),
        industry_template_id: selectedTemplate,
      })
      setActiveBusinessId(business.id)
      navigate(`/app/${business.id}/onboarding`)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError(t("error.serverError"))
      }
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-brand-600">{t("app.name")}</h1>
        <p className="mt-1 text-sm text-text-muted">{t("business.createSubtitle")}</p>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t("business.createTitle")}</CardTitle>
          <CardDescription>{t("business.createDescription")}</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</div>
            )}

            <Input
              label={t("common.name")}
              placeholder='e.g. "My Coffee Shop"'
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldError}
              autoFocus
            />

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-text-primary">
                {t("business.industry")}
              </label>
              <div className="grid gap-2">
                {templates?.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      selectedTemplate === tpl.id
                        ? "border-brand-500 bg-brand-50"
                        : "border-border hover:border-brand-300"
                    }`}
                  >
                    <div className="font-medium text-text-primary">{tpl.name}</div>
                    {tpl.description && (
                      <div className="mt-0.5 text-xs text-text-muted">{tpl.description}</div>
                    )}
                  </button>
                ))}
              </div>
              {!selectedTemplate && (
                <p className="text-xs text-danger">{t("business.selectIndustry")}</p>
              )}
            </div>
          </CardContent>

          <CardFooter>
            <Button
              type="submit"
              className="w-full"
              disabled={createBusiness.isPending || !selectedTemplate}
            >
              {createBusiness.isPending ? t("common.loading") : t("business.createButton")}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
