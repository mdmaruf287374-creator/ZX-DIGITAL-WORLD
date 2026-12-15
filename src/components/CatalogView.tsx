import {
  ArrowRight,
  Award,
  BarChart3,
  Bookmark,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Download,
  Globe,
  Layers,
  MonitorSmartphone,
  Play,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type {
  CategoryId,
  FreelancingAtoZStage,
  RoadmapStepItem,
  SkillCategory,
  SkillItem,
  SkillProgressRecord,
} from '../types/academy';
import {
  calculateSkillPercent,
  filterSkills,
  type OverallProgressStats,
  type SkillStatusFilter,
} from '../utils/academyLogic';
import { FreelancingAtoZSection } from './FreelancingAtoZSection';
import { SkillCoverVisual } from './SkillCoverVisual';
import { TradingChartWorkspace } from './TradingChartWorkspace';

interface CatalogViewProps {
  skills: SkillItem[];
  categories: SkillCategory[];
  roadmapSteps: RoadmapStepItem[];
  freelancingStages: FreelancingAtoZStage[];
  progressMap: Record<string, SkillProgressRecord>;
  bookmarks: string[];
  stats: OverallProgressStats;
  onSelectSkill: (skillId: string) => void;
  onToggleBookmark: (skillId: string) => void;
  onOpenDashboard: () => void;
  onOpenCharts: () => void;
  onOpenToolsHub: () => void;
  onOpenCertificates: () => void;
}

export function CatalogView({
  skills,
  categories,
  roadmapSteps,
  freelancingStages,
  progressMap,
  bookmarks,
  stats,
  onSelectSkill,
  onToggleBookmark,
  onOpenDashboard,
  onOpenCharts,
  onOpenToolsHub,
  onOpenCertificates,
}: CatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<SkillStatusFilter>('all');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [activeRoadmapOrder, setActiveRoadmapOrder] = useState<number | null>(null);
  const [failedRoadmapImgs, setFailedRoadmapImgs] = useState<Record<number, boolean>>({});

  const filteredSkills = filterSkills(
    skills,
    searchQuery,
    selectedCategory,
    statusFilter,
    progressMap,
    bookmarks,
  );

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);
  const activeRoadmapStep = roadmapSteps.find((s) => s.stepOrder === activeRoadmapOrder) || null;
  const activeRoadmapSkill = activeRoadmapStep
    ? skills.find((s) => s.id === activeRoadmapStep.skillId)
    : undefined;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Deep Emerald Mobile-App Style Hero Section */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3.5">
            <p className="text-xs font-mono text-emerald-300 font-semibold">
              ৫০টি আধুনিক স্কিল · ১০০% ফ্রি একাডেমি · প্রতি ক্লাস ৪টি বাংলা ভিডিও
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight text-white">
              স্বাগতম! শিখুন ৫০টি ২০২৬–২৭ আধুনিক স্কিল ও রিয়েল চার্ট
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-2xl">
              ট্রেডিং চার্ট, ক্যান্ডেলস্টিক, ডিজাইন, ভিডিও এডিটিং, ফ্রিল্যান্সিং A-to-Z, AI এজেন্ট, ওয়েবসাইট তৈরি এবং সাইবার সিকিউরিটি — প্রতিটি ক্লাসে সিরিয়াল ভিডিও ও দরকারি অ্যাপ ডাউনলোড!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('skills-catalog-section')}
              className="inline-flex items-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              ৫০টি স্কিল দেখুন
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenCharts}
              className="inline-flex items-center gap-2 px-4 py-3 bg-emerald-800/80 hover:bg-emerald-800 border border-emerald-600/60 text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <BarChart3 className="w-4 h-4 text-emerald-300" />
              রিয়েল ট্রেডিং চার্ট
            </button>
          </div>

          {/* 4-Metric Emerald KPI Strip inside Hero */}
          <div
            aria-label="একাডেমি পরিসংখ্যান"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1"
          >
            <div className="bg-emerald-950/55 border border-emerald-700/50 rounded-xl p-3">
              <p className="font-mono text-lg sm:text-xl font-bold text-white tabular-nums">
                {stats.totalSkills} টি
              </p>
              <p className="text-[11px] text-emerald-200/85">আধুনিক স্কিল</p>
            </div>
            <div className="bg-emerald-950/55 border border-emerald-700/50 rounded-xl p-3">
              <p className="font-mono text-lg sm:text-xl font-bold text-white tabular-nums">
                {stats.totalStepsAll}+
              </p>
              <p className="text-[11px] text-emerald-200/85">বাংলা ভিডিও ক্লাস</p>
            </div>
            <div className="bg-emerald-950/55 border border-emerald-700/50 rounded-xl p-3">
              <p className="font-mono text-lg sm:text-xl font-bold text-amber-300 tabular-nums">
                {stats.overallPercent}%
              </p>
              <p className="text-[11px] text-emerald-200/85">আপনার অগ্রগতি</p>
            </div>
            <div className="bg-emerald-950/55 border border-emerald-700/50 rounded-xl p-3">
              <p className="font-mono text-lg sm:text-xl font-bold text-white tabular-nums">
                {stats.earnedCertificatesCount} টি
              </p>
              <p className="text-[11px] text-emerald-200/85">অর্জিত সার্টিফিকেট</p>
            </div>
          </div>
        </div>

        {/* Hero Visual Banner (Right Column) */}
        <div className="lg:col-span-5 relative min-h-[220px] rounded-xl overflow-hidden bg-slate-950 border border-emerald-700/40">
          {!heroImgFailed ? (
            <img
              src="/assets/images/cat_trading_pro_1797082333493.jpg"
              alt="ZX™ SAILLS-BD-TOP-1 রিয়েল ট্রেডিং চার্ট ও ডিজিটাল স্কিল স্টুডিও"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 to-emerald-950 flex items-center justify-center p-6 text-white text-center">
              <span className="font-display text-xl font-semibold">ZX™ SAILLS-BD-TOP-1</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent flex items-end p-5">
            <div className="space-y-1">
              <p className="text-xs font-mono text-emerald-300 font-semibold">
                ZX™ SAILLS-BD-TOP-1 · ২০২৬–২৭
              </p>
              <p className="text-sm font-semibold text-white">
                রিয়েল ট্রেডিং চার্ট + ৫০টি বাংলা স্কিল + ফ্রিল্যান্সিং A-to-Z
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile-App Style 6-Tile Quick Access Grid (3x2 on mobile, 6x1 on desktop) */}
      <section aria-label="দ্রুত মেনু" className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          {
            label: '৫০টি স্কিল',
            icon: Layers,
            bg: 'bg-rose-50 text-rose-600',
            action: () => scrollToSection('skills-catalog-section'),
          },
          {
            label: 'রিয়েল চার্ট',
            icon: BarChart3,
            bg: 'bg-emerald-50 text-emerald-700',
            action: onOpenCharts,
          },
          {
            label: 'ফ্রিল্যান্সিং গাইড',
            icon: Briefcase,
            bg: 'bg-amber-50 text-amber-700',
            action: () => scrollToSection('freelancing-atoz-anchor'),
          },
          {
            label: 'অ্যাপ ও টুলস',
            icon: Wrench,
            bg: 'bg-sky-50 text-sky-700',
            action: onOpenToolsHub,
          },
          {
            label: 'ড্যাশবোর্ড',
            icon: BookOpen,
            bg: 'bg-indigo-50 text-indigo-700',
            action: onOpenDashboard,
          },
          {
            label: 'সার্টিফিকেট',
            icon: Award,
            bg: 'bg-slate-100 text-slate-800',
            action: onOpenCertificates,
          },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.label}
              type="button"
              onClick={tile.action}
              className="bg-white border border-slate-200 hover:border-emerald-500/70 rounded-2xl p-3.5 flex flex-col items-center justify-center gap-2 text-center transition-colors min-h-[86px]"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tile.bg}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-900 whitespace-nowrap truncate max-w-full">
                {tile.label}
              </span>
            </button>
          );
        })}
      </section>

      {/* Featured Interactive 5-Step Career Roadmap (ধাপ ১ -> ধাপ ৫) */}
      <section aria-label="প্রধান শেখার রোডম্যাপ" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-emerald-700 font-semibold">
              স্টেপ-বাই-স্টেপ গাইড · ক্লিক করে বিস্তারিত জানুন
            </p>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              সিরিয়াল শেখার প্রধান ৫টি ধাপ (এডিটিং · ওয়েব · সাইবার সিকিউরিটি · ট্রেডিং)
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            যেকোনো ধাপের উপর ক্লিক করলে প্রয়োজনীয় টুলস ও বিস্তারিত নিয়ম এখানে খুলবে
          </p>
        </div>

        <div
          data-testid="featured-roadmap-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
        >
          {roadmapSteps.map((step) => {
            const isActive = activeRoadmapOrder === step.stepOrder;
            const imgFailed = Boolean(failedRoadmapImgs[step.stepOrder]);
            return (
              <button
                key={step.stepOrder}
                type="button"
                data-testid={`roadmap-step-${step.stepOrder}`}
                onClick={() =>
                  setActiveRoadmapOrder((prev) =>
                    prev === step.stepOrder ? null : step.stepOrder,
                  )
                }
                className={`group text-left bg-white rounded-xl overflow-hidden border transition-all flex flex-col justify-between ${
                  isActive
                    ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:border-emerald-500/70'
                }`}
              >
                <div className="aspect-[16/10] w-full bg-slate-900 relative overflow-hidden">
                  {!imgFailed ? (
                    <img
                      src={step.imageUrl}
                      alt={step.titleBn}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedRoadmapImgs((prev) => ({ ...prev, [step.stepOrder]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-800 to-emerald-950" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex items-start justify-between p-2.5">
                    <span className="font-mono text-[11px] font-bold text-white bg-emerald-600 px-2 py-0.5 rounded-md">
                      {step.labelBn}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                      {step.titleBn}
                    </h3>
                    <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                      {step.shortDescBn}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 pt-1">
                    {isActive ? 'বিস্তারিত খোলা আছে' : 'বিস্তারিত দেখুন'}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Click-to-Inspect Expanded Step Details Drawer */}
        {activeRoadmapStep && activeRoadmapSkill && (
          <div
            data-testid="roadmap-detail-panel"
            className="bg-white border border-emerald-600/40 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-emerald-700 font-semibold">
                  {activeRoadmapStep.labelBn} বিস্তারিত নির্দেশিকা · স্কিল #
                  {String(activeRoadmapSkill.number).padStart(2, '0')}
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  {activeRoadmapStep.titleBn}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {activeRoadmapStep.shortDescBn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoadmapOrder(null)}
                aria-label="বিস্তারিত বন্ধ করুন"
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                  <img
                    src={activeRoadmapStep.imageUrl}
                    alt={activeRoadmapStep.titleBn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <p className="text-xs font-bold text-slate-900">
                    শুরু করতে যা যা প্রয়োজন ও অ্যাপ/ওয়েবসাইট:
                  </p>
                  <ul className="space-y-1.5">
                    {activeRoadmapStep.requirementsBn.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-1">
                  <p className="text-xs font-bold text-emerald-900">এই ধাপ শেষে ফলাফল:</p>
                  <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
                    {activeRoadmapStep.outcomeBn}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-900">
                    সিরিয়াল বাংলা ক্লাস (১–৪ ধাপ):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeRoadmapSkill.steps.map((s) => (
                      <div
                        key={s.stepNumber}
                        className="border border-slate-200 rounded-lg p-3 bg-slate-50/60 space-y-1"
                      >
                        <p className="text-xs font-bold text-slate-900">{s.titleBn}</p>
                        <p className="text-[11px] text-slate-600 line-clamp-1">
                          ভিডিও ক্লাস · সময় {s.durationLabel}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectSkill(activeRoadmapSkill.id)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" />
                    বাংলা ভিডিও ক্লাস ও স্কিল স্পেসে যান
                  </button>

                  {activeRoadmapSkill.tools[0]?.launchUrl && (
                    <a
                      href={activeRoadmapSkill.tools[0].launchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Globe className="w-3.5 h-3.5 text-emerald-700" />
                      ব্রাউজারে চালু করুন
                    </a>
                  )}

                  {activeRoadmapSkill.tools[0]?.downloadUrl && (
                    <a
                      href={activeRoadmapSkill.tools[0].downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      অ্যাপ ডাউনলোড
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2026-27 Zero-to-Pro Freelancing A-to-Z Complete Guide */}
      <div id="freelancing-atoz-anchor">
        <FreelancingAtoZSection
          stages={freelancingStages}
          onOpenSkill={onSelectSkill}
        />
      </div>

      {/* Special Toolbox & Candlestick Guide Cards (Video 0:17 - 0:18 Pattern) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-emerald-900 text-white rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-mono text-emerald-300 font-semibold">
              স্পেশাল টুলবক্স · সব ৫০টি স্কিলের অ্যাপ ও ওয়েবসাইট
            </p>
            <h2 className="text-lg sm:text-xl font-bold">
              প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট হাব — পূর্ণ পরিচয় ও ডাউনলোড
            </h2>
            <p className="text-xs text-emerald-100/85 leading-relaxed">
              TradingView, CapCut, Fiverr, Upwork, Payoneer, Figma, n8n এবং Kali Linux সহ দরকারি সব সফটওয়্যার ও ওয়েবসাইটের সরাসরি ডাউনলোড।
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenToolsHub}
            className="self-start inline-flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
          >
            সব অ্যাপ ও লিংক দেখুন
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-mono text-amber-800 font-semibold">
              ক্যান্ডেলস্টিক ও ট্রেডিং চার্ট এনসাইক্লোপিডিয়া
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              সিঙ্গেল, ডাবল ও ট্রিপল ক্যান্ডেল — কোনটি দিয়ে কী হয়?
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed">
              Hammer, Shooting Star, Doji, Engulfing ও Morning Star প্যাটার্ন কীভাবে রিয়েল চার্টে চিনবেন এবং রিস্ক-রিওয়ার্ড হিসাব করবেন।
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCharts}
            className="self-start inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
          >
            <BarChart3 className="w-4 h-4 text-emerald-300" />
            চার্ট ও ক্যান্ডেল গাইড দেখুন
          </button>
        </div>
      </section>

      {/* Interactive Real-Time Trading Chart & Practice Lab */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-emerald-700 font-semibold">
              হাতে-কলমে প্র্যাকটিস · লাইভ ক্যান্ডেলস্টিক ও রিস্ক-রিওয়ার্ড সিমুলেটর
            </p>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              রিয়েল ট্রেডিং চার্ট দিয়ে ট্রেডিং অনুশীলন করুন
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            চার্টে কার্সর রাখলে প্রতিটি ক্যান্ডেলের দাম দেখা যাবে এবং পাশে ডানদিকে রিস্ক হিসাব করা যাবে
          </p>
        </div>
        <TradingChartWorkspace
          compact
          onOpenTradingSkill={() => onSelectSkill('skill-50')}
        />
      </div>

      {/* Search & Filter Toolbar */}
      <section
        id="skills-catalog-section"
        aria-label="স্কিল ফিল্টার ও অনুসন্ধান"
        className="space-y-4 pt-2"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="skill-search-input" className="sr-only">
              স্কিল বা অ্যাপ খুঁজুন
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="skill-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="স্কিল বা অ্যাপ খুঁজুন (যেমন: CapCut, ট্রেডিং, Fiverr, Figma)..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Interactive Segmented Status Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
            {(
              [
                { id: 'all', label: 'সব স্কিল (৫০)' },
                { id: 'in_progress', label: 'চলমান' },
                { id: 'completed', label: 'সম্পন্ন' },
                { id: 'bookmarked', label: 'সেভ করা' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          className="flex items-center md:flex-wrap gap-2 overflow-x-auto md:overflow-visible pb-2"
          role="tablist"
          aria-label="স্কিল ক্যাটাগরি"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            সকল ক্যাটাগরি (৫০)
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat.nameBn}
            </button>
          ))}
        </div>

        {/* Active Category Visual Banner when a category is selected */}
        {activeCategoryObj && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-center">
            <div className="sm:col-span-3 h-28 sm:h-32 bg-slate-100">
              <img
                src={activeCategoryObj.imageUrl}
                alt={activeCategoryObj.nameBn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-9 p-5">
              <p className="text-xs font-mono text-emerald-700 mb-1">
                {activeCategoryObj.nameEn}
              </p>
              <h2 className="text-lg font-bold text-slate-900">{activeCategoryObj.nameBn}</h2>
              <p className="text-sm text-slate-600 mt-1">{activeCategoryObj.descriptionBn}</p>
            </div>
          </div>
        )}
      </section>

      {/* 50 Separate Skills Grid (2-col on mobile, 3-col on desktop matching mobile app rhythm) */}
      <section aria-label="স্কিল তালিকা">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            ধাপে ধাপে স্কিল ক্লাসসমূহ ({filteredSkills.length}টি আলাদা স্কিল)
          </h2>
          {(searchQuery || selectedCategory !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setStatusFilter('all');
              }}
              className="text-xs font-medium text-emerald-700 hover:underline whitespace-nowrap shrink-0"
            >
              ফিল্টার রিসেট করুন
            </button>
          )}
        </div>

        {filteredSkills.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">
              এই ফিল্টারে কোনো স্কিল পাওয়া যায়নি
            </p>
            <p className="text-sm text-slate-600">
              অন্য ক্যাটাগরি নির্বাচন করুন বা সার্চ বক্স পরিষ্কার করে ৫০টি স্কিল দেখুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setStatusFilter('all');
              }}
              className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
            >
              সব ৫০টি স্কিল দেখুন
            </button>
          </div>
        ) : (
          <div
            data-testid="skills-grid"
            className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6"
          >
            {filteredSkills.map((skill) => {
              const cat = categories.find((c) => c.id === skill.categoryId);
              const record = progressMap[skill.id];
              const completedSteps = record?.completedSteps || [];
              const percent = calculateSkillPercent(completedSteps, skill.steps.length);
              const isBookmarked = bookmarks.includes(skill.id);
              const isDone = percent === 100;
              const hasWebLaunch = skill.tools.some((t) => Boolean(t.launchUrl));
              const hasDownload = skill.tools.some((t) => Boolean(t.downloadUrl));

              return (
                <article
                  key={skill.id}
                  data-testid={`skill-card-${skill.id}`}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-emerald-500/70 hover:shadow-sm transition-all"
                >
                  {/* Tailored Visual Header per Skill */}
                  <button
                    type="button"
                    onClick={() => onSelectSkill(skill.id)}
                    aria-label={`${skill.titleBn} — আলাদা স্কিল স্পেসে প্রবেশ করুন`}
                    className="block w-full text-left aspect-[16/10] relative overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <SkillCoverVisual skill={skill} categoryName={cat?.nameBn} />
                  </button>

                  {/* Card Details & Progress */}
                  <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="space-y-0.5 min-w-0">
                          <span className="text-[11px] font-semibold text-emerald-700 block">
                            শুরু করুন
                          </span>
                          <h3 className="text-xs sm:text-base font-bold text-slate-900 leading-snug line-clamp-2">
                            {skill.titleBn}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(skill.id)}
                          aria-label={
                            isBookmarked
                              ? `${skill.titleBn} বুকমার্ক থেকে সরান`
                              : `${skill.titleBn} বুকমার্ক করুন`
                          }
                          className={`p-1.5 rounded-md transition-colors shrink-0 ${
                            isBookmarked
                              ? 'text-emerald-700 bg-emerald-50'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Bookmark
                            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                            fill={isBookmarked ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>

                      <p className="hidden sm:block text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {skill.subtitleBn}
                      </p>

                      {/* Unboxed Metadata */}
                      <div className="space-y-1 pt-0.5 text-[11px] text-slate-500">
                        <p className="flex items-center gap-1 text-slate-700 font-medium truncate">
                          <MonitorSmartphone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span className="truncate">{skill.appName}</span>
                        </p>
                        <p className="hidden sm:flex items-center gap-1 text-[11px] text-slate-500">
                          <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {hasWebLaunch && hasDownload
                              ? 'ব্রাউজার ও ডাউনলোড লিংক'
                              : hasWebLaunch
                                ? 'ব্রাউজারে চালু করুন'
                                : 'অ্যাপ ডাউনলোড'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{skill.appCost}</span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2.5 border-t border-slate-100">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] sm:text-xs">
                          <span className="text-slate-600 flex items-center gap-1 truncate">
                            {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                            {isDone
                              ? 'সম্পন্ন'
                              : `${completedSteps.length}/${skill.steps.length} ধাপ`}
                          </span>
                          <span className="font-mono font-semibold text-slate-800 tabular-nums">
                            {percent}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              isDone ? 'bg-emerald-600' : 'bg-emerald-600'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectSkill(skill.id)}
                        className={`w-full py-2 px-3 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                          isDone
                            ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : completedSteps.length > 0
                              ? 'bg-slate-900 text-white hover:bg-slate-800'
                              : 'bg-slate-100 text-slate-900 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        {isDone
                          ? 'রিভিউ করুন'
                          : completedSteps.length > 0
                            ? 'ক্লাস চালিয়ে যান'
                            : 'স্কিল স্পেসে প্রবেশ'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
