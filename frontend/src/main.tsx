import { Suspense, lazy, StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "@/hooks/useAuth"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { useBusinesses, useActiveBusinessId, setActiveBusinessId } from "@/hooks/useBusinesses"
import "./index.css"
import "./i18n/config"

const LoginPage = lazy(() => import("@/features/auth/LoginPage").then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import("@/features/auth/RegisterPage").then((m) => ({ default: m.RegisterPage })))
const AppLayout = lazy(() => import("@/components/AppLayout").then((m) => ({ default: m.AppLayout })))
const DashboardPage = lazy(() => import("@/features/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })))
const CreateBusinessPage = lazy(() => import("@/features/onboarding/CreateBusinessPage").then((m) => ({ default: m.CreateBusinessPage })))
const OnboardingWizardPage = lazy(() => import("@/features/onboarding/OnboardingWizardPage").then((m) => ({ default: m.OnboardingWizardPage })))
const TransactionsPage = lazy(() => import("@/features/transactions/TransactionsPage").then((m) => ({ default: m.TransactionsPage })))
const TransactionFormPage = lazy(() => import("@/features/transactions/TransactionFormPage").then((m) => ({ default: m.TransactionFormPage })))
const AdminLayout = lazy(() => import("@/components/AdminLayout").then((m) => ({ default: m.AdminLayout })))
const AdminUsersPage = lazy(() => import("@/features/admin/AdminUsersPage").then((m) => ({ default: m.AdminUsersPage })))
const AdminBusinessesPage = lazy(() => import("@/features/admin/AdminBusinessesPage").then((m) => ({ default: m.AdminBusinessesPage })))
const AdminConfigPage = lazy(() => import("@/features/admin/AdminConfigPage").then((m) => ({ default: m.AdminConfigPage })))
const AdminAuditLogPage = lazy(() => import("@/features/admin/AdminAuditLogPage").then((m) => ({ default: m.AdminAuditLogPage })))

const DocumentsPage = lazy(() => import("@/features/documents/DocumentsPage").then((m) => ({ default: m.DocumentsPage })))
const DocumentUploadPage = lazy(() => import("@/features/documents/DocumentUploadPage").then((m) => ({ default: m.DocumentUploadPage })))
const DocumentDetailPage = lazy(() => import("@/features/documents/DocumentDetailPage").then((m) => ({ default: m.DocumentDetailPage })))

const InventoryPage = lazy(() => import("@/features/inventory/InventoryPage").then((m) => ({ default: m.InventoryPage })))
const ItemFormPage = lazy(() => import("@/features/inventory/ItemFormPage").then((m) => ({ default: m.ItemFormPage })))
const ItemDetailPage = lazy(() => import("@/features/inventory/ItemDetailPage").then((m) => ({ default: m.ItemDetailPage })))

const EmployeesPage = lazy(() => import("@/features/employees/EmployeesPage").then((m) => ({ default: m.EmployeesPage })))
const EmployeeFormPage = lazy(() => import("@/features/employees/EmployeeFormPage").then((m) => ({ default: m.EmployeeFormPage })))
const EmployeeDetailPage = lazy(() => import("@/features/employees/EmployeeDetailPage").then((m) => ({ default: m.EmployeeDetailPage })))

const LeasesPage = lazy(() => import("@/features/leases/LeasesPage").then((m) => ({ default: m.LeasesPage })))
const LeaseFormPage = lazy(() => import("@/features/leases/LeaseFormPage").then((m) => ({ default: m.LeaseFormPage })))

const RecipesPage = lazy(() => import("@/features/recipes/RecipesPage").then((m) => ({ default: m.RecipesPage })))
const RecipeFormPage = lazy(() => import("@/features/recipes/RecipeFormPage").then((m) => ({ default: m.RecipeFormPage })))
const RecipeDetailPage = lazy(() => import("@/features/recipes/RecipeDetailPage").then((m) => ({ default: m.RecipeDetailPage })))

const CustomersPage = lazy(() => import("@/features/customers/CustomersPage").then((m) => ({ default: m.CustomersPage })))
const CustomerFormPage = lazy(() => import("@/features/customers/CustomerFormPage").then((m) => ({ default: m.CustomerFormPage })))

const BookingsPage = lazy(() => import("@/features/bookings/BookingsPage").then((m) => ({ default: m.BookingsPage })))
const BookingFormPage = lazy(() => import("@/features/bookings/BookingFormPage").then((m) => ({ default: m.BookingFormPage })))

const FeatureFlagsPage = lazy(() => import("@/features/feature_flags/FeatureFlagsPage").then((m) => ({ default: m.FeatureFlagsPage })))
const NotificationsPage = lazy(() => import("@/features/notifications/NotificationsPage").then((m) => ({ default: m.NotificationsPage })))
const NotificationCreatePage = lazy(() => import("@/features/notifications/NotificationCreatePage").then((m) => ({ default: m.NotificationCreatePage })))
const ReportingPage = lazy(() => import("@/features/reporting/ReportingPage").then((m) => ({ default: m.ReportingPage })))
const AssetsPage = lazy(() => import("@/features/assets/AssetsPage").then((m) => ({ default: m.AssetsPage })))
const AssetFormPage = lazy(() => import("@/features/assets/AssetFormPage").then((m) => ({ default: m.AssetFormPage })))
const AssetDetailPage = lazy(() => import("@/features/assets/AssetDetailPage").then((m) => ({ default: m.AssetDetailPage })))
const BankingPage = lazy(() => import("@/features/banking/BankingPage").then((m) => ({ default: m.BankingPage })))
const BankAccountFormPage = lazy(() => import("@/features/banking/BankAccountFormPage").then((m) => ({ default: m.BankAccountFormPage })))
const BankAccountDetailPage = lazy(() => import("@/features/banking/BankAccountDetailPage").then((m) => ({ default: m.BankAccountDetailPage })))
const BankTransactionFormPage = lazy(() => import("@/features/banking/BankTransactionFormPage").then((m) => ({ default: m.BankTransactionFormPage })))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
})

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
    </div>
  )
}

