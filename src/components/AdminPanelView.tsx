import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Megaphone,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SiteConfigData, SkillItem, SkillOverrideData } from '../types/academy';
import { extractYouTubeId } from '../utils/academyLogic';

interface AdminPanelViewProps {
  adminEmail: string;
  skills: SkillItem[];
  siteConfig: SiteConfigData;
  onSaveAnnouncement: (announcementBn: string) => Promise<void>;
  onSaveSkillOverride: (override: SkillOverrideData) => Promise<void>;
  onResetSkillOverride: (skillId: string) => Promise<void>;
  onOpenSkill: (skillId: string) => void;
  onBackToProfile: () => void;
}

export function AdminPanelView({
  adminEmail,
  skills,
  siteConfig,
  onSaveAnnouncement,
  onSaveSkillOverride,
  onResetSkillOverride,
  onOpenSkill,
  onBackToProfile,
}: AdminPanelViewProps) {
  const [announcementInput, setAnnouncementInput] = useState(siteConfig.announcementBn);
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);
  const [announcementMsg, setAnnouncementMsg] = useState('');

  const [skillFilter, setSkillFilter] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(skills[0]?.id || 'skill-01');

  const selectedSkill = skills.find((s) => s.id === selectedSkillId) || skills[0];

  const [titleBn, setTitleBn] = useState(selectedSkill.titleBn);
  const [subtitleBn, setSubtitleBn] = useState(selectedSkill.subtitleBn);
  const [appName, setAppName] = useState(selectedSkill.appName);
  const [launchUrl, setLaunchUrl] = useState(selectedSkill.tools[0]?.launchUrl || '');
  const [downloadUrl, setDownloadUrl] = useState(selectedSkill.tools[0]?.downloadUrl || '');
  const [stepInputs, setStepInputs] = useState<Record<string, string>>({
    '1': selectedSkill.steps[0]?.youtubeId || '',
    '2': selectedSkill.steps[1]?.youtubeId || '',
    '3': selectedSkill.steps[2]?.youtubeId || '',
    '4': selectedSkill.steps[3]?.youtubeId || '',
  });
  const [savingSkill, setSavingSkill] = useState(false);
  const [skillMsg, setSkillMsg] = useState('');
  const [skillErr, setSkillErr] = useState('');

  useEffect(() => {
    setAnnouncementInput(siteConfig.announcementBn);
  }, [siteConfig.announcementBn]);

  useEffect(() => {
    if (!selectedSkill) return;
    setTitleBn(selectedSkill.titleBn);
    setSubtitleBn(selectedSkill.subtitleBn);
    setAppName(selectedSkill.appName);
    setLaunchUrl(selectedSkill.tools[0]?.launchUrl || '');
    setDownloadUrl(selectedSkill.tools[0]?.downloadUrl || '');
    setStepInputs({
      '1': selectedSkill.steps[0]?.youtubeId || '',
      '2': selectedSkill.steps[1]?.youtubeId || '',
      '3': selectedSkill.steps[2]?.youtubeId || '',
      '4': selectedSkill.steps[3]?.youtubeId || '',
    });
    setSkillMsg('');
    setSkillErr('');
  }, [selectedSkillId, selectedSkill]);

  const filteredSkills = skills.filter((s) => {
    const q = skillFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      s.titleBn.toLowerCase().includes(q) ||
      s.appName.toLowerCase().includes(q) ||
      String(s.number).includes(q)
    );
  });

  const handleAnnouncementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAnnouncement(true);
    try {
      await onSaveAnnouncement(announcementInput);
      setAnnouncementMsg('সাইট নোটিশ সফলভাবে আপডেট হয়েছে।');
      setTimeout(() => setAnnouncementMsg(''), 3000);
    } finally {
      setSavingAnnouncement(false);
    }
  };

  const handleSaveSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBn.trim() || !appName.trim()) {
      setSkillErr('স্কিলের নাম এবং নির্ধারিত অ্যাপের নাম আবশ্যক।');
      return;
    }

    const parsedStepVideos: Record<string, string> = {};
    for (const stepNum of ['1', '2', '3', '4']) {
      const raw = (stepInputs[stepNum] || '').trim();
      if (!raw) continue;
      const vid = extractYouTubeId(raw);
      if (!vid) {
        setSkillErr(`ধাপ ${stepNum}-এর YouTube ভিডিও লিংক বা ID সঠিক নয়।`);
        return;
      }
      parsedStepVideos[stepNum] = vid;
    }

    setSkillErr('');
    setSavingSkill(true);
    try {
      await onSaveSkillOverride({
        skillId: selectedSkill.id,
        titleBn: titleBn.trim(),
        subtitleBn: subtitleBn.trim(),
        appName: appName.trim(),
        launchUrl: launchUrl.trim() || undefined,
        downloadUrl: downloadUrl.trim() || undefined,
        stepVideoIds: parsedStepVideos,
      });
      setSkillMsg(`${selectedSkill.titleBn} আপডেট করে লাইভ করা হয়েছে।`);
      setTimeout(() => setSkillMsg(''), 3500);
    } catch (err) {
      setSkillErr(err instanceof Error ? err.message : 'সংরক্ষণে সমস্যা হয়েছে।');
    } finally {
      setSavingSkill(false);
    }
  };

  const overrideCount = Object.keys(siteConfig.skillOverrides || {}).length;
  const hasOverride = Boolean(siteConfig.skillOverrides?.[selectedSkill.id]);

  return (
    <main
      data-testid="admin-panel-view"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-6"
    >
      {/* Admin Header */}
      <section className="bg-slate-900 text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-mono">
            <ShieldCheck className="w-4 h-4" />
            <span>ZX™ SAILLS-BD-TOP-1 · ADMIN CONTROL CENTER</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold">
            এডমিন প্যানেল — সম্পূর্ণ ওয়েবসাইট পরিচালনা
          </h1>
          <p className="text-xs text-slate-300">
            অ্যাডমিন অ্যাকাউন্ট: <span className="font-mono text-white">{adminEmail}</span> · মোট স্কিল:{' '}
            {skills.length}টি · কাস্টমাইজড স্কিল: {overrideCount}টি
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToProfile}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          প্রোফাইলে ফিরুন
        </button>
      </section>

      {/* Global Announcement Banner Manager */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-emerald-700" />
          <h2 className="text-base font-bold text-slate-900">সাইট নোটিশ ও হোম ঘোষণা</h2>
        </div>
        <form onSubmit={handleAnnouncementSubmit} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="admin-announcement-input" className="sr-only">
            সাইট ঘোষণা
          </label>
          <input
            id="admin-announcement-input"
            type="text"
            maxLength={240}
            value={announcementInput}
            onChange={(e) => setAnnouncementInput(e.target.value)}
            placeholder="যেমন: নতুন বাংলা ট্রেডিং ও সাইবার সিকিউরিটি লাইভ ক্লাস যুক্ত হয়েছে!"
            className="flex-1 px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
          />
          <button
            type="submit"
            disabled={savingAnnouncement}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" />
            {savingAnnouncement ? 'সেভ হচ্ছে...' : 'নোটিশ সেভ করুন'}
          </button>
        </form>
        {announcementMsg && (
          <p className="text-xs text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {announcementMsg}
          </p>
        )}
      </section>

      {/* 50-Skill Curriculum & Bangla Video Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Skill Picker */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="relative">
            <label htmlFor="admin-skill-search" className="sr-only">
              স্কিল খুঁজুন
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="admin-skill-search"
              type="search"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              placeholder="স্কিল নাম্বার বা নাম খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="max-h-[480px] overflow-y-auto space-y-1.5 pr-1">
            {filteredSkills.map((skill) => {
              const isSelected = skill.id === selectedSkill.id;
              const customized = Boolean(siteConfig.skillOverrides?.[skill.id]);
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setSelectedSkillId(skill.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-600'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500">
                      #{String(skill.number).padStart(2, '0')}
                    </span>
                    {customized && (
                      <span className="text-[10px] font-medium text-emerald-700">আপডেটেড</span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-slate-900 truncate mt-0.5">
                    {skill.titleBn}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Skill Editor */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-mono text-emerald-700">
                স্কিল #{String(selectedSkill.number).padStart(2, '0')} এডিটর
              </p>
              <h2 className="text-lg font-bold text-slate-900">{selectedSkill.titleBn}</h2>
            </div>

            <div className="flex items-center gap-2">
              {hasOverride && (
                <button
                  type="button"
                  onClick={() => void onResetSkillOverride(selectedSkill.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 rounded-lg"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  ডিফল্ট রিস্টোর
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenSkill(selectedSkill.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-800 rounded-lg"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                স্কিল স্পেস প্রিভিউ
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveSkillSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-skill-title" className="block text-xs font-semibold text-slate-800">
                  স্কিলের শিরোনাম (বাংলা)
                </label>
                <input
                  id="admin-skill-title"
                  type="text"
                  maxLength={140}
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-skill-app" className="block text-xs font-semibold text-slate-800">
                  প্রধান অ্যাপ / সফটওয়্যার
                </label>
                <input
                  id="admin-skill-app"
                  type="text"
                  maxLength={100}
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-skill-subtitle" className="block text-xs font-semibold text-slate-800">
                সংক্ষিপ্ত বিবরণ
              </label>
              <input
                id="admin-skill-subtitle"
                type="text"
                maxLength={240}
                value={subtitleBn}
                onChange={(e) => setSubtitleBn(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-launch-url" className="block text-xs font-semibold text-slate-800">
                  ব্রাউজারে চালু করার লিংক (URL)
                </label>
                <input
                  id="admin-launch-url"
                  type="url"
                  maxLength={300}
                  value={launchUrl}
                  onChange={(e) => setLaunchUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-download-url" className="block text-xs font-semibold text-slate-800">
                  অ্যাপ ডাউনলোড লিংক (URL)
                </label>
                <input
                  id="admin-download-url"
                  type="url"
                  maxLength={300}
                  value={downloadUrl}
                  onChange={(e) => setDownloadUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Youtube className="w-4 h-4 text-red-600" />
                ধাপ ১ থেকে ৪-এর বাংলা YouTube ভিডিও লিংক / ID পরিবর্তন
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['1', '2', '3', '4'] as const).map((stepKey) => (
                  <div key={stepKey} className="space-y-1">
                    <label
                      htmlFor={`admin-step-vid-${stepKey}`}
                      className="block text-[11px] font-medium text-slate-600"
                    >
                      ধাপ {stepKey} ভিডিও ID বা URL
                    </label>
                    <input
                      id={`admin-step-vid-${stepKey}`}
                      type="text"
                      value={stepInputs[stepKey] || ''}
                      onChange={(e) =>
                        setStepInputs((prev) => ({ ...prev, [stepKey]: e.target.value }))
                      }
                      placeholder="YouTube লিংক বা ১১ অক্ষরের ID"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                ))}
              </div>
            </div>

            {skillErr && <p className="text-xs text-red-600">{skillErr}</p>}
            {skillMsg && (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                {skillMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingSkill}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              {savingSkill ? 'আপডেট হচ্ছে...' : 'পরিবর্তন সংরক্ষণ ও পাবলিশ করুন'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
