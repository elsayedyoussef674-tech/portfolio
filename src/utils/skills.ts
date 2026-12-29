export interface ApiSkillRef {
  id: number;
  name_en: string;
}

export class MissingSkillsError extends Error {
  missingSkills: string[];

  constructor(missingSkills: string[]) {
    super(
      `Unknown technologies (not found in Skills): ${missingSkills.join(', ')}. Add them in the Skills section first.`
    );
    this.name = 'MissingSkillsError';
    this.missingSkills = missingSkills;
  }
}

/**
 * Maps project technology names to existing Skill IDs.
 * Throws MissingSkillsError listing every unrecognized technology instead of dropping them silently.
 */
export function resolveProjectSkillIds(
  technologies: string[],
  availableSkills: ApiSkillRef[]
): { skillIds: number[]; normalizedNames: string[] } {
  const byName = new Map<string, ApiSkillRef>();
  for (const skill of availableSkills) {
    byName.set(skill.name_en.trim().toLowerCase(), skill);
  }

  const missing: string[] = [];
  const skillIds: number[] = [];
  const normalizedNames: string[] = [];
  const seenIds = new Set<number>();

  for (const rawTech of technologies) {
    const trimmed = rawTech.trim();
    if (!trimmed) continue;
    const match = byName.get(trimmed.toLowerCase());
    if (!match) {
      missing.push(trimmed);
      continue;
    }
    if (!seenIds.has(match.id)) {
      seenIds.add(match.id);
      skillIds.push(match.id);
      normalizedNames.push(match.name_en);
    }
  }

  if (missing.length > 0) {
    throw new MissingSkillsError(missing);
  }

  return { skillIds, normalizedNames };
}
