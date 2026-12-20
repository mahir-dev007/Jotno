import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FileText, Heart, Lock, PhoneCall, Scale, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import {
  MATRI_JOTNO_COMMITMENT,
  POLICY_META,
  PRIVACY_POLICY_SECTIONS,
  type PolicySection,
  USER_ACKNOWLEDGEMENT_PARAGRAPHS,
  USER_POLICY_SECTIONS,
} from '../data/legalPolicies';
import { MobileShell } from '../components/MobileShell';

export const USER_AGREEMENT_VERSION = '1.0-MJ-2026';

const PolicySectionCard: React.FC<{ section: PolicySection }> = ({ section }) => (
  <section id={section.id} className="mj-card rounded-3xl p-5 space-y-3">
    <h2 className="font-sans text-base font-extrabold text-[#240E47]">{section.heading}</h2>

    {section.paragraphs?.map((p, idx) => (
      <p key={idx} className="text-xs sm:text-sm text-gray-700 leading-relaxed">
        {p}
      </p>
    ))}

    {section.bullets && section.bullets.length > 0 && (
      <ul className="space-y-1.5 text-xs sm:text-sm text-gray-700 leading-relaxed pl-1">
        {section.bullets.map((b, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#784BA8] mt-2 shrink-0" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
    )}

    {section.subsections?.map((sub, sIdx) => (
      <div
        key={sIdx}
        className="pt-2 pl-3 border-l-2 border-purple-200 space-y-2"
      >
        <h3 className="font-sans text-sm font-bold text-[#3E1C71]">{sub.title}</h3>
        {sub.paragraphs?.map((p, idx) => (
          <p key={idx} className="text-xs sm:text-sm text-gray-700 leading-relaxed">
            {p}
          </p>
        ))}
        {sub.bullets && sub.bullets.length > 0 && (
          <ul className="space-y-1.5 text-xs sm:text-sm text-gray-700 leading-relaxed pl-1">
            {sub.bullets.map((b, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#784BA8] mt-2 shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
        {sub.closing?.map((c, idx) => (
          <p key={idx} className="text-xs sm:text-sm text-gray-700 font-medium leading-relaxed">
            {c}
          </p>
        ))}
      </div>
    ))}

    {section.closing?.map((c, idx) => (
      <p key={idx} className="text-xs sm:text-sm text-gray-700 font-medium leading-relaxed">
        {c}
      </p>
    ))}
  </section>
);

export const LegalAgreementPage: React.FC<{ defaultTab?: 'privacy' | 'terms' }> = ({
  defaultTab,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useApp();

  const resolveInitialTab = (): 'privacy' | 'terms' => {
    if (defaultTab) return defaultTab;
    const params = new URLSearchParams(location.search);
    if (params.get('tab') === 'terms') return 'terms';
    if (params.get('tab') === 'privacy') return 'privacy';
    if (location.pathname === '/user-policy') return 'terms';
    return 'privacy';
  };

  const [tab, setTab] = useState<'privacy' | 'terms'>(resolveInitialTab);

  useEffect(() => {
    setTab(resolveInitialTab());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname, location.search]);

  const activeSections = tab === 'privacy' ? PRIVACY_POLICY_SECTIONS : USER_POLICY_SECTIONS;

  return (
    <MobileShell
      showBack
      title={t(lang, 'Privacy Policy & User Policy', 'গোপনীয়তা ও ব্যবহারকারী নীতিমালা')}
      maxWidth="medium"
    >
      <div className="px-4 sm:px-6 pt-5 pb-12 space-y-5">
        {/* Document Header */}
        <div className="mj-card rounded-3xl p-5 sm:p-6 space-y-3 border border-purple-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE2FA] text-[#4A2574] text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Document Version: {POLICY_META.version}
            </span>
            <span className="text-[11px] text-gray-500 font-semibold">
              Operating Country: {POLICY_META.country}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#240E47]">
            {tab === 'privacy'
              ? 'MATRI-JOTNO · PRIVACY POLICY'
              : 'MATRI-JOTNO · USER POLICY AND TERMS OF USE'}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-gray-600">
            <p>
              <strong>Effective Date:</strong> {POLICY_META.effectiveDate}
            </p>
            <p>
              <strong>Last Updated:</strong> {POLICY_META.lastUpdated}
            </p>
            <p>
              <strong>Platform:</strong> {POLICY_META.platform}
            </p>
            <p>
              <strong>Contact:</strong> {POLICY_META.contactEmail}
            </p>
          </div>

          {/* Policy Switch Tabs */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTab('privacy')}
              className={`py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                tab === 'privacy'
                  ? 'bg-[#5E2B97] text-white border-[#5E2B97] shadow-sm'
                  : 'bg-purple-50 text-[#3E1C71] border-purple-200 hover:bg-purple-100'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              {t(lang, 'Privacy Policy (19)', 'গোপনীয়তা নীতিমালা (১৯)')}
            </button>
            <button
              type="button"
              onClick={() => setTab('terms')}
              className={`py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                tab === 'terms'
                  ? 'bg-[#5E2B97] text-white border-[#5E2B97] shadow-sm'
                  : 'bg-purple-50 text-[#3E1C71] border-purple-200 hover:bg-purple-100'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              {t(lang, 'User Policy & Terms (23)', 'ব্যবহারকারী নীতিমালা (২৩)')}
            </button>
          </div>
        </div>

        {/* All Sections of Active Policy */}
        <div className="space-y-3.5">
          {activeSections.map((sec) => (
            <PolicySectionCard key={sec.id} section={sec} />
          ))}
        </div>

        {/* USER ACKNOWLEDGEMENT & MATRI-JOTNO COMMITMENT */}
        <div className="mj-card rounded-3xl p-5 sm:p-6 space-y-3 border border-purple-300 bg-gradient-to-br from-white via-[#FAF5FF] to-[#F3E8FF]">
          <h2 className="font-sans text-base font-extrabold text-[#240E47]">
            USER ACKNOWLEDGEMENT
          </h2>
          {USER_ACKNOWLEDGEMENT_PARAGRAPHS.map((p, idx) => (
            <p key={idx} className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              {p}
            </p>
          ))}
          <div className="pt-2 border-t border-purple-200 space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#5E2B97] flex items-center gap-1.5">
              <Heart className="w-4 h-4" />
              Matri-Jotno&apos;s Commitment
            </p>
            <p className="text-xs sm:text-sm text-[#240E47] font-medium leading-relaxed">
              {MATRI_JOTNO_COMMITMENT}
            </p>
            <p className="text-xs font-bold text-[#4A2574] pt-1">
              Matri-Jotno — Supporting Mothers, Strengthening Families.
            </p>
          </div>
        </div>

        {/* Emergency Helplines */}
        <div className="rounded-3xl p-4 bg-[#3E1C71] text-white space-y-2 shadow-mj">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <PhoneCall className="w-4 h-4" />
            {t(lang, 'Emergency Helplines (Bangladesh)', 'জরুরি হেল্পলাইন (বাংলাদেশ)')}
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <a href="tel:999" className="px-3 py-1.5 rounded-full bg-white text-[#240E47]">
              999 National Emergency
            </a>
            <a href="tel:109" className="px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40">
              109 Women &amp; Children Helpline
            </a>
            <a href="tel:+8801779554391" className="px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40">
              Kaan Pete Roi: 01779-554391
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-gray-500 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            Matri-Jotno · Policy v{POLICY_META.version} · {POLICY_META.country}
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mj-btn-primary px-5 py-2.5 rounded-2xl text-xs font-bold"
          >
            {t(lang, 'Go Back', 'ফিরে যান')}
          </button>
        </div>
      </div>
    </MobileShell>
  );
};
