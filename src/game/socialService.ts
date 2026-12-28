import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { getFirebaseInstances, isFirebaseConfigured } from '../config/firebaseConfig';
import { REALMS } from './data';
import {
  ChatChannelId,
  ChatMessage,
  GlobalAnnouncement,
  LeaderboardEntry,
  SectPathId,
} from './types';

const DEMO_CHAT_KEY = 'nghich_thien_demo_chat_v1';

const DEMO_AI_CHAT_SEED: ChatMessage[] = [
  {
    id: 'seed_1',
    channel: 'world',
    uid: 'npc_diep',
    senderName: 'Diệp Thanh Phong',
    sectPath: 'chinh_dao',
    realmLabel: 'Hóa Thần',
    guildTag: 'Thanh Vân',
    text: 'Có đạo hữu nào lập Tổ Đội đi Đông Hải Giao Vương tối nay không?',
    ts: Date.now() - 180000,
  },
  {
    id: 'seed_2',
    channel: 'world',
    uid: 'npc_huyet',
    senderName: 'Huyết Ma Lão Tổ',
    sectPath: 'ma_dao',
    realmLabel: 'Nguyên Anh',
    guildTag: 'Huyết Hải',
    text: 'Vừa tẩy được dòng +28% Sát thương chí mạng trên Xích Diễm Bá Đao!',
    ts: Date.now() - 95000,
  },
];

const DEMO_LEADERBOARD_SEED: LeaderboardEntry[] = [
  { uid: 'ai_1', name: 'Diệp Thanh Phong', sectPath: 'chinh_dao', guildTag: 'Thanh Vân', title: '[Kiếm Thánh]', realmIndex: 10, realmName: REALMS[10].name, ascensionLevel: 2, powerScore: 9840, towerBestFloor: 32, bossRushBestSec: 52 },
  { uid: 'ai_2', name: 'Huyết Ma Lão Tổ', sectPath: 'ma_dao', guildTag: 'Huyết Hải', title: '[Ma Tôn]', realmIndex: 9, realmName: REALMS[9].name, ascensionLevel: 1, powerScore: 8620, towerBestFloor: 28, bossRushBestSec: 59 },
  { uid: 'ai_3', name: 'Bàn Cổ Thần Tướng', sectPath: 'luyen_the', guildTag: 'Kim Cang', title: '[Bất Diệt]', realmIndex: 8, realmName: REALMS[8].name, ascensionLevel: 1, powerScore: 7910, towerBestFloor: 25, bossRushBestSec: 68 },
  { uid: 'ai_4', name: 'Bạch Cốt Yêu Hoàng', sectPath: 'di_toc', guildTag: 'Vạn Yêu', title: '[Yêu Đế]', realmIndex: 8, realmName: REALMS[8].name, ascensionLevel: 0, powerScore: 6880, towerBestFloor: 22, bossRushBestSec: 74 },
  { uid: 'ai_5', name: 'Tiêu Dao Tử', sectPath: 'tan_tu', guildTag: 'Tự Do', title: '[Phiêu Du]', realmIndex: 7, realmName: REALMS[7].name, ascensionLevel: 0, powerScore: 5410, towerBestFloor: 19, bossRushBestSec: 81 },
  { uid: 'ai_6', name: 'Lãnh Nguyệt Tiên Tử', sectPath: 'chinh_dao', guildTag: 'Thanh Vân', realmIndex: 7, realmName: REALMS[7].name, ascensionLevel: 0, powerScore: 4920, towerBestFloor: 17, bossRushBestSec: 88 },
  { uid: 'ai_7', name: 'Thiết Ngưu Đạo Nhân', sectPath: 'luyen_the', realmIndex: 6, realmName: REALMS[6].name, ascensionLevel: 0, powerScore: 3980, towerBestFloor: 15, bossRushBestSec: 96 },
  { uid: 'ai_8', name: 'Lăng Vân Hạc', sectPath: 'tan_tu', realmIndex: 6, realmName: REALMS[6].name, ascensionLevel: 0, powerScore: 3560, towerBestFloor: 13, bossRushBestSec: 108 },
  { uid: 'ai_9', name: 'Hàn Băng Kiếm Cơ', sectPath: 'chinh_dao', realmIndex: 5, realmName: REALMS[5].name, ascensionLevel: 0, powerScore: 2650, towerBestFloor: 11, bossRushBestSec: 121 },
  { uid: 'ai_10', name: 'Mạc Tâm Tán Nhân', sectPath: 'di_toc', realmIndex: 4, realmName: REALMS[4].name, ascensionLevel: 0, powerScore: 1840, towerBestFloor: 8, bossRushBestSec: 145 },
];

