import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SearchInput } from "@/components/ui/SearchInput";

interface ListPageShellProps {
  title: string;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  isEmpty: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children: ReactNode;
  headerExtra?: ReactNode;
}

export function ListPageShell({
  title,
  isLoading,
  isError,
  errorMessage,
  isEmpty,
  emptyMessage,
  onRetry,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  children,
  headerExtra,
}: ListPageShellProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <p className="text-danger">{errorMessage ?? t("common.error")}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700"
              >
                {t("common.retry")}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
        {headerExtra}
      </div>
      {onSearchChange && (
        <SearchInput
          value={searchValue ?? ""}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder ?? t("common.search")}
        />
      )}
      {isEmpty ? (
        <div className="flex min-h-[200px] items-center justify-center">
          <p className="text-text-muted">{emptyMessage ?? t("common.noData")}</p>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
