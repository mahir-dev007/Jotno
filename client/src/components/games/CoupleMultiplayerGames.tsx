import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookHeart,
  Grid3X3,
  Heart,
  Link2,
  RefreshCw,
  Send,
  Smartphone,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';

interface CoupleQuestion {
  qEn: string;
  qBn: string;
  options: Array<{ id: string; en: string; bn: string }>;
}

const COUPLE_QUESTIONS: CoupleQuestion[] = [
  {
    qEn: 'Our dream 30-minute break together right now is...',
    qBn: 'এই মুহূর্তে একসাথে ৩০ মিনিটের স্বপ্নের বিরতি হলে...',
    options: [
      { id: 'tea', en: 'Hot tea & quiet balcony chat ☕', bn: 'গরম চা আর বারান্দায় শান্ত গল্প ☕' },
      { id: 'nap', en: 'A glorious uninterrupted nap 😴', bn: 'শান্তিতে একটানা ঘুম 😴' },
      { id: 'food', en: 'Ordering our favorite comfort food 🍕', bn: 'পছন্দের খাবার অর্ডার করা 🍕' },
      { id: 'walk', en: 'A gentle evening walk outside 🌙', bn: 'সন্ধ্যায় বাইরে একটু হাঁটা 🌙' },
    ],
  },
  {
    qEn: 'Who takes longer to get ready before leaving the house?',
    qBn: 'বাইরে বের হওয়ার আগে কার তৈরি হতে বেশি সময় লাগে?',
    options: [
      { id: 'wife', en: 'Definitely Wife 💜', bn: 'নিশ্চিতভাবে স্ত্রী 💜' },
      { id: 'husband', en: 'Definitely Husband 💙', bn: 'নিশ্চিতভাবে স্বামী 💙' },
      { id: 'baby', en: 'The baby takes all the time! 👶', bn: 'সোনামণিই সব সময় নিয়ে নেয়! 👶' },
      { id: 'both', en: 'Both of us equally 😅', bn: 'আমাদের দুজনেরই সমান 😅' },
    ],
  },
  {
    qEn: 'What instant gesture melts your partner’s stress fastest?',
    qBn: 'কোন ছোট কাজে সঙ্গীর মানসিক চাপ সবচেয়ে দ্রুত কমে?',
    options: [
      { id: 'hug', en: 'A long, warm silent hug 🤗', bn: 'দীর্ঘ ও উষ্ণ আলিঙ্গন 🤗' },
      { id: 'chores', en: 'Handling chores without being asked 🧹', bn: 'না বলতেই ঘরের কাজ করে দেওয়া 🧹' },
      { id: 'words', en: 'Hearing "You are doing amazing" 💬', bn: '“তুমি অসাধারণ করছ” শোনা 💬' },
      { id: 'treat', en: 'Surprise favorite snack or tea 🍫', bn: 'সারপ্রাইজ পছন্দের স্ন্যাকস বা চা 🍫' },
    ],
  },
  {
    qEn: 'Who falls asleep first during a movie night?',
    qBn: 'মুভি দেখতে বসে কে আগে ঘুমিয়ে পড়ে?',
    options: [
      { id: 'wife', en: 'Wife within 10 minutes 😴', bn: 'স্ত্রী ১০ মিনিটেই ঘুম 😴' },
      { id: 'husband', en: 'Husband before the intro ends 😂', bn: 'স্বামী শুরু হতেই ঘুম 😂' },
      { id: 'both', en: 'Both of us by minute 15 💤', bn: '১৫ মিনিটেই দুজনেই ঘুম 💤' },
      { id: 'neither', en: 'We actually finish movies! 🎬', bn: 'আমরা পুরো মুভি শেষ করি! 🎬' },
    ],
  },
  {
    qEn: 'Our ideal weekend morning together looks like...',
    qBn: 'আমাদের স্বপ্নের ছুটির দিনের সকাল কেমন?',
    options: [
      { id: 'breakfast', en: 'Big homemade breakfast together 🥞', bn: 'একসাথে মজার সকালের নাস্তা 🥞' },
      { id: 'cuddle', en: 'Slow cuddles & laughing in bed 🛏️', bn: 'বিছানায় শুয়ে আড্ডা ও হাসাহাসি 🛏️' },
      { id: 'drive', en: 'Long scenic drive with music 🚗', bn: 'গান শুনতে শুনতে লং ড্রাইভ 🚗' },
      { id: 'cafe', en: 'Cozy café date & desserts 🧁', bn: 'পছন্দের ক্যাফেতে ডেট 🧁' },
    ],
  },
  {
    qEn: 'Who is the funnier storyteller in our relationship?',
    qBn: 'আমাদের মধ্যে কে বেশি মজার গল্প বলে?',
    options: [
      { id: 'wife', en: 'Wife — unbeatable humor 😄', bn: 'স্ত্রী — দারুণ রসবোধ 😄' },
      { id: 'husband', en: 'Husband — master of dad jokes 🤓', bn: 'স্বামী — মজার জোকসের ওস্তাদ 🤓' },
      { id: 'team', en: 'We’re a comedy duo together 🎭', bn: 'আমরা দুজনেই দারুণ জুটি 🎭' },
      { id: 'baby', en: 'Baby’s funny faces win! 👶', bn: 'বাবুর মজার মুখভঙ্গিই সেরা! 👶' },
    ],
  },
  {
    qEn: 'Best midnight craving when we’re both awake?',
    qBn: 'রাতে দুজনেই জেগে থাকলে সেরা মিডনাইট খাবার কোনটি?',
    options: [
      { id: 'noodles', en: 'Warm spicy noodles 🍜', bn: 'গরম ঝাল নুডুলস 🍜' },
      { id: 'icecream', en: 'Ice cream or chocolate 🍨', bn: 'আইসক্রিম বা চকলেট 🍨' },
      { id: 'tea', en: 'Chai & biscuits ☕', bn: 'চা আর বিস্কুট ☕' },
      { id: 'fruit', en: 'Fresh fruit or yogurt 🍓', bn: 'তাজা ফল বা দই 🍓' },
    ],
  },
  {
    qEn: 'Which superpower would help us most as parents right now?',
    qBn: 'বাবা-মা হিসেবে এখন কোন সুপারপাওয়ারটা সবচেয়ে কাজে লাগত?',
    options: [
      { id: 'sleep', en: 'Instant 8-hour rest in 10 mins ⚡', bn: '১০ মিনিটে ৮ ঘণ্টার ঘুম ⚡' },
      { id: 'arms', en: 'Four extra helping arms 🐙', bn: 'অতিরিক্ত চারটি হাত 🐙' },
      { id: 'teleport', en: 'Teleport to a peaceful beach 🏖️', bn: 'শান্ত সমুদ্রসৈকতে চলে যাওয়া 🏖️' },
      { id: 'mind', en: 'Know exactly why baby is fussy 👶', bn: 'বাবু কেন কাঁদছে তা এক সেকেন্ডে বোঝা 👶' },
    ],
  },
];

