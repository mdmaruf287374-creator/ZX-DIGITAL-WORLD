import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { AppView } from '../types/academy';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isSignedIn: boolean;
  onPrimaryAction: () => void;
  authBusy: boolean;
}

const DESKTOP_NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'catalog', label: 'হোম' },
  { id: 'classroom', label: '৫০টি স্কিল' },
  { id: 'charts', label: 'রিয়েল চার্ট' },
  { id: 'tools', label: 'অ্যাপ/টুলস' },
  { id: 'profile', label: 'প্রোফাইল' },
];

const MOBILE_DRAWER_ITEMS: { id: AppView; label: string }[] = [
  { id: 'catalog', label: 'হোম ও ৫০টি স্কিল' },
  { id: 'charts', label: 'রিয়েল ট্রেডিং চার্ট ও ক্যান্ডেল গাইড' },
  { id: 'tools', label: 'প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট হাব' },
  { id: 'dashboard', label: 'প্রোগ্রেস ড্যাশবোর্ড' },
  { id: 'certificates', label: 'সার্টিফিকেট' },
  { id: 'profile', label: 'প্রোফাইল ও অ্যাডমিন' },
];

export function Header({
  activeView,
  onNavigate,
  isSignedIn,
  onPrimaryAction,
  authBusy,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigate('catalog');
            setMobileOpen(false);
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded"
        >
          ZX™ SAILLS-BD-TOP-1
        </button>

        {/* Zone 2: 5 Clean Single-line Nav Links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="প্রধান নেভিগেশন">
          {DESKTOP_NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id ||
              (activeView === 'admin' && item.id === 'profile');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  isActive
                    ? 'border-emerald-600 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            disabled={authBusy}
            onClick={onPrimaryAction}
            className="px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            {authBusy
              ? 'সংযুক্ত হচ্ছে...'
              : isSignedIn
                ? 'ক্লাসরুম'
                : 'Google লগইন'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
          aria-label="মোবাইল নেভিগেশন"
        >
          {MOBILE_DRAWER_ITEMS.map((item) => {
            const isActive =
              activeView === item.id ||
              (activeView === 'admin' && item.id === 'profile');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
