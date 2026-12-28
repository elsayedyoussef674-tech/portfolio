export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export function isSafeHttpUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export interface SafeImageSrcOptions {
  allowBlob?: boolean;
}

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;

export function isSafeImageSrc(
  raw: string,
  options: SafeImageSrcOptions = {}
): boolean {
  if (typeof raw !== 'string') return false;
  if (CONTROL_CHAR_REGEX.test(raw)) return false;

  const value = raw.trim();
  if (!value) return false;
  if (value.includes('\\')) return false;
  if (value.startsWith('//')) return false;

  // Local root-relative asset paths (e.g. /assets/..., /src/assets/...)
  if (value.startsWith('/')) {
    try {
      const parsed = new URL(value, 'https://local.invalid');
      return (
        parsed.origin === 'https://local.invalid' &&
        parsed.pathname.startsWith('/') &&
        !parsed.pathname.startsWith('//')
      );
    } catch {
      return false;
    }
  }

  // Temporary session uploads (explicit opt-in only)
  if (value.startsWith('blob:')) {
    if (!options.allowBlob) return false;
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'blob:' && parsed.pathname.length > 0;
    } catch {
      return false;
    }
  }

  // Remote HTTPS image URLs only
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function validateImageFile(
  file: File,
  lang: 'en' | 'ar'
): string | null {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return lang === 'en'
      ? `Unsupported file type (${file.type || 'unknown'}). Allowed: JPG, PNG, WebP.`
      : `نوع ملف غير مدعوم (${file.type || 'غير معروف'}). الصيغ المسموحة: JPG وPNG وWebP.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return lang === 'en'
      ? `File exceeds maximum size of 5 MB (${formatBytes(file.size)}).`
      : `حجم الملف يتجاوز الحد الأقصى 5 ميجابايت (${formatBytes(file.size)}).`;
  }
  return null;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
