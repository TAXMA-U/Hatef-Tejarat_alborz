import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../AccountAuth';
import { useAdminStore, newId } from '@/admin/store/AdminStore';
import { useLocale } from '@/i18n/LocaleContext';
import { AccountHeader, AccountCard } from '../components/AccountHeader';
import { StatusBadge, statusTone } from '@/admin/components/ui/StatusBadge';
import { Modal } from '@/admin/components/ui/Modal';
import { useToast } from '@/admin/components/ui/Toast';
import { activeTopics, sensitivityForTopic } from '../services/tickets';
import { titleCase, formatDate } from '@/admin/utils/helpers';

export default function TicketsListPage() {
  const { currentUser } = useAccount();
  const store = useAdminStore();
  const { t } = useLocale();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [topicId, setTopicId] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  const topics = useMemo(() => activeTopics(store.topics), [store.topics]);
  const myTickets = useMemo(
    () => store.tickets.filter((tk) => tk.userId === currentUser?.id).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    [store.tickets, currentUser?.id]
  );

  if (!currentUser) return null;

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (topics.length === 0) return setError(t('No active topics available. Contact support.', 'موضوع فعالی موجود نیست. با پشتیبانی تماس بگیرید.', 'لا توجد مواضيع فعّالة. تواصل مع الدعم.'));
    if (!topicId) return setError(t('Select a topic.', 'یک موضوع انتخاب کنید.', 'اختر موضوعًا.'));
    if (!subject.trim()) return setError(t('Subject is required.', 'موضوع الزامی است.', 'الموضوع مطلوب.'));
    if (!body.trim()) return setError(t('Description is required.', 'توضیحات الزامی است.', 'الوصف مطلوب.'));

    const { sensitivity, warning } = sensitivityForTopic(store.topics, topicId);
    const now = new Date().toISOString();
    const ticket = {
      id: newId('tkt'),
      subject: subject.trim(),
      userId: currentUser.id,
      topicId,
      sensitivitySnapshot: sensitivity,
      priority: sensitivity,
      status: 'open' as const,
      createdAt: now,
      updatedAt: now,
      messages: [{ id: newId('msg'), authorType: 'user' as const, authorId: currentUser.id, body: body.trim(), createdAt: now }],
    };
    store.setTickets((prev) => [ticket, ...prev]);
    store.addNotification({ type: 'ticket_created', title: 'New support ticket', body: `Ticket ${ticket.id} opened.`, read: false, linkTo: `/admin/tickets/${ticket.id}` });
    if (warning) toast(warning, 'error');
    toast(t('Ticket created.', 'تیکت ایجاد شد.', 'تم إنشاء التذكرة.'), 'success');
    setOpen(false);
    setTopicId('');
    setSubject('');
    setBody('');
  };

  return (
    <div>
      <AccountHeader
        title="Support Tickets"
        titleFa="تیکت‌های پشتیبانی"
        titleAr="تذاكر الدعم"
        description="Create and follow up support tickets."
        descriptionFa="ایجاد و پیگیری تیکت‌های پشتیبانی."
        descriptionAr="إنشاء ومتابعة تذاكر الدعم."
        actions={<button onClick={() => setOpen(true)} className="btn-primary text-sm">{t('New Ticket', 'تیکت جدید', 'تذكرة جديدة')}</button>}
      />

      <AccountCard>
        {myTickets.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-gray">{t('You have no support tickets.', 'هیچ تیکت پشتیبانی ندارید.', 'ليس لديك تذاكر دعم.')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border-blue text-left text-xs uppercase tracking-wider text-slate-gray">
                  <th className="px-2 py-2">{t('Ticket', 'تیکت', 'التذكرة')}</th>
                  <th className="px-2 py-2">{t('Topic', 'موضوع', 'الموضوع')}</th>
                  <th className="px-2 py-2">{t('Sensitivity', 'حساسیت', 'الحساسية')}</th>
                  <th className="px-2 py-2">{t('Created', 'تاریخ ایجاد', 'تاريخ الإنشاء')}</th>
                  <th className="px-2 py-2">{t('Status', 'وضعیت', 'الحالة')}</th>
                </tr>
              </thead>
              <tbody>
                {myTickets.map((tk) => {
                  const topic = store.topics.find((tp) => tp.id === tk.topicId);
                  return (
                    <tr key={tk.id} className="border-b border-border-blue/60 last:border-0">
                      <td className="px-2 py-3"><Link to={`/account/tickets/${tk.id}`} className="font-medium text-navy-mid hover:text-navy-deep">{tk.id}</Link><p className="max-w-[220px] truncate text-[11px] text-slate-gray">{tk.subject}</p></td>
                      <td className="px-2 py-3 text-slate-gray">{topic?.name ?? '—'}</td>
                      <td className="px-2 py-3"><StatusBadge tone={statusTone(tk.sensitivitySnapshot ?? tk.priority)}>{titleCase(tk.sensitivitySnapshot ?? tk.priority)}</StatusBadge></td>
                      <td className="px-2 py-3 text-slate-gray">{formatDate(tk.createdAt)}</td>
                      <td className="px-2 py-3"><StatusBadge tone={statusTone(tk.status)}>{titleCase(tk.status)}</StatusBadge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AccountCard>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t('New Support Ticket', 'تیکت پشتیبانی جدید', 'تذكرة دعم جديدة')}
        footer={<><button onClick={() => setOpen(false)} className="btn-secondary">{t('Cancel', 'انصراف', 'إلغاء')}</button><button onClick={create} className="btn-primary">{t('Create Ticket', 'ایجاد تیکت', 'إنشاء التذكرة')}</button></>}
      >
        <div className="space-y-3">
          {topics.length === 0 && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{t('No active topics are available right now. Please contact support directly.', 'در حال حاضر موضوع فعالی موجود نیست. لطفاً مستقیم با پشتیبانی تماس بگیرید.', 'لا توجد مواضيع فعّالة الآن. يرجى التواصل مع الدعم مباشرة.')}</p>
          )}
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Topic', 'موضوع', 'الموضوع')}</span>
            <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className="input-field" disabled={topics.length === 0}>
              <option value="">{t('Select a topic', 'انتخاب موضوع', 'اختر موضوعًا')}</option>
              {topics.map((tp) => <option key={tp.id} value={tp.id}>{tp.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Subject', 'موضوع', 'العنوان')}</span>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-deep">{t('Description', 'توضیحات', 'الوصف')}</span>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} className="input-field min-h-[100px]" />
          </label>
          <p className="text-[11px] text-slate-gray">{t('Sensitivity is assigned automatically from the selected topic.', 'حساسیت به‌صورت خودکار از موضوع انتخاب‌شده تعیین می‌شود.', 'تُعيَّن الحساسية تلقائيًا من الموضوع المختار.')}</p>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        </div>
      </Modal>
    </div>
  );
}