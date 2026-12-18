import React, { useRef, useState } from 'react';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { apiFetch, ApiError } from '../lib/api';
import { syncProfileToSupabase } from '../lib/syncStore';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';

async function compressImageToAvatarDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas is not available in this browser.'));
          return;
        }
        // Center-crop square
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const ProfileAvatarUploader: React.FC<{ sizeClass?: string }> = ({
  sizeClass = 'w-24 h-24',
}) => {
  const { user, lang, refreshMe } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setStatusMsg({
        type: 'err',
        text: t(lang, 'Please choose an image file (JPG, PNG, or WebP).', 'অনুগ্রহ করে একটি ছবি (JPG, PNG বা WebP) নির্বাচন করুন।'),
      });
      return;
    }

    setUploading(true);
    setStatusMsg(null);
    try {
      const dataUrl = await compressImageToAvatarDataUrl(file);
      const res = await apiFetch<{ user: Record<string, unknown> }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ avatarUrl: dataUrl }),
      });
      await refreshMe();
      if (res.user) {
        syncProfileToSupabase(res.user).catch(() => {});
      }
      setStatusMsg({
        type: 'ok',
        text: t(lang, 'Profile photo saved ♥', 'প্রোফাইল ছবি সংরক্ষিত হয়েছে ♥'),
      });
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text:
          err instanceof ApiError
            ? err.message
            : err instanceof Error
            ? err.message
            : t(lang, 'Could not save photo. Please try again.', 'ছবি সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    setUploading(true);
    setStatusMsg(null);
    try {
      const res = await apiFetch<{ user: Record<string, unknown> }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ avatarUrl: null }),
      });
      await refreshMe();
      if (res.user) {
        syncProfileToSupabase(res.user).catch(() => {});
      }
      setStatusMsg({
        type: 'ok',
        text: t(lang, 'Profile photo removed.', 'প্রোফাইল ছবি সরানো হয়েছে।'),
      });
      setTimeout(() => setStatusMsg(null), 2500);
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof ApiError ? err.message : 'Could not remove photo.',
      });
    } finally {
      setUploading(false);
    }
  };

  const initial = (user?.full_name || 'U').trim()[0]?.toUpperCase() || 'U';

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div
          className={`${sizeClass} rounded-full overflow-hidden bg-gradient-to-br from-[#784BA8] to-[#A78BFA] text-white font-display text-4xl font-bold flex items-center justify-center shadow-mj border-4 border-white`}
        >
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{initial}</span>
          )}
        </div>

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          title={t(lang, 'Change profile photo', 'প্রোফাইল ছবি পরিবর্তন করুন')}
          className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#5E2B97] hover:bg-[#4A207B] text-white border-2 border-white shadow-md flex items-center justify-center transition disabled:opacity-60"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="text-[11px] font-semibold text-[#5E2B97] hover:underline"
        >
          {user?.avatar_url
            ? t(lang, 'Change Photo', 'ছবি পরিবর্তন করুন')
            : t(lang, 'Add Profile Photo', 'প্রোফাইল ছবি যোগ করুন')}
        </button>
        {user?.avatar_url && (
          <button
            type="button"
            disabled={uploading}
            onClick={handleRemove}
            className="text-[11px] font-semibold text-rose-600 hover:underline inline-flex items-center gap-0.5"
          >
            <Trash2 className="w-3 h-3" />
            {t(lang, 'Remove', 'সরান')}
          </button>
        )}
      </div>

      {statusMsg && (
        <p
          className={`mt-1.5 text-[11px] font-semibold ${
            statusMsg.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
          }`}
        >
          {statusMsg.text}
        </p>
      )}
    </div>
  );
};
