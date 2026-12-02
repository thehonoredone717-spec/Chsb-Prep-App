import { useState, useEffect } from 'react';
import { Sparkles, X, Gift, Coins, Zap, TrendingUp, TrendingDown, Crown } from 'lucide-react';
import { UILanguage } from '../types/quiz';
import { playSound } from '../utils/sound';
import { UserCosmetics } from '../utils/xpAndStore';

interface MysteryBoxModalProps {
  lang: UILanguage;
  availableXp: number;
  cosmetics: UserCosmetics;
  onAwardBonusXp: (bonusXp: number, boxCost: number) => Promise<boolean>;
  onClose: () => void;
}

interface BoxTier {
  id: string;
  cost: number;
  name: { uz: string; en: string };
  desc: { uz: string; en: string };
  gradient: string;
  badge: { uz: string; en: string };
  minXp: number;
  maxXp: number;
}

const BOX_TIERS: BoxTier[] = [
  {
    id: 'standard',
    cost: 3000,
    name: { uz: 'Standard Sirli Slot (3K)', en: 'Standard Mystery Slot (3K)' },
    desc: {
      uz: '3,000 XP tikish. 70% minus, 30% plyus slot ehtimolligi.',
      en: 'Bet 3,000 XP. Slot machine 70% loss / 30% win.',
    },
    gradient: 'from-amber-500 via-rose-500 to-purple-600',
    badge: { uz: 'Boshlang‘ich', en: 'Standard' },
    minXp: 400,
    maxXp: 5200,
  },
  {
    id: 'advanced',
    cost: 10000,
    name: { uz: 'Ilg‘or Cursed Slot (10K)', en: 'Advanced Cursed Slot (10K)' },
    desc: {
      uz: '10,000 XP tikish. 70% uy foizi va yuqori risk.',
      en: 'Bet 10,000 XP. 70% house edge slot risk.',
    },
    gradient: 'from-blue-600 via-indigo-600 to-violet-700',
    badge: { uz: 'Ilg‘or', en: 'Advanced' },
    minXp: 1500,
    maxXp: 16500,
  },
  {
    id: 'complex_20k',
    cost: 20000,
    name: { uz: 'Kompleks JJK Slot Machine (20K)', en: 'Complex JJK Slot Machine (20K)' },
    desc: {
      uz: '20,000 XP tikish: 2,000 XP < x < 55,000 XP (70% minus xavfi)!',
      en: 'Bet 20,000 XP: 2,000 XP < x < 55,000 XP (70% slot loss rate)!',
    },
    gradient: 'from-rose-600 via-fuchsia-600 to-amber-500',
    badge: { uz: 'Kompleks Slot (70% Minus)', en: 'Complex Slot (70% Loss)' },
    minXp: 2005,
    maxXp: 54995,
  },
  {
    id: 'supreme_apex',
    cost: 50000,
    name: { uz: 'Oliy Apex JJK Crate (50K)', en: 'Supreme Apex JJK Crate (50K)' },
    desc: {
      uz: '50,000 XP tikish. Mifik darajadagi qattiq slot risk vaulti.',
      en: 'Bet 50,000 XP. Supreme mythic high-stakes slot machine.',
    },
    gradient: 'from-emerald-600 via-teal-600 to-cyan-600',
    badge: { uz: 'Mifik Apex', en: 'Mythic Apex' },
    minXp: 8000,
    maxXp: 110000,
  },
];

const SLOT_SYMBOLS = ['🌀', '🔴', '🟣', '🔥', '⚡', '⛩️', '💎', '⭐'];

