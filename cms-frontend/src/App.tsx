import { Routes, Route, Outlet } from 'react-router-dom'
import { PublicNav } from '@/components/layout/PublicNav'
import { AuthGuard } from '@/components/layout/AuthGuard'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

import { HomePage } from '@/pages/public/HomePage'
import { ArticlesPage } from '@/pages/public/ArticlesPage'
import { ArticleDetailPage } from '@/pages/public/ArticleDetailPage'
import { PortfolioPage } from '@/pages/public/PortfolioPage'
import { SearchResultsPage } from '@/pages/public/SearchResultsPage'

import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'
import { ProfileSettingsPage } from '@/pages/auth/ProfileSettingsPage'
import { VaultPage } from '@/pages/auth/VaultPage'

import { AdminDashboard } from '@/pages/admin/AdminDashboard'
import { AdminArticles } from '@/pages/admin/AdminArticles'
import { AdminEditor } from '@/pages/admin/AdminEditor'
import { AdminPortfolio } from '@/pages/admin/AdminPortfolio'
import { AdminMedia } from '@/pages/admin/AdminMedia'
import { AdminSettings } from '@/pages/admin/AdminSettings'

import { NotFoundPage } from '@/pages/NotFoundPage'

// Public layout wrapper
function PublicLayout() {
  return (
    <div className="min-h-screen">
      <PublicNav />
      <Outlet />
    </div>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/articles/:slug" element={<ArticleDetailPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/search" element={<SearchResultsPage />} />

        {/* Auth-gated routes (private articles) */}
        <Route path="/vault" element={<AuthGuard><VaultPage /></AuthGuard>} />
        <Route path="/private/:slug" element={<AuthGuard><ArticleDetailPage /></AuthGuard>} />
        <Route path="/profile" element={<AuthGuard><ProfileSettingsPage /></AuthGuard>} />
      </Route>

      {/* Auth pages (no nav) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Admin panel */}
      <Route
        path="/admin"
        element={
          <AuthGuard adminOnly>
            <AdminLayout />
          </AuthGuard>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="articles" element={<AdminArticles />} />
        <Route path="editor/:id" element={<AdminEditor />} />
        <Route path="portfolio" element={<AdminPortfolio />} />
        <Route path="media" element={<AdminMedia />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  )
}
