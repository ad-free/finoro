import { useState, Fragment } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useBankAccounts, useDeleteBankAccount, useBankTransactions, useDeleteBankTransaction } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ListPageShell } from "@/components/ui/ListPageShell"

export function BankingPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const { data: accounts, isLoading, isError } = useBankAccounts(businessId!, search || undefined)
  const deleteAccount = useDeleteBankAccount(businessId!)
  const deleteTransaction = useDeleteBankTransaction(businessId!, expandedId || "")

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  return (
    <ListPageShell
      title={t("banking.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={!accounts || accounts.length === 0}
      searchValue={search}
      onSearchChange={setSearch}
      headerExtra={
        <Link to={`/app/${businessId}/banking/new`}>
          <Button>{t("banking.new")}</Button>
        </Link>
      }
    >
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("banking.accountName")}</th>
                  <th className="px-4 py-3 font-medium">{t("banking.accountNumber")}</th>
                  <th className="px-4 py-3 font-medium">{t("banking.bankName")}</th>
                  <th className="px-4 py-3 font-medium">{t("banking.branch")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {accounts?.map((acc) => (
                  <Fragment key={acc.id}>
                    <tr className="border-b border-border text-sm hover:bg-surface-secondary cursor-pointer" onClick={() => toggleExpand(acc.id)}>
                      <td className="px-4 py-3">
                        <button className="mr-2 text-xs text-text-muted cursor-pointer">
                          {expandedId === acc.id ? "▼" : "▶"}
                        </button>
                        <Link
                          to={`/app/${businessId}/banking/${acc.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-medium text-brand-600 hover:text-brand-700"
                        >
                          {acc.account_name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-text-primary">{acc.account_number}</td>
                      <td className="px-4 py-3 text-text-primary">{acc.bank_name}</td>
                      <td className="px-4 py-3 text-text-muted">{acc.branch || "--"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${acc.is_active ? "bg-income/10 text-income" : "bg-surface text-text-muted"}`}>
                          {acc.is_active ? t("common.active") : t("common.inactive")}
                        </span>
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <Link to={`/app/${businessId}/banking/${acc.id}/edit`} className="text-xs text-brand-600 hover:text-brand-700">
                            {t("common.edit")}
                          </Link>
                          <button
                            onClick={() => { if (confirm(t("common.confirm") + "?")) deleteAccount.mutate(acc.id) }}
                            className="text-xs text-danger hover:opacity-80 cursor-pointer"
                          >
                            {t("common.delete")}
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedId === acc.id && (
                      <tr key={`${acc.id}-transactions`}>
                        <td colSpan={6} className="bg-surface-secondary/50 p-0">
                          <ExpandedTransactions
                            businessId={businessId!}
                            accountId={acc.id}
                            onDelete={(txId) => {
                              if (confirm(t("common.confirm") + "?")) {
                                deleteTransaction.mutate(txId)
                              }
                            }}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
                {(!accounts || accounts.length === 0) && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-text-muted">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ListPageShell>
  )
}

function ExpandedTransactions({
  businessId,
  accountId,
  onDelete,
}: {
  businessId: string
  accountId: string
  onDelete: (id: string) => void
}) {
  const { t } = useTranslation()
  const { data: transactions } = useBankTransactions(businessId, accountId)

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">{t("banking.transactions")}</h3>
        <Link to={`/app/${businessId}/banking/${accountId}/transactions/new`}>
          <Button size="sm">{t("banking.newTransaction")}</Button>
        </Link>
      </div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full">
          <thead>
            <tr className="bg-surface text-left text-xs text-text-muted">
              <th className="px-3 py-2 font-medium">{t("banking.transactionDate")}</th>
              <th className="px-3 py-2 font-medium">{t("banking.description")}</th>
              <th className="px-3 py-2 font-medium">{t("banking.reference")}</th>
              <th className="px-3 py-2 text-right font-medium">{t("banking.debitAmount")}</th>
              <th className="px-3 py-2 text-right font-medium">{t("banking.creditAmount")}</th>
              <th className="px-3 py-2 text-right font-medium">{t("banking.balance")}</th>
              <th className="px-3 py-2 font-medium">{t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {transactions?.map((tx) => (
              <tr key={tx.id} className="border-t border-border text-sm hover:bg-surface-secondary">
                <td className="px-3 py-2 text-text-muted">{tx.transaction_date}</td>
                <td className="px-3 py-2 text-text-primary">{tx.description || "--"}</td>
                <td className="px-3 py-2 font-mono text-text-muted">{tx.reference || "--"}</td>
                <td className="px-3 py-2 text-right tabular-nums text-expense">
                  {tx.debit_amount != null ? `${tx.debit_amount.toLocaleString()}₫` : "--"}
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-income">
                  {tx.credit_amount != null ? `${tx.credit_amount.toLocaleString()}₫` : "--"}
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-text-primary">
                  {tx.balance != null ? `${tx.balance.toLocaleString()}₫` : "--"}
                </td>
                <td className="px-3 py-2">
                  <button
                    onClick={() => onDelete(tx.id)}
                    className="text-xs text-danger hover:opacity-80 cursor-pointer"
                  >
                    {t("common.delete")}
                  </button>
                </td>
              </tr>
            ))}
            {(!transactions || transactions.length === 0) && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-sm text-text-muted">
                  {t("common.noData")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
