export function currentYear(): string {
  return String(new Date().getFullYear());
}

export function displayYear(value: string | null | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  const match = /^(\d{4})/.exec(trimmed);
  return match ? match[1] : trimmed;
}

export function isValidYearOrDateInput(value: string): boolean {
  return /^\d{4}(-\d{2}(-\d{2})?)?$/.test(value.trim());
}

/**
 * Resolves a year-only or partial date edit back to a full YYYY-MM-DD date.
 * If the user only displays/keeps the same year (or year-month) as the original
 * API record, preserves the original month and day instead of resetting to -01-01.
 */
export function resolvePreservedDate(
  input: string,
  originalFull?: string | null
): string | null {
  const trimmed = input.trim();
  if (!trimmed || trimmed === 'Present') return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const orig = originalFull?.trim() || '';

  if (/^\d{4}-\d{2}$/.test(trimmed)) {
    if (orig.startsWith(`${trimmed}-`) && /^\d{4}-\d{2}-\d{2}$/.test(orig)) {
      return orig;
    }
    return `${trimmed}-01`;
  }

  if (/^\d{4}$/.test(trimmed)) {
    if (orig.startsWith(`${trimmed}-`) && /^\d{4}-\d{2}-\d{2}$/.test(orig)) {
      return orig;
    }
    return `${trimmed}-01-01`;
  }

  return trimmed;
}
