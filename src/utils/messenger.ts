import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { SUBJECT_MAP, pickText } from '../data/subjects';
import {
  DISPLAY_NAME_MAX_LEN,
  OperationType,
  UserProfile,
  db,
  handleFirestoreError,
  sanitizeDisplayName,
} from '../firebase';
import { DifficultyLevel, SubjectId, UILanguage } from '../types/quiz';
import { getDifficultyLabel } from './quizEngine';

export const MESSAGE_TEXT_MAX_LEN = 1000;
export const CONVERSATION_PREVIEW_MAX_LEN = 500;
export const STUDY_LOUNGE_ID = '__study_lounge__';

export interface SharedResultPayload {
  subjectId: SubjectId;
  variant: string;
  difficulty: DifficultyLevel;
  mode: 'practice' | 'exam';
  score: number;
  total: number;
  percentage: number;
  grade: 2 | 3 | 4 | 5;
  completedAt: string;
  cheated?: boolean;
}

export interface ChatMessage {
  id: string;
  conversationId?: string;
  senderUid: string;
  senderName: string;
  senderRole: 'student' | 'teacher' | 'owner';
  kind: 'text' | 'result';
  text: string;
  sharedResult?: SharedResultPayload;
  createdAtMs: number;
}

export interface ConversationDoc {
  id: string;
  participant1Uid: string;
  participant2Uid: string;
  participantUids: [string, string];
  lastMessageText: string;
  lastMessageKind: 'text' | 'result';
  lastSenderUid: string;
  lastSenderName: string;
  lastMessageMs: number;
  readAt1: number;
  readAt2: number;
}

export function makeConversationId(uidA: string, uidB: string): {
  convId: string;
  p1: string;
  p2: string;
} {
  const [p1, p2] = uidA < uidB ? [uidA, uidB] : [uidB, uidA];
  return {
    convId: `dm_${p1}_${p2}`.slice(0, 128),
    p1,
    p2,
  };
}

export function isConversationUnread(conv: ConversationDoc, myUid: string): boolean {
  if (!conv.lastSenderUid || conv.lastSenderUid === myUid) return false;
  const myReadAt = conv.participant1Uid === myUid ? conv.readAt1 : conv.readAt2;
  return conv.lastMessageMs > (myReadAt || 0);
}

export function getOtherParticipantUid(conv: ConversationDoc, myUid: string): string {
  return conv.participant1Uid === myUid ? conv.participant2Uid : conv.participant1Uid;
}

function generateMessageId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
}

function sanitizeSharedResult(raw: SharedResultPayload): SharedResultPayload {
  const safeTotal = Math.max(5, Math.min(25, Math.round(raw.total || 25)));
  const safeScore = Math.max(0, Math.min(safeTotal, Math.round(raw.score || 0)));
  const safePct = Math.max(0, Math.min(100, Math.round(raw.percentage || 0)));
  const safeGrade: 2 | 3 | 4 | 5 =
    raw.grade === 2 || raw.grade === 3 || raw.grade === 4 || raw.grade === 5 ? raw.grade : 3;

  return {
    subjectId: raw.subjectId,
    variant: (raw.variant || '1-variant').trim().slice(0, 24) || '1-variant',
    difficulty: raw.difficulty === 'medium' || raw.difficulty === 'hard' ? raw.difficulty : 'easy',
    mode: raw.mode === 'exam' ? 'exam' : 'practice',
    score: safeScore,
    total: safeTotal,
    percentage: safePct,
    grade: safeGrade,
    completedAt: (raw.completedAt || new Date().toISOString()).slice(0, 40),
    ...(raw.cheated ? { cheated: true } : {}),
  };
}

function buildPreviewText(text: string, sharedResult?: SharedResultPayload): string {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (cleaned) {
    return cleaned.slice(0, CONVERSATION_PREVIEW_MAX_LEN);
  }
  if (sharedResult) {
    const subName = SUBJECT_MAP[sharedResult.subjectId]?.shortLabel.uz || sharedResult.subjectId;
    return `${subName}: ${sharedResult.score}/${sharedResult.total} (${sharedResult.percentage}%)`.slice(
      0,
      CONVERSATION_PREVIEW_MAX_LEN
    );
  }
  return '';
}

