import {
  onDisconnect,
  onValue,
  ref,
  remove,
  set,
  update,
} from 'firebase/database';
import { getFirebaseInstances, isRealtimeDbConfigured } from '../config/firebaseConfig';
import { socialService } from './socialService';
import {
  CoopDuelInvite,
  CoopGiftOffer,
  CoopMember,
  MountId,
  SectPathId,
  WeaponId,
} from './types';

function generateRoomCode(): string {
  const digits = Math.floor(1000 + Math.random() * 8999);
  return `NT-${digits}`;
}

export interface RemoteSkillEvent {
  uid: string;
  skillId: string;
  x: number;
  y: number;
  angle: number;
  weapon: WeaponId;
  ts: number;
}

class CoopService {
  private roomCode: string | null = null;
  private isHost = false;
  private selfUid = 'guest';
  private members = new Map<string, CoopMember>();
  private lastPushTs = 0;
  private unsubs: Array<() => void> = [];
  private skillListeners = new Set<(ev: RemoteSkillEvent) => void>();
  private giftListeners = new Set<(gift: CoopGiftOffer) => void>();
  private duelListeners = new Set<(duel: CoopDuelInvite) => void>();
  private membersListeners = new Set<(list: CoopMember[]) => void>();
  private bossHpListeners = new Set<(data: { hp: number; maxHp: number; mapId: string }) => void>();
  private aiChatSent = false;

  public getRoomCode(): string | null {
    return this.roomCode;
  }

  public getMembers(): CoopMember[] {
    return Array.from(this.members.values());
  }

  public getIsHost(): boolean {
    return this.isHost;
  }

  public isOnline(): boolean {
    return isRealtimeDbConfigured() && Boolean(this.roomCode);
  }

  public onMembers(cb: (list: CoopMember[]) => void): () => void {
    this.membersListeners.add(cb);
    cb(this.getMembers());
    return () => this.membersListeners.delete(cb);
  }

  public onSkillEvent(cb: (ev: RemoteSkillEvent) => void): () => void {
    this.skillListeners.add(cb);
    return () => this.skillListeners.delete(cb);
  }

  public onGift(cb: (gift: CoopGiftOffer) => void): () => void {
    this.giftListeners.add(cb);
    return () => this.giftListeners.delete(cb);
  }

  public onDuelInvite(cb: (duel: CoopDuelInvite) => void): () => void {
    this.duelListeners.add(cb);
    return () => this.duelListeners.delete(cb);
  }

  public onBossHp(cb: (data: { hp: number; maxHp: number; mapId: string }) => void): () => void {
    this.bossHpListeners.add(cb);
    return () => this.bossHpListeners.delete(cb);
  }

  private emitMembers() {
    const list = this.getMembers();
    this.membersListeners.forEach((cb) => cb(list));
  }

  public createRoom(self: CoopMember): string {
    this.leaveRoom();
    const code = generateRoomCode();
    this.roomCode = code;
    this.isHost = true;
    this.selfUid = self.uid;
    this.aiChatSent = false;
    this.members.set(self.uid, { ...self, isLeader: true, renderX: self.x, renderY: self.y });

    if (isRealtimeDbConfigured()) {
      this.attachFirebaseRoom(code, self);
    } else {
      this.spawnOfflineAiTeammates(self);
      socialService.pushLocalMessage({
        channel: 'party',
        uid: 'sys',
        senderName: 'Tổ Đội',
        sectPath: 'chinh_dao',
        realmLabel: 'Hệ thống',
        text: `Đã tạo phòng ${code} (Chế độ Test Offline). Đã triệu hồi 2 Đạo Hữu AI đồng hành!`,
        isHighlight: true,
      });
    }
    this.emitMembers();
    return code;
  }

  public joinRoom(codeRaw: string, self: CoopMember): { ok: true; code: string } | { ok: false; error: string } {
    const code = codeRaw.trim().toUpperCase();
    if (!/^NT-\d{4}$/.test(code) && code.length < 4) {
      return { ok: false, error: 'Mã phòng không hợp lệ (ví dụ: NT-4821).' };
    }
    this.leaveRoom();
    this.roomCode = code;
    this.isHost = false;
    this.selfUid = self.uid;
    this.aiChatSent = false;
    this.members.set(self.uid, { ...self, isLeader: false, renderX: self.x, renderY: self.y });

    if (isRealtimeDbConfigured()) {
      this.attachFirebaseRoom(code, self);
    } else {
      this.spawnOfflineAiTeammates(self);
      socialService.pushLocalMessage({
        channel: 'party',
        uid: 'sys',
        senderName: 'Tổ Đội',
        sectPath: 'chinh_dao',
        realmLabel: 'Hệ thống',
        text: `Đã gia nhập phòng ${code} (Chế độ Test Offline).`,
        isHighlight: true,
      });
    }
    this.emitMembers();
    return { ok: true, code };
  }

