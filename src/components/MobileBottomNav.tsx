import { BarChart3, BookOpen, Home, Shield, User, Wrench } from 'lucide-react';
import type { AppView } from '../types/academy';

interface MobileBottomNavProps {
  activeView: AppView;
  isAdmin: boolean;
  onNavigate: (view: AppView) => void;
}

export function MobileBottomNav({ activeView, isAdmin, onNavigate }: MobileBottomNavProps) {
  const items: { id: AppView; label: string; icon: typeof Home }[] = [
    { id: 'catalog', label: 'হোম', icon: Home },
    { id: 'classroom', label: 'স্কিল', icon: BookOpen },
    { id: 'charts', label: 'চার্ট', icon: BarChart3 },
    { id: 'tools', label: 'অ্যাপ/টুলস', icon: Wrench },
    { id: 'profile', label: 'প্রোফাইল', icon: User },
  ];

  return (
    <nav
      aria-label="মোবাইল অ্যাপ বটম নেভিগেশন"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 px-1 py-1 grid grid-cols-5 items-center no-print"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive =
          activeView === item.id ||
          (item.id === 'profile' &&
            (activeView === 'admin' ||
              activeView === 'dashboard' ||
              activeView === 'certificates'));
        return (
          <button
            key={item.id}
            type="button"
            data-testid={`mobile-nav-${item.id}`}
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg text-[10px] font-medium transition-colors whitespace-nowrap min-h-[44px] ${
              isActive ? 'text-emerald-700 bg-emerald-50/80 font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate max-w-full">{item.label}</span>
            {item.id === 'profile' && isAdmin && (
              <Shield className="w-3 h-3 text-emerald-700 absolute top-1 right-2" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
