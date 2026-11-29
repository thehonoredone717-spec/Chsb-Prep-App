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
  CheckCircle2,
  Clock,
  Coins,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  OperationType,
  UserProfile,
  db,
  handleFirestoreError,
  sanitizeDisplayName,
} from '../firebase';
import { UILanguage } from '../types/quiz';
import { playSound } from '../utils/sound';
import {
  UserCosmetics,
  XP_PACKAGES,
  XpOrderRecord,
  XpOrderStatus,
  XpPackageItem,
} from '../utils/xpAndStore';

interface BuyXpSectionProps {
  lang: UILanguage;
  userProfile: UserProfile;
  isFullAdmin: boolean;
  xpOrders: XpOrderRecord[];
  cosmeticsMap: Record<string, UserCosmetics>;
}

type PaymentProvider = 'google_pay' | 'apple_pay' | 'payme';

const ADMIN_NOTE_MAX_LEN = 300;
const MAX_TOTAL_XP = 5000000;

function formatSum(amount: number, lang: UILanguage): string {
  const formatted = amount.toLocaleString('en-US').replace(/,/g, ' ');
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
  const [activeProvider, setActiveProvider] = useState<PaymentProvider>('google_pay');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const [adminFilter, setAdminFilter] = useState<'pending' | 'all'>('pending');
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const selectedPkg: XpPackageItem = useMemo(
    () => XP_PACKAGES.find((p) => p.id === selectedPkgId) ?? XP_PACKAGES[0],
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

  const handleCheckoutSubmit = async () => {
    setSubmitError(null);
    setSubmitSuccess(null);
    const orderId = `xpo_${userProfile.uid.slice(0, 12)}_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    const providerMeta =
      activeProvider === 'apple_pay'
        ? { cardTarget: 'Apple Pay', paymentMethod: 'apple_pay', name: 'Apple Pay User' }
        : activeProvider === 'payme'
          ? { cardTarget: 'Payme', paymentMethod: 'payme', name: 'Payme User' }
          : { cardTarget: 'Google Pay (GPay)', paymentMethod: 'google_pay', name: 'Google Pay User' };

    const payload: Record<string, unknown> = {
      id: orderId,
      userId: userProfile.uid,
      username: sanitizeOrderUsername(userProfile.username, userProfile.uid),
      userName: sanitizeDisplayName(userProfile.displayName, userProfile.username || 'Student'),
      xpAmount: selectedPkg.xpAmount,
      priceSum: selectedPkg.priceSum,
      cardTarget: providerMeta.cardTarget,
      paymentMethod: providerMeta.paymentMethod,
      payerName: sanitizeDisplayName(userProfile.displayName, providerMeta.name),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'xpOrders', orderId), payload);
      playSound('complete');
      setShowCheckoutModal(false);
      setSubmitSuccess(
        uz
          ? `${providerMeta.cardTarget} orqali ${selectedPkg.xpAmount.toLocaleString()} XP buyurtmangiz qabul qilindi! Tasdiqlangach XP darhol qo‘shiladi.`
          : `${providerMeta.cardTarget} order for ${selectedPkg.xpAmount.toLocaleString()} XP received! Credited upon verification.`
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `xpOrders/${orderId}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setSubmitError(
        uz
          ? 'To‘lovni amalga oshirishda xatolik yuz berdi.'
          : 'Could not process payment. Please try again.'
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

      const nextPurchasedXp = Math.min(MAX_TOTAL_XP, currentPurchased + order.xpAmount);
      const nextTotalXp = Math.min(
        MAX_TOTAL_XP,
        Math.max(currentTotal, currentSpent) + order.xpAmount
      );

      const batch = writeBatch(db);
      const orderRef = doc(db, 'xpOrders', order.id);
      batch.update(orderRef, {
        status: 'approved',
        reviewedByUid: userProfile.uid,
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

    try {
      await updateDoc(doc(db, 'xpOrders', order.id), {
        status: 'rejected',
        reviewedByUid: userProfile.uid,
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

  const getProviderBadgeLabel = (order: XpOrderRecord) => {
    if (order.paymentMethod === 'apple_pay' || order.cardTarget === 'Apple Pay') return 'Apple Pay';
    if (order.paymentMethod === 'payme' || order.cardTarget === 'Payme') return 'Payme';
    return 'Google Pay';
  };

  return (
    <div className="space-y-6">
      {/* Banner Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-900 p-6 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 h-44 w-44 rounded-full bg-teal-400/15 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur-xs">
              <span>GPay · Apple Pay · Payme</span>
            </div>
            <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              {uz ? 'Tezkor va xavfsiz raqamli to‘lovlar' : 'Instant & Secure Digital Checkout'}
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-teal-100 sm:text-sm">
              {uz
                ? 'Google Pay, Apple Pay yoki Payme yordamida XP paketlarini bir zumda xarid qiling.'
                : 'Purchase XP bundles instantly using Google Pay, Apple Pay, or Payme.'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 border border-emerald-500/30">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              {uz ? '100% Xavfsiz' : '100% Secure'}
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
              {uz ? 'XP Paketlari' : 'Choose an XP Package'}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {uz ? 'Katta paketlarda 60% gacha chegirma' : 'Up to 60% bonus savings on larger packs'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {XP_PACKAGES.map((pkg) => {
              const isSelected = pkg.id === selectedPkg.id;
              const per1k = Math.round((pkg.priceSum / pkg.xpAmount) * 1000);
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedPkgId(pkg.id);
                    setSubmitSuccess(null);
                  }}
                  className={`relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50/60 ring-2 ring-teal-600/20 dark:border-teal-400 dark:bg-teal-950/35'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>+{pkg.xpAmount.toLocaleString()} XP</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {pkg.discountPct && (
                          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            -{pkg.discountPct}%
                          </span>
                        )}
                        {pkg.badge && (
                          <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                            {uz ? pkg.badge.uz : pkg.badge.en}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="font-mono-num mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
                      {formatSum(pkg.priceSum, lang)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">
                      {uz
                        ? `1 000 XP = ${formatSum(per1k, lang)}`
                        : `${formatSum(per1k, lang)} / 1k XP`}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        isSelected
                          ? 'text-teal-700 dark:text-teal-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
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

        {/* Checkout Box with Payment Provider Selector */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                  {uz ? 'To‘lov usulini tanlang' : 'Select Payment Method'}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {uz
                    ? `${selectedPkg.xpAmount.toLocaleString()} XP · ${formatSum(selectedPkg.priceSum, lang)}`
                    : `${selectedPkg.xpAmount.toLocaleString()} XP · ${formatSum(selectedPkg.priceSum, lang)}`}
                </p>
              </div>
              <Sparkles className="h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
            </div>

            {/* Provider Tabs */}
            <div
              role="tablist"
              className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeProvider === 'google_pay'}
                onClick={() => {
                  playSound('click');
                  setActiveProvider('google_pay');
                  setSubmitSuccess(null);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                  activeProvider === 'google_pay'
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-teal-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                Google Pay
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeProvider === 'apple_pay'}
                onClick={() => {
                  playSound('click');
                  setActiveProvider('apple_pay');
                  setSubmitSuccess(null);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                  activeProvider === 'apple_pay'
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-teal-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                Apple Pay
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeProvider === 'payme'}
                onClick={() => {
                  playSound('click');
                  setActiveProvider('payme');
                  setSubmitSuccess(null);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                  activeProvider === 'payme'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                Payme
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{uz ? 'Tanlangan paket' : 'Selected Package'}</span>
                <span>{uz ? 'Jami summa' : 'Total Amount'}</span>
              </div>
              <div className="mt-1 flex items-center justify-between font-display text-base font-extrabold text-slate-900 dark:text-white">
                <span>+{selectedPkg.xpAmount.toLocaleString()} XP</span>
                <span className="font-mono-num text-teal-700 dark:text-teal-400">
                  {formatSum(selectedPkg.priceSum, lang)}
                </span>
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
              <div
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
              >
                {submitSuccess}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                playSound('click');
                setShowCheckoutModal(true);
              }}
              className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl px-6 text-sm font-extrabold text-white shadow-md transition-transform hover:scale-[1.01] ${
                activeProvider === 'payme'
                  ? 'bg-sky-600 hover:bg-sky-700'
                  : activeProvider === 'apple_pay'
                    ? 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-800'
                    : 'bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-700'
              }`}
            >
              <span className="font-display text-base tracking-wide">
                {activeProvider === 'apple_pay'
                  ? 'Pay with Apple Pay'
                  : activeProvider === 'payme'
                    ? 'Pay with Payme'
                    : 'Pay with Google Pay'}
              </span>
            </button>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3 text-center text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {uz
              ? 'Raqamli hamyonlar orqali to‘lovlar avtomatik tekshiruvga yuboriladi.'
              : 'Digital wallet payments are submitted for instant verification.'}
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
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
                  ? 'GPay, Apple Pay va Payme buyurtmalarini tasdiqlasangiz, XP foydalanuvchi hisobiga qo‘shiladi.'
                  : 'Approve digital wallet orders to credit XP directly to user balances.'
                : uz
                  ? 'Buyurtmalaringiz holatini shu yerda kuzatishingiz mumkin.'
                  : 'Track your XP order status here.'}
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
              const providerLabel = getProviderBadgeLabel(order);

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
                          {formatSum(order.priceSum, lang)}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold text-white ${
                            providerLabel === 'Payme'
                              ? 'bg-sky-600'
                              : providerLabel === 'Apple Pay'
                                ? 'bg-slate-900 dark:bg-slate-800'
                                : 'bg-teal-700'
                          }`}
                        >
                          {providerLabel}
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
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-white font-black text-xs ${
                    activeProvider === 'payme'
                      ? 'bg-sky-600'
                      : activeProvider === 'apple_pay'
                        ? 'bg-slate-900 dark:bg-slate-800'
                        : 'bg-teal-700'
                  }`}
                >
                  {activeProvider === 'payme'
                    ? 'Pay'
                    : activeProvider === 'apple_pay'
                      ? 'APay'
                      : 'GPay'}
                </div>
                <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                  {activeProvider === 'apple_pay'
                    ? uz
                      ? 'Apple Pay orqali to‘lov'
                      : 'Apple Pay Checkout'
                    : activeProvider === 'payme'
                      ? uz
                        ? 'Payme orqali to‘lov'
                        : 'Payme Checkout'
                      : uz
                        ? 'Google Pay orqali to‘lov'
                        : 'Google Pay Checkout'}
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

            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{uz ? 'Tanlangan paket' : 'Selected Package'}</span>
                  <span>{uz ? 'Jami summa' : 'Total Amount'}</span>
                </div>
                <div className="mt-1 flex justify-between font-display text-base font-extrabold text-slate-900 dark:text-white">
                  <span>+{selectedPkg.xpAmount.toLocaleString()} XP</span>
                  <span className="font-mono-num text-teal-700 dark:text-teal-400">
                    {formatSum(selectedPkg.priceSum, lang)}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {uz ? 'Akkaunt va to‘lov usuli:' : 'Account & Payment Method:'}
                </p>
                <p className="mt-0.5">
                  {userProfile.displayName} ({userProfile.email || `@${userProfile.username}`})
                </p>
                <p className="mt-1 text-slate-500 dark:text-slate-400">
                  {uz
                    ? `${
                        activeProvider === 'apple_pay'
                          ? 'Apple Pay'
                          : activeProvider === 'payme'
                            ? 'Payme'
                            : 'Google Pay'
                      } hamyoningiz orqali xavfsiz to‘lanadi.`
                    : `Secure payment processed via your default ${
                        activeProvider === 'apple_pay'
                          ? 'Apple Pay'
                          : activeProvider === 'payme'
                            ? 'Payme'
                            : 'Google Pay'
                      } account.`}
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
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleCheckoutSubmit()}
                  className={`inline-flex min-h-[44px] flex-[2] items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold text-white shadow-md ${
                    activeProvider === 'payme'
                      ? 'bg-sky-600 hover:bg-sky-700'
                      : activeProvider === 'apple_pay'
                        ? 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-800'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-700'
                  }`}
                >
                  <span>
                    {submitting
                      ? uz
                        ? 'To‘lanmoqda...'
                        : 'Processing...'
                      : uz
                        ? `To‘lash · ${formatSum(selectedPkg.priceSum, lang)}`
                        : `Pay Now · ${formatSum(selectedPkg.priceSum, lang)}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