  private spawnOfflineAiTeammates(self: CoopMember) {
    const ai1: CoopMember = {
      uid: 'ai_coop_1',
      name: 'Thanh Hạc',
      sectPath: 'chinh_dao',
      realmLabel: 'Trúc Cơ Trung Kỳ',
      weapon: 'kiem',
      mapId: self.mapId,
      x: self.x - 62,
      y: self.y + 18,
      renderX: self.x - 62,
      renderY: self.y + 18,
      dir: 0,
      hp: 420,
      maxHp: 420,
      isFlying: self.isFlying,
      mount: 'none',
      isLeader: false,
      isAi: true,
      guildTag: 'Thanh Vân',
      lastUpdate: Date.now(),
    };
    const ai2: CoopMember = {
      uid: 'ai_coop_2',
      name: 'Hỏa Đao',
      sectPath: 'ma_dao',
      realmLabel: 'Kim Đan',
      weapon: 'dao',
      mapId: self.mapId,
      x: self.x + 62,
      y: self.y + 18,
      renderX: self.x + 62,
      renderY: self.y + 18,
      dir: Math.PI,
      hp: 580,
      maxHp: 580,
      isFlying: self.isFlying,
      mount: 'none',
      isLeader: false,
      isAi: true,
      guildTag: 'Huyết Hải',
      lastUpdate: Date.now(),
    };
    this.members.set(ai1.uid, ai1);
    this.members.set(ai2.uid, ai2);

    if (!this.aiChatSent) {
      this.aiChatSent = true;
      setTimeout(() => {
        if (!this.roomCode) return;
        socialService.pushLocalMessage({
          channel: 'party',
          uid: ai1.uid,
          senderName: ai1.name,
          sectPath: ai1.sectPath,
          realmLabel: ai1.realmLabel,
          guildTag: ai1.guildTag,
          text: 'Tại hạ Thanh Hạc đã sẵn sàng hộ tống đạo hữu săn Boss!',
        });
      }, 600);
    }
  }

  private attachFirebaseRoom(code: string, self: CoopMember) {
    const fb = getFirebaseInstances();
    if (!fb?.rtdb) return;
    const rtdb = fb.rtdb;
    const myRef = ref(rtdb, `rooms/${code}/players/${self.uid}`);
    void set(myRef, { ...self, isLeader: this.isHost, lastUpdate: Date.now() });
    try {
      void onDisconnect(myRef).remove();
    } catch {
      // ignore disconnect hook error
    }

    const playersRef = ref(rtdb, `rooms/${code}/players`);
    const u1 = onValue(playersRef, (snap) => {
      const val = snap.val() as Record<string, CoopMember> | null;
      if (!val) return;
      const keepUids = new Set<string>();
      for (const [uid, m] of Object.entries(val)) {
        keepUids.add(uid);
        const existing = this.members.get(uid);
        this.members.set(uid, {
          ...m,
          renderX: existing?.renderX ?? m.x,
          renderY: existing?.renderY ?? m.y,
        });
      }
      for (const existingUid of Array.from(this.members.keys())) {
        if (!keepUids.has(existingUid)) this.members.delete(existingUid);
      }
      this.emitMembers();
    });

    const skillsRef = ref(rtdb, `rooms/${code}/lastSkill`);
    const u2 = onValue(skillsRef, (snap) => {
      const ev = snap.val() as RemoteSkillEvent | null;
      if (ev && ev.uid !== this.selfUid && Date.now() - ev.ts < 3000) {
        this.skillListeners.forEach((cb) => cb(ev));
      }
    });

    const giftsRef = ref(rtdb, `rooms/${code}/gifts`);
    const u3 = onValue(giftsRef, (snap) => {
      const val = snap.val() as Record<string, CoopGiftOffer> | null;
      if (!val) return;
      for (const gift of Object.values(val)) {
        if (gift.toUid === this.selfUid && gift.expiresAt > Date.now()) {
          this.giftListeners.forEach((cb) => cb(gift));
        }
      }
    });

    const duelsRef = ref(rtdb, `rooms/${code}/duels`);
    const u4 = onValue(duelsRef, (snap) => {
      const val = snap.val() as Record<string, CoopDuelInvite> | null;
      if (!val) return;
      for (const duel of Object.values(val)) {
        if (duel.toUid === this.selfUid && duel.status === 'pending' && Date.now() - duel.createdAt < 30000) {
          this.duelListeners.forEach((cb) => cb(duel));
        }
      }
    });

    const bossRef = ref(rtdb, `rooms/${code}/boss`);
    const u5 = onValue(bossRef, (snap) => {
      const b = snap.val() as { hp: number; maxHp: number; mapId: string } | null;
      if (b && !this.isHost) {
        this.bossHpListeners.forEach((cb) => cb(b));
      }
    });

    this.unsubs.push(u1, u2, u3, u4, u5);
  }

  public leaveRoom() {
    if (this.roomCode && isRealtimeDbConfigured()) {
      const fb = getFirebaseInstances();
      if (fb?.rtdb) {
        void remove(ref(fb.rtdb, `rooms/${this.roomCode}/players/${this.selfUid}`));
      }
    }
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    this.roomCode = null;
    this.isHost = false;
    this.members.clear();
    this.emitMembers();
  }

