import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useOnboarding, useUpdateOnboarding } from "@/features/onboarding/hooks"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"

const STEPS = ["welcome", "categories", "first_data", "complete"] as const

export function OnboardingWizardPage() {
  const { t } = useTranslation()
  const { businessId } = useParams<{ businessId: string }>()
  const navigate = useNavigate()
  const { data: onboarding, isLoading } = useOnboarding(businessId ?? "")
  const updateOnboarding = useUpdateOnboarding(businessId ?? "")

  const [currentStep, setCurrentStep] = useState(0)

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  if (onboarding?.is_completed) {
    navigate(`/app/${businessId}`, { replace: true })
    return null
  }

  const step = STEPS[currentStep]
  const progress = ((currentStep + 1) / STEPS.length) * 100
  const isLast = currentStep === STEPS.length - 1

  const handleNext = async () => {
    const completed: Record<string, boolean> = {}
    for (let i = 0; i <= currentStep; i++) {
      completed[STEPS[i]] = true
    }
    const nextStep = isLast ? currentStep : currentStep + 1
    await updateOnboarding.mutateAsync({
      current_step: STEPS[nextStep],
      steps_completed: completed,
      is_completed: isLast,
    })
    if (isLast) {
      navigate(`/app/${businessId}`, { replace: true })
    } else {
      setCurrentStep(nextStep)
    }
  }

  const handleSkip = () => {
    navigate(`/app/${businessId}`, { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-sm text-text-muted">
          <span>{t("onboarding.step", { current: currentStep + 1, total: STEPS.length })}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-brand-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t(`onboarding.${step}.title`)}</CardTitle>
          <CardDescription>{t(`onboarding.${step}.description`)}</CardDescription>
        </CardHeader>
        <CardContent>
          {step === "welcome" && (
            <div className="space-y-4">
              <div className="rounded-lg bg-brand-50 p-4 text-sm text-brand-800">
                {t("onboarding.welcome.tip")}
              </div>
              <ul className="space-y-2 text-sm text-text-primary">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                  {t("onboarding.welcome.bullet1")}
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                  {t("onboarding.welcome.bullet2")}
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                  {t("onboarding.welcome.bullet3")}
                </li>
              </ul>
            </div>
          )}

          {step === "categories" && (
            <div className="space-y-4">
              <p className="text-sm text-text-primary">{t("onboarding.categories.text")}</p>
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-sm text-text-muted">{t("onboarding.categories.placeholder")}</p>
              </div>
            </div>
          )}

          {step === "first_data" && (
            <div className="space-y-4">
              <p className="text-sm text-text-primary">{t("onboarding.firstData.text")}</p>
              <div className="grid gap-3">
                <div className="rounded-lg border border-border p-4 transition-colors hover:border-brand-300">
                  <div className="font-medium text-text-primary">{t("onboarding.firstData.option1")}</div>
                  <div className="mt-1 text-xs text-text-muted">{t("onboarding.firstData.option1Desc")}</div>
                </div>
                <div className="rounded-lg border border-border p-4 transition-colors hover:border-brand-300">
                  <div className="font-medium text-text-primary">{t("onboarding.firstData.option2")}</div>
                  <div className="mt-1 text-xs text-text-muted">{t("onboarding.firstData.option2Desc")}</div>
                </div>
              </div>
            </div>
          )}

          {step === "complete" && (
            <div className="py-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <p className="text-text-muted">{t("onboarding.complete.text")}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="ghost" onClick={handleSkip}>
            {t("onboarding.skip")}
          </Button>
          <Button onClick={handleNext} disabled={updateOnboarding.isPending}>
            {updateOnboarding.isPending ? t("common.loading") : isLast ? t("onboarding.finish") : t("common.next")}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
