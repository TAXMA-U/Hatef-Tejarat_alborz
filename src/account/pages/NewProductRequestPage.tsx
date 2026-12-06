import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useAdminStore, newId } from '@/admin/store/AdminStore';
import { useLocale } from '@/i18n/LocaleContext';
import { AccountHeader, AccountCard } from '../components/AccountHeader';
import { useToast } from '@/admin/components/ui/Toast';
import { resolveProductByCode } from '../services/catalog';
import type { QuoteRequest } from '@/admin/types';

export default function NewProductRequestPage() {
  const { currentUser } = useAccount();
  const store = useAdminStore();
  const navigate = useNavigate();
  const { t, locale } = useLocale();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const initialCode = params.get('code') ?? '';

  const [code, setCode] = useState(initialCode);
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('tons');
  const [destinationCountry, setDestinationCountry] = useState('');
  const [destinationPort, setDestinationPort] = useState('');
  const [shippingMethod, setShippingMethod] = useState('');
  const [desiredTimeframe, setDesiredTimeframe] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [userMessage, setUserMessage] = useState('');
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(Boolean(initialCode));

  const resolved = useMemo(() => resolveProductByCode(store.products, code), [store.products, code]);

  if (!currentUser) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setTouched(true);
    if (!code.trim()) return setError(t('Product Code is required.', 'کد محصول الزامی است.', 'رمز المنتج مطلوب.'));
    if (!resolved) return setError(t('Product code not found. Check the code and try again.', 'کد محصول یافت نشد. کد را بررسی کنید.', 'لم يتم العثور على رمز المنتج. تحقق من الرمز.'));
    if (!quantity.trim() || Number(quantity) <= 0) return setError(t('Enter a valid quantity.', 'مقدار معتبر وارد کنید.', 'أدخل كمية صالحة.'));
    if (!destinationCountry.trim()) return setError(t('Destination country is required.', 'کشور مقصد الزامی است.', 'بلد الوجهة مطلوب.'));

    const now = new Date().toISOString();
    const request: QuoteRequest = {
      id: newId('req'),
      userId: currentUser.id,
      productId: resolved.id,
      submittedAt: now,
      destinationCountry: destinationCountry.trim(),
      destinationPort: destinationPort.trim() || undefined,
      shippingMethod: shippingMethod.trim() || undefined,
      desiredTimeframe: desiredTimeframe.trim() || undefined,
      quantity: Number(quantity),
      unit,
      additionalRequirements: additionalRequirements.trim() || undefined,
      userMessage: userMessage.trim() || undefined,
      locale,
      status: 'new',
      internalNotes: [],
      statusHistory: [{ id: newId('h'), status: 'new', adminId: 'system', createdAt: now }],
    };
    store.setRequests((prev) => [request, ...prev]);
    store.addNotification({ type: 'quote_request', title: 'New quote request', body: `Request ${request.id} received.`, read: false, linkTo: `/admin/requests/${request.id}` });
    toast(t('Request submitted.', 'درخواست ارسال شد.', 'تم إرسال الطلب.'), 'success');
    navigate(`/account/product-requests/${request.id}`);
  };

  return (
    <div>
      <AccountHeader title="New Product Request" titleFa="درخواست محصول جدید" titleAr="طلب منتج جديد" description="Provide a product code and request details." descriptionFa="کد محصول و جزئیات درخواست را وارد کنید." descriptionAr="قدم رمز المنتج وتفاصيل الطلب." />

      <form onSubmit={submit} className="space-y-4" noValidate>
        <AccountCard>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">
              {t('Product Code', 'کد محصول', 'رمز المنتج')} <span className="text-red-500">*</span>
            </span>
            <input
              value={code}
              onChange={(e) => { setCode(e.target.value); setTouched(true); setError(''); }}
              onBlur={() => setTouched(true)}
              className="input-field"
              dir="ltr"
              placeholder="HTA-CB-001"
              autoComplete="off"
            />
          </label>

          {touched && code.trim() && !resolved && (
            <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{t('No product matches this code.', 'هیچ محصولی با این کد مطابقت ندارد.', 'لا يوجد منتج مطابق لهذا الرمز.')}</p>
          )}

          {resolved && (
            <div className="mt-3 rounded-card border border-green-status/30 bg-green-bg px-3 py-2">
              <p className="text-sm font-semibold text-navy-deep">{resolved.name}</p>
              <p dir="ltr" className="text-[11px] text-slate-gray">{resolved.productCode}</p>
              {resolved.shortDescription && <p className="mt-1 text-xs text-slate-gray">{resolved.shortDescription}</p>}
            </div>
          )}

          <Link to="/products" className="mt-2 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('Browse products to find a code →', 'برای یافتن کد، محصولات را مرور کنید ←', 'تصفح المنتجات للعثور على رمز ←')}</Link>
        </AccountCard>

        <AccountCard>
          <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Request Details', 'جزئیات درخواست', 'تفاصيل الطلب')}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Quantity', 'مقدار', 'الكمية')} <span className="text-red-500">*</span></span>
              <input value={quantity} onChange={(e) => setQuantity(e.target.value)} type="number" min="1" className="input-field" dir="ltr" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Unit', 'واحد', 'الوحدة')}</span>
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className="input-field">
                <option value="tons">{t('Tons', 'تن', 'طن')}</option>
                <option value="kg">{t('Kilograms', 'کیلوگرم', 'كجم')}</option>
                <option value="meters">{t('Meters', 'متر', 'متر')}</option>
                <option value="units">{t('Units', 'عدد', 'وحدات')}</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Destination Country', 'کشور مقصد', 'بلد الوجهة')} <span className="text-red-500">*</span></span>
              <input value={destinationCountry} onChange={(e) => setDestinationCountry(e.target.value)} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Destination Port', 'بندر مقصد', 'ميناء الوجهة')}</span>
              <input value={destinationPort} onChange={(e) => setDestinationPort(e.target.value)} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Shipping Method', 'روش حمل', 'طريقة الشحن')}</span>
              <input value={shippingMethod} onChange={(e) => setShippingMethod(e.target.value)} className="input-field" placeholder="Sea / Land / Air" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Desired Timeframe', 'بازه زمانی مورد نظر', 'الإطار الزمني المطلوب')}</span>
              <input value={desiredTimeframe} onChange={(e) => setDesiredTimeframe(e.target.value)} className="input-field" placeholder="Within 30 days" />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Additional Requirements', 'الزامات تکمیلی', 'متطلبات إضافية')}</span>
            <textarea value={additionalRequirements} onChange={(e) => setAdditionalRequirements(e.target.value)} className="input-field min-h-[80px]" />
          </label>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Message', 'پیام', 'رسالة')}</span>
            <textarea value={userMessage} onChange={(e) => setUserMessage(e.target.value)} className="input-field min-h-[80px]" />
          </label>
        </AccountCard>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary text-sm">{t('Submit Request', 'ارسال درخواست', 'إرسال الطلب')}</button>
          <Link to="/account/product-requests" className="btn-secondary text-sm">{t('Cancel', 'انصراف', 'إلغاء')}</Link>
        </div>
      </form>
    </div>
  );
}