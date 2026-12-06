import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useLocale, LanguageSwitcher } from '@/i18n/LocaleContext';
import { StatusBadge, statusTone } from '@/admin/components/ui/StatusBadge';
import { titleCase } from '@/admin/utils/helpers';

const links = [
  { to: '/account', label: 'Overview', fa: 'نمای کلی', ar: 'نظرة عامة', end: true },
  { to: '/account/profile', label: 'Profile', fa: 'پروفایل', ar: 'الملف الشخصي' },
  { to: '/account/verification', label: 'Verification', fa: 'تأیید هویت', ar: 'التحقق' },
  { to: '/account/product-requests', label: 'Product Requests', fa: 'درخواست‌های محصول', ar: 'طلبات المنتجات' },
  { to: '/account/tickets', label: 'Support Tickets', fa: 'تیکت‌های پشتیبانی', ar: 'تذاكر الدعم' },
];

export default function AccountLayout() {
  const { currentUser, signOut } = useAccount();
  const location = useLocation();
  const { t, dir } = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  const roleLabel = currentUser.businessRole
    ? currentUser.businessRole === 'broker'
      ? t('Broker', 'کارگزار', 'وسيط')
      : t('Principal Buyer', 'خریدار اصلی', 'المشتري الرئيسي')
    : t('Role not set', 'نقش تعیین نشده', 'الدور غير محدد');

  return (
    <div className="min-h-screen bg-bg-main" dir={dir}>
      {open && (
        <div className="fixed inset-0 z-40 bg-navy-deep/40 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
      )}

      <aside
        className={
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border-blue bg-white transition-transform duration-300 ' +
          (open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')
        }
      >
        <div className="flex h-16 items-center justify-between border-b border-border-blue px-5">
          <Link to="/account" className="font-serif text-lg text-navy-deep">
            {t('My Account', 'حساب من', 'حسابي')}
          </Link>
          <button className="text-navy-sub lg:hidden" onClick={() => setOpen(false)} aria-label={t('Close menu', 'بستن منو', 'إغلاق القائمة')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        <div className="border-b border-border-blue px-5 py-4">
          <p className="truncate text-sm font-semibold text-navy-deep">{currentUser.fullName}</p>
          <p className="mt-0.5 truncate text-xs text-slate-gray">{currentUser.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-border-blue bg-navy-light px-2 py-0.5 text-[11px] font-semibold text-navy-deep">{roleLabel}</span>
            <StatusBadge tone={statusTone(currentUser.verificationStatus)}>{titleCase(currentUser.verificationStatus)}</StatusBadge>
          </div>
          {!currentUser.businessRole && (
            <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-[11px] text-amber-700">
              {t('Your role is not set. Contact an administrator.', 'نقش شما تعیین نشده. با مدیر تماس بگیرید.', 'دورك غير محدد. يرجى التواصل مع المسؤول.')}
            </p>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                isActive
                  ? 'block rounded-button bg-navy-deep px-3 py-2 text-sm font-semibold text-white'
                  : 'block rounded-button px-3 py-2 text-sm font-medium text-navy-sub hover:bg-navy-light hover:text-navy-deep'
              }
            >
              {t(l.label, l.fa, l.ar)}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border-blue p-3">
          <div className="mb-2 flex justify-end"><LanguageSwitcher compact /></div>
          <button onClick={signOut} className="mb-1 block w-full rounded-button px-3 py-2 text-start text-xs font-medium text-red-600 hover:bg-red-50">
            {t('Sign out', 'خروج', 'تسجيل الخروج')}
          </button>
          <Link to="/" className="block rounded-button px-3 py-2 text-xs font-medium text-navy-sub hover:text-navy-deep">
            {t('← Back to Website', '← بازگشت به وب‌سایت', '← العودة إلى الموقع')}
          </Link>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border-blue bg-white/90 px-4 backdrop-blur-md lg:hidden">
          <button onClick={() => setOpen(true)} aria-label={t('Open menu', 'باز کردن منو', 'فتح القائمة')} className="text-navy-deep">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
          </button>
          <span className="font-serif text-base text-navy-deep">{t('My Account', 'حساب من', 'حسابي')}</span>
        </header>
        <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-6 md:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}