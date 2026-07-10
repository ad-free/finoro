import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { createCrudHooks } from "@/lib/crud-hooks"

export interface RecipeIngredient {
  id: string
  recipe_id: string
  item_id: string
  quantity: number
  unit: string | null
  waste_percentage: number | null
  created_at: string
  updated_at: string | null
}

export interface Recipe {
  id: string
  name: string
  item_id: string | null
  yield_quantity: number
  yield_unit: string | null
  instructions: string | null
  cost_price: number | null
  selling_price: number | null
  ingredients: RecipeIngredient[]
  created_at: string
  updated_at: string | null
}

const {
  useList: useRecipes,
  useGet: useRecipe,
  useCreate: useCreateRecipe,
  useUpdate: useUpdateRecipe,
  useDelete: useDeleteRecipe,
} = createCrudHooks<Recipe, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/recipes",
  queryKey: "recipes",
})

export { useRecipes, useRecipe, useCreateRecipe, useUpdateRecipe, useDeleteRecipe }

export function useAddIngredient(businessId: string, recipeId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      item_id: string
      quantity: number
      unit?: string
      waste_percentage?: number
    }) => api.post(`/businesses/${businessId}/recipes/${recipeId}/ingredients`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["recipes", businessId, recipeId] }) },
  })
}

export function useRemoveIngredient(businessId: string, recipeId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (ingredientId: string) =>
      api.delete(`/businesses/${businessId}/recipes/${recipeId}/ingredients/${ingredientId}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["recipes", businessId, recipeId] }) },
  })
}
