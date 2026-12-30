import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_ACTIVITY_ENTRIES, parseStoredActivity } from './activity.ts';

test('parseStoredActivity returns empty array for missing, invalid, or non-array data', () => {
  assert.deepEqual(parseStoredActivity(null), []);
  assert.deepEqual(parseStoredActivity(''), []);
  assert.deepEqual(parseStoredActivity('{not-json'), []);
  assert.deepEqual(parseStoredActivity('{"id":"1"}'), []);
  assert.deepEqual(parseStoredActivity('null'), []);
});

test('parseStoredActivity keeps only valid ActivityEntry items and caps length', () => {
  const validItems = Array.from({ length: MAX_ACTIVITY_ENTRIES + 3 }, (_, i) => ({
    id: `act-${i}`,
    action: { en: `Action ${i}`, ar: `إجراء ${i}` },
    target: `Target ${i}`,
    time: '12:00',
  }));
  const mixed = [
    { id: 'bad-1', action: { en: 'missing ar' }, target: 'x', time: '12:00' },
    null,
    'corrupted',
    ...validItems,
  ];
  const result = parseStoredActivity(JSON.stringify(mixed));
  assert.equal(result.length, MAX_ACTIVITY_ENTRIES);
  assert.equal(result[0].id, 'act-0');
  assert.equal(result[MAX_ACTIVITY_ENTRIES - 1].id, `act-${MAX_ACTIVITY_ENTRIES - 1}`);
});
