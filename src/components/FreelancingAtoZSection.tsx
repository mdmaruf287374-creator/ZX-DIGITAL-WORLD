import { CheckCircle2, Download, ExternalLink, Laptop, Play } from 'lucide-react';
import { useState } from 'react';
import type { FreelancingAtoZStage } from '../types/academy';

interface FreelancingAtoZSectionProps {
  stages: FreelancingAtoZStage[];
  onOpenSkill: (skillId: string) => void;
}

export function FreelancingAtoZSection({ stages, onOpenSkill }: FreelancingAtoZSectionProps) {
  const [activeStageNum, setActiveStageNum] = useState<number>(stages[0]?.stageNumber || 1);
  const [failedStageImgs, setFailedStageImgs] = useState<Record<number, boolean>>({});

  const activeStage =
    stages.find((s) => s.stageNumber === activeStageNum) || stages[0];

  if (!activeStage) return null;

  return (
    <section
      data-testid="freelancing-atoz-section"
      aria-label="শূন্য থেকে ফ্রিল্যান্সিং A-to-Z রোডম্যাপ"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
    >
      {/* Top Banner Header with 2026-27 Context */}
      <div className="p-6 sm:p-8 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-4 bg-slate-50/60">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-mono font-semibold text-emerald-700">
            ২০২৬–২৭ ক্যারিয়ার ও ফ্রিল্যান্সিং A-to-Z · একদম নতুনদের জন্য
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            কিছুই না জানলেও শূন্য থেকে ফ্রিল্যান্সিং শুরু করে আয় করার পূর্ণাঙ্গ সিস্টেম
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            কীভাবে শুরু করবেন, কোন অ্যাপ ডাউনলোড করবেন এবং কোন ওয়েবসাইটে অ্যাকাউন্ট খুলবেন—সব ৪টি সিরিয়াল ধাপে নিচে সাজানো আছে।
          </p>
        </div>

        {/* Interactive Stage Selector Tabs */}
        <div
          role="tablist"
          aria-label="ফ্রিল্যান্সিং ধাপসমূহ"
          className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto shrink-0"
        >
          {stages.map((stage) => {
            const isSelected = stage.stageNumber === activeStage.stageNumber;
            return (
              <button
                key={stage.stageNumber}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`freelance-stage-tab-${stage.stageNumber}`}
                onClick={() => setActiveStageNum(stage.stageNumber)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                পর্যায় {stage.stageNumber}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Content Split */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Image + Step Summary */}
        <div className="lg:col-span-5 space-y-4">
          <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200 relative">
            {!failedStageImgs[activeStage.stageNumber] ? (
              <img
                src={activeStage.imageUrl}
                alt={activeStage.titleBn}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedStageImgs((prev) => ({
                    ...prev,
                    [activeStage.stageNumber]: true,
                  }))
                }
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-emerald-950 flex items-center justify-center p-6 text-white">
                <span className="font-display font-semibold text-base">{activeStage.titleBn}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent flex items-end p-4">
              <span className="font-mono text-xs font-semibold text-emerald-300">
                {activeStage.labelBn}
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
            <p className="text-xs font-bold text-slate-900">
              এই পর্যায়ে আপনার করণীয় চেকলিস্ট:
            </p>
            <ul className="space-y-2">
              {activeStage.checklistBn.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Guidance + Required Apps Download & Website Launch Cards */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-mono text-emerald-700 font-semibold">
              {activeStage.labelBn}
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">{activeStage.titleBn}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{activeStage.beginnerDescBn}</p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Laptop className="w-4 h-4 text-emerald-700" />
              এই পর্যায়ে প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট (সরাসরি ডাউনলোড বা ব্রাউজারে ঢুকুন):
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {activeStage.apps.map((app) => (
                <div
                  key={app.name}
                  className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-900">{app.name}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{app.purposeBn}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {app.launchUrl && (
                      <a
                        href={app.launchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        ওয়েবসাইটে ঢুকুন
                      </a>
                    )}
                    {app.downloadUrl && (
                      <a
                        href={app.downloadUrl}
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
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenSkill(activeStage.skillId)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              এই পর্যায়ের পূর্ণ বাংলা ভিডিও ক্লাসে যান
            </button>

            <div className="flex items-center gap-2">
              {activeStage.stageNumber > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveStageNum((n) => Math.max(1, n - 1))}
                  className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 rounded-lg"
                >
                  আগের পর্যায়
                </button>
              )}
              {activeStage.stageNumber < stages.length && (
                <button
                  type="button"
                  onClick={() => setActiveStageNum((n) => Math.min(stages.length, n + 1))}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg"
                >
                  পরের পর্যায় →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
