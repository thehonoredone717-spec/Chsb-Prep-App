import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  ExternalLink,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  OperationType,
  UserProfile,
  auth,
  db,
  handleFirestoreError,
  sanitizeDisplayName,
} from '../firebase';
import { UILanguage } from '../types/quiz';
import { playSound } from '../utils/sound';
import {
  TELEGRAM_STARS_RECIPIENT,
  TELEGRAM_STARS_URL,
  UserCosmetics,
  XP_PACKAGES,
  XpOrderRecord,
  XpOrderStatus,
  XpPackageItem,
  formatStars,
} from '../utils/xpAndStore';

interface BuyXpSectionProps {
  lang: UILanguage;
  userProfile: UserProfile;
  isFullAdmin: boolean;
  xpOrders: XpOrderRecord[];
  cosmeticsMap: Record<string, UserCosmetics>;
}

const ADMIN_NOTE_MAX_LEN = 300;
const MAX_TOTAL_XP = 20000000;

function formatPriceDisplay(order: XpOrderRecord, lang: UILanguage): string {
  const isStars =
    order.priceSum <= 500 ||
    order.paymentMethod === 'telegram_stars' ||
    (order.cardTarget && order.cardTarget.includes('Telegram'));
  if (isStars) {
    return formatStars(order.stars ?? order.priceSum);
  }
  const formatted = order.priceSum.toLocaleString('en-US').replace(/,/g, ' ');
  return lang === 'uz' ? `${formatted} so‘m` : `${formatted} sum`;
}

