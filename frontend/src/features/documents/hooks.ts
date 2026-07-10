import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"
import { createCrudHooks } from "@/lib/crud-hooks"

export interface Document {
  id: string
  original_filename: string
  file_type: string
  file_size: number
  status: string
  created_at: string
}

export interface ExtractedData {
  id: string
  document_id: string
  vendor_name: string | null
  vendor_tax_id: string | null
  invoice_date: string | null
  due_date: string | null
  subtotal: number | null
  tax: number | null
  grand_total: number | null
  currency: string | null
  confidence_score: number | null
  extraction_source: string
  raw_text: string | null
  is_confirmed: boolean
}

export interface ExtractedLineItem {
  id: string
  description: string | null
  quantity: number | null
  unit_price: number | null
  total: number | null
  confidence_score: number | null
}

export interface DocumentDetail {
  document: Document
  extracted_data: ExtractedData | null
  line_items: ExtractedLineItem[]
}

export function useDocuments(businessId: string, status?: string) {
  const params: Record<string, string | number | boolean | undefined> = {
    page: 1,
    per_page: 50,
    status,
  }
  return useQuery<Document[]>({
    queryKey: ["documents", businessId, params],
    queryFn: () => api.get(`/businesses/${businessId}/documents`, params),
    enabled: !!businessId,
  })
}

export function useDocumentDetail(businessId: string, id: string | undefined) {
  return useQuery<DocumentDetail>({
    queryKey: ["document", businessId, id],
    queryFn: () => api.get(`/businesses/${businessId}/documents/${id}`),
    enabled: !!businessId && !!id,
  })
}

export function useUploadDocument(businessId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append("file", file)
      const token = localStorage.getItem("auth_token")
      const baseUrl = import.meta.env.VITE_API_BASE || "/api/v1"
      const response = await fetch(`${baseUrl}/businesses/${businessId}/documents/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })
      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.message || "Upload failed")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", businessId] })
    },
  })
}

export function useTriggerExtraction(businessId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (documentId: string) =>
      api.post(`/businesses/${businessId}/documents/${documentId}/extract`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["document", businessId] })
      queryClient.invalidateQueries({ queryKey: ["documents", businessId] })
    },
  })
}

export function useConfirmExtraction(businessId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: {
      documentId: string
      category_id: string
      type: string
      vendor_name?: string
      description?: string
      transaction_date?: string
      amount?: number
      is_cash?: boolean
    }) => api.post(`/businesses/${businessId}/documents/${params.documentId}/confirm`, {
      category_id: params.category_id,
      type: params.type || "expense",
      vendor_name: params.vendor_name,
      description: params.description,
      transaction_date: params.transaction_date,
      amount: params.amount,
      is_cash: params.is_cash ?? true,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["document", businessId] })
      queryClient.invalidateQueries({ queryKey: ["documents", businessId] })
      queryClient.invalidateQueries({ queryKey: ["transactions", businessId] })
    },
  })
}

const { useDelete: useDeleteDocument } = createCrudHooks<Document, Record<string, unknown>, Record<string, unknown>>({
  basePath: "/documents",
  queryKey: "documents",
})

export { useDeleteDocument }
