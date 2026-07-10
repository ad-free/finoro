import { useState, useRef } from "react"
import { useTranslation } from "react-i18next"
import { useParams, useNavigate } from "react-router-dom"
import { useUploadDocument } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function DocumentUploadPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const uploadDoc = useUploadDocument(businessId!)

  const allowedTypes = ["application/pdf", "image/png", "image/jpeg", "image/webp"]
  const maxSize = 10 * 1024 * 1024

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    validateAndSelect(file)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) validateAndSelect(file)
  }

  const validateAndSelect = (file: File) => {
    if (!allowedTypes.includes(file.type)) {
      alert(t("documents.invalidType"))
      return
    }
    if (file.size > maxSize) {
      alert(t("documents.tooLarge") + " 10MB)")
      return
    }
    setSelectedFile(file)
  }

  const handleUpload = async () => {
    if (!selectedFile) return
    try {
      await uploadDoc.mutateAsync(selectedFile)
      navigate(`/app/${businessId}/documents`)
    } catch {
      alert(t("common.error"))
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <button
          onClick={() => navigate(`/app/${businessId}/documents`)}
          className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer"
        >
          &larr; {t("common.back")}
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{t("documents.upload")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("documents.selectFile")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center gap-4 rounded-xl border-2 border-dashed p-12 transition-colors ${
              dragOver ? "border-brand-500 bg-brand-50" : "border-border hover:border-brand-400"
            }`}
          >
            <div className="text-4xl text-text-muted">&#128196;</div>
            <p className="text-sm text-text-muted">{t("documents.dragDrop")}</p>
            <p className="text-xs text-text-muted">{t("documents.supportedFormats")}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {selectedFile && (
            <div className="mt-4 rounded-lg border border-border p-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text-primary">{selectedFile.name}</p>
                  <p className="text-xs text-text-muted">{(selectedFile.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <Button onClick={handleUpload} disabled={uploadDoc.isPending}>
                  {uploadDoc.isPending ? t("common.loading") : t("documents.uploadButton")}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