  public syncSelfState(params: {
    uid: string;
    name: string;
    sectPath: SectPathId;
    realmLabel: string;
    weapon: WeaponId;
    mapId: string;
    x: number;
    y: number;
    dir: number;
    hp: number;
    maxHp: number;
    isFlying: boolean;
    mount: MountId;
    guildTag?: string;
  }) {
    if (!this.roomCode) return;
    const now = Date.now();
    if (now - this.lastPushTs < 85) return; // throttle ~11Hz
    this.lastPushTs = now;

    const full: CoopMember = {
      ...params,
      isLeader: this.isHost,
      lastUpdate: now,
    };
    this.members.set(params.uid, { ...full, renderX: params.x, renderY: params.y });

    if (isRealtimeDbConfigured()) {
      const fb = getFirebaseInstances();
      if (fb?.rtdb) {
        void update(ref(fb.rtdb, `rooms/${this.roomCode}/players/${params.uid}`), full);
      }
    }
  }

  public emitSkill(skillId: string, x: number, y: number, angle: number, weapon: WeaponId) {
    if (!this.roomCode || !isRealtimeDbConfigured()) return;
    const fb = getFirebaseInstances();
    if (!fb?.rtdb) return;
    const ev: RemoteSkillEvent = {
      uid: this.selfUid,
      skillId,
      x,
      y,
      angle,
      weapon,
      ts: Date.now(),
    };
    void set(ref(fb.rtdb, `rooms/${this.roomCode}/lastSkill`), ev);
  }

  public syncBossHp(mapId: string, hp: number, maxHp: number) {
    if (!this.roomCode || !isRealtimeDbConfigured()) return;
    const fb = getFirebaseInstances();
    if (!fb?.rtdb) return;
    void set(ref(fb.rtdb, `rooms/${this.roomCode}/boss`), { mapId, hp, maxHp, ts: Date.now() });
  }

  public sendGiftOffer(offer: CoopGiftOffer) {
    if (!this.roomCode) return;
    if (isRealtimeDbConfigured()) {
      const fb = getFirebaseInstances();
      if (fb?.rtdb) {
        void set(ref(fb.rtdb, `rooms/${this.roomCode}/gifts/${offer.id}`), offer);
      }
    } else {
      // Offline AI accepts gift joyfully after short delay
      setTimeout(() => {
        if (!this.roomCode) return;
        socialService.pushLocalMessage({
          channel: 'party',
          uid: offer.toUid,
          senderName: offer.toName,
          sectPath: 'chinh_dao',
          realmLabel: 'Đồng Đội',
          text: `Đa tạ đạo hữu ${offer.fromName} đã tặng [${offer.label}]!`,
          isHighlight: true,
        });
      }, 900);
    }
  }

  public clearGiftOffer(giftId: string) {
    if (!this.roomCode || !isRealtimeDbConfigured()) return;
    const fb = getFirebaseInstances();
    if (fb?.rtdb) {
      void remove(ref(fb.rtdb, `rooms/${this.roomCode}/gifts/${giftId}`));
    }
  }

  public sendDuelInvite(invite: CoopDuelInvite) {
    if (!this.roomCode || !isRealtimeDbConfigured()) return;
    const fb = getFirebaseInstances();
    if (fb?.rtdb) {
      void set(ref(fb.rtdb, `rooms/${this.roomCode}/duels/${invite.id}`), invite);
    }
  }

  public updateOfflineAiMembers(dt: number, playerX: number, playerY: number, playerMapId: string, playerFlying: boolean) {
    if (!this.roomCode || isRealtimeDbConfigured()) return;
    let i = 0;
    for (const m of this.members.values()) {
      if (!m.isAi) continue;
      i += 1;
      m.mapId = playerMapId;
      m.isFlying = playerFlying;
      const side = i === 1 ? -1 : 1;
      const targetX = playerX + side * 66;
      const targetY = playerY + 24 + Math.sin(Date.now() * 0.002 + i) * 14;
      const dx = targetX - m.x;
      const dy = targetY - m.y;
      if (Math.hypot(dx, dy) > 10) {
        m.x += dx * Math.min(1, dt * 3.4);
        m.y += dy * Math.min(1, dt * 3.4);
        m.dir = Math.atan2(dy, dx);
      }
      m.renderX = m.x;
      m.renderY = m.y;
    }
  }

  public stepRemoteLerp(dt: number) {
    for (const m of this.members.values()) {
      if (m.uid === this.selfUid || m.isAi) continue;
      const rx = m.renderX ?? m.x;
      const ry = m.renderY ?? m.y;
      m.renderX = rx + (m.x - rx) * Math.min(1, dt * 12);
      m.renderY = ry + (m.y - ry) * Math.min(1, dt * 12);
    }
  }
}

export const coopService = new CoopService();
