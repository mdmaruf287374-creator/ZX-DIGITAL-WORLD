import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { CertificateRecord, SkillProgressRecord, UserProfile } from '../types/academy';
import { sanitizeNoteInput, sanitizeProfileInput } from '../utils/academyLogic';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

function formatIsoTimestamp(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export async function fetchOrCreateUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: user.uid,
        displayName: String(data.displayName || user.displayName || 'শিক্ষার্থী'),
        email: user.email || undefined,
        photoURL: user.photoURL || undefined,
        bio: String(data.bio || ''),
        district: String(data.district || 'ঢাকা'),
        learningGoal: String(data.learningGoal || 'ডিজিটাল স্কিল ও ফ্রিল্যান্সিং আয়'),
        bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
        createdAt: formatIsoTimestamp(data.createdAt),
        updatedAt: formatIsoTimestamp(data.updatedAt),
      };
    }

    const sanitized = sanitizeProfileInput({
      displayName: user.displayName || 'শিক্ষার্থী',
      bio: 'ZX™ SAILLS-BD-TOP-1 একাডেমিতে ধাপে ধাপে স্কিল শিখছি।',
      district: 'ঢাকা',
      learningGoal: '৫০টি ডিজিটাল স্কিল থেকে ক্যারিয়ার গড়া',
      bookmarks: [],
    });

    await setDoc(ref, {
      uid: user.uid,
      displayName: sanitized.displayName,
      bio: sanitized.bio,
      district: sanitized.district,
      learningGoal: sanitized.learningGoal,
      bookmarks: sanitized.bookmarks,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const now = new Date().toISOString();
    return {
      uid: user.uid,
      email: user.email || undefined,
      photoURL: user.photoURL || undefined,
      ...sanitized,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserProfileRemote(
  uid: string,
  profile: Partial<UserProfile>,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const sanitized = sanitizeProfileInput(profile);
  try {
    await updateDoc(ref, {
      displayName: sanitized.displayName,
      bio: sanitized.bio,
      district: sanitized.district,
      learningGoal: sanitized.learningGoal,
      bookmarks: sanitized.bookmarks,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllSkillProgressRemote(
  uid: string,
): Promise<Record<string, SkillProgressRecord>> {
  const path = `users/${uid}/progress`;
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    const map: Record<string, SkillProgressRecord> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      map[docSnap.id] = {
        ownerId: uid,
        skillId: String(data.skillId || docSnap.id),
        completedSteps: Array.isArray(data.completedSteps) ? data.completedSteps : [],
        totalSteps: Number(data.totalSteps || 4),
        customVideoIds:
          data.customVideoIds && typeof data.customVideoIds === 'object'
            ? (data.customVideoIds as Record<string, string>)
            : {},
        note: typeof data.note === 'string' ? data.note : '',
        updatedAt: formatIsoTimestamp(data.updatedAt),
      };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSkillProgressRemote(
  uid: string,
  record: SkillProgressRecord,
): Promise<void> {
  const path = `users/${uid}/progress/${record.skillId}`;
  const ref = doc(db, 'users', uid, 'progress', record.skillId);
  const cleanCustomVideos: Record<string, string> = {};
  if (record.customVideoIds) {
    Object.entries(record.customVideoIds)
      .slice(0, 10)
      .forEach(([k, v]) => {
        if (/^[1-4]$/.test(k) && /^[a-zA-Z0-9_-]{11}$/.test(v)) {
          cleanCustomVideos[k] = v;
        }
      });
  }

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        completedSteps: record.completedSteps.slice(0, 10),
        customVideoIds: cleanCustomVideos,
        note: sanitizeNoteInput(record.note || ''),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        skillId: record.skillId,
        completedSteps: record.completedSteps.slice(0, 10),
        totalSteps: record.totalSteps,
        customVideoIds: cleanCustomVideos,
        note: sanitizeNoteInput(record.note || ''),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserCertificatesRemote(uid: string): Promise<CertificateRecord[]> {
  const path = 'certificates';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items: CertificateRecord[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      items.push({
        certId: String(data.certId || docSnap.id),
        ownerId: uid,
        recipientName: String(data.recipientName || ''),
        skillId: String(data.skillId || ''),
        skillTitle: String(data.skillTitle || ''),
        appName: String(data.appName || ''),
        issuedAt: formatIsoTimestamp(data.issuedAt),
      });
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function issueCertificateRemote(cert: CertificateRecord): Promise<void> {
  const path = `certificates/${cert.certId}`;
  const ref = doc(db, 'certificates', cert.certId);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) return;

    await setDoc(ref, {
      certId: cert.certId,
      ownerId: cert.ownerId,
      recipientName: cert.recipientName.slice(0, 80),
      skillId: cert.skillId.slice(0, 64),
      skillTitle: cert.skillTitle.slice(0, 120),
      appName: cert.appName.slice(0, 100),
      issuedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchPublicSiteConfigRemote(): Promise<{
  announcementBn: string;
  skillOverrides: Record<string, import('../types/academy').SkillOverrideData>;
}> {
  let announcementBn = '';
  const skillOverrides: Record<string, import('../types/academy').SkillOverrideData> = {};

  try {
    const configSnap = await getDoc(doc(db, 'siteConfig', 'global'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      announcementBn = typeof data.announcementBn === 'string' ? data.announcementBn : '';
    }
  } catch {
    // Public config may not exist yet before admin sets it
  }

  try {
    const q = query(collection(db, 'skillOverrides'), limit(50));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (typeof d.skillId === 'string' && typeof d.titleBn === 'string' && typeof d.appName === 'string') {
        skillOverrides[d.skillId] = {
          skillId: d.skillId,
          titleBn: d.titleBn,
          subtitleBn: typeof d.subtitleBn === 'string' ? d.subtitleBn : undefined,
          appName: d.appName,
          launchUrl: typeof d.launchUrl === 'string' ? d.launchUrl : undefined,
          downloadUrl: typeof d.downloadUrl === 'string' ? d.downloadUrl : undefined,
          stepVideoIds:
            d.stepVideoIds && typeof d.stepVideoIds === 'object'
              ? (d.stepVideoIds as Record<string, string>)
              : undefined,
        };
      }
    });
  } catch {
    // No overrides yet
  }

  return { announcementBn, skillOverrides };
}

export async function saveSiteAnnouncementRemote(uid: string, announcementBn: string): Promise<void> {
  const path = 'siteConfig/global';
  const ref = doc(db, 'siteConfig', 'global');
  try {
    const existingSnap = await getDoc(ref);
    const clean = announcementBn.trim().slice(0, 240);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        announcementBn: clean,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        configId: 'global',
        announcementBn: clean,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSkillOverrideRemote(
  uid: string,
  override: import('../types/academy').SkillOverrideData,
): Promise<void> {
  const path = `skillOverrides/${override.skillId}`;
  const ref = doc(db, 'skillOverrides', override.skillId);
  const cleanVideos: Record<string, string> = {};
  if (override.stepVideoIds) {
    Object.entries(override.stepVideoIds).forEach(([k, v]) => {
      if (/^[1-4]$/.test(k) && /^[a-zA-Z0-9_-]{11}$/.test(v)) {
        cleanVideos[k] = v;
      }
    });
  }

  const payload = {
    skillId: override.skillId.slice(0, 64),
    titleBn: override.titleBn.trim().slice(0, 140),
    subtitleBn: (override.subtitleBn || '').trim().slice(0, 240),
    appName: override.appName.trim().slice(0, 100),
    launchUrl: (override.launchUrl || '').trim().slice(0, 300),
    downloadUrl: (override.downloadUrl || '').trim().slice(0, 300),
    stepVideoIds: cleanVideos,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        titleBn: payload.titleBn,
        subtitleBn: payload.subtitleBn,
        appName: payload.appName,
        launchUrl: payload.launchUrl,
        downloadUrl: payload.downloadUrl,
        stepVideoIds: payload.stepVideoIds,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