function HomeRedirect() {
  const { data: businesses, isLoading } = useBusinesses()
  const saved = useActiveBusinessId()

  if (isLoading) return <PageLoader />

  if (!businesses || businesses.length === 0) {
    return <Navigate to="/create-business" replace />
  }

  const target = businesses.find((b) => b.id === saved) || businesses[0]
  if (!saved || !businesses.find((b) => b.id === saved)) {
    setActiveBusinessId(target.id)
  }

  return <Navigate to={`/app/${target.id}`} replace />
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/create-business"
                element={
                  <ProtectedRoute>
                    <CreateBusinessPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/:businessId"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
              <Route path="transactions" element={<TransactionsPage />} />
              <Route path="transactions/new" element={<TransactionFormPage />} />
              <Route path="transactions/:transactionId/edit" element={<TransactionFormPage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="documents/upload" element={<DocumentUploadPage />} />
              <Route path="documents/:documentId" element={<DocumentDetailPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="inventory/new" element={<ItemFormPage />} />
              <Route path="inventory/:itemId" element={<ItemDetailPage />} />
              <Route path="inventory/:itemId/edit" element={<ItemFormPage />} />
              <Route path="employees" element={<EmployeesPage />} />
              <Route path="employees/new" element={<EmployeeFormPage />} />
              <Route path="employees/:employeeId" element={<EmployeeDetailPage />} />
              <Route path="employees/:employeeId/edit" element={<EmployeeFormPage />} />
              <Route path="leases" element={<LeasesPage />} />
              <Route path="leases/new" element={<LeaseFormPage />} />
              <Route path="leases/:leaseId/edit" element={<LeaseFormPage />} />
              <Route path="recipes" element={<RecipesPage />} />
              <Route path="recipes/new" element={<RecipeFormPage />} />
              <Route path="recipes/:recipeId" element={<RecipeDetailPage />} />
              <Route path="recipes/:recipeId/edit" element={<RecipeFormPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="customers/new" element={<CustomerFormPage />} />
              <Route path="customers/:customerId/edit" element={<CustomerFormPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="bookings/new" element={<BookingFormPage />} />
              <Route path="bookings/:bookingId/edit" element={<BookingFormPage />} />
              <Route path="feature-flags" element={<FeatureFlagsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="notifications/new" element={<NotificationCreatePage />} />
              <Route path="reporting" element={<ReportingPage />} />
              <Route path="assets" element={<AssetsPage />} />
              <Route path="assets/new" element={<AssetFormPage />} />
              <Route path="assets/:assetId" element={<AssetDetailPage />} />
              <Route path="assets/:assetId/edit" element={<AssetFormPage />} />
              <Route path="banking" element={<BankingPage />} />
              <Route path="banking/new" element={<BankAccountFormPage />} />
              <Route path="banking/:accountId" element={<BankAccountDetailPage />} />
              <Route path="banking/:accountId/edit" element={<BankAccountFormPage />} />
              <Route path="banking/:accountId/transactions/new" element={<BankTransactionFormPage />} />
              <Route path="onboarding" element={<OnboardingWizardPage />} />
              </Route>
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminUsersPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="businesses" element={<AdminBusinessesPage />} />
                <Route path="config" element={<AdminConfigPage />} />
                <Route path="audit-logs" element={<AdminAuditLogPage />} />
              </Route>
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <HomeRedirect />
                  </ProtectedRoute>
                }
              />
              <Route
                path="*"
                element={
                  <ProtectedRoute>
                    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
                      <h1 className="text-4xl font-bold text-text-primary">404</h1>
                      <p className="text-text-secondary">Page not found</p>
                    </div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
