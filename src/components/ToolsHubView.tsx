import {
  CheckCircle2,
  Download,
  ExternalLink,
  Lightbulb,
  Search,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { SkillItem } from '../types/academy';

interface ToolsHubViewProps {
  skills: SkillItem[];
  onOpenSkill: (skillId: string) => void;
}

interface AggregatedToolItem {
  key: string;
  name: string;
  roleBn: string;
  platformLabel: string;
  launchUrl?: string;
  downloadUrl?: string;
  isFree: boolean;
  skillIds: string[];
  skillNumbers: number[];
  primaryCategoryLabel: string;
  tipsBn: string;
}

export function ToolsHubView({ skills, onOpenSkill }: ToolsHubViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [toolFilter, setToolFilter] = useState<'all' | 'download' | 'web' | 'free'>('all');

  const aggregatedTools = useMemo(() => {
    const map = new Map<string, AggregatedToolItem>();

    for (const skill of skills) {
      const isFree = skill.appCost === 'ফ্রি' || skill.appCost === 'ফ্রি / প্রো';
      for (const tool of skill.tools) {
        const key = tool.name.trim().toLowerCase();
        const existing = map.get(key);
        if (existing) {
          if (!existing.skillIds.includes(skill.id)) {
            existing.skillIds.push(skill.id);
            existing.skillNumbers.push(skill.number);
          }
          if (!existing.launchUrl && tool.launchUrl) existing.launchUrl = tool.launchUrl;
          if (!existing.downloadUrl && tool.downloadUrl) existing.downloadUrl = tool.downloadUrl;
        } else {
          map.set(key, {
            key,
            name: tool.name,
            roleBn: tool.roleBn,
            platformLabel: tool.platformLabel,
            launchUrl: tool.launchUrl,
            downloadUrl: tool.downloadUrl,
            isFree,
            skillIds: [skill.id],
            skillNumbers: [skill.number],
            primaryCategoryLabel: skill.titleBn,
            tipsBn: skill.appSetupGuideBn,
          });
        }
      }
    }

    return Array.from(map.values());
  }, [skills]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return aggregatedTools.filter((item) => {
      if (toolFilter === 'download' && !item.downloadUrl) return false;
      if (toolFilter === 'web' && !item.launchUrl) return false;
      if (toolFilter === 'free' && !item.isFree) return false;

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.roleBn.toLowerCase().includes(q) ||
        item.primaryCategoryLabel.toLowerCase().includes(q)
      );
    });
  }, [aggregatedTools, searchQuery, toolFilter]);

  return (
    <main data-testid="tools-hub-view" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Deep Emerald Header */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white rounded-2xl p-6 sm:p-8 space-y-3">
        <p className="text-xs font-mono text-emerald-300 font-semibold flex items-center gap-1.5">
          <Wrench className="w-3.5 h-3.5" />
          সব ৫০টি স্কিলের টুলবক্স · সম্পূর্ণ পরিচয় ও ডাউনলোড
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">
          প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট হাব ({aggregatedTools.length}+ টুলস)
        </h1>
        <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
          প্রতিটি স্কিল ও ফ্রিল্যান্সিংয়ের জন্য কোন অ্যাপ লাগবে, কী কাজ করে এবং ব্যবহারের নিয়ম নিচে সাজানো আছে — এক ক্লিকেই অফিশিয়াল ওয়েবসাইটে যান বা অ্যাপ ডাউনলোড করুন।
        </p>
      </section>

      {/* Search & Filter Controls */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="tools-hub-search" className="sr-only">
              অ্যাপ বা ওয়েবসাইট খুঁজুন
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="tools-hub-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="অ্যাপ খুঁজুন (TradingView, CapCut, Fiverr, Canva, Figma)..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
            {(
              [
                { id: 'all', label: `সব (${aggregatedTools.length})` },
                { id: 'download', label: 'অ্যাপ ডাউনলোড' },
                { id: 'web', label: 'ওয়েবসাইট' },
                { id: 'free', label: '১০০% ফ্রি / ফ্রি ট্রায়াল' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setToolFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  toolFilter === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Rich Tool Cards Grid */}
      {filteredTools.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-bold text-slate-900">কোনো অ্যাপ বা ওয়েবসাইট পাওয়া যায়নি</p>
          <p className="text-xs text-slate-600">অন্য কীওয়ার্ড দিয়ে খুঁজুন বা ফিল্টার রিসেট করুন।</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTools.map((tool) => (
            <article
              key={tool.key}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">{tool.name}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      প্ল্যাটফর্ম: {tool.platformLabel} · {tool.isFree ? 'ফ্রি ব্যবহারযোগ্য' : 'প্রো / ট্রায়াল'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSkill(tool.skillIds[0])}
                    className="text-xs font-mono font-semibold text-emerald-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    স্কিল #{String(tool.skillNumbers[0]).padStart(2, '0')} →
                  </button>
                </div>

                {/* Role & Uses Box */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <p className="text-[11px] font-bold text-slate-700">পরিচয় ও মূল কাজ:</p>
                  <p className="text-xs sm:text-sm text-slate-800 font-medium">{tool.roleBn}</p>
                  <div className="flex items-start gap-2 text-xs text-slate-600 pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>সম্পর্কিত কোর্স: {tool.primaryCategoryLabel}</span>
                  </div>
                </div>

                {/* Setup Tip */}
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-950">
                  <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <span className="font-semibold">ব্যবহারের টিপস: </span>
                    {tool.tipsBn}
                  </p>
                </div>
              </div>

              {/* Direct Download & Launch Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                {tool.downloadUrl && (
                  <a
                    href={tool.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    অ্যাপ ডাউনলোড
                  </a>
                )}
                {tool.launchUrl && (
                  <a
                    href={tool.launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4" />
                    ওয়েবসাইটে যান
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
