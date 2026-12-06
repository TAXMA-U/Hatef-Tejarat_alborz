import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useAdminStore } from '@/admin/store/AdminStore';
import { useLocale } from '@/i18n/LocaleContext';
import { AccountHeader, AccountCard } from '../components/AccountHeader';
import { StatusBadge, statusTone } from '@/admin/components/ui/StatusBadge';
import { useToast } from '@/admin/components/ui/Toast';
import { resolveProductById } from '../services/catalog';
import { buildInvitationLink, createInvitation, invitationStatusLabel } from '../services/invitations';
import { titleCase, formatDateTime } from '@/admin/utils/helpers';

export default function ProductRequestDetailPage() {
  const { requestId } = useParams();
  const { currentUser } = useAccount();
  const store = useAdminStore();
  const { t } = useLocale();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!currentUser) return null;
  const request = store.requests.find((r) => r.id === requestId);
  const authorized = request && (request.userId === currentUser.id || request.principalBuyerUserId === currentUser.id);

  if (!request || !authorized) {
    return (
      <div>
        <AccountHeader title="Request" titleFa="درخواست" titleAr="الطلب" />
        <AccountCard>
          <p className="text-sm text-slate-gray">{t('This request is not available or you do not have access.', 'این درخواست موجود نیست یا دسترسی ندارید.', 'هذا الطلب غير متاح أو ليس لديك صلاحية.')}</p>
          <Link to="/account/product-requests" className="btn-secondary mt-4 text-sm">{t('Back to requests', 'بازگشت به درخواست‌ها', 'العودة إلى الطلبات')}</Link>
        </AccountCard>
      </div>
    );
  }

  const product = resolveProductById(store.products, request.productId);
  const isOwner = request.userId === currentUser.id;
  const isBrokerOwner = isOwner && currentUser.businessRole === 'broker';
  const invitation = store.invitations.find((i) => i.requestId === request.id);
  const buyer = request.principalBuyerUserId ? store.users.find((u) => u.id === request.principalBuyerUserId) : undefined;

  const generateInvite = () => {
    const inv = createInvitation({ requestId: request.id, brokerUserId: currentUser.id, buyerEmail: buyer?.email });
    store.setInvitations((prev) => [inv, ...prev]);
    store.addLog({ adminId: 'system', action: 'create', module: 'requests', targetType: 'invitation', targetId: inv.id, targetLabel: `Invitation for ${request.id}`, result: 'success' });
    toast(t('Mock invitation generated (frontend demo token).', 'دعوتنامه آزمایشی ایجاد شد (توکن نمایشی).', 'تم إنشاء دعوة تجريبية (رمز عرض).'), 'success');
  };

  const copyLink = async () => {
    if (!invitation) return;
    try {
      await navigator.clipboard.writeText(buildInvitationLink(invitation.token));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(t('Copy failed. Select the link manually.', 'کپی ناموفق بود.', 'فشل النسخ.'), 'error');
    }
  };

  return (
    <div>
      <AccountHeader
        title={request.id}
        titleFa={request.id}
        titleAr={request.id}
        description={t('Request details and status.', 'جزئیات و وضعیت درخواست.', 'تفاصيل الطلب وحالته.')}
        actions={<StatusBadge tone={statusTone(request.status)}>{titleCase(request.status)}</StatusBadge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <AccountCard>
            <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Product', 'محصول', 'المنتج')}</h2>
            <p className="font-medium text-navy-deep">{product?.name ?? request.productId}</p>
            {product?.productCode && <p dir="ltr" className="text-xs text-slate-gray">{product.productCode}</p>}
            {product?.shortDescription && <p className="mt-1 text-sm text-slate-gray">{product.shortDescription}</p>}
            {product && <Link to={`/products/${product.slug}`} className="mt-2 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('View product →', 'مشاهده محصول ←', 'عرض المنتج ←')}</Link>}
          </AccountCard>

          <AccountCard>
            <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Submitted Details', 'جزئیات ارسال‌شده', 'التفاصيل المقدمة')}</h2>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <Item label={t('Quantity', 'مقدار', 'الكمية')} value={`${request.quantity} ${request.unit}`} />
              <Item label={t('Destination', 'مقصد', 'الوجهة')} value={request.destinationCountry} />
              {request.destinationPort && <Item label={t('Port', 'بندر', 'الميناء')} value={request.destinationPort} />}
              {request.shippingMethod && <Item label={t('Shipping', 'حمل', 'الشحن')} value={request.shippingMethod} />}
              {request.desiredTimeframe && <Item label={t('Timeframe', 'بازه زمانی', 'الإطار الزمني')} value={request.desiredTimeframe} />}
              <Item label={t('Submitted', 'تاریخ ارسال', 'تاريخ التقديم')} value={formatDateTime(request.submittedAt)} />
            </dl>
            {request.additionalRequirements && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-navy-light/30 px-3 py-2 text-sm text-navy-deep">{request.additionalRequirements}</p>}
            {request.userMessage && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-gray">{request.userMessage}</p>}
          </AccountCard>

          <AccountCard>
            <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Status History', 'تاریخچه وضعیت', 'سجل الحالة')}</h2>
            <ol className="space-y-2">
              {request.statusHistory.map((h) => (
                <li key={h.id} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-navy-mid" />
                  <div>
                    <p className="text-sm font-medium text-navy-deep">{titleCase(h.status)}</p>
                    <p className="text-[11px] text-slate-gray">{formatDateTime(h.createdAt)}{h.note ? ` · ${h.note}` : ''}</p>
                  </div>
                </li>
              ))}
            </ol>
          </AccountCard>
        </div>

        <div className="space-y-4">
          {buyer && (
            <AccountCard>
              <h2 className="mb-2 font-serif text-lg text-navy-deep">{t('Linked Principal Buyer', 'خریدار اصلی مرتبط', 'المشتري الرئيسي المرتبط')}</h2>
              <p className="text-sm text-navy-deep">{buyer.fullName}</p>
              <p className="text-xs text-slate-gray">{buyer.email}</p>
              {request.verificationSubmissionId && <p className="mt-2 text-[11px] text-green-status">{t('Broker-submitted verification linked to this request.', 'تأیید ارسال‌شده توسط کارگزار به این درخواست متصل است.', 'تم ربط التحقق المقدم من الوسيط بهذا الطلب.')}</p>}
            </AccountCard>
          )}

          {isBrokerOwner && (
            <AccountCard>
              <h2 className="mb-2 font-serif text-lg text-navy-deep">{t('Buyer Invitation', 'دعوتنامه خریدار', 'دعوة المشتري')}</h2>
              {invitation ? (
                <div className="space-y-2">
                  <StatusBadge tone={statusTone(invitation.status)}>{invitationStatusLabel(invitation.status)}</StatusBadge>
                  <p className="text-[11px] text-slate-gray">{t('Mock token (not production-secure).', 'توکن نمایشی (نه امن تولیدی).', 'رمز تجريبي (غير آمن للإنتاج).')}</p>
                  <p dir="ltr" className="break-all rounded-lg bg-navy-light/30 px-2 py-1 text-[11px] text-navy-deep">{buildInvitationLink(invitation.token)}</p>
                  <button onClick={copyLink} className="btn-secondary w-full text-xs">{copied ? t('Copied', 'کپی شد', 'تم النسخ') : t('Copy Link', 'کپی لینک', 'نسخ الرابط')}</button>
                  {invitation.status === 'pending' && (
                    <button onClick={() => { store.setInvitations((prev) => prev.map((i) => (i.id === invitation.id ? { ...i, status: 'revoked', revokedAt: new Date().toISOString() } : i))); toast(t('Invitation revoked.', 'دعوتنامه لغو شد.', 'تم إلغاء الدعوة.'), 'success'); }} className="w-full rounded-button border border-border-blue bg-white px-4 py-2 text-xs font-semibold text-navy-deep hover:bg-navy-light">{t('Revoke', 'لغو', 'إلغاء')}</button>
                  )}
                </div>
              ) : (
                <button onClick={generateInvite} className="btn-primary w-full text-sm">{t('Generate Buyer Invitation', 'ایجاد دعوتنامه خریدار', 'إنشاء دعوة المشتري')}</button>
              )}
            </AccountCard>
          )}

          <AccountCard>
            <Link to="/account/product-requests" className="text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('← All requests', '← همه درخواست‌ها', '← كل الطلبات')}</Link>
          </AccountCard>
        </div>
      </div>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-slate-gray">{label}</dt>
      <dd className="font-medium text-navy-deep">{value}</dd>
    </div>
  );
}