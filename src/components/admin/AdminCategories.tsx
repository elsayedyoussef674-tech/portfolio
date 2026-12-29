import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { LangMode } from '../../data/siteContent';
import { apiMutation, apiRequest } from '../../services/api';

interface Category { id: number; name_en: string; name_ar: string; slug: string; display_order: number; }
interface Props { lang: LangMode; }

const empty = (): Omit<Category, 'id'> => ({ name_en: '', name_ar: '', slug: '', display_order: 0 });
const makeSlug = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function AdminCategories({ lang }: Props) {
  const ar = lang === 'ar';
  const [items, setItems] = useState<Category[]>([]);
  const [draft, setDraft] = useState<Category | Omit<Category, 'id'> | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    try { setItems(await apiRequest<Category[]>('/categories/')); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load categories.'); }
  };
  useEffect(() => { void load(); }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft || !draft.name_en.trim()) { setError(ar ? 'الاسم بالإنجليزية مطلوب.' : 'English name is required.'); return; }
    setBusy(true); setError('');
    const payload = { name_en: draft.name_en.trim(), name_ar: draft.name_ar.trim(), slug: draft.slug.trim() || makeSlug(draft.name_en), display_order: Number(draft.display_order) || 0 };
    try {
      if ('id' in draft) await apiMutation('/categories/' + draft.id + '/', 'PATCH', payload);
      else await apiMutation('/categories/', 'POST', payload);
      setDraft(null); setNotice(ar ? 'تم حفظ التصنيف.' : 'Category saved.'); await load();
      window.dispatchEvent(new Event('portfolio:refresh-categories'));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save category.'); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true); setError('');
    try {
      await apiMutation('/categories/' + deleting.id + '/', 'DELETE');
      setDeleting(null); setNotice(ar ? 'تم حذف التصنيف.' : 'Category deleted.'); await load();
      window.dispatchEvent(new Event('portfolio:refresh-categories'));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not delete category. Projects may still use it.'); }
    finally { setBusy(false); }
  };

  const field = 'w-full px-3 py-2.5 bg-[var(--ye-bg)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-sm';
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-[26px] font-bold">{ar ? 'إدارة تصنيفات المشاريع' : 'Project Categories'}</h1><p className="text-sm text-[var(--ye-muted)] mt-1">{ar ? 'إضافة وتعديل وحذف تصنيفات المشاريع.' : 'Create, edit, and organize project categories.'}</p></div>
      <button type="button" onClick={() => { setDraft(empty()); setError(''); }} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold" style={{ background: 'var(--ye-accent)', color: 'var(--ye-accent-ink)' }}><Plus size={16}/>{ar ? 'تصنيف جديد' : 'Add Category'}</button>
    </div>
    {notice && <p className="p-3 border border-[var(--ye-accent)]/50 text-[var(--ye-accent)] text-sm">{notice}</p>}
    {error && <p role="alert" className="p-3 border border-rose-500/40 text-rose-500 text-sm">{error}</p>}
    <div className="border border-[var(--ye-border)] bg-[var(--ye-surface)] divide-y divide-[var(--ye-border)]">
      {items.map(item => <div key={item.id} className="p-4 flex items-center justify-between gap-4"><div className="min-w-0"><p className="font-semibold">{ar && item.name_ar ? item.name_ar : item.name_en}</p><p className="text-xs text-[var(--ye-muted)]">{item.name_en} · {item.slug} · #{item.display_order}</p></div><div className="flex gap-2"><button type="button" onClick={() => { setDraft(item); setError(''); }} className="p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)]" aria-label={ar ? 'تعديل' : 'Edit'}><Pencil size={15}/></button><button type="button" onClick={() => { setDeleting(item); setError(''); }} className="p-2 border border-[var(--ye-border)] hover:border-rose-500 hover:text-rose-500" aria-label={ar ? 'حذف' : 'Delete'}><Trash2 size={15}/></button></div></div>)}
      {!items.length && <p className="p-6 text-sm text-[var(--ye-muted)]">{ar ? 'لا توجد تصنيفات محفوظة.' : 'No categories have been saved yet.'}</p>}
    </div>
    {draft && <div className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-4"><form onSubmit={save} className="w-full max-w-lg bg-[var(--ye-surface)] border border-[var(--ye-border)] p-5 space-y-4"><div className="flex justify-between"><h2 className="font-bold text-lg">{'id' in draft ? (ar ? 'تعديل التصنيف' : 'Edit Category') : (ar ? 'تصنيف جديد' : 'New Category')}</h2><button type="button" onClick={() => setDraft(null)}><X size={18}/></button></div>
      <label className="block text-sm space-y-1"><span>English name *</span><input className={field} value={draft.name_en} onChange={e => setDraft({ ...draft, name_en: e.target.value, slug: draft.slug || makeSlug(e.target.value) })}/></label>
      <label className="block text-sm space-y-1"><span>Arabic name</span><input dir="rtl" className={field} value={draft.name_ar} onChange={e => setDraft({ ...draft, name_ar: e.target.value })}/></label>
      <label className="block text-sm space-y-1"><span>Slug</span><input className={field} value={draft.slug} onChange={e => setDraft({ ...draft, slug: makeSlug(e.target.value) })}/></label>
      <label className="block text-sm space-y-1"><span>{ar ? 'ترتيب العرض' : 'Display order'}</span><input type="number" min="0" className={field} value={draft.display_order} onChange={e => setDraft({ ...draft, display_order: Number(e.target.value) })}/></label>
      {error && <p role="alert" className="text-sm text-rose-500">{error}</p>}
      <div className="flex justify-end gap-2"><button type="button" onClick={() => setDraft(null)} className="px-4 py-2 border border-[var(--ye-border)]">{ar ? 'إلغاء' : 'Cancel'}</button><button disabled={busy} className="px-4 py-2 font-semibold disabled:opacity-50" style={{ background: 'var(--ye-accent)', color: 'var(--ye-accent-ink)' }}>{busy ? '...' : (ar ? 'حفظ' : 'Save')}</button></div>
    </form></div>}
    {deleting && <div className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-4"><div className="w-full max-w-md bg-[var(--ye-surface)] border border-[var(--ye-border)] p-5 space-y-4"><h2 className="font-bold">{ar ? 'حذف التصنيف؟' : 'Delete category?'}</h2><p className="text-sm text-[var(--ye-muted)]">{ar ? 'لا يمكن حذف تصنيف مرتبط بمشاريع.' : 'A category linked to projects cannot be deleted.'}</p>{error && <p role="alert" className="text-sm text-rose-500">{error}</p>}<div className="flex justify-end gap-2"><button onClick={() => setDeleting(null)} className="px-4 py-2 border border-[var(--ye-border)]">{ar ? 'إلغاء' : 'Cancel'}</button><button disabled={busy} onClick={() => void remove()} className="px-4 py-2 bg-rose-600 text-white disabled:opacity-50">{ar ? 'حذف' : 'Delete'}</button></div></div></div>}
  </div>;
}
