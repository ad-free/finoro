import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useRecipes, useDeleteRecipe } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatVND } from "@/lib/money"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function RecipesPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data: recipes, isLoading, isError } = useRecipes(businessId!, search || undefined)
  const deleteRecipe = useDeleteRecipe(businessId!)

  return (
    <ListPageShell
      title={t("recipes.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!recipes || recipes.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/recipes/new`}>
          <Button>{t("recipes.new")}</Button>
        </Link>
      }
    >
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("recipes.name")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("recipes.yieldQuantity")}</th>
                  <th className="px-4 py-3 font-medium">{t("recipes.yieldUnit")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("recipes.costPrice")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("recipes.sellingPrice")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("recipes.ingredients")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {recipes?.map((recipe) => (
                  <tr key={recipe.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3">
                      <Link to={`/app/${businessId}/recipes/${recipe.id}`} className="font-medium text-brand-600 hover:text-brand-700">
                        {recipe.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">{recipe.yield_quantity}</td>
                    <td className="px-4 py-3 text-text-muted">{recipe.yield_unit || "--"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">{formatVND(recipe.cost_price)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">{formatVND(recipe.selling_price)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">{recipe.ingredients?.length ?? 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/app/${businessId}/recipes/${recipe.id}/edit`} className="text-xs text-brand-600 hover:text-brand-700">
                          {t("common.edit")}
                        </Link>
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteRecipe.mutate(recipe.id) }}
                          className="text-xs text-danger hover:opacity-80 cursor-pointer"
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ListPageShell>
  )
}