export function MysteryBoxModal({
  lang,
  availableXp,
  onAwardBonusXp,
  onClose,
}: MysteryBoxModalProps) {
  const uz = lang === 'uz';
  const [selectedBoxId, setSelectedBoxId] = useState<string>('complex_20k');
  const [isSpinning, setIsSpinning] = useState(false);
  const [reel1, setReel1] = useState('🌀');
  const [reel2, setReel2] = useState('🟣');
  const [reel3, setReel3] = useState('⛩️');
  const [resultData, setResultData] = useState<{
    wonXp: number;
    netDiff: number;
    cost: number;
  } | null>(null);

  const currentBox = BOX_TIERS.find((b) => b.id === selectedBoxId) || BOX_TIERS[2];
  const canOpen = availableXp >= currentBox.cost;

  useEffect(() => {
    let interval: any;
    if (isSpinning) {
      interval = setInterval(() => {
        setReel1(SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
        setReel2(SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
        setReel3(SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
        playSound('click');
      }, 90);
    }
    return () => clearInterval(interval);
  }, [isSpinning]);

  const handleSpinSlots = async () => {
    if (!canOpen || isSpinning) return;
    setIsSpinning(true);
    playSound('warning');

    setTimeout(async () => {
      setIsSpinning(false);
      playSound('complete');

      const isLossRoll = Math.random() < 0.70;
      let rewardXp = 0;

      if (currentBox.id === 'complex_20k') {
        if (isLossRoll) {
          rewardXp = Math.floor(Math.random() * (19995 - 2005 + 1)) + 2005;
          setReel1('⚡');
          setReel2('🔴');
          setReel3('🌀');
        } else {
          rewardXp = Math.floor(Math.random() * (54995 - 20005 + 1)) + 20005;
          setReel1('🟣');
          setReel2('🟣');
          setReel3('🟣');
        }
      } else {
        if (isLossRoll) {
          rewardXp = Math.floor(Math.random() * (currentBox.cost - currentBox.minXp + 1)) + currentBox.minXp;
          if (rewardXp >= currentBox.cost) rewardXp = currentBox.cost - Math.floor(Math.random() * 500) - 100;
          if (rewardXp < 200) rewardXp = 200;
          setReel1('🔥');
          setReel2('⚡');
          setReel3('🌀');
        } else {
          rewardXp = Math.floor(Math.random() * (currentBox.maxXp - (currentBox.cost + 1) + 1)) + (currentBox.cost + 1);
          setReel1('⛩️');
          setReel2('⛩️');
          setReel3('⛩️');
        }
      }

      const netDiff = rewardXp - currentBox.cost;
      await onAwardBonusXp(rewardXp, currentBox.cost);
      setResultData({
        wonXp: rewardXp,
        netDiff,
        cost: currentBox.cost,
      });
    }, 2800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg rounded-3xl border border-amber-500/40 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-6 text-white shadow-2xl shadow-rose-600/40 sm:p-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="flex items-center gap-2 font-display text-lg font-black tracking-tight text-white">
            <Gift className="h-5 w-5 text-rose-500 animate-bounce" aria-hidden="true" />
            <span>{uz ? 'JJK Slot Machine Vault (70% Minus)' : 'JJK Slot Machine Vault (70% Loss)'}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white/70 transition-colors hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="py-6">
          {!resultData ? (
            <>
              {/* Box Selection Tabs */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {BOX_TIERS.map((box) => {
                  const isSelected = box.id === selectedBoxId;
                  const affordable = availableXp >= box.cost;
                  return (
                    <button
                      key={box.id}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setSelectedBoxId(box.id);
                      }}
                      className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition-all ${
                        isSelected
                          ? 'border-rose-500 bg-rose-950/60 shadow-lg ring-2 ring-rose-500/40 scale-[1.02]'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span className="text-[10px] font-black uppercase tracking-wider text-rose-400">
                        {uz ? box.badge.uz : box.badge.en}
                      </span>
                      <span className="font-mono-num mt-1 text-xs font-black text-white">
                        {box.cost.toLocaleString()} XP
                      </span>
                      {!affordable && (
                        <span className="mt-0.5 text-[9px] font-semibold text-rose-400">
                          {uz ? 'Yetarli emas' : 'Locked'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* ARCADE SLOT MACHINE REELS DISPLAY */}
              <div className="mt-6 text-center">
                <div className="relative mx-auto overflow-hidden rounded-2xl border-4 border-amber-500/80 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 shadow-[0_0_30px_rgba(245,158,11,0.4)]">
                  <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-amber-500/30 to-transparent pointer-events-none" />
                  
                  {/* Slot Bezel Header */}
                  <div className="mb-3 flex items-center justify-between px-2 text-[10px] font-black tracking-widest text-amber-400 uppercase">
                    <span className="flex items-center gap-1"><Crown className="h-3 w-3" /> JJK CURSED SLOT</span>
                    <span>70% HOUSE EDGE</span>
                  </div>

                  {/* 3 Slot Reels */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex h-24 items-center justify-center rounded-xl border-2 border-rose-500/60 bg-gradient-to-b from-slate-900 to-slate-950 text-4xl shadow-inner shadow-rose-500/50">
                      <span className={isSpinning ? 'animate-bounce blur-xs' : 'animate-scale-up'}>{reel1}</span>
                    </div>
                    <div className="flex h-24 items-center justify-center rounded-xl border-2 border-purple-500/60 bg-gradient-to-b from-slate-900 to-slate-950 text-4xl shadow-inner shadow-purple-500/50">
                      <span className={isSpinning ? 'animate-bounce blur-xs' : 'animate-scale-up'}>{reel2}</span>
                    </div>
                    <div className="flex h-24 items-center justify-center rounded-xl border-2 border-cyan-500/60 bg-gradient-to-b from-slate-900 to-slate-950 text-4xl shadow-inner shadow-cyan-500/50">
                      <span className={isSpinning ? 'animate-bounce blur-xs' : 'animate-scale-up'}>{reel3}</span>
                    </div>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-amber-500/30 to-transparent pointer-events-none" />
                </div>

                <h3 className="mt-4 font-display text-lg font-black text-white">
                  {uz ? currentBox.name.uz : currentBox.name.en}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {uz ? currentBox.desc.uz : currentBox.desc.en}
                </p>

                {currentBox.id === 'complex_20k' && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-1.5 text-xs font-black text-rose-200 animate-pulse">
                    <Zap className="h-4 w-4 text-rose-500" aria-hidden="true" />
                    <span>
                      {uz
                        ? '2,000 XP < x < 55,000 XP (70% Minus Slot Xavfi!)'
                        : '2,000 XP < x < 55,000 XP (70% Slot Loss Rate!)'}
                    </span>
                  </div>
                )}

                <div className="mt-6">
                  <button
                    type="button"
                    disabled={!canOpen || isSpinning}
                    onClick={() => void handleSpinSlots()}
                    className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-black text-white transition-all shadow-xl ${
                      canOpen && !isSpinning
                        ? 'bg-gradient-to-r from-amber-500 via-rose-600 to-purple-600 hover:scale-[1.01] shadow-rose-600/50 animate-pulse'
                        : 'cursor-not-allowed bg-slate-800 text-slate-500 shadow-none'
                    }`}
                  >
                    <Sparkles className={`h-4 w-4 ${isSpinning ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>
                      {isSpinning
                        ? uz
                          ? '🎰 Barabanlar aylanmoqda... ⚡'
                          : '🎰 Slot Reels Spinning... ⚡'
                        : uz
                          ? `SLOTNI AYLANTIRISH (${currentBox.cost.toLocaleString()} XP)`
                          : `SPIN SLOT MACHINE (${currentBox.cost.toLocaleString()} XP)`}
                    </span>
                  </button>
                  {!canOpen && (
                    <p className="mt-2 text-xs font-semibold text-rose-400">
                      {uz
                        ? `Yetarli XP yo‘q (Yana ${(currentBox.cost - availableXp).toLocaleString()} XP kerak)`
                        : `Not enough XP (Need ${(currentBox.cost - availableXp).toLocaleString()} more XP)`}
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="py-4 text-center animate-scale-up">
              <div
                className={`mx-auto flex h-28 w-28 items-center justify-center rounded-3xl shadow-2xl animate-bounce ${
                  resultData.netDiff >= 0
                    ? 'bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-600 shadow-emerald-500/70'
                    : 'bg-gradient-to-tr from-rose-600 via-red-600 to-amber-600 shadow-rose-600/70'
                }`}
              >
                {resultData.netDiff >= 0 ? (
                  <TrendingUp className="h-14 w-14 text-white animate-pulse" />
                ) : (
                  <TrendingDown className="h-14 w-14 text-white animate-pulse" />
                )}
              </div>

              <p
                className={`mt-4 text-xs font-black uppercase tracking-widest ${
                  resultData.netDiff >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {resultData.netDiff >= 0
                  ? uz
                    ? '✨ JACKPOT / SLOT PLYUS YUTUG‘I!'
                    : '✨ JACKPOT / SLOT NET WIN!'
                  : uz
                    ? '💥 SLOT UY FOIZI ZARARI (MINUS)!'
                    : '💥 SLOT HOUSE LOSS (MINUS)!'}
              </p>

              <h3 className="mt-2 font-display text-2xl font-black text-white animate-fade-in">
                {uz ? `Olingan Payout: ${resultData.wonXp.toLocaleString()} XP` : `Won Payout: ${resultData.wonXp.toLocaleString()} XP`}
              </h3>

              <p
                className={`mt-1 font-mono-num text-lg font-black ${
                  resultData.netDiff >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {resultData.netDiff >= 0
                  ? `+${resultData.netDiff.toLocaleString()} XP Net Gain`
                  : `${resultData.netDiff.toLocaleString()} XP Net Loss`}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                {uz
                  ? `Tikilgan narx: ${resultData.cost.toLocaleString()} XP (70% slot zarar ehtimolligi)`
                  : `Slot cost: ${resultData.cost.toLocaleString()} XP (70% Slot House Loss Rate)`}
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 px-4 text-sm font-black text-white transition-all hover:scale-105 shadow-lg shadow-rose-600/40"
                >
                  <span>{uz ? 'Ajoyib, davom etish' : 'Awesome, Continue'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
