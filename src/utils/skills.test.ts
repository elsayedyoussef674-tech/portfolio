import test from 'node:test';
import assert from 'node:assert/strict';
import { MissingSkillsError, resolveProjectSkillIds } from './skills.ts';

const AVAILABLE = [
  { id: 1, name_en: 'Python' },
  { id: 2, name_en: 'SQL' },
  { id: 3, name_en: 'Pandas' },
];

test('resolveProjectSkillIds maps known technologies case-insensitively without duplicates', () => {
  const result = resolveProjectSkillIds(['python', 'SQL', 'Python'], AVAILABLE);
  assert.deepEqual(result.skillIds, [1, 2]);
  assert.deepEqual(result.normalizedNames, ['Python', 'SQL']);
});

test('resolveProjectSkillIds throws MissingSkillsError with all unknown names', () => {
  assert.throws(
    () => resolveProjectSkillIds(['Python', 'Rust', 'Docker'], AVAILABLE),
    (err: unknown) => {
      assert.ok(err instanceof MissingSkillsError);
      assert.deepEqual(err.missingSkills, ['Rust', 'Docker']);
      assert.match(err.message, /Rust, Docker/);
      return true;
    }
  );
});
