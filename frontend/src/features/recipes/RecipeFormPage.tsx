import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useRecipe, useCreateRecipe, useUpdateRecipe } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function RecipeFormPage() {
  const { businessId, recipeId } = useParams<{ businessId: string; recipeId?: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isEdit = !!recipeId
  const { data: existing } = useRecipe(businessId!, recipeId)
  const createRecipe = useCreateRecipe(businessId!)
  const updateRecipe = useUpdateRecipe(businessId!)

  const [name, setName] = useState("")
  const [yieldQuantity, setYieldQuantity] = useState("")
  const [yieldUnit, setYieldUnit] = useState("")
  const [instructions, setInstructions] = useState("")
  const [costPrice, setCostPrice] = useState("")
  const [sellingPrice, setSellingPrice] = useState("")

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setYieldQuantity(String(existing.yield_quantity))
      setYieldUnit(existing.yield_unit || "")
      setInstructions(existing.instructions || "")
      setCostPrice(existing.cost_price != null ? String(Math.floor(existing.cost_price / 100)) : "")
      setSellingPrice(existing.selling_price != null ? String(Math.floor(existing.selling_price / 100)) : "")
    }
  }, [existing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !yieldQuantity) return
    const data = {
      name: name.trim(),
      yield_quantity: parseFloat(yieldQuantity.replace(/[,.]/g, "")),
      yield_unit: yieldUnit.trim() || undefined,
      instructions: instructions.trim() || undefined,
      cost_price: costPrice ? Math.round(parseFloat(costPrice.replace(/[,.]/g, "")) * 100) : undefined,
      selling_price: sellingPrice ? Math.round(parseFloat(sellingPrice.replace(/[,.]/g, "")) * 100) : undefined,
    }
    try {
      if (isEdit) {
        await updateRecipe.mutateAsync({ id: recipeId!, data })
      } else {
        await createRecipe.mutateAsync(data)
      }
      navigate(`/app/${businessId}/recipes`)
    } catch {
      alert(t("common.error"))
    }
  }

  if (isEdit && !existing) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/recipes`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{isEdit ? t("recipes.edit") : t("recipes.new")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("recipes.edit") : t("recipes.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("recipes.name")} *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("recipes.yieldQuantity")} *</label>
                <input type="number" value={yieldQuantity} onChange={(e) => setYieldQuantity(e.target.value)} required min={0} step="any"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("recipes.yieldUnit")}</label>
                <input type="text" value={yieldUnit} onChange={(e) => setYieldUnit(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("recipes.costPrice")}</label>
                <input type="text" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-primary">{t("recipes.sellingPrice")}</label>
                <input type="text" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} placeholder="VND"
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-primary">{t("recipes.instructions")}</label>
              <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={4}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createRecipe.isPending || updateRecipe.isPending}>
                {(createRecipe.isPending || updateRecipe.isPending) ? t("common.loading") : t("common.save")}
              </Button>
              <button type="button" onClick={() => navigate(`/app/${businessId}/recipes`)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-text-primary hover:bg-surface-secondary cursor-pointer">
                {t("common.cancel")}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
