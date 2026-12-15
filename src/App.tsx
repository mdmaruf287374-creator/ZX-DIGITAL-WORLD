import type { User } from 'firebase/auth';
import { Megaphone } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminPanelView } from './components/AdminPanelView';
import { CatalogView } from './components/CatalogView';
import { CertificatesView } from './components/CertificatesView';
import { ChartsView } from './components/ChartsView';
import { ClassroomView } from './components/ClassroomView';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProfileView } from './components/ProfileView';
import { ToolsHubView } from './components/ToolsHubView';
import {
  FEATURED_ROADMAP_STEPS,
  FREELANCING_ATOZ_STAGES,
  SKILL_CATEGORIES,
  SKILLS_CATALOG,
} from './data/skillsCatalog';
import {
  fetchAllSkillProgressRemote,
  fetchOrCreateUserProfile,
  fetchPublicSiteConfigRemote,
  fetchUserCertificatesRemote,
  issueCertificateRemote,
  saveSkillOverrideRemote,
  saveSkillProgressRemote,
  saveSiteAnnouncementRemote,
  saveUserProfileRemote,
  signInWithGoogle,
  signOutAccount,
  subscribeAuth,
} from './firebase/client';
import type {
  AppView,
  CertificateRecord,
  SiteConfigData,
  SkillItem,
  SkillOverrideData,
  SkillProgressRecord,
  UserProfile,
} from './types/academy';
import {
  applySkillOverrides,
  calculateOverallStats,
  calculateSkillPercent,
  formatSkillHash,
  generateCertId,
  isAdminEmail,
  parseSkillIdFromHash,
  PRIMARY_ADMIN_EMAIL,
  sanitizeNoteInput,
  sanitizeProfileInput,
  toggleStepInList,
} from './utils/academyLogic';

const LOCAL_STORAGE_KEY = 'zx_saills_bd_top1_state_v1';

interface LocalPersistedState {
  profile: UserProfile;
  progressMap: Record<string, SkillProgressRecord>;
  certificates: CertificateRecord[];
}

function createDefaultProfile(): UserProfile {
  const now = new Date().toISOString();
  return {
    uid: 'local-learner',
    displayName: 'বাংলাদেশি শিক্ষার্থী',
    bio: 'ZX™ SAILLS-BD-TOP-1 একাডেমিতে ধাপে ধাপে ৫০টি ডিজিটাল স্কিল শিখছি।',
    district: 'ঢাকা',
    learningGoal: '৫০টি ক্যারিয়ার স্কিল ও সার্টিফিকেট অর্জন',
    bookmarks: ['skill-01', 'skill-07', 'skill-50'],
    createdAt: now,
    updatedAt: now,
  };
}

function loadLocalState(): LocalPersistedState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return {
        profile: createDefaultProfile(),
        progressMap: {},
        certificates: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalPersistedState>;
    return {
      profile: parsed.profile ? { ...createDefaultProfile(), ...parsed.profile } : createDefaultProfile(),
      progressMap: parsed.progressMap || {},
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
    };
  } catch {
    return {
      profile: createDefaultProfile(),
      progressMap: {},
      certificates: [],
    };
  }
}