type ChatListener = (msgs: ChatMessage[]) => void;
type BroadcastListener = (ann: GlobalAnnouncement) => void;

class SocialService {
  private lastSendAt = 0;
  private localMessages: ChatMessage[] = [];
  private chatListeners = new Set<ChatListener>();
  private broadcastListeners = new Set<BroadcastListener>();
  private unsubChat: (() => void) | null = null;
  private unsubAnn: (() => void) | null = null;
  private started = false;

  constructor() {
    this.localMessages = this.loadLocalMessages();
  }

  private loadLocalMessages(): ChatMessage[] {
    try {
      const raw = localStorage.getItem(DEMO_CHAT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(-40);
      }
    } catch {
      // ignore
    }
    return [...DEMO_AI_CHAT_SEED];
  }

  private saveLocalMessages() {
    try {
      localStorage.setItem(DEMO_CHAT_KEY, JSON.stringify(this.localMessages.slice(-40)));
    } catch {
      // ignore
    }
  }

  public startSubscriptions() {
    if (this.started) return;
    this.started = true;
    if (!isFirebaseConfigured()) return;
    const fb = getFirebaseInstances();
    if (!fb) return;

    try {
      const q = query(collection(fb.db, 'world_chat'), orderBy('ts', 'desc'), limit(40));
      this.unsubChat = onSnapshot(q, (snap) => {
        const docs = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ChatMessage, 'id'>) }))
          .reverse();
        this.localMessages = docs;
        this.emitChat();
      });
      const aq = query(collection(fb.db, 'global_announcements'), orderBy('ts', 'desc'), limit(1));
      this.unsubAnn = onSnapshot(aq, (snap) => {
        const latest = snap.docs[0];
        if (!latest) return;
        const ann = { id: latest.id, ...(latest.data() as Omit<GlobalAnnouncement, 'id'>) };
        if (Date.now() - ann.ts < 15000) {
          this.broadcastListeners.forEach((cb) => cb(ann));
        }
      });
    } catch {
      // fallback silently to local mode
    }
  }

  public stopSubscriptions() {
    this.unsubChat?.();
    this.unsubAnn?.();
    this.unsubChat = null;
    this.unsubAnn = null;
    this.started = false;
  }

  public onMessages(cb: ChatListener): () => void {
    this.startSubscriptions();
    this.chatListeners.add(cb);
    cb([...this.localMessages]);
    return () => this.chatListeners.delete(cb);
  }

  public onAnnouncement(cb: BroadcastListener): () => void {
    this.startSubscriptions();
    this.broadcastListeners.add(cb);
    return () => this.broadcastListeners.delete(cb);
  }

  private emitChat() {
    const snapshot = [...this.localMessages];
    this.chatListeners.forEach((cb) => cb(snapshot));
  }

  public pushLocalMessage(msg: Omit<ChatMessage, 'id' | 'ts'>): ChatMessage {
    const full: ChatMessage = {
      ...msg,
      id: `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      ts: Date.now(),
    };
    this.localMessages = [...this.localMessages, full].slice(-40);
    this.saveLocalMessages();
    this.emitChat();
    return full;
  }

  public async sendMessage(params: {
    channel: ChatChannelId;
    uid: string;
    senderName: string;
    sectPath: SectPathId;
    realmLabel: string;
    guildTag?: string;
    text: string;
    isHighlight?: boolean;
  }): Promise<{ ok: true } | { ok: false; error: string }> {
    const clean = params.text.trim().slice(0, 140);
    if (!clean) return { ok: false, error: 'Nội dung trống.' };

    const now = Date.now();
    if (now - this.lastSendAt < 2000) {
      return { ok: false, error: 'Vui lòng chờ 2 giây trước khi gửi tin tiếp theo!' };
    }
    this.lastSendAt = now;

    if (params.channel === 'world' && isFirebaseConfigured()) {
      const fb = getFirebaseInstances();
      if (fb) {
        try {
          await addDoc(collection(fb.db, 'world_chat'), {
            channel: 'world',
            uid: params.uid,
            senderName: params.senderName,
            sectPath: params.sectPath,
            realmLabel: params.realmLabel,
            guildTag: params.guildTag || '',
            text: clean,
            isHighlight: Boolean(params.isHighlight),
            ts: now,
          });
          return { ok: true };
        } catch {
          // fall through to local
        }
      }
    }

    this.pushLocalMessage({
      channel: params.channel,
      uid: params.uid,
      senderName: params.senderName,
      sectPath: params.sectPath,
      realmLabel: params.realmLabel,
      guildTag: params.guildTag,
      text: clean,
      isHighlight: params.isHighlight,
    });
    return { ok: true };
  }

  public async broadcastAnnouncement(text: string, color = '#fde047'): Promise<void> {
    const ann: GlobalAnnouncement = {
      id: `ann_${Date.now().toString(36)}`,
      text,
      color,
      ts: Date.now(),
    };
    this.broadcastListeners.forEach((cb) => cb(ann));

    if (isFirebaseConfigured()) {
      const fb = getFirebaseInstances();
      if (fb) {
        try {
          await addDoc(collection(fb.db, 'global_announcements'), {
            text,
            color,
            ts: ann.ts,
          });
        } catch {
          // ignore
        }
      }
    }
  }

  public async submitLeaderboardScore(entry: LeaderboardEntry): Promise<void> {
    if (!isFirebaseConfigured()) return;
    const fb = getFirebaseInstances();
    if (!fb) return;
    try {
      await setDoc(doc(fb.db, 'leaderboards', entry.uid), {
        ...entry,
        isSelf: false,
        updatedAt: Date.now(),
      });
    } catch {
      // ignore
    }
  }

  public getLeaderboard(
    tab: 'realm' | 'tower' | 'boss_rush',
    selfEntry: LeaderboardEntry
  ): { entries: LeaderboardEntry[]; selfRank: number } {
    const all: LeaderboardEntry[] = [
      ...DEMO_LEADERBOARD_SEED.filter((e) => e.uid !== selfEntry.uid),
      { ...selfEntry, isSelf: true },
    ];
    if (tab === 'realm') {
      all.sort(
        (a, b) =>
          b.realmIndex - a.realmIndex ||
          b.ascensionLevel - a.ascensionLevel ||
          b.powerScore - a.powerScore
      );
    } else if (tab === 'tower') {
      all.sort((a, b) => b.towerBestFloor - a.towerBestFloor || b.powerScore - a.powerScore);
    } else {
      all.sort((a, b) => {
        const at = a.bossRushBestSec > 0 ? a.bossRushBestSec : 9999;
        const bt = b.bossRushBestSec > 0 ? b.bossRushBestSec : 9999;
        return at - bt;
      });
    }
    const selfIdx = all.findIndex((e) => e.isSelf);
    return {
      entries: all.slice(0, 20),
      selfRank: selfIdx >= 0 ? selfIdx + 1 : all.length,
    };
  }
}

export const socialService = new SocialService();
