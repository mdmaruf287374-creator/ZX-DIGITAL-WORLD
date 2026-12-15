import type {
  CategoryId,
  CertificateRecord,
  SkillCategory,
  SkillItem,
  SkillProgressRecord,
  UserProfile,
} from '../types/academy';

export const BLUEPRINT_LIMITS = {
  DISPLAY_NAME_MAX: 80,
  BIO_MAX: 240,
  DISTRICT_MAX: 60,
  LEARNING_GOAL_MAX: 120,
  NOTE_MAX: 600,
  BOOKMARKS_MAX: 50,
} as const;

/**
 * Extracts a valid 11-character YouTube video ID from standard watch, short, embed, or raw ID strings.
 */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const candidate = url.pathname.replace(/^\//, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (markerIdx !== -1 && parts[markerIdx + 1]) {
        const candidate = parts[markerIdx + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function calculateSkillPercent(completedSteps: number[], totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  const uniqueCompleted = new Set(
    completedSteps.filter((n) => Number.isInteger(n) && n >= 1 && n <= totalSteps),
  );
  return Math.min(100, Math.round((uniqueCompleted.size / totalSteps) * 100));
}

export function toggleStepInList(completedSteps: number[], stepNumber: number, totalSteps: number): number[] {
  if (!Number.isInteger(stepNumber) || stepNumber < 1 || stepNumber > totalSteps) {
    return [...completedSteps];
  }
  const set = new Set(completedSteps.filter((n) => Number.isInteger(n) && n >= 1 && n <= totalSteps));
  if (set.has(stepNumber)) {
    set.delete(stepNumber);
  } else {
    set.add(stepNumber);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export interface CategoryProgressStat {
  categoryId: CategoryId;
  nameBn: string;
  totalSkills: number;
  completedSkills: number;
  completedSteps: number;
  totalSteps: number;
  percent: number;
}

export interface OverallProgressStats {
  totalSkills: number;
  completedSkillsCount: number;
  inProgressSkillsCount: number;
  notStartedSkillsCount: number;
  totalStepsAll: number;
  completedStepsAll: number;
  overallPercent: number;
  earnedCertificatesCount: number;
  categoryBreakdown: CategoryProgressStat[];
}

export function calculateOverallStats(
  skills: SkillItem[],
  categories: SkillCategory[],
  progressMap: Record<string, SkillProgressRecord>,
  certificates: CertificateRecord[],
): OverallProgressStats {
  let completedSkillsCount = 0;
  let inProgressSkillsCount = 0;
  let totalStepsAll = 0;
  let completedStepsAll = 0;

  const catTotals = new Map<CategoryId, { totalSkills: number; completedSkills: number; completedSteps: number; totalSteps: number }>();
  for (const cat of categories) {
    catTotals.set(cat.id, { totalSkills: 0, completedSkills: 0, completedSteps: 0, totalSteps: 0 });
  }

  for (const skill of skills) {
    const totalSteps = skill.steps.length;
    totalStepsAll += totalSteps;

    const record = progressMap[skill.id];
    const uniqueCompleted = new Set(
      (record?.completedSteps || []).filter((n) => Number.isInteger(n) && n >= 1 && n <= totalSteps),
    );
    const doneCount = uniqueCompleted.size;
    completedStepsAll += doneCount;

    const catEntry = catTotals.get(skill.categoryId);
    if (catEntry) {
      catEntry.totalSkills += 1;
      catEntry.totalSteps += totalSteps;
      catEntry.completedSteps += doneCount;
    }

    if (doneCount >= totalSteps && totalSteps > 0) {
      completedSkillsCount += 1;
      if (catEntry) catEntry.completedSkills += 1;
    } else if (doneCount > 0) {
      inProgressSkillsCount += 1;
    }
  }

  const totalSkills = skills.length;
  const notStartedSkillsCount = Math.max(0, totalSkills - completedSkillsCount - inProgressSkillsCount);
  const overallPercent = totalStepsAll > 0 ? Math.round((completedStepsAll / totalStepsAll) * 100) : 0;

  const categoryBreakdown: CategoryProgressStat[] = categories.map((cat) => {
    const stat = catTotals.get(cat.id) || { totalSkills: 0, completedSkills: 0, completedSteps: 0, totalSteps: 0 };
    return {
      categoryId: cat.id,
      nameBn: cat.nameBn,
      totalSkills: stat.totalSkills,
      completedSkills: stat.completedSkills,
      completedSteps: stat.completedSteps,
      totalSteps: stat.totalSteps,
      percent: stat.totalSteps > 0 ? Math.round((stat.completedSteps / stat.totalSteps) * 100) : 0,
    };
  });

  return {
    totalSkills,
    completedSkillsCount,
    inProgressSkillsCount,
    notStartedSkillsCount,
    totalStepsAll,
    completedStepsAll,
    overallPercent,
    earnedCertificatesCount: certificates.length,
    categoryBreakdown,
  };
}

export function generateCertId(skillId: string, uidSeed = 'guest'): string {
  const cleanSkill = skillId.replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase().slice(0, 16) || 'SKILL';
  let hash = 0;
  const source = `${skillId}:${uidSeed}`;
  for (let i = 0; i < source.length; i += 1) {
    hash = (hash * 31 + source.charCodeAt(i)) >>> 0;
  }
  const code = hash.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `ZXBD-2026-${cleanSkill}-${code}`;
}

export function sanitizeProfileInput(profile: Partial<UserProfile>): {
  displayName: string;
  bio: string;
  district: string;
  learningGoal: string;
  bookmarks: string[];
} {
  const rawName = (profile.displayName || '').trim();
  const displayName = (rawName || 'শিক্ষার্থী').slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
  const bio = (profile.bio || '').trim().slice(0, BLUEPRINT_LIMITS.BIO_MAX);
  const district = (profile.district || '').trim().slice(0, BLUEPRINT_LIMITS.DISTRICT_MAX);
  const learningGoal = (profile.learningGoal || '').trim().slice(0, BLUEPRINT_LIMITS.LEARNING_GOAL_MAX);
  const bookmarks = Array.from(new Set(profile.bookmarks || []))
    .filter((id) => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(id))
    .slice(0, BLUEPRINT_LIMITS.BOOKMARKS_MAX);

  return { displayName, bio, district, learningGoal, bookmarks };
}

export function sanitizeNoteInput(note: string): string {
  return note.slice(0, BLUEPRINT_LIMITS.NOTE_MAX);
}

export type SkillStatusFilter = 'all' | 'in_progress' | 'completed' | 'bookmarked';

export function filterSkills(
  skills: SkillItem[],
  query: string,
  categoryId: CategoryId | 'all',
  statusFilter: SkillStatusFilter,
  progressMap: Record<string, SkillProgressRecord>,
  bookmarks: string[] = [],
): SkillItem[] {
  const q = query.trim().toLowerCase();
  const bookmarkSet = new Set(bookmarks);

  return skills.filter((skill) => {
    if (categoryId !== 'all' && skill.categoryId !== categoryId) {
      return false;
    }

    const record = progressMap[skill.id];
    const percent = calculateSkillPercent(record?.completedSteps || [], skill.steps.length);

    if (statusFilter === 'completed' && percent < 100) return false;
    if (statusFilter === 'in_progress' && (percent === 0 || percent === 100)) return false;
    if (statusFilter === 'bookmarked' && !bookmarkSet.has(skill.id)) return false;

    if (!q) return true;

    const haystack = [
      skill.titleBn,
      skill.subtitleBn,
      skill.appName,
      String(skill.number),
      ...skill.tools.map((t) => `${t.name} ${t.roleBn}`),
      ...skill.steps.map((s) => `${s.titleBn} ${s.appActionBn}`),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}

export function formatSkillHash(skillId: string): string {
  const clean = skillId.replace(/^#/, '').trim();
  return `#${clean}`;
}

export function parseSkillIdFromHash(hash: string, skills: SkillItem[]): string | null {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return null;
  const matched = skills.find((s) => s.id === clean);
  return matched ? matched.id : null;
}

export const PRIMARY_ADMIN_EMAIL = 'hassankhan333871@gmail.com';

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL;
}

export function applySkillOverrides(
  skills: SkillItem[],
  overrides: Record<string, {
    titleBn: string;
    subtitleBn?: string;
    appName: string;
    launchUrl?: string;
    downloadUrl?: string;
    stepVideoIds?: Record<string, string>;
  }>,
): SkillItem[] {
  if (!overrides || Object.keys(overrides).length === 0) return skills;
  return skills.map((skill) => {
    const ov = overrides[skill.id];
    if (!ov) return skill;

    const updatedTools = skill.tools.map((tool, idx) =>
      idx === 0
        ? {
            ...tool,
            name: ov.appName || tool.name,
            launchUrl: ov.launchUrl !== undefined ? ov.launchUrl || undefined : tool.launchUrl,
            downloadUrl:
              ov.downloadUrl !== undefined ? ov.downloadUrl || undefined : tool.downloadUrl,
          }
        : tool,
    );

    const updatedSteps = skill.steps.map((step) => {
      const overrideVid = ov.stepVideoIds?.[String(step.stepNumber)];
      if (overrideVid && /^[a-zA-Z0-9_-]{11}$/.test(overrideVid)) {
        return {
          ...step,
          youtubeId: overrideVid,
          youtubeTitle: `${ov.titleBn || skill.titleBn} — ধাপ ${step.stepNumber} (বাংলা ক্লাস)`,
        };
      }
      return step;
    });

    return {
      ...skill,
      titleBn: ov.titleBn || skill.titleBn,
      subtitleBn: ov.subtitleBn !== undefined && ov.subtitleBn ? ov.subtitleBn : skill.subtitleBn,
      appName: ov.appName || skill.appName,
      tools: updatedTools,
      steps: updatedSteps,
    };
  });
}

