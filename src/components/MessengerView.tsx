import {
  collection,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Eye,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AttemptRecord, SUBJECT_MAP, pickText } from '../data/subjects';
import { OperationType, UserProfile, db, getStudentGroupLabel, handleFirestoreError, resolveStudentGroup } from '../firebase';
import { SubjectId, UILanguage } from '../types/quiz';
import { deleteStudentAccountAsAdmin } from '../utils/accountDeletion';
import {
  ChatMessage,
  ConversationDoc,
  MESSAGE_TEXT_MAX_LEN,
  STUDY_LOUNGE_ID,
  SharedResultPayload,
  deleteChatMessage,
  getOtherParticipantUid,
  isConversationUnread,
  makeConversationId,
  markConversationRead,
  sendDirectMessage,
  sendLoungeMessage,
} from '../utils/messenger';
import { UserCosmetics } from '../utils/xpAndStore';
import { SharedResultCard } from './ShareResultModal';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface MessengerViewProps {
  lang: UILanguage;
  userProfile: UserProfile;
  isFullAdmin: boolean;
  usersList: UserProfile[];
  conversations: ConversationDoc[];
  cosmeticsMap: Record<string, UserCosmetics>;
  history: AttemptRecord[];
  initialThreadId?: string | null;
  onStartSubjectQuiz: (subjectId: SubjectId) => void;
  onViewProfile?: (uid: string) => void;
}

