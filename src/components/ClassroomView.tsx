import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  Globe,
  ListVideo,
  MonitorSmartphone,
  PlayCircle,
  Save,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SkillCategory, SkillItem, SkillProgressRecord } from '../types/academy';
import { calculateSkillPercent } from '../utils/academyLogic';
import { CleanVideoPlayer } from './CleanVideoPlayer';
import { SkillCoverVisual } from './SkillCoverVisual';
import { TradingChartWorkspace } from './TradingChartWorkspace';

interface ClassroomViewProps {
  skill: SkillItem;
  category?: SkillCategory;
  progress?: SkillProgressRecord;
  onBack: () => void;
  onToggleStep: (skillId: string, stepNumber: number) => void;
  onSaveCustomVideo?: (skillId: string, stepNumber: number, youtubeId: string) => void;
  onSaveNote: (skillId: string, note: string) => void;
  onOpenCertificate: (skill: SkillItem) => void;
  onOpenToolsHub?: () => void;
}

function PlaylistThumb({
  skill,
  stepNumber,
  durationLabel,
  isCurrent,
}: {
  skill: SkillItem;
  stepNumber: number;
  durationLabel: string;
  isCurrent: boolean;
}) {
  return (
    <div className="relative w-28 sm:w-32 aspect-video rounded-lg overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
      <SkillCoverVisual
        skill={skill}
        compact
        stepNumber={stepNumber}
        durationLabel={durationLabel}
        showPlayBadge
      />
      {isCurrent && (
        <span className="absolute bottom-1.5 right-1.5 font-mono text-[10px] font-semibold text-white bg-emerald-600 px-1.5 py-0.5 rounded shadow-xs pointer-events-none">
          সক্রিয়
        </span>
      )}
    </div>
  );
}

