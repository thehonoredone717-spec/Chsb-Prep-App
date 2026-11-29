import {
  Award,
  Check,
  Copy,
  MessageCircle,
  Search,
  Send,
  Share2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SUBJECT_MAP, pickText } from '../data/subjects';
import { UserProfile, getStudentGroupLabel, resolveStudentGroup } from '../firebase';
import { SubjectId, UILanguage } from '../types/quiz';
import {
  ConversationDoc,
  MESSAGE_TEXT_MAX_LEN,
  STUDY_LOUNGE_ID,
  SharedResultPayload,
  formatSharedResultText,
  makeConversationId,
  sendDirectMessage,
  sendLoungeMessage,
} from '../utils/messenger';
import { getDifficultyLabel } from '../utils/quizEngine';
import { SUBJECT_THEMES } from '../utils/subjectTheme';
import { UserCosmetics } from '../utils/xpAndStore';
import { UserAvatarFrame } from './UserAvatarFrame';

interface SharedResultCardProps {
  lang: UILanguage;
  result: SharedResultPayload;
  compact?: boolean;
  onStartSubject?: (subjectId: SubjectId) => void;
}

export function SharedResultCard({
  lang,
  result,
  compact = false,
  onStartSubject,
}: SharedResultCardProps) {
  const uz = lang === 'uz';
  const sub = SUBJECT_MAP[result.subjectId];
  const theme = SUBJECT_THEMES[result.subjectId] || SUBJECT_THEMES.math;
  const subjectTitle = sub ? pickText(sub.shortLabel, lang) : result.subjectId;
  const diffLabel = getDifficultyLabel(result.difficulty, lang);

  const gradeBadge =
    result.grade === 5
      ? uz
        ? "5 (A'lo)"
        : 'Grade 5 (Excellent)'
      : result.grade === 4
        ? uz
          ? '4 (Yaxshi)'
          : 'Grade 4 (Good)'
        : uz
          ? `${result.grade}-baho`
          : `Grade ${result.grade}`;

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xs overflow-hidden ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${theme.iconBg} ${theme.iconText}`}
            >
              {subjectTitle}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {result.mode === 'exam' ? (uz ? 'Imtihon' : 'Exam') : uz ? 'Mashq' : 'Practice'} ·{' '}
              {diffLabel}
            </span>
          </div>
          <p className="mt-1.5 text-xs font-medium text-slate-500 truncate">{result.variant}</p>
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            result.grade === 5
              ? 'bg-amber-100 text-amber-700'
              : result.grade === 4
                ? 'bg-teal-100 text-teal-700'
                : 'bg-slate-100 text-slate-600'
          }`}
        >
          {result.grade === 5 ? (
            <Trophy className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Award className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {uz ? 'Natija' : 'Score'}
          </span>
          <p className="font-mono-num text-base font-extrabold text-slate-900">
            {result.score}/{result.total}{' '}
            <span className="text-xs font-bold text-slate-500">({result.percentage}%)</span>
          </p>
        </div>
        <span
          className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-extrabold ${
            result.grade === 5
              ? 'bg-emerald-100 text-emerald-800'
              : result.grade === 4
                ? 'bg-teal-100 text-teal-800'
                : 'bg-amber-100 text-amber-800'
          }`}
        >
          {gradeBadge}
        </span>
      </div>

      {onStartSubject && (
        <button
          type="button"
          onClick={() => onStartSubject(result.subjectId)}
          className="mt-2.5 w-full rounded-lg border border-teal-200 bg-teal-50/70 py-1.5 text-xs font-bold text-teal-800 transition-colors hover:bg-teal-100"
        >
          {uz ? 'Ushbu fandan test ishlash →' : 'Try this subject →'}
        </button>
      )}
    </div>
  );
}

interface ShareResultModalProps {
  lang: UILanguage;
  result: SharedResultPayload;
  studentName: string;
  userProfile: UserProfile;
  usersList: UserProfile[];
  conversations: ConversationDoc[];
  cosmeticsMap: Record<string, UserCosmetics>;
  onClose: () => void;
  onOpenMessenger?: (targetId: string) => void;
}

export function ShareResultModal({
  lang,
  result,
  studentName,
  userProfile,
  usersList,
  conversations,
  cosmeticsMap,
  onClose,
  onOpenMessenger,
}: ShareResultModalProps) {
  const uz = lang === 'uz';
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [sendingTargetId, setSendingTargetId] = useState<string | null>(null);
  const [sentTargets, setSentTargets] = useState<Set<string>>(() => new Set());
  const [lastSentTargetId, setLastSentTargetId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const recipients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return usersList
      .filter((u) => u.uid !== userProfile.uid && u.uid !== 'student_ibrohimbek_profile')
      .filter((u) => {
        if (!q) return true;
        return (
          u.displayName.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.role !== b.role) {
          const rank = { owner: 0, teacher: 1, student: 2 };
          return rank[a.role] - rank[b.role];
        }
        return a.displayName.localeCompare(b.displayName);
      });
  }, [usersList, userProfile.uid, search]);

  const handleSendToLounge = async () => {
    if (sendingTargetId) return;
    setSendingTargetId(STUDY_LOUNGE_ID);
    setErrorMsg(null);
    try {
      await sendLoungeMessage({
        senderProfile: userProfile,
        text: note,
        sharedResult: result,
      });
      setSentTargets((prev) => new Set(prev).add(STUDY_LOUNGE_ID));
      setLastSentTargetId(STUDY_LOUNGE_ID);
    } catch {
      setErrorMsg(uz ? 'Xabarni yuborishda xatolik yuz berdi.' : 'Could not send result.');
    } finally {
      setSendingTargetId(null);
    }
  };

  const handleSendToUser = async (recipient: UserProfile) => {
    if (sendingTargetId) return;
    setSendingTargetId(recipient.uid);
    setErrorMsg(null);
    try {
      const { convId } = makeConversationId(userProfile.uid, recipient.uid);
      const existingConv = conversations.find((c) => c.id === convId) ?? null;
      await sendDirectMessage({
        senderProfile: userProfile,
        recipientUid: recipient.uid,
        existingConv,
        text: note,
        sharedResult: result,
      });
      setSentTargets((prev) => new Set(prev).add(recipient.uid));
      setLastSentTargetId(convId);
    } catch {
      setErrorMsg(uz ? 'Xabarni yuborishda xatolik yuz berdi.' : 'Could not send result.');
    } finally {
      setSendingTargetId(null);
    }
  };

  const handleCopyText = async () => {
    const shareText = `${formatSharedResultText(result, studentName, lang)}\n${window.location.origin}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setErrorMsg(uz ? 'Nusxa olib bo‘lmadi.' : 'Could not copy to clipboard.');
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    const shareText = formatSharedResultText(result, studentName, lang);
    try {
      await navigator.share({
        title: uz ? 'ChSB Prep Natijam' : 'My ChSB Prep Result',
        text: shareText,
        url: window.location.origin,
      });
    } catch {
      // User cancelled native share sheet
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-200">
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                {uz ? 'Natijani ulashish' : 'Share Result'}
              </h2>
              <p className="text-xs text-slate-500">
                {uz
                  ? 'Messenger orqali yuboring yoki matnni nusxalang'
                  : 'Send in Messenger or copy summary'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={uz ? 'Yopish' : 'Close'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <SharedResultCard lang={lang} result={result} compact />

          <div>
            <label
              htmlFor="share-note-input"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              {uz ? 'Qo‘shimcha xabar (ixtiyoriy)' : 'Add a note (optional)'}
            </label>
            <input
              id="share-note-input"
              type="text"
              value={note}
              maxLength={MESSAGE_TEXT_MAX_LEN}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                uz ? 'Masalan: Mening yangi ChSB natijam!' : 'e.g. Check out my new ChSB score!'
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* In-App Messenger Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {uz ? 'Messengerda yuborish' : 'Send via Messenger'}
              </p>
              {lastSentTargetId && onOpenMessenger && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMessenger(lastSentTargetId);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-800"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{uz ? 'Chatni ochish →' : 'Open chat →'}</span>
                </button>
              )}
            </div>

            {/* Study Lounge pinned button */}
            <div className="mb-2.5 flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {uz ? 'Umumiy Muhokama (Study Lounge)' : 'General Study Lounge'}
                  </p>
                  <p className="truncate text-[11px] text-teal-800">
                    {uz ? 'Barcha o‘quvchi va ustozlar guruhi' : 'All classmates & teachers'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={sendingTargetId !== null}
                onClick={() => void handleSendToLounge()}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  sentTargets.has(STUDY_LOUNGE_ID)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-60'
                }`}
              >
                {sentTargets.has(STUDY_LOUNGE_ID) ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{uz ? 'Yuborildi' : 'Sent'}</span>
                  </>
                ) : sendingTargetId === STUDY_LOUNGE_ID ? (
                  <span>...</span>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>{uz ? 'Yuborish' : 'Send'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Search contacts */}
            <div className="relative mb-2">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={uz ? 'Do‘st yoki ustoz qidirish...' : 'Search classmate or teacher...'}
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
              {recipients.length === 0 ? (
                <p className="p-4 text-center text-xs text-slate-500">
                  {uz ? 'Foydalanuvchi topilmadi' : 'No matching users found'}
                </p>
              ) : (
                recipients.map((u) => {
                  const isSent = sentTargets.has(u.uid);
                  const isBusy = sendingTargetId === u.uid;
                  const studentGroup = u.role === 'student' ? (resolveStudentGroup(u) ?? 'navps') : null;
                  const roleLabel =
                    u.role === 'owner'
                      ? 'Owner'
                      : u.role === 'teacher'
                        ? uz
                          ? "O'qituvchi"
                          : 'Teacher'
                        : `@${u.username} · ${getStudentGroupLabel(studentGroup ?? 'navps', lang, true)}`;

                  return (
                    <div key={u.uid} className="flex items-center justify-between gap-2 px-3 py-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatarFrame
                          name={u.displayName}
                          isTeacher={u.role !== 'student'}
                          frameId={cosmeticsMap[u.uid]?.equippedFrame || ''}
                          photoUrl={u.photoUrl}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {u.displayName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">{roleLabel}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={sendingTargetId !== null}
                        onClick={() => void handleSendToUser(u)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                          isSent
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60'
                        }`}
                      >
                        {isSent ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>{uz ? 'Yuborildi' : 'Sent'}</span>
                          </>
                        ) : isBusy ? (
                          <span>...</span>
                        ) : (
                          <>
                            <Send className="h-3 w-3" />
                            <span>{uz ? 'Yuborish' : 'Send'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer: Copy & Native Share */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={() => void handleCopyText()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">{uz ? 'Nusxalandi!' : 'Copied!'}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{uz ? 'Matnni nusxalash' : 'Copy Text'}</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            {canNativeShare && (
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{uz ? 'Ilovalar orqali ulashish' : 'Share via App'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              {uz ? 'Yopish' : 'Done'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
