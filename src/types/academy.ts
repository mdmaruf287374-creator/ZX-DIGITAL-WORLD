export type CategoryId =
  | 'video'
  | 'design'
  | 'coding'
  | 'mobile-coding'
  | 'marketing'
  | 'freelancing'
  | 'office'
  | 'ai'
  | 'audio'
  | 'photo-sec';

export interface SkillCategory {
  id: CategoryId;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  imageUrl: string;
}

export interface SkillToolLink {
  name: string;
  roleBn: string;
  platformLabel: string;
  launchUrl?: string;
  downloadUrl?: string;
}

export interface SkillStep {
  stepNumber: number;
  titleBn: string;
  summaryBn: string;
  appActionBn: string;
  durationLabel: string;
  youtubeId: string;
  youtubeTitle: string;
  youtubeChannel: string;
  checklistBn: string[];
}

export interface SkillItem {
  id: string;
  number: number;
  categoryId: CategoryId;
  titleBn: string;
  subtitleBn: string;
  levelBn: 'শুরু থেকে' | 'মধ্যম' | 'অ্যাডভান্সড';
  appName: string;
  appPlatform: 'মোবাইল ও পিসি' | 'পিসি / ম্যাক' | 'ওয়েব অ্যাপ' | 'মোবাইল অ্যাপ';
  appCost: 'ফ্রি' | 'ফ্রি / প্রো' | 'পেইড / ট্রায়াল';
  appSetupGuideBn: string;
  coverImageUrl: string;
  tools: SkillToolLink[];
  estimatedHours: number;
  steps: SkillStep[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  bio: string;
  district: string;
  learningGoal: string;
  bookmarks: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SkillProgressRecord {
  ownerId: string;
  skillId: string;
  completedSteps: number[];
  totalSteps: number;
  customVideoIds?: Record<string, string>;
  note?: string;
  updatedAt: string;
}

export interface CertificateRecord {
  certId: string;
  ownerId: string;
  recipientName: string;
  skillId: string;
  skillTitle: string;
  appName: string;
  issuedAt: string;
}

export interface SkillOverrideData {
  skillId: string;
  titleBn: string;
  subtitleBn?: string;
  appName: string;
  launchUrl?: string;
  downloadUrl?: string;
  stepVideoIds?: Record<string, string>;
}

export interface SiteConfigData {
  announcementBn: string;
  skillOverrides: Record<string, SkillOverrideData>;
  updatedAt: string;
}

export interface RoadmapStepItem {
  stepOrder: number;
  labelBn: string;
  titleBn: string;
  shortDescBn: string;
  requirementsBn: string[];
  outcomeBn: string;
  skillId: string;
  imageUrl: string;
}

export interface FreelancingStageApp {
  name: string;
  purposeBn: string;
  launchUrl?: string;
  downloadUrl?: string;
}

export interface FreelancingAtoZStage {
  stageNumber: number;
  labelBn: string;
  titleBn: string;
  beginnerDescBn: string;
  checklistBn: string[];
  skillId: string;
  imageUrl: string;
  apps: FreelancingStageApp[];
}

export type AppView =
  | 'catalog'
  | 'classroom'
  | 'charts'
  | 'tools'
  | 'dashboard'
  | 'certificates'
  | 'profile'
  | 'admin';

export type UiLanguage = 'bn' | 'en';

