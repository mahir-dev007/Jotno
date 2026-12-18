import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';

// ============================================================================
// 1. LAVENDER MEMORY MATCH (4x4 Calm Card Flip)
// ============================================================================
const MEMORY_ICONS = ['🪷', '🌙', '☕', '💜', '⭐', '🦋', '🌈', '🧸'];

interface MemoryCard {
  uid: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

function buildShuffledDeck(): MemoryCard[] {
  const doubled = [...MEMORY_ICONS, ...MEMORY_ICONS];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((emoji, uid) => ({ uid, emoji, flipped: false, matched: false }));
}

export const MemoryMatchGame: React.FC = () => {
  const { user, lang } = useApp();
  const bestKey = `mj_game_memory_best_${user?.id || 'guest'}`;
  const [cards, setCards] = useState<MemoryCard[]>(() => buildShuffledDeck());
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [bestMoves, setBestMoves] = useState<number | null>(() => {
    const saved = localStorage.getItem(bestKey);
    return saved ? Number(saved) : null;
  });

  const matchedCount = cards.filter((c) => c.matched).length / 2;
  const won = matchedCount === MEMORY_ICONS.length;

  useEffect(() => {
    if (won && moves > 0) {
      if (bestMoves === null || moves < bestMoves) {
        setBestMoves(moves);
        localStorage.setItem(bestKey, String(moves));
      }
    }
  }, [won, moves, bestMoves, bestKey]);

  const restart = () => {
    setCards(buildShuffledDeck());
    setSelected([]);
    setMoves(0);
    setLocked(false);
  };

  const flipCard = (uid: number) => {
    if (locked) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    const nextCards = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextSelected = [...selected, uid];
    setCards(nextCards);
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [firstId, secondId] = nextSelected;
      const first = nextCards.find((c) => c.uid === firstId)!;
      const second = nextCards.find((c) => c.uid === secondId)!;

      if (first.emoji === second.emoji) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c))
          );
          setSelected([]);
          setLocked(false);
        }, 320);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c))
          );
          setSelected([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  return (
    <div className="mj-card rounded-3xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#240E47]">
            {t(lang, 'Lavender Memory Match', 'ল্যাভেন্ডার মেমোরি ম্যাচ')}
          </h2>
          <p className="text-xs text-gray-500">
            {t(lang, 'Flip two tiles to find all 8 calming pairs.', 'সব ৮টি জোড়া মেলাতে দুটি করে কার্ড উল্টান।')}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-full bg-purple-100 text-[#3E1C71]">
            {t(lang, 'Moves', 'চাল')}: {moves}
          </span>
          {bestMoves !== null && (
            <span className="px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" /> {bestMoves}
            </span>
          )}
          <button
            type="button"
            onClick={restart}
            className="p-2 rounded-full bg-white border border-purple-200 text-[#5E2B97] hover:bg-purple-50"
            title={t(lang, 'Restart', 'আবার শুরু')}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {won && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
          <p className="text-sm font-bold text-emerald-800">
            ✨ {t(lang, `Beautiful! All 8 pairs matched in ${moves} moves!`, `অসাধারণ! মাত্র ${moves} চালে সব ৮টি জোড়া মিলেছে!`)}
          </p>
          <button
            type="button"
            onClick={restart}
            className="px-5 py-1.5 rounded-full mj-btn-primary text-xs font-bold"
          >
            {t(lang, 'Play Again', 'আবার খেলুন')}
          </button>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2.5 sm:gap-3 max-w-md mx-auto">
        {cards.map((card) => {
          const revealed = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => flipCard(card.uid)}
              className={`aspect-square rounded-2xl text-3xl sm:text-4xl flex items-center justify-center transition-all duration-200 select-none ${
                card.matched
                  ? 'bg-emerald-50 border-2 border-emerald-300 scale-95 shadow-inner'
                  : revealed
                  ? 'bg-white border-2 border-[#784BA8] shadow-mj scale-105'
                  : 'bg-gradient-to-br from-[#6B3FA0] to-[#9F74D1] text-white/85 shadow-sm hover:scale-[1.03] active:scale-95'
              }`}
            >
              {revealed ? card.emoji : '✦'}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 2. LOTUS BUBBLE POP (30-Second Calming Arcade Popper)
// ============================================================================
interface Bubble {
  id: number;
  x: number; // 8 to 88 (%)
  y: number; // 100 -> -15 (%)
  size: number;
  speed: number;
  isGolden: boolean;
  emoji: string;
  color: string;
}

const BUBBLE_COLORS = [
  'from-[#C4B5FD] to-[#8B5CF6]',
  'from-[#F5D0FE] to-[#D946EF]',
  'from-[#BAE6FD] to-[#38BDF8]',
  'from-[#FBCFE8] to-[#EC4899]',
];

export const BubblePopGame: React.FC = () => {
  const { user, lang } = useApp();
  const bestKey = `mj_game_bubble_best_${user?.id || 'guest'}`;
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [popped, setPopped] = useState(0);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [bestScore, setBestScore] = useState<number>(() => Number(localStorage.getItem(bestKey) || 0));
  const nextId = useRef(1);

  const startGame = () => {
    setScore(0);
    setPopped(0);
    setTimeLeft(30);
    setBubbles([]);
    setRunning(true);
  };

  useEffect(() => {
    if (!running) return;
    const countdown = setInterval(() => {
      setTimeLeft((tLeft) => {
        if (tLeft <= 1) {
          setRunning(false);
          return 0;
        }
        return tLeft - 1;
      });
    }, 1000);
    return () => clearInterval(countdown);
  }, [running]);

  useEffect(() => {
    if (!running && score > bestScore) {
      setBestScore(score);
      localStorage.setItem(bestKey, String(score));
    }
  }, [running, score, bestScore, bestKey]);

  useEffect(() => {
    if (!running) return;
    const spawner = setInterval(() => {
      setBubbles((prev) => {
        if (prev.length >= 12) return prev;
        const isGolden = Math.random() < 0.2;
        const b: Bubble = {
          id: nextId.current++,
          x: 10 + Math.random() * 78,
          y: 102,
          size: isGolden ? 56 : 48 + Math.floor(Math.random() * 18),
          speed: isGolden ? 2.5 : 1.3 + Math.random() * 1.1,
          isGolden,
          emoji: isGolden ? '🪷' : ['💜', '✨', '🫧', '🌸'][Math.floor(Math.random() * 4)],
          color: isGolden
            ? 'from-[#FDE68A] to-[#F59E0B]'
            : BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
        };
        return [...prev, b];
      });
    }, 480);

    const mover = setInterval(() => {
      setBubbles((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - b.speed }))
          .filter((b) => b.y > -16)
      );
    }, 50);

    return () => {
      clearInterval(spawner);
      clearInterval(mover);
    };
  }, [running]);

  const popBubble = (b: Bubble) => {
    setBubbles((prev) => prev.filter((item) => item.id !== b.id));
    setScore((s) => s + (b.isGolden ? 30 : 10));
    setPopped((p) => p + 1);
  };

  return (
    <div className="mj-card rounded-3xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#240E47]">
            {t(lang, 'Lotus Bubble Pop', 'লোটাস বাবল পপ')}
          </h2>
          <p className="text-xs text-gray-500">
            {t(lang, 'Tap floating bubbles to unwind (+10 pts, Golden Lotus 🪷 +30 pts!).', 'ভাসমান বুদবুদ ফাটিয়ে মন হালকা করুন (+১০ পয়েন্ট, সোনালি পদ্ম 🪷 +৩০!)।')}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-full bg-purple-100 text-[#3E1C71]">
            {t(lang, 'Score', 'স্কোর')}: {score}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700">
            ⏱ {timeLeft}s
          </span>
          {bestScore > 0 && (
            <span className="px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" /> {bestScore}
            </span>
          )}
        </div>
      </div>

      <div className="relative w-full h-80 sm:h-96 rounded-3xl overflow-hidden bg-gradient-to-b from-[#240E47] via-[#3A196E] to-[#5E2B97] border border-purple-300/30 select-none touch-manipulation">
        {!running && (
          <div className="absolute inset-0 z-20 bg-[#12062B]/65 backdrop-blur-sm flex flex-col items-center justify-center text-center px-6 space-y-3">
            <span className="text-4xl">🪷🫧</span>
            {timeLeft === 0 ? (
              <>
                <p className="font-display text-2xl font-bold text-white">
                  {t(lang, `Time's Up! Score: ${score}`, `সময় শেষ! স্কোর: ${score}`)}
                </p>
                <p className="text-xs text-purple-200">
                  {t(lang, `You popped ${popped} calming bubbles!`, `আপনি ${popped}টি বুদবুদ ফাটিয়েছেন!`)}
                </p>
              </>
            ) : (
              <>
                <p className="font-display text-2xl font-bold text-white">
                  {t(lang, 'Ready to Pop Some Stress Away?', 'চাপ হালকা করতে প্রস্তুত?')}
                </p>
                <p className="text-xs text-purple-200 max-w-xs">
                  {t(lang, 'Tap as many floating lavender bubbles & golden lotuses as you can in 30 seconds.', '৩০ সেকেন্ডে যত বেশি সম্ভব ভাসমান বুদবুদ ও সোনালি পদ্ম ট্যাপ করুন।')}
                </p>
              </>
            )}
            <button
              type="button"
              onClick={startGame}
              className="px-7 py-3 rounded-full bg-white text-[#240E47] font-extrabold text-sm shadow-lg hover:scale-105 transition"
            >
              {timeLeft === 0 ? t(lang, 'Play Again', 'আবার খেলুন') : t(lang, 'Start 30s Round', 'খেলা শুরু করুন')}
            </button>
          </div>
        )}

        {bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            onPointerDown={() => popBubble(b)}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.size}px`,
              height: `${b.size}px`,
              transform: 'translate(-50%, -50%)',
            }}
            className={`absolute rounded-full bg-gradient-to-br ${b.color} shadow-[0_0_20px_rgba(255,255,255,0.35)] border-2 border-white/60 flex items-center justify-center text-xl active:scale-125 transition-transform cursor-pointer`}
          >
            {b.emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 3. COZY 2048 BLOOM (Swipe + Arrow Keys + On-Screen Controls)
// ============================================================================
type Grid = number[][];

function emptyGrid(): Grid {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandomTile(grid: Grid): Grid {
  const next = grid.map((r) => [...r]);
  const empties: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] === 0) empties.push([r, c]);
    }
  }
  if (empties.length === 0) return next;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function init2048(): Grid {
  return addRandomTile(addRandomTile(emptyGrid()));
}

function slideRowLeft(row: number[]): { row: number[]; gained: number } {
  const nums = row.filter((n) => n !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === nums[i + 1]) {
      const merged = nums[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(nums[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { row: out, gained };
}

function rotateCW(g: Grid): Grid {
  return g[0].map((_, c) => g.map((row) => row[c]).reverse());
}

function moveGrid(grid: Grid, dir: 'left' | 'right' | 'up' | 'down'): { grid: Grid; gained: number; moved: boolean } {
  let working = grid.map((r) => [...r]);
  const rotations = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  for (let i = 0; i < rotations; i++) working = rotateCW(working);

  let gained = 0;
  working = working.map((row) => {
    const res = slideRowLeft(row);
    gained += res.gained;
    return res.row;
  });

  for (let i = 0; i < (4 - rotations) % 4; i++) working = rotateCW(working);

  const moved = JSON.stringify(working) !== JSON.stringify(grid);
  return { grid: moved ? addRandomTile(working) : grid, gained, moved };
}

function canMove(g: Grid): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (g[r][c] === 0) return true;
      if (c < 3 && g[r][c] === g[r][c + 1]) return true;
      if (r < 3 && g[r][c] === g[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_STYLE: Record<number, string> = {
  0: 'bg-purple-100/60 text-transparent',
  2: 'bg-white text-[#3E1C71] border border-purple-200',
  4: 'bg-[#EDE2FA] text-[#3E1C71]',
  8: 'bg-[#D8B4FE] text-[#240E47]',
  16: 'bg-[#C084FC] text-white',
  32: 'bg-[#A855F7] text-white',
  64: 'bg-[#9333EA] text-white',
  128: 'bg-[#7E22CE] text-white',
  256: 'bg-[#6B21A8] text-amber-100',
  512: 'bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-white',
  1024: 'bg-gradient-to-br from-[#EC4899] to-[#F59E0B] text-white',
  2048: 'bg-gradient-to-br from-[#F59E0B] to-[#FDE047] text-[#240E47]',
};

export const Cozy2048Game: React.FC = () => {
  const { user, lang } = useApp();
  const bestKey = `mj_game_2048_best_${user?.id || 'guest'}`;
  const [grid, setGrid] = useState<Grid>(() => init2048());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem(bestKey) || 0));
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const gameOver = !canMove(grid);
  const reached2048 = grid.some((row) => row.some((v) => v >= 2048));

  const handleMove = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      setGrid((prev) => {
        const res = moveGrid(prev, dir);
        if (res.moved && res.gained > 0) {
          setScore((s) => {
            const next = s + res.gained;
            if (next > best) {
              setBest(next);
              localStorage.setItem(bestKey, String(next));
            }
            return next;
          });
        }
        return res.grid;
      });
    },
    [best, bestKey]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); handleMove('left'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); handleMove('right'); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); handleMove('up'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); handleMove('down'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleMove]);

  const restart = () => {
    setGrid(init2048());
    setScore(0);
  };

  return (
    <div className="mj-card rounded-3xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#240E47]">
            {t(lang, 'Cozy 2048 Bloom', 'কোজি ২০৪৮ ব্লুম')}
          </h2>
          <p className="text-xs text-gray-500">
            {t(lang, 'Swipe, use arrow keys, or tap arrows below to merge matching tiles.', 'সোয়াইপ করুন, অ্যারো কী ব্যবহার করুন বা নিচের বাটন চাপুন।')}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-full bg-purple-100 text-[#3E1C71]">
            {t(lang, 'Score', 'স্কোর')}: {score}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> {best}
          </span>
          <button
            type="button"
            onClick={restart}
            className="p-2 rounded-full bg-white border border-purple-200 text-[#5E2B97] hover:bg-purple-50"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {(gameOver || reached2048) && (
        <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200 text-center space-y-2">
          <p className="text-sm font-bold text-[#3E1C71] inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            {reached2048
              ? t(lang, 'You reached 2048! Keep going or restart!', 'অভিনন্দন! আপনি ২০৪৮ ছুঁয়েছেন!')
              : t(lang, `Nice cozy run! Final score: ${score}`, `দারুণ খেলেছেন! চূড়ান্ত স্কোর: ${score}`)}
          </p>
          {gameOver && (
            <div>
              <button type="button" onClick={restart} className="px-5 py-1.5 rounded-full mj-btn-primary text-xs font-bold">
                {t(lang, 'New Board', 'নতুন খেলা')}
              </button>
            </div>
          )}
        </div>
      )}

      <div
        onTouchStart={(e) => {
          const touch = e.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStart.current) return;
          const touch = e.changedTouches[0];
          const dx = touch.clientX - touchStart.current.x;
          const dy = touch.clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? 'right' : 'left');
          else handleMove(dy > 0 ? 'down' : 'up');
        }}
        className="max-w-xs mx-auto p-3 rounded-3xl bg-purple-200/60 border border-purple-300/60 grid grid-cols-4 gap-2 touch-none select-none"
      >
        {grid.flat().map((val, idx) => (
          <div
            key={idx}
            className={`aspect-square rounded-2xl flex items-center justify-center font-extrabold text-lg sm:text-xl transition-all ${
              TILE_STYLE[val] || 'bg-[#4B1D84] text-white'
            }`}
          >
            {val > 0 ? val : '·'}
          </div>
        ))}
      </div>

      {/* Touch-friendly D-pad controls */}
      <div className="flex flex-col items-center gap-1.5 pt-1">
        <button
          type="button"
          onClick={() => handleMove('up')}
          className="w-11 h-10 rounded-xl bg-white border border-purple-200 text-[#5E2B97] flex items-center justify-center shadow-sm active:scale-95"
          aria-label="Move up"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleMove('left')}
            className="w-11 h-10 rounded-xl bg-white border border-purple-200 text-[#5E2B97] flex items-center justify-center shadow-sm active:scale-95"
            aria-label="Move left"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleMove('down')}
            className="w-11 h-10 rounded-xl bg-white border border-purple-200 text-[#5E2B97] flex items-center justify-center shadow-sm active:scale-95"
            aria-label="Move down"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleMove('right')}
            className="w-11 h-10 rounded-xl bg-white border border-purple-200 text-[#5E2B97] flex items-center justify-center shadow-sm active:scale-95"
            aria-label="Move right"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
