import { useTranslation } from "react-i18next"
import { useParams, useNavigate, Link } from "react-router-dom"
import { useBankAccount, useBankTransactions, useDeleteBankTransaction } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function BankAccountDetailPage() {
  const { businessId, accountId } = useParams<{ businessId: string; accountId: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: account, isLoading, isError } = useBankAccount(businessId!, accountId)
  const { data: transactions } = useBankTransactions(businessId!, accountId)
  const deleteTx = useDeleteBankTransaction(businessId!, accountId!)

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    )
  }

  if (isError || !account) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-danger">{t("common.error")}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => navigate(`/app/${businessId}/banking`)} className="mb-4 text-sm text-brand-600 hover:text-brand-700 cursor-pointer">
          &larr; {t("common.back")}
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-text-primary">{account.account_name}</h1>
          <Link to={`/app/${businessId}/banking/${accountId}/edit`}>
            <Button variant="outline">{t("common.edit")}</Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("banking.info")}</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-text-muted">{t("banking.accountName")}</span>
            <span className="font-medium text-text-primary">{account.account_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("banking.accountNumber")}</span>
            <span className="font-medium font-mono text-text-primary">{account.account_number}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("banking.bankName")}</span>
            <span className="font-medium text-text-primary">{account.bank_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("banking.branch")}</span>
            <span className="font-medium text-text-primary">{account.branch || "--"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("banking.swiftCode")}</span>
            <span className="font-medium text-text-primary font-mono">{account.swift_code || "--"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">{t("common.status")}</span>
            <span className={`font-medium ${account.is_active ? "text-income" : "text-text-muted"}`}>
              {account.is_active ? t("common.active") : t("common.inactive")}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t("banking.transactions")}</CardTitle>
            <Link to={`/app/${businessId}/banking/${accountId}/transactions/new`}>
              <Button>{t("banking.newTransaction")}</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="px-4 py-3 font-medium">{t("banking.transactionDate")}</th>
                  <th className="px-4 py-3 font-medium">{t("banking.description")}</th>
                  <th className="px-4 py-3 font-medium">{t("banking.reference")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("banking.debitAmount")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("banking.creditAmount")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("banking.balance")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {transactions?.map((tx) => (
                  <tr key={tx.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 text-text-muted">{tx.transaction_date}</td>
                    <td className="px-4 py-3 text-text-primary">{tx.description || "--"}</td>
                    <td className="px-4 py-3 font-mono text-text-muted">{tx.reference || "--"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-expense">
                      {tx.debit_amount != null ? `${tx.debit_amount.toLocaleString()}₫` : "--"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-income">
                      {tx.credit_amount != null ? `${tx.credit_amount.toLocaleString()}₫` : "--"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                      {tx.balance != null ? `${tx.balance.toLocaleString()}₫` : "--"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => { if (confirm(t("common.confirm") + "?")) deleteTx.mutate(tx.id) }}
                        className="text-xs text-danger hover:opacity-80 cursor-pointer"
                      >
                        {t("common.delete")}
                      </button>
                    </td>
                  </tr>
                ))}
                {(!transactions || transactions.length === 0) && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-text-muted">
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
