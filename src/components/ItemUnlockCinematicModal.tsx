import { useEffect, useState } from 'react';
import { Crown, Flame, RotateCcw, Sparkles, X, Zap } from 'lucide-react';
import { playSound } from '../utils/sound';
import { UILanguage } from '../types/quiz';
import { ProfileBannerArt } from './ProfileBannerArt';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

export interface CinematicStoreItem {
  type: 'title' | 'frame' | 'banner';
  id: string;
  label: { uz: string; en: string };
  tier: string;
  description: { uz: string; en: string };
  previewOnly?: boolean;
}

interface ItemUnlockCinematicModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: UILanguage;
  item: CinematicStoreItem | null;
  userName: string;
  userPhotoUrl?: string;
  isTeacher: boolean;
}

function getTechniquePalette(id: string, tier: string): {
  primary: string;
  secondary: string;
  glow: string;
  badgeText: string;
} {
  if (id.includes('lapse_blue') || id.includes('infinite_void')) {
    return {
      primary: '#38bdf8',
      secondary: '#4f46e5',
      glow: 'shadow-sky-500/50',
      badgeText: 'text-sky-300 border-sky-400/50 bg-sky-500/20',
    };
  }
  if (id.includes('reversal_red') || id.includes('malevolent_shrine') || id.includes('black_flash') || id.includes('crimson')) {
    return {
      primary: '#ef4444',
      secondary: '#f59e0b',
      glow: 'shadow-red-600/50',
      badgeText: 'text-rose-300 border-rose-400/50 bg-rose-500/20',
    };
  }
  if (id.includes('hollow_purple')) {
    return {
      primary: '#d946ef',
      secondary: '#38bdf8',
      glow: 'shadow-fuchsia-600/55',
      badgeText: 'text-fuchsia-300 border-fuchsia-400/50 bg-fuchsia-500/20',
    };
  }
  if (id.includes('divine_flame') || id.includes('solar') || id.includes('phoenix') || id.includes('gold')) {
    return {
      primary: '#f97316',
      secondary: '#fbbf24',
      glow: 'shadow-amber-500/55',
      badgeText: 'text-amber-300 border-amber-400/50 bg-amber-500/20',
    };
  }
  if (tier === 'mythic') {
    return {
      primary: '#f43f5e',
      secondary: '#a855f7',
      glow: 'shadow-rose-500/50',
      badgeText: 'text-rose-300 border-rose-400/50 bg-rose-500/20',
    };
  }
  if (tier === 'legendary') {
    return {
      primary: '#fbbf24',
      secondary: '#f97316',
      glow: 'shadow-amber-500/45',
      badgeText: 'text-amber-300 border-amber-400/50 bg-amber-500/20',
    };
  }
  return {
    primary: '#14b8a6',
    secondary: '#38bdf8',
    glow: 'shadow-teal-500/40',
    badgeText: 'text-teal-300 border-teal-400/50 bg-teal-500/20',
  };
}

