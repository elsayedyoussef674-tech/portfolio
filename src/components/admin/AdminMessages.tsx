import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, MailOpen, RefreshCw, Trash2, X } from 'lucide-react';
import { LangMode } from '../../data/siteContent';
import { apiMutation, apiRequest } from '../../services/api';

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface Props { lang: LangMode; }

export function AdminMessages({ lang }: Props) {
  const ar = lang === 'ar';
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<ContactMessage[]>('/admin/messages/');
      setMessages(data);
      setSelected((current) => current ? data.find((item) => item.id === current.id) ?? null : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : (ar ? 'تعذر تحميل الرسائل.' : 'Could not load messages.'));
    } finally {
      setLoading(false);
    }
  }, [ar]);

  useEffect(() => { void loadMessages(); }, [loadMessages]);

  const toggleRead = async (item: ContactMessage) => {
    setBusyId(item.id);
    try {
      const updated = await apiMutation<ContactMessage>(`/admin/messages/${item.id}/`, 'PATCH', { is_read: !item.is_read });
      setMessages((current) => current.map((message) => message.id === item.id ? updated : message));
      setSelected((current) => current?.id === item.id ? updated : current);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally { setBusyId(null); }
  };

  const deleteMessage = async (item: ContactMessage) => {
    if (!window.confirm(ar ? 'هل تريد حذف هذه الرسالة نهائيًا؟' : 'Permanently delete this message?')) return;
    setBusyId(item.id);
    try {
      await apiMutation<void>(`/admin/messages/${item.id}/`, 'DELETE');
      setMessages((current) => current.filter((message) => message.id !== item.id));
      setSelected((current) => current?.id === item.id ? null : current);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally { setBusyId(null); }
  };

  const formatDate = (value: string) => new Date(value).toLocaleString(ar ? 'ar-EG' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{ar ? 'رسائل التواصل' : 'Contact Messages'}</h1>
          <p className="mt-1 text-sm text-[var(--ye-muted)]">{ar ? 'إدارة الرسائل الواردة من زوار الموقع.' : 'Review and manage messages submitted through your portfolio.'}</p>
        </div>
        <button type="button" onClick={() => void loadMessages()} className="inline-flex items-center gap-2 border border-[var(--ye-border)] px-3 py-2 text-sm hover:border-[var(--ye-accent)]">
          <RefreshCw className="h-4 w-4" />{ar ? 'تحديث' : 'Refresh'}
        </button>
      </div>

      {error && <div role="alert" className="border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-500">{error}</div>}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.85fr)]">
        <div className="overflow-hidden border border-[var(--ye-border)] bg-[var(--ye-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--ye-border)] px-4 py-3 text-sm font-semibold">
            <span>{ar ? 'صندوق الوارد' : 'Inbox'}</span>
            <span className="text-xs text-[var(--ye-muted)]">{messages.filter((item) => !item.is_read).length} {ar ? 'غير مقروءة' : 'unread'}</span>
          </div>
          {loading ? <p className="p-6 text-sm text-[var(--ye-muted)]">{ar ? 'جارٍ تحميل الرسائل...' : 'Loading messages...'}</p>
          : messages.length === 0 ? <div className="p-10 text-center text-sm text-[var(--ye-muted)]"><Mail className="mx-auto mb-3 h-7 w-7" />{ar ? 'لا توجد رسائل حتى الآن.' : 'No messages yet.'}</div>
          : <div className="divide-y divide-[var(--ye-border)]">
            {messages.map((item) => (
              <button key={item.id} type="button" onClick={() => setSelected(item)} className={`w-full p-4 text-start transition-colors hover:bg-[var(--ye-bg)] ${selected?.id === item.id ? 'bg-[var(--ye-bg)]' : ''}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className={`truncate text-sm ${item.is_read ? 'font-medium' : 'font-bold'}`}>{item.name}</span>
                  {!item.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--ye-accent)]" />}
                </div>
                <p className="mt-1 truncate text-sm">{item.subject}</p>
                <p className="mt-1 truncate text-xs text-[var(--ye-muted)]">{item.email}</p>
                <p className="mt-2 text-[11px] text-[var(--ye-muted)]">{formatDate(item.created_at)}</p>
              </button>
            ))}
          </div>}
        </div>

        <div className="min-h-[320px] border border-[var(--ye-border)] bg-[var(--ye-surface)]">
          {!selected ? <div className="flex h-full min-h-[320px] flex-col items-center justify-center p-8 text-center text-sm text-[var(--ye-muted)]"><MailOpen className="mb-3 h-8 w-8" />{ar ? 'اختر رسالة لعرض تفاصيلها.' : 'Select a message to read its details.'}</div>
          : <div className="space-y-5 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><h2 className="break-words text-lg font-bold">{selected.subject}</h2><p className="mt-1 text-xs text-[var(--ye-muted)]">{formatDate(selected.created_at)}</p></div>
              <button type="button" onClick={() => setSelected(null)} aria-label={ar ? 'إغلاق' : 'Close'} className="text-[var(--ye-muted)] hover:text-[var(--ye-text)]"><X className="h-4 w-4" /></button>
            </div>
            <div className="border-y border-[var(--ye-border)] py-3 text-sm">
              <p className="font-semibold">{selected.name}</p><a className="mt-1 inline-block text-[var(--ye-accent)] hover:underline" href={`mailto:${selected.email}`}>{selected.email}</a>
            </div>
            <p className="min-h-32 whitespace-pre-wrap break-words text-sm leading-7">{selected.message}</p>
            <div className="flex flex-wrap gap-2 border-t border-[var(--ye-border)] pt-4">
              <button type="button" disabled={busyId === selected.id} onClick={() => void toggleRead(selected)} className="inline-flex items-center gap-2 bg-[var(--ye-accent)] px-3 py-2 text-xs font-semibold disabled:opacity-50" style={{ color: 'var(--ye-accent-ink)' }}>
                <Check className="h-4 w-4" />{selected.is_read ? (ar ? 'تحديد كغير مقروءة' : 'Mark unread') : (ar ? 'تحديد كمقروءة' : 'Mark as read')}
              </button>
              <button type="button" disabled={busyId === selected.id} onClick={() => void deleteMessage(selected)} className="inline-flex items-center gap-2 border border-rose-500/40 px-3 py-2 text-xs text-rose-500 disabled:opacity-50"><Trash2 className="h-4 w-4" />{ar ? 'حذف' : 'Delete'}</button>
            </div>
          </div>}
        </div>
      </div>
    </section>
  );
}
