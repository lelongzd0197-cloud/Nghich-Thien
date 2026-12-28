import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseInstances, isFirebaseConfigured } from '../config/firebaseConfig';
import { getTodayKey } from './SectMeridianData';
import { GuildInfo, GuildMemberEntry, SectPathId } from './types';

const DEMO_GUILDS_KEY = 'nghich_thien_demo_guilds_v1';
export const GUILD_BOSS_MAX_HP = 12000;
export const GUILD_EMBLEMS = ['Kiếm', 'Long', 'Phượng', 'Lôi', 'Liên'] as const;

export function getGuildLevelBuffPct(level: number): number {
  return Math.max(0, Math.min(5, level)) * 3; // +3% Tu Vi, ATK, MaxHP per level
}

function makeGuildCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function seedDemoGuilds(): GuildInfo[] {
  const today = getTodayKey();
  return [
    {
      id: 'guild_thanh_van_demo',
      code: 'TV8899',
      name: 'Thanh Vân Minh',
      emblem: 0,
      slogan: 'Chính đạo đồng tâm, trảm ma hộ giới!',
      level: 2,
      xp: 180,
      maxXp: 400,
      bossDateKey: today,
      bossHp: 8200,
      bossMaxHp: GUILD_BOSS_MAX_HP,
      bossDefeated: false,
      members: [
        { uid: 'g_npc_1', name: 'Diệp Lăng Thiên', sectPath: 'chinh_dao', realmLabel: 'Nguyên Anh', role: 'leader', contribution: 420, bossDamage: 1850, isAi: true },
        { uid: 'g_npc_2', name: 'Bạch Liên Tiên', sectPath: 'tan_tu', realmLabel: 'Kim Đan', role: 'elder', contribution: 310, bossDamage: 980, isAi: true },
        { uid: 'g_npc_3', name: 'Thiết Sơn', sectPath: 'luyen_the', realmLabel: 'Trúc Cơ Viên Mãn', role: 'member', contribution: 210, bossDamage: 640, isAi: true },
        { uid: 'g_npc_4', name: 'Hồ Linh Nhi', sectPath: 'di_toc', realmLabel: 'Trúc Cơ Trung Kỳ', role: 'member', contribution: 145, bossDamage: 330, isAi: true },
      ],
    },
    {
      id: 'guild_huyet_sat_demo',
      code: 'HS6666',
      name: 'Huyết Sát Đường',
      emblem: 1,
      slogan: 'Nghịch thiên nhi hành, duy ngã độc tôn!',
      level: 1,
      xp: 90,
      maxXp: 250,
      bossDateKey: today,
      bossHp: 9600,
      bossMaxHp: GUILD_BOSS_MAX_HP,
      bossDefeated: false,
      members: [
        { uid: 'g_npc_5', name: 'Ma Tôn Vô Tâm', sectPath: 'ma_dao', realmLabel: 'Hóa Thần', role: 'leader', contribution: 500, bossDamage: 2400, isAi: true },
      ],
    },
  ];
}

class GuildService {
  private guilds: GuildInfo[] = [];

  constructor() {
    this.guilds = this.loadLocal();
  }

