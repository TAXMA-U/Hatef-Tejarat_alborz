import { Link } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useAdminStore } from '@/admin/store/AdminStore';
import { useLocale } from '@/i18n/LocaleContext';
import { AccountHeader, AccountCard } from '../components/AccountHeader';
import { StatusBadge, statusTone } from '@/admin/components/ui/StatusBadge';
import { titleCase, formatDate } from '@/admin/utils/helpers';

export default function AccountHomePage() {
  const { currentUser } = useAccount();
  const store = useAdminStore();
  const { t } = useLocale();
  if (!currentUser) return null;

  const myRequests = store.requests.filter((r) => r.userId === currentUser.id || r.principalBuyerUserId === currentUser.id);
  const myTickets = store.tickets.filter((tk) => tk.userId === currentUser.id);
  const openTickets = myTickets.filter((tk) => tk.status !== 'closed' && tk.status !== 'resolved').length;
  const verification = store.verifications.find((v) => v.userId === currentUser.id);

  return (
    <div>
      <AccountHeader
        title="Overview"
        titleFa="نمای کلی"
        titleAr="نظرة عامة"
        description="Welcome to your account dashboard."
        descriptionFa="به داشبورد حساب خود خوش آمدید."
        descriptionAr="مرحبًا بك في لوحة تحكم حسابك."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AccountCard>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-gray">{t('Verification', 'تأیید هویت', 'التحقق')}</p>
          <div className="mt-2"><StatusBadge tone={statusTone(currentUser.verificationStatus)}>{titleCase(currentUser.verificationStatus)}</StatusBadge></div>
          <Link to="/account/verification" className="mt-3 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('Manage verification →', 'مدیریت تأیید ←', 'إدارة التحقق ←')}</Link>
        </AccountCard>
        <AccountCard>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-gray">{t('Product Requests', 'درخواست‌های محصول', 'طلبات المنتجات')}</p>
          <p className="mt-2 font-serif text-3xl text-navy-deep">{myRequests.length}</p>
          <Link to="/account/product-requests" className="mt-3 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('View requests →', 'مشاهده درخواست‌ها ←', 'عرض الطلبات ←')}</Link>
        </AccountCard>
        <AccountCard>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-gray">{t('Open Tickets', 'تیکت‌های باز', 'التذاكر المفتوحة')}</p>
          <p className="mt-2 font-serif text-3xl text-navy-deep">{openTickets}</p>
          <Link to="/account/tickets" className="mt-3 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('View tickets →', 'مشاهده تیکت‌ها ←', 'عرض التذاكر ←')}</Link>
        </AccountCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <AccountCard>
          <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Recent Requests', 'درخواست‌های اخیر', 'الطلبات الأخيرة')}</h2>
          {myRequests.length === 0 && <p className="text-sm text-slate-gray">{t('No requests yet.', 'هنوز درخواستی ثبت نشده.', 'لا توجد طلبات بعد.')}</p>}
          <ul className="space-y-2">
            {myRequests.slice(0, 4).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 rounded-button border border-border-blue px-3 py-2">
                <Link to={`/account/product-requests/${r.id}`} className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-navy-deep">{r.id}</p>
                  <p className="text-[11px] text-slate-gray">{formatDate(r.submittedAt)}</p>
                </Link>
                <StatusBadge tone={statusTone(r.status)}>{titleCase(r.status)}</StatusBadge>
              </li>
            ))}
          </ul>
          <Link to="/account/product-requests/new" className="btn-primary mt-4 text-sm">{t('New Product Request', 'درخواست محصول جدید', 'طلب منتج جديد')}</Link>
        </AccountCard>

        <AccountCard>
          <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Account Details', 'جزئیات حساب', 'تفاصيل الحساب')}</h2>
          <dl className="space-y-2 text-sm">
            <Detail label={t('Role', 'نقش', 'الدور')} value={currentUser.businessRole === 'broker' ? t('Broker', 'کارگزار', 'وسيط') : currentUser.businessRole === 'principal_buyer' ? t('Principal Buyer', 'خریدار اصلی', 'المشتري الرئيسي') : t('Not set', 'تعیین نشده', 'غير محدد')} />
            <Detail label={t('Member since', 'عضو از', 'عضو منذ')} value={formatDate(currentUser.registeredAt)} />
            <Detail label={t('Verification submitted', 'تأیید ارسال‌شده', 'تم إرسال التحقق')} value={verification ? formatDate(verification.submittedAt) : '—'} />
          </dl>
          <Link to="/account/profile" className="mt-4 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('Edit profile →', 'ویرایش پروفایل ←', 'تعديل الملف ←')}</Link>
        </AccountCard>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-gray">{label}</dt>
      <dd className="text-right font-medium text-navy-deep">{value}</dd>
    </div>
  );
}