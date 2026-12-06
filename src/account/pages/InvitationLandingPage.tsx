import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useAdminStore } from '@/admin/store/AdminStore';
import { useLocale } from '@/i18n/LocaleContext';
import BrandLogo from '@/components/common/BrandLogo';
import { resolveInvitation } from '../services/invitations';

export default function InvitationLandingPage() {
  const { token } = useParams();
  const { currentUser, signIn } = useAccount();
  const store = useAdminStore();
  const navigate = useNavigate();
  const { t } = useLocale();

  const invitation = store.invitations.find((i) => i.token === token);
  const resolution = resolveInvitation(invitation);

  const shell = (body: React.ReactNode) => (
    <div className="relative flex min-h-screen items-center justify-center bg-bg-main px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center"><BrandLogo /></div>
        <div className="card p-6 md:p-8">{body}</div>
      </div>
    </div>
  );

  if (resolution.state !== 'valid' || !invitation) {
    const message =
      resolution.state === 'not_found'
        ? t('This invitation link is invalid.', 'این لینک دعوت نامعتبر است.', 'رابط الدعوة هذا غير صالح.')
        : resolution.state === 'expired'
        ? t('This invitation has expired.', 'این دعوت منقضی شده است.', 'انتهت صلاحية هذه الدعوة.')
        : resolution.state === 'revoked'
        ? t('This invitation has been revoked.', 'این دعوت لغو شده است.', 'تم إلغاء هذه الدعوة.')
        : t('This invitation has already been used.', 'این دعوت قبلاً استفاده شده است.', 'تم استخدام هذه الدعوة مسبقًا.');
    return shell(
      <div className="text-center">
        <h1 className="font-serif text-xl text-navy-deep">{t('Invitation Unavailable', 'دعوت در دسترس نیست', 'الدعوة غير متاحة')}</h1>
        <p className="mt-2 text-sm text-slate-gray">{message}</p>
        <Link to="/" className="btn-secondary mt-5 inline-block text-sm">{t('Go to website', 'رفتن به وب‌سایت', 'الذهاب إلى الموقع')}</Link>
      </div>
    );
  }

  const request = store.requests.find((r) => r.id === invitation.requestId);
  const broker = store.users.find((u) => u.id === invitation.brokerUserId);

  if (!currentUser) {
    return shell(
      <div>
        <h1 className="font-serif text-xl text-navy-deep">{t('You are invited', 'شما دعوت شده‌اید', 'تمت دعوتك')}</h1>
        <p className="mt-2 text-sm text-slate-gray">
          {t(
            `A broker (${broker?.fullName ?? 'Broker'}) invited you to access one specific product request. Sign in or register as a Principal Buyer to continue.`,
            `یک کارگزار (${broker?.fullName ?? 'کارگزار'}) شما را برای دسترسی به یک درخواست محصول خاص دعوت کرده است. برای ادامه وارد شوید یا به‌عنوان خریدار اصلی ثبت‌نام کنید.`,
            `دعاك وسيط (${broker?.fullName ?? 'وسيط'}) للوصول إلى طلب منتج واحد محدد. سجّل الدخول أو أنشئ حسابًا كمشتري رئيسي للمتابعة.`
          )}
        </p>
        <div className="mt-5 space-y-2">
          <Link to="/login" state={{ invite: invitation.token }} className="btn-primary w-full text-sm">{t('Sign In', 'ورود', 'تسجيل الدخول')}</Link>
          <Link to="/register" state={{ invite: invitation.token }} className="btn-secondary w-full text-sm">{t('Register as Principal Buyer', 'ثبت‌نام به‌عنوان خریدار اصلی', 'إنشاء حساب كمشتري رئيسي')}</Link>
        </div>
      </div>
    );
  }

  if (invitation.buyerEmail && currentUser.email.toLowerCase() !== invitation.buyerEmail.toLowerCase()) {
    return shell(
      <div className="text-center">
        <h1 className="font-serif text-xl text-navy-deep">{t('Invitation Mismatch', 'عدم تطابق دعوت', 'عدم تطابق الدعوة')}</h1>
        <p className="mt-2 text-sm text-slate-gray">{t('This invitation is bound to a different account.', 'این دعوت به حساب دیگری متصل است.', 'هذه الدعوة مرتبطة بحساب آخر.')}</p>
        <Link to="/account" className="btn-secondary mt-5 inline-block text-sm">{t('Go to my account', 'رفتن به حساب من', 'الذهاب إلى حسابي')}</Link>
      </div>
    );
  }

  const accept = () => {
    store.setRequests((prev) =>
      prev.map((r) =>
        r.id === invitation.requestId
          ? { ...r, principalBuyerUserId: currentUser.id, verificationSubmissionId: invitation.verificationSubmissionId ?? r.verificationSubmissionId, invitationId: invitation.id }
          : r
      )
    );
    store.setInvitations((prev) =>
      prev.map((i) => (i.id === invitation.id ? { ...i, principalBuyerUserId: currentUser.id, status: 'accepted', acceptedAt: new Date().toISOString() } : i))
    );
    navigate(`/account/product-requests/${invitation.requestId}`);
  };

  const alreadyLinked = request?.principalBuyerUserId === currentUser.id;

  return shell(
    <div>
      <h1 className="font-serif text-xl text-navy-deep">{t('Broker Invitation', 'دعوتنامه کارگزار', 'دعوة الوسيط')}</h1>
      <p className="mt-2 text-sm text-slate-gray">
        {t(
          `You have been invited to view request ${invitation.requestId}. Accepting grants access only to this request.`,
          `شما برای مشاهده درخواست ${invitation.requestId} دعوت شده‌اید. پذیرش تنها دسترسی به همین درخواست را می‌دهد.`,
          `تمت دعوتك لعرض الطلب ${invitation.requestId}. يمنح القبول صلاحية لهذا الطلب فقط.`
        )}
      </p>
      {invitation.verificationSubmissionId && (
        <p className="mt-3 rounded-lg bg-green-bg px-3 py-2 text-xs text-green-status">{t('The broker already submitted buyer verification for this request; you will not need to verify again for it.', 'کارگزار تأیید خریدار را برای این درخواست ارسال کرده است؛ نیازی به تأیید مجدد نیست.', 'قدّم الوسيط تحقق المشتري لهذا الطلب؛ لن تحتاج إلى التحقق مرة أخرى.')}</p>
      )}
      <div className="mt-5 space-y-2">
        {alreadyLinked ? (
          <Link to={`/account/product-requests/${invitation.requestId}`} className="btn-primary w-full text-sm">{t('View Request', 'مشاهده درخواست', 'عرض الطلب')}</Link>
        ) : (
          <button onClick={accept} className="btn-primary w-full text-sm">{t('Accept Invitation', 'پذیرش دعوت', 'قبول الدعوة')}</button>
        )}
        <Link to="/account" className="btn-secondary w-full text-sm">{t('Go to my account', 'رفتن به حساب من', 'الذهاب إلى حسابي')}</Link>
      </div>
    </div>
  );
}