function formatMsgTime(ms: number): string {
  if (!ms) return '';
  const d = new Date(ms);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessengerView({
  lang,
  userProfile,
  isFullAdmin,
  usersList,
  conversations,
  cosmeticsMap,
  history,
  initialThreadId,
  onStartSubjectQuiz,
  onViewProfile,
}: MessengerViewProps) {
  const uz = lang === 'uz';

  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    initialThreadId || STUDY_LOUNGE_ID
  );
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(Boolean(initialThreadId));
  const [searchQuery, setSearchQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [draftText, setDraftText] = useState('');
  const [attachedResult, setAttachedResult] = useState<SharedResultPayload | null>(null);
  const [showResultPicker, setShowResultPicker] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<UserProfile | null>(null);
  const [deletingUser, setDeletingUser] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialThreadId) {
      setSelectedThreadId(initialThreadId);
      setMobileShowChat(true);
    }
  }, [initialThreadId]);

  const userMap = useMemo(() => {
    const map: Record<string, UserProfile> = {};
    usersList.forEach((u) => {
      map[u.uid] = u;
    });
    return map;
  }, [usersList]);

  const myAttempts = useMemo(() => {
    return history
      .filter((a) => !a.userId || a.userId === userProfile.uid)
      .slice(0, 15);
  }, [history, userProfile.uid]);

  // Active conversation doc if selectedThreadId is a DM
  const activeDmConv = useMemo(() => {
    if (selectedThreadId === STUDY_LOUNGE_ID) return null;
    return conversations.find((c) => c.id === selectedThreadId) ?? null;
  }, [conversations, selectedThreadId]);

  const activeDmPartner = useMemo(() => {
    if (selectedThreadId === STUDY_LOUNGE_ID) return null;
    if (activeDmConv) {
      const otherUid = getOtherParticipantUid(activeDmConv, userProfile.uid);
      return userMap[otherUid] ?? {
        uid: otherUid,
        username: otherUid.slice(0, 12),
        displayName: uz ? 'Foydalanuvchi' : 'User',
        role: 'student' as const,
      };
    }
    // Thread ID can be dm_{p1}_{p2} before first message is sent
    const matchConvUser = usersList.find(
      (u) =>
        u.uid !== userProfile.uid &&
        makeConversationId(userProfile.uid, u.uid).convId === selectedThreadId
    );
    return matchConvUser ?? null;
  }, [selectedThreadId, activeDmConv, userProfile.uid, userMap, usersList, uz]);

  // Mark active DM read when opened or new messages arrive
  useEffect(() => {
    if (activeDmConv && isConversationUnread(activeDmConv, userProfile.uid)) {
      void markConversationRead(activeDmConv, userProfile.uid).catch((err) => {
        console.warn('Mark conversation read failed:', err);
      });
    }
  }, [activeDmConv, userProfile.uid]);

  // Subscribe to real-time messages for selected thread
  useEffect(() => {
    setLoadingMessages(true);
    setChatError(null);

    const isLounge = selectedThreadId === STUDY_LOUNGE_ID;
    if (!isLounge && !activeDmConv) {
      // New DM thread with no messages yet in Firestore
      setMessages([]);
      setLoadingMessages(false);
      return;
    }

    const colPath = isLounge ? 'loungeMessages' : `conversations/${selectedThreadId}/messages`;
    const msgQuery = isLounge
      ? query(collection(db, 'loungeMessages'), orderBy('createdAt', 'asc'), limitToLast(100))
      : query(
          collection(db, 'conversations', selectedThreadId, 'messages'),
          orderBy('createdAt', 'asc'),
          limitToLast(100)
        );

    const unsub = onSnapshot(
      msgQuery,
      (snapshot) => {
        const list: ChatMessage[] = snapshot.docs.map((d) => {
          const raw = d.data() as {
            id?: string;
            conversationId?: string;
            senderUid?: string;
            senderName?: string;
            senderRole?: 'student' | 'teacher' | 'owner';
            kind?: 'text' | 'result';
            text?: string;
            sharedResult?: SharedResultPayload;
            createdAt?: { toMillis?: () => number };
          };
          return {
            id: raw.id || d.id,
            conversationId: raw.conversationId,
            senderUid: raw.senderUid || '',
            senderName: raw.senderName || 'User',
            senderRole: raw.senderRole || 'student',
            kind: raw.kind === 'result' ? 'result' : 'text',
            text: raw.text || '',
            sharedResult: raw.sharedResult,
            createdAtMs:
              typeof raw.createdAt?.toMillis === 'function' ? raw.createdAt.toMillis() : Date.now(),
          };
        });
        setMessages(list);
        setLoadingMessages(false);
      },
      (err) => {
        setLoadingMessages(false);
        setChatError(uz ? 'Xabarlarni yuklab bo‘lmadi.' : 'Could not load messages.');
        try {
          handleFirestoreError(err, OperationType.LIST, colPath);
        } catch (wrapped) {
          console.error(wrapped);
        }
      }
    );

    return () => unsub();
  }, [selectedThreadId, activeDmConv, uz]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, selectedThreadId]);

  const sortedContactsAndThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const convByOtherUid: Record<string, ConversationDoc> = {};
    conversations.forEach((c) => {
      const otherUid = getOtherParticipantUid(c, userProfile.uid);
      convByOtherUid[otherUid] = c;
    });

    const peers = usersList
      .filter((u) => u.uid !== userProfile.uid && u.uid !== 'student_ibrohimbek_profile')
      .filter((u) => {
        if (!q) return true;
        return (
          u.displayName.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
        );
      });

    return peers.sort((a, b) => {
      const convA = convByOtherUid[a.uid];
      const convB = convByOtherUid[b.uid];
      const msA = convA?.lastMessageMs || 0;
      const msB = convB?.lastMessageMs || 0;
      if (msA !== msB) return msB - msA;
      if (a.role !== b.role) {
        const rank = { owner: 0, teacher: 1, student: 2 };
        return rank[a.role] - rank[b.role];
      }
      return a.displayName.localeCompare(b.displayName);
    });
  }, [usersList, conversations, userProfile.uid, searchQuery]);

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setMobileShowChat(true);
    setShowResultPicker(false);
    setChatError(null);
  };

  const handleSendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (sending) return;
    const trimmed = draftText.trim();
    if (!trimmed && !attachedResult) return;

    setSending(true);
    setChatError(null);

    try {
      if (selectedThreadId === STUDY_LOUNGE_ID) {
        await sendLoungeMessage({
          senderProfile: userProfile,
          text: trimmed,
          sharedResult: attachedResult ?? undefined,
        });
      } else if (activeDmPartner) {
        await sendDirectMessage({
          senderProfile: userProfile,
          recipientUid: activeDmPartner.uid,
          existingConv: activeDmConv,
          text: trimmed,
          sharedResult: attachedResult ?? undefined,
        });
      }
      setDraftText('');
      setAttachedResult(null);
      setShowResultPicker(false);
    } catch {
      setChatError(uz ? 'Xabar yuborilmadi. Qayta urinib ko‘ring.' : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMsg = async (msgId: string) => {
    try {
      await deleteChatMessage({
        convId: selectedThreadId === STUDY_LOUNGE_ID ? undefined : selectedThreadId,
        messageId: msgId,
      });
    } catch {
      setChatError(uz ? 'Xabarni o‘chirib bo‘lmadi.' : 'Could not delete message.');
    }
  };

  const handleConfirmDeleteAccount = async () => {
    if (!pendingDeleteUser || deletingUser) return;
    setDeletingUser(true);
    setChatError(null);
    try {
      await deleteStudentAccountAsAdmin(pendingDeleteUser);
      setPendingDeleteUser(null);
      setSelectedThreadId(STUDY_LOUNGE_ID);
      setMobileShowChat(false);
    } catch {
      setChatError(
        uz
          ? 'Hisobni o‘chirib bo‘lmadi. Qayta urinib ko‘ring.'
          : 'Could not delete account. Please try again.'
      );
      setPendingDeleteUser(null);
    } finally {
      setDeletingUser(false);
    }
  };

  const getRoleLabel = (
    user: { role: UserProfile['role'] } & Partial<
      Pick<UserProfile, 'studentGroup' | 'displayName' | 'username' | 'email'>
    >
  ) => {
    if (user.role === 'owner') return 'Owner';
    if (user.role === 'teacher') return uz ? "O'qituvchi" : 'Teacher';
    const group = resolveStudentGroup(user) ?? 'navps';
    return getStudentGroupLabel(group, lang);
  };

  return (
    <section className="space-y-4">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
            {uz ? 'ChSB Messenger' : 'ChSB Messenger'}
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            {uz
              ? 'Sinfdoshlar va ustozlar bilan muloqot qiling hamda test natijalarini ulashing.'
              : 'Chat with classmates and teachers, and share your quiz results in real time.'}
          </p>
        </div>
      </div>

      {/* Two-Column Messenger Shell */}
      <div className="grid h-[calc(100vh-230px)] min-h-[520px] max-h-[760px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-[310px_1fr]">
        {/* LEFT PANE: Channels & Contacts */}
        <aside
          className={`flex flex-col border-r border-slate-200 bg-slate-50/60 overflow-hidden ${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="border-b border-slate-200 bg-white p-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={uz ? 'Foydalanuvchi qidirish...' : 'Search people...'}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {/* Pinned Study Lounge */}
            <button
              type="button"
              onClick={() => handleSelectThread(STUDY_LOUNGE_ID)}
              className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors ${
                selectedThreadId === STUDY_LOUNGE_ID
                  ? 'bg-teal-50 border-l-4 border-teal-700'
                  : 'hover:bg-white'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white shadow-xs">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-slate-900">
                    {uz ? 'Umumiy Muhokama' : 'Study Lounge'}
                  </span>
                  <span className="rounded-md bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                    {uz ? 'Guruh' : 'Group'}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {uz ? 'Barcha o‘quvchi va ustozlar' : 'All students & teachers'}
                </p>
              </div>
            </button>

            <div className="bg-slate-100/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {uz ? 'Shaxsiy suhbatlar' : 'Direct Messages'}
            </div>

            {sortedContactsAndThreads.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                {uz ? 'Foydalanuvchi topilmadi' : 'No contacts found'}
              </div>
            ) : (
              sortedContactsAndThreads.map((peer) => {
                const { convId } = makeConversationId(userProfile.uid, peer.uid);
                const conv = conversations.find((c) => c.id === convId);
                const unread = conv ? isConversationUnread(conv, userProfile.uid) : false;
                const isSelected = selectedThreadId === convId;
                const peerCosmetics = cosmeticsMap[peer.uid];

                return (
                  <button
                    key={peer.uid}
                    type="button"
                    onClick={() => handleSelectThread(convId)}
                    className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-teal-50 border-l-4 border-teal-700'
                        : 'hover:bg-white'
                    }`}
                  >
                    <UserAvatarFrame
                      name={peer.displayName}
                      isTeacher={peer.role !== 'student'}
                      frameId={peerCosmetics?.equippedFrame || ''}
                      photoUrl={peer.photoUrl}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`truncate text-sm ${
                            unread ? 'font-extrabold text-slate-950' : 'font-bold text-slate-900'
                          }`}
                        >
                          {peer.displayName}
                        </span>
                        {unread ? (
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-teal-600 ring-2 ring-teal-100" />
                        ) : (
                          conv?.lastMessageMs ? (
                            <span className="shrink-0 text-[10px] text-slate-400">
                              {formatMsgTime(conv.lastMessageMs)}
                            </span>
                          ) : null
                        )}
                      </div>
                      <p
                        className={`mt-0.5 truncate text-xs ${
                          unread ? 'font-semibold text-teal-800' : 'text-slate-500'
                        }`}
                      >
                        {conv?.lastMessageText
                          ? `${conv.lastSenderUid === userProfile.uid ? (uz ? 'Siz: ' : 'You: ') : ''}${conv.lastMessageText}`
                          : getRoleLabel(peer)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT PANE: Active Conversation */}
        <div
          className={`flex flex-col bg-slate-50/40 overflow-hidden ${
            mobileShowChat ? 'flex' : 'hidden md:flex'
          }`}
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowChat(false)}
                aria-label={uz ? 'Orqaga' : 'Back'}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 md:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              {selectedThreadId === STUDY_LOUNGE_ID ? (
                <>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-sm font-extrabold text-slate-900">
                      {uz ? 'Umumiy Muhokama (Study Lounge)' : 'General Study Lounge'}
                    </h2>
                    <p className="truncate text-xs text-slate-500">
                      {uz
                        ? `${usersList.length} nafar a’zo · Savollar va natijalar`
                        : `${usersList.length} members · Questions & shared results`}
                    </p>
                  </div>
                </>
              ) : activeDmPartner ? (
                onViewProfile ? (
                  <button
                    type="button"
                    onClick={() => onViewProfile(activeDmPartner.uid)}
                    title={uz ? 'Profilni ko‘rish' : 'View profile'}
                    className="flex min-w-0 items-center gap-3 rounded-lg text-left transition-colors hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                  >
                    <UserAvatarFrame
                      name={activeDmPartner.displayName}
                      isTeacher={activeDmPartner.role !== 'student'}
                      frameId={cosmeticsMap[activeDmPartner.uid]?.equippedFrame || ''}
                      photoUrl={activeDmPartner.photoUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="truncate font-display text-sm font-extrabold text-slate-900 hover:text-teal-700 hover:underline">
                          {activeDmPartner.displayName}
                        </h2>
                        {activeDmPartner.role !== 'student' && (
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                        )}
                      </div>
                      {cosmeticsMap[activeDmPartner.uid]?.equippedTitle ? (
                        <UserTitleLabel
                          titleId={cosmeticsMap[activeDmPartner.uid].equippedTitle}
                          lang={lang}
                          className="text-[11px]"
                        />
                      ) : (
                        <p className="truncate text-xs text-slate-500">
                          {getRoleLabel(activeDmPartner)} · @{activeDmPartner.username}
                        </p>
                      )}
                    </div>
                  </button>
                ) : (
                  <>
                    <UserAvatarFrame
                      name={activeDmPartner.displayName}
                      isTeacher={activeDmPartner.role !== 'student'}
                      frameId={cosmeticsMap[activeDmPartner.uid]?.equippedFrame || ''}
                      photoUrl={activeDmPartner.photoUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="truncate font-display text-sm font-extrabold text-slate-900">
                          {activeDmPartner.displayName}
                        </h2>
                        {activeDmPartner.role !== 'student' && (
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                        )}
                      </div>
                      {cosmeticsMap[activeDmPartner.uid]?.equippedTitle ? (
                        <UserTitleLabel
                          titleId={cosmeticsMap[activeDmPartner.uid].equippedTitle}
                          lang={lang}
                          className="text-[11px]"
                        />
                      ) : (
                        <p className="truncate text-xs text-slate-500">
                          {getRoleLabel(activeDmPartner)} · @{activeDmPartner.username}
                        </p>
                      )}
                    </div>
                  </>
                )
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {onViewProfile && activeDmPartner && (
                <button
                  type="button"
                  onClick={() => onViewProfile(activeDmPartner.uid)}
                  title={uz ? 'Profilni ko‘rish' : 'View profile'}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  <Eye className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <span className="hidden sm:inline">{uz ? 'Profil' : 'Profile'}</span>
                </button>
              )}

              {isFullAdmin &&
                activeDmPartner &&
                activeDmPartner.role === 'student' &&
                activeDmPartner.uid !== 'student_ibrohimbek_profile' && (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteUser(activeDmPartner)}
                    title={uz ? 'O‘quvchi hisobini o‘chirish' : 'Delete student account'}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                  >
                    <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {uz ? 'Hisobni o‘chirish' : 'Delete Account'}
                    </span>
                  </button>
                )}
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {chatError}
              </div>
            )}

            {loadingMessages ? (
              <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">
                {uz ? 'Xabarlar yuklanmoqda...' : 'Loading messages...'}
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center px-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-100">
                  <MessageCircle className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-800">
                  {uz ? 'Suhbatni boshlang!' : 'Start the conversation!'}
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-500">
                  {uz
                    ? 'Savol bering yoki pastdagi tugma orqali test natijangizni ulashing.'
                    : 'Send a message or share one of your quiz results below.'}
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMine = msg.senderUid === userProfile.uid;
                const canDelete = isMine || isFullAdmin;
                const senderCosmetics = cosmeticsMap[msg.senderUid];

                return (
                  <div
                    key={msg.id}
                    className={`group flex items-end gap-2 ${
                      isMine ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isMine && selectedThreadId === STUDY_LOUNGE_ID && (
                      onViewProfile && msg.senderUid ? (
                        <button
                          type="button"
                          onClick={() => onViewProfile(msg.senderUid)}
                          title={uz ? 'Profilni ko‘rish' : 'View profile'}
                          className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                          <UserAvatarFrame
                            name={msg.senderName}
                            isTeacher={msg.senderRole !== 'student'}
                            frameId={senderCosmetics?.equippedFrame || ''}
                            photoUrl={userMap[msg.senderUid]?.photoUrl}
                            size="xs"
                          />
                        </button>
                      ) : (
                        <UserAvatarFrame
                          name={msg.senderName}
                          isTeacher={msg.senderRole !== 'student'}
                          frameId={senderCosmetics?.equippedFrame || ''}
                          photoUrl={userMap[msg.senderUid]?.photoUrl}
                          size="xs"
                        />
                      )
                    )}

                    <div
                      className={`relative max-w-[82%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 shadow-2xs ${
                        isMine
                          ? 'bg-teal-700 text-white rounded-br-sm'
                          : 'bg-white border border-slate-200 text-slate-900 rounded-bl-sm'
                      }`}
                    >
                      {!isMine && selectedThreadId === STUDY_LOUNGE_ID && (
                        <div className="mb-1 flex items-center gap-1.5">
                          {onViewProfile && msg.senderUid ? (
                            <button
                              type="button"
                              onClick={() => onViewProfile(msg.senderUid)}
                              className="text-left text-[11px] font-extrabold text-teal-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                            >
                              {msg.senderName}
                            </button>
                          ) : (
                            <span className="text-[11px] font-extrabold text-teal-800">
                              {msg.senderName}
                            </span>
                          )}
                          {msg.senderRole !== 'student' && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[9px] font-bold uppercase text-amber-800">
                              {getRoleLabel({ role: msg.senderRole, displayName: msg.senderName })}
                            </span>
                          )}
                        </div>
                      )}

                      {msg.kind === 'result' && msg.sharedResult && (
                        <div className={msg.text ? 'mb-2' : ''}>
                          <SharedResultCard
                            lang={lang}
                            result={msg.sharedResult}
                            compact
                            onStartSubject={onStartSubjectQuiz}
                          />
                        </div>
                      )}

                      {msg.text && (
                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                          {msg.text}
                        </p>
                      )}

                      <div
                        className={`mt-1 flex items-center justify-end gap-2 text-[10px] ${
                          isMine ? 'text-teal-100/90' : 'text-slate-400'
                        }`}
                      >
                        <span>{formatMsgTime(msg.createdAtMs)}</span>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteMsg(msg.id)}
                            title={uz ? 'Xabarni o‘chirish' : 'Delete message'}
                            className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                              isMine ? 'text-teal-100 hover:text-white' : 'text-slate-400 hover:text-rose-600'
                            }`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Result Picker Drawer (Inside Messenger) */}
          {showResultPicker && (
            <div className="border-t border-slate-200 bg-white p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-slate-700">
                  {uz ? 'Ulashish uchun natija tanlang:' : 'Pick a test result to share:'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowResultPicker(false)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {myAttempts.length === 0 ? (
                <p className="py-2 text-xs text-slate-500">
                  {uz
                    ? 'Hali yakunlangan test natijangiz yo‘q.'
                    : 'You have no completed test results yet.'}
                </p>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {myAttempts.map((att) => {
                    const sub = SUBJECT_MAP[att.subjectId];
                    const subLabel = sub ? pickText(sub.shortLabel, lang) : att.subjectId;
                    return (
                      <button
                        key={att.id}
                        type="button"
                        onClick={() => {
                          setAttachedResult({
                            subjectId: att.subjectId,
                            variant: att.variant,
                            difficulty: att.difficulty || 'easy',
                            mode: att.mode,
                            score: att.score,
                            total: att.total,
                            percentage: att.percentage,
                            grade: att.grade,
                            completedAt: att.completedAt,
                            cheated: att.cheated,
                          });
                          setShowResultPicker(false);
                        }}
                        className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left hover:border-teal-500 hover:bg-teal-50/50 transition"
                      >
                        <p className="text-xs font-bold text-slate-900">{subLabel}</p>
                        <p className="font-mono-num text-[11px] font-semibold text-teal-700">
                          {att.score}/{att.total} ({att.percentage}%) · {att.grade}
                        </p>
                        <p className="text-[10px] text-slate-400">{att.variant}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Attached Result Preview Pill */}
          {attachedResult && (
            <div className="border-t border-teal-100 bg-teal-50/70 px-4 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-teal-900 min-w-0">
                <Award className="h-4 w-4 shrink-0 text-teal-700" />
                <span className="font-bold truncate">
                  {pickText(SUBJECT_MAP[attachedResult.subjectId].shortLabel, lang)} ·{' '}
                  {attachedResult.score}/{attachedResult.total} ({attachedResult.percentage}%)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedResult(null)}
                aria-label="Remove attached result"
                className="rounded p-0.5 text-teal-700 hover:bg-teal-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Message Composer */}
          <form
            onSubmit={(e) => void handleSendMessage(e)}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <button
              type="button"
              onClick={() => setShowResultPicker((prev) => !prev)}
              title={uz ? 'Natija biriktirish' : 'Attach test result'}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                showResultPicker || attachedResult
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{uz ? 'Natija' : 'Result'}</span>
            </button>

            <input
              type="text"
              value={draftText}
              maxLength={MESSAGE_TEXT_MAX_LEN}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder={
                uz ? 'Xabar yozing...' : 'Type a message...'
              }
              className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />

            <button
              type="submit"
              disabled={sending || (!draftText.trim() && !attachedResult)}
              aria-label={uz ? 'Yuborish' : 'Send'}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-700 px-4 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{uz ? 'Yuborish' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>

      {pendingDeleteUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-extrabold text-slate-900">
                  {uz ? 'Hisobni o‘chirishni tasdiqlang' : 'Delete Student Account'}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {uz ? (
                    <>
                      <span className="font-bold text-slate-900">{pendingDeleteUser.displayName}</span>{' '}
                      (@{pendingDeleteUser.username}) hisobi hamda uning test natijalari,
                      topshiriqlari va suhbatlari o‘chiriladi.
                    </>
                  ) : (
                    <>
                      This will remove{' '}
                      <span className="font-bold text-slate-900">{pendingDeleteUser.displayName}</span>{' '}
                      (@{pendingDeleteUser.username}) along with their profile, quiz attempts,
                      assignments, and chat threads.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingUser}
                onClick={() => setPendingDeleteUser(null)}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {uz ? 'Bekor qilish' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={deletingUser}
                onClick={() => void handleConfirmDeleteAccount()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {deletingUser
                    ? uz
                      ? 'O‘chirilmoqda...'
                      : 'Deleting...'
                    : uz
                      ? 'Ha, hisobni o‘chirish'
                      : 'Delete Account'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