const LOCAL_PROMPTS = [
  'Once upon a sleepy 3 AM, our tiny newborn smiled and suddenly...',
  'On our very first date night after baby arrived, we accidentally...',
  'If we had a magic button for 4 uninterrupted hours right now, we would...',
  'The funniest thing that happened this week in our home was when...',
];

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

interface OnlineCouplePayload {
  linked: boolean;
  myRole?: 'mother' | 'father';
  motherName?: string;
  fatherName?: string;
  partnerName?: string;
  games?: {
    tictactoe: {
      state: {
        board: Array<'mother' | 'father' | null>;
        winner: 'mother' | 'father' | 'draw' | null;
        winLine: number[] | null;
        draws: number;
      };
      turnRole: 'mother' | 'father';
      motherScore: number;
      fatherScore: number;
    };
    trivia: {
      state: {
        questionIdx: number;
        motherAnswer: string | null;
        fatherAnswer: string | null;
        matches: number;
        roundsPlayed: number;
      };
    };
    story: {
      state: {
        promptIdx: number;
        prompt: string;
        lines: Array<{ id: string; role: 'mother' | 'father'; name: string; text: string }>;
      };
      turnRole: 'mother' | 'father';
    };
  };
}

export const CoupleMultiplayerGames: React.FC<{ role: 'mother' | 'father' }> = ({ role }) => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const [playMode, setPlayMode] = useState<'online' | 'local'>('online');
  const [activeGame, setActiveGame] = useState<'tictactoe' | 'trivia' | 'story'>('tictactoe');
  const [onlineData, setOnlineData] = useState<OnlineCouplePayload | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Local Pass-and-Play States (so couples on 1 device or unlinked users can play immediately!)
  const [localTtt, setLocalTtt] = useState({
    board: Array<'mother' | 'father' | null>(9).fill(null),
    turn: 'mother' as 'mother' | 'father',
    winner: null as 'mother' | 'father' | 'draw' | null,
    winLine: null as number[] | null,
    motherScore: 0,
    fatherScore: 0,
    draws: 0,
  });

  const [localTrivia, setLocalTrivia] = useState({
    questionIdx: 0,
    step: 'mother' as 'mother' | 'father' | 'reveal',
    motherAnswer: null as string | null,
    fatherAnswer: null as string | null,
    matches: 0,
    roundsPlayed: 0,
  });

  const [localStory, setLocalStory] = useState({
    promptIdx: 0,
    turn: 'mother' as 'mother' | 'father',
    lines: [] as Array<{ id: string; role: 'mother' | 'father'; name: string; text: string }>,
  });
  const [storyInput, setStoryInput] = useState('');

  const fetchOnline = useCallback(async () => {
    try {
      const data = await apiFetch<OnlineCouplePayload>('/api/games/couple');
      setOnlineData(data);
    } catch {
      // ignore transient poll error
    }
  }, []);

  useEffect(() => {
    fetchOnline();
  }, [fetchOnline]);

  // Live 2.5s sync when playing Online with linked partner
  useEffect(() => {
    if (playMode !== 'online' || !onlineData?.linked) return;
    const iv = setInterval(() => {
      fetchOnline();
    }, 2500);
    return () => clearInterval(iv);
  }, [playMode, onlineData?.linked, fetchOnline]);

  const isOnlineReady = playMode === 'online' && Boolean(onlineData?.linked && onlineData.games);
  const motherLabel = isOnlineReady ? onlineData?.motherName || 'Wife' : t(lang, 'Wife', 'স্ত্রী');
  const fatherLabel = isOnlineReady ? onlineData?.fatherName || 'Husband' : t(lang, 'Husband', 'স্বামী');

  // --- TIC-TAC-TOE HANDLERS ---
  const handleTttClick = async (idx: number) => {
    setErrorMsg('');
    if (isOnlineReady) {
      setBusy(true);
      try {
        await apiFetch('/api/games/couple/tictactoe/move', {
          method: 'POST',
          body: JSON.stringify({ index: idx }),
        });
        await fetchOnline();
      } catch (err) {
        setErrorMsg(err instanceof ApiError ? err.message : 'Could not make move.');
      } finally {
        setBusy(false);
      }
      return;
    }

    // Pass-and-Play local
    if (localTtt.winner || localTtt.board[idx]) return;
    const nextBoard = [...localTtt.board];
    nextBoard[idx] = localTtt.turn;
    let winner: 'mother' | 'father' | 'draw' | null = null;
    let winLine: number[] | null = null;
    for (const line of WIN_LINES) {
      const [a, b, c] = line;
      if (nextBoard[a] && nextBoard[a] === nextBoard[b] && nextBoard[a] === nextBoard[c]) {
        winner = nextBoard[a];
        winLine = line;
        break;
      }
    }
    if (!winner && nextBoard.every(Boolean)) winner = 'draw';
    setLocalTtt((prev) => ({
      ...prev,
      board: nextBoard,
      turn: prev.turn === 'mother' ? 'father' : 'mother',
      winner,
      winLine,
      motherScore: prev.motherScore + (winner === 'mother' ? 1 : 0),
      fatherScore: prev.fatherScore + (winner === 'father' ? 1 : 0),
      draws: prev.draws + (winner === 'draw' ? 1 : 0),
    }));
  };

  const resetTtt = async () => {
    setErrorMsg('');
    if (isOnlineReady) {
      await apiFetch('/api/games/couple/tictactoe/reset', { method: 'POST' }).catch(() => {});
      await fetchOnline();
    } else {
      setLocalTtt((prev) => ({
        ...prev,
        board: Array(9).fill(null),
        winner: null,
        winLine: null,
      }));
    }
  };

  // --- COUPLE TRIVIA HANDLERS ---
  const handleTriviaPick = async (optId: string) => {
    setErrorMsg('');
    if (isOnlineReady) {
      setBusy(true);
      try {
        await apiFetch('/api/games/couple/trivia/answer', {
          method: 'POST',
          body: JSON.stringify({ answer: optId }),
        });
        await fetchOnline();
      } catch (err) {
        setErrorMsg(err instanceof ApiError ? err.message : 'Could not submit answer.');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (localTrivia.step === 'mother') {
      setLocalTrivia((prev) => ({ ...prev, motherAnswer: optId, step: 'father' }));
    } else if (localTrivia.step === 'father') {
      const matched = localTrivia.motherAnswer === optId;
      setLocalTrivia((prev) => ({
        ...prev,
        fatherAnswer: optId,
        step: 'reveal',
        roundsPlayed: prev.roundsPlayed + 1,
        matches: prev.matches + (matched ? 1 : 0),
      }));
    }
  };

  const nextTrivia = async () => {
    if (isOnlineReady) {
      await apiFetch('/api/games/couple/trivia/next', {
        method: 'POST',
        body: JSON.stringify({ totalQuestions: COUPLE_QUESTIONS.length }),
      }).catch(() => {});
      await fetchOnline();
    } else {
      setLocalTrivia((prev) => ({
        ...prev,
        questionIdx: (prev.questionIdx + 1) % COUPLE_QUESTIONS.length,
        step: 'mother',
        motherAnswer: null,
        fatherAnswer: null,
      }));
    }
  };

  // --- CO-OP LOVE STORY HANDLERS ---
  const addStoryLine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyInput.trim() || busy) return;
    setErrorMsg('');
    if (isOnlineReady) {
      setBusy(true);
      try {
        await apiFetch('/api/games/couple/story/add', {
          method: 'POST',
          body: JSON.stringify({ text: storyInput.trim() }),
        });
        setStoryInput('');
        await fetchOnline();
      } catch (err) {
        setErrorMsg(err instanceof ApiError ? err.message : 'Could not add story line.');
      } finally {
        setBusy(false);
      }
      return;
    }

    setLocalStory((prev) => ({
      ...prev,
      lines: [
        ...prev.lines,
        {
          id: `loc_${Date.now()}`,
          role: prev.turn,
          name: prev.turn === 'mother' ? motherLabel : fatherLabel,
          text: storyInput.trim(),
        },
      ],
      turn: prev.turn === 'mother' ? 'father' : 'mother',
    }));
    setStoryInput('');
  };

  const resetStory = async () => {
    if (isOnlineReady) {
      await apiFetch('/api/games/couple/story/reset', { method: 'POST' }).catch(() => {});
      await fetchOnline();
    } else {
      setLocalStory((prev) => ({
        promptIdx: (prev.promptIdx + 1) % LOCAL_PROMPTS.length,
        turn: 'mother',
        lines: [],
      }));
    }
  };

  // Resolved active game values
  const tttBoard = isOnlineReady ? onlineData!.games!.tictactoe.state.board : localTtt.board;
  const tttTurn = isOnlineReady ? onlineData!.games!.tictactoe.turnRole : localTtt.turn;
  const tttWinner = isOnlineReady ? onlineData!.games!.tictactoe.state.winner : localTtt.winner;
  const tttWinLine = isOnlineReady ? onlineData!.games!.tictactoe.state.winLine : localTtt.winLine;
  const tttMScore = isOnlineReady ? onlineData!.games!.tictactoe.motherScore : localTtt.motherScore;
  const tttFScore = isOnlineReady ? onlineData!.games!.tictactoe.fatherScore : localTtt.fatherScore;
  const tttDraws = isOnlineReady ? onlineData!.games!.tictactoe.state.draws : localTtt.draws;

  const triviaState = isOnlineReady ? onlineData!.games!.trivia.state : localTrivia;
  const currentQ = COUPLE_QUESTIONS[(triviaState.questionIdx || 0) % COUPLE_QUESTIONS.length];
  const triviaBothDone = isOnlineReady
    ? triviaState.motherAnswer !== null &&
      triviaState.fatherAnswer !== null &&
      triviaState.motherAnswer !== '__HIDDEN__' &&
      triviaState.fatherAnswer !== '__HIDDEN__'
    : localTrivia.step === 'reveal';
  const myOnlineTriviaPick = isOnlineReady
    ? role === 'mother'
      ? triviaState.motherAnswer
      : triviaState.fatherAnswer
    : null;

  const storyPrompt = isOnlineReady
    ? onlineData!.games!.story.state.prompt
    : LOCAL_PROMPTS[localStory.promptIdx];
  const storyLines = isOnlineReady ? onlineData!.games!.story.state.lines : localStory.lines;
  const storyTurn = isOnlineReady ? onlineData!.games!.story.turnRole : localStory.turn;

  return (
    <div className="space-y-4">
      {/* Online Sync vs Pass-and-Play Toggle */}
      <div className="mj-card rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#240E47]">
              {t(lang, 'Husband & Wife Multiplayer', 'স্বামী-স্ত্রী মাল্টিপ্লেয়ার')}
            </p>
            <p className="text-[11px] text-gray-500">
              {onlineData?.linked
                ? t(lang, `Connected live with ${onlineData.partnerName} 💜`, `${onlineData.partnerName}-এর সাথে লাইভ যুক্ত 💜`)
                : t(lang, 'Play together on one phone now, or link accounts in Profile for live 2-phone play.', 'এক ফোনেই একসাথে খেলুন অথবা প্রোফাইলে লিংক করে দুই ফোনে লাইভ খেলুন।')}
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-full p-1 bg-purple-100/70 text-xs font-bold">
          <button
            type="button"
            onClick={() => setPlayMode('online')}
            className={`px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 transition ${
              playMode === 'online' ? 'bg-[#5E2B97] text-white shadow-sm' : 'text-gray-600'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            {t(lang, '2-Phone Online', 'লাইভ অনলাইন')}
          </button>
          <button
            type="button"
            onClick={() => setPlayMode('local')}
            className={`px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 transition ${
              playMode === 'local' ? 'bg-[#5E2B97] text-white shadow-sm' : 'text-gray-600'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            {t(lang, 'Same Device', 'একই ফোনে')}
          </button>
        </div>
      </div>

      {/* Prompt if Online selected but partner not linked yet */}
      {playMode === 'online' && onlineData && !onlineData.linked && (
        <div className="p-4 rounded-3xl bg-purple-50 border border-purple-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <p className="font-bold text-[#3E1C71] flex items-center gap-1.5">
              <Link2 className="w-4 h-4" />
              {t(lang, 'Partner not linked yet — switched to Pass & Play preview below!', 'পার্টনার এখনো লিংক হয়নি — নিচে একই ফোনে খেলার মোড চালু আছে!')}
            </p>
            <p className="text-gray-600">
              {t(lang, 'Share the Mother Link Code in Profile to play live from two separate phones.', 'দুই আলাদা ফোন থেকে লাইভ খেলতে প্রোফাইলে পার্টনার কোড লিংক করুন।')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(role === 'mother' ? '/mother/profile' : '/father/profile')}
            className="px-4 py-2 rounded-full mj-btn-primary text-xs font-bold"
          >
            {t(lang, 'Link Partner', 'পার্টনার লিংক করুন')}
          </button>
        </div>
      )}

      {/* Multiplayer Game Selector */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: 'tictactoe' as const, icon: Grid3X3, en: 'Tic-Tac-Toe', bn: 'টিক-ট্যাক-টো' },
          { id: 'trivia' as const, icon: Sparkles, en: 'Couple Quiz', bn: 'দম্পতি কুইজ' },
          { id: 'story' as const, icon: BookHeart, en: 'Love Story', bn: 'গল্প তৈরি' },
        ].map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => { setActiveGame(g.id); setErrorMsg(''); }}
              className={`p-3 rounded-2xl text-xs font-bold flex flex-col items-center gap-1.5 border transition ${
                activeGame === g.id
                  ? 'bg-[#5E2B97] text-white border-[#5E2B97] shadow-mj'
                  : 'bg-white/90 text-[#3E1C71] border-purple-200 hover:bg-purple-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{lang === 'bn' ? g.bn : g.en}</span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 text-center">
          {errorMsg}
        </div>
      )}

      {/* ==================== GAME 1: COUPLE TIC-TAC-TOE ==================== */}
      {activeGame === 'tictactoe' && (
        <div className="mj-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[#240E47]">
                {t(lang, 'Couple Tic-Tac-Toe (💜 vs 💙)', 'দম্পতি টিক-ট্যাক-টো (💜 বনাম 💙)')}
              </h2>
              <p className="text-xs text-gray-500">
                {tttWinner
                  ? tttWinner === 'draw'
                    ? t(lang, "It's a sweet draw!", 'দারুণ ড্র হয়েছে!')
                    : t(
                        lang,
                        `${tttWinner === 'mother' ? motherLabel : fatherLabel} wins this round! 🎉`,
                        `${tttWinner === 'mother' ? motherLabel : fatherLabel} এই রাউন্ডে জিতেছেন! 🎉`
                      )
                  : isOnlineReady
                  ? tttTurn === role
                    ? t(lang, `Your turn (${role === 'mother' ? '💜' : '💙'})! Tap any square.`, `আপনার চাল (${role === 'mother' ? '💜' : '💙'})! একটি ঘর ট্যাপ করুন।`)
                    : t(lang, `Waiting for ${tttTurn === 'mother' ? motherLabel : fatherLabel}...`, `${tttTurn === 'mother' ? motherLabel : fatherLabel}-এর চালের অপেক্ষায়...`)
                  : t(
                      lang,
                      `${tttTurn === 'mother' ? `${motherLabel} (💜)` : `${fatherLabel} (💙)`}'s turn`,
                      `${tttTurn === 'mother' ? `${motherLabel} (💜)` : `${fatherLabel} (💙)`}-এর চাল`
                    )}
              </p>
            </div>
            <button
              type="button"
              onClick={resetTtt}
              className="px-3.5 py-2 rounded-full bg-purple-100 text-[#3E1C71] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-purple-200"
            >
              <RefreshCw className="w-3.5 h-3.5" /> {t(lang, 'Rematch', 'আবার খেলুন')}
            </button>
          </div>

          {/* Scoreboard */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-2xl bg-purple-50 border border-purple-200/70">
              <p className="text-[10px] font-bold text-gray-500">💜 {motherLabel}</p>
              <p className="text-xl font-extrabold text-[#5E2B97]">{tttMScore}</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-purple-50/60 border border-purple-100">
              <p className="text-[10px] font-bold text-gray-500">{t(lang, 'Draws', 'ড্র')}</p>
              <p className="text-xl font-extrabold text-gray-600">{tttDraws}</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-purple-50 border border-purple-200/70">
              <p className="text-[10px] font-bold text-gray-500">💙 {fatherLabel}</p>
              <p className="text-xl font-extrabold text-sky-600">{tttFScore}</p>
            </div>
          </div>

          {/* 3x3 Board */}
          <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
            {tttBoard.map((cell, i) => {
              const isWinCell = tttWinLine?.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={busy || Boolean(cell) || Boolean(tttWinner) || (isOnlineReady && tttTurn !== role)}
                  onClick={() => handleTttClick(i)}
                  className={`aspect-square rounded-2xl text-4xl flex items-center justify-center transition-all ${
                    isWinCell
                      ? 'bg-emerald-100 border-2 border-emerald-400 scale-105 shadow-md'
                      : cell
                      ? 'bg-white border-2 border-purple-200 shadow-sm'
                      : 'bg-purple-50/90 border-2 border-dashed border-purple-300/80 hover:bg-purple-100 active:scale-95'
                  }`}
                >
                  {cell === 'mother' ? '💜' : cell === 'father' ? '💙' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== GAME 2: COUPLE TRIVIA SYNC ==================== */}
      {activeGame === 'trivia' && (
        <div className="mj-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[#240E47]">
                {t(lang, 'How Well Do You Know Each Other?', 'একে অপরকে কতটা চেনেন?')}
              </h2>
              <p className="text-xs text-gray-500">
                {t(lang, 'Pick secretly — answers reveal together once both respond!', 'গোপনে উত্তর দিন — দুজনেই উত্তর দিলে একসাথে দেখা যাবে!')}
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              💜 {t(lang, 'Matches', 'মিল')}: {triviaState.matches}/{triviaState.roundsPlayed}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-center space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#784BA8]">
              {t(lang, `Question ${(triviaState.questionIdx % COUPLE_QUESTIONS.length) + 1} of ${COUPLE_QUESTIONS.length}`, `প্রশ্ন ${(triviaState.questionIdx % COUPLE_QUESTIONS.length) + 1} / ${COUPLE_QUESTIONS.length}`)}
            </p>
            <p className="font-display text-lg font-bold text-[#240E47]">
              {lang === 'bn' ? currentQ.qBn : currentQ.qEn}
            </p>
            {!isOnlineReady && !triviaBothDone && (
              <p className="text-xs font-bold text-[#5E2B97] pt-1">
                {localTrivia.step === 'mother'
                  ? t(lang, `Step 1: ${motherLabel}'s secret pick 💜`, `ধাপ ১: ${motherLabel}-এর গোপন উত্তর 💜`)
                  : t(lang, `Step 2: Hand phone to ${fatherLabel} 💙`, `ধাপ ২: ফোনটি ${fatherLabel}-কে দিন 💙`)}
              </p>
            )}
          </div>

          {!triviaBothDone ? (
            isOnlineReady && myOnlineTriviaPick ? (
              <div className="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 text-center space-y-2">
                <p className="text-sm font-bold text-[#3E1C71]">
                  ✓ {t(lang, 'Your answer is locked in!', 'আপনার উত্তর লক করা হয়েছে!')}
                </p>
                <p className="text-xs text-gray-500">
                  {t(lang, `Waiting for ${onlineData?.partnerName} to pick on their device...`, `${onlineData?.partnerName}-এর উত্তরের অপেক্ষায়...`)}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQ.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={busy}
                    onClick={() => handleTriviaPick(opt.id)}
                    className="p-3.5 rounded-2xl bg-white border border-purple-200 text-left text-xs sm:text-sm font-semibold text-[#240E47] hover:bg-purple-50 hover:border-[#784BA8] transition"
                  >
                    {lang === 'bn' ? opt.bn : opt.en}
                  </button>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-3">
              <div
                className={`p-4 rounded-2xl text-center border ${
                  triviaState.motherAnswer === triviaState.fatherAnswer
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-purple-50 border-purple-200'
                }`}
              >
                <p className="font-display text-lg font-bold text-[#240E47]">
                  {triviaState.motherAnswer === triviaState.fatherAnswer
                    ? t(lang, '✨ Perfect Couple Match! Same wavelength!', '✨ দারুণ মিল! দুজনের মন একই সুরে!')
                    : t(lang, '😄 Cute Surprise! Talk & laugh about it!', '😄 মজার ভিন্নতা! এটা নিয়ে একসাথে হাসুন!')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3 text-left text-xs">
                  <div className="p-3 rounded-xl bg-white border border-purple-200">
                    <p className="font-bold text-[#5E2B97]">💜 {motherLabel} picked:</p>
                    <p className="text-gray-700 mt-0.5">
                      {(() => {
                        const o = currentQ.options.find((x) => x.id === triviaState.motherAnswer);
                        return o ? (lang === 'bn' ? o.bn : o.en) : triviaState.motherAnswer;
                      })()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-purple-200">
                    <p className="font-bold text-sky-600">💙 {fatherLabel} picked:</p>
                    <p className="text-gray-700 mt-0.5">
                      {(() => {
                        const o = currentQ.options.find((x) => x.id === triviaState.fatherAnswer);
                        return o ? (lang === 'bn' ? o.bn : o.en) : triviaState.fatherAnswer;
                      })()}
                    </p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={nextTrivia}
                className="w-full mj-btn-primary py-3 rounded-2xl text-xs font-bold"
              >
                {t(lang, 'Next Fun Question →', 'পরবর্তী মজার প্রশ্ন →')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== GAME 3: CO-OP LOVE STORY BUILDER ==================== */}
      {activeGame === 'story' && (
        <div className="mj-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[#240E47]">
                {t(lang, 'Our Co-op Love Story', 'আমাদের যৌথ মজার গল্প')}
              </h2>
              <p className="text-xs text-gray-500">
                {t(lang, 'Take turns adding one silly or sweet line to write a story together!', 'পালা করে একটি করে মজার বা মিষ্টি লাইন যোগ করে গল্প তৈরি করুন!')}
              </p>
            </div>
            <button
              type="button"
              onClick={resetStory}
              className="px-3.5 py-2 rounded-full bg-purple-100 text-[#3E1C71] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> {t(lang, 'New Prompt', 'নতুন গল্প')}
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2.5">
            <p className="font-display italic text-sm font-bold text-[#3E1C71]">“{storyPrompt}”</p>
            {storyLines.length === 0 ? (
              <p className="text-xs text-gray-500">
                {t(lang, 'Add the first line below to kick off your story!', 'গল্প শুরু করতে নিচে প্রথম লাইনটি লিখুন!')}
              </p>
            ) : (
              <div className="space-y-2">
                {storyLines.map((ln) => (
                  <div
                    key={ln.id}
                    className={`p-2.5 rounded-2xl text-xs ${
                      ln.role === 'mother'
                        ? 'bg-white border border-purple-200'
                        : 'bg-purple-100/70 border border-purple-200/70'
                    }`}
                  >
                    <span className="font-bold text-[#5E2B97]">
                      {ln.role === 'mother' ? '💜' : '💙'} {ln.name}:{' '}
                    </span>
                    <span className="text-gray-700">{ln.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={addStoryLine} className="space-y-2">
            <p className="text-[11px] font-bold text-[#5E2B97]">
              {isOnlineReady
                ? storyTurn === role
                  ? t(lang, 'Your turn to add the next line!', 'পরের লাইন লেখার পালা আপনার!')
                  : t(lang, `Partner's turn — or jump in anytime!`, `সঙ্গীর পালা — চাইলে আপনিও যোগ করতে পারেন!`)
                : t(
                    lang,
                    `Adding as: ${storyTurn === 'mother' ? `💜 ${motherLabel}` : `💙 ${fatherLabel}`}`,
                    `এখন লিখছেন: ${storyTurn === 'mother' ? `💜 ${motherLabel}` : `💙 ${fatherLabel}`}`
                  )}
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={220}
                value={storyInput}
                onChange={(e) => setStoryInput(e.target.value)}
                placeholder={t(lang, 'Write the next funny or sweet line...', 'পরের মজার বা মিষ্টি লাইনটি লিখুন...')}
                className="flex-1 px-3.5 py-2.5 rounded-2xl border border-purple-200 bg-white text-xs sm:text-sm"
              />
              <button
                type="submit"
                disabled={!storyInput.trim() || busy}
                className="px-4 py-2.5 rounded-2xl mj-btn-primary text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