export function ClassroomView({
  skill,
  category,
  progress,
  onBack,
  onToggleStep,
  onSaveNote,
  onOpenCertificate,
  onOpenToolsHub,
}: ClassroomViewProps) {
  const [activeStepNum, setActiveStepNum] = useState<number>(1);
  const [noteInput, setNoteInput] = useState(progress?.note || '');
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    setActiveStepNum(1);
    setNoteInput(progress?.note || '');
  }, [skill.id]);

  useEffect(() => {
    setNoteInput(progress?.note || '');
  }, [progress?.note]);

  const completedSteps = progress?.completedSteps || [];
  const percent = calculateSkillPercent(completedSteps, skill.steps.length);
  const isSkillComplete = percent === 100;

  const activeStep =
    skill.steps.find((s) => s.stepNumber === activeStepNum) || skill.steps[0];
  const isStepDone = completedSteps.includes(activeStep.stepNumber);

  const customVid = progress?.customVideoIds?.[String(activeStep.stepNumber)];
  const activeVideoId = customVid || activeStep.youtubeId;

  const handleMarkAndNext = () => {
    onToggleStep(skill.id, activeStep.stepNumber);
    if (!isStepDone && activeStep.stepNumber < skill.steps.length) {
      setActiveStepNum(activeStep.stepNumber + 1);
    }
  };

  const handleNoteSave = () => {
    onSaveNote(skill.id, noteInput);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2500);
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Dedicated Skill Workspace Header with Skill-Specific Visual */}
      <section
        aria-label="নির্বাচিত স্কিল ওয়ার্কস্পেস"
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              ৫০টি স্কিল
            </button>
            <div className="w-28 aspect-[16/10] rounded-lg overflow-hidden shrink-0 hidden sm:block border border-slate-200">
              <SkillCoverVisual skill={skill} compact />
            </div>
          </div>

          <div className="min-w-0 space-y-1">
            <p className="text-xs font-mono text-emerald-700 truncate">
              স্কিল স্পেস #{String(skill.number).padStart(2, '0')} · {category?.nameBn} · {skill.levelBn}
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              {skill.titleBn}
            </h1>
            <p className="text-xs text-slate-600 line-clamp-1">{skill.subtitleBn}</p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
          <div className="sm:text-right">
            <p className="text-xs text-slate-500">ক্লাস অগ্রগতি</p>
            <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
              {completedSteps.length}/{skill.steps.length} ধাপ · {percent}%
            </p>
          </div>
          {isSkillComplete && (
            <button
              type="button"
              onClick={() => onOpenCertificate(skill)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Award className="w-4 h-4" />
              সার্টিফিকেট নিন
            </button>
          )}
        </div>
      </section>

      {/* Interactive Real Candlestick Trading Chart Lab inside Trading Classroom (Skill #50) */}
      {skill.id === 'skill-50' && <TradingChartWorkspace />}

      {/* Main 2-Zone Dedicated Skill Space */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone (65%): Clean Academy Video Player (Zero YouTube Branding/Links) + Sequential Playlist + Notes */}
        <section className="lg:col-span-8 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <CleanVideoPlayer
              videoId={activeVideoId}
              skill={skill}
              step={activeStep}
              totalSteps={skill.steps.length}
              categoryName={category?.nameBn}
              hasNextStep={activeStep.stepNumber < skill.steps.length}
              onGoNextStep={() =>
                setActiveStepNum((n) => Math.min(skill.steps.length, n + 1))
              }
            />

            {/* Sequential Video Quick Step Bar */}
            <div className="bg-slate-900 text-slate-200 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                {skill.steps.map((step) => {
                  const isCurrent = step.stepNumber === activeStep.stepNumber;
                  const done = completedSteps.includes(step.stepNumber);
                  return (
                    <button
                      key={step.stepNumber}
                      type="button"
                      onClick={() => setActiveStepNum(step.stepNumber)}
                      className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-mono transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                        isCurrent
                          ? 'bg-emerald-600 text-white font-semibold'
                          : done
                            ? 'bg-slate-800 text-emerald-300 hover:bg-slate-700'
                            : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {done && <CheckCircle2 className="w-3 h-3" />}
                      ধাপ {step.stepNumber}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={activeStep.stepNumber <= 1}
                  onClick={() => setActiveStepNum((n) => Math.max(1, n - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs disabled:opacity-40 whitespace-nowrap"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  আগের
                </button>
                <button
                  type="button"
                  disabled={activeStep.stepNumber >= skill.steps.length}
                  onClick={() =>
                    setActiveStepNum((n) => Math.min(skill.steps.length, n + 1))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs disabled:opacity-40 whitespace-nowrap"
                >
                  পরের
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Clean Step Metadata (Zero External Channel Names or Links) */}
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-emerald-700">
                  ধাপ {activeStep.stepNumber} / {skill.steps.length} · সময়: {activeStep.durationLabel} · অ্যাপ: {skill.appName}
                </p>
                <h2 className="text-xl font-bold text-slate-900">{activeStep.titleBn}</h2>
              </div>

              <hr className="border-slate-100" />

              {/* Step Explanation & App Action Guide */}
              <div className="space-y-4">
                <p className="text-sm text-slate-700 leading-relaxed">{activeStep.summaryBn}</p>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-900">
                    এই ধাপে {skill.appName} অ্যাপে আপনার করণীয়:
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {activeStep.appActionBn}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-800">ধাপের প্র্যাকটিস চেকলিস্ট:</p>
                  <ul className="space-y-1.5">
                    {activeStep.checklistBn.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                        <span className="font-mono text-xs text-emerald-700 mt-0.5">
                          0{idx + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Footer */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleMarkAndNext}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isStepDone
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isStepDone
                    ? 'সম্পন্ন হয়েছে (বাতিল করতে ক্লিক করুন)'
                    : activeStep.stepNumber < skill.steps.length
                      ? 'ধাপটি সম্পন্ন করে পরের ধাপে যান'
                      : 'চূড়ান্ত ধাপ সম্পন্ন করুন'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeStep.stepNumber <= 1}
                    onClick={() => setActiveStepNum((n) => Math.max(1, n - 1))}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap"
                  >
                    আগের ধাপ
                  </button>
                  <button
                    type="button"
                    disabled={activeStep.stepNumber >= skill.steps.length}
                    onClick={() =>
                      setActiveStepNum((n) => Math.min(skill.steps.length, n + 1))
                    }
                    className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap"
                  >
                    পরের ধাপ
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sequential Video Series Playlist (All 4 Videos for this Skill in Order) */}
          <section
            aria-label="সিরিয়াল ভিডিও প্লেলিস্ট"
            data-testid="sequential-playlist"
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ListVideo className="w-4 h-4 text-emerald-700 shrink-0" />
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  এই স্কিলের সিরিয়ালে সব ভিডিও (ধাপ ১ — {skill.steps.length})
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                সিরিয়াল অনুযায়ী যেকোনো ভিডিওতে ক্লিক করে দেখুন
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {skill.steps.map((step) => {
                const done = completedSteps.includes(step.stepNumber);
                const isCurrent = step.stepNumber === activeStep.stepNumber;
                return (
                  <button
                    key={step.stepNumber}
                    type="button"
                    onClick={() => setActiveStepNum(step.stepNumber)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center gap-3.5 ${
                      isCurrent
                        ? 'bg-emerald-50/70 border-emerald-600'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <PlaylistThumb
                      skill={skill}
                      stepNumber={step.stepNumber}
                      durationLabel={step.durationLabel}
                      isCurrent={isCurrent}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {step.titleBn}
                        </p>
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 truncate">{step.summaryBn}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        ধাপ {step.stepNumber} · সময়: {step.durationLabel} ·{' '}
                        {done ? 'সম্পন্ন' : isCurrent ? 'এখন চলছে' : 'অপেক্ষমাণ'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Personal Skill Notes */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="skill-note-textarea" className="text-sm font-bold text-slate-900">
                আপনার ক্লাস নোট ({skill.titleBn})
              </label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {noteInput.length}/600
              </span>
            </div>
            <textarea
              id="skill-note-textarea"
              rows={3}
              maxLength={600}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="ভিডিও থেকে শেখা গুরুত্বপূর্ণ শর্টকাট বা প্র্যাকটিস নোট এখানে লিখে রাখুন..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-emerald-700">
                {noteSaved ? 'নোট সংরক্ষণ করা হয়েছে' : ''}
              </span>
              <button
                type="button"
                onClick={handleNoteSave}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                নোট সেভ করুন
              </button>
            </div>
          </div>
        </section>

        {/* Right Zone (35%): Official App & Website Hub (Launch / Download) + Syllabus + Certificate */}
        <aside className="lg:col-span-4 space-y-5">
          {/* App & Website Launch / Download Hub */}
          <section
            aria-label="প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট"
            data-testid="skill-tools-hub"
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 text-slate-900">
              <div className="flex items-center gap-2 min-w-0">
                <MonitorSmartphone className="w-4 h-4 text-emerald-700 shrink-0" />
                <h2 className="text-sm font-bold truncate">এই স্কিলের প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট</h2>
              </div>
              {onOpenToolsHub && (
                <button
                  type="button"
                  onClick={onOpenToolsHub}
                  className="text-[11px] font-semibold text-emerald-700 hover:underline whitespace-nowrap shrink-0"
                >
                  সব অ্যাপ →
                </button>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1">
              <p className="font-display text-base font-bold text-slate-900">
                {skill.appName}
              </p>
              <p className="text-xs text-slate-600">
                {skill.appPlatform} · {skill.appCost} · আনুমানিক {skill.estimatedHours} ঘণ্টা
              </p>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">{skill.appSetupGuideBn}</p>

            <div className="space-y-3 pt-1">
              {skill.tools.map((tool) => (
                <div
                  key={tool.name}
                  className="border border-slate-200 rounded-lg p-3.5 space-y-2.5 bg-white"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">{tool.name}</h3>
                      <span className="text-[11px] font-mono text-slate-500">
                        {tool.platformLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{tool.roleBn}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {tool.launchUrl && (
                      <a
                        href={tool.launchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        ব্রাউজারে চালু করুন
                      </a>
                    )}
                    {tool.downloadUrl && (
                      <a
                        href={tool.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        অ্যাপ ডাউনলোড
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Compact Progress & Step Jump Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">ধাপ প্রোগ্রেস ট্র্যাকার</h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {percent}% সম্পন্ন
              </span>
            </div>

            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-200"
                style={{ width: `${percent}%` }}
              />
            </div>

            <div className="space-y-1.5" role="list">
              {skill.steps.map((step) => {
                const done = completedSteps.includes(step.stepNumber);
                const isCurrent = step.stepNumber === activeStep.stepNumber;
                return (
                  <button
                    key={step.stepNumber}
                    type="button"
                    onClick={() => setActiveStepNum(step.stepNumber)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-emerald-50/70 border-emerald-600'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-xs font-medium text-slate-900 truncate">
                      {step.stepNumber}. {step.titleBn}
                    </span>
                    <span className="shrink-0">
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : isCurrent ? (
                        <PlayCircle className="w-4 h-4 text-slate-900" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Certificate Unlock Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-700" />
              <h2 className="text-sm font-bold text-slate-900">ভেরিফায়েড সার্টিফিকেট</h2>
            </div>
            {isSkillComplete ? (
              <div className="space-y-3">
                <p className="text-xs text-emerald-800 leading-relaxed">
                  অভিনন্দন! আপনি {skill.titleBn} স্কিলের সবগুলো ধাপ সম্পন্ন করেছেন। এখনই আপনার সার্টিফিকেট সংগ্রহ করুন।
                </p>
                <button
                  type="button"
                  onClick={() => onOpenCertificate(skill)}
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  সার্টিফিকেট দেখুন ও ডাউনলোড করুন
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                সবগুলো {skill.steps.length}টি ধাপ সম্পন্ন করলে স্বয়ংক্রিয়ভাবে আপনার নামে{' '}
                <span className="font-semibold text-slate-800">ZX™ SAILLS-BD-TOP-1</span>{' '}
                সার্টিফিকেট আনলক হবে।
              </p>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
