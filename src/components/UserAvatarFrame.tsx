import { Crown, ShieldCheck, Sparkles } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { UILanguage } from '../types/quiz';
import {
  FrameOrnamentKind,
  STORE_FRAME_MAP,
  STORE_TITLE_MAP,
  StoreFrameItem,
} from '../utils/xpAndStore';

interface UserAvatarFrameProps {
  name: string;
  isTeacher?: boolean;
  frameId?: string;
  photoUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<UserAvatarFrameProps['size']>,
  { outer: string; padding: string; text: string; icon: string; crown: string }
> = {
  xs: {
    outer: 'h-7 w-7',
    padding: 'p-[2px]',
    text: 'text-[10px]',
    icon: 'h-3.5 w-3.5',
    crown: '-top-2 h-3 w-3',
  },
  sm: {
    outer: 'h-9 w-9',
    padding: 'p-[2.5px]',
    text: 'text-xs',
    icon: 'h-4 w-4',
    crown: '-top-2.5 h-3.5 w-3.5',
  },
  md: {
    outer: 'h-11 w-11',
    padding: 'p-[3px]',
    text: 'text-sm',
    icon: 'h-5 w-5',
    crown: '-top-2.5 h-4 w-4',
  },
  lg: {
    outer: 'h-14 w-14',
    padding: 'p-[3.5px]',
    text: 'text-lg',
    icon: 'h-6 w-6',
    crown: '-top-3 h-4.5 w-4.5',
  },
  xl: {
    outer: 'h-20 w-20',
    padding: 'p-[4px]',
    text: 'text-2xl',
    icon: 'h-8 w-8',
    crown: '-top-3.5 h-5.5 w-5.5',
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function inferFrameOrnament(frame: StoreFrameItem): FrameOrnamentKind {
  if (frame.ornament) return frame.ornament;
  const id = frame.id;
  if (id.includes('shrine')) return 'shrine';
  if (id.includes('hollow_purple') || id.includes('infinity')) return 'infinity';
  if (id.includes('void') || id.includes('shadow') || id.includes('nebula')) return 'void';
  if (id.includes('flash') || id.includes('boogie') || id.includes('clash')) return 'lightning';
  if (id.includes('flame') || id.includes('nova') || id.includes('eclipse')) return 'flames';
  if (id.includes('matrix') || id.includes('cyber') || id.includes('neon') || id.includes('math')) return 'gear';
  if (id.includes('atom') || id.includes('vortex') || id.includes('gamble') || id.includes('idle')) return 'orbit';
  if (id.includes('crystal') || id.includes('prism') || id.includes('diamond') || id.includes('emerald')) return 'crystal';
  if (id.includes('crown') || id.includes('phoenix') || id.includes('royal') || id.includes('omnipotence')) return 'crown';
  if (id.includes('aurora') || id.includes('halo') || id.includes('six_eyes')) return 'halo';
  return 'stars';
}

function FrameOrnamentOverlay({
  ornament,
  tier,
  size,
}: {
  ornament: FrameOrnamentKind;
  tier: StoreFrameItem['tier'];
  size: NonNullable<UserAvatarFrameProps['size']>;
}) {
  const uid = useId().replace(/:/g, '');
  if (size === 'xs' || size === 'sm') return null;

  const accent =
    tier === 'mythic'
      ? '#f43f5e'
      : tier === 'legendary'
        ? '#fbbf24'
        : tier === 'epic'
          ? '#38bdf8'
          : tier === 'rare'
            ? '#34d399'
            : '#94a3b8';

  const secondary =
    ornament === 'flames' || ornament === 'shrine'
      ? '#fb923c'
      : ornament === 'infinity'
        ? '#d946ef'
        : '#ffffff';

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-2.5 z-20 h-[calc(100%+20px)] w-[calc(100%+20px)] overflow-visible"
    >
      <defs>
        <linearGradient id={`orn-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
      </defs>

      {ornament === 'flames' && (
        <g>
          <path d="M16 40 Q4 24 22 14 Q22 28 32 30 Z" fill={`url(#orn-${uid})`} opacity="0.9" />
          <path d="M104 80 Q116 96 98 106 Q98 92 88 90 Z" fill={`url(#orn-${uid})`} opacity="0.9" />
          <circle cx="96" cy="22" r="2.8" fill={accent} />
          <circle cx="24" cy="96" r="2.5" fill={secondary} />
        </g>
      )}

      {ornament === 'lightning' && (
        <g fill="none" stroke={`url(#orn-${uid})`} strokeWidth="2.6" strokeLinecap="round">
          <polyline points="14,28 24,22 18,36 28,32" />
          <polyline points="106,92 96,98 102,84 92,88" />
          <polyline points="96,18 103,26 95,29" />
        </g>
      )}

      {ornament === 'petals' && (
        <g fill={accent} opacity="0.88">
          <ellipse cx="20" cy="24" rx="6" ry="3.2" transform="rotate(-35 20 24)" />
          <ellipse cx="100" cy="96" rx="6" ry="3.2" transform="rotate(-35 100 96)" />
          <ellipse cx="98" cy="24" rx="5" ry="2.8" transform="rotate(35 98 24)" fill="#fbcfe8" />
          <ellipse cx="22" cy="96" rx="5" ry="2.8" transform="rotate(35 22 96)" fill="#fbcfe8" />
        </g>
      )}

      {ornament === 'orbit' && (
        <g>
          <ellipse
            cx="60"
            cy="60"
            rx="56"
            ry="18"
            transform="rotate(-24 60 60)"
            fill="none"
            stroke={`url(#orn-${uid})`}
            strokeWidth="1.8"
            strokeOpacity="0.85"
          />
          <circle cx="14" cy="80" r="3.8" fill={accent} />
          <circle cx="106" cy="40" r="3.4" fill="#ffffff" />
        </g>
      )}

      {ornament === 'swords' && (
        <g>
          <line x1="12" y1="108" x2="108" y2="12" stroke="#e2e8f0" strokeWidth="2.5" strokeOpacity="0.7" />
          <line x1="108" y1="108" x2="12" y2="12" stroke={accent} strokeWidth="2.5" strokeOpacity="0.75" />
          <circle cx="16" cy="104" r="3" fill={accent} />
          <circle cx="104" cy="104" r="3" fill={accent} />
        </g>
      )}

      {ornament === 'shrine' && (
        <g>
          <path d="M26 16 Q60 6 94 16" fill="none" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="34" y1="22" x2="86" y2="22" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.85" />
          <circle cx="14" cy="60" r="2.5" fill={accent} />
          <circle cx="106" cy="60" r="2.5" fill={accent} />
        </g>
      )}

      {ornament === 'void' && (
        <g>
          <circle
            cx="60"
            cy="60"
            r="53"
            fill="none"
            stroke={accent}
            strokeWidth="1.6"
            strokeDasharray="6 6"
            strokeOpacity="0.75"
          />
          <circle cx="12" cy="44" r="3" fill="#a855f7" />
          <circle cx="108" cy="76" r="3" fill="#38bdf8" />
        </g>
      )}

      {ornament === 'crystal' && (
        <g fill={`url(#orn-${uid})`} stroke="#ffffff" strokeWidth="0.9">
          <polygon points="60,2 65,10 60,18 55,10" />
          <polygon points="60,102 65,110 60,118 55,110" />
          <polygon points="2,60 10,55 18,60 10,65" />
          <polygon points="102,60 110,55 118,60 110,65" />
        </g>
      )}

      {ornament === 'wings' && (size === 'lg' || size === 'xl') && (
        <g fill={`url(#orn-${uid})`} opacity="0.88">
          <path d="M12 52 Q-2 36 6 24 Q14 40 20 44 Z" />
          <path d="M12 66 Q-2 72 4 84 Q14 74 20 70 Z" />
          <path d="M108 52 Q122 36 114 24 Q106 40 100 44 Z" />
          <path d="M108 66 Q122 72 116 84 Q106 74 100 70 Z" />
        </g>
      )}

      {ornament === 'gear' && (
        <circle
          cx="60"
          cy="60"
          r="53"
          fill="none"
          stroke={`url(#orn-${uid})`}
          strokeWidth="3"
          strokeDasharray="4 5"
          strokeOpacity="0.78"
        />
      )}

      {ornament === 'crescent' && (
        <g>
          <path d="M98 16 A11 11 0 1 0 108 28 A8 8 0 1 1 98 16 Z" fill={accent} />
          <circle cx="22" cy="94" r="2.6" fill="#ffffff" />
        </g>
      )}

      {ornament === 'dragon' && (
        <g fill="none" stroke={`url(#orn-${uid})`} strokeWidth="2.6" strokeLinecap="round">
          <path d="M24 22 Q10 10 18 4" />
          <path d="M96 22 Q110 10 102 4" />
          <circle cx="16" cy="88" r="3" fill={accent} stroke="none" />
          <circle cx="104" cy="88" r="3" fill={accent} stroke="none" />
        </g>
      )}

      {ornament === 'infinity' && (
        <g>
          <path
            d="M46 108 C40 108 40 100 46 100 C53 100 67 108 74 108 C80 108 80 100 74 100 C67 100 53 108 46 108 Z"
            fill="none"
            stroke={`url(#orn-${uid})`}
            strokeWidth="2.4"
          />
          <circle cx="14" cy="60" r="3.4" fill="#38bdf8" />
          <circle cx="106" cy="60" r="3.4" fill="#ef4444" />
        </g>
      )}

      {ornament === 'halo' && (
        <ellipse
          cx="60"
          cy="10"
          rx="26"
          ry="5.5"
          fill="none"
          stroke={`url(#orn-${uid})`}
          strokeWidth="2.4"
          strokeOpacity="0.92"
        />
      )}

      {(ornament === 'stars' || ornament === 'crown') && (
        <g fill={accent}>
          <path d="M18 16 L20 21 L25 23 L20 25 L18 30 L16 25 L11 23 L16 21 Z" />
          <path d="M102 90 L104 94 L108 96 L104 98 L102 102 L100 98 L96 96 L100 94 Z" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
}

export function UserAvatarFrame({
  name,
  isTeacher = false,
  frameId,
  photoUrl,
  size = 'sm',
  className = '',
}: UserAvatarFrameProps) {
  const frame = frameId ? STORE_FRAME_MAP[frameId] : undefined;
  const dims = SIZE_CLASSES[size];
  const initials = getInitials(name);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [photoUrl]);

  const cleanPhotoUrl = photoUrl && !imgError ? photoUrl.trim() : '';

  const innerContent = cleanPhotoUrl ? (
    <img
      src={cleanPhotoUrl}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="h-full w-full rounded-full object-cover"
    />
  ) : isTeacher ? (
    <ShieldCheck className={frame ? dims.icon : `${dims.icon} text-teal-700`} aria-hidden="true" />
  ) : (
    <span>{initials}</span>
  );

  if (!frame) {
    return (
      <div
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 font-display font-bold text-slate-700 ${dims.outer} ${dims.text} ${className}`}
      >
        {innerContent}
      </div>
    );
  }

  const ornament = inferFrameOrnament(frame);

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${dims.outer} ${className}`}>
      {frame.hasCrown && (
        <Crown
          className={`pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 fill-amber-400 text-amber-500 drop-shadow-xs ${dims.crown}`}
          aria-hidden="true"
        />
      )}

      <FrameOrnamentOverlay ornament={ornament} tier={frame.tier} size={size} />

      <div
        className={`relative flex h-full w-full items-center justify-center rounded-full ${dims.padding} ${frame.outerGlowClass}`}
      >
        {/* Ring layer (rotates smoothly for animated epic/legendary/mythic frames) */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full ${frame.ringClass} ${
            frame.isAnimated ? 'store-frame-spin' : ''
          }`}
        />

        {/* Inner avatar disc */}
        <span
          className={`relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-full font-display font-extrabold tracking-tight ${frame.innerBgClass} ${dims.text}`}
        >
          {innerContent}
        </span>
      </div>
    </div>
  );
}

interface UserTitleLabelProps {
  titleId?: string;
  lang: UILanguage;
  className?: string;
}

export function UserTitleLabel({ titleId, lang, className = '' }: UserTitleLabelProps) {
  const item = titleId ? STORE_TITLE_MAP[titleId] : undefined;
  if (!item) return null;

  const label = lang === 'uz' ? item.label.uz : item.label.en;
  const showSparkle = item.tier === 'legendary' || item.tier === 'mythic';

  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap text-xs tracking-tight ${item.textClass} ${className}`}
    >
      {showSparkle && (
        <Sparkles className="h-3 w-3 shrink-0 text-amber-500" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}
