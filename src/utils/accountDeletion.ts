import { User, deleteUser, reauthenticateWithPopup } from 'firebase/auth';
import {
  DocumentReference,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  UserProfile,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';

async function commitDeletesInChunks(refs: DocumentReference[], pathLabel: string): Promise<void> {
  if (refs.length === 0) return;
  for (let i = 0; i < refs.length; i += 400) {
    const chunk = refs.slice(i, i + 400);
    const batch = writeBatch(db);
    chunk.forEach((r) => batch.delete(r));
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, pathLabel);
    }
  }
}

export async function deleteStudentAccountAsAdmin(target: UserProfile): Promise<void> {
  if (!target.uid || target.uid === 'student_ibrohimbek_profile') return;
  if (target.role !== 'student') {
    throw new Error('Only student accounts can be deleted from the platform.');
  }

  const targetUid = target.uid;

  // 1. Delete attempts for this student
  try {
    const attemptsSnap = await getDocs(
      query(collection(db, 'attempts'), where('userId', '==', targetUid))
    );
    await commitDeletesInChunks(
      attemptsSnap.docs.map((d) => d.ref),
      'attempts'
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'attempts');
  }

  // 2. Delete student assignments & retake codes
  try {
    const asgSnap = await getDocs(
      query(collection(db, 'studentAssignments'), where('studentUid', '==', targetUid))
    );
    await commitDeletesInChunks(
      asgSnap.docs.map((d) => d.ref),
      'studentAssignments'
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'studentAssignments');
  }

  try {
    const retakeSnap = await getDocs(
      query(collection(db, 'retakeCodes'), where('studentUid', '==', targetUid))
    );
    await commitDeletesInChunks(
      retakeSnap.docs.map((d) => d.ref),
      'retakeCodes'
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'retakeCodes');
  }

  // 3. Delete Study Lounge messages authored by this student
  try {
    const loungeSnap = await getDocs(
      query(collection(db, 'loungeMessages'), where('senderUid', '==', targetUid))
    );
    await commitDeletesInChunks(
      loungeSnap.docs.map((d) => d.ref),
      'loungeMessages'
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'loungeMessages');
  }

  // 4. Delete DM conversations involving this student and their messages
  try {
    const convsSnap = await getDocs(
      query(collection(db, 'conversations'), where('participantUids', 'array-contains', targetUid))
    );
    for (const convDoc of convsSnap.docs) {
      const msgsSnap = await getDocs(collection(db, 'conversations', convDoc.id, 'messages'));
      await commitDeletesInChunks(
        msgsSnap.docs.map((m) => m.ref),
        `conversations/${convDoc.id}/messages`
      );
      try {
        await deleteDoc(convDoc.ref);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `conversations/${convDoc.id}`);
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('{')) throw err;
    handleFirestoreError(err, OperationType.DELETE, 'conversations');
  }

  // 5. Delete XP Store cosmetics & User profile doc
  try {
    await deleteDoc(doc(db, 'userCosmetics', targetUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `userCosmetics/${targetUid}`);
  }

  try {
    await deleteDoc(doc(db, 'weeklyGoals', targetUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `weeklyGoals/${targetUid}`);
  }

  try {
    await deleteDoc(doc(db, 'users', targetUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${targetUid}`);
  }
}

export async function deleteOwnAccount(authUser: User, profile: UserProfile): Promise<void> {
  if (profile.role === 'owner') {
    throw new Error('The platform owner account cannot be deleted.');
  }

  // Ensure session is fresh enough for Firebase Auth deleteUser() before removing Firestore docs
  const usesGoogle = authUser.providerData.some((p) => p.providerId === 'google.com');
  const lastSignInMs = authUser.metadata.lastSignInTime
    ? new Date(authUser.metadata.lastSignInTime).getTime()
    : 0;
  const sessionAgeMs = Date.now() - lastSignInMs;

  if (sessionAgeMs > 4 * 60 * 1000) {
    if (usesGoogle) {
      await reauthenticateWithPopup(authUser, googleProvider);
    } else {
      const err = new Error('RECENT_LOGIN_REQUIRED');
      err.name = 'RecentLoginRequired';
      throw err;
    }
  }

  const uid = authUser.uid;

  // Delete own attempts
  try {
    const attemptsSnap = await getDocs(
      query(collection(db, 'attempts'), where('userId', '==', uid))
    );
    await commitDeletesInChunks(
      attemptsSnap.docs.map((d) => d.ref),
      'attempts'
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'attempts');
  }

  // Delete own lounge messages
  try {
    const loungeSnap = await getDocs(
      query(collection(db, 'loungeMessages'), where('senderUid', '==', uid))
    );
    await commitDeletesInChunks(
      loungeSnap.docs.map((d) => d.ref),
      'loungeMessages'
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'loungeMessages');
  }

  // Delete own sent DM messages and own DM conversations
  try {
    const convsSnap = await getDocs(
      query(collection(db, 'conversations'), where('participantUids', 'array-contains', uid))
    );
    for (const convDoc of convsSnap.docs) {
      const myMsgsSnap = await getDocs(
        query(collection(db, 'conversations', convDoc.id, 'messages'), where('senderUid', '==', uid))
      );
      await commitDeletesInChunks(
        myMsgsSnap.docs.map((m) => m.ref),
        `conversations/${convDoc.id}/messages`
      );
      try {
        await deleteDoc(convDoc.ref);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `conversations/${convDoc.id}`);
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('{')) throw err;
    handleFirestoreError(err, OperationType.DELETE, 'conversations');
  }

  try {
    await deleteDoc(doc(db, 'userCosmetics', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `userCosmetics/${uid}`);
  }

  try {
    await deleteDoc(doc(db, 'weeklyGoals', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `weeklyGoals/${uid}`);
  }

  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
  }

  await deleteUser(authUser);
}
