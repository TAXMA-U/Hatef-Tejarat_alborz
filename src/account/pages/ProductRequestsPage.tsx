import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useAdminStore } from '@/admin/store/AdminStore';
import { useLocale } from '@/i18n/LocaleContext';
import { AccountHeader, AccountCard } from '../components/AccountHeader';
import { StatusBadge, statusTone } from '@/admin/components/ui/StatusBadge';
import { resolveProductById } from '../services/catalog';
import { titleCase, formatDate, relativeTime } from '@/admin/utils/helpers';

export default function ProductRequestsPage() {
  const { currentUser } = useAccount();
  const store = useAdminStore();
  const { t } = useLocale();
  if (!currentUser) return null;

  const myRequests = useMemo(
    () =>
      store.requests
        .filter((r) => r.userId === currentUser.id || r.principalBuyerUserId === currentUser.id)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    [store.requests, currentUser.id]
  );

  return (
    <div>
      <AccountHeader
        title="Product Requests"
        titleFa="درخواست‌های محصول"
        titleAr="طلبات المنتجات"
        description="Track your quote requests."
        descriptionFa="پیگیری درخواست‌های قیمت."
        descriptionAr="تتبع طلبات التسعير."
        actions={<Link to="/account/product-requests/new" className="btn-primary text-sm">{t('New Request', 'درخواست جدید', 'طلب جديد')}</Link>}
      />

      <AccountCard>
        {myRequests.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-gray">{t('You have no product requests yet.', 'هنوز درخواست محصولی ندارید.', 'لا توجد لديك طلبات منتجات بعد.')}</p>
            <Link to="/account/product-requests/new" className="btn-primary mt-4 text-sm">{t('Create your first request', 'اولین درخواست را بسازید', 'أنشئ أول طلب')}</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border-blue text-left text-xs uppercase tracking-wider text-slate-gray">
                  <th className="px-2 py-2">{t('Reference', 'مرجع', 'المرجع')}</th>
                  <th className="px-2 py-2">{t('Product', 'محصول', 'المنتج')}</th>
                  <th className="px-2 py-2">{t('Submitted', 'تاریخ ارسال', 'تاريخ التقديم')}</th>
                  <th className="px-2 py-2">{t('Status', 'وضعیت', 'الحالة')}</th>
                  <th className="px-2 py-2">{t('Last Update', 'آخرین به‌روزرسانی', 'آخر تحديث')}</th>
                </tr>
              </thead>
              <tbody>
                {myRequests.map((r) => {
                  const product = resolveProductById(store.products, r.productId);
                  const last = r.statusHistory[r.statusHistory.length - 1];
                  return (
                    <tr key={r.id} className="border-b border-border-blue/60 last:border-0">
                      <td className="px-2 py-3"><Link to={`/account/product-requests/${r.id}`} className="font-medium text-navy-mid hover:text-navy-deep">{r.id}</Link></td>
                      <td className="px-2 py-3">
                        <p className="font-medium text-navy-deep">{product?.name ?? r.productId}</p>
                        {product?.productCode && <p dir="ltr" className="text-[11px] text-slate-gray">{product.productCode}</p>}
                      </td>
                      <td className="px-2 py-3 text-slate-gray">{formatDate(r.submittedAt)}</td>
                      <td className="px-2 py-3"><StatusBadge tone={statusTone(r.status)}>{titleCase(r.status)}</StatusBadge></td>
                      <td className="px-2 py-3 text-slate-gray">{last ? relativeTime(last.createdAt) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AccountCard>
    </div>
  );
}