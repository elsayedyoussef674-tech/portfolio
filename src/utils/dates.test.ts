import test from 'node:test';
import assert from 'node:assert/strict';
import { currentYear, displayYear, isValidYearOrDateInput, resolvePreservedDate } from './dates.ts';

test('currentYear returns the 4-digit current calendar year', () => {
  assert.equal(currentYear(), String(new Date().getFullYear()));
});

test('displayYear extracts 4-digit year from ISO dates', () => {
  assert.equal(displayYear('2024-09-15'), '2024');
  assert.equal(displayYear('2026'), '2026');
  assert.equal(displayYear(null), '');
});

test('isValidYearOrDateInput accepts YYYY, YYYY-MM, and YYYY-MM-DD', () => {
  assert.equal(isValidYearOrDateInput('2024'), true);
  assert.equal(isValidYearOrDateInput('2024-09'), true);
  assert.equal(isValidYearOrDateInput('2024-09-15'), true);
  assert.equal(isValidYearOrDateInput('24-09-15'), false);
  assert.equal(isValidYearOrDateInput('abc'), false);
});

test('resolvePreservedDate preserves original month and day when year is unchanged', () => {
  assert.equal(resolvePreservedDate('2024', '2024-09-15'), '2024-09-15');
  assert.equal(resolvePreservedDate('2024-09', '2024-09-15'), '2024-09-15');
  assert.equal(resolvePreservedDate('2025', '2024-09-15'), '2025-01-01');
  assert.equal(resolvePreservedDate('2025-06-20', '2024-09-15'), '2025-06-20');
  assert.equal(resolvePreservedDate('Present', '2024-09-15'), null);
  assert.equal(resolvePreservedDate('', '2024-09-15'), null);
});
