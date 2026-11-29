import { doc, deleteDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  BookOpenCheck,
  Bug,
  CheckCircle2,
  Clock,
  Eye,
  Lightbulb,
  MessageSquarePlus,
  Reply,
  School,
  Send,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { getSchoolDisplayLabel } from '../data/schools';
import {
  OperationType,
  UserProfile,
  db,
  handleFirestoreError,
  sanitizeDisplayName,
  sanitizeSchoolName,
} from '../firebase';
import { UILanguage } from '../types/quiz';

export type FeedbackCategory = 'bug' | 'suggestion' | 'content' | 'other';
export type FeedbackStatus = 'new' | 'reviewed' | 'resolved';

export interface FeedbackRecord {
  id: string;
  userId: string;
  username: string;
  userName: string;
  userRole: 'student' | 'teacher' | 'owner';
  school?: string;
  category: FeedbackCategory;
  rating: number;
  title: string;
  message: string;
  status: FeedbackStatus;
  adminReply?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

interface FeedbackViewProps {
  lang: UILanguage;
  userProfile: UserProfile;
  isFullAdmin: boolean;
  feedbacks: FeedbackRecord[];
}

const TITLE_MAX_LEN = 120;
const MESSAGE_MAX_LEN = 1500;
const REPLY_MAX_LEN = 1000;

export function FeedbackView({
  lang,
  userProfile,
  isFullAdmin,
  feedbacks,
}: FeedbackViewProps) {
  const uz = lang === 'uz';

  const [category, setCategory] = useState<FeedbackCategory>('suggestion');
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | FeedbackStatus>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [savingActionId, setSavingActionId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const categoryOptions: Array<{
    id: FeedbackCategory;
    label: string;
    icon: typeof Bug;
    badgeClass: string;
  }> = [
    {
      id: 'suggestion',
      label: uz ? 'Taklif / G‘oya' : 'Suggestion',
      icon: Lightbulb,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800',
    },
    {
      id: 'bug',
      label: uz ? 'Xatolik (Bug)' : 'Bug Report',
      icon: Bug,
      badgeClass: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800',
    },
    {
      id: 'content',
      label: uz ? 'Test savollari' : 'Test Content',
      icon: BookOpenCheck,
      badgeClass: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-800',
    },
    {
      id: 'other',
      label: uz ? 'Boshqa' : 'Other',
      icon: Sparkles,
      badgeClass: 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-200 dark:border-violet-800',
    },
  ];

  const getCategoryMeta = (cat: FeedbackCategory) =>
    categoryOptions.find((item) => item.id === cat) ?? categoryOptions[0];

  const getStatusMeta = (status: FeedbackStatus) => {
    if (status === 'resolved') {
      return {
        label: uz ? 'Hal qilindi' : 'Resolved',
        className: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
        Icon: CheckCircle2,
      };
    }
    if (status === 'reviewed') {
      return {
        label: uz ? 'Ko‘rib chiqildi' : 'Reviewed',
        className: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
        Icon: Eye,
      };
    }
    return {
      label: uz ? 'Yangi' : 'New',
      className: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800',
      Icon: Clock,
    };
  };

  const visibleFeedbacks = useMemo(() => {
    const base = isFullAdmin
      ? feedbacks
      : feedbacks.filter((f) => f.userId === userProfile.uid);
    if (!isFullAdmin || statusFilter === 'all') return base;
    return base.filter((f) => f.status === statusFilter);
  }, [feedbacks, isFullAdmin, statusFilter, userProfile.uid]);

  const counts = useMemo(() => {
    const list = isFullAdmin
      ? feedbacks
      : feedbacks.filter((f) => f.userId === userProfile.uid);
    return {
      total: list.length,
      newCount: list.filter((f) => f.status === 'new').length,
      reviewedCount: list.filter((f) => f.status === 'reviewed').length,
      resolvedCount: list.filter((f) => f.status === 'resolved').length,
    };
  }, [feedbacks, isFullAdmin, userProfile.uid]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanTitle = title.trim().replace(/\s+/g, ' ').slice(0, TITLE_MAX_LEN);
    const cleanMessage = message.trim().slice(0, MESSAGE_MAX_LEN);
    setSubmitError(null);
    setSubmitSuccess(null);

    if (cleanTitle.length < 2) {
      setSubmitError(
        uz
          ? 'Mavzu sarlavhasini kiriting (kamida 2 ta belgi).'
          : 'Please enter a short title (at least 2 characters).'
      );
      return;
    }

    if (cleanMessage.length < 5) {
      setSubmitError(
        uz
          ? 'Fikringizni batafsilroq yozing (kamida 5 ta belgi).'
          : 'Please write a brief description (at least 5 characters).'
      );
      return;
    }

    const safeRating = Math.min(5, Math.max(1, Math.round(rating || 5)));
    const feedbackId = `fb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const cleanSchool = sanitizeSchoolName(userProfile.school);
    const cleanUserName = sanitizeDisplayName(userProfile.displayName, userProfile.username);

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'feedbacks', feedbackId), {
        id: feedbackId,
        userId: userProfile.uid,
        username: userProfile.username,
        userName: cleanUserName,
        userRole: userProfile.role,
        ...(cleanSchool ? { school: cleanSchool } : {}),
        category,
        rating: safeRating,
        title: cleanTitle,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setTitle('');
      setMessage('');
      setRating(5);
      setSubmitSuccess(
        uz
          ? 'Fikr-mulohazangiz yuborildi! Platforma egasiga darhol bildirishnoma bordi.'
          : 'Your feedback has been sent! The platform owner has been notified.'
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `feedbacks/${feedbackId}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setSubmitError(
        uz
          ? 'Yuborishda xatolik yuz berdi. Qayta urinib ko‘ring.'
          : 'Could not send feedback. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (item: FeedbackRecord, nextStatus: FeedbackStatus) => {
    if (!isFullAdmin || savingActionId) return;
    setActionError(null);
    setSavingActionId(item.id);
    try {
      await updateDoc(doc(db, 'feedbacks', item.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Failed to update feedback status:', err);
      setActionError(
        uz ? 'Holatni yangilab bo‘lmadi.' : 'Could not update feedback status.'
      );
    } finally {
      setSavingActionId(null);
    }
  };

  const handleSaveReply = async (item: FeedbackRecord) => {
    if (!isFullAdmin || savingActionId) return;
    const rawReply = (replyDrafts[item.id] ?? item.adminReply ?? '').trim().slice(0, REPLY_MAX_LEN);
    setActionError(null);
    setSavingActionId(item.id);
    try {
      await updateDoc(doc(db, 'feedbacks', item.id), {
        adminReply: rawReply,
        status: item.status === 'new' ? 'reviewed' : item.status,
        updatedAt: serverTimestamp(),
      });
      setActiveReplyId(null);
    } catch (err) {
      console.error('Failed to save feedback reply:', err);
      setActionError(
        uz ? 'Javobni saqlab bo‘lmadi.' : 'Could not save reply.'
      );
    } finally {
      setSavingActionId(null);
    }
  };

  const handleDeleteFeedback = async (item: FeedbackRecord) => {
    if (savingActionId) return;
    if (!isFullAdmin && item.userId !== userProfile.uid) return;
    setActionError(null);
    setSavingActionId(item.id);
    try {
      await deleteDoc(doc(db, 'feedbacks', item.id));
      setConfirmDeleteId(null);
    } catch (err) {
      console.error('Failed to delete feedback:', err);
      setActionError(
        uz ? 'Fikrni o‘chirib bo‘lmadi.' : 'Could not delete feedback.'
      );
    } finally {
      setSavingActionId(null);
    }
  };

  const formatTimestamp = (ms: number) => {
    if (!ms) return uz ? 'Hozirgina' : 'Just now';
    return new Date(ms).toLocaleString(uz ? 'uz-UZ' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 p-6 text-white shadow-sm dark:border-slate-800">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25">
              <MessageSquarePlus className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight">
                {uz ? 'Fikr-mulohaza va takliflar' : 'Feedback & Suggestions'}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-teal-100">
                {isFullAdmin
                  ? uz
                    ? 'Foydalanuvchilar yuborgan barcha xatoliklar, savollar va takliflar shu yerda jamlanadi hamda sizga bildirishnoma keladi.'
                    : 'All bugs, content notes, and ideas submitted by students and teachers arrive here with instant notifications.'
                  : uz
                    ? 'Platformani yaxshilash bo‘yicha takliflaringiz yoki uchragan xatoliklarni yozing — xabaringiz darhol platforma egasiga yetib boradi.'
                    : 'Share suggestions, bugs, or test content issues — your message notifies the platform owner immediately.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-100">
                {uz ? 'Jami' : 'Total'}
              </p>
              <p className="font-mono-num text-lg font-extrabold">{counts.total}</p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-100">
                {uz ? 'Yangi' : 'New'}
              </p>
              <p className="font-mono-num text-lg font-extrabold text-amber-200">
                {counts.newCount}
              </p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-100">
                {uz ? 'Hal qilindi' : 'Resolved'}
              </p>
              <p className="font-mono-num text-lg font-extrabold text-emerald-200">
                {counts.resolvedCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Submit Feedback Form */}
        <section className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {uz ? 'Yangi fikr yozish' : 'Send Feedback'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {uz
                ? 'Yuboruvchi: '
                : 'Submitting as: '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {userProfile.displayName} (@{userProfile.username})
              </span>
            </p>

            {/* Category */}
            <div className="mt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {uz ? 'Turkum' : 'Category'}
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {categoryOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = category === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCategory(opt.id)}
                      aria-pressed={active}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                        active
                          ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/60 dark:text-teal-100'
                          : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rating */}
            <div className="mt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {uz ? 'Platforma bahosi' : 'Rating'}
              </label>
              <div className="mt-2 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= rating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} / 5`}
                      aria-pressed={rating === star}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                        active
                          ? 'border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                          : 'border-slate-200 bg-white text-slate-300 hover:text-amber-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-600'
                      }`}
                    >
                      <Star
                        className={`h-5 w-5 ${active ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {rating} / 5
                </span>
              </div>
            </div>

            {/* Title */}
            <div className="mt-5">
              <label
                htmlFor="feedback-title"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {uz ? 'Sarlavha' : 'Subject'}
              </label>
              <input
                id="feedback-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (submitSuccess) setSubmitSuccess(null);
                  if (submitError) setSubmitError(null);
                }}
                maxLength={TITLE_MAX_LEN}
                placeholder={
                  uz
                    ? 'Masalan: Matematika 4-variantda savol taklifi...'
                    : 'e.g. Suggestion for Math Variant 4...'
                }
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            {/* Message */}
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="feedback-message"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {uz ? 'Xabar matni' : 'Message'}
                </label>
                <span className="font-mono-num text-[11px] text-slate-400">
                  {message.length}/{MESSAGE_MAX_LEN}
                </span>
              </div>
              <textarea
                id="feedback-message"
                rows={5}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (submitSuccess) setSubmitSuccess(null);
                  if (submitError) setSubmitError(null);
                }}
                maxLength={MESSAGE_MAX_LEN}
                placeholder={
                  uz
                    ? 'Fikringiz, taklifingiz yoki duch kelgan xatolikni batafsil yozing...'
                    : 'Describe your idea, suggestion, or issue in detail...'
                }
                className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            {submitError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
                {submitError}
              </div>
            )}

            {submitSuccess && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? uz
                    ? 'Yuborilmoqda...'
                    : 'Sending...'
                  : uz
                    ? 'Fikrni yuborish'
                    : 'Submit Feedback'}
              </span>
            </button>
          </form>
        </section>

        {/* Feedback Inbox / History */}
        <section className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {isFullAdmin
                    ? uz
                      ? 'Kelgan fikr-mulohazalar'
                      : 'All User Feedback'
                    : uz
                      ? 'Mening yuborgan fikrlarim'
                      : 'My Submitted Feedback'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isFullAdmin
                    ? uz
                      ? 'Holatni o‘zgartirishingiz va foydalanuvchiga javob yozishingiz mumkin.'
                      : 'Update status or write a response back to the user.'
                    : uz
                      ? 'Yuborgan fikrlaringiz holati va admin javobi shu yerda ko‘rinadi.'
                      : 'Track the status of your submissions and any owner replies here.'}
                </p>
              </div>

              {isFullAdmin && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: uz ? 'Barchasi' : 'All' },
                      { id: 'new', label: uz ? 'Yangi' : 'New' },
                      { id: 'reviewed', label: uz ? 'Ko‘rilgan' : 'Reviewed' },
                      { id: 'resolved', label: uz ? 'Hal qilingan' : 'Resolved' },
                    ] as const
                  ).map((tab) => {
                    const active = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {actionError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
                {actionError}
              </div>
            )}

            <div className="mt-5 space-y-4">
              {visibleFeedbacks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-800/40">
                  <MessageSquarePlus
                    className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">
                    {uz ? 'Hozircha fikr-mulohazalar yo‘q' : 'No feedback messages yet'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {isFullAdmin
                      ? uz
                        ? 'Biror foydalanuvchi fikr yuborsa, bu yerda va qo‘ng‘iroqchada ko‘rinadi.'
                        : 'When a student or teacher submits feedback, it will appear here and in your notifications.'
                      : uz
                        ? 'Chap tarafdagi shakl orqali birinchi fikringizni yuborishingiz mumkin.'
                        : 'Use the form on the left to send your first suggestion or report.'}
                  </p>
                </div>
              ) : (
                visibleFeedbacks.map((item) => {
                  const catMeta = getCategoryMeta(item.category);
                  const CatIcon = catMeta.icon;
                  const statusMeta = getStatusMeta(item.status);
                  const StatusIcon = statusMeta.Icon;
                  const isReplying = activeReplyId === item.id;
                  const isDeleting = confirmDeleteId === item.id;
                  const isBusy = savingActionId === item.id;

                  return (
                    <article
                      key={item.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        item.status === 'new' && isFullAdmin
                          ? 'border-sky-200 bg-sky-50/35 dark:border-sky-800/80 dark:bg-sky-950/20'
                          : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${catMeta.badgeClass}`}
                          >
                            <CatIcon className="h-3 w-3" aria-hidden="true" />
                            {catMeta.label}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${statusMeta.className}`}
                          >
                            <StatusIcon className="h-3 w-3" aria-hidden="true" />
                            {statusMeta.label}
                          </span>
                          <span className="inline-flex items-center gap-0.5 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-700 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            {item.rating}/5
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-slate-400">
                          {formatTimestamp(item.createdAtMs)}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-display text-base font-extrabold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </h3>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {item.message}
                      </p>

                      {/* Sender Info */}
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {item.userName}
                        </span>
                        <span>@{item.username}</span>
                        <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                          {item.userRole === 'owner'
                            ? 'Owner'
                            : item.userRole === 'teacher'
                              ? uz
                                ? 'O‘qituvchi'
                                : 'Teacher'
                              : uz
                                ? 'O‘quvchi'
                                : 'Student'}
                        </span>
                        {item.school && (
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <School className="h-3 w-3" aria-hidden="true" />
                            {getSchoolDisplayLabel(item.school, lang)}
                          </span>
                        )}
                      </div>

                      {/* Admin Reply Box (read-only display) */}
                      {item.adminReply && !isReplying && (
                        <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs dark:border-teal-800 dark:bg-teal-950/40">
                          <p className="font-bold text-teal-800 dark:text-teal-200">
                            {uz ? 'Platforma egasining javobi:' : 'Owner reply:'}
                          </p>
                          <p className="mt-1 whitespace-pre-wrap leading-relaxed text-teal-900 dark:text-teal-100">
                            {item.adminReply}
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      {(isFullAdmin || item.userId === userProfile.uid) && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-700/70">
                          {isFullAdmin ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {(
                                [
                                  { id: 'new', label: uz ? 'Yangi' : 'New' },
                                  { id: 'reviewed', label: uz ? 'Ko‘rildi' : 'Reviewed' },
                                  { id: 'resolved', label: uz ? 'Hal qilindi' : 'Resolved' },
                                ] as const
                              ).map((st) => (
                                <button
                                  key={st.id}
                                  type="button"
                                  disabled={isBusy || item.status === st.id}
                                  onClick={() => handleUpdateStatus(item, st.id)}
                                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors disabled:opacity-50 ${
                                    item.status === st.id
                                      ? 'border-teal-600 bg-teal-600 text-white'
                                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                                  }`}
                                >
                                  {st.label}
                                </button>
                              ))}

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  if (isReplying) {
                                    setActiveReplyId(null);
                                  } else {
                                    setReplyDrafts((prev) => ({
                                      ...prev,
                                      [item.id]: prev[item.id] ?? item.adminReply ?? '',
                                    }));
                                    setActiveReplyId(item.id);
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200"
                              >
                                <Reply className="h-3 w-3" aria-hidden="true" />
                                <span>
                                  {item.adminReply
                                    ? uz
                                      ? 'Javobni tahrirlash'
                                      : 'Edit reply'
                                    : uz
                                      ? 'Javob yozish'
                                      : 'Reply'}
                                </span>
                              </button>
                            </div>
                          ) : (
                            <span />
                          )}

                          <div className="flex items-center gap-1.5">
                            {isDeleting ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteFeedback(item)}
                                  className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                                >
                                  {uz ? 'Ha, o‘chirish' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                >
                                  {uz ? 'Bekor' : 'Cancel'}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/40"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                <span>{uz ? 'O‘chirish' : 'Delete'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Inline Reply Editor */}
                      {isFullAdmin && isReplying && (
                        <div className="mt-3 space-y-2 rounded-xl border border-indigo-200 bg-white p-3 dark:border-indigo-800 dark:bg-slate-900">
                          <textarea
                            rows={2}
                            maxLength={REPLY_MAX_LEN}
                            value={replyDrafts[item.id] ?? ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                            placeholder={
                              uz
                                ? 'Foydalanuvchiga ko‘rinadigan javob yozing...'
                                : 'Write a reply visible to the user...'
                            }
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveReplyId(null)}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                            >
                              {uz ? 'Bekor qilish' : 'Cancel'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleSaveReply(item)}
                              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                              {isBusy
                                ? uz
                                  ? 'Saqlanmoqda...'
                                  : 'Saving...'
                                : uz
                                  ? 'Javobni saqlash'
                                  : 'Save Reply'}
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