  private loadLocal(): GuildInfo[] {
    try {
      const raw = localStorage.getItem(DEMO_GUILDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return seedDemoGuilds();
  }

  private saveLocal() {
    try {
      localStorage.setItem(DEMO_GUILDS_KEY, JSON.stringify(this.guilds));
    } catch {
      // ignore
    }
  }

  private ensureBossReset(guild: GuildInfo): GuildInfo {
    const today = getTodayKey();
    if (guild.bossDateKey !== today) {
      guild.bossDateKey = today;
      guild.bossHp = guild.bossMaxHp;
      guild.bossDefeated = false;
      guild.members = guild.members.map((m) => ({
        ...m,
        bossDamage: m.isAi ? Math.floor(250 + Math.random() * 900) : 0,
      }));
      this.saveLocal();
    }
    return guild;
  }

  public listOpenGuilds(): GuildInfo[] {
    return this.guilds.map((g) => this.ensureBossReset(g));
  }

  public getGuildById(id: string | null | undefined): GuildInfo | null {
    if (!id) return null;
    const found = this.guilds.find((g) => g.id === id);
    return found ? this.ensureBossReset(found) : null;
  }

  public createGuild(params: {
    name: string;
    emblem: number;
    slogan: string;
    leaderUid: string;
    leaderName: string;
    leaderSect: SectPathId;
    leaderRealm: string;
  }): GuildInfo {
    const code = makeGuildCode();
    const today = getTodayKey();
    const guild: GuildInfo = {
      id: `guild_${Date.now().toString(36)}`,
      code,
      name: params.name.trim().slice(0, 18) || 'Thiên Đạo Bang',
      emblem: params.emblem % GUILD_EMBLEMS.length,
      slogan: params.slogan.trim().slice(0, 60) || 'Đồng tâm tu đạo, cộng kháng Thiên Kiếp!',
      level: 1,
      xp: 0,
      maxXp: 250,
      bossDateKey: today,
      bossHp: GUILD_BOSS_MAX_HP,
      bossMaxHp: GUILD_BOSS_MAX_HP,
      bossDefeated: false,
      members: [
        {
          uid: params.leaderUid,
          name: params.leaderName,
          sectPath: params.leaderSect,
          realmLabel: params.leaderRealm,
          role: 'leader',
          contribution: 0,
          bossDamage: 0,
        },
        // Offline demo NPC companions so Boss Huyền Vũ & Top 5 leaderboard feel alive!
        { uid: 'demo_g1', name: 'Vân Phong', sectPath: 'chinh_dao', realmLabel: 'Trúc Cơ Sơ Kỳ', role: 'elder', contribution: 120, bossDamage: 860, isAi: true },
        { uid: 'demo_g2', name: 'Lôi Minh', sectPath: 'luyen_the', realmLabel: 'Trúc Cơ Trung Kỳ', role: 'member', contribution: 95, bossDamage: 620, isAi: true },
        { uid: 'demo_g3', name: 'Tử Yên', sectPath: 'di_toc', realmLabel: 'Luyện Khí tầng 3', role: 'member', contribution: 60, bossDamage: 410, isAi: true },
        { uid: 'demo_g4', name: 'Tiêu Dật', sectPath: 'tan_tu', realmLabel: 'Luyện Khí tầng 3', role: 'member', contribution: 45, bossDamage: 290, isAi: true },
      ],
    };
    this.guilds.unshift(guild);
    this.saveLocal();
    void this.syncGuildToCloud(guild);
    return guild;
  }

  public joinGuildByCodeOrId(params: {
    codeOrId: string;
    uid: string;
    name: string;
    sectPath: SectPathId;
    realmLabel: string;
  }): { ok: true; guild: GuildInfo } | { ok: false; error: string } {
    const key = params.codeOrId.trim().toUpperCase();
    const found = this.guilds.find((g) => g.code.toUpperCase() === key || g.id.toUpperCase() === key);
    if (!found) return { ok: false, error: 'Không tìm thấy Bang Hội với mã này.' };
    if (found.members.length >= 20 && !found.members.some((m) => m.uid === params.uid)) {
      return { ok: false, error: 'Bang Hội đã đạt giới hạn 20 thành viên!' };
    }
    if (!found.members.some((m) => m.uid === params.uid)) {
      const entry: GuildMemberEntry = {
        uid: params.uid,
        name: params.name,
        sectPath: params.sectPath,
        realmLabel: params.realmLabel,
        role: 'member',
        contribution: 0,
        bossDamage: 0,
      };
      found.members.push(entry);
      this.saveLocal();
      void this.syncGuildToCloud(found);
    }
    return { ok: true, guild: this.ensureBossReset(found) };
  }

  public recordDonation(guildId: string, uid: string, xpGain: number, contribGain: number): GuildInfo | null {
    const g = this.getGuildById(guildId);
    if (!g) return null;
    g.xp += xpGain;
    while (g.level < 5 && g.xp >= g.maxXp) {
      g.xp -= g.maxXp;
      g.level += 1;
      g.maxXp = 250 + (g.level - 1) * 180;
    }
    const mem = g.members.find((m) => m.uid === uid);
    if (mem) mem.contribution += contribGain;
    this.saveLocal();
    void this.syncGuildToCloud(g);
    return g;
  }

  public recordBossDamage(guildId: string, uid: string, playerName: string, dmg: number): GuildInfo | null {
    const g = this.getGuildById(guildId);
    if (!g) return null;
    g.bossHp = Math.max(0, g.bossHp - Math.round(dmg));
    if (g.bossHp <= 0) g.bossDefeated = true;
    const mem = g.members.find((m) => m.uid === uid);
    if (mem) {
      mem.bossDamage += Math.round(dmg);
    } else {
      g.members.push({
        uid,
        name: playerName,
        sectPath: 'chinh_dao',
        realmLabel: '',
        role: 'member',
        contribution: 0,
        bossDamage: Math.round(dmg),
      });
    }
    this.saveLocal();
    void this.syncGuildToCloud(g);
    return g;
  }

  public getTop5Damage(guildId: string): GuildMemberEntry[] {
    const g = this.getGuildById(guildId);
    if (!g) return [];
    return [...g.members].sort((a, b) => b.bossDamage - a.bossDamage).slice(0, 5);
  }

  private async syncGuildToCloud(guild: GuildInfo): Promise<void> {
    if (!isFirebaseConfigured()) return;
    const fb = getFirebaseInstances();
    if (!fb) return;
    try {
      await setDoc(doc(fb.db, 'guilds', guild.id), guild);
    } catch {
      // ignore
    }
  }

  public async fetchGuildFromCloud(guildId: string): Promise<GuildInfo | null> {
    if (!isFirebaseConfigured()) return this.getGuildById(guildId);
    const fb = getFirebaseInstances();
    if (!fb) return this.getGuildById(guildId);
    try {
      const snap = await getDoc(doc(fb.db, 'guilds', guildId));
      if (snap.exists()) {
        const g = snap.data() as GuildInfo;
        const idx = this.guilds.findIndex((x) => x.id === g.id);
        if (idx >= 0) this.guilds[idx] = g;
        else this.guilds.push(g);
        this.saveLocal();
        return g;
      }
    } catch {
      // ignore
    }
    return this.getGuildById(guildId);
  }
}

export const guildService = new GuildService();
