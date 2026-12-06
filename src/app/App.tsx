import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { AdminStoreProvider } from '@/admin/store/AdminStore';
import { AdminAuthProvider } from '@/admin/auth/AdminAuth';
import { AccountProvider } from '@/account/AccountAuth';
import { ToastProvider } from '@/admin/components/ui/Toast';
import { LocaleProvider } from '@/i18n/LocaleContext';
import ErrorBoundary from '@/components/common/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <LocaleProvider>
        <AdminStoreProvider>
          <AdminAuthProvider>
            <AccountProvider>
              <ToastProvider>
                <RouterProvider router={router} />
              </ToastProvider>
            </AccountProvider>
          </AdminAuthProvider>
        </AdminStoreProvider>
      </LocaleProvider>
    </ErrorBoundary>
  );
}