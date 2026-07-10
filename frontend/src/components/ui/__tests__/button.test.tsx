import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import { Button } from "../button"

describe("Button", () => {
  it("renders with text", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText("Click me")).toBeInTheDocument()
  })

  it("renders with default variant classes", () => {
    render(<Button>Default</Button>)
    const btn = screen.getByText("Default")
    expect(btn.className).toContain("bg-brand-600")
  })

  it("renders with outline variant", () => {
    render(<Button variant="outline">Outline</Button>)
    const btn = screen.getByText("Outline")
    expect(btn.className).toContain("border-border")
  })

  it("is disabled when disabled prop is set", () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByText("Disabled")).toBeDisabled()
  })
})
