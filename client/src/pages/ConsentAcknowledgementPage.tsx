import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, FileText, ShieldCheck } from 'lucide-react';
import { apiFetch, ApiError } from '../lib/api';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import { MobileShell } from '../components/MobileShell';

export const FOUR_CONSENT_POLICY_VERSION = '1.0-MJ-4C';

const REQUIRED_CONSENTS = [
  {
    key: 'consent1' as const,
    titleEn: 'Consent 1: Voluntary Information Submission',
    titleBn: 'সম্মতি ১: স্বেচ্ছায় তথ্য প্রদান',
    bodyEn:
      'I confirm that I am voluntarily providing my personal information and choosing to use this application for my own intended purposes.',
    bodyBn:
      'আমি নিশ্চিত করছি যে আমি স্বেচ্ছায় আমার ব্যক্তিগত তথ্য প্রদান করছি এবং আমার নিজস্ব উদ্দেশ্যে এই অ্যাপ্লিকেশনটি ব্যবহার করার সিদ্ধান্ত নিয়েছি।',
  },
  {
    key: 'consent2' as const,
    titleEn: 'Consent 2: Information Accuracy',
    titleBn: 'সম্মতি ২: তথ্যের সঠিকতা',
    bodyEn:
      'I confirm that the information I provide is accurate, complete, and truthful to the best of my knowledge. I understand that I am responsible for reviewing the information before submitting it.',
    bodyBn:
      'আমি নিশ্চিত করছি যে আমার প্রদানকৃত তথ্য আমার জানামতে সঠিক, সম্পূর্ণ এবং সত্য। জমা দেওয়ার আগে তথ্য যাচাই করার দায়িত্ব আমার — এটি আমি বুঝতে পারছি।',
  },
  {
    key: 'consent3' as const,
    titleEn: 'Consent 3: Privacy Awareness',
    titleBn: 'সম্মতি ৩: গোপনীয়তা সচেতনতা',
    bodyEn:
      "I understand that my information will be collected and processed according to the application's Privacy Policy.",
    bodyBn:
      'আমি বুঝতে পারছি যে আমার তথ্য অ্যাপ্লিকেশনটির গোপনীয়তা নীতিমালা (Privacy Policy) অনুযায়ী সংগ্রহ ও প্রক্রিয়াকরণ করা হবে।',
  },
  {
    key: 'consent4' as const,
    titleEn: 'Consent 4: Data Usage Agreement',
    titleBn: 'সম্মতি ৪: তথ্য ব্যবহারের চুক্তি',
    bodyEn:
      'I understand that my information will only be used for the purposes explained in the Privacy Policy and that applicable data protection rights and choices will be respected.',
    bodyBn:
      'আমি বুঝতে পারছি যে আমার তথ্য শুধুমাত্র গোপনীয়তা নীতিমালায় বর্ণিত উদ্দেশ্যেই ব্যবহৃত হবে এবং প্রযোজ্য ডেটা সুরক্ষা অধিকার ও পছন্দগুলো সম্মান করা হবে।',
  },
];

