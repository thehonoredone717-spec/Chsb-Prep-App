import {
  ArrowRight,
  Check,
  CheckCircle2,
  Coins,
  Crown,
  Eye,
  Flame,
  Gift,
  History,
  Image,
  Lock,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Trophy,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { UserProfile } from '../firebase';
import { UILanguage } from '../types/quiz';
import { playSound } from '../utils/sound';
import {
  STORE_BANNERS,
  STORE_BANNER_MAP,
  STORE_FRAMES,
  STORE_FRAME_MAP,
  STORE_TIER_META,
  STORE_TITLES,
  STORE_TITLE_MAP,
  StoreBannerItem,
  StoreFrameItem,
  StoreTier,
  StoreTitleItem,
  UserCosmetics,
  XpOrderRecord,
  getStoreTierLabel,
  getVisibleStoreTitles,
} from '../utils/xpAndStore';
import { BuyXpSection } from './BuyXpSection';
import { AppView } from './TopBar';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';
import { MysteryBoxModal } from './MysteryBoxModal';
import { ProfileBannerArt } from './ProfileBannerArt';
import { CinematicStoreItem, ItemUnlockCinematicModal } from './ItemUnlockCinematicModal';

export type StoreTab = 'all' | 'titles' | 'frames' | 'banners' | 'owned' | 'buy_xp' | 'history';

interface StoreViewProps {
  lang: UILanguage;
  userProfile: UserProfile;
  userEmail?: string;
  isTeacher: boolean;
  isFullAdmin?: boolean;
  earnedXp: number;
  cosmetics: UserCosmetics;
  cosmeticsMap?: Record<string, UserCosmetics>;
  xpOrders?: XpOrderRecord[];
  requestedTab?: { tab: StoreTab; nonce: number } | null;
  savingItemId: string | null;
  storeError: string | null;
  onBuyTitle: (item: StoreTitleItem) => Promise<boolean>;
  onBuyFrame: (item: StoreFrameItem) => Promise<boolean>;
  onBuyBanner: (item: StoreBannerItem) => Promise<boolean>;
  onEquipTitle: (titleId: string) => Promise<boolean>;
  onEquipFrame: (frameId: string) => Promise<boolean>;
  onEquipBanner: (bannerId: string) => Promise<boolean>;
  onAwardBonusXp: (bonusXp: number, boxCost: number) => Promise<boolean>;
  onNavigate: (view: AppView) => void;
}

export function StoreView({
  lang,
  userProfile,
  userEmail,
  isTeacher,
  isFullAdmin = false,
  earnedXp,
  cosmetics,
  cosmeticsMap = {},
  xpOrders = [],
  requestedTab = null,
  savingItemId,
  storeError,
  onBuyTitle,
  onBuyFrame,
  onBuyBanner,
  onEquipTitle,
  onEquipFrame,
  onEquipBanner,
  onAwardBonusXp,
  onNavigate,
}: StoreViewProps) {
  const uz = lang === 'uz';
  const [activeTab, setActiveTab] = useState<StoreTab>(() => requestedTab?.tab ?? 'all');
  const [previewTitleId, setPreviewTitleId] = useState<string | null>(null);
  const [previewFrameId, setPreviewFrameId] = useState<string | null>(null);
  const [previewBannerId, setPreviewBannerId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [showMysteryBox, setShowMysteryBox] = useState(false);
  const [tierFilter, setTierFilter] = useState<'all' | StoreTier>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [unlockedItem, setUnlockedItem] = useState<CinematicStoreItem | null>(null);

  useEffect(() => {
    if (requestedTab?.tab) {
      setActiveTab(requestedTab.tab);
    }
  }, [requestedTab?.nonce, requestedTab?.tab]);

  const pendingOrdersCount = useMemo(
    () => xpOrders.filter((o) => o.status === 'pending').length,
    [xpOrders]
  );

  const availableXp = Math.max(0, earnedXp - cosmetics.spentXp);

  const effectiveTitleId = previewTitleId ?? cosmetics.equippedTitle;
  const effectiveFrameId = previewFrameId ?? cosmetics.equippedFrame;
  const effectiveBannerId = previewBannerId ?? cosmetics.equippedBanner;
  const isPreviewing =
    previewTitleId !== null || previewFrameId !== null || previewBannerId !== null;

  const ownedTitleSet = useMemo(() => new Set(cosmetics.ownedTitles), [cosmetics.ownedTitles]);
  const ownedFrameSet = useMemo(() => new Set(cosmetics.ownedFrames), [cosmetics.ownedFrames]);
  const ownedBannerSet = useMemo(() => new Set(cosmetics.ownedBanners), [cosmetics.ownedBanners]);

  const eligibleTitles = useMemo(
    () =>
      getVisibleStoreTitles({
        uid: userProfile.uid,
        email: userEmail || userProfile.email,
        username: userProfile.username,
        displayName: userProfile.displayName,
      }),
    [userProfile.uid, userProfile.email, userProfile.username, userProfile.displayName, userEmail]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFilteredView = tierFilter !== 'all' || normalizedQuery.length > 0;

  const matchesSearchAndTier = (item: {
    tier: StoreTier;
    label: { uz: string; en: string };
    description: { uz: string; en: string };
    id: string;
  }) => {
    if (tierFilter !== 'all' && item.tier !== tierFilter) return false;
    if (!normalizedQuery) return true;
    return (
      item.label.uz.toLowerCase().includes(normalizedQuery) ||
      item.label.en.toLowerCase().includes(normalizedQuery) ||
      item.description.uz.toLowerCase().includes(normalizedQuery) ||
      item.description.en.toLowerCase().includes(normalizedQuery) ||
      item.id.toLowerCase().includes(normalizedQuery)
    );
  };

  const visibleTitles = useMemo(() => {
    if (activeTab === 'frames' || activeTab === 'banners' || activeTab === 'buy_xp' || activeTab === 'history') return [];
    const base =
      activeTab === 'owned'
        ? STORE_TITLES.filter(
            (t: StoreTitleItem) =>
              ownedTitleSet.has(t.id) &&
              (eligibleTitles.some((e) => e.id === t.id) || ownedTitleSet.has(t.id))
          )
        : eligibleTitles;
    const filtered = base.filter(matchesSearchAndTier);
    return activeTab === 'all' && !isFilteredView ? filtered.slice(0, 12) : filtered;
  }, [activeTab, ownedTitleSet, eligibleTitles, tierFilter, normalizedQuery, isFilteredView]);

  const visibleFrames = useMemo(() => {
    if (activeTab === 'titles' || activeTab === 'banners' || activeTab === 'buy_xp' || activeTab === 'history') return [];
    const base =
      activeTab === 'owned'
        ? STORE_FRAMES.filter((f: StoreFrameItem) => ownedFrameSet.has(f.id))
        : STORE_FRAMES;
    const filtered = base.filter(matchesSearchAndTier);
    return activeTab === 'all' && !isFilteredView ? filtered.slice(0, 12) : filtered;
  }, [activeTab, ownedFrameSet, tierFilter, normalizedQuery, isFilteredView]);

  const visibleBanners = useMemo(() => {
    if (activeTab === 'titles' || activeTab === 'frames' || activeTab === 'buy_xp' || activeTab === 'history') return [];
    const base =
      activeTab === 'owned'
        ? STORE_BANNERS.filter((b: StoreBannerItem) => ownedBannerSet.has(b.id))
        : STORE_BANNERS;
    const filtered = base.filter(matchesSearchAndTier);
    return activeTab === 'all' && !isFilteredView ? filtered.slice(0, 12) : filtered;
  }, [activeTab, ownedBannerSet, tierFilter, normalizedQuery, isFilteredView]);

  const userOrders = useMemo(() => {
    if (isFullAdmin) return xpOrders;
    return xpOrders.filter((o) => o.userId === userProfile.uid);
  }, [xpOrders, isFullAdmin, userProfile.uid]);

  const triggerOpeningAnimation = (
    type: 'title' | 'frame' | 'banner',
    item: { id: string; label: { uz: string; en: string }; tier: string; description: { uz: string; en: string } }
  ) => {
    setUnlockedItem({
      type,
      id: item.id,
      label: item.label,
      tier: item.tier,
      description: item.description,
      previewOnly: true,
    });
  };

  const handleBuyTitleClick = async (item: StoreTitleItem) => {
    if (availableXp < item.price || savingItemId) return;
    const ok = await onBuyTitle(item);
    if (ok) {
      playSound('complete');
      setPreviewTitleId(null);
      setUnlockedItem({
        type: 'title',
        id: item.id,
        label: item.label,
        tier: item.tier,
        description: item.description,
      });
    }
  };

  const handleBuyFrameClick = async (item: StoreFrameItem) => {
    if (availableXp < item.price || savingItemId) return;
    const ok = await onBuyFrame(item);
    if (ok) {
      playSound('complete');
      setPreviewFrameId(null);
      setUnlockedItem({
        type: 'frame',
        id: item.id,
        label: item.label,
        tier: item.tier,
        description: item.description,
      });
    }
  };

  const handleBuyBannerClick = async (item: StoreBannerItem) => {
    if (availableXp < item.price || savingItemId) return;
    const ok = await onBuyBanner(item);
    if (ok) {
      playSound('complete');
      setPreviewBannerId(null);
      setUnlockedItem({
        type: 'banner',
        id: item.id,
        label: item.label,
        tier: item.tier,
        description: item.description,
      });
    }
  };

  const handleEquipTitleClick = async (titleId: string) => {
    if (savingItemId) return;
    const nextId = cosmetics.equippedTitle === titleId ? '' : titleId;
    const ok = await onEquipTitle(nextId);
    if (ok) {
      playSound('click');
      setPreviewTitleId(null);
    }
  };

  const handleEquipFrameClick = async (frameId: string) => {
    if (savingItemId) return;
    const nextId = cosmetics.equippedFrame === frameId ? '' : frameId;
    const ok = await onEquipFrame(nextId);
    if (ok) {
      playSound('click');
      setPreviewFrameId(null);
    }
  };

  const handleEquipBannerClick = async (bannerId: string) => {
    if (savingItemId) return;
    const nextId = cosmetics.equippedBanner === bannerId ? '' : bannerId;
    const ok = await onEquipBanner(nextId);
    if (ok) {
      playSound('click');
      setPreviewBannerId(null);
    }
  };

  const equippedTitleObj = cosmetics.equippedTitle
    ? STORE_TITLE_MAP[cosmetics.equippedTitle]
    : undefined;
  const equippedFrameObj = cosmetics.equippedFrame
    ? STORE_FRAME_MAP[cosmetics.equippedFrame]
    : undefined;
  const equippedBannerObj = cosmetics.equippedBanner
    ? STORE_BANNER_MAP[cosmetics.equippedBanner]
    : undefined;

  const totalOwnedCount =
    cosmetics.ownedTitles.length +
    cosmetics.ownedFrames.length +
    cosmetics.ownedBanners.length;
  const totalStoreCount =
    eligibleTitles.length + STORE_FRAMES.length + STORE_BANNERS.length;

  return (
    <section className="space-y-6">
      {/* Live Profile Showcase & XP Balance Header */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="relative">
          <ProfileBannerArt bannerId={effectiveBannerId} className="h-24 w-full sm:h-32" />
          <div className="absolute right-4 top-3 rounded-lg bg-slate-950/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
            {effectiveBannerId
              ? uz
                ? STORE_BANNER_MAP[effectiveBannerId]?.label.uz || 'Banner'
                : STORE_BANNER_MAP[effectiveBannerId]?.label.en || 'Banner'
              : uz
                ? 'Standart banner'
                : 'Default banner'}
          </div>
        </div>

        <div className="p-6 pt-0 sm:p-8 sm:pt-0">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            {/* Left: Live Avatar + Title Preview */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="-mt-10 w-fit shrink-0 rounded-full bg-white p-1 shadow-sm sm:-mt-12">
                <UserAvatarFrame
                  name={userProfile.displayName}
                  isTeacher={isTeacher}
                  frameId={effectiveFrameId}
                  photoUrl={userProfile.photoUrl}
                  size="xl"
                />
              </div>

              <div className="min-w-0 pt-1 sm:pt-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {uz ? 'XP Do‘koni · Profil Bezagi' : 'XP Store · Titles, Frames & Banners'}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {userProfile.displayName}
                  </h1>
                  {effectiveTitleId && (
                    <UserTitleLabel titleId={effectiveTitleId} lang={lang} className="text-sm" />
                  )}
                </div>

                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600">
                  {uz
                    ? 'Testlar va 60s Blitz o‘yinlarida to‘plagan XP ballaringiz evaziga maxsus titullar, profil ramkalari va bannerlarni xarid qiling.'
                    : 'Spend XP earned from tests and 60s Blitz runs to unlock titles, avatar frames, and profile banners.'}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span>
                    {uz ? 'Joriy titul:' : 'Equipped title:'}{' '}
                    <strong className="text-slate-800">
                      {equippedTitleObj
                        ? uz
                          ? equippedTitleObj.label.uz
                          : equippedTitleObj.label.en
                        : uz
                          ? 'Tanlanmagan'
                          : 'None'}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {uz ? 'Joriy ramka:' : 'Equipped frame:'}{' '}
                    <strong className="text-slate-800">
                      {equippedFrameObj
                        ? uz
                          ? equippedFrameObj.label.uz
                          : equippedFrameObj.label.en
                        : uz
                          ? 'Standart'
                          : 'Default'}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {uz ? 'Joriy banner:' : 'Equipped banner:'}{' '}
                    <strong className="text-slate-800">
                      {equippedBannerObj
                        ? uz
                          ? equippedBannerObj.label.uz
                          : equippedBannerObj.label.en
                        : uz
                          ? 'Standart'
                          : 'Default'}
                    </strong>
                  </span>
                  {isPreviewing && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewTitleId(null);
                          setPreviewFrameId(null);
                          setPreviewBannerId(null);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{uz ? 'Ko‘rishni bekor qilish' : 'Reset preview'}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right: XP Wallet Summary + Mystery Box Button */}
            <div className="flex flex-col gap-3 sm:min-w-[320px] lg:pt-4">
              <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {uz ? 'Mavjud XP' : 'Available XP'}
                  </p>
                  <p className="font-mono-num mt-1 flex items-center gap-1 text-xl font-extrabold text-teal-700">
                    <Coins className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                    <span>{availableXp}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {uz ? 'Jami XP' : 'Earned XP'}
                  </p>
                  <p className="font-mono-num mt-1 text-xl font-extrabold text-slate-900">
                    {earnedXp}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {uz ? 'Kolleksiya' : 'Owned'}
                  </p>
                  <p className="font-mono-num mt-1 text-xl font-extrabold text-slate-900">
                    {totalOwnedCount}/{totalStoreCount}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setShowMysteryBox(true);
                  }}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 px-3.5 text-xs font-bold text-white shadow-md shadow-rose-600/25 transition-transform hover:scale-[1.01]"
                >
                  <Gift className="h-4 w-4 animate-bounce" aria-hidden="true" />
                  <span>{uz ? 'Sirli Quti (3,000 XP)' : 'Mystery Box (3,000 XP)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setActiveTab('buy_xp');
                  }}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition-colors ${
                    activeTab === 'buy_xp'
                      ? 'bg-slate-900 text-white'
                      : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  <Coins className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <span>{uz ? '⭐ Stars orqali XP' : '⭐ Stars XP'}</span>
                  {isFullAdmin && pendingOrdersCount > 0 && (
                    <span className="rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {(statusNotice || storeError) && (
            <div
              role="status"
              className={`mt-4 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold ${
                storeError
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{storeError || statusNotice}</span>
            </div>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={uz ? 'Do‘kon bo‘limlari' : 'Store categories'}
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
        >
          {(
            [
              { id: 'all', label: uz ? `Barchasi (${totalStoreCount})` : `All Items (${totalStoreCount})` },
              {
                id: 'titles',
                label: uz
                  ? `Titullar (${eligibleTitles.length})`
                  : `Titles (${eligibleTitles.length})`,
              },
              {
                id: 'frames',
                label: uz
                  ? `Ramkalar (${STORE_FRAMES.length})`
                  : `Frames (${STORE_FRAMES.length})`,
              },
              {
                id: 'banners',
                label: uz
                  ? `Bannerlar (${STORE_BANNERS.length})`
                  : `Banners (${STORE_BANNERS.length})`,
              },
              {
                id: 'owned',
                label: uz
                  ? `Mening kolleksiyam (${totalOwnedCount})`
                  : `Owned (${totalOwnedCount})`,
              },
              {
                id: 'buy_xp',
                label: uz ? '⭐ Telegram Stars' : '⭐ Telegram Stars',
                badge: isFullAdmin && pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
              },
              {
                id: 'history',
                label: uz ? 'Tranzaksiya tarixi' : 'Transaction History',
                badge: userOrders.filter((o) => o.status === 'pending').length > 0 ? userOrders.filter((o) => o.status === 'pending').length : undefined,
              },
            ] as Array<{ id: StoreTab; label: string; badge?: number }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === tab.id
                  ? tab.id === 'buy_xp'
                    ? 'bg-amber-600 text-white'
                    : tab.id === 'history'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-900 text-white'
                  : tab.id === 'buy_xp'
                    ? 'text-amber-800 hover:bg-amber-50'
                    : tab.id === 'history'
                      ? 'text-slate-700 hover:bg-slate-100'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.id === 'buy_xp' && <Coins className="h-3.5 w-3.5" aria-hidden="true" />}
              {tab.id === 'history' && <History className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab !== 'buy_xp' && activeTab !== 'history' &&
          (cosmetics.equippedTitle || cosmetics.equippedFrame || cosmetics.equippedBanner) && (
          <div className="flex flex-wrap items-center gap-2">
            {cosmetics.equippedTitle && (
              <button
                type="button"
                disabled={savingItemId !== null}
                onClick={() => void handleEquipTitleClick(cosmetics.equippedTitle)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>{uz ? 'Titulni yechish' : 'Unequip Title'}</span>
              </button>
            )}
            {cosmetics.equippedFrame && (
              <button
                type="button"
                disabled={savingItemId !== null}
                onClick={() => void handleEquipFrameClick(cosmetics.equippedFrame)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>{uz ? 'Ramkani yechish' : 'Unequip Frame'}</span>
              </button>
            )}
            {cosmetics.equippedBanner && (
              <button
                type="button"
                disabled={savingItemId !== null}
                onClick={() => void handleEquipBannerClick(cosmetics.equippedBanner)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>{uz ? 'Bannerni yechish' : 'Unequip Banner'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Search & Tier Filter Controls */}
      {activeTab !== 'buy_xp' && activeTab !== 'history' && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={uz ? 'Titul, ramka yoki banner qidirish...' : 'Search titles, frames, banners...'}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'common', 'rare', 'epic', 'legendary', 'mythic'] as const).map((tierKey) => {
              const isSelected = tierFilter === tierKey;
              const label =
                tierKey === 'all'
                  ? uz
                    ? 'Barchasi'
                    : 'All Tiers'
                  : uz
                    ? STORE_TIER_META[tierKey].labelUz.split(' · ')[0]
                    : STORE_TIER_META[tierKey].labelEn.split(' · ')[0];
              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setTierFilter(tierKey)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Buy XP Section */}
      {activeTab === 'buy_xp' && (
        <BuyXpSection
          lang={lang}
          userProfile={userProfile}
          isFullAdmin={isFullAdmin}
          xpOrders={xpOrders}
          cosmeticsMap={cosmeticsMap}
        />
      )}

      {/* Transaction History Section */}
      {activeTab === 'history' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
                <History className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <span>{uz ? 'Tranzaksiya tarixi' : 'Transaction History'}</span>
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {uz
                  ? 'Barcha XP sotib olish buyurtmalaringiz va ularning holati'
                  : 'Track all your past XP top-up requests and review approval statuses'}
              </p>
            </div>
          </div>

          {userOrders.length === 0 ? (
            <div className="py-12 text-center">
              <History className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" aria-hidden="true" />
              <h4 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                {uz ? 'Tranzaksiyalar topilmadi' : 'No transactions found'}
              </h4>
              <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                {uz
                  ? 'Hali hech qanday XP buyurtmasi bermagansiz. XP sotib olish bo‘limidan ilk paketingizni tanlang.'
                  : 'You have not placed any XP orders yet. Browse Buy XP to start.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('buy_xp')}
                className="mt-4 inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-teal-700 px-4 text-xs font-bold text-white transition-colors hover:bg-teal-800"
              >
                <span>{uz ? 'XP sotib olish' : 'Buy XP'}</span>
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {userOrders.map((order) => {
                const approved = order.status === 'approved';
                const rejected = order.status === 'rejected';
                const isStars =
                  order.priceSum <= 500 ||
                  order.paymentMethod === 'telegram_stars' ||
                  (order.cardTarget && order.cardTarget.includes('Telegram'));
                const sumFormatted = order.priceSum.toLocaleString('en-US').replace(/,/g, ' ');
                const sumText = isStars
                  ? `⭐ ${sumFormatted} Stars`
                  : uz
                    ? `${sumFormatted} so‘m`
                    : `${sumFormatted} sum`;
                const dateStr = order.createdAtMs
                  ? new Date(order.createdAtMs).toLocaleString(uz ? 'uz-UZ' : 'en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '';

                return (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          +{order.xpAmount.toLocaleString()} XP
                        </span>
                        <span className="font-mono-num text-sm font-extrabold text-slate-900 dark:text-white">
                          {sumText}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
                            approved
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : rejected
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}
                        >
                          {approved
                            ? uz
                              ? 'Tasdiqlangan'
                              : 'Approved'
                            : rejected
                              ? uz
                                ? 'Rad etilgan'
                                : 'Rejected'
                              : uz
                                ? 'Kutilmoqda'
                                : 'Pending'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {order.cardTarget || 'Telegram Stars'} · {dateStr}
                        {order.telegramUsername && (
                          <span className="ml-2 inline-flex items-center rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                            {order.telegramUsername}
                          </span>
                        )}
                        {isFullAdmin && (
                          <span className="ml-2 font-semibold text-teal-700 dark:text-teal-400">
                            ({order.userName} @{order.username})
                          </span>
                        )}
                      </p>

                      {order.adminNote && (
                        <p className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          <strong>{uz ? 'Izoh:' : 'Note:'}</strong> {order.adminNote}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="font-mono-num text-xs font-semibold text-slate-500 dark:text-slate-400">
                        ID: {order.id.slice(-8)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Empty Owned Tab State */}
      {activeTab === 'owned' &&
        visibleTitles.length === 0 &&
        visibleFrames.length === 0 &&
        visibleBanners.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <ShoppingBag className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            {uz ? 'Kolleksiyangiz hali bo‘sh' : 'No unlocked items yet'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            {uz
              ? 'Titullar, ramkalar va bannerlar bo‘limidan ilk bezagingizni XP evaziga xarid qiling yoki test topshirib XP yig‘ing.'
              : 'Browse Titles, Frames, and Banners to unlock your first cosmetic item with XP.'}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
          >
            <span>{uz ? 'Do‘konni ko‘rish' : 'Browse Store'}</span>
          </button>
        </div>
      )}

      {/* Section 1: Titles */}
      {visibleTitles.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2.5">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Tag className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>
                  {uz ? `Profil Titullari (${eligibleTitles.length})` : `Profile Titles (${eligibleTitles.length})`}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                {uz
                  ? 'Titul ustiga bosing va ochilish animatsiyasini tomosha qiling'
                  : 'Tap any title badge to play its opening animation'}
              </p>
            </div>
            {activeTab === 'all' && !isFilteredView && (
              <button
                type="button"
                onClick={() => setActiveTab('titles')}
                className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-800"
              >
                <span>{uz ? `Barcha ${eligibleTitles.length} ta titulni ko‘rish` : `View all ${eligibleTitles.length} titles`}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {visibleTitles.map((item: StoreTitleItem) => {
              const owned = ownedTitleSet.has(item.id);
              const equipped = cosmetics.equippedTitle === item.id;
              const previewed = previewTitleId === item.id;
              const canAfford = availableXp >= item.price;
              const missingXp = Math.max(0, item.price - availableXp);
              const progressPct = Math.min(100, Math.round((availableXp / item.price) * 100));
              const tierMeta = STORE_TIER_META[item.tier];
              const isBusy = savingItemId === item.id;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-transform duration-150 hover:-translate-y-0.5 ${
                    equipped
                      ? 'border-teal-600 ring-1 ring-teal-600/20'
                      : previewed
                        ? 'border-amber-500'
                        : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${tierMeta.textClass}`}>
                        {getStoreTierLabel(item.tier, lang)}
                        {item.isExclusive ? (uz ? ' · Eksklyuziv' : ' · Exclusive') : ''}
                      </span>
                      <span className="font-mono-num font-bold text-slate-900">
                        {item.price.toLocaleString()} XP
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => triggerOpeningAnimation('title', item)}
                      className="group/touch relative mt-3 flex min-h-[68px] w-full flex-col items-center justify-center rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-3 text-center transition-all hover:border-teal-300 hover:bg-teal-50/40 active:scale-[0.98]"
                    >
                      <span className="text-[11px] font-semibold text-slate-500">
                        {userProfile.displayName}
                      </span>
                      <UserTitleLabel titleId={item.id} lang={lang} className="mt-0.5 text-sm" />
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 opacity-70 transition-opacity group-hover/touch:opacity-100">
                        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>{uz ? 'Animatsiya' : 'Tap to animate'}</span>
                      </span>
                    </button>

                    <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                      {uz ? item.label.uz : item.label.en}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {uz ? item.description.uz : item.description.en}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    {!owned && !canAfford && (
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full ${tierMeta.accentClass} transition-all duration-300`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {owned ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleEquipTitleClick(item.id)}
                          className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                            equipped
                              ? 'bg-teal-700 text-white hover:bg-teal-800'
                              : 'border border-slate-200 bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          {equipped ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{uz ? 'Jihozlangan' : 'Equipped'}</span>
                            </>
                          ) : (
                            <span>{uz ? 'Taqish' : 'Equip'}</span>
                          )}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={!canAfford || isBusy}
                            onClick={() => void handleBuyTitleClick(item)}
                            className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                              canAfford
                                ? 'bg-teal-700 text-white hover:bg-teal-800'
                                : 'cursor-not-allowed bg-slate-100 text-slate-500'
                            }`}
                          >
                            {isBusy ? (
                              <span>{uz ? 'Saqlanmoqda...' : 'Saving...'}</span>
                            ) : canAfford ? (
                              <>
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {uz
                                    ? `Sotib olish · ${item.price.toLocaleString()} XP`
                                    : `Buy · ${item.price.toLocaleString()} XP`}
                                </span>
                              </>
                            ) : (
                              <>
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {uz
                                    ? `Yana ${missingXp.toLocaleString()} XP`
                                    : `Need ${missingXp.toLocaleString()} XP`}
                                </span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setPreviewTitleId((curr) => (curr === item.id ? null : item.id))
                            }
                            title={uz ? 'Profilda sinab ko‘rish' : 'Preview on profile'}
                            aria-label={uz ? 'Profilda sinab ko‘rish' : 'Preview on profile'}
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                              previewed
                                ? 'border-amber-500 bg-amber-50 text-amber-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 2: Frames */}
      {visibleFrames.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2.5">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Crown className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <span>
                  {uz ? `Profil Ramkalari (${STORE_FRAMES.length})` : `Avatar Frames (${STORE_FRAMES.length})`}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                {uz
                  ? 'Ramka ustiga bosing va uning maxsus ochilish animatsiyasini ko‘ring'
                  : 'Tap any avatar frame to trigger its cinematic opening animation'}
              </p>
            </div>
            {activeTab === 'all' && !isFilteredView && (
              <button
                type="button"
                onClick={() => setActiveTab('frames')}
                className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800"
              >
                <span>{uz ? `Barcha ${STORE_FRAMES.length} ta ramkani ko‘rish` : `View all ${STORE_FRAMES.length} frames`}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {visibleFrames.map((item: StoreFrameItem) => {
              const owned = ownedFrameSet.has(item.id);
              const equipped = cosmetics.equippedFrame === item.id;
              const previewed = previewFrameId === item.id;
              const canAfford = availableXp >= item.price;
              const missingXp = Math.max(0, item.price - availableXp);
              const progressPct = Math.min(100, Math.round((availableXp / item.price) * 100));
              const tierMeta = STORE_TIER_META[item.tier];
              const isBusy = savingItemId === item.id;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-transform duration-150 hover:-translate-y-0.5 ${
                    equipped
                      ? 'border-teal-600 ring-1 ring-teal-600/20'
                      : previewed
                        ? 'border-amber-500'
                        : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${tierMeta.textClass}`}>
                        {getStoreTierLabel(item.tier, lang)}
                      </span>
                      <span className="font-mono-num font-bold text-slate-900">
                        {item.price.toLocaleString()} XP
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => triggerOpeningAnimation('frame', item)}
                      className="group/touch relative mt-3 flex min-h-[122px] w-full items-center justify-center rounded-lg border border-slate-100 bg-slate-50/80 py-4 transition-all hover:border-amber-300 hover:bg-amber-50/30 active:scale-[0.98]"
                    >
                      <UserAvatarFrame
                        name={userProfile.displayName}
                        isTeacher={isTeacher}
                        frameId={item.id}
                        photoUrl={userProfile.photoUrl}
                        size="xl"
                      />
                      <span className="absolute bottom-1.5 right-2 inline-flex items-center gap-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white opacity-75 transition-opacity group-hover/touch:opacity-100">
                        <Sparkles className="h-2.5 w-2.5 text-amber-300" aria-hidden="true" />
                        <span>{uz ? 'Ko‘rish' : 'Animate'}</span>
                      </span>
                    </button>

                    <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                      {uz ? item.label.uz : item.label.en}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {uz ? item.description.uz : item.description.en}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    {!owned && !canAfford && (
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full ${tierMeta.accentClass} transition-all duration-300`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {owned ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleEquipFrameClick(item.id)}
                          className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                            equipped
                              ? 'bg-teal-700 text-white hover:bg-teal-800'
                              : 'border border-slate-200 bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          {equipped ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{uz ? 'Jihozlangan' : 'Equipped'}</span>
                            </>
                          ) : (
                            <span>{uz ? 'Taqish' : 'Equip'}</span>
                          )}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={!canAfford || isBusy}
                            onClick={() => void handleBuyFrameClick(item)}
                            className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                              canAfford
                                ? 'bg-teal-700 text-white hover:bg-teal-800'
                                : 'cursor-not-allowed bg-slate-100 text-slate-500'
                            }`}
                          >
                            {isBusy ? (
                              <span>{uz ? 'Saqlanmoqda...' : 'Saving...'}</span>
                            ) : canAfford ? (
                              <>
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {uz
                                    ? `Sotib olish · ${item.price.toLocaleString()} XP`
                                    : `Buy · ${item.price.toLocaleString()} XP`}
                                </span>
                              </>
                            ) : (
                              <>
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {uz
                                    ? `Yana ${missingXp.toLocaleString()} XP`
                                    : `Need ${missingXp.toLocaleString()} XP`}
                                </span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setPreviewFrameId((curr) => (curr === item.id ? null : item.id))
                            }
                            title={uz ? 'Profilda sinab ko‘rish' : 'Preview on profile'}
                            aria-label={uz ? 'Profilda sinab ko‘rish' : 'Preview on profile'}
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                              previewed
                                ? 'border-amber-500 bg-amber-50 text-amber-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 3: Profile Banners */}
      {visibleBanners.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2.5">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Image className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                <span>
                  {uz ? `Profil Bannerlari (${STORE_BANNERS.length})` : `Profile Banners (${STORE_BANNERS.length})`}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                {uz
                  ? 'Banner ustiga bosing — har bir texnika va bezakning jonli ochilish animatsiyasini tomosha qiling'
                  : 'Tap any banner artwork to play its full-screen opening animation'}
              </p>
            </div>
            {activeTab === 'all' && !isFilteredView && (
              <button
                type="button"
                onClick={() => setActiveTab('banners')}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-800"
              >
                <span>{uz ? `Barcha ${STORE_BANNERS.length} ta bannerni ko‘rish` : `View all ${STORE_BANNERS.length} banners`}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBanners.map((item: StoreBannerItem) => {
              const owned = ownedBannerSet.has(item.id);
              const equipped = cosmetics.equippedBanner === item.id;
              const previewed = previewBannerId === item.id;
              const canAfford = availableXp >= item.price;
              const missingXp = Math.max(0, item.price - availableXp);
              const progressPct = Math.min(100, Math.round((availableXp / item.price) * 100));
              const tierMeta = STORE_TIER_META[item.tier];
              const isBusy = savingItemId === item.id;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-transform duration-150 hover:-translate-y-0.5 ${
                    equipped
                      ? 'border-teal-600 ring-1 ring-teal-600/20'
                      : previewed
                        ? 'border-amber-500'
                        : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${tierMeta.textClass}`}>
                        {getStoreTierLabel(item.tier, lang)}
                      </span>
                      <span className="font-mono-num font-bold text-slate-900">
                        {item.price.toLocaleString()} XP
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => triggerOpeningAnimation('banner', item)}
                      className="group/touch relative mt-3 block w-full overflow-hidden rounded-lg border border-slate-200/80 text-left transition-all hover:ring-2 hover:ring-indigo-500/50 active:scale-[0.98]"
                    >
                      <ProfileBannerArt bannerId={item.id} className="h-24 w-full" interactive />
                      <span className="pointer-events-none absolute bottom-1.5 right-2 inline-flex items-center gap-1 rounded bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs transition-opacity group-hover/touch:opacity-100">
                        <Sparkles className="h-2.5 w-2.5 text-amber-300" aria-hidden="true" />
                        <span>{uz ? 'Animatsiya' : 'Tap to animate'}</span>
                      </span>
                    </button>

                    <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                      {uz ? item.label.uz : item.label.en}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {uz ? item.description.uz : item.description.en}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    {!owned && !canAfford && (
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full ${tierMeta.accentClass} transition-all duration-300`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {owned ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleEquipBannerClick(item.id)}
                          className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                            equipped
                              ? 'bg-teal-700 text-white hover:bg-teal-800'
                              : 'border border-slate-200 bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          {equipped ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{uz ? 'O‘rnatilgan' : 'Equipped'}</span>
                            </>
                          ) : (
                            <span>{uz ? 'O‘rnatish' : 'Equip'}</span>
                          )}
                        </button>
                      ) : (
                        <>
                       {(() => {
                         const meetsBothBannersReq =
                           !item.requiresBothBanners ||
                           item.requiresBothBanners.every((reqId) => ownedBannerSet.has(reqId));
                         return (
                           <button
                             type="button"
                             disabled={!canAfford || !meetsBothBannersReq || isBusy}
                             onClick={() => void handleBuyBannerClick(item)}
                             className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                               canAfford && meetsBothBannersReq
                                 ? 'bg-teal-700 text-white hover:bg-teal-800'
                                 : 'cursor-not-allowed bg-slate-100 text-slate-500'
                             }`}
                           >
                             {isBusy ? (
                               <span>{uz ? 'Saqlanmoqda...' : 'Saving...'}</span>
                             ) : !meetsBothBannersReq ? (
                               <>
                                 <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                 <span>
                                   {uz
                                     ? 'Avval Moviy va Qizil kerak!'
                                     : 'Requires Blue & Red first!'}
                                 </span>
                               </>
                             ) : canAfford ? (
                               <>
                                 <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                 <span>
                                   {uz
                                     ? `Sotib olish · ${item.price.toLocaleString()} XP`
                                     : `Buy · ${item.price.toLocaleString()} XP`}
                                 </span>
                               </>
                             ) : (
                               <>
                                 <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                 <span>
                                   {uz
                                     ? `Yana ${missingXp.toLocaleString()} XP`
                                     : `Need ${missingXp.toLocaleString()} XP`}
                                 </span>
                               </>
                             )}
                           </button>
                         );
                       })()}

                          <button
                            type="button"
                            onClick={() =>
                              setPreviewBannerId((curr) => (curr === item.id ? null : item.id))
                            }
                            title={uz ? 'Profilda sinab ko‘rish' : 'Preview on profile'}
                            aria-label={uz ? 'Profilda sinab ko‘rish' : 'Preview on profile'}
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                              previewed
                                ? 'border-amber-500 bg-amber-50 text-amber-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* How to Earn More XP Strip */}
      {activeTab !== 'buy_xp' && activeTab !== 'history' && (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <Trophy className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <span>{uz ? 'XP qanday yig‘iladi?' : 'How to earn XP'}</span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {uz
                ? 'Har bir to‘g‘ri test javobi +6 XP · 4 baho (65%+) uchun +15 bonus XP · 5 baho (86%+) uchun +40 bonus XP · 60s Blitz rekordingiz ham to‘g‘ridan-to‘g‘ri XP beradi.'
                : 'Every correct quiz answer grants +6 XP · Grade 4 (65%+) adds +15 bonus XP · Grade 5 (86%+) adds +40 bonus XP · Your 60s Blitz high score adds straight to XP.'}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Flame className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>{uz ? '60s Blitz o‘ynash' : 'Play 60s Blitz'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('test')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
            >
              <span>{uz ? 'Test yechish' : 'Start a Quiz'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      )}

      {showMysteryBox && (
        <MysteryBoxModal
          lang={lang}
          availableXp={availableXp}
          cosmetics={cosmetics}
          onAwardBonusXp={onAwardBonusXp}
          onClose={() => setShowMysteryBox(false)}
        />
      )}

      <ItemUnlockCinematicModal
        isOpen={unlockedItem !== null}
        onClose={() => setUnlockedItem(null)}
        lang={lang}
        item={unlockedItem}
        userName={userProfile.displayName}
        userPhotoUrl={userProfile.photoUrl}
        isTeacher={isTeacher}
      />
    </section>
  );
}
