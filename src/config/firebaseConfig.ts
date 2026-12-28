import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getDatabase, Database } from 'firebase/database';

/**
 * Cấu hình Firebase cho Nghịch Thiên (Tùy chọn).
 *
 * HƯỚNG DẪN KẾT NỐI TRỰC TUYẾN THẬT (Lượt 36–40):
 * 1. Vào https://console.firebase.google.com/ -> Tạo Project mới (miễn phí).
 * 2. Bật Authentication (Email/Password, Google, Facebook).
 * 3. Bật Cloud Firestore (cho Chat Thế Giới, Bảng Xếp Hạng, Bang Hội) & Realtime Database (cho Tổ Đội Co-op 4 người).
 * 4. Dán các thông số vào đối tượng bên dưới.
 *
 * KHI ĐỂ TRỐNG: Game tự động chạy mượt ở chế độ Local Demo (mô phỏng đầy đủ
 * Tài khoản, Chat, Xếp hạng, 2 Đạo Hữu Co-op AI, Tặng Đồ, Tỷ Thí AI và Bang Hội Huyền Vũ).
 */
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
  databaseURL: '',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey.trim() &&
      firebaseConfig.authDomain.trim() &&
      firebaseConfig.projectId.trim() &&
      firebaseConfig.appId.trim()
  );
}

export function isRealtimeDbConfigured(): boolean {
  return isFirebaseConfigured() && Boolean(firebaseConfig.databaseURL.trim());
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let cachedRtdb: Database | null = null;

export function getFirebaseInstances(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  rtdb: Database | null;
} | null {
  if (!isFirebaseConfigured()) return null;
  try {
    if (!cachedApp) {
      cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    }
    if (!cachedAuth) cachedAuth = getAuth(cachedApp);
    if (!cachedDb) cachedDb = getFirestore(cachedApp);
    if (!cachedRtdb && isRealtimeDbConfigured()) {
      cachedRtdb = getDatabase(cachedApp);
    }
    return { app: cachedApp, auth: cachedAuth, db: cachedDb, rtdb: cachedRtdb };
  } catch {
    return null;
  }
}
