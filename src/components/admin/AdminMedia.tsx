import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Search, Trash2, Upload } from 'lucide-react';
import { MediaAsset } from '../../data/portfolioData';
import { LangMode } from '../../data/siteContent';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatBytes, validateImageFile } from '../../utils/validation';

interface AdminMediaProps {
  lang: LangMode;
}

export function AdminMedia({ lang }: AdminMediaProps) {
  const { media, loading, errors, addMedia, deleteMedia } = usePortfolio();
  const [query, setQuery] = useState('');
  const [folder, setFolder] = useState<'all' | MediaAsset['folder']>('all');
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [folderForUpload, setFolderForUpload] = useState<MediaAsset['folder']>('projects');

  useEffect(() => {
    window.dispatchEvent(new Event('portfolio:refresh-media'));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return media.filter((m) => {
      if (folder !== 'all' && m.folder !== folder) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.type.toLowerCase().includes(q);
    });
  }, [media, query, folder]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    const err = validateImageFile(file, lang);
    if (err) {
      setError(err);
      return;
    }
    setIsUploading(true);
    addMedia(file, folderForUpload)
      .catch((uploadError: unknown) => {
        setError(uploadError instanceof Error ? uploadError.message : 'Upload failed. Please try again.');
      })
      .finally(() => setIsUploading(false));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">
            {lang === 'en' ? 'Media Library' : 'مكتبة الوسائط'}
          </h1>
          <p className="text-[13.5px] text-[var(--ye-muted)]">
            {lang === 'en'
              ? 'JPG, PNG, and WebP up to 5 MB. Files are stored on the server.'
              : 'صيغ JPG وPNG وWebP بحد أقصى 5 ميجابايت. يتم حفظ الملفات على السيرفر.'}
          </p>
        </div>

        <label
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--ye-accent)',
            color: 'var(--ye-accent-ink)',
          }}
        >
          <Upload className="w-4 h-4" />
          <span>{isUploading ? (lang === 'en' ? 'Uploading...' : 'جارٍ الرفع...') : (lang === 'en' ? 'Upload Image' : 'رفع صورة')}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={isUploading}
            onChange={handleUpload}
          />
        </label>
      </div>

      {(error || errors.media) && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-3 text-[13px] text-rose-400 border border-rose-500/40 bg-rose-500/10"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error || errors.media}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={folderForUpload}
          onChange={(e) => setFolderForUpload(e.target.value as MediaAsset['folder'])}
          className="px-3.5 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13px]"
        >
          <option value="portraits">{lang === 'en' ? 'Upload to Portraits' : 'رفع إلى الصور الشخصية'}</option>
          <option value="projects">{lang === 'en' ? 'Upload to Projects' : 'رفع إلى المشاريع'}</option>
          <option value="certificates">{lang === 'en' ? 'Upload to Certificates' : 'رفع إلى الشهادات'}</option>
        </select>
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--ye-muted)] absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'en' ? 'Search by file name...' : 'ابحث باسم الملف...'}
            className="w-full ps-10 pe-4 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] focus:border-[var(--ye-accent)] focus:outline-none text-[13.5px]"
          />
        </div>

        <select
          value={folder}
          onChange={(e) => setFolder(e.target.value as 'all' | MediaAsset['folder'])}
          className="px-3.5 py-2.5 bg-[var(--ye-surface)] border border-[var(--ye-border)] text-[13px]"
        >
          <option value="all">{lang === 'en' ? 'All Folders' : 'كل المجلدات'}</option>
          <option value="portraits">{lang === 'en' ? 'Portraits' : 'الصور الشخصية'}</option>
          <option value="projects">{lang === 'en' ? 'Projects' : 'المشاريع'}</option>
          <option value="certificates">{lang === 'en' ? 'Certificates' : 'الشهادات'}</option>
        </select>
      </div>

      {loading.media ? (
        <div className="py-16 text-center border border-dashed border-[var(--ye-border)] text-[var(--ye-muted)] text-[14px]">
          {lang === 'en' ? 'Loading media library...' : 'جارٍ تحميل مكتبة الوسائط...'}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-[var(--ye-border)] text-[var(--ye-muted)] space-y-2">
          <p className="text-[15px] font-semibold text-[var(--ye-text)]">
            {lang === 'en' ? 'No media assets found.' : 'لم يتم العثور على ملفات وسائط.'}
          </p>
          {(query || folder !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFolder('all');
              }}
              className="text-[13px] text-[var(--ye-accent)] hover:underline cursor-pointer"
            >
              {lang === 'en' ? 'Reset filters' : 'إعادة ضبط البحث'}
            </button>
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((asset) => (
          <div
            key={asset.id}
            className="bg-[var(--ye-surface)] border border-[var(--ye-border)] overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] bg-[#061014] overflow-hidden">
              <img
                src={asset.url}
                alt={asset.name}
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-4 flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="text-[13.5px] font-semibold truncate">{asset.name}</div>
                <div className="text-[11.5px] text-[var(--ye-muted)] tabular-nums">
                  {asset.type.replace('image/', '').toUpperCase()} · {formatBytes(asset.sizeBytes)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteMedia(asset.id).catch((deleteError: unknown) => setError(deleteError instanceof Error ? deleteError.message : 'Delete failed.'))}
                aria-label={lang === 'en' ? `Delete ${asset.name}` : `حذف ${asset.name}`}
                className="p-1.5 border border-[var(--ye-border)] hover:border-rose-500 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
