import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate, Link } from "react-router-dom"
import { useRecipe, useAddIngredient, useRemoveIngredient } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatVND } from "@/lib/money"

export function RecipeDetailPage() {
  const { businessId, recipeId } = useParams<{ businessId: string; recipeId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: recipe, isLoading, isError } = useRecipe(businessId!, recipeId)
  const addIngredient = useAddIngredient(businessId!, recipeId!)
  const removeIngredient = useRemoveIngredient(businessId!, recipeId!)

  const [itemId, setItemId] = useState("")
  const [quantity, setQuantity] = useState("")
  const [unit, setUnit] = useState("")
  const [wastePercentage, setWastePercentage] = useState("")

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  if (isError || !recipe) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-danger">{t("common.error")}</p>
      </div>
    )
  }

  const handleAddIngredient = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!itemId.trim() || !quantity) return
    try {
      await addIngredient.mutateAsync({
        item_id: itemId.trim(),
        quantity: parseFloat(quantity.replace(/[,.]/g, "")),
        unit: unit.trim() || undefined,
        waste_percentage: wastePercentage ? parseFloat(wastePercentage) : undefined,
      })
      setItemId("")
      setQuantity("")
      setUnit("")
      setWastePercentage("")
    } catch {
      alert(t("common.error"))
    }
  }

  const handleRemoveIngredient = (ingredientId: string) => {
    if (confirm(t("common.confirm") + "?")) {
      removeIngredient.mutate(ingredientId)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/recipes`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-text-primary">{recipe.name}</h1>
          <Link to={`/app/${businessId}/recipes/${recipeId}/edit`}>
            <Button variant="outline">{t("common.edit")}</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t("recipes.info")}</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">{t("recipes.name")}</span>
              <span className="font-medium text-text-primary">{recipe.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("recipes.yieldQuantity")}</span>
              <span className="font-medium text-text-primary tabular-nums">{recipe.yield_quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("recipes.yieldUnit")}</span>
              <span className="font-medium text-text-primary">{recipe.yield_unit || "--"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("recipes.costPrice")}</span>
              <span className="font-medium text-text-primary tabular-nums">{formatVND(recipe.cost_price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">{t("recipes.sellingPrice")}</span>
              <span className="font-medium text-text-primary tabular-nums">{formatVND(recipe.selling_price)}</span>
            </div>
            {recipe.instructions && (
              <div className="border-t border-border pt-3">
                <span className="block text-text-muted mb-1">{t("recipes.instructions")}</span>
                <p className="text-text-primary whitespace-pre-wrap">{recipe.instructions}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("recipes.addIngredient")}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleAddIngredient} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-muted">{t("recipes.item")} *</label>
                <input type="text" value={itemId} onChange={(e) => setItemId(e.target.value)} required
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("recipes.quantity")} *</label>
                  <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} required min={0} step="any"
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("recipes.unit")}</label>
                  <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-muted">{t("recipes.wastePercentage")}</label>
                  <input type="number" value={wastePercentage} onChange={(e) => setWastePercentage(e.target.value)} min={0} max={100} step="any"
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
              </div>
              <Button type="submit" disabled={addIngredient.isPending} className="w-full">
                {addIngredient.isPending ? t("common.loading") : t("recipes.addIngredient")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("recipes.ingredients")}</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("recipes.item")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("recipes.quantity")}</th>
                  <th className="px-4 py-3 font-medium">{t("recipes.unit")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("recipes.wastePercentage")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {recipe.ingredients?.map((ing) => (
                  <tr key={ing.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 text-text-primary">{ing.item_id}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">{ing.quantity}</td>
                    <td className="px-4 py-3 text-text-muted">{ing.unit || "--"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                      {ing.waste_percentage != null ? `${ing.waste_percentage}%` : "--"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleRemoveIngredient(ing.id)}
                        className="text-xs text-danger hover:opacity-80 cursor-pointer"
                      >
                        {t("recipes.removeIngredient")}
                      </button>
                    </td>
                  </tr>
                ))}
                {(!recipe.ingredients || recipe.ingredients.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-muted">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
