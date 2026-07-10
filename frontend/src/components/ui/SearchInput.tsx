import { type InputHTMLAttributes, forwardRef } from "react"

const SearchInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = "", ...props }, ref) => (
    <input
      ref={ref}
      type="text"
      className={`h-10 w-full max-w-xs rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500 ${className}`}
      {...props}
    />
  ),
)
SearchInput.displayName = "SearchInput"

export { SearchInput }
