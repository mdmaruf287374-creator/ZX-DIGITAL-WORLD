import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applySkillOverrides,
  BLUEPRINT_LIMITS,
  calculateOverallStats,
  calculateSkillPercent,
  extractYouTubeId,
  filterSkills,
  formatSkillHash,
  generateCertId,
  isAdminEmail,
  parseSkillIdFromHash,
  sanitizeNoteInput,
  sanitizeProfileInput,
  toggleStepInList,
} from './academyLogic';
import type { SkillCategory, SkillItem, SkillProgressRecord } from '../types/academy';

const mockCategories: SkillCategory[] = [
  {
    id: 'video',
    nameBn: 'ভিডিও এডিটিং',
    nameEn: 'Video',
    descriptionBn: 'ভিডিও',
    imageUrl: '/x.jpg',
  },
  {
    id: 'coding',
    nameBn: 'কোডিং',
    nameEn: 'Coding',
    descriptionBn: 'কোডিং',
    imageUrl: '/y.jpg',
  },
];

const makeSkill = (id: string, num: number, categoryId: 'video' | 'coding', appName: string): SkillItem => ({
  id,
  number: num,
  categoryId,
  titleBn: `Skill ${num}`,
  subtitleBn: `Subtitle ${num}`,
  levelBn: 'শুরু থেকে',
  appName,
  appPlatform: 'মোবাইল ও পিসি',
  appCost: 'ফ্রি',
  appSetupGuideBn: 'সেটআপ গাইড',
  coverImageUrl: '/src/assets/images/cat_video_motion_1797080160859.jpg',
  tools: [
    {
      name: appName,
      roleBn: 'প্রধান টুল',
      platformLabel: 'ওয়েব ও ডেস্কটপ',
      launchUrl: 'https://example.com/app',
    },
  ],
  estimatedHours: 4,
  steps: [1, 2, 3, 4].map((stepNumber) => ({
    stepNumber,
    titleBn: `ধাপ ${stepNumber}`,
    summaryBn: 'বর্ণনা',
    appActionBn: 'অ্যাপ অ্যাকশন',
    durationLabel: '১০ মি.',
    youtubeId: 'gERszKkxZOw',
    youtubeTitle: 'Tutorial',
    youtubeChannel: 'Creator',
    checklistBn: ['কাজ ১'],
  })),
});

test('extractYouTubeId handles standard, short, embed, and raw IDs', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=gERszKkxZOw'), 'gERszKkxZOw');
  assert.equal(extractYouTubeId('https://youtu.be/SqcY0GlETPk?t=45'), 'SqcY0GlETPk');
  assert.equal(extractYouTubeId('https://www.youtube.com/shorts/EMDrgqepVhM'), 'EMDrgqepVhM');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/rfscVS0vtbw'), 'rfscVS0vtbw');
  assert.equal(extractYouTubeId('rfscVS0vtbw'), 'rfscVS0vtbw');
  assert.equal(extractYouTubeId('https://example.com/not-youtube'), null);
  assert.equal(extractYouTubeId('short'), null);
});

test('calculateSkillPercent and toggleStepInList enforce valid step bounds', () => {
  assert.equal(calculateSkillPercent([], 4), 0);
  assert.equal(calculateSkillPercent([1, 2], 4), 50);
  assert.equal(calculateSkillPercent([1, 2, 2, 99], 4), 50);
  assert.equal(calculateSkillPercent([1, 2, 3, 4], 4), 100);

  const afterAdd = toggleStepInList([1], 3, 4);
  assert.deepEqual(afterAdd, [1, 3]);
  const afterRemove = toggleStepInList(afterAdd, 1, 4);
  assert.deepEqual(afterRemove, [3]);
  assert.deepEqual(toggleStepInList([1], 10, 4), [1]);
});

test('calculateOverallStats aggregates completion across skills and categories', () => {
  const skills = [
    makeSkill('skill-01', 1, 'video', 'CapCut'),
    makeSkill('skill-02', 2, 'coding', 'VS Code'),
  ];
  const progressMap: Record<string, SkillProgressRecord> = {
    'skill-01': {
      ownerId: 'u1',
      skillId: 'skill-01',
      completedSteps: [1, 2, 3, 4],
      totalSteps: 4,
      updatedAt: '2026-01-01T00:00:00Z',
    },
    'skill-02': {
      ownerId: 'u1',
      skillId: 'skill-02',
      completedSteps: [1, 2],
      totalSteps: 4,
      updatedAt: '2026-01-01T00:00:00Z',
    },
  };

  const stats = calculateOverallStats(skills, mockCategories, progressMap, [
    {
      certId: 'ZXBD-2026-SKILL01-ABC123',
      ownerId: 'u1',
      recipientName: 'Hasan',
      skillId: 'skill-01',
      skillTitle: 'Skill 1',
      appName: 'CapCut',
      issuedAt: '2026-01-01T00:00:00Z',
    },
  ]);

  assert.equal(stats.totalSkills, 2);
  assert.equal(stats.completedSkillsCount, 1);
  assert.equal(stats.inProgressSkillsCount, 1);
  assert.equal(stats.notStartedSkillsCount, 0);
  assert.equal(stats.completedStepsAll, 6);
  assert.equal(stats.totalStepsAll, 8);
  assert.equal(stats.overallPercent, 75);
  assert.equal(stats.earnedCertificatesCount, 1);
  assert.equal(stats.categoryBreakdown[0].percent, 100);
  assert.equal(stats.categoryBreakdown[1].percent, 50);
});

