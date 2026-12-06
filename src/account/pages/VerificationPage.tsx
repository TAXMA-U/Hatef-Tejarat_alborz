import { useState } from 'react';
import { useAccount } from '../AccountAuth';
import { useAdminStore, newId } from '@/admin/store/AdminStore';
import { useLocale } from '@/i18n/LocaleContext';
import { AccountHeader, AccountCard } from '../components/AccountHeader';
import { StatusBadge, statusTone } from '@/admin/components/ui/StatusBadge';
import { FileUpload, type UploadedFile } from '@/admin/components/ui/FileUpload';
import { useToast } from '@/admin/components/ui/Toast';
import { titleCase, formatDateTime } from '@/admin/utils/helpers';
import type { VerificationRecord, VerificationType } from '@/admin/types';

type FormState = {
  companyLegalName: string;
  registrationNumber: string;
  website: string;
  businessAddress: string;
  contactName: string;
  contactRole: string;
  fullName: string;
  nationality: string;
  residence: string;
  phone: string;
  documentType: string;
  documentNumber: string;
};

const emptyForm: FormState = {
  companyLegalName: '',
  registrationNumber: '',
  website: '',
  businessAddress: '',
  contactName: '',
  contactRole: '',
  fullName: '',
  nationality: '',
  residence: '',
  phone: '',
  documentType: 'Passport',
  documentNumber: '',
};