export function ItemUnlockCinematicModal({
  isOpen,
  onClose,
  lang,
  item,
  userName,
  userPhotoUrl,
  isTeacher,
}: ItemUnlockCinematicModalProps) {
  const uz = lang === 'uz';
  const [phase, setPhase] = useState<'charging' | 'revealed'>('charging');
  const [replayNonce, setReplayNonce] = useState(0);

  useEffect(() => {
    if (!isOpen || !item) return;
    setPhase('charging');
    playSound('click');
    const timer = window.setTimeout(() => {
      setPhase('revealed');
      playSound('complete');
    }, 880);
    return () => window.clearTimeout(timer);
  }, [isOpen, item, replayNonce]);

  if (!isOpen || !item) return null;

  const palette = getTechniquePalette(item.id, item.tier);
  const isJjk =
    item.id.includes('jjk') ||
    item.id.includes('egoist') ||
    item.tier === 'mythic' ||
    item.tier === 'legendary';

  const typeLabel =
    item.type === 'banner'
      ? uz
        ? 'BANNER'
        : 'BANNER'
      : item.type === 'frame'
        ? uz
          ? 'RAMKA'
          : 'FRAME'
        : uz
          ? 'TITUL'
          : 'TITLE';

  return (
    <div
      onClick={onClose}
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-slate-900 via-slate-950 to-black p-6 text-white shadow-2xl ${palette.glow} sm:p-8`}
      >
        {/* Dynamic Technique Ambient Aura */}
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-30 blur-3xl"
          style={{ backgroundColor: palette.primary }}
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full opacity-30 blur-3xl"
          style={{ backgroundColor: palette.secondary }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label={uz ? 'Yopish' : 'Close'}
          className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-2 text-white/75 transition-colors hover:bg-white/20 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {phase === 'charging' ? (
          <div className="flex min-h-[340px] flex-col items-center justify-center py-6 text-center">
            <div className="relative flex h-44 w-44 items-center justify-center">
              {/* Outer spinning sacred / cursed seal */}
              <svg
                viewBox="0 0 180 180"
                className="store-seal-charge absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle
                  cx="90"
                  cy="90"
                  r="76"
                  fill="none"
                  stroke={palette.primary}
                  strokeWidth="3"
                  strokeDasharray="14 8"
                />
                <circle
                  cx="90"
                  cy="90"
                  r="58"
                  fill="none"
                  stroke={palette.secondary}
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                />
                <polygon
                  points="90,18 152,126 28,126"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.8"
                  strokeOpacity="0.8"
                />
                <polygon
                  points="90,162 152,54 28,54"
                  fill="none"
                  stroke={palette.primary}
                  strokeWidth="1.8"
                  strokeOpacity="0.85"
                />
              </svg>

              {/* Center core orb */}
              <div
                className="flex h-20 w-20 animate-pulse items-center justify-center rounded-full shadow-2xl"
                style={{
                  background: `radial-gradient(circle, #ffffff 0%, ${palette.primary} 55%, ${palette.secondary} 100%)`,
                  boxShadow: `0 0 42px ${palette.primary}`,
                }}
              >
                {item.type === 'banner' ? (
                  <Flame className="h-9 w-9 text-slate-950" aria-hidden="true" />
                ) : item.type === 'frame' ? (
                  <Crown className="h-9 w-9 text-slate-950" aria-hidden="true" />
                ) : (
                  <Zap className="h-9 w-9 text-slate-950" aria-hidden="true" />
                )}
              </div>
            </div>

            <p className="mt-4 text-xs font-black uppercase tracking-[0.25em] text-white/80 animate-pulse">
              {item.previewOnly
                ? uz
                  ? 'OCHILISH ANIMATSIYASI ISHGA TUSHMOQDA...'
                  : 'ACTIVATING OPENING SEQUENCE...'
                : uz
                  ? 'ENERGIYA TO‘PLANMOQDA...'
                  : 'CHARGING TECHNIQUE...'}
            </p>
            <p className="mt-1 font-display text-lg font-extrabold text-white/95">
              {uz ? item.label.uz : item.label.en}
            </p>
          </div>
        ) : (
          <div className="store-reveal-pop relative">
            {/* Shockwave burst ring on reveal */}
            <div
              className="store-shockwave-burst pointer-events-none absolute left-1/2 top-1/2 -ml-24 -mt-24 h-48 w-48 rounded-full border-2"
              style={{ borderColor: palette.primary }}
            />

            <div className="text-center">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs font-black uppercase tracking-widest ${palette.badgeText}`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {item.previewOnly
                    ? uz
                      ? 'JONLI OCHILISH NAMOYISHI'
                      : 'OPENING ANIMATION PREVIEW'
                    : uz
                      ? 'YANGI BUYUM OCHILDI!'
                      : 'NEW ITEM UNLOCKED!'}
                </span>
              </div>

              <h2 className="mt-4 font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
                {uz ? item.label.uz : item.label.en}
              </h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
                {item.tier.toUpperCase()} · {typeLabel}
              </p>
            </div>

            {/* Revealed Preview Showcase */}
            <div className="my-6 overflow-hidden rounded-2xl border border-white/15 bg-slate-950/80 p-4 shadow-inner">
              {item.type === 'banner' && (
                <div className="overflow-hidden rounded-xl ring-1 ring-white/15 shadow-lg">
                  <ProfileBannerArt bannerId={item.id} className="h-44 w-full" />
                </div>
              )}

              {item.type === 'frame' && (
                <div className="flex flex-col items-center justify-center py-6">
                  <div className="relative scale-110">
                    <UserAvatarFrame
                      name={userName}
                      isTeacher={isTeacher}
                      frameId={item.id}
                      photoUrl={userPhotoUrl}
                      size="xl"
                    />
                  </div>
                  <p className="mt-5 text-xs text-slate-400">
                    {item.previewOnly
                      ? uz
                        ? 'Profil ramkasi jonli ko‘rinishi'
                        : 'Live avatar frame showcase'
                      : uz
                        ? 'Profil ramkasi muvaffaqiyatli qo‘shildi'
                        : 'Avatar frame successfully unlocked'}
                  </p>
                </div>
              )}

              {item.type === 'title' && (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="rounded-xl border border-amber-500/35 bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950/30 px-7 py-5 text-center shadow-lg">
                    <p className="text-xs font-semibold text-slate-400">{userName}</p>
                    <div className="mt-2">
                      <UserTitleLabel titleId={item.id} lang={lang} className="text-lg font-black" />
                    </div>
                  </div>
                </div>
              )}

              <div
                className={`mt-4 rounded-xl border p-3 text-center text-xs ${
                  isJjk
                    ? 'border-rose-500/30 bg-rose-950/20 text-rose-200'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                {uz ? item.description.uz : item.description.en}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setReplayNonce((n) => n + 1)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white transition-colors hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{uz ? 'Qayta ko‘rish' : 'Replay'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] flex-1 max-w-xs items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-rose-600 to-purple-600 px-6 text-sm font-black text-white shadow-lg shadow-rose-600/35 transition-transform hover:scale-[1.02]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {item.previewOnly
                    ? uz
                      ? 'Yopish'
                      : 'Close'
                    : uz
                      ? 'Ajoyib! Davom etish'
                      : 'Awesome! Continue'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
