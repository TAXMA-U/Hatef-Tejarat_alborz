import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '@/components/common/BrandLogo';
import { useAccount } from '@/account/AccountAuth';
import { useLocale } from '@/i18n/LocaleContext';
import type { BusinessRole } from '@/admin/types';

type RegisterForm = {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  businessRole: BusinessRole | '';
  acceptTerms: boolean;
};

type FormErrors = Partial<Record<keyof RegisterForm, string>>;
type LocationState = { invite?: string };

const passwordRequirements = [
  { label: 'At least 8 characters', labelFa: 'حداقل ۸ کاراکتر', labelAr: '٨ أحرف على الأقل', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', labelFa: 'یک حرف بزرگ', labelAr: 'حرف كبير واحد', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', labelFa: 'یک حرف کوچک', labelAr: 'حرف صغير واحد', test: (p: string) => /[a-z]/.test(p) },
  { label: 'One number', labelFa: 'یک عدد', labelAr: 'رقم واحد', test: (p: string) => /[0-9]/.test(p) },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  const { signUp } = useAccount();
  const { t } = useLocale();
  const [form, setForm] = useState<RegisterForm>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    businessRole: state.invite ? 'principal_buyer' : '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (field: keyof RegisterForm, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (submitError) setSubmitError('');
  };

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!form.fullName.trim()) e.fullName = t('Full Name is required', 'نام کامل الزامی است', 'الاسم الكامل مطلوب');
    if (!form.businessRole) e.businessRole = t('Select a role', 'یک نقش انتخاب کنید', 'اختر دورًا');
    if (form.companyName && form.businessRole === 'broker' && !form.companyName.trim()) e.companyName = t('Company Name is required for brokers', 'نام شرکت برای کارگزار الزامی است', 'اسم الشركة مطلوب للوسيط');
    if (!form.email.trim()) e.email = t('Email is required', 'ایمیل الزامی است', 'البريد مطلوب');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t('Invalid email format', 'فرمت ایمیل نامعتبر', 'صيغة البريد غير صالحة');
    if (!form.phone.trim()) e.phone = t('Phone is required', 'تلفن الزامی است', 'الهاتف مطلوب');
    if (!form.password) e.password = t('Password is required', 'رمز عبور الزامی است', 'كلمة المرور مطلوبة');
    else {
      const unmet = passwordRequirements.filter((r) => !r.test(form.password));
      if (unmet.length) e.password = t('Password must contain the required items', 'رمز باید شامل موارد لازم باشد', 'يجب أن تحتوي كلمة المرور على المتطلبات');
    }
    if (!form.confirmPassword) e.confirmPassword = t('Confirm Password is required', 'تکرار رمز الزامی است', 'تأكيد كلمة المرور مطلوب');
    else if (form.password !== form.confirmPassword) e.confirmPassword = t('Passwords do not match', 'رمزها مطابقت ندارند', 'كلمتا المرور غير متطابقتين');
    if (!form.acceptTerms) e.acceptTerms = t('You must accept the terms', 'باید شرایط را بپذیرید', 'يجب الموافقة على الشروط');
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length) { setErrors(v); return; }
    setLoading(true);
    setSubmitError('');
    try {
      signUp({
        fullName: form.fullName,
        companyName: form.businessRole === 'broker' ? form.companyName : undefined,
        email: form.email,
        phone: form.phone,
        businessRole: form.businessRole as BusinessRole,
        preferredLanguage: 'en',
      });
      navigate(state.invite ? `/invite/${state.invite}` : '/account', { replace: true });
    } catch {
      setSubmitError(t('Something went wrong. Please try again.', 'مشکلی پیش آمد. دوباره تلاش کنید.', 'حدث خطأ. حاول مجددًا.'));
      setLoading(false);
    }
  };

  const eye = (shown: boolean) =>
    shown ? (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
    ) : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
    );

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-bg-main px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center"><BrandLogo /></div>
        <div className="card p-6 md:p-8">
          <div className="mb-6 text-center">
            <h1 className="mb-1.5 font-serif text-2xl text-navy-deep md:text-3xl">{t('Create Your Account', 'حساب خود را بسازید', 'أنشئ حسابك')}</h1>
            <p className="text-sm text-slate-gray">{t('Join our B2B platform today', 'به پلتفرم B2B ما بپیوندید', 'انضم إلى منصتنا اليوم')}</p>
          </div>

          {state.invite && <p className="mb-4 rounded-lg bg-navy-light px-3 py-2 text-xs text-navy-deep">{t('You are registering as a Principal Buyer through a broker invitation.', 'شما از طریق دعوت کارگزار به‌عنوان خریدار اصلی ثبت‌نام می‌کنید.', 'أنت تسجل كمشتري رئيسي عبر دعوة وسيط.')}</p>}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('I am a', 'من هستم', 'أنا')} <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-2 gap-2">
                {(['broker', 'principal_buyer'] as BusinessRole[]).map((r) => {
                  const active = form.businessRole === r;
                  const disabled = Boolean(state.invite) && r !== 'principal_buyer';
                  return (
                    <button
                      type="button"
                      key={r}
                      disabled={disabled}
                      onClick={() => handleChange('businessRole', r)}
                      className={active ? 'rounded-button border border-navy-deep bg-navy-deep px-3 py-2 text-sm font-semibold text-white' : 'rounded-button border border-border-blue bg-white px-3 py-2 text-sm font-medium text-navy-sub hover:border-navy-sub disabled:opacity-40'}
                    >
                      {r === 'broker' ? t('Broker', 'کارگزار', 'وسيط') : t('Principal Buyer', 'خریدار اصلی', 'المشتري الرئيسي')}
                    </button>
                  );
                })}
              </div>
              {errors.businessRole && <p className="mt-1 text-[10px] text-red-500">{errors.businessRole}</p>}
              <p className="mt-1.5 text-[10px] text-slate-gray">{t('A broker submits invitations; a principal buyer receives them.', 'کارگزار دعوت ارسال می‌کند؛ خریدار اصلی آن را دریافت می‌کند.', 'الوسيط يرسل الدعوات؛ المشتري الرئيسي يستقبلها.')}</p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Full Name', 'نام کامل', 'الاسم الكامل')} <span className="text-red-500">*</span></label>
              <input value={form.fullName} onChange={(e) => handleChange('fullName', e.target.value)} className={`input-field ${errors.fullName ? 'border-red-400' : ''}`} placeholder="John Doe" autoComplete="name" />
              {errors.fullName && <p className="mt-1 text-[10px] text-red-500">{errors.fullName}</p>}
            </div>

            {form.businessRole === 'broker' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Company Name', 'نام شرکت', 'اسم الشركة')} <span className="text-red-500">*</span></label>
                <input value={form.companyName} onChange={(e) => handleChange('companyName', e.target.value)} className={`input-field ${errors.companyName ? 'border-red-400' : ''}`} placeholder="Acme Industries" autoComplete="organization" />
                {errors.companyName && <p className="mt-1 text-[10px] text-red-500">{errors.companyName}</p>}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Email Address', 'آدرس ایمیل', 'البريد الإلكتروني')} <span className="text-red-500">*</span></label>
                <input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} className={`input-field ${errors.email ? 'border-red-400' : ''}`} placeholder="you@example.com" autoComplete="email" dir="ltr" />
                {errors.email && <p className="mt-1 text-[10px] text-red-500">{errors.email}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Phone Number', 'شماره تلفن', 'رقم الهاتف')} <span className="text-red-500">*</span></label>
                <input type="tel" value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} className={`input-field ${errors.phone ? 'border-red-400' : ''}`} placeholder="+98 21 1234 5678" autoComplete="tel" dir="ltr" />
                {errors.phone && <p className="mt-1 text-[10px] text-red-500">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Password', 'رمز عبور', 'كلمة المرور')} <span className="text-red-500">*</span></label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => handleChange('password', e.target.value)} className={`input-field pe-10 ${errors.password ? 'border-red-400' : ''}`} placeholder={t('Create a password', 'رمز بسازید', 'أنشئ كلمة مرور')} autoComplete="new-password" dir="ltr" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute end-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-navy-sub hover:text-navy-deep" aria-label={showPassword ? t('Hide password', 'پنهان کردن', 'إخفاء') : t('Show password', 'نمایش', 'إظهار')}>{eye(showPassword)}</button>
              </div>
              {errors.password && <p className="mt-1 text-[10px] text-red-500">{errors.password}</p>}
              <div className="mt-2 space-y-1">
                {passwordRequirements.map((req) => {
                  const met = form.password.length > 0 && req.test(form.password);
                  return (
                    <div key={req.label} className="flex items-center gap-1.5 text-[10px]">
                      <span className={met ? 'text-green-status' : 'text-navy-sub'}>{met ? '✓' : '○'}</span>
                      <span className={met ? 'text-green-status' : 'text-navy-sub'}>{t(req.label, req.labelFa, req.labelAr)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Confirm Password', 'تکرار رمز', 'تأكيد كلمة المرور')} <span className="text-red-500">*</span></label>
              <div className="relative">
                <input type={showConfirmPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={(e) => handleChange('confirmPassword', e.target.value)} className={`input-field pe-10 ${errors.confirmPassword ? 'border-red-400' : ''}`} placeholder={t('Re-enter your password', 'رمز را دوباره وارد کنید', 'أعد إدخال كلمة المرور')} autoComplete="new-password" dir="ltr" />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute end-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-navy-sub hover:text-navy-deep" aria-label={showConfirmPassword ? t('Hide password', 'پنهان کردن', 'إخفاء') : t('Show password', 'نمایش', 'إظهار')}>{eye(showConfirmPassword)}</button>
              </div>
              {errors.confirmPassword && <p className="mt-1 text-[10px] text-red-500">{errors.confirmPassword}</p>}
            </div>

            <div>
              <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-gray">
                <input type="checkbox" checked={form.acceptTerms} onChange={(e) => handleChange('acceptTerms', e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-blue text-navy-deep" />
                <span>{t('I agree to the Terms of Service and Privacy Policy', 'با شرایط خدمات و سیاست حریم خصوصی موافقم', 'أوافق على شروط الخدمة وسياسة الخصوصية')}</span>
              </label>
              {errors.acceptTerms && <p className="mt-1 text-[10px] text-red-500">{errors.acceptTerms}</p>}
            </div>

            {submitError && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{submitError}</div>}
            <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full">{loading ? t('Creating Account...', 'در حال ساخت حساب...', 'جارٍ إنشاء الحساب') : t('Create Account', 'ساخت حساب', 'إنشاء حساب')}</button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-gray">
            {t('Already have an account?', 'قبلاً حساب دارید؟', 'لديك حساب بالفعل؟')}{' '}
            <Link to="/login" state={{ invite: state.invite }} className="font-semibold text-navy-mid hover:text-navy-deep hover:underline">{t('Sign In', 'ورود', 'تسجيل الدخول')}</Link>
          </p>
        </div>
        <div className="mt-5 text-center">
          <Link to="/" className="text-xs text-navy-sub hover:text-navy-deep">{t('← Back to Website', '← بازگشت به وب‌سایت', '← العودة إلى الموقع')}</Link>
        </div>
      </div>
    </div>
  );
}