import {
  Award,
  BarChart3,
  Bookmark,
  BookOpen,
  ChevronRight,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  Save,
  ShieldCheck,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AppView, CertificateRecord, SkillItem, UserProfile } from '../types/academy';
import { BLUEPRINT_LIMITS, type OverallProgressStats } from '../utils/academyLogic';

interface ProfileViewProps {
  profile: UserProfile;
  isSignedIn: boolean;
  isAdmin: boolean;
  adminEmail?: string;
  adminStatus: { configured: boolean; claimed: boolean; adminEmail: string };
  authBusy: boolean;
  stats: OverallProgressStats;
  certificates: CertificateRecord[];
  bookmarkedSkills: SkillItem[];
  onSaveProfile: (updates: Partial<UserProfile>) => Promise<void>;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onAdminLogin: (email: string, password: string, isFirstRunSetup: boolean) => Promise<void>;
  onAdminLogout: () => void;
  onOpenAdminPanel: () => void;
  onOpenSkill: (skillId: string) => void;
  onNavigate: (view: AppView) => void;
}

export function ProfileView({
  profile,
  isSignedIn,
  isAdmin,
  adminEmail,
  adminStatus,
  authBusy,
  stats,
  certificates,
  bookmarkedSkills,
  onSaveProfile,
  onSignIn,
  onSignOut,
  onAdminLogin,
  onAdminLogout,
  onOpenAdminPanel,
  onOpenSkill,
  onNavigate,
}: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [district, setDistrict] = useState(profile.district);
  const [learningGoal, setLearningGoal] = useState(profile.learningGoal);
  const [bio, setBio] = useState(profile.bio);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [formError, setFormError] = useState('');

  const [showAdminLoginBox, setShowAdminLoginBox] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminError, setAdminError] = useState('');

  useEffect(() => {
    setDisplayName(profile.displayName);
    setDistrict(profile.district);
    setLearningGoal(profile.learningGoal);
    setBio(profile.bio);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setFormError('অনুগ্রহ করে আপনার নাম লিখুন (সার্টিফিকেটে এই নাম ব্যবহার হবে)।');
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      await onSaveProfile({
        displayName,
        district,
        learningGoal,
        bio,
      });
      setSavedNotice('প্রোফাইল তথ্য সফলভাবে সংরক্ষণ করা হয়েছে।');
      setTimeout(() => setSavedNotice(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const isFirstRunSetup = !adminStatus.configured && !adminStatus.claimed;

  const handleAdminFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    if (!loginEmail.trim() || !loginPassword) {
      setAdminError('অ্যাডমিন জিমেইল এবং পাসওয়ার্ড দিন।');
      return;
    }
    setAdminBusy(true);
    try {
      await onAdminLogin(loginEmail.trim(), loginPassword, isFirstRunSetup);
      setLoginPassword('');
      setShowAdminLoginBox(false);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'অ্যাডমিন লগইন সফল হয়নি।');
    } finally {
      setAdminBusy(false);
    }
  };

  const initials = (profile.displayName || 'Z').trim().slice(0, 2).toUpperCase();

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Profile Header Card with Top-Right Corner Admin Panel Trigger (ONLY when Admin Gmail is logged in) */}
      <section className="relative bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {isAdmin && (
          <div className="flex items-center justify-end gap-2 md:absolute md:top-4 md:right-4">
            <button
              type="button"
              data-testid="admin-panel-corner-btn"
              onClick={onOpenAdminPanel}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow-sm"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              এডমিন প্যানেল
            </button>
          </div>
        )}

        <div className="flex items-center gap-4">
          {profile.photoURL ? (
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-slate-900 text-white font-display text-xl font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {profile.displayName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              {profile.district || 'বাংলাদেশ'} · {profile.learningGoal || 'ডিজিটাল স্কিল শিক্ষার্থী'}
            </p>
            <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" />
              {isSignedIn
                ? `Google ক্লাউড সিঙ্ক সক্রিয় (${profile.email || ''})`
                : isAdmin && adminEmail
                  ? `অ্যাডমিন সেশন সক্রিয় (${adminEmail})`
                  : 'ব্রাউজার লোকাল মোড সক্রিয় (সব ডিভাইসে সিঙ্ক করতে Google লগইন করুন)'}
            </p>
          </div>
        </div>

        <div className={`flex flex-wrap items-center gap-2.5 shrink-0 ${isAdmin ? 'md:mt-6' : ''}`}>
          {isAdmin && !isSignedIn && (
            <button
              type="button"
              onClick={onAdminLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              অ্যাডমিন লগআউট
            </button>
          )}
          {isSignedIn ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              লগআউট
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              Google দিয়ে ক্লাউড সিঙ্ক করুন
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Edit Form */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">প্রোফাইল তথ্য হালনাগাদ</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              আপনার সার্টিফিকেটে প্রদর্শিত নাম ও শেখার লক্ষ্য এখান থেকে পরিবর্তন করতে পারবেন।
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-800">
                পূর্ণ নাম (সার্টিফিকেটের জন্য)
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={BLUEPRINT_LIMITS.DISPLAY_NAME_MAX}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="যেমন: হাসান খান"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-district"
                  className="block text-xs font-semibold text-slate-800"
                >
                  জেলা / শহর
                </label>
                <input
                  id="profile-district"
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.DISTRICT_MAX}
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="যেমন: ঢাকা, চট্টগ্রাম, রাজশাহী"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-goal" className="block text-xs font-semibold text-slate-800">
                  শেখার মূল লক্ষ্য
                </label>
                <input
                  id="profile-goal"
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.LEARNING_GOAL_MAX}
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value)}
                  placeholder="যেমন: ভিডিও এডিটিং ও ফ্রিল্যান্সিং"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-bio" className="block text-xs font-semibold text-slate-800">
                সংক্ষিপ্ত পরিচিতি
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={BLUEPRINT_LIMITS.BIO_MAX}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="আপনার বর্তমান দক্ষতা এবং কী শিখতে চান লিখুন..."
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            {formError && <p className="text-xs text-red-600">{formError}</p>}
            {savedNotice && (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                {savedNotice}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? 'সংরক্ষণ হচ্ছে...' : 'প্রোফাইল সেভ করুন'}
            </button>
          </form>
        </section>

        {/* Right Column: Quick App Navigation, Achievements, Bookmarks & Admin Access */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">কুইক অ্যাপ মেনু ও প্রোগ্রেস</h2>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {[
                {
                  view: 'dashboard' as AppView,
                  label: 'আমার শেখার ড্যাশবোর্ড',
                  sub: `${stats.completedStepsAll}/${stats.totalStepsAll} ধাপ সম্পন্ন`,
                  icon: LayoutDashboard,
                  tint: 'text-emerald-700 bg-emerald-50',
                },
                {
                  view: 'certificates' as AppView,
                  label: 'সার্টিফিকেট সংগ্রহশালা',
                  sub: `${certificates.length}টি অর্জিত সার্টিফিকেট`,
                  icon: Award,
                  tint: 'text-amber-700 bg-amber-50',
                },
                {
                  view: 'charts' as AppView,
                  label: 'রিয়েল ট্রেডিং চার্ট ও ক্যান্ডেল গাইড',
                  sub: 'লাইভ চার্ট ও ক্যান্ডেলস্টিক প্যাটার্ন',
                  icon: BarChart3,
                  tint: 'text-emerald-800 bg-emerald-50',
                },
                {
                  view: 'tools' as AppView,
                  label: 'প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট হাব',
                  sub: 'অ্যাপ ডাউনলোড ও অফিসিয়াল ওয়েবসাইট',
                  icon: Wrench,
                  tint: 'text-slate-700 bg-slate-100',
                },
                {
                  view: 'catalog' as AppView,
                  label: 'সব ৫০টি স্কিল ক্যাটালগ',
                  sub: 'স্টেপ-বাই-স্টেপ ২০২৬–২৭ কারিকুলাম',
                  icon: BookOpen,
                  tint: 'text-teal-700 bg-teal-50',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.view}
                    type="button"
                    data-testid={`profile-shortcut-${item.view}`}
                    onClick={() => onNavigate(item.view)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-3 bg-white hover:bg-slate-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.tint}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{item.sub}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-700" />
              অর্জিত দক্ষতার সারসংক্ষেপ
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <p className="text-xs text-slate-500">সম্পন্ন ধাপ</p>
                <p className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {stats.completedStepsAll}/{stats.totalStepsAll}
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <p className="text-xs text-slate-500">সার্টিফিকেট</p>
                <p className="font-mono text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
                  {certificates.length} টি
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-emerald-700" />
              বুকমার্ক করা স্কিল ({bookmarkedSkills.length})
            </h2>
            {bookmarkedSkills.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                ক্যাটালগে যেকোনো স্কিল কার্ডের বুকমার্ক আইকনে ক্লিক করলে দ্রুত অ্যাক্সেসের জন্য এখানে সেভ হবে।
              </p>
            ) : (
              <div className="space-y-2">
                {bookmarkedSkills.map((skill) => (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => onOpenSkill(skill.id)}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors"
                  >
                    <p className="text-xs font-bold text-slate-900">{skill.titleBn}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">অ্যাপ: {skill.appName}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Admin Gmail + Password Access Control (Strict Gate) */}
          {!isAdmin && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <button
                type="button"
                data-testid="admin-login-toggle"
                onClick={() => setShowAdminLoginBox((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-slate-900"
              >
                <span className="inline-flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-slate-500" />
                  অ্যাডমিন অ্যাকাউন্ট লগইন
                </span>
                <span className="text-[11px] text-slate-400">
                  {showAdminLoginBox ? 'বন্ধ করুন' : 'খুলুন'}
                </span>
              </button>

              {showAdminLoginBox && (
                <form onSubmit={handleAdminFormSubmit} className="space-y-3 pt-2 border-t border-slate-100">
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {isFirstRunSetup
                      ? 'প্রথমবার অ্যাডমিন অ্যাকাউন্ট সেটআপ: অনুমোদিত অ্যাডমিন জিমেইল ও আপনার নির্ধারিত পাসওয়ার্ড দিয়ে অ্যাডমিন মোড সক্রিয় করুন।'
                      : 'শুধুমাত্র নির্ধারিত অ্যাডমিন জিমেইল ও পাসওয়ার্ড দিয়ে লগইন করলেই প্রোফাইলের কোনায় এডমিন প্যানেল দৃশ্যমান হবে।'}
                  </p>
                  <div className="space-y-1">
                    <label htmlFor="admin-login-email" className="block text-[11px] font-semibold text-slate-700">
                      অ্যাডমিন জিমেইল (Gmail)
                    </label>
                    <input
                      id="admin-login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="admin-login-password" className="block text-[11px] font-semibold text-slate-700">
                      {isFirstRunSetup ? 'নতুন অ্যাডমিন পাসওয়ার্ড সেট করুন' : 'অ্যাডমিন পাসওয়ার্ড'}
                    </label>
                    <input
                      id="admin-login-password"
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="********"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  {adminError && <p className="text-xs text-red-600">{adminError}</p>}
                  <button
                    type="submit"
                    disabled={adminBusy}
                    className="w-full py-2 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-medium rounded-lg transition-colors"
                  >
                    {adminBusy
                      ? 'যাচাই হচ্ছে...'
                      : isFirstRunSetup
                        ? 'পাসওয়ার্ড সেটআপ করে লগইন করুন'
                        : 'অ্যাডমিন লগইন করুন'}
                  </button>
                </form>
              )}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
