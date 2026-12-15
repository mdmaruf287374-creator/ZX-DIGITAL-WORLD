import { Award, CheckCircle2, Circle, Play } from 'lucide-react';
import { useState } from 'react';
import type { SkillItem, SkillProgressRecord } from '../types/academy';
import { calculateSkillPercent, type OverallProgressStats } from '../utils/academyLogic';

interface DashboardViewProps {
  skills: SkillItem[];
  progressMap: Record<string, SkillProgressRecord>;
  stats: OverallProgressStats;
  onOpenSkill: (skillId: string) => void;
  onOpenCertificates: () => void;
}

export function DashboardView({
  skills,
  progressMap,
  stats,
  onOpenSkill,
  onOpenCertificates,
}: DashboardViewProps) {
  const defaultTab: 'active' | 'completed' | 'all' =
    stats.inProgressSkillsCount > 0
      ? 'active'
      : stats.completedSkillsCount > 0
        ? 'completed'
        : 'all';
  const [tableFilter, setTableFilter] = useState<'active' | 'completed' | 'all'>(defaultTab);

  const tableSkills = skills.filter((skill) => {
    const rec = progressMap[skill.id];
    const pct = calculateSkillPercent(rec?.completedSteps || [], skill.steps.length);
    if (tableFilter === 'active') return pct > 0 && pct < 100;
    if (tableFilter === 'completed') return pct === 100;
    return true;
  });

  const displayedSkills =
    tableFilter === 'active' && tableSkills.length === 0 ? [] : tableSkills;

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            প্রোগ্রেস ট্র্যাকিং ড্যাশবোর্ড
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            ৫০টি স্কিলের প্রতিটি ধাপ (১–৪) কতটুকু সম্পূর্ণ হয়েছে তার পূর্ণাঙ্গ হিসাব।
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCertificates}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Award className="w-4 h-4" />
          অর্জিত সার্টিফিকেট ({stats.earnedCertificatesCount})
        </button>
      </section>

      {/* Top Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="text-xs text-slate-500">সামগ্রিক অগ্রগতি</p>
          <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums">
            {stats.overallPercent}%
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${stats.overallPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">সম্পন্ন ধাপসমূহ</p>
          <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {stats.completedStepsAll}
            <span className="text-base font-normal text-slate-400">/{stats.totalStepsAll}</span>
          </p>
          <p className="text-xs text-slate-500">মোট ২০০টি ভিডিও ধাপ</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">সম্পন্ন স্কিল কোর্স</p>
          <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {stats.completedSkillsCount}
            <span className="text-base font-normal text-slate-400">/{stats.totalSkills}</span>
          </p>
          <p className="text-xs text-slate-500">চলমান: {stats.inProgressSkillsCount}টি</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">অর্জিত সার্টিফিকেট</p>
          <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {stats.earnedCertificatesCount}
          </p>
          <p className="text-xs text-slate-500">প্রতিটি ১০০% সম্পন্ন স্কিলে ১টি</p>
        </div>
      </section>

      {/* Category Breakdown */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">ক্যাটাগরি অনুযায়ী অগ্রগতি (১০টি ট্র্যাক)</h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">৫০টি স্কিল</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {stats.categoryBreakdown.map((cat) => (
            <div key={cat.categoryId} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">{cat.nameBn}</span>
                <span className="font-mono text-slate-600 tabular-nums">
                  {cat.completedSteps}/{cat.totalSteps} ধাপ · {cat.percent}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    cat.percent === 100 ? 'bg-emerald-600' : 'bg-slate-800'
                  }`}
                  style={{ width: `${cat.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Step-by-Step Progress Matrix Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">ধাপ-ভিত্তিক বিস্তারিত প্রোগ্রেস</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              প্রতিটি স্কিলের ধাপ ১, ২, ৩, ৪ কতটুকু সম্পন্ন হয়েছে তা সরাসরি দেখুন।
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(
              [
                { id: 'active', label: `চলমান (${stats.inProgressSkillsCount})` },
                { id: 'completed', label: `সম্পন্ন (${stats.completedSkillsCount})` },
                { id: 'all', label: 'সকল ৫০টি' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTableFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  tableFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {displayedSkills.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900">
              {tableFilter === 'active'
                ? 'এই মুহূর্তে কোনো চলমান স্কিল নেই'
                : 'এখনো কোনো স্কিল ১০০% সম্পন্ন হয়নি'}
            </p>
            <p className="text-xs text-slate-600">
              যেকোনো একটি স্কিল ক্লাসে ঢুকে ধাপ ১ সম্পন্ন করলেই এখানে আপনার প্রোগ্রেস দেখা যাবে।
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenSkill('skill-01')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                স্কিল ০১ শুরু করুন
              </button>
              <button
                type="button"
                onClick={() => setTableFilter('all')}
                className="px-4 py-2 bg-slate-100 text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-200 transition-colors"
              >
                সকল ৫০টি দেখুন
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 w-16">#</th>
                  <th className="py-3 px-4">স্কিল ও নির্ধারিত অ্যাপ</th>
                  <th className="py-3 px-4 text-center">ধাপ ১–৪</th>
                  <th className="py-3 px-4 text-right">সম্পন্ন</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {displayedSkills.map((skill) => {
                  const rec = progressMap[skill.id];
                  const completedSteps = rec?.completedSteps || [];
                  const pct = calculateSkillPercent(completedSteps, skill.steps.length);

                  return (
                    <tr key={skill.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                        {String(skill.number).padStart(2, '0')}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900 text-sm">{skill.titleBn}</p>
                        <p className="text-xs text-slate-500">অ্যাপ: {skill.appName}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          {[1, 2, 3, 4].map((stepNum) => {
                            const done = completedSteps.includes(stepNum);
                            return (
                              <span
                                key={stepNum}
                                title={`ধাপ ${stepNum}: ${done ? 'সম্পন্ন' : 'বাকি'}`}
                                className="inline-flex items-center gap-0.5 text-xs font-mono tabular-nums"
                              >
                                {done ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <Circle className="w-4 h-4 text-slate-300" />
                                )}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-slate-800 tabular-nums">
                        {pct}%
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenSkill(skill.id)}
                          className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-md transition-colors whitespace-nowrap"
                        >
                          ক্লাসে যান
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
