import React, { useState } from 'react';
import { Gamepad2, Heart, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import { MobileShell } from '../components/MobileShell';
import { BubblePopGame, Cozy2048Game, MemoryMatchGame } from '../components/games/SoloMiniGames';
import { CoupleMultiplayerGames } from '../components/games/CoupleMultiplayerGames';

export const GamesPage: React.FC<{ role: 'mother' | 'father' }> = ({ role }) => {
  const { lang } = useApp();
  const [section, setSection] = useState<'solo' | 'couple'>('couple');
  const [soloGame, setSoloGame] = useState<'memory' | 'bubble' | '2048'>('memory');

  return (
    <MobileShell
      showBack
      bottomNav={role}
      activeTab={role === 'mother' ? 'home' : 'dashboard'}
      title={t(lang, 'Mini Games & Couple Play', 'মিনি গেমস ও দম্পতি খেলা')}
    >
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase flex items-center gap-1.5">
            <Gamepad2 className="w-3.5 h-3.5" />
            {t(lang, 'GENTLE PLAY & BONDING LOUNGE', 'আনন্দ ও মানসিক প্রশান্তির খেলা')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47] mt-1">
            {t(lang, 'Mini Games & Play Together', 'মিনি গেমস ও একসাথে খেলুন')}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            {t(
              lang,
              'Take a lighthearted 2-minute break solo, or play live husband & wife multiplayer games together across your phones.',
              'একা ২ মিনিটের হালকা বিরতি নিন, অথবা স্বামী-স্ত্রী একসাথে মজার মাল্টিপ্লেয়ার গেম খেলুন।'
            )}
          </p>
        </div>

        {/* Main Section Switcher: Couple Multiplayer vs Solo Mini-Games */}
        <div className="grid grid-cols-2 bg-purple-100/70 p-1.5 rounded-2xl text-xs sm:text-sm font-bold gap-1.5">
          <button
            type="button"
            onClick={() => setSection('couple')}
            className={`py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-2 transition ${
              section === 'couple'
                ? 'bg-[#5E2B97] text-white shadow-sm'
                : 'text-[#3E1C71] hover:bg-white/60'
            }`}
          >
            <Heart className="w-4 h-4" />
            {t(lang, 'Husband & Wife (3)', 'স্বামী-স্ত্রী একসাথে (৩)')}
          </button>
          <button
            type="button"
            onClick={() => setSection('solo')}
            className={`py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-2 transition ${
              section === 'solo'
                ? 'bg-[#5E2B97] text-white shadow-sm'
                : 'text-[#3E1C71] hover:bg-white/60'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {t(lang, 'Solo Relax Games (3)', 'সোলো রিল্যাক্স গেমস (৩)')}
          </button>
        </div>

        {section === 'couple' ? (
          <CoupleMultiplayerGames role={role} />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'memory' as const, emoji: '🪷', en: 'Memory Match', bn: 'মেমোরি ম্যাচ' },
                { id: 'bubble' as const, emoji: '🫧', en: 'Bubble Pop', bn: 'বাবল পপ' },
                { id: '2048' as const, emoji: '✨', en: '2048 Bloom', bn: '২০৪৮ ব্লুম' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSoloGame(g.id)}
                  className={`p-3 rounded-2xl text-xs font-bold flex flex-col items-center gap-1 border transition ${
                    soloGame === g.id
                      ? 'bg-[#5E2B97] text-white border-[#5E2B97] shadow-mj'
                      : 'bg-white/90 text-[#3E1C71] border-purple-200 hover:bg-purple-50'
                  }`}
                >
                  <span className="text-lg">{g.emoji}</span>
                  <span>{lang === 'bn' ? g.bn : g.en}</span>
                </button>
              ))}
            </div>

            {soloGame === 'memory' && <MemoryMatchGame />}
            {soloGame === 'bubble' && <BubblePopGame />}
            {soloGame === '2048' && <Cozy2048Game />}
          </div>
        )}
      </div>
    </MobileShell>
  );
};