export const ConsentAcknowledgementPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, doctorProfile, lang, refreshMe } = useApp();
  const [checks, setChecks] = useState({
    consent1: false,
    consent2: false,
    consent3: false,
    consent4: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const checkedCount = Object.values(checks).filter(Boolean).length;
  const allChecked = checkedCount === 4;

  const toggle = (key: keyof typeof checks) => {
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
    setError('');
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allChecked) {
      setError(
        t(
          lang,
          'Please acknowledge all 4 required consents to continue.',
          'এগিয়ে যেতে অনুগ্রহ করে ৪টি প্রয়োজনীয় সম্মতিতেই টিক দিন।'
        )
      );
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await apiFetch('/api/auth/consents', {
        method: 'POST',
        body: JSON.stringify({
          ...checks,
          policyVersion: FOUR_CONSENT_POLICY_VERSION,
        }),
      });
      await refreshMe().catch(() => {});

      if (user?.role === 'father') {
        navigate('/father/dashboard', { replace: true });
      } else if (user?.role === 'doctor') {
        navigate(
          doctorProfile?.verification_status === 'approved' ? '/doctor/dashboard' : '/doctor/submitted',
          { replace: true }
        );
      } else if (user?.role === 'admin') {
        navigate('/admin/verification', { replace: true });
      } else {
        navigate('/mother/home', { replace: true });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not record consents. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell showBack title="Matri-Jotno · Maternal Wellbeing" maxWidth="narrow">
      <form onSubmit={handleConfirm} className="px-4 sm:px-6 pt-5 pb-12 space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE2FA] text-[#4A2574] text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t(lang, 'Clinician-Recommended Consent', 'চিকিৎসক-প্রস্তাবিত সম্মতিপত্র')}
          </div>
          <h1 className="font-sans text-xl sm:text-2xl font-extrabold text-[#240E47] pt-1">
            {t(lang, 'Required Acknowledgements', 'প্রয়োজনীয় স্বীকৃতি ও সম্মতি')}
          </h1>
          <p className="text-xs text-gray-600 leading-relaxed">
            {t(
              lang,
              'Please review and confirm each acknowledgement below before entering your Matri-Jotno space.',
              'মাতৃ যত্নে প্রবেশ করার আগে নিচের প্রতিটি সম্মতি পড়ে নিশ্চিত করুন।'
            )}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* Four Pastel Lavender Consent Cards matching clinical consultation mockup */}
        <div className="space-y-3">
          {REQUIRED_CONSENTS.map((item) => {
            const isChecked = checks[item.key];
            return (
              <button
                key={item.key}
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => toggle(item.key)}
                className={`w-full text-left rounded-3xl p-4 sm:p-5 border transition flex items-start gap-3.5 ${
                  isChecked
                    ? 'bg-[#EFE3FB] border-[#6A3AA8] shadow-sm'
                    : 'bg-[#F5EEFD]/90 border-[#D8C4F0] hover:border-[#8C61C6]'
                }`}
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                    isChecked
                      ? 'bg-[#5E2B97] border-[#5E2B97] text-white'
                      : 'bg-white border-[#8C61C6]'
                  }`}
                >
                  {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                </span>
                <div className="space-y-1.5 min-w-0">
                  <p className="font-sans text-sm font-extrabold text-[#240E47] leading-snug">
                    {lang === 'bn' ? item.titleBn : item.titleEn}
                  </p>
                  <p className="text-xs sm:text-[13px] text-gray-700 leading-relaxed">
                    {lang === 'bn' ? item.bodyBn : item.bodyEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Policy Document Links matching mockup */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => navigate('/privacy-policy')}
            className="w-full rounded-2xl px-4 py-3.5 bg-white/95 hover:bg-purple-50 border border-purple-200/90 flex items-center gap-2.5 text-left shadow-sm transition"
          >
            <FileText className="w-4 h-4 text-[#5E2B97] shrink-0" />
            <span className="text-sm font-bold text-[#3E1C71] underline underline-offset-2">
              {t(lang, 'Privacy Policy', 'গোপনীয়তা নীতিমালা (Privacy Policy)')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/user-policy')}
            className="w-full rounded-2xl px-4 py-3.5 bg-white/95 hover:bg-purple-50 border border-purple-200/90 flex items-center gap-2.5 text-left shadow-sm transition"
          >
            <FileText className="w-4 h-4 text-[#5E2B97] shrink-0" />
            <span className="text-sm font-bold text-[#3E1C71] underline underline-offset-2">
              {t(lang, 'User Policy & Terms of Use', 'ব্যবহারকারী নীতিমালা ও শর্তাবলি')}
            </span>
          </button>
        </div>

        {/* Submit Button */}
        <div className="pt-2 space-y-2">
          <button
            type="submit"
            disabled={!allChecked || submitting}
            className="w-full mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-45"
          >
            {submitting
              ? t(lang, 'Saving acknowledgements...', 'সম্মতি সংরক্ষণ হচ্ছে...')
              : t(lang, 'Accept & Continue', 'সম্মত হোন ও এগিয়ে যান')}
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-center text-[11px] text-gray-500">
            {t(lang, `${checkedCount} of 4 required consents acknowledged`, `${checkedCount} / ৪টি প্রয়োজনীয় সম্মতি নির্বাচিত হয়েছে`)}
          </p>
        </div>
      </form>
    </MobileShell>
  );
};
