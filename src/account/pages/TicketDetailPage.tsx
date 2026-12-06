import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useAdminStore, newId } from '@/admin/store/AdminStore';
import { useLocale } from '@/i18n/LocaleContext';
import { AccountHeader, AccountCard } from '../components/AccountHeader';
import { StatusBadge, statusTone } from '@/admin/components/ui/StatusBadge';
import { useToast } from '@/admin/components/ui/Toast';
import { titleCase, formatDateTime, cn } from '@/admin/utils/helpers';

export default function TicketDetailPage() {
  const { ticketId } = useParams();
  const { currentUser } = useAccount();
  const store = useAdminStore();
  const { t, dir } = useLocale();
  const { toast } = useToast();
  const [body, setBody] = useState('');

  if (!currentUser) return null;
  const ticket = store.tickets.find((tk) => tk.id === ticketId);
  const authorized = ticket && ticket.userId === currentUser.id;

  if (!ticket || !authorized) {
    return (
      <div>
        <AccountHeader title="Ticket" titleFa="تیکت" titleAr="التذكرة" />
        <AccountCard>
          <p className="text-sm text-slate-gray">{t('This ticket is not available or you do not have access.', 'این تیکت موجود نیست یا دسترسی ندارید.', 'هذه التذكرة غير متاحة أو ليس لديك صلاحية.')}</p>
          <Link to="/account/tickets" className="btn-secondary mt-4 text-sm">{t('Back to tickets', 'بازگشت به تیکت‌ها', 'العودة إلى التذاكر')}</Link>
        </AccountCard>
      </div>
    );
  }

  const topic = store.topics.find((tp) => tp.id === ticket.topicId);
  const closed = ticket.status === 'closed' || ticket.status === 'resolved';

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    const msg = { id: newId('msg'), authorType: 'user' as const, authorId: currentUser.id, body: body.trim(), createdAt: new Date().toISOString() };
    store.setTickets((prev) => prev.map((tk) => (tk.id === ticket.id ? { ...tk, messages: [...tk.messages, msg], updatedAt: new Date().toISOString(), status: tk.status === 'closed' ? 'closed' : 'open' } : tk)));
    setBody('');
    toast(t('Message sent (mock, not live).', 'پیام ارسال شد (نمایشی).', 'تم إرسال الرسالة (تجريبي).'), 'success');
  };

  return (
    <div>
      <AccountHeader
        title={ticket.subject}
        titleFa={ticket.subject}
        titleAr={ticket.subject}
        description={`${ticket.id} · ${topic?.name ?? ''}`}
        actions={<StatusBadge tone={statusTone(ticket.status)}>{titleCase(ticket.status)}</StatusBadge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AccountCard className="flex h-[70vh] flex-col lg:h-[560px]">
            <div className="flex-1 space-y-3 overflow-y-auto pe-1">
              {ticket.messages.filter((m) => m.authorType !== 'internal').map((m) => {
                const fromUser = m.authorType === 'user';
                return (
                  <div key={m.id} className={cn('flex', fromUser ? 'justify-start' : 'justify-end')}>
                    <div
                      dir={dir}
                      className={cn(
                        'max-w-[80%] rounded-card border px-3 py-2',
                        fromUser ? 'border-border-blue bg-navy-light/30' : 'border-border-blue bg-white'
                      )}
                    >
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-navy-deep">
                          {fromUser ? t('You', 'شما', 'أنت') : t('Support', 'پشتیبانی', 'الدعم')}
                        </span>
                        <span className="text-[10px] text-slate-gray">{formatDateTime(m.createdAt)}</span>
                      </div>
                      <p className="whitespace-pre-wrap text-sm text-navy-deep">{m.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {!closed ? (
              <form onSubmit={send} className="mt-3 flex items-end gap-2 border-t border-border-blue pt-3">
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="input-field min-h-[44px] flex-1"
                  placeholder={t('Write a message...', 'پیام بنویسید...', 'اكتب رسالة...')}
                />
                <button type="submit" className="btn-primary text-sm">{t('Send', 'ارسال', 'إرسال')}</button>
              </form>
            ) : (
              <p className="mt-3 border-t border-border-blue pt-3 text-center text-xs text-slate-gray">{t('This ticket is closed. Replies are disabled in this demo.', 'این تیکت بسته شده است.', 'تم إغلاق هذه التذكرة.')}</p>
            )}
            <p className="mt-2 text-center text-[10px] text-slate-gray">{t('Demo conversation — messages are mock and not delivered live.', 'گفتگوی نمایشی — پیام‌ها ساختگی و زنده نیستند.', 'محادثة تجريبية — الرسائل وهمية وليست مباشرة.')}</p>
          </AccountCard>
        </div>

        <div className="space-y-4">
          <AccountCard>
            <h2 className="mb-2 font-serif text-lg text-navy-deep">{t('Details', 'جزئیات', 'التفاصيل')}</h2>
            <dl className="space-y-2 text-sm">
              <Row label={t('Topic', 'موضوع', 'الموضوع')} value={topic?.name ?? '—'} />
              <Row label={t('Sensitivity', 'حساسیت', 'الحساسية')} value={<StatusBadge tone={statusTone(ticket.sensitivitySnapshot ?? ticket.priority)}>{titleCase(ticket.sensitivitySnapshot ?? ticket.priority)}</StatusBadge>} />
              <Row label={t('Created', 'تاریخ ایجاد', 'تاريخ الإنشاء')} value={formatDateTime(ticket.createdAt)} />
              <Row label={t('Last updated', 'آخرین به‌روزرسانی', 'آخر تحديث')} value={formatDateTime(ticket.updatedAt)} />
            </dl>
            <Link to="/account/tickets" className="mt-3 inline-block text-xs font-semibold text-navy-mid hover:text-navy-deep">{t('← All tickets', '← همه تیکت‌ها', '← كل التذاكر')}</Link>
          </AccountCard>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-gray">{label}</dt>
      <dd className="text-right font-medium text-navy-deep">{value ?? '—'}</dd>
    </div>
  );
}