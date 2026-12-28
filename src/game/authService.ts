import {
  createUserWithEmailAndPassword,
  FacebookAuthProvider,
  GoogleAuthProvider,
  linkWithPopup,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseInstances, isFirebaseConfigured } from '../config/firebaseConfig';
import {
  copyGuestStoreToUserIfEmpty,
  loadAccountStore,
  saveAccountStore,
  setActiveStorageUser,
} from './saveSlots';
import { AccountSaveStore, AuthUser } from './types';

const DEMO_USERS_KEY = 'nghich_thien_demo_users_v1';
const SESSION_USER_KEY = 'nghich_thien_session_user_v1';

interface StoredDemoUser {
  uid: string;
  displayName: string;
  email: string;
  passwordHash: string;
  provider: 'email' | 'google' | 'facebook';
  linkedEmail?: boolean;
  linkedGoogle?: boolean;
  linkedFacebook?: boolean;
  linkRewardClaimed?: boolean;
}

export async function hashPasswordSha256(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`nt_salt_v1::${password}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic fallback for non-WebCrypto environments
  let h = 2166136261;
  const s = `nt_salt_v1::${password}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function loadDemoUsers(): StoredDemoUser[] {
  try {
    const raw = localStorage.getItem(DEMO_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveDemoUsers(users: StoredDemoUser[]) {
  try {
    localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

export function getSavedSessionUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_USER_KEY);
    if (raw) {
      const u = JSON.parse(raw) as AuthUser;
      if (u && u.uid) {
        return {
          ...u,
          isGuest: typeof u.isGuest === 'boolean' ? u.isGuest : u.provider === 'guest' || u.uid === 'guest',
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function persistSessionUser(user: AuthUser | null) {
  try {
    if (user) {
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_USER_KEY);
    }
  } catch {
    // ignore
  }
  setActiveStorageUser(user?.uid ?? null);
}

export function makeGuestUser(): AuthUser {
  const user: AuthUser = {
    uid: 'guest',
    displayName: 'Đạo Hữu Khách',
    email: '',
    provider: 'guest',
    isGuest: true,
    linkedEmail: false,
    linkedGoogle: false,
    linkedFacebook: false,
    linkRewardClaimed: false,
  };
  persistSessionUser(user);
  return user;
}

export async function registerWithEmail(
  displayName: string,
  email: string,
  password: string
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const cleanName = displayName.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (cleanName.length < 2) return { ok: false, error: 'Tên tài khoản cần ít nhất 2 ký tự.' };
  if (!cleanEmail.includes('@')) return { ok: false, error: 'Email không hợp lệ.' };
  if (password.length < 6) return { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' };

  if (isFirebaseConfigured()) {
    const fb = getFirebaseInstances();
    if (!fb) return { ok: false, error: 'Không khởi tạo được Firebase Auth.' };
    try {
      const cred = await createUserWithEmailAndPassword(fb.auth, cleanEmail, password);
      await updateProfile(cred.user, { displayName: cleanName });
      const user: AuthUser = {
        uid: cred.user.uid,
        displayName: cleanName,
        email: cleanEmail,
        provider: 'email',
        isGuest: false,
        linkedEmail: true,
        linkedGoogle: false,
        linkedFacebook: false,
      };
      copyGuestStoreToUserIfEmpty(user.uid);
      persistSessionUser(user);
      await syncAccountToCloud(user.uid, loadAccountStore());
      return { ok: true, user };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Đăng ký Firebase thất bại.' };
    }
  }

  // Local Demo mode (SHA-256 hashed password)
  const users = loadDemoUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: 'Email này đã được đăng ký trước đó.' };
  }
  const passwordHash = await hashPasswordSha256(password);
  const uid = `demo_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const stored: StoredDemoUser = {
    uid,
    displayName: cleanName,
    email: cleanEmail,
    passwordHash,
    provider: 'email',
    linkedEmail: true,
    linkedGoogle: false,
    linkedFacebook: false,
    linkRewardClaimed: false,
  };
  users.push(stored);
  saveDemoUsers(users);
  copyGuestStoreToUserIfEmpty(uid);
  const user: AuthUser = {
    uid,
    displayName: cleanName,
    email: cleanEmail,
    provider: 'email',
    isGuest: false,
    linkedEmail: true,
    linkedGoogle: false,
    linkedFacebook: false,
    linkRewardClaimed: false,
  };
  persistSessionUser(user);
  return { ok: true, user };
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) return { ok: false, error: 'Vui lòng nhập đầy đủ Email và Mật khẩu.' };

  if (isFirebaseConfigured()) {
    const fb = getFirebaseInstances();
    if (!fb) return { ok: false, error: 'Không khởi tạo được Firebase Auth.' };
    try {
      const cred = await signInWithEmailAndPassword(fb.auth, cleanEmail, password);
      const user: AuthUser = {
        uid: cred.user.uid,
        displayName: cred.user.displayName || cleanEmail.split('@')[0],
        email: cred.user.email || cleanEmail,
        photoURL: cred.user.photoURL || undefined,
        provider: 'email',
        isGuest: false,
        linkedEmail: true,
        linkedGoogle: cred.user.providerData.some((p) => p.providerId === 'google.com'),
        linkedFacebook: cred.user.providerData.some((p) => p.providerId === 'facebook.com'),
      };
      persistSessionUser(user);
      const cloudStore = await loadAccountFromCloud(user.uid);
      if (cloudStore) saveAccountStore(cloudStore);
      return { ok: true, user };
    } catch {
      return { ok: false, error: 'Sai email hoặc mật khẩu.' };
    }
  }

  const users = loadDemoUsers();
  const found = users.find((u) => u.email === cleanEmail || u.displayName.toLowerCase() === cleanEmail);
  if (!found) return { ok: false, error: 'Không tìm thấy tài khoản. Hãy chuyển sang tab Đăng Ký.' };
  const hash = await hashPasswordSha256(password);
  if (found.passwordHash !== hash) return { ok: false, error: 'Mật khẩu không chính xác.' };

  const user: AuthUser = {
    uid: found.uid,
    displayName: found.displayName,
    email: found.email,
    provider: found.provider,
    isGuest: false,
    linkedEmail: true,
    linkedGoogle: Boolean(found.linkedGoogle),
    linkedFacebook: Boolean(found.linkedFacebook),
    linkRewardClaimed: Boolean(found.linkRewardClaimed),
  };
  persistSessionUser(user);
  return { ok: true, user };
}

export async function loginWithProvider(
  provider: 'google' | 'facebook',
  demoEmail?: string
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  if (isFirebaseConfigured()) {
    const fb = getFirebaseInstances();
    if (!fb) return { ok: false, error: 'Không khởi tạo được Firebase Auth.' };
    try {
      const prov = provider === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider();
      const cred = await signInWithPopup(fb.auth, prov);
      const user: AuthUser = {
        uid: cred.user.uid,
        displayName: cred.user.displayName || (provider === 'google' ? 'Đạo Hữu Google' : 'Đạo Hữu Facebook'),
        email: cred.user.email || '',
        photoURL: cred.user.photoURL || undefined,
        provider,
        isGuest: false,
        linkedGoogle: provider === 'google' || cred.user.providerData.some((p) => p.providerId === 'google.com'),
        linkedFacebook: provider === 'facebook' || cred.user.providerData.some((p) => p.providerId === 'facebook.com'),
      };
      copyGuestStoreToUserIfEmpty(user.uid);
      persistSessionUser(user);
      const cloudStore = await loadAccountFromCloud(user.uid);
      if (cloudStore) saveAccountStore(cloudStore);
      return { ok: true, user };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Đăng nhập mạng xã hội thất bại.' };
    }
  }

  // Local Demo OAuth simulation
  const email = (demoEmail || `${provider}_tu_si@nghichthien.demo`).trim().toLowerCase();
  const uid = `${provider}_${email.replace(/[^a-z0-9]/g, '_').slice(0, 18)}`;
  copyGuestStoreToUserIfEmpty(uid);
  const user: AuthUser = {
    uid,
    displayName: provider === 'google' ? email.split('@')[0] : `${email.split('@')[0]} (FB)`,
    email,
    provider,
    isGuest: false,
    linkedGoogle: provider === 'google',
    linkedFacebook: provider === 'facebook',
  };
  persistSessionUser(user);
  return { ok: true, user };
}

export async function linkAccountProvider(
  current: AuthUser,
  provider: 'google' | 'facebook',
  demoEmail?: string
): Promise<{ ok: true; user: AuthUser; firstTimeReward: boolean } | { ok: false; error: string }> {
  if (isFirebaseConfigured()) {
    const fb = getFirebaseInstances();
    if (!fb || !fb.auth.currentUser) {
      return loginWithProvider(provider, demoEmail).then((res) =>
        res.ok ? { ok: true, user: res.user, firstTimeReward: !current.linkRewardClaimed } : res
      );
    }
    try {
      const prov = provider === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider();
      await linkWithPopup(fb.auth.currentUser, prov);
      const firstTimeReward = !current.linkRewardClaimed;
      const updated: AuthUser = {
        ...current,
        isGuest: false,
        linkedGoogle: current.linkedGoogle || provider === 'google',
        linkedFacebook: current.linkedFacebook || provider === 'facebook',
        linkRewardClaimed: true,
      };
      persistSessionUser(updated);
      return { ok: true, user: updated, firstTimeReward };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Liên kết thất bại.' };
    }
  }

  // Local Demo link preserves guest/email save slots seamlessly!
  const firstTimeReward = !current.linkRewardClaimed;
  const email = (demoEmail || current.email || `${provider}_linked@nghichthien.demo`).trim();
  const updated: AuthUser = {
    ...current,
    uid: current.uid === 'guest' ? `linked_${Date.now().toString(36)}` : current.uid,
    isGuest: false,
    email: current.email || email,
    linkedGoogle: current.linkedGoogle || provider === 'google',
    linkedFacebook: current.linkedFacebook || provider === 'facebook',
    linkRewardClaimed: true,
  };
  if (current.uid === 'guest') {
    copyGuestStoreToUserIfEmpty(updated.uid);
  }
  const users = loadDemoUsers();
  const found = users.find((u) => u.uid === current.uid);
  if (found) {
    found.linkedGoogle = updated.linkedGoogle;
    found.linkedFacebook = updated.linkedFacebook;
    found.linkRewardClaimed = true;
    saveDemoUsers(users);
  }
  persistSessionUser(updated);
  return { ok: true, user: updated, firstTimeReward };
}

export async function logoutAuthUser(): Promise<void> {
  if (isFirebaseConfigured()) {
    const fb = getFirebaseInstances();
    if (fb) {
      try {
        await fbSignOut(fb.auth);
      } catch {
        // ignore
      }
    }
  }
  persistSessionUser(null);
}

export async function syncAccountToCloud(uid: string, store: AccountSaveStore): Promise<void> {
  if (!isFirebaseConfigured() || !uid || uid === 'guest') return;
  const fb = getFirebaseInstances();
  if (!fb) return;
  try {
    await setDoc(doc(fb.db, 'accounts', uid), {
      updatedAt: Date.now(),
      payload: JSON.stringify(store),
    });
  } catch {
    // ignore network/quota failure silently
  }
}

export async function loadAccountFromCloud(uid: string): Promise<AccountSaveStore | null> {
  if (!isFirebaseConfigured() || !uid || uid === 'guest') return null;
  const fb = getFirebaseInstances();
  if (!fb) return null;
  try {
    const snap = await getDoc(doc(fb.db, 'accounts', uid));
    if (snap.exists()) {
      const data = snap.data() as { payload?: string };
      if (data.payload) {
        return JSON.parse(data.payload) as AccountSaveStore;
      }
    }
  } catch {
    // ignore
  }
  return null;
}
