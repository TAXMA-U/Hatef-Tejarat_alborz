import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useAdminStore } from '@/admin/store/AdminStore';
import { useLocale, type Locale } from '@/i18n/LocaleContext';
import { AccountHeader, AccountCard } from '../components/AccountHeader';
import { StatusBadge, statusTone } from '@/admin/components/ui/StatusBadge';
import { titleCase, formatDate } from '@/admin/utils/helpers';

export default function ProfilePage() {
  const { currentUser, updateProfile } = useAccount();
  const store = useAdminStore();
  const { t, locale } = useLocale();
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [country, setCountry] = useState(currentUser?.country ?? '');
  const [companyName, setCompanyName] = useState(currentUser?.companyName ?? '');
  const [preferred, setPreferred] = useState<Locale>(currentUser?.preferredLanguage ?? locale);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  if (!currentUser) return null;
  const verification = store.verifications.find((v) => v.userId === currentUser.id);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) return setError(t('Full name is required.', 'نام کامل الزامی است.', 'الاسم الكامل مطلوب.'));
    if (phone && !/^[+\d][\d\s\-()]{4,}$/.test(phone.trim())) return setError(t('Enter a valid phone number.', 'شماره تلفن معتبر وارد کنید.', 'أدخل رقم هاتف صالحًا.'));
    updateProfile({ fullName: fullName.trim(), phone: phone.trim(), country: country.trim(), companyName: companyName.trim() || undefined, preferredLanguage: preferred });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <AccountHeader title="Profile" titleFa="پروفایل" titleAr="الملف الشخصي" description="View and update your account details." descriptionFa="مشاهده و به‌روزرسانی جزئیات حساب." descriptionAr="عرض وتحديث تفاصيل حسابك." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <form onSubmit={save} className="space-y-4 lg:col-span-2" noValidate>
          <AccountCard>
            <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Editable Information', 'اطلاعات قابل ویرایش', 'المعلومات القابلة للتعديل')}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t('Full Name', 'نام کامل', 'الاسم الكامل')}>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" autoComplete="name" />
              </Field>
              <Field label={t('Phone', 'تلفن', 'الهاتف')}>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" autoComplete="tel" dir="ltr" />
              </Field>
              <Field label={t('Country', 'کشور', 'البلد')}>
                <input value={country} onChange={(e) => setCountry(e.target.value)} className="input-field" autoComplete="country-name" />
              </Field>
              <Field label={t('Company (optional)', 'شرکت (اختیاری)', 'الشركة (اختياري)')}>
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="input-field" autoComplete="organization" />
              </Field>
              <Field label={t('Preferred Language', 'زبان ترجیحی', 'اللغة المفضلة')}>
                <select value={preferred} onChange={(e) => setPreferred(e.target.value as Locale)} className="input-field">
                  <option value="en">English</option>
                  <option value="fa">فارسی</option>
                  <option value="ar">العربية</option>
                </select>
              </Field>
            </div>
            {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="mt-4 flex items-center gap-3">
              <button type="submit" className="btn-primary text-sm">{t('Save Changes', 'ذخیره تغییرات', 'حفظ التغييرات')}</button>
              {saved && <span className="text-sm text-green-status">{t('Saved.', 'ذخیره شد.', 'تم الحفظ.')}</span>}
            </div>
          </AccountCard>
        </form>

        <div className="space-y-4">
          <AccountCard>
            <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Read-only', 'فقط خواندن', 'للقراءة فقط')}</h2>
            <dl className="space-y-2 text-sm">
              <ReadOnly label={t('Email', 'ایمیل', 'البريد الإلكتروني')} value={currentUser.email} />
              <ReadOnly label={t('Business Role', 'نقش تجاری', 'الدور التجاري')} value={currentUser.businessRole === 'broker' ? t('Broker', 'کارگزار', 'وسيط') : currentUser.businessRole === 'principal_buyer' ? t('Principal Buyer', 'خریدار اصلی', 'المشتري الرئيسي') : t('Not set', 'تعیین نشده', 'غير محدد')} />
              <ReadOnly label={t('Member since', 'عضو از', 'عضو منذ')} value={formatDate(currentUser.registeredAt)} />
            </dl>
            <p className="mt-3 text-[11px] text-slate-gray">{t('Email and business role require administrator review to change.', 'تغییر ایمیل و نقش تجاری نیازمند بررسی مدیر است.', 'يتطلب تغيير البريد الإلكتروني والدور التجاري مراجعة المسؤول.')}</p>
          </AccountCard>

          <AccountCard>
            <h2 className="mb-2 font-serif text-lg text-navy-deep">{t('Verification', 'تأیید هویت', 'التحقق')}</h2>
            <StatusBadge tone={statusTone(currentUser.verificationStatus)}>{titleCase(currentUser.verificationStatus)}</StatusBadge>
            {currentUser.verificationStatus === 'not_submitted' && (
              <Link to="/account/verification" className="btn-secondary mt-3 w-full text-xs">{t('Start Verification', 'شروع تأیید', 'بدء التحقق')}</Link>
            )}
            {currentUser.verificationStatus === 'rejected' && verification?.rejectionReason && (
              <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                <p className="font-semibold">{t('Rejection reason:', 'دلیل رد:', 'سبب الرفض:')}</p>
                <p className="mt-0.5">{verification.rejectionReason}</p>
                <Link to="/account/verification" className="mt-2 inline-block font-semibold underline">{t('Correct and resubmit', 'اصلاح و ارسال مجدد', 'التصحيح وإعادة الإرسال')}</Link>
              </div>
            )}
            {(currentUser.verificationStatus === 'pending' || currentUser.verificationStatus === 'verified') && (
              <Link to="/account/verification" className="mt-3 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('View details →', 'مشاهده جزئیات ←', 'عرض التفاصيل ←')}</Link>
            )}
          </AccountCard>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{label}</span>
      {children}
    </label>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-gray">{label}</dt>
      <dd className="text-right font-medium text-navy-deep">{value}</dd>
    </div>
  );
}