export default function App() {
  const initialLocal = useMemo(() => loadLocalState(), []);
  const initialHashSkill = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseSkillIdFromHash(window.location.hash, SKILLS_CATALOG)
        : null,
    [],
  );
  const initialHashView = useMemo<AppView>(() => {
    if (initialHashSkill) return 'classroom';
    if (typeof window === 'undefined') return 'catalog';
    const clean = window.location.hash.replace(/^#\/?/, '').trim();
    if (
      clean === 'dashboard' ||
      clean === 'certificates' ||
      clean === 'profile' ||
      clean === 'charts' ||
      clean === 'tools'
    ) {
      return clean;
    }
    return 'catalog';
  }, [initialHashSkill]);
  const [activeView, setActiveView] = useState<AppView>(initialHashView);
  const [selectedSkillId, setSelectedSkillId] = useState<string>(
    initialHashSkill || 'skill-01',
  );
  const [certFocusSkillId, setCertFocusSkillId] = useState<string | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  // Server-backed admin session token held strictly in JS memory
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminSessionEmail, setAdminSessionEmail] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<{
    configured: boolean;
    claimed: boolean;
    adminEmail: string;
  }>({
    configured: false,
    claimed: false,
    adminEmail: PRIMARY_ADMIN_EMAIL,
  });

  const [siteConfig, setSiteConfig] = useState<SiteConfigData>({
    announcementBn: '',
    skillOverrides: {},
    updatedAt: '',
  });

  const [profile, setProfile] = useState<UserProfile>(initialLocal.profile);
  const [progressMap, setProgressMap] = useState<Record<string, SkillProgressRecord>>(
    initialLocal.progressMap,
  );
  const [certificates, setCertificates] = useState<CertificateRecord[]>(
    initialLocal.certificates,
  );

  const isGoogleAdmin = Boolean(
    firebaseUser?.emailVerified && isAdminEmail(firebaseUser?.email),
  );
  const isPasswordAdmin = Boolean(adminToken && isAdminEmail(adminSessionEmail));
  const isAdmin = isGoogleAdmin || isPasswordAdmin;
  const activeAdminEmail = firebaseUser?.email || adminSessionEmail || adminStatus.adminEmail;

  // Persist user learning progress locally
  useEffect(() => {
    try {
      const payload: LocalPersistedState = { profile, progressMap, certificates };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [profile, progressMap, certificates]);

  // Fetch initial admin status & public site config (Express + Firestore)
  useEffect(() => {
    const loadSiteData = async () => {
      try {
        const [statusRes, configRes] = await Promise.all([
          fetch('/api/admin/status').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/site-config').then((r) => (r.ok ? r.json() : null)),
        ]);
        if (statusRes) setAdminStatus(statusRes);

        const remoteConfig = await fetchPublicSiteConfigRemote();
        setSiteConfig({
          announcementBn: remoteConfig.announcementBn || configRes?.announcementBn || '',
          skillOverrides: {
            ...(configRes?.skillOverrides || {}),
            ...(remoteConfig.skillOverrides || {}),
          },
          updatedAt: configRes?.updatedAt || new Date().toISOString(),
        });
      } catch {
        // Offline / local fallback
      }
    };
    void loadSiteData();
  }, []);

  // Subscribe to Firebase Auth & hydrate cloud state when signed in
  useEffect(() => {
    const unsub = subscribeAuth(async (user) => {
      setFirebaseUser(user);
      if (!user) return;
      setAuthBusy(true);
      try {
        const [cloudProfile, cloudProgress, cloudCerts] = await Promise.all([
          fetchOrCreateUserProfile(user),
          fetchAllSkillProgressRemote(user.uid),
          fetchUserCertificatesRemote(user.uid),
        ]);
        setProfile(cloudProfile);
        if (Object.keys(cloudProgress).length > 0) {
          setProgressMap(cloudProgress);
        }
        if (cloudCerts.length > 0) {
          setCertificates(cloudCerts);
        }
      } catch (err) {
        console.error('Cloud sync failed:', err);
      } finally {
        setAuthBusy(false);
      }
    });
    return unsub;
  }, []);

  const effectiveSkills = useMemo(
    () => applySkillOverrides(SKILLS_CATALOG, siteConfig.skillOverrides),
    [siteConfig.skillOverrides],
  );

  const stats = useMemo(
    () => calculateOverallStats(effectiveSkills, SKILL_CATEGORIES, progressMap, certificates),
    [effectiveSkills, progressMap, certificates],
  );

  const selectedSkill = useMemo(
    () => effectiveSkills.find((s) => s.id === selectedSkillId) || effectiveSkills[0],
    [effectiveSkills, selectedSkillId],
  );

  const bookmarkedSkills = useMemo(
    () => effectiveSkills.filter((s) => profile.bookmarks.includes(s.id)),
    [effectiveSkills, profile.bookmarks],
  );

  useEffect(() => {
    const syncFromHash = () => {
      const hashSkill = parseSkillIdFromHash(window.location.hash, effectiveSkills);
      if (hashSkill) {
        setSelectedSkillId(hashSkill);
        setActiveView('classroom');
        return;
      }
      const clean = window.location.hash.replace(/^#\/?/, '').trim();
      if (
        clean === 'dashboard' ||
        clean === 'certificates' ||
        clean === 'profile' ||
        clean === 'charts' ||
        clean === 'tools'
      ) {
        setActiveView(clean);
      } else if (clean === 'admin' && isAdmin) {
        setActiveView('admin');
      } else if (clean === 'catalog' || clean === '') {
        setActiveView('catalog');
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [effectiveSkills, isAdmin]);

  // Guard admin view if user logs out
  useEffect(() => {
    if (activeView === 'admin' && !isAdmin) {
      setActiveView('profile');
      window.location.hash = '#profile';
    }
  }, [activeView, isAdmin]);

  const handleSelectSkill = (skillId: string) => {
    setSelectedSkillId(skillId);
    setActiveView('classroom');
    window.location.hash = formatSkillHash(skillId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    if (view === 'admin' && !isAdmin) {
      setActiveView('profile');
      window.location.hash = '#profile';
      return;
    }
    setActiveView(view);
    if (view === 'classroom') {
      window.location.hash = formatSkillHash(selectedSkillId);
    } else if (view === 'catalog') {
      window.location.hash = '#catalog';
    } else {
      window.location.hash = `#${view}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthMessage('');
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthMessage('Google লগইন সম্পন্ন হয়নি। আপনি লোকাল মোডে সব ফিচার ব্যবহার করতে পারবেন।');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutAccount();
      setAdminToken(null);
      setAdminSessionEmail(null);
      setProfile((prev) => ({
        ...prev,
        uid: 'local-learner',
        email: undefined,
        photoURL: undefined,
      }));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminLogin = async (
    email: string,
    password: string,
    isFirstRunSetup: boolean,
  ) => {
    const endpoint = isFirstRunSetup ? '/api/admin/setup' : '/api/admin/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as { token?: string; adminEmail?: string; error?: string };
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'অ্যাডমিন যাচাইকরণ ব্যর্থ হয়েছে।');
    }
    setAdminToken(data.token);
    setAdminSessionEmail(data.adminEmail || email.toLowerCase());
    setAdminStatus((prev) => ({ ...prev, claimed: true }));
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    setAdminSessionEmail(null);
    if (activeView === 'admin') {
      handleNavigate('profile');
    }
  };

  const syncServerSiteConfig = async (nextConfig: SiteConfigData) => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/site-config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(nextConfig),
    });
    if (!res.ok) {
      throw new Error('সার্ভার সেটিংস সেভ করা যায়নি।');
    }
  };

  const handleSaveAnnouncement = async (announcementBn: string) => {
    const nextConfig: SiteConfigData = {
      ...siteConfig,
      announcementBn: announcementBn.trim().slice(0, 240),
      updatedAt: new Date().toISOString(),
    };
    setSiteConfig(nextConfig);
    await syncServerSiteConfig(nextConfig);
    if (isGoogleAdmin && firebaseUser) {
      await saveSiteAnnouncementRemote(firebaseUser.uid, nextConfig.announcementBn);
    }
  };

  const handleSaveSkillOverride = async (override: SkillOverrideData) => {
    const nextConfig: SiteConfigData = {
      ...siteConfig,
      skillOverrides: {
        ...siteConfig.skillOverrides,
        [override.skillId]: override,
      },
      updatedAt: new Date().toISOString(),
    };
    setSiteConfig(nextConfig);
    await syncServerSiteConfig(nextConfig);
    if (isGoogleAdmin && firebaseUser) {
      await saveSkillOverrideRemote(firebaseUser.uid, override);
    }
  };

  const handleResetSkillOverride = async (skillId: string) => {
    const nextOverrides = { ...siteConfig.skillOverrides };
    delete nextOverrides[skillId];
    const nextConfig: SiteConfigData = {
      ...siteConfig,
      skillOverrides: nextOverrides,
      updatedAt: new Date().toISOString(),
    };
    setSiteConfig(nextConfig);
    await syncServerSiteConfig(nextConfig);
  };

  const handlePrimaryHeaderAction = () => {
    if (firebaseUser) {
      handleNavigate('classroom');
    } else {
      void handleGoogleSignIn();
    }
  };

  const ensureCertificateIfCompleted = async (
    skill: SkillItem,
    completedSteps: number[],
    recipientName: string,
  ) => {
    const pct = calculateSkillPercent(completedSteps, skill.steps.length);
    if (pct < 100) return;

    const alreadyIssued = certificates.some((c) => c.skillId === skill.id);
    if (alreadyIssued) return;

    const ownerId = firebaseUser?.uid || profile.uid || 'local-learner';
    const newCert: CertificateRecord = {
      certId: generateCertId(skill.id, ownerId),
      ownerId,
      recipientName: recipientName || 'শিক্ষার্থী',
      skillId: skill.id,
      skillTitle: skill.titleBn,
      appName: skill.appName,
      issuedAt: new Date().toISOString(),
    };

    setCertificates((prev) => {
      if (prev.some((c) => c.skillId === skill.id)) return prev;
      return [newCert, ...prev];
    });

    if (firebaseUser) {
      try {
        await issueCertificateRemote(newCert);
      } catch (err) {
        console.error('Certificate sync error:', err);
      }
    }
  };

  const handleToggleStep = async (skillId: string, stepNumber: number) => {
    const skill = effectiveSkills.find((s) => s.id === skillId);
    if (!skill) return;

    const ownerId = firebaseUser?.uid || profile.uid || 'local-learner';
    const current = progressMap[skillId];
    const nextSteps = toggleStepInList(
      current?.completedSteps || [],
      stepNumber,
      skill.steps.length,
    );

    const nextRecord: SkillProgressRecord = {
      ownerId,
      skillId,
      completedSteps: nextSteps,
      totalSteps: skill.steps.length,
      customVideoIds: current?.customVideoIds || {},
      note: current?.note || '',
      updatedAt: new Date().toISOString(),
    };

    setProgressMap((prev) => ({ ...prev, [skillId]: nextRecord }));
    void ensureCertificateIfCompleted(skill, nextSteps, profile.displayName);

    if (firebaseUser) {
      try {
        await saveSkillProgressRemote(firebaseUser.uid, nextRecord);
      } catch (err) {
        console.error('Progress sync error:', err);
      }
    }
  };

  const handleSaveCustomVideo = async (
    skillId: string,
    stepNumber: number,
    youtubeId: string,
  ) => {
    const skill = effectiveSkills.find((s) => s.id === skillId);
    if (!skill) return;

    const ownerId = firebaseUser?.uid || profile.uid || 'local-learner';
    const current = progressMap[skillId];
    const nextRecord: SkillProgressRecord = {
      ownerId,
      skillId,
      completedSteps: current?.completedSteps || [],
      totalSteps: skill.steps.length,
      customVideoIds: {
        ...(current?.customVideoIds || {}),
        [String(stepNumber)]: youtubeId,
      },
      note: current?.note || '',
      updatedAt: new Date().toISOString(),
    };

    setProgressMap((prev) => ({ ...prev, [skillId]: nextRecord }));

    if (firebaseUser) {
      try {
        await saveSkillProgressRemote(firebaseUser.uid, nextRecord);
      } catch (err) {
        console.error('Custom video sync error:', err);
      }
    }
  };

  const handleSaveNote = async (skillId: string, note: string) => {
    const skill = effectiveSkills.find((s) => s.id === skillId);
    if (!skill) return;

    const ownerId = firebaseUser?.uid || profile.uid || 'local-learner';
    const current = progressMap[skillId];
    const nextRecord: SkillProgressRecord = {
      ownerId,
      skillId,
      completedSteps: current?.completedSteps || [],
      totalSteps: skill.steps.length,
      customVideoIds: current?.customVideoIds || {},
      note: sanitizeNoteInput(note),
      updatedAt: new Date().toISOString(),
    };

    setProgressMap((prev) => ({ ...prev, [skillId]: nextRecord }));

    if (firebaseUser) {
      try {
        await saveSkillProgressRemote(firebaseUser.uid, nextRecord);
      } catch (err) {
        console.error('Note sync error:', err);
      }
    }
  };

  const handleToggleBookmark = async (skillId: string) => {
    const exists = profile.bookmarks.includes(skillId);
    const nextBookmarks = exists
      ? profile.bookmarks.filter((id) => id !== skillId)
      : [...profile.bookmarks, skillId].slice(0, 50);

    const nextProfile: UserProfile = {
      ...profile,
      bookmarks: nextBookmarks,
      updatedAt: new Date().toISOString(),
    };
    setProfile(nextProfile);

    if (firebaseUser) {
      try {
        await saveUserProfileRemote(firebaseUser.uid, nextProfile);
      } catch (err) {
        console.error('Bookmark sync error:', err);
      }
    }
  };

  const handleSaveProfile = async (updates: Partial<UserProfile>) => {
    const sanitized = sanitizeProfileInput({ ...profile, ...updates });
    const nextProfile: UserProfile = {
      ...profile,
      ...sanitized,
      updatedAt: new Date().toISOString(),
    };
    setProfile(nextProfile);

    if (firebaseUser) {
      await saveUserProfileRemote(firebaseUser.uid, nextProfile);
    }
  };

  const handleOpenCertificateForSkill = (skill: SkillItem) => {
    setCertFocusSkillId(skill.id);
    setActiveView('certificates');
    window.location.hash = '#certificates';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-16 md:pb-0">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        isSignedIn={Boolean(firebaseUser)}
        onPrimaryAction={handlePrimaryHeaderAction}
        authBusy={authBusy}
      />

      {siteConfig.announcementBn && (
        <div
          data-testid="site-announcement-bar"
          className="bg-emerald-900 text-white text-xs px-4 py-2 no-print"
        >
          <div className="max-w-[1200px] mx-auto flex items-center justify-center gap-2 text-center">
            <Megaphone className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>{siteConfig.announcementBn}</span>
          </div>
        </div>
      )}

      {authMessage && (
        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-4 no-print">
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
            <span>{authMessage}</span>
            <button
              type="button"
              onClick={() => setAuthMessage('')}
              className="font-semibold hover:underline shrink-0"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {activeView === 'catalog' && (
          <CatalogView
            skills={effectiveSkills}
            categories={SKILL_CATEGORIES}
            roadmapSteps={FEATURED_ROADMAP_STEPS}
            freelancingStages={FREELANCING_ATOZ_STAGES}
            progressMap={progressMap}
            bookmarks={profile.bookmarks}
            stats={stats}
            onSelectSkill={handleSelectSkill}
            onToggleBookmark={handleToggleBookmark}
            onOpenDashboard={() => handleNavigate('dashboard')}
            onOpenCharts={() => handleNavigate('charts')}
            onOpenToolsHub={() => handleNavigate('tools')}
            onOpenCertificates={() => handleNavigate('certificates')}
          />
        )}

        {activeView === 'classroom' && (
          <ClassroomView
            skill={selectedSkill}
            category={SKILL_CATEGORIES.find((c) => c.id === selectedSkill.categoryId)}
            progress={progressMap[selectedSkill.id]}
            onBack={() => handleNavigate('catalog')}
            onToggleStep={handleToggleStep}
            onSaveCustomVideo={handleSaveCustomVideo}
            onSaveNote={handleSaveNote}
            onOpenCertificate={handleOpenCertificateForSkill}
            onOpenToolsHub={() => handleNavigate('tools')}
          />
        )}

        {activeView === 'charts' && (
          <ChartsView onOpenTradingCourse={() => handleSelectSkill('skill-50')} />
        )}

        {activeView === 'tools' && (
          <ToolsHubView skills={effectiveSkills} onOpenSkill={handleSelectSkill} />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            skills={effectiveSkills}
            progressMap={progressMap}
            stats={stats}
            onOpenSkill={handleSelectSkill}
            onOpenCertificates={() => handleNavigate('certificates')}
          />
        )}

        {activeView === 'certificates' && (
          <CertificatesView
            certificates={certificates}
            skills={effectiveSkills}
            recipientName={profile.displayName}
            initialSkillId={certFocusSkillId}
            onOpenSkill={handleSelectSkill}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            profile={profile}
            isSignedIn={Boolean(firebaseUser)}
            isAdmin={isAdmin}
            adminEmail={activeAdminEmail}
            adminStatus={adminStatus}
            authBusy={authBusy}
            stats={stats}
            certificates={certificates}
            bookmarkedSkills={bookmarkedSkills}
            onSaveProfile={handleSaveProfile}
            onSignIn={handleGoogleSignIn}
            onSignOut={handleSignOut}
            onAdminLogin={handleAdminLogin}
            onAdminLogout={handleAdminLogout}
            onOpenAdminPanel={() => handleNavigate('admin')}
            onOpenSkill={handleSelectSkill}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'admin' && isAdmin && (
          <AdminPanelView
            adminEmail={activeAdminEmail}
            skills={effectiveSkills}
            siteConfig={siteConfig}
            onSaveAnnouncement={handleSaveAnnouncement}
            onSaveSkillOverride={handleSaveSkillOverride}
            onResetSkillOverride={handleResetSkillOverride}
            onOpenSkill={handleSelectSkill}
            onBackToProfile={() => handleNavigate('profile')}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-12 no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            ZX™ SAILLS-BD-TOP-1 · ৫০টি স্কিল, রিয়েল ট্রেডিং চার্ট, অ্যাপ হাব, ড্যাশবোর্ড ও সার্টিফিকেট
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('catalog')}
              className="hover:text-slate-900 whitespace-nowrap"
            >
              ৫০টি স্কিল
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('charts')}
              className="hover:text-slate-900 whitespace-nowrap"
            >
              রিয়েল চার্ট
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('tools')}
              className="hover:text-slate-900 whitespace-nowrap"
            >
              অ্যাপ/টুলস
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="hover:text-slate-900 whitespace-nowrap"
            >
              ড্যাশবোর্ড
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('certificates')}
              className="hover:text-slate-900 whitespace-nowrap"
            >
              সার্টিফিকেট
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className="hover:text-slate-900 whitespace-nowrap"
            >
              প্রোফাইল
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav
        activeView={activeView}
        isAdmin={isAdmin}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