export default function VerificationPage() {
  const { currentUser } = useAccount();
  const store = useAdminStore();
  const { t } = useLocale();
  const { toast } = useToast();
  const existing = store.verifications.find((v) => v.userId === currentUser?.id);
  const [type, setType] = useState<VerificationType>(existing?.type ?? (currentUser?.companyName ? 'business' : 'individual'));
  const [form, setForm] = useState<FormState>({ ...emptyForm, ...(existing?.fields as Partial<FormState> | undefined) });
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [error, setError] = useState('');

  if (!currentUser) return null;
  const status = currentUser.verificationStatus;
  const showForm = status === 'not_submitted' || status === 'rejected' || status === 'requested_info';

  const set = (k: keyof FormState, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const required: (keyof FormState)[] =
      type === 'business'
        ? ['companyLegalName', 'registrationNumber', 'businessAddress', 'contactName']
        : ['fullName', 'nationality', 'residence', 'phone', 'documentNumber'];
    const missing = required.find((k) => !form[k].trim());
    if (missing) return setError(t('Please complete all required fields.', 'لطفاً تمام فیلدهای الزامی را تکمیل کنید.', 'يرجى إكمال جميع الحقول المطلوبة.'));
    if (files.length === 0) return setError(t('Upload at least one document.', 'حداقل یک سند آپلود کنید.', 'قم برفع مستند واحد على الأقل.'));

    const record: VerificationRecord = {
      id: existing?.id ?? newId('ver'),
      userId: currentUser.id,
      type,
      submittedAt: new Date().toISOString(),
      status: 'pending',
      fields: { ...form },
      documents: files.map((f) => ({ id: newId('doc'), label: f.name, fileName: f.name, mockRef: f.previewUrl ?? 'mock://doc' })),
      reviewedBy: undefined,
      reviewedAt: undefined,
      decisionNote: undefined,
      rejectionReason: undefined,
    };
    store.setVerifications((prev) => [record, ...prev.filter((v) => v.id !== existing?.id)]);
    store.setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, verificationStatus: 'pending' } : u)));
    store.addNotification({ type: 'verification_submitted', title: 'Verification submitted', body: `${currentUser.fullName} submitted documents.`, read: false, linkTo: `/admin/verifications/${record.id}` });
    toast(t('Verification submitted. Status: Pending review.', 'تأیید ارسال شد. وضعیت: در انتظار بررسی.', 'تم إرسال التحقق. الحالة: قيد المراجعة.'), 'success');
  };

  return (
    <div>
      <AccountHeader title="Identity Verification" titleFa="تأیید هویت" titleAr="التحقق من الهوية" description="Submit and track your identity verification." descriptionFa="ارسال و پیگیری تأیید هویت." descriptionAr="تقديم وتتبع التحقق من هويتك." />

      <div className="space-y-4">
        <AccountCard>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-gray">{t('Current Status', 'وضعیت فعلی', 'الحالة الحالية')}</p>
              <div className="mt-1.5"><StatusBadge tone={statusTone(status)}>{titleCase(status)}</StatusBadge></div>
            </div>
            {existing && <p className="text-xs text-slate-gray">{t('Last submitted', 'آخرین ارسال', 'آخر تقديم')} {formatDateTime(existing.submittedAt)}</p>}
          </div>
          {status === 'rejected' && existing?.rejectionReason && (
            <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              <p className="font-semibold">{t('Rejection reason:', 'دلیل رد:', 'سبب الرفض:')}</p>
              <p>{existing.rejectionReason}</p>
              {existing.decisionNote && <p className="mt-1 text-xs">{existing.decisionNote}</p>}
            </div>
          )}
          {status === 'requested_info' && existing?.decisionNote && (
            <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
              <p className="font-semibold">{t('Additional information requested:', 'اطلاعات تکمیلی درخواست شده:', 'معلومات إضافية مطلوبة:')}</p>
              <p>{existing.decisionNote}</p>
            </div>
          )}
        </AccountCard>

        {!showForm && status === 'pending' && (
          <AccountCard>
            <p className="text-sm text-slate-gray">{t('Your verification is under review. You cannot submit again while pending.', 'تأیید شما در حال بررسی است. تا پایان بررسی امکان ارسال مجدد نیست.', 'التحقق الخاص بك قيد المراجعة. لا يمكنك الإرسال مرة أخرى أثناء الانتظار.')}</p>
          </AccountCard>
        )}

        {!showForm && status === 'verified' && (
          <AccountCard>
            <p className="text-sm text-green-status">{t('Your account is verified.', 'حساب شما تأیید شده است.', 'تم التحقق من حسابك.')}</p>
            {existing && (
              <ul className="mt-3 space-y-1 text-sm text-navy-deep">
                {Object.entries(existing.fields).map(([k, v]) => (
                  <li key={k} className="flex justify-between gap-2"><span className="text-slate-gray">{k}</span><span className="text-right">{v}</span></li>
                ))}
              </ul>
            )}
          </AccountCard>
        )}

        {showForm && (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <AccountCard>
              <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Verification Details', 'جزئیات تأیید', 'تفاصيل التحقق')}</h2>
              <div className="mb-4 grid grid-cols-2 gap-2">
                {(['individual', 'business'] as VerificationType[]).map((tp) => (
                  <button
                    type="button"
                    key={tp}
                    onClick={() => setType(tp)}
                    className={type === tp ? 'rounded-button border border-navy-deep bg-navy-deep px-3 py-2 text-sm font-semibold text-white' : 'rounded-button border border-border-blue bg-white px-3 py-2 text-sm font-medium text-navy-sub hover:border-navy-sub'}
                  >
                    {tp === 'individual' ? t('Individual', 'شخص حقیقی', 'فرد') : t('Business', 'کسب‌وکار', 'عمل تجاري')}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {type === 'business' ? (
                  <>
                    <VField label={t('Company Legal Name', 'نام قانونی شرکت', 'الاسم القانوني للشركة')} value={form.companyLegalName} onChange={(v) => set('companyLegalName', v)} />
                    <VField label={t('Registration Number', 'شماره ثبت', 'رقم التسجيل')} value={form.registrationNumber} onChange={(v) => set('registrationNumber', v)} />
                    <VField label={t('Website', 'وب‌سایت', 'الموقع')} value={form.website} onChange={(v) => set('website', v)} />
                    <VField label={t('Business Address', 'آدرس کسب‌وکار', 'عنوان العمل')} value={form.businessAddress} onChange={(v) => set('businessAddress', v)} />
                    <VField label={t('Contact Name', 'نام تماس', 'اسم جهة الاتصال')} value={form.contactName} onChange={(v) => set('contactName', v)} />
                    <VField label={t('Contact Role', 'نقش تماس', 'دور جهة الاتصال')} value={form.contactRole} onChange={(v) => set('contactRole', v)} />
                  </>
                ) : (
                  <>
                    <VField label={t('Full Name', 'نام کامل', 'الاسم الكامل')} value={form.fullName} onChange={(v) => set('fullName', v)} />
                    <VField label={t('Nationality', 'ملیت', 'الجنسية')} value={form.nationality} onChange={(v) => set('nationality', v)} />
                    <VField label={t('Residence', 'محل اقامت', 'الإقامة')} value={form.residence} onChange={(v) => set('residence', v)} />
                    <VField label={t('Phone', 'تلفن', 'الهاتف')} value={form.phone} onChange={(v) => set('phone', v)} dir="ltr" />
                    <VField label={t('Document Type', 'نوع سند', 'نوع المستند')} value={form.documentType} onChange={(v) => set('documentType', v)} />
                    <VField label={t('Document Number', 'شماره سند', 'رقم المستند')} value={form.documentNumber} onChange={(v) => set('documentNumber', v)} />
                  </>
                )}
              </div>
            </AccountCard>

            <AccountCard>
              <h2 className="mb-3 font-serif text-lg text-navy-deep">{t('Documents', 'اسناد', 'المستندات')}</h2>
              <FileUpload accept="image/*,application/pdf" maxSizeMB={5} files={files} onChange={setFiles} onError={(m) => toast(m, 'error')} />
              <p className="mt-2 text-[11px] text-slate-gray">{t('Documents are private and only visible to reviewers.', 'اسناد خصوصی هستند و تنها برای بازبین‌ها قابل مشاهده‌اند.', 'المستندات خاصة ومرئية للمراجعين فقط.')}</p>
            </AccountCard>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <button type="submit" className="btn-primary text-sm">{status === 'not_submitted' ? t('Submit Verification', 'ارسال تأیید', 'تقديم التحقق') : t('Resubmit Verification', 'ارسال مجدد تأیید', 'إعادة تقديم التحقق')}</button>
          </form>
        )}
      </div>
    </div>
  );
}

function VField({ label, value, onChange, dir }: { label: string; value: string; onChange: (v: string) => void; dir?: 'ltr' | 'rtl' }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="input-field" dir={dir} />
    </label>
  );
}