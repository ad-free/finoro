const VND_SCALE = 100

export function toDisplay(amount: number): number {
  return Math.floor(amount / VND_SCALE)
}

export function fromDisplay(amount: number): number {
  return Math.round(amount * VND_SCALE)
}

export function formatVND(amount: number | null | undefined, locale: "vi" | "en" = "vi"): string {
  if (amount == null) return ""
  const value = toDisplay(amount)
  if (locale === "vi") {
    return `${value.toLocaleString("vi-VN")}₫`
  }
  return `VND ${value.toLocaleString("en-US")}`
}

export function parseVNDInput(input: string): number {
  const cleaned = input.replace(/[^\d]/g, "")
  return fromDisplay(Number(cleaned))
}
