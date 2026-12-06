import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '@/components/common/BrandLogo';
import { useAccount } from '@/account/AccountAuth';
import { useLocale } from '@/i18n/LocaleContext';

type LocationState = { from?: string; invite?: string; message?: string };

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  const { signInByEmail } = useAccount();
  const { t } = useLocale();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const destination = state.invite ? `/invite/${state.invite}` : state.from ?? '/account';

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) errors.email = t('Email is required', 'ایمیل الزامی است', 'البريد مطلوب');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = t('Invalid email format', 'فرمت ایمیل نامعتبر', 'صيغة البريد غير صالحة');
    if (!password) errors.password = t('Password is required', 'رمز عبور الزامی است', 'كلمة المرور مطلوبة');
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setLoading(true);
    const match = signInByEmail(email);
    if (!match) {
      setError(t('No account found with this email. Register first (demo).', 'حسابی با این ایمیل یافت نشد. ابتدا ثبت‌نام کنید.', 'لا يوجد حساب بهذا البريد. أنشئ حسابًا أولًا.'));
      setLoading(false);
      return;
    }
    navigate(destination, { replace: true });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-bg-main px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center"><BrandLogo /></div>
        <div className="card p-6 md:p-8">
          <div className="mb-6 text-center">
            <h1 className="mb-1.5 font-serif text-2xl text-navy-deep md:text-3xl">{t('Welcome Back', 'خوش برگشتید', 'مرحبًا بعودتك')}</h1>
            <p className="text-sm text-slate-gray">{t('Sign in to your account', 'وارد حساب خود شوید', 'سجّل الدخول إلى حسابك')}</p>
          </div>

          {state.message && <p className="mb-4 rounded-lg bg-green-bg px-3 py-2 text-sm text-green-status">{state.message}</p>}
          {state.invite && <p className="mb-4 rounded-lg bg-navy-light px-3 py-2 text-xs text-navy-deep">{t('Invitation context will be preserved after sign in.', 'زمینه دعوت پس از ورود حفظ می‌شود.', 'سيتم الاحتفاظ بسياق الدعوة بعد الدخول.')}</p>}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Email Address', 'آدرس ایمیل', 'البريد الإلكتروني')}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined })); if (error) setError(''); }}
                className={`input-field ${fieldErrors.email ? 'border-red-400 focus:ring-red-400' : ''}`}
                placeholder="you@example.com"
                autoComplete="email"
                dir="ltr"
              />
              {fieldErrors.email && <p className="mt-1 text-[10px] text-red-500">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Password', 'رمز عبور', 'كلمة المرور')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined })); if (error) setError(''); }}
                  className={`input-field pr-10 ${fieldErrors.password ? 'border-red-400 focus:ring-red-400' : ''}`}
                  placeholder={t('Enter your password', 'رمز عبور خود را وارد کنید', 'أدخل كلمة المرور')}
                  autoComplete="current-password"
                  dir="ltr"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute end-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-navy-sub hover:text-navy-deep" aria-label={showPassword ? t('Hide password', 'پنهان کردن رمز', 'إخفاء كلمة المرور') : t('Show password', 'نمایش رمز', 'إظهار كلمة المرور')}>
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  )}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1 text-[10px] text-red-500">{fieldErrors.password}</p>}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-gray">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 rounded border-border-blue text-navy-deep" />
                {t('Remember me', 'مرا به خاطر بسپار', 'تذكرني')}
              </label>
              <Link to="/forgot-password" className="text-xs text-navy-mid hover:text-navy-deep hover:underline">{t('Forgot password?', 'فراموشی رمز؟', 'نسيت كلمة المرور؟')}</Link>
            </div>

            {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full">{loading ? t('Signing In...', 'در حال ورود...', 'جارٍ الدخول') : t('Sign In', 'ورود', 'تسجيل الدخول')}</button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-gray">
            {t("Don't have an account?", 'حساب ندارید؟', 'ليس لديك حساب؟')}{' '}
            <Link to="/register" state={{ invite: state.invite }} className="font-semibold text-navy-mid hover:text-navy-deep hover:underline">{t('Register', 'ثبت‌نام', 'إنشاء حساب')}</Link>
          </p>
          <p className="mt-3 text-center text-[10px] text-slate-gray">{t('Demo sign-in — any password works with a registered email.', 'ورود نمایشی — با هر رمزی برای ایمیل ثبت‌شده.', 'دخول تجريبي — تعمل أي كلمة مرور مع بريد مسجل.')}</p>
        </div>
        <div className="mt-5 text-center">
          <Link to="/" className="text-xs text-navy-sub hover:text-navy-deep">{t('← Back to Website', '← بازگشت به وب‌سایت', '← العودة إلى الموقع')}</Link>
        </div>
      </div>
    </div>
  );
}