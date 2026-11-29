import { STORE_BANNER_MAP } from '../utils/xpAndStore';

interface ProfileBannerArtProps {
  bannerId?: string;
  className?: string;
}

export function ProfileBannerArt({
  bannerId,
  className = 'h-32 w-full',
}: ProfileBannerArtProps) {
  const banner = bannerId ? STORE_BANNER_MAP[bannerId] : undefined;

  if (!banner) {
    return (
      <div
        aria-hidden="true"
        className={`relative overflow-hidden bg-gradient-to-r from-slate-800 via-teal-800 to-slate-900 ${className}`}
      >
        <div className="banner-pattern-grid absolute inset-0 opacity-35" />
        <div className="banner-pattern-waves absolute inset-0 opacity-75" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-white/10" />
      </div>
    );
  }

  const patternClass =
    banner.patternKind === 'grid'
      ? 'banner-pattern-grid'
      : banner.patternKind === 'stars'
        ? 'banner-pattern-stars'
        : banner.patternKind === 'mosaic'
          ? 'banner-pattern-mosaic'
          : banner.patternKind === 'horizon'
            ? 'banner-pattern-horizon'
            : 'banner-pattern-waves';

  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden ${banner.bgClass} ${className}`}
    >
      <div className={`${patternClass} absolute inset-0 opacity-90`} />
      {banner.accentGlowClass && (
        <div
          className={`absolute inset-0 bg-gradient-to-tr ${banner.accentGlowClass}`}
        />
      )}
      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-950/30 to-transparent" />
    </div>
  );
}
