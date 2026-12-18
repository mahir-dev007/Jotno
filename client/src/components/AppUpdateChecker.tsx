import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  APP_VERSION,
  APP_VERSION_CODE,
  type AppVersionManifest,
  DEFAULT_APK_URL,
  DEFAULT_RELEASE_PAGE,
  fetchLatestAppVersion,
  hasNewerUpdate,
  isNativeMobileApp,
} from '../lib/appVersion';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';

const DISMISS_KEY = 'mj_dismissed_update_version';

function triggerApkDownload(url: string) {
  // Opening via window.open(_system / _blank) launches Android's native Download Manager & Package Installer cleanly
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (!win) {
    window.location.href = url;
  }
}

export const AppUpdateBanner: React.FC = () => {
  const { lang } = useApp();
  const [manifest, setManifest] = useState<AppVersionManifest | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchLatestAppVersion()
      .then((data) => {
        if (!active) return;
        const alreadyDismissed = sessionStorage.getItem(DISMISS_KEY) === data.latestVersion;
        if (hasNewerUpdate(data) && !alreadyDismissed) {
          setManifest(data);
        }
      })
      .catch(() => {
        // Silent fail on background check
      });
    return () => {
      active = false;
    };
  }, []);

  if (!manifest || dismissed) return null;

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, manifest.latestVersion);
    setDismissed(true);
  };

  return (
    <div className="mx-4 sm:mx-6 mt-3 rounded-2xl p-3.5 bg-gradient-to-r from-[#5E2B97] to-[#7C3AED] text-white shadow-mj flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-2.5 flex-1 min-w-[200px]">
        <Sparkles className="w-5 h-5 text-amber-200 shrink-0 mt-0.5" />
        <div className="text-xs">
          <p className="font-bold">
            {t(
              lang,
              `New Jotno Update Ready (v${manifest.latestVersion})`,
              `নতুন যত্ন আপডেট পাওয়া গেছে (v${manifest.latestVersion})`
            )}
          </p>
          <p className="text-purple-100 mt-0.5 line-clamp-2">
            {lang === 'bn' ? manifest.releaseNotesBn : manifest.releaseNotesEn}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (isNativeMobileApp()) {
              triggerApkDownload(manifest.apkUrl || DEFAULT_APK_URL);
            } else {
              window.location.reload();
            }
          }}
          className="px-3.5 py-1.5 rounded-full bg-white text-[#240E47] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm hover:bg-purple-50 transition"
        >
          <Download className="w-3.5 h-3.5" />
          {isNativeMobileApp()
            ? t(lang, 'Download & Install', 'ডাউনলোড ও ইনস্টল')
            : t(lang, 'Update Now', 'এখনই আপডেট করুন')}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss update banner"
          className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const AppUpdateCard: React.FC = () => {
  const { lang } = useApp();
  const isNative = isNativeMobileApp();
  const [checking, setChecking] = useState(false);
  const [manifest, setManifest] = useState<AppVersionManifest | null>(null);
  const [error, setError] = useState('');
  const [downloadingNotice, setDownloadingNotice] = useState(false);

  const checkNow = async () => {
    setChecking(true);
    setError('');
    try {
      const data = await fetchLatestAppVersion();
      setManifest(data);
    } catch {
      setError(
        t(
          lang,
          'Could not reach update server. Check your internet connection and try again.',
          'আপডেট সার্ভারের সাথে সংযোগ করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
        )
      );
    } finally {
      setChecking(false);
    }
  };

  const updateAvailable = manifest ? hasNewerUpdate(manifest) : false;
  const apkUrl = manifest?.apkUrl || DEFAULT_APK_URL;
  const releaseUrl = manifest?.releasePageUrl || DEFAULT_RELEASE_PAGE;

  return (
    <div className="mj-card rounded-3xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#240E47]">
              {t(lang, 'App Updates & Android APK', 'অ্যাপ আপডেট ও অ্যান্ড্রয়েড APK')}
            </p>
            <p className="text-[11px] text-gray-500">
              {t(
                lang,
                `Installed: v${APP_VERSION} (Build ${APP_VERSION_CODE}) · ${isNative ? 'Android App' : 'Web App'}`,
                `বর্তমান সংস্করণ: v${APP_VERSION} (বিল্ড ${APP_VERSION_CODE}) · ${isNative ? 'অ্যান্ড্রয়েড অ্যাপ' : 'ওয়েব অ্যাপ'}`
              )}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-purple-100 text-[#5E2B97] text-[10px] font-bold shrink-0">
          v{APP_VERSION}
        </span>
      </div>

      {/* Live Check Status */}
      {error && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      {manifest && (
        <div
          className={`p-3 rounded-2xl border text-xs space-y-1.5 ${
            updateAvailable
              ? 'bg-purple-50 border-purple-200'
              : 'bg-emerald-50 border-emerald-200'
          }`}
        >
          <p
            className={`font-bold flex items-center gap-1.5 ${
              updateAvailable ? 'text-[#3E1C71]' : 'text-emerald-800'
            }`}
          >
            {updateAvailable ? (
              <>
                <Sparkles className="w-4 h-4 text-[#5E2B97]" />
                {t(
                  lang,
                  `New version v${manifest.latestVersion} is available!`,
                  `নতুন সংস্করণ v${manifest.latestVersion} পাওয়া গেছে!`
                )}
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {t(
                  lang,
                  `You're up to date (v${manifest.latestVersion})`,
                  `আপনি সর্বশেষ সংস্করণে আছেন (v${manifest.latestVersion})`
                )}
              </>
            )}
          </p>
          <p className="text-[11px] text-gray-600 leading-relaxed">
            {lang === 'bn' ? manifest.releaseNotesBn : manifest.releaseNotesEn}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          disabled={checking}
          onClick={checkNow}
          className="py-2.5 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-bold text-[#3E1C71] inline-flex items-center justify-center gap-1.5 transition disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
          {checking
            ? t(lang, 'Checking...', 'যাচাই হচ্ছে...')
            : t(lang, 'Check for Updates', 'আপডেট চেক করুন')}
        </button>

        <button
          type="button"
          onClick={() => {
            setDownloadingNotice(true);
            triggerApkDownload(apkUrl);
          }}
          className="py-2.5 px-3 rounded-xl mj-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          {isNative
            ? t(lang, 'Download & Install Update', 'আপডেট ডাউনলোড ও ইনস্টল')
            : t(lang, 'Download Android APK', 'অ্যান্ড্রয়েড APK ডাউনলোড')}
        </button>
      </div>

      {!isNative && (
        <div className="flex items-center justify-between gap-2 text-[11px] pt-0.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="font-semibold text-[#5E2B97] hover:underline inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            {t(lang, 'Refresh Web App', 'ওয়েব অ্যাপ রিফ্রেশ করুন')}
          </button>
          <a
            href={releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gray-500 hover:text-[#5E2B97] inline-flex items-center gap-1"
          >
            {t(lang, 'Release Notes', 'রিলিজ নোটস')} <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {downloadingNotice && (
        <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-[11px] text-gray-600 space-y-1">
          <p className="font-bold text-[#3E1C71]">
            {t(lang, 'Installing your Android update:', 'অ্যান্ড্রয়েড আপডেট ইনস্টল করার ধাপ:')}
          </p>
          <ol className="list-decimal pl-4 space-y-0.5">
            <li>{t(lang, 'Wait for Jotno-Android.apk to finish downloading.', 'Jotno-Android.apk ডাউনলোড শেষ হওয়া পর্যন্ত অপেক্ষা করুন।')}</li>
            <li>{t(lang, 'Tap the downloaded file in your notification bar.', 'নোটিফিকেশন বার থেকে ডাউনলোড করা ফাইলে ট্যাপ করুন।')}</li>
            <li>{t(lang, 'Tap Update / Install (your account & data stay safely synced).', 'Update / Install ট্যাপ করুন (আপনার সব তথ্য সুরক্ষিত থাকবে)।')}</li>
          </ol>
        </div>
      )}
    </div>
  );
};
