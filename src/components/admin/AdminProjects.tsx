import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  PROJECT_CATEGORIES,
  ProjectCategory,
  ProjectItem,
} from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { isSafeHttpUrl, slugify, validateImageFile } from '../../utils/validation';

interface AdminProjectsProps {
  lang: LangMode;
}

const EMPTY_PROJECT = (): ProjectItem => ({
  id: `proj-${Date.now()}`,
  slug: '',
  title: { en: '', ar: '' },
  shortDescription: { en: '', ar: '' },
  fullDescription: { en: '', ar: '' },
  problemStatement: { en: '', ar: '' },
  goals: { en: [''], ar: [''] },
  implementationDetails: { en: '', ar: '' },
  features: { en: [''], ar: [''] },
  results: { en: [''], ar: [''] },
  category: 'Data Analysis',
  technologies: [],
  image: '/src/assets/images/project_churn_analytics_1798471096189.jpg',
  gallery: [],
  githubUrl: '',
  liveDemoUrl: '',
  featured: false,
  status: 'draft',
  year: '2026',
  isSample: false,
});

export function AdminProjects({ lang }: AdminProjectsProps) {
  const { projects, upsertProject, deleteProject, toggleProjectFeatured } = usePortfolio();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<ProjectCategory | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [techInput, setTechInput] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<ProjectItem | null>(null);
  const [toast, setToast] = useState('');
  const toastRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastRef.current !== null) window.clearTimeout(toastRef.current);
    };
  }, []);

  useEffect(() => {
    if (!editing && !confirmDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDelete) setConfirmDelete(null);
        else setEditing(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, confirmDelete]);

  const notify = (msg: string) => {
    setToast(msg);
    if (toastRef.current !== null) window.clearTimeout(toastRef.current);
    toastRef.current = window.setTimeout(() => setToast(''), 2500);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (catFilter !== 'ALL' && p.category !== catFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.en.toLowerCase().includes(q) ||
        p.title.ar.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, query, catFilter, statusFilter]);

  const openEditor = (proj?: ProjectItem) => {
    const next = proj ? { ...proj, gallery: [...proj.gallery] } : EMPTY_PROJECT();
    setEditing(next);
    setTechInput(next.technologies.join(', '));
    setFormError('');
  };

  const handleFilePreview = (e: React.ChangeEvent<HTMLInputElement>, target: 'main' | 'gallery') => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editing) return;
    const err = validateImageFile(file, lang);
    if (err) {
      setFormError(err);
      return;
    }
    const url = URL.createObjectURL(file);
    if (target === 'main') {
      setEditing({ ...editing, image: url });
    } else {
      setEditing({ ...editing, gallery: [...editing.gallery, url] });
    }
    setFormError('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.en.trim()) {
      setFormError(
        lang === 'en'
          ? 'English project title is required.'
          : 'عنوان المشروع بالإنجليزية مطلوب.'
      );
      return;
    }
    if (editing.githubUrl.trim() && !isSafeHttpUrl(editing.githubUrl)) {
      setFormError(
        lang === 'en'
          ? 'GitHub URL must start with https:// or http://'
          : 'يجب أن يبدأ رابط GitHub بـ https:// أو http://'
      );
      return;
    }
    if (editing.liveDemoUrl.trim() && !isSafeHttpUrl(editing.liveDemoUrl)) {
      setFormError(
        lang === 'en'
          ? 'Live Demo URL must start with https:// or http://'
          : 'يجب أن يبدأ رابط المعاينة بـ https:// أو http://'
      );
      return;
    }
    const techs = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    upsertProject({
      ...editing,
      slug: editing.slug.trim() || slugify(editing.title.en) || editing.id,
      technologies: techs,
      githubUrl: editing.githubUrl.trim(),
      liveDemoUrl: editing.liveDemoUrl.trim(),
      year: editing.year.trim() || '2026',
      title: {
        en: editing.title.en.trim(),
        ar: editing.title.ar.trim() || editing.title.en.trim(),
      },
    });
    setEditing(null);
    notify(lang === 'en' ? 'Project saved to preview store.' : 'تم حفظ المشروع بنجاح.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            {lang === 'en' ? 'Projects Management' : 'إدارة المشاريع'}
          </h1>
          <p className="text-[13.5px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'Changes update the public portfolio immediately during this session.'
              : 'أي تعديل هنا يظهر فوراً في البورتفوليو خلال هذه الجلسة.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--ye-accent)',
            color: 'var(--ye-accent-ink)',
          }}
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'en' ? 'Add New Project' : 'إضافة مشروع جديد'}</span>
        </button>
      </div>

      {toast && (
        <div className="px-4 py-2.5 text-[13px] border border-[var(--ye-accent)]/50 bg-[var(--ye-accent)]/10 text-[var(--ye-accent)]">
          {toast}
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--ye-muted)] absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'en' ? 'Search projects or technologies...' : 'ابحث في المشاريع أو التقنيات...'}
            className="w-full ps-10 pe-4 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as ProjectCategory | 'ALL')}
          className="px-3.5 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13px]"
        >
          <option value="ALL">{lang === 'en' ? 'All Categories' : 'كل التصنيفات'}</option>
          {PROJECT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat][lang]}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
          className="px-3.5 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13px]"
        >
          <option value="all">{lang === 'en' ? 'All Status' : 'كل الحالات'}</option>
          <option value="published">{lang === 'en' ? 'Published' : 'منشور'}</option>
          <option value="draft">{lang === 'en' ? 'Draft' : 'مسودة'}</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[var(--ye-surface)] border border-[var(--ye-border)] overflow-x-auto">
        <table className="w-full text-start border-collapse min-w-[720px]">
          <thead>
            <tr className="border-b border-[var(--ye-border)] text-[11.5px] uppercase tracking-wider text-[var(--ye-muted)]">
              <th className="py-3.5 px-5 text-start font-semibold">
                {lang === 'en' ? 'Project' : 'المشروع'}
              </th>
              <th className="py-3.5 px-4 text-start font-semibold">
                {lang === 'en' ? 'Category' : 'التصنيف'}
              </th>
              <th className="py-3.5 px-4 text-start font-semibold">
                {lang === 'en' ? 'Status' : 'الحالة'}
              </th>
              <th className="py-3.5 px-4 text-center font-semibold">
                {lang === 'en' ? 'Featured' : 'مميز'}
              </th>
              <th className="py-3.5 px-5 text-end font-semibold">
                {lang === 'en' ? 'Actions' : 'إجراءات'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--ye-border)] text-[13.5px]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-[var(--ye-muted)]">
                  {lang === 'en' ? 'No projects match your filters.' : 'لا توجد مشاريع مطابقة.'}
                </td>
              </tr>
            ) : (
              filtered.map((project) => (
                <tr key={project.id} className="hover:bg-[var(--ye-bg)]/50 transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={project.image}
                        alt={project.title[lang]}
                        className="w-14 h-9 object-cover bg-[#061014] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold truncate max-w-[260px]">
                          {project.title[lang]}
                        </div>
                        <div className="text-[11.5px] text-[var(--ye-muted)] truncate max-w-[260px]">
                          {project.technologies.join(' · ')}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[var(--ye-muted)] whitespace-nowrap">
                    {CATEGORY_LABELS[project.category][lang]}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`text-[12px] font-semibold ${
                        project.status === 'published'
                          ? 'text-[var(--ye-accent)]'
                          : 'text-[var(--ye-muted)]'
                      }`}
                    >
                      {project.status === 'published'
                        ? lang === 'en'
                          ? 'Published'
                          : 'منشور'
                        : lang === 'en'
                          ? 'Draft'
                          : 'مسودة'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => toggleProjectFeatured(project.id)}
                      aria-label="Toggle featured"
                      className="p-1.5 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          project.featured
                            ? 'text-[var(--ye-accent)] fill-[var(--ye-accent)]'
                            : 'text-[var(--ye-muted)]'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="py-3.5 px-5 text-end whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditor(project)}
                        aria-label="Edit project"
                        className="p-2 border border-[var(--ye-border)] hover:border-[var(--ye-accent)] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(project)}
                        aria-label="Delete project"
                        className="p-2 border border-[var(--ye-border)] hover:border-rose-500 hover:text-rose-500 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Drawer Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
          onClick={() => setEditing(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[680px] h-full bg-[var(--ye-bg)] border-s border-[var(--ye-border)] flex flex-col"
          >
            <div className="px-6 py-4 border-b border-[var(--ye-border)] flex items-center justify-between shrink-0">
              <h2 className="text-[18px] font-bold">
                {projects.some((p) => p.id === editing.id)
                  ? lang === 'en'
                    ? 'Edit Project'
                    : 'تعديل المشروع'
                  : lang === 'en'
                    ? 'Add New Project'
                    : 'إضافة مشروع جديد'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label={lang === 'en' ? 'Close project editor' : 'إغلاق المحرر'}
                className="p-1.5 text-[var(--ye-muted)] hover:text-[var(--ye-text)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6" noValidate>
              {formError && (
                <div role="alert" className="px-3.5 py-2.5 text-[12.5px] text-rose-400 border border-rose-500/40 bg-rose-500/10">
                  {formError}
                </div>
              )}

              {/* Titles */}
              <section className="space-y-4">
                <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--ye-accent)]">
                  {lang === 'en' ? '1. Titles & Metadata' : '1. العناوين والتصنيف'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[12px] text-[var(--ye-muted)]">Title (English) *</label>
                    <input
                      type="text"
                      value={editing.title.en}
                      onChange={(e) =>
                        setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })
                      }
                      className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[12px] text-[var(--ye-muted)]">العنوان (العربية)</label>
                    <input
                      dir="rtl"
                      type="text"
                      value={editing.title.ar}
                      onChange={(e) =>
                        setEditing({ ...editing, title: { ...editing.title, ar: e.target.value } })
                      }
                      className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[12px] text-[var(--ye-muted)]">
                      {lang === 'en' ? 'Category' : 'التصنيف'}
                    </label>
                    <select
                      value={editing.category}
                      onChange={(e) =>
                        setEditing({ ...editing, category: e.target.value as ProjectCategory })
                      }
                      className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                    >
                      {PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {CATEGORY_LABELS[c][lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[12px] text-[var(--ye-muted)]">
                      {lang === 'en' ? 'Year' : 'السنة'}
                    </label>
                    <input
                      type="text"
                      value={editing.year}
                      onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                      placeholder="2026"
                      className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px] tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[12px] text-[var(--ye-muted)]">
                      {lang === 'en' ? 'Technologies (comma separated)' : 'التقنيات (مفصولة بفاصلة)'}
                    </label>
                    <input
                      type="text"
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      placeholder="Python, SQL, Pandas"
                      className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                    />
                  </div>
                </div>
              </section>

              {/* Descriptions */}
              <section className="space-y-4 pt-4 border-t border-[var(--ye-border)]">
                <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--ye-accent)]">
                  {lang === 'en' ? '2. Descriptions (EN / AR)' : '2. الوصف (إنجليزي / عربي)'}
                </h3>
                <div className="space-y-1">
                  <label className="text-[12px] text-[var(--ye-muted)]">Short Description (EN)</label>
                  <textarea
                    rows={2}
                    value={editing.shortDescription.en}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        shortDescription: { ...editing.shortDescription, en: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[12px] text-[var(--ye-muted)]">وصف مختصر (عربي)</label>
                  <textarea
                    dir="rtl"
                    rows={2}
                    value={editing.shortDescription.ar}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        shortDescription: { ...editing.shortDescription, ar: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[12px] text-[var(--ye-muted)]">Full Description (EN)</label>
                  <textarea
                    rows={3}
                    value={editing.fullDescription.en}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        fullDescription: { ...editing.fullDescription, en: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[12px] text-[var(--ye-muted)]">وصف تفصيلي (عربي)</label>
                  <textarea
                    dir="rtl"
                    rows={3}
                    value={editing.fullDescription.ar}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        fullDescription: { ...editing.fullDescription, ar: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                  />
                </div>
              </section>

              {/* Media & Links */}
              <section className="space-y-4 pt-4 border-t border-[var(--ye-border)]">
                <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--ye-accent)]">
                  {lang === 'en' ? '3. Media & Links' : '3. الصور والروابط'}
                </h3>
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <img
                    src={editing.image}
                    alt="Preview"
                    className="w-40 aspect-[16/10] object-cover border border-[var(--ye-border)] bg-[#061014] shrink-0"
                  />
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] cursor-pointer">
                        <Upload className="w-4 h-4 text-[var(--ye-accent)]" />
                        <span>{lang === 'en' ? 'Upload Main Image' : 'رفع الصورة الرئيسية'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleFilePreview(e, 'main')}
                        />
                      </label>
                      <label className="inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium border border-[var(--ye-border)] hover:border-[var(--ye-accent)] cursor-pointer">
                        <Plus className="w-4 h-4 text-[var(--ye-accent)]" />
                        <span>{lang === 'en' ? 'Add Screenshot' : 'إضافة لقطة شاشة'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleFilePreview(e, 'gallery')}
                        />
                      </label>
                    </div>
                    <p className="text-[11.5px] text-[var(--ye-muted)]">
                      {lang === 'en'
                        ? `JPG/PNG/WebP up to 5 MB. Local uploads preview for the current session only. Gallery: ${editing.gallery.length}`
                        : `صيغ JPG/PNG/WebP بحد أقصى 5 ميجابايت. المعاينة المحلية للجلسة الحالية فقط. المعرض: ${editing.gallery.length}`}
                    </p>
                  </div>
                </div>

                {editing.gallery.length > 0 && (
                  <div className="flex flex-wrap gap-2.5">
                    {editing.gallery.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative group w-20 aspect-[16/10] border border-[var(--ye-border)] bg-[#061014]">
                        <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              gallery: editing.gallery.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label={lang === 'en' ? 'Remove screenshot' : 'إزالة الصورة'}
                          className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[12px] text-[var(--ye-muted)]">GitHub URL</label>
                    <input
                      type="url"
                      dir="ltr"
                      value={editing.githubUrl}
                      onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                      placeholder="https://github.com/..."
                      className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[12px] text-[var(--ye-muted)]">Live Demo URL</label>
                    <input
                      type="url"
                      dir="ltr"
                      value={editing.liveDemoUrl}
                      onChange={(e) => setEditing({ ...editing, liveDemoUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
                    />
                  </div>
                </div>
              </section>

              {/* Publishing Controls */}
              <section className="space-y-4 pt-4 border-t border-[var(--ye-border)]">
                <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--ye-accent)]">
                  {lang === 'en' ? '4. Visibility & Status' : '4. الظهور والحالة'}
                </h3>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="inline-flex items-center gap-2.5 text-[13.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.featured}
                      onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                      className="accent-[var(--ye-accent)] w-4 h-4"
                    />
                    <span>{lang === 'en' ? 'Featured on Homepage' : 'مميز في الصفحة الرئيسية'}</span>
                  </label>

                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as 'published' | 'draft' })
                    }
                    className="px-3.5 py-2 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13px]"
                  >
                    <option value="published">{lang === 'en' ? 'Published' : 'منشور'}</option>
                    <option value="draft">{lang === 'en' ? 'Draft' : 'مسودة'}</option>
                  </select>
                </div>
              </section>

              <div className="pt-6 border-t border-[var(--ye-border)] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-5 py-2.5 text-[13px] font-medium border border-[var(--ye-border)] cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-[13px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--ye-accent)',
                    color: 'var(--ye-accent-ink)',
                  }}
                >
                  {lang === 'en' ? 'Save Project' : 'حفظ المشروع'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] bg-[var(--ye-surface)] border border-[var(--ye-border)] p-6 space-y-5"
          >
            <h3 className="text-[18px] font-bold">
              {lang === 'en' ? 'Delete Project?' : 'حذف المشروع؟'}
            </h3>
            <p className="text-[13.5px] text-[var(--ye-muted)]">
              {lang === 'en'
                ? `Remove "${confirmDelete.title.en}" from the local preview store?`
                : `هل تريد حذف "${confirmDelete.title.ar}"؟`}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-[13px] border border-[var(--ye-border)] cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : 'إلغاء'}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProject(confirmDelete.id);
                  setConfirmDelete(null);
                  notify(lang === 'en' ? 'Project deleted.' : 'تم حذف المشروع.');
                }}
                className="px-4 py-2 text-[13px] font-semibold bg-rose-600 text-white cursor-pointer"
              >
                {lang === 'en' ? 'Delete' : 'حذف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
