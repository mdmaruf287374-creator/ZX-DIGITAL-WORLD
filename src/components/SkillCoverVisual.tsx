import {
  Code2,
  Cpu,
  Film,
  Globe,
  Headphones,
  Megaphone,
  Palette,
  Play,
  ShieldCheck,
  Smartphone,
  Table2,
} from 'lucide-react';
import { useState } from 'react';
import type { CategoryId, SkillItem } from '../types/academy';

interface SkillCoverVisualProps {
  skill: SkillItem;
  categoryName?: string;
  compact?: boolean;
  stepNumber?: number;
  durationLabel?: string;
  showPlayBadge?: boolean;
  className?: string;
}

const CATEGORY_GRADIENT: Record<CategoryId, string> = {
  video: 'from-slate-900 via-emerald-950 to-slate-900',
  design: 'from-slate-900 via-indigo-950 to-slate-900',
  coding: 'from-slate-950 via-teal-950 to-slate-900',
  'mobile-coding': 'from-slate-900 via-cyan-950 to-slate-900',
  marketing: 'from-slate-900 via-amber-950/90 to-slate-900',
  freelancing: 'from-slate-900 via-emerald-950 to-slate-900',
  office: 'from-slate-900 via-sky-950 to-slate-900',
  ai: 'from-slate-950 via-violet-950 to-slate-900',
  audio: 'from-slate-950 via-rose-950/90 to-slate-900',
  'photo-sec': 'from-slate-900 via-zinc-900 to-emerald-950',
};

const CATEGORY_ACCENT: Record<CategoryId, string> = {
  video: 'from-emerald-400 to-teal-300',
  design: 'from-amber-400 to-emerald-400',
  coding: 'from-teal-400 to-cyan-300',
  'mobile-coding': 'from-cyan-400 to-emerald-400',
  marketing: 'from-amber-400 to-orange-400',
  freelancing: 'from-emerald-400 to-amber-300',
  office: 'from-sky-400 to-emerald-400',
  ai: 'from-violet-400 to-emerald-400',
  audio: 'from-rose-400 to-amber-300',
  'photo-sec': 'from-emerald-400 to-amber-400',
};

function CategoryEmblem({ categoryId }: { categoryId: CategoryId }) {
  const iconClass = 'w-3.5 h-3.5 text-emerald-300 shrink-0';
  switch (categoryId) {
    case 'video':
      return <Film className={iconClass} />;
    case 'design':
      return <Palette className={iconClass} />;
    case 'coding':
      return <Code2 className={iconClass} />;
    case 'mobile-coding':
      return <Smartphone className={iconClass} />;
    case 'marketing':
      return <Megaphone className={iconClass} />;
    case 'freelancing':
      return <Globe className={iconClass} />;
    case 'office':
      return <Table2 className={iconClass} />;
    case 'ai':
      return <Cpu className={iconClass} />;
    case 'audio':
      return <Headphones className={iconClass} />;
    case 'photo-sec':
      return <ShieldCheck className={iconClass} />;
    default:
      return <Code2 className={iconClass} />;
  }
}

export function SkillCoverVisual({
  skill,
  categoryName,
  compact = false,
  stepNumber,
  durationLabel,
  showPlayBadge = false,
  className = '',
}: SkillCoverVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const gradient = CATEGORY_GRADIENT[skill.categoryId] || 'from-slate-900 to-emerald-950';
  const accent = CATEGORY_ACCENT[skill.categoryId] || 'from-emerald-400 to-amber-300';
  const paddedNum = String(skill.number).padStart(2, '0');

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${gradient} select-none ${className}`}
    >
      {!imgFailed && (
        <img
          src={skill.coverImageUrl}
          alt={`${skill.titleBn} — ${skill.appName}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}

      {/* Clean Studio Vignette keeping artwork bright and legible */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-slate-950/45" />

      {/* Top Overlay: Crisp Single-Line Skill/Step Badge & Emblem */}
      <div
        className={`absolute inset-x-0 top-0 flex items-center justify-between gap-2 ${
          compact ? 'p-2' : 'p-2.5 sm:p-3.5'
        }`}
      >
        <span className="font-mono text-[11px] font-bold text-white bg-slate-950/80 backdrop-blur-xs border border-white/20 px-2 py-0.5 rounded-md tabular-nums whitespace-nowrap shrink-0">
          {stepNumber ? `ধাপ ${stepNumber}` : `#${paddedNum}`}
        </span>

        {!compact && (
          <div className="inline-flex items-center gap-1.5 bg-slate-950/75 backdrop-blur-xs border border-white/15 px-2 py-1 rounded-md max-w-[62%] shrink-0">
            <CategoryEmblem categoryId={skill.categoryId} />
            <span className="hidden sm:inline text-[11px] font-medium text-slate-100 truncate">
              {skill.appName}
            </span>
          </div>
        )}
      </div>

      {/* Optional Center Studio Play Badge for Video Step Thumbnails */}
      {showPlayBadge && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="w-9 h-9 rounded-full bg-emerald-600/90 border border-white/30 text-white flex items-center justify-center shadow-md">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </span>
        </div>
      )}

      {/* Clean Bottom Accent Bar & Minimal Tag (unobstructed on mobile) */}
      {!compact && (
        <div className="absolute inset-x-0 bottom-0">
          <div className="px-2.5 pb-2 sm:px-3.5 sm:pb-2.5 flex items-center justify-between gap-2">
            <span className="hidden sm:inline text-[11px] font-medium text-emerald-200 truncate">
              {categoryName || skill.levelBn}
            </span>
            <span className="font-mono text-[10px] font-semibold text-white/95 bg-slate-950/70 px-1.5 py-0.5 rounded whitespace-nowrap ml-auto">
              {durationLabel || `${skill.steps.length} ক্লাস`}
            </span>
          </div>
          <div className={`h-1 w-full bg-gradient-to-r ${accent}`} />
        </div>
      )}
    </div>
  );
}
