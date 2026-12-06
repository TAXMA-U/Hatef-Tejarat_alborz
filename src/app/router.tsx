import { createBrowserRouter } from 'react-router-dom';
import AppLayout from './AppLayout';
import HomePage from '@/pages/HomePage';
import ProductCatalogPage from '@/pages/ProductCatalogPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import AboutPage from '@/pages/AboutPage';
import ContactPage from '@/pages/ContactPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import AdminLayout from '@/admin/layout/AdminLayout';
import AdminLoginPage from '@/admin/pages/AdminLoginPage';
import DashboardPage from '@/admin/pages/DashboardPage';
import ProductsListPage from '@/admin/pages/ProductsListPage';
import ProductEditorPage from '@/admin/pages/ProductEditorPage';
import ProductPreviewPage from '@/admin/pages/ProductPreviewPage';
import CategoriesPage from '@/admin/pages/CategoriesPage';
import LabelsPage from '@/admin/pages/LabelsPage';
import CompaniesPage from '@/admin/pages/CompaniesPage';
import RequestsListPage from '@/admin/pages/RequestsListPage';
import RequestDetailPage from '@/admin/pages/RequestDetailPage';
import TicketsListPage from '@/admin/pages/TicketsListPage';
import TicketDetailPage from '@/admin/pages/TicketDetailPage';
import UsersListPage from '@/admin/pages/UsersListPage';
import UserDetailPage from '@/admin/pages/UserDetailPage';
import VerificationsPage from '@/admin/pages/VerificationsPage';
import VerificationReviewPage from '@/admin/pages/VerificationReviewPage';
import AdminsListPage from '@/admin/pages/AdminsListPage';
import AdminEditorPage from '@/admin/pages/AdminEditorPage';
import RolesPage from '@/admin/pages/RolesPage';
import ActivityLogsPage from '@/admin/pages/ActivityLogsPage';
import LandingPageManagerPage from '@/admin/pages/LandingPageManagerPage';
import MediaLibraryPage from '@/admin/pages/MediaLibraryPage';
import NotificationsPage from '@/admin/pages/NotificationsPage';
import AnalyticsPage from '@/admin/pages/AnalyticsPage';
import ReportsPage from '@/admin/pages/ReportsPage';
import SettingsPage from '@/admin/pages/SettingsPage';
import SystemHealthPage from '@/admin/pages/SystemHealthPage';

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AppLayout />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'products', element: <ProductCatalogPage /> },
        { path: 'products/:slug', element: <ProductDetailPage /> },
        { path: 'category/:slug', element: <ProductCatalogPage /> },
        { path: 'subcategory/:slug', element: <ProductCatalogPage /> },
        { path: 'industry/:slug', element: <ProductCatalogPage /> },
        { path: 'about', element: <AboutPage /> },
        { path: 'contact', element: <ContactPage /> },
      ],
    },
    { path: '/login', element: <LoginPage /> },
    { path: '/register', element: <RegisterPage /> },
    { path: '/admin/login', element: <AdminLoginPage /> },
    {
      path: '/admin',
      element: <AdminLayout />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'products', element: <ProductsListPage /> },
        { path: 'products/new', element: <ProductEditorPage /> },
        { path: 'products/:productId', element: <ProductEditorPage /> },
        { path: 'products/:productId/preview', element: <ProductPreviewPage /> },
        { path: 'categories', element: <CategoriesPage /> },
        { path: 'labels', element: <LabelsPage /> },
        { path: 'companies', element: <CompaniesPage /> },
        { path: 'requests', element: <RequestsListPage /> },
        { path: 'requests/:requestId', element: <RequestDetailPage /> },
        { path: 'tickets', element: <TicketsListPage /> },
        { path: 'tickets/:ticketId', element: <TicketDetailPage /> },
        { path: 'users', element: <UsersListPage /> },
        { path: 'users/:userId', element: <UserDetailPage /> },
        { path: 'verifications', element: <VerificationsPage /> },
        { path: 'verifications/:verificationId', element: <VerificationReviewPage /> },
        { path: 'admins', element: <AdminsListPage /> },
        { path: 'admins/new', element: <AdminEditorPage /> },
        { path: 'admins/:adminId', element: <AdminEditorPage /> },
        { path: 'roles', element: <RolesPage /> },
        { path: 'activity-logs', element: <ActivityLogsPage /> },
        { path: 'website/landing-page', element: <LandingPageManagerPage /> },
        { path: 'media', element: <MediaLibraryPage /> },
        { path: 'notifications', element: <NotificationsPage /> },
        { path: 'analytics', element: <AnalyticsPage /> },
        { path: 'reports', element: <ReportsPage /> },
        { path: 'settings', element: <SettingsPage /> },
        { path: 'settings/security', element: <SettingsPage /> },
        { path: 'system-health', element: <SystemHealthPage /> },
      ],
    },
  ],
  {
    basename: '/Hatef-Tejarat_alborz',
  }
);