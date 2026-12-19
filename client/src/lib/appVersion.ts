import { apiFetch } from './api';

export const APP_VERSION = '1.3.0';
export const APP_VERSION_CODE = 4;
export const DEFAULT_APK_URL =
  'https://github.com/mahir-dev007/Jotno/releases/latest/download/Jotno-Android.apk';
export const DEFAULT_RELEASE_PAGE =
  'https://github.com/mahir-dev007/Jotno/releases/latest';

export interface AppVersionManifest {
  latestVersion: string;
  versionCode: number;
  apkUrl: string;
  releasePageUrl: string;
  releaseNotesEn: string;
  releaseNotesBn: string;
  updatedAt?: string;
}

export function isNativeMobileApp(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    (window.location.hostname === 'localhost' && window.location.protocol === 'https:') ||
    window.location.protocol === 'capacitor:' ||
    Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.())
  );
}

export function compareSemver(latest: string, current: string): number {
  const a = latest.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const b = current.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const av = a[i] || 0;
    const bv = b[i] || 0;
    if (av > bv) return 1;
    if (av < bv) return -1;
  }
  return 0;
}

export function hasNewerUpdate(manifest: AppVersionManifest): boolean {
  return (
    manifest.versionCode > APP_VERSION_CODE ||
    compareSemver(manifest.latestVersion, APP_VERSION) > 0
  );
}

export async function fetchLatestAppVersion(): Promise<AppVersionManifest> {
  return apiFetch<AppVersionManifest>('/api/app/version');
}
