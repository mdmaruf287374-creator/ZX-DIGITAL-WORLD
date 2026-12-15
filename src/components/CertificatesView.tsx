import { Award, Download, Lock, Printer } from 'lucide-react';
import { useState } from 'react';
import type { CertificateRecord, SkillItem } from '../types/academy';
import { generateCertId } from '../utils/academyLogic';

interface CertificatesViewProps {
  certificates: CertificateRecord[];
  skills: SkillItem[];
  recipientName: string;
  initialSkillId?: string | null;
  onOpenSkill: (skillId: string) => void;
}

function downloadCertificatePng(cert: CertificateRecord) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer & inner architectural borders
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 14;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 72, canvas.width - 144, canvas.height - 144);

  // Brand header
  ctx.fillStyle = '#059669';
  ctx.font = 'bold 28px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ZX™ SAILLS-BD-TOP-1 ACADEMY', canvas.width / 2, 165);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 58px Outfit, sans-serif';
  ctx.fillText('CERTIFICATE OF SKILL MASTERY', canvas.width / 2, 250);

  ctx.fillStyle = '#64748B';
  ctx.font = '26px Hind Siliguri, sans-serif';
  ctx.fillText('এই মর্মে প্রত্যয়ন করা যাচ্ছে যে', canvas.width / 2, 340);

  // Recipient name
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 64px Outfit, Hind Siliguri, sans-serif';
  ctx.fillText(cert.recipientName, canvas.width / 2, 445);

  // Divider line under name
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 475);
  ctx.lineTo(1180, 475);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '28px Hind Siliguri, sans-serif';
  ctx.fillText('সফলভাবে ধাপে ধাপে সকল ক্লাস ও প্র্যাকটিস সম্পন্ন করেছেন:', canvas.width / 2, 555);

  // Skill title
  ctx.fillStyle = '#047857';
  ctx.font = 'bold 44px Hind Siliguri, Outfit, sans-serif';
  ctx.fillText(cert.skillTitle, canvas.width / 2, 635);

  ctx.fillStyle = '#334155';
  ctx.font = '26px Outfit, Hind Siliguri, sans-serif';
  ctx.fillText(`Mastered Tool / App: ${cert.appName}`, canvas.width / 2, 705);

  // Footer metadata
  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 24px JetBrains Mono, monospace';
  ctx.fillText(`ID: ${cert.certId}`, 140, 940);
  ctx.fillStyle = '#64748B';
  ctx.font = '22px Outfit, sans-serif';
  ctx.fillText(`Issued: ${issuedDate}`, 140, 980);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 26px Outfit, sans-serif';
  ctx.fillText('ZX™ SAILLS-BD-TOP-1', canvas.width - 140, 940);
  ctx.fillStyle = '#64748B';
  ctx.font = '22px Hind Siliguri, sans-serif';
  ctx.fillText('অফিসিয়াল ভেরিফায়েড সনদ', canvas.width - 140, 980);

  const link = document.createElement('a');
  link.download = `${cert.certId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function CertificatesView({
  certificates,
  skills,
  recipientName,
  initialSkillId,
  onOpenSkill,
}: CertificatesViewProps) {
  const initialSelected =
    certificates.find((c) => c.skillId === initialSkillId) || certificates[0] || null;
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(initialSelected);

  const earnedSkillIds = new Set(certificates.map((c) => c.skillId));
  const lockedSkills = skills.filter((s) => !earnedSkillIds.has(s.id));

  const activeRecipientName = recipientName || 'শিক্ষার্থী';
  const previewCert: CertificateRecord = selectedCert
    ? { ...selectedCert, recipientName: activeRecipientName }
    : {
        certId: generateCertId('skill-01', 'preview'),
        ownerId: 'preview',
        recipientName: activeRecipientName,
        skillId: 'skill-01',
        skillTitle: 'CapCut মোবাইল ও পিসি ভিডিও এডিটিং (নমুনা)',
        appName: 'CapCut (Mobile & Desktop)',
        issuedAt: new Date().toISOString(),
      };

  const isPreviewSample = !selectedCert;

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            ভেরিফায়েড সার্টিফিকেট হল
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            যেকোনো স্কিলের ৪টি ধাপ ১০০% সম্পন্ন করলে স্বয়ংক্রিয়ভাবে আপনার নামে সার্টিফিকেট তৈরি হবে।
          </p>
        </div>
        <div className="font-mono text-sm font-semibold text-slate-800 tabular-nums">
          অর্জিত সনদ: {certificates.length} / {skills.length}
        </div>
      </section>

      {/* Active Certificate Showcase */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <p className="text-xs font-medium text-slate-600">
            {isPreviewSample
              ? 'নমুনা সার্টিফিকেট প্রিভিউ — যেকোনো ১টি স্কিল ১০০% শেষ করলেই আসল সনদ আনলক হবে'
              : `আপনার অর্জিত সনদ: ${previewCert.skillTitle}`}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isPreviewSample}
              onClick={() => downloadCertificatePng(previewCert)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-medium rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              PNG ডাউনলোড
            </button>
            <button
              type="button"
              disabled={isPreviewSample}
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white text-xs font-medium rounded-lg transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              প্রিন্ট / PDF
            </button>
          </div>
        </div>

        {/* Certificate Design Frame */}
        <div className="bg-white border-4 border-slate-900 rounded-xl p-2 print-only-cert">
          <div className="border border-emerald-700 rounded-lg p-8 sm:p-12 text-center space-y-6 bg-white">
            <div className="space-y-2">
              <p className="font-display text-xs sm:text-sm font-bold tracking-widest text-emerald-700 uppercase">
                ZX™ SAILLS-BD-TOP-1 ACADEMY
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900">
                Certificate of Skill Mastery
              </h2>
            </div>

            <div className="space-y-3 py-4">
              <p className="text-sm text-slate-500">এই মর্মে প্রত্যয়ন করা যাচ্ছে যে</p>
              <p className="font-display text-2xl sm:text-4xl font-bold text-slate-900 border-b border-slate-300 inline-block pb-2 px-8">
                {previewCert.recipientName}
              </p>
              <p className="text-sm text-slate-600 pt-2">
                সফলভাবে ধাপে ধাপে সকল ইউটিউব ক্লাস ও প্র্যাকটিস প্রজেক্ট সম্পন্ন করেছেন:
              </p>
              <p className="text-xl sm:text-2xl font-bold text-emerald-800">
                {previewCert.skillTitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">
                ব্যবহৃত সফটওয়্যার / অ্যাপ: <span className="font-semibold">{previewCert.appName}</span>
              </p>
            </div>

            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div>
                <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  Certificate ID: {previewCert.certId}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  প্রদানের তারিখ:{' '}
                  {new Date(previewCert.issuedAt).toLocaleDateString('bn-BD', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="font-display text-sm font-bold text-slate-900">
                  ZX™ SAILLS-BD-TOP-1
                </p>
                <p className="text-xs text-amber-700 font-medium flex items-center gap-1 sm:justify-end">
                  <Award className="w-3.5 h-3.5" />
                  ভেরিফায়েড একাডেমি সিল
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Earned Certificates List */}
      <section className="space-y-4 no-print">
        <h2 className="text-lg font-bold text-slate-900">
          আপনার অর্জিত সার্টিফিকেটসমূহ ({certificates.length}টি)
        </h2>
        {certificates.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900">
              এখনো কোনো সার্টিফিকেট আনলক হয়নি
            </p>
            <p className="text-xs text-slate-600">
              যেকোনো স্কিলের ৪টি ধাপ সম্পন্ন করলেই আপনার প্রথম সার্টিফিকেট এখানে যুক্ত হবে।
            </p>
            <button
              type="button"
              onClick={() => onOpenSkill('skill-01')}
              className="px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition-colors"
            >
              প্রথম স্কিল শুরু করুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {certificates.map((cert) => (
              <div
                key={cert.certId}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                  selectedCert?.certId === cert.certId
                    ? 'border-emerald-600 bg-emerald-50/30'
                    : 'border-slate-200'
                }`}
              >
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] text-emerald-700 tabular-nums">
                    {cert.certId}
                  </p>
                  <h3 className="text-sm font-bold text-slate-900">{cert.skillTitle}</h3>
                  <p className="text-xs text-slate-500">অ্যাপ: {cert.appName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCert(cert)}
                  className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  সার্টিফিকেট দেখুন
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Remaining Skills to Unlock */}
      <section className="space-y-4 no-print">
        <h2 className="text-lg font-bold text-slate-900">
          আরও সার্টিফিকেট অর্জন করুন ({lockedSkills.length}টি বাকি)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {lockedSkills.slice(0, 9).map((skill) => (
            <div
              key={skill.id}
              className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{skill.titleBn}</p>
                <p className="text-[11px] text-slate-500 truncate">{skill.appName}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenSkill(skill.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-lg shrink-0 whitespace-nowrap"
              >
                <Lock className="w-3 h-3" />
                শিখুন
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