test('generateCertId produces valid Firestore IDs and sanitization obeys blueprint limits', () => {
  const certId = generateCertId('skill-01', 'user-123');
  assert.match(certId, /^[a-zA-Z0-9_-]{4,64}$/);

  const sanitized = sanitizeProfileInput({
    displayName: 'A'.repeat(200),
    bio: 'B'.repeat(500),
    district: 'C'.repeat(100),
    learningGoal: 'D'.repeat(200),
    bookmarks: Array.from({ length: 70 }, (_, idx) => `skill-${idx}`),
  });
  assert.equal(sanitized.displayName.length, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
  assert.equal(sanitized.bio.length, BLUEPRINT_LIMITS.BIO_MAX);
  assert.equal(sanitized.district.length, BLUEPRINT_LIMITS.DISTRICT_MAX);
  assert.equal(sanitized.learningGoal.length, BLUEPRINT_LIMITS.LEARNING_GOAL_MAX);
  assert.equal(sanitized.bookmarks.length, BLUEPRINT_LIMITS.BOOKMARKS_MAX);
  assert.equal(sanitizeNoteInput('N'.repeat(900)).length, BLUEPRINT_LIMITS.NOTE_MAX);
});

test('filterSkills filters by category, search query, and completion status', () => {
  const skills = [
    makeSkill('skill-01', 1, 'video', 'CapCut'),
    makeSkill('skill-02', 2, 'coding', 'VS Code'),
  ];
  const progressMap: Record<string, SkillProgressRecord> = {
    'skill-01': {
      ownerId: 'u1',
      skillId: 'skill-01',
      completedSteps: [1, 2, 3, 4],
      totalSteps: 4,
      updatedAt: '2026-01-01T00:00:00Z',
    },
  };

  assert.equal(filterSkills(skills, 'CapCut', 'all', 'all', progressMap).length, 1);
  assert.equal(filterSkills(skills, '', 'coding', 'all', progressMap).length, 1);
  assert.equal(filterSkills(skills, '', 'all', 'completed', progressMap).length, 1);
  assert.equal(filterSkills(skills, '', 'all', 'bookmarked', progressMap, ['skill-02']).length, 1);
});

test('parseSkillIdFromHash and formatSkillHash resolve dedicated skill routes cleanly', () => {
  const skills = [
    makeSkill('skill-01', 1, 'video', 'CapCut'),
    makeSkill('skill-02', 2, 'coding', 'VS Code'),
  ];
  assert.equal(formatSkillHash('skill-02'), '#skill-02');
  assert.equal(parseSkillIdFromHash('#skill-02', skills), 'skill-02');
  assert.equal(parseSkillIdFromHash('#/skill-01', skills), 'skill-01');
  assert.equal(parseSkillIdFromHash('#dashboard', skills), null);
  assert.equal(parseSkillIdFromHash('', skills), null);
});

test('isAdminEmail restricts access strictly to admin Gmail and applySkillOverrides patches cleanly', () => {
  assert.equal(isAdminEmail('Hassankhan333871@gmail.com'), true);
  assert.equal(isAdminEmail('  hassankhan333871@gmail.com '), true);
  assert.equal(isAdminEmail('other@gmail.com'), false);
  assert.equal(isAdminEmail(undefined), false);

  const base = [makeSkill('skill-01', 1, 'video', 'CapCut')];
  const updated = applySkillOverrides(base, {
    'skill-01': {
      titleBn: 'ক্যাপকাট বাংলা মাস্টারক্লাস',
      appName: 'CapCut Pro',
      launchUrl: 'https://www.capcut.com/editor',
      stepVideoIds: { '1': 'hGhUh-1Im6w' },
    },
  });
  assert.equal(updated[0].titleBn, 'ক্যাপকাট বাংলা মাস্টারক্লাস');
  assert.equal(updated[0].steps[0].youtubeId, 'hGhUh-1Im6w');
  assert.equal(updated[0].steps[1].youtubeId, 'gERszKkxZOw');
});