function formatDateTime(ms: number, lang: UILanguage): string {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleString(lang === 'uz' ? 'uz-UZ' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function sanitizeOrderUsername(raw: string | undefined, uid: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, 32);
  if (cleaned.length >= 3) return cleaned;
  const fallback = `user_${uid.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 12)}`;
  return fallback.length >= 3 ? fallback : 'user_member';
}

export function BuyXpSection({
  lang,
  userProfile,
  isFullAdmin,
  xpOrders,
  cosmeticsMap,
}: BuyXpSectionProps) {
  const uz = lang === 'uz';

  const [selectedPkgId, setSelectedPkgId] = useState<string>(XP_PACKAGES[2].id);
  const [copiedUsername, setCopiedUsername] = useState(false);
  const [buyerTelegramUsername, setBuyerTelegramUsername] = useState(
    userProfile.telegramUsername || ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  useEffect(() => {
    if (userProfile.telegramUsername && !buyerTelegramUsername) {
      setBuyerTelegramUsername(userProfile.telegramUsername);
    }
  }, [userProfile.telegramUsername, buyerTelegramUsername]);

  const [adminFilter, setAdminFilter] = useState<'pending' | 'all'>('pending');
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handleCopyRecipient = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(TELEGRAM_STARS_RECIPIENT);
        setCopiedUsername(true);
        setTimeout(() => setCopiedUsername(false), 2500);
      }
    } catch {
      // fallback
    }
  };

  const selectedPkg: XpPackageItem = useMemo(
    () => XP_PACKAGES.find((p) => p.id === selectedPkgId) ?? XP_PACKAGES[2],
    [selectedPkgId]
  );

  const pendingCount = useMemo(
    () => xpOrders.filter((o) => o.status === 'pending').length,
    [xpOrders]
  );

  const visibleOrders = useMemo(() => {
    if (isFullAdmin) {
      return adminFilter === 'pending'
        ? xpOrders.filter((o) => o.status === 'pending')
        : xpOrders;
    }
    return xpOrders.filter((o) => o.userId === userProfile.uid);
  }, [xpOrders, isFullAdmin, adminFilter, userProfile.uid]);

  const normalizeBuyerTelegram = (raw: string): string | null => {
    const cleaned = raw.trim().replace(/^@+/, '').replace(/\s+/g, '');
    if (!/^[A-Za-z0-9_]{3,32}$/.test(cleaned)) {
      return null;
    }
    return `@${cleaned}`;
  };

  const handleCheckoutSubmit = async () => {
    setSubmitError(null);
    setSubmitSuccess(null);

    const normalizedTg = normalizeBuyerTelegram(buyerTelegramUsername);
    if (!normalizedTg) {
      setSubmitError(
        uz
          ? 'Iltimos, Telegram usernameingizni kiriting (masalan: @ali_student, kamida 3 ta harf/raqam/_).'
          : 'Please enter a valid Telegram username (e.g., @ali_student, 3–32 letters, numbers, or _).'
      );
      return;
    }

    const orderId = `xpo_${userProfile.uid.slice(0, 12)}_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    const payload: Record<string, unknown> = {
      id: orderId,
      userId: userProfile.uid,
      username: sanitizeOrderUsername(userProfile.username, userProfile.uid),
      userName: sanitizeDisplayName(userProfile.displayName, userProfile.username || 'Student'),
      xpAmount: selectedPkg.xpAmount,
      priceSum: selectedPkg.stars, // Stores 25, 50, 100, 500 as an integer
      stars: selectedPkg.stars,
      cardTarget: `Telegram Stars (${TELEGRAM_STARS_RECIPIENT})`,
      paymentMethod: 'telegram_stars',
      payerName: sanitizeDisplayName(userProfile.displayName, normalizedTg),
      telegramUsername: normalizedTg,
      note: `From ${normalizedTg} to ${TELEGRAM_STARS_RECIPIENT} (${selectedPkg.stars} Stars for ${selectedPkg.xpAmount} XP)`.slice(
        0,
        300
      ),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'xpOrders', orderId), payload);
      playSound('complete');

      // Automatically copy recipient Telegram username to clipboard
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(TELEGRAM_STARS_RECIPIENT);
          setCopiedUsername(true);
          setTimeout(() => setCopiedUsername(false), 3000);
        }
      } catch {
        // clipboard access
      }

      setBuyerTelegramUsername(userProfile.telegramUsername || '');
      setShowCheckoutModal(false);

      // Automatically open Telegram recipient in new tab
      try {
        window.open(TELEGRAM_STARS_URL, '_blank', 'noopener,noreferrer');
      } catch {
        // popup blocker
      }

      setSubmitSuccess(
        uz
          ? `Telegram ochildi (${TELEGRAM_STARS_RECIPIENT}) va ${normalizedTg} uchun buyurtmangiz qabul qilindi! Stars o‘tkazmasi tekshirilgach, hisobingizga +${selectedPkg.xpAmount.toLocaleString()} XP yuklanadi.`
          : `Telegram profile ${TELEGRAM_STARS_RECIPIENT} opened and order submitted for ${normalizedTg}! Once Stars transfer is verified, +${selectedPkg.xpAmount.toLocaleString()} XP will be credited.`
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `xpOrders/${orderId}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setSubmitError(
        uz
          ? 'Buyurtma berishda xatolik yuz berdi. Qayta urinib ko‘ring.'
          : 'Could not submit order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveOrder = async (order: XpOrderRecord) => {
    if (!isFullAdmin || busyOrderId || order.status !== 'pending') return;
    setActionMessage(null);
    setBusyOrderId(order.id);
    const trimmedNote = (adminNotes[order.id] ?? '').trim().slice(0, ADMIN_NOTE_MAX_LEN);

    try {
      const cosmeticsRef = doc(db, 'userCosmetics', order.userId);
      const cosmeticsSnap = await getDoc(cosmeticsRef);
      const cached = cosmeticsMap[order.userId];
      const existingData = cosmeticsSnap.exists()
        ? (cosmeticsSnap.data() as Partial<UserCosmetics>)
        : cached;

      const currentPurchased =
        typeof existingData?.purchasedXp === 'number' && existingData.purchasedXp >= 0
          ? Math.round(existingData.purchasedXp)
          : 0;
      const currentTotal =
        typeof existingData?.totalXp === 'number' && existingData.totalXp >= 0
          ? Math.round(existingData.totalXp)
          : 0;
      const currentSpent =
        typeof existingData?.spentXp === 'number' && existingData.spentXp >= 0
          ? Math.round(existingData.spentXp)
          : 0;

      const xpToCredit = Math.max(0, Math.round(order.xpAmount));
      const nextPurchasedXp = Math.min(MAX_TOTAL_XP, currentPurchased + xpToCredit);
      const nextTotalXp = Math.min(
        MAX_TOTAL_XP,
        Math.max(currentTotal, currentSpent) + xpToCredit
      );
      const reviewerUid = auth.currentUser?.uid || userProfile.uid;

      const batch = writeBatch(db);
      const orderRef = doc(db, 'xpOrders', order.id);
      batch.update(orderRef, {
        status: 'approved',
        reviewedByUid: reviewerUid,
        ...(trimmedNote ? { adminNote: trimmedNote } : {}),
        updatedAt: serverTimestamp(),
      });

      if (cosmeticsSnap.exists()) {
        batch.update(cosmeticsRef, {
          purchasedXp: nextPurchasedXp,
          totalXp: nextTotalXp,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(cosmeticsRef, {
          uid: order.userId,
          ownedTitles: [],
          ownedFrames: [],
          ownedBanners: [],
          equippedTitle: '',
          equippedFrame: '',
          equippedBanner: '',
          spentXp: 0,
          purchasedXp: nextPurchasedXp,
          totalXp: nextTotalXp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      playSound('complete');
      setActionMessage({
        type: 'ok',
        text: uz
          ? `${order.userName} hisobiga +${order.xpAmount.toLocaleString()} XP muvaffaqiyatli qo‘shildi!`
          : `Approved and credited +${order.xpAmount.toLocaleString()} XP to ${order.userName}!`,
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `xpOrders/${order.id}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setActionMessage({
        type: 'err',
        text: uz
          ? 'Buyurtmani tasdiqlashda xatolik yuz berdi.'
          : 'Could not approve XP order. Please try again.',
      });
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleRejectOrder = async (order: XpOrderRecord) => {
    if (!isFullAdmin || busyOrderId || order.status !== 'pending') return;
    setActionMessage(null);
    setBusyOrderId(order.id);
    const trimmedNote = (adminNotes[order.id] ?? '').trim().slice(0, ADMIN_NOTE_MAX_LEN);

    const reviewerUid = auth.currentUser?.uid || userProfile.uid;
    try {
      await updateDoc(doc(db, 'xpOrders', order.id), {
        status: 'rejected',
        reviewedByUid: reviewerUid,
        ...(trimmedNote ? { adminNote: trimmedNote } : {}),
        updatedAt: serverTimestamp(),
      });
      playSound('click');
      setActionMessage({
        type: 'ok',
        text: uz
          ? `${order.userName} buyurtmasi rad etildi.`
          : `Rejected ${order.userName}'s XP order.`,
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `xpOrders/${order.id}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setActionMessage({
        type: 'err',
        text: uz
          ? 'Buyurtmani rad etishda xatolik yuz berdi.'
          : 'Could not reject order.',
      });
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleDeleteOrder = async (order: XpOrderRecord) => {
    if (busyOrderId) return;
    setActionMessage(null);
    setBusyOrderId(order.id);
    try {
      await deleteDoc(doc(db, 'xpOrders', order.id));
      setConfirmDeleteId(null);
      setActionMessage({
        type: 'ok',
        text: uz ? 'Buyurtma o‘chirildi.' : 'Order removed.',
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `xpOrders/${order.id}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setActionMessage({
        type: 'err',
        text: uz ? 'Buyurtmani o‘chirib bo‘lmadi.' : 'Could not delete order.',
      });
    } finally {
      setBusyOrderId(null);
    }
  };

  const getStatusBadge = (status: XpOrderStatus) => {
    if (status === 'approved') {
      return {
        label: uz ? 'Tasdiqlangan' : 'Approved',
        Icon: CheckCircle2,
        cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
      };
    }
    if (status === 'rejected') {
      return {
        label: uz ? 'Rad etilgan' : 'Rejected',
        Icon: XCircle,
        cls: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200',
      };
    }
    return {
      label: uz ? 'Kutilmoqda' : 'Pending',
      Icon: Clock,
      cls: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
    };
  };

  const getProviderBadge = (order: XpOrderRecord) => {
    const isStars =
      order.priceSum <= 500 ||
      order.paymentMethod === 'telegram_stars' ||
      (order.cardTarget && order.cardTarget.includes('Telegram'));
    if (isStars) {
      return {
        label: '⭐ Telegram Stars',
        cls: 'border-amber-300/40 bg-gradient-to-r from-amber-500/20 via-sky-500/20 to-amber-500/20 text-amber-900 dark:text-amber-200',
      };
    }
    if (order.paymentMethod === 'click' || order.cardTarget === 'Click') {
      return {
        label: 'Click',
        cls: 'bg-blue-600 text-white',
      };
    }
    return {
      label: 'Payme',
      cls: 'bg-sky-600 text-white',
    };
  };

  return (
    <div className="space-y-6">
      {/* Telegram Stars Hero Banner Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-sky-950 to-indigo-950 p-6 text-white shadow-xl border border-sky-800/40">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 h-52 w-52 rounded-full bg-sky-400/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300 border border-amber-400/30 backdrop-blur-xs">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>Telegram Stars (⭐)</span>
            </div>
            <h2 className="mt-2.5 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              {uz ? 'Telegram Stars orqali XP olish' : 'Top Up XP with Telegram Stars'}
            </h2>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-sky-100 sm:text-sm">
              {uz
                ? `Telegramda ${TELEGRAM_STARS_RECIPIENT} ga Stars yuboring va hisobingizga bir zumda katta XP paketlarini yuklang!`
                : `Send Telegram Stars to ${TELEGRAM_STARS_RECIPIENT} in Telegram and power up your XP instantly!`}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500/20 px-3.5 py-2 text-xs font-semibold text-sky-200 border border-sky-400/30 shadow-xs">
              <ShieldCheck className="h-4 w-4 text-sky-400" aria-hidden="true" />
              {uz ? '100% Rasmiy & Tezkor' : '100% Official & Fast'}
            </span>
          </div>
        </div>
      </div>

      {/* Packages + Checkout Box */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Packages Grid */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
              {uz ? 'Stars Paketlari' : 'Choose a Stars Package'}
            </h3>
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              {uz ? '500 Stars paketida 60% gacha bonus' : 'Up to 60% bonus XP on top tier'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {XP_PACKAGES.map((pkg) => {
              const isSelected = pkg.id === selectedPkg.id;
              const ratio = Math.round(pkg.xpAmount / pkg.stars);
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedPkgId(pkg.id);
                    setSubmitSuccess(null);
                  }}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-gradient-to-br from-amber-50/90 to-sky-50/60 ring-2 ring-amber-500/30 shadow-md dark:border-amber-400 dark:from-amber-950/40 dark:to-slate-900'
                      : 'border-slate-200 bg-white hover:border-amber-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
                        <Coins className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                        <span>+{pkg.xpAmount.toLocaleString()} XP</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {pkg.discountPct && (
                          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            +{pkg.discountPct}% XP
                          </span>
                        )}
                        {pkg.badge && (
                          <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                            {uz ? pkg.badge.uz : pkg.badge.en}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <p className="font-mono-num text-2xl font-black text-slate-900 dark:text-white">
                        {formatStars(pkg.stars)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-slate-800">
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      1 Star = {ratio} XP
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        isSelected
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                          <span>{uz ? 'Tanlandi' : 'Selected'}</span>
                        </>
                      ) : (
                        <span>{uz ? 'Tanlash' : 'Select'}</span>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Telegram Stars Checkout Box */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                    {uz ? 'Telegram Stars buyurtmasi' : 'Telegram Stars Checkout'}
                  </h3>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {selectedPkg.xpAmount.toLocaleString()} XP · {formatStars(selectedPkg.stars)}
                </p>
              </div>
              <Sparkles className="h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
            </div>

            {/* Selected Summary Card */}
            <div className="rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-sky-50/50 p-4 dark:border-amber-800/60 dark:from-slate-800/80 dark:to-slate-800/40">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{uz ? 'Tanlangan paket' : 'Selected Package'}</span>
                <span>{uz ? 'Kerakli Stars' : 'Required Stars'}</span>
              </div>
              <div className="mt-1 flex items-center justify-between font-display text-base font-extrabold text-slate-900 dark:text-white">
                <span className="flex items-center gap-1.5 text-teal-700 dark:text-teal-400">
                  <Coins className="h-4 w-4 text-amber-500" />
                  +{selectedPkg.xpAmount.toLocaleString()} XP
                </span>
                <span className="font-mono-num text-amber-600 dark:text-amber-400">
                  {formatStars(selectedPkg.stars)}
                </span>
              </div>
            </div>

            {/* Telegram Recipient Box */}
            <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-4 text-xs dark:border-sky-800 dark:bg-sky-950/40">
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-200">
                <span className="font-semibold flex items-center gap-1.5">
                  <Send className="h-3.5 w-3.5 text-sky-600" />
                  {uz ? 'Telegram qabul qiluvchi:' : 'Telegram Recipient:'}
                </span>
                <a
                  href={TELEGRAM_STARS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline dark:text-sky-300"
                >
                  <span>{uz ? 'Profilni ochish' : 'View profile'}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="mt-2.5 flex items-center justify-between rounded-lg border border-sky-200 bg-white p-2 dark:border-sky-800 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-white font-bold text-xs shadow-xs">
                    TG
                  </div>
                  <div>
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                      {TELEGRAM_STARS_RECIPIENT}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyRecipient}
                    className="inline-flex items-center gap-1 rounded-md border border-sky-300 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 hover:bg-sky-100 dark:border-sky-700 dark:bg-slate-800 dark:text-sky-300"
                    title={uz ? 'Telegram usernameni nusxalash' : 'Copy Telegram Username'}
                  >
                    {copiedUsername ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{uz ? 'Nusxalandi' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{uz ? 'Nusxa' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Instructions */}
              <div className="mt-3 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {uz ? 'Qanday to‘lanadi?' : 'How to send Stars:'}
                </p>
                <ol className="list-decimal pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                  <li>
                    {uz
                      ? `Telegramda ${TELEGRAM_STARS_RECIPIENT} profiliga o‘ting.`
                      : `Open ${TELEGRAM_STARS_RECIPIENT} in Telegram.`}
                  </li>
                  <li>
                    {uz
                      ? `Tanlangan paket uchun ${formatStars(selectedPkg.stars)} yuboring.`
                      : `Send ${formatStars(selectedPkg.stars)} for your chosen package.`}
                  </li>
                  <li>
                    {uz
                      ? 'Quyidagi tugmani bosing — admin tekshirib XP ni zudlik bilan qo‘shadi.'
                      : 'Click the button below — the admin verifies and credits your XP.'}
                  </li>
                </ol>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
              >
                {submitError}
              </div>
            )}

            {submitSuccess && (
              <div className="space-y-2">
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  {submitSuccess}
                </div>
                <a
                  href={TELEGRAM_STARS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-xs font-bold text-white shadow-xs hover:bg-sky-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {uz
                      ? `Telegramda ${TELEGRAM_STARS_RECIPIENT} ga o‘tish`
                      : `Open ${TELEGRAM_STARS_RECIPIENT} in Telegram`}
                  </span>
                </a>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                playSound('click');
                setSubmitError(null);
                setShowCheckoutModal(true);
              }}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 via-sky-500 to-indigo-600 px-6 text-sm font-extrabold text-white shadow-md transition-transform hover:scale-[1.01] hover:shadow-lg hover:from-sky-500 hover:to-indigo-500"
            >
              <Send className="h-4 w-4" />
              <span className="font-display text-sm sm:text-base tracking-wide">
                {uz
                  ? `Telegram orqali buyurtma berish (${formatStars(selectedPkg.stars)})`
                  : `Order via Telegram (${formatStars(selectedPkg.stars)})`}
              </span>
            </button>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3 text-center text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {uz
              ? 'Xavfsiz Telegram Stars to‘lovi va administrator orqali tasdiqlash.'
              : 'Secure Telegram Stars transfer and quick administrator verification.'}
          </div>
        </div>
      </div>

      {/* Orders Approval / History Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
              <ShieldCheck className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>
                {isFullAdmin
                  ? uz
                    ? 'XP Buyurtmalari Boshqaruvi (Owner)'
                    : 'XP Orders Approval Queue (Owner)'
                  : uz
                    ? 'Mening XP buyurtmalarim'
                    : 'My XP Orders'}
              </span>
              {isFullAdmin && pendingCount > 0 && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  {pendingCount}
                </span>
              )}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {isFullAdmin
                ? uz
                  ? 'Telegram Stars o‘tkazmalarini tekshirib tasdiqlang. XP darhol o‘quvchi balansiga o‘tadi.'
                  : 'Verify Telegram Stars transfers and approve orders to credit student balances.'
                : uz
                  ? 'Stars buyurtmalaringiz holatini shu yerda kuzatishingiz mumkin.'
                  : 'Track the status of your Stars top-up orders here.'}
            </p>
          </div>

          {isFullAdmin && (
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setAdminFilter('pending')}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-bold transition-colors ${
                  adminFilter === 'pending'
                    ? 'bg-slate-900 text-white dark:bg-teal-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {uz ? `Kutilmoqda (${pendingCount})` : `Pending (${pendingCount})`}
              </button>
              <button
                type="button"
                onClick={() => setAdminFilter('all')}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-bold transition-colors ${
                  adminFilter === 'all'
                    ? 'bg-slate-900 text-white dark:bg-teal-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {uz ? `Barchasi (${xpOrders.length})` : `All (${xpOrders.length})`}
              </button>
            </div>
          )}
        </div>

        {actionMessage && (
          <div
            role="status"
            className={`mt-4 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
              actionMessage.type === 'err'
                ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
            }`}
          >
            {actionMessage.text}
          </div>
        )}

        {visibleOrders.length === 0 ? (
          <div className="py-10 text-center">
            <Coins className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
              {isFullAdmin && adminFilter === 'pending'
                ? uz
                  ? 'Hozircha kutilayotgan XP buyurtmalari yo‘q.'
                  : 'No pending XP orders right now.'
                : uz
                  ? 'Hozircha XP buyurtmalari mavjud emas.'
                  : 'No XP orders submitted yet.'}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {visibleOrders.map((order) => {
              const badge = getStatusBadge(order.status);
              const StatusIcon = badge.Icon;
              const isBusy = busyOrderId === order.id;
              const isConfirmingDelete = confirmDeleteId === order.id;
              const canDelete = isFullAdmin || order.status === 'pending';
              const provider = getProviderBadge(order);

              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num rounded-md bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          +{order.xpAmount.toLocaleString()} XP
                        </span>
                        <span className="font-mono-num text-sm font-extrabold text-slate-900 dark:text-white">
                          {formatPriceDisplay(order, lang)}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${provider.cls}`}
                        >
                          {provider.label}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}
                        >
                          <StatusIcon className="h-3 w-3" aria-hidden="true" />
                          <span>{badge.label}</span>
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-200">
                        <span className="font-bold">{order.userName}</span>{' '}
                        <span className="text-slate-500 dark:text-slate-400">@{order.username}</span>
                        {order.telegramUsername && (
                          <span className="ml-2 inline-flex items-center gap-1 rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                            TG: {order.telegramUsername}
                          </span>
                        )}
                        {order.note && (
                          <span className="ml-2 text-slate-500 dark:text-slate-400 italic">
                            ({order.note})
                          </span>
                        )}
                      </p>

                      {order.adminNote && (
                        <p className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          <strong className="text-teal-700 dark:text-teal-400">
                            {uz ? 'Owner izohi:' : 'Owner note:'}
                          </strong>{' '}
                          {order.adminNote}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {formatDateTime(order.createdAtMs, lang)}
                      </span>
                    </div>
                  </div>

                  {(isFullAdmin || canDelete) && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-700/70">
                      {isFullAdmin && order.status === 'pending' ? (
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                          <input
                            type="text"
                            maxLength={ADMIN_NOTE_MAX_LEN}
                            value={adminNotes[order.id] ?? ''}
                            onChange={(e) =>
                              setAdminNotes((prev) => ({ ...prev, [order.id]: e.target.value }))
                            }
                            placeholder={
                              uz
                                ? 'Ixtiyoriy izoh (masalan: Tasdiqlandi)...'
                                : 'Optional note for user...'
                            }
                            className="min-w-[180px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleApproveOrder(order)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {isBusy
                                ? uz
                                ? 'Saqlanmoqda...'
                                : 'Saving...'
                                : uz
                                ? `Tasdiqlash (+${order.xpAmount.toLocaleString()} XP)`
                                : `Approve (+${order.xpAmount.toLocaleString()} XP)`}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleRejectOrder(order)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{uz ? 'Rad etish' : 'Reject'}</span>
                          </button>
                        </div>
                      ) : (
                        <div />
                      )}

                      {canDelete && (
                        <div className="flex items-center gap-1.5">
                          {isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDeleteOrder(order)}
                                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-rose-600 px-2.5 text-xs font-bold text-white hover:bg-rose-700"
                              >
                                <span>{uz ? 'Tasdiqlash' : 'Confirm'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(null)}
                                className="inline-flex min-h-[32px] items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                              >
                                <span>{uz ? 'Bekor' : 'Cancel'}</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(order.id)}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {order.status === 'pending' && !isFullAdmin
                                  ? uz
                                    ? 'Bekor qilish'
                                    : 'Cancel'
                                  : uz
                                    ? 'O‘chirish'
                                    : 'Delete'}
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Checkout Sheet Modal */}
      {showCheckoutModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setShowCheckoutModal(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white font-bold text-xs shadow-xs">
                  <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                </div>
                <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                  {uz ? 'Telegram Stars orqali to‘lov' : 'Telegram Stars Checkout'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCheckoutModal(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleCheckoutSubmit();
                }}
                className="mt-4 space-y-4"
              >
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{uz ? 'Tanlangan paket' : 'Selected Package'}</span>
                    <span>{uz ? 'Stars miqdori' : 'Stars Amount'}</span>
                  </div>
                  <div className="mt-1 flex justify-between font-display text-base font-extrabold text-slate-900 dark:text-white">
                    <span className="text-teal-700 dark:text-teal-400">
                      +{selectedPkg.xpAmount.toLocaleString()} XP
                    </span>
                    <span className="font-mono-num text-amber-600 dark:text-amber-400">
                      {formatStars(selectedPkg.stars)}
                    </span>
                  </div>
                </div>

                {/* Buyer Telegram Username Input (Required) */}
                <div>
                  <label
                    htmlFor="buyer-telegram-username"
                    className="block text-xs font-bold text-slate-800 dark:text-slate-100"
                  >
                    {uz ? 'Sizning Telegram usernameingiz' : 'Your Telegram Username'}{' '}
                    <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-mono text-sm font-bold text-slate-400">
                      @
                    </span>
                    <input
                      id="buyer-telegram-username"
                      type="text"
                      required
                      autoFocus
                      maxLength={33}
                      value={buyerTelegramUsername.replace(/^@+/, '')}
                      onChange={(e) => {
                        setBuyerTelegramUsername(e.target.value.replace(/^@+/, '').replace(/\s+/g, ''));
                        if (submitError) setSubmitError(null);
                      }}
                      placeholder={uz ? 'masalan: ali_student' : 'e.g. ali_student'}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-8 pr-3 font-mono text-sm font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {uz
                      ? `Admin Stars o‘tkazmasini sizning @usernameingiz orqali tasdiqlaydi.`
                      : `The admin uses your @username to verify your Stars transfer.`}
                  </p>
                </div>

                {/* Recipient Details in Modal */}
                <div className="rounded-xl border border-sky-200 bg-sky-50/90 p-4 text-xs dark:border-sky-800 dark:bg-sky-950/50">
                  <div className="flex items-center justify-between border-b border-sky-100 pb-2 dark:border-sky-800/80">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {uz ? 'Telegram qabul qiluvchi:' : 'Telegram Recipient:'}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {TELEGRAM_STARS_RECIPIENT}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {uz ? 'Username nusxalash:' : 'Copy Username:'}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyRecipient}
                      className="inline-flex items-center rounded-md border border-sky-300 bg-white px-2.5 py-1 text-xs font-bold text-sky-700 hover:bg-sky-100 dark:border-sky-700 dark:bg-slate-800 dark:text-sky-300"
                    >
                      {copiedUsername ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      <span className="ml-1">{copiedUsername ? (uz ? 'Nusxalandi' : 'Copied') : (uz ? 'Nusxa' : 'Copy')}</span>
                    </button>
                  </div>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-sky-900 dark:text-sky-200">
                    {uz
                      ? `«Telegramda ${TELEGRAM_STARS_RECIPIENT} ga o‘tish» bosilganda ${TELEGRAM_STARS_RECIPIENT} avtomatik nusxalanadi va Telegram profili ochiladi.`
                      : `Clicking below will automatically copy ${TELEGRAM_STARS_RECIPIENT} and open their profile in Telegram.`}
                  </p>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {uz ? 'Buyurtmachi akkaunti:' : 'Ordering Account:'}
                  </p>
                  <p className="mt-0.5">
                    {userProfile.displayName} ({userProfile.email || `@${userProfile.username}`})
                  </p>
                </div>

                {submitError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                    {submitError}
                  </div>
                )}

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setShowCheckoutModal(false)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {uz ? 'Bekor qilish' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[44px] flex-[2] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 px-4 text-xs font-extrabold text-white shadow-md transition-all hover:from-sky-700 hover:to-indigo-700 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {submitting
                        ? uz
                          ? 'O‘tilmoqda...'
                          : 'Redirecting...'
                        : uz
                          ? `Telegramda @Mr_Gojo ga o‘tish · ${formatStars(selectedPkg.stars)}`
                          : `Open Telegram @Mr_Gojo · ${formatStars(selectedPkg.stars)}`}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
    </div>
  );
}