export async function sendLoungeMessage(params: {
  senderProfile: UserProfile;
  text: string;
  sharedResult?: SharedResultPayload;
}): Promise<void> {
  const { senderProfile, text, sharedResult } = params;
  const cleanedText = text.trim().slice(0, MESSAGE_TEXT_MAX_LEN);
  const kind: 'text' | 'result' = sharedResult ? 'result' : 'text';
  if (kind === 'text' && cleanedText.length === 0) return;

  const msgId = generateMessageId('lounge');
  const path = `loungeMessages/${msgId}`;
  const senderName = sanitizeDisplayName(senderProfile.displayName, senderProfile.username).slice(
    0,
    DISPLAY_NAME_MAX_LEN
  );

  const payload = {
    id: msgId,
    senderUid: senderProfile.uid,
    senderName,
    senderRole: senderProfile.role,
    kind,
    text: cleanedText,
    ...(sharedResult ? { sharedResult: sanitizeSharedResult(sharedResult) } : {}),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'loungeMessages', msgId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function sendDirectMessage(params: {
  senderProfile: UserProfile;
  recipientUid: string;
  existingConv?: ConversationDoc | null;
  text: string;
  sharedResult?: SharedResultPayload;
}): Promise<string> {
  const { senderProfile, recipientUid, existingConv, text, sharedResult } = params;
  const cleanedText = text.trim().slice(0, MESSAGE_TEXT_MAX_LEN);
  const kind: 'text' | 'result' = sharedResult ? 'result' : 'text';
  if (kind === 'text' && cleanedText.length === 0) return '';
  if (!recipientUid || recipientUid === senderProfile.uid) return '';

  const { convId, p1, p2 } = makeConversationId(senderProfile.uid, recipientUid);
  const msgId = generateMessageId('dm');
  const nowMs = Date.now();
  const senderName = sanitizeDisplayName(senderProfile.displayName, senderProfile.username).slice(
    0,
    DISPLAY_NAME_MAX_LEN
  );
  const safeResult = sharedResult ? sanitizeSharedResult(sharedResult) : undefined;
  const previewText = buildPreviewText(cleanedText, safeResult);

  const convRef = doc(db, 'conversations', convId);
  const msgRef = doc(collection(convRef, 'messages'), msgId);
  const batch = writeBatch(db);

  const isP1 = senderProfile.uid === p1;

  if (!existingConv) {
    batch.set(convRef, {
      id: convId,
      participant1Uid: p1,
      participant2Uid: p2,
      participantUids: [p1, p2],
      lastMessageText: previewText,
      lastMessageKind: kind,
      lastSenderUid: senderProfile.uid,
      lastSenderName: senderName,
      lastMessageMs: nowMs,
      readAt1: isP1 ? nowMs : 0,
      readAt2: isP1 ? 0 : nowMs,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(convRef, {
      lastMessageText: previewText,
      lastMessageKind: kind,
      lastSenderUid: senderProfile.uid,
      lastSenderName: senderName,
      lastMessageMs: nowMs,
      readAt1: isP1 ? nowMs : existingConv.readAt1,
      readAt2: isP1 ? existingConv.readAt2 : nowMs,
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(msgRef, {
    id: msgId,
    conversationId: convId,
    senderUid: senderProfile.uid,
    senderName,
    senderRole: senderProfile.role,
    kind,
    text: cleanedText,
    ...(safeResult ? { sharedResult: safeResult } : {}),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return convId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `conversations/${convId}/messages/${msgId}`);
  }
}

export async function markConversationRead(conv: ConversationDoc, myUid: string): Promise<void> {
  if (!isConversationUnread(conv, myUid)) return;
  const isP1 = conv.participant1Uid === myUid;
  const nowMs = Math.max(Date.now(), conv.lastMessageMs + 1);
  const convPath = `conversations/${conv.id}`;

  try {
    await updateDoc(doc(db, 'conversations', conv.id), {
      ...(isP1 ? { readAt1: nowMs } : { readAt2: nowMs }),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, convPath);
  }
}

export async function deleteChatMessage(params: {
  convId?: string;
  messageId: string;
}): Promise<void> {
  const { convId, messageId } = params;
  const path = convId
    ? `conversations/${convId}/messages/${messageId}`
    : `loungeMessages/${messageId}`;
  try {
    if (convId) {
      await deleteDoc(doc(db, 'conversations', convId, 'messages', messageId));
    } else {
      await deleteDoc(doc(db, 'loungeMessages', messageId));
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function formatSharedResultText(
  res: SharedResultPayload,
  studentName: string,
  lang: UILanguage
): string {
  const sub = SUBJECT_MAP[res.subjectId];
  const subjectTitle = sub ? pickText(sub.title, lang) : res.subjectId;
  const diffLabel = getDifficultyLabel(res.difficulty, lang);
  const uz = lang === 'uz';

  if (uz) {
    return [
      `🎓 7-Sinf ChSB Natijasi`,
      `👤 O‘quvchi: ${studentName}`,
      `📚 Fan: ${subjectTitle}`,
      `📝 Bo‘lim: ${res.mode === 'exam' ? 'ChSB Imtihon' : 'Mashq'} · ${diffLabel} · ${res.variant}`,
      `🏆 Natija: ${res.score}/${res.total} (${res.percentage}%) — ${res.grade}-baho`,
    ].join('\n');
  }

  return [
    `🎓 Grade 7 ChSB Result`,
    `👤 Student: ${studentName}`,
    `📚 Subject: ${subjectTitle}`,
    `📝 Mode: ${res.mode === 'exam' ? 'ChSB Exam' : 'Practice'} · ${diffLabel} · ${res.variant}`,
    `🏆 Score: ${res.score}/${res.total} (${res.percentage}%) — Grade ${res.grade}`,
  ].join('\n');
}
