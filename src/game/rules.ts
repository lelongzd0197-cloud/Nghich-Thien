import { ALCHEMY_RECIPES, MOUNTS, QUESTS, REALMS, TELEPORT_POINTS, TILE_SIZE, WEAPONS } from './data';
import { createDailyQuestsForDate, getOrRefreshDailyQuests, getTodayKey, SECTS } from './SectMeridianData';
import { createInitialStoryQuests, STORY_QUESTS } from './storyQuests';
import {
  BattleTalismanId,
  FarmPlot,
  FormationId,
  MountId,
  PillKind,
  QuestState,
  RealmDef,
  SaveData,
  SectPathId,
  WeaponId,
  ZoneId,
} from './types';

export function getRealm(realmIndex: number): RealmDef {
  const clamped = Math.max(0, Math.min(REALMS.length - 1, Math.floor(realmIndex)));
  return REALMS[clamped];
}

export function canBreakthrough(realmIndex: number, tuVi: number, restCooldown = 0, ascensionLevel = 0): boolean {
  const maxAllowedIndex = ascensionLevel > 0 ? REALMS.length - 1 : 8; // Hóa Thần = 8 before Phi Thăng
  if (realmIndex >= maxAllowedIndex) return false;
  if (restCooldown > 0) return false;
  const realm = getRealm(realmIndex);
  return tuVi >= realm.requiredTuVi;
}

export interface BreakthroughOutcome {
  success: boolean;
  newRealmIndex: number;
  remainingTuVi: number;
  realmName: string;
  isMajor: boolean;
}

export function applyBreakthrough(realmIndex: number, tuVi: number, ascensionLevel = 0): BreakthroughOutcome {
  const current = getRealm(realmIndex);
  if (!canBreakthrough(realmIndex, tuVi, 0, ascensionLevel)) {
    return {
      success: false,
      newRealmIndex: realmIndex,
      remainingTuVi: tuVi,
      realmName: current.name,
      isMajor: false,
    };
  }
  const nextIndex = Math.min(REALMS.length - 1, realmIndex + 1);
  const next = getRealm(nextIndex);
  return {
    success: true,
    newRealmIndex: nextIndex,
    remainingTuVi: Math.max(0, Math.floor(tuVi - current.requiredTuVi)),
    realmName: next.name,
    isMajor: current.isMajorBreakthrough,
  };
}

export function computeTribulationStrikeDamage(params: {
  maxHp: number;
  totalStrikes: number;
  guardBuffPct: number; // e.g. 40, 50, or 55
  parried: boolean;
  sectPath?: SectPathId;
}): number {
  const basePct = 0.165;
  let dmg = params.maxHp * basePct;
  if (params.guardBuffPct > 0) {
    dmg *= Math.max(0.22, 1 - params.guardBuffPct / 100);
  }
  if (params.sectPath && SECTS[params.sectPath]?.tribulationDmgMult) {
    dmg *= SECTS[params.sectPath].tribulationDmgMult!;
  }
  if (params.parried) {
    dmg *= 0.42;
  }
  return Math.max(6, Math.round(dmg));
}

export function computeTribulationFailure(maxHp: number, currentTuVi: number): {
  hpAfter: number;
  tuViAfter: number;
  restSeconds: number;
} {
  return {
    hpAfter: Math.max(1, Math.round(maxHp * 0.1)),
    tuViAfter: Math.max(0, Math.floor(currentTuVi * 0.8)),
    restSeconds: 10,
  };
}

export function computeDamage(params: {
  realmIndex: number;
  weapon: WeaponId;
  skillMultiplier?: number;
  targetDef?: number;
  critRoll: number;
  varianceRoll?: number;
  atkOverride?: number;
  critChanceBonus?: number;
  critDmgMultOverride?: number;
  damageMult?: number;
}): { damage: number; isCrit: boolean } {
  const realm = getRealm(params.realmIndex);
  const weapon = WEAPONS[params.weapon];
  const skillMult = params.skillMultiplier ?? 1;
  const def = params.targetDef ?? 0;
  const variance = 0.92 + (params.varianceRoll ?? 0.5) * 0.16;
  const effectiveCritChance = Math.min(0.95, weapon.critChance + (params.critChanceBonus ?? 0));
  const isCrit = params.critRoll < effectiveCritChance;
  const baseAtk = params.atkOverride ?? realm.baseAtk;
  const raw = baseAtk * weapon.atkMult * skillMult * variance * (params.damageMult ?? 1);
  const mitigated = Math.max(4, raw - def * 0.45);
  const critMult = params.critDmgMultOverride ?? 1.65;
  const finalDmg = Math.max(3, Math.round(isCrit ? mitigated * critMult : mitigated));
  return { damage: finalDmg, isCrit };
}

export function computeSlowedSpeed(baseSpeed: number, slowTimer: number): number {
  return slowTimer > 0 ? baseSpeed * 0.6 : baseSpeed;
}

export function computeMountSpeedMult(mount: MountId): number {
  if (mount === 'fox') return 1.45;
  if (mount === 'crane') return 1.65;
  if (mount === 'golden_gourd') return 1.55;
  return 1.0;
}

export function canUnlockMount(
  mountId: Exclude<MountId, 'none'>,
  save: Pick<
    SaveData,
    'spiritStones' | 'iceCrystals' | 'dragonPearls' | 'unlockedMounts' | 'yellowSandGems' | 'scorpionVenomPearls'
  >
): boolean {
  if (save.unlockedMounts.includes(mountId)) return false;
  const def = MOUNTS.find((m) => m.id === mountId);
  if (!def) return false;
  if (def.costStones && save.spiritStones < def.costStones) return false;
  if (def.costIceCrystals && save.iceCrystals < def.costIceCrystals) return false;
  if (def.costDragonPearls && save.dragonPearls < def.costDragonPearls) return false;
  if (def.costYellowSand && (save.yellowSandGems ?? 0) < def.costYellowSand) return false;
  if (def.costScorpionPearls && (save.scorpionVenomPearls ?? 0) < def.costScorpionPearls) return false;
  return true;
}

export function canTeleportToZone(zone: ZoneId, realmIndex: number): boolean {
  const tp = TELEPORT_POINTS.find((t) => t.zone === zone);
  if (!tp) return false;
  if (tp.minRealmIndex !== undefined && realmIndex < tp.minRealmIndex) return false;
  return true;
}

export function getZoneForTile(col: number, currentZone: ZoneId = 'tong_mon'): ZoneId {
  if (
    currentZone === 'bang_nguyen' ||
    currentZone === 'vo_dai' ||
    currentZone === 'tien_khu' ||
    currentZone === 'thien_ma_dien' ||
    currentZone === 'thap_tran_yeu' ||
    currentZone === 'sa_mac' ||
    currentZone === 'co_chien_truong' ||
    currentZone === 'dong_hai'
  ) {
    return currentZone;
  }
  if (col < 21) return 'dong_phu';
  if (col < 46) return 'tong_mon';
  return 'rung_yeu_thu';
}

export function getZoneForWorldPos(x: number, currentZone: ZoneId = 'tong_mon'): ZoneId {
  return getZoneForTile(Math.floor(x / TILE_SIZE), currentZone);
}

export interface DayNightState {
  hour: number;
  isNight: boolean;
  darknessAlpha: number;
  lanternGlow: number;
  tintRgb: [number, number, number];
}

export function computeDayNightState(timeOfDay: number): DayNightState {
  const hour = ((timeOfDay % 24) + 24) % 24;
  if (hour >= 7 && hour < 16.5) {
    return { hour, isNight: false, darknessAlpha: 0, lanternGlow: 0.18, tintRgb: [12, 22, 48] };
  }
  if (hour >= 16.5 && hour < 19.5) {
    const t = (hour - 16.5) / 3;
    return {
      hour,
      isNight: t > 0.55,
      darknessAlpha: Number((t * 0.54).toFixed(3)),
      lanternGlow: Number((0.18 + t * 0.82).toFixed(3)),
      tintRgb: [Math.round(58 - t * 44), Math.round(30 - t * 10), Math.round(28 + t * 34)],
    };
  }
  if (hour >= 4.5 && hour < 7) {
    const t = 1 - (hour - 4.5) / 2.5;
    return {
      hour,
      isNight: t > 0.5,
      darknessAlpha: Number((t * 0.54).toFixed(3)),
      lanternGlow: Number((0.18 + t * 0.82).toFixed(3)),
      tintRgb: [Math.round(14 + (1 - t) * 40), Math.round(22 + (1 - t) * 14), Math.round(58 - (1 - t) * 18)],
    };
  }
  return { hour, isNight: true, darknessAlpha: 0.54, lanternGlow: 1.0, tintRgb: [10, 18, 52] };
}

export function formatClock(timeOfDay: number): string {
  const hour = ((timeOfDay % 24) + 24) % 24;
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function advanceFarmPlot(plot: FarmPlot, dt: number, speedMult = 1): FarmPlot {
  if (plot.status !== 'growing') return plot;
  const nextProgress = Math.min(1, plot.progress + (dt * speedMult) / plot.growDuration);
  return {
    ...plot,
    progress: nextProgress,
    status: nextProgress >= 1 ? 'ready' : 'growing',
  };
}

export function canCraftRecipe(
  recipeId: PillKind,
  inv: Pick<SaveData, 'bloodHerbs' | 'heavenHerbs' | 'dragonPearls' | 'spiritStones'>
): boolean {
  const r = ALCHEMY_RECIPES.find((item) => item.id === recipeId);
  if (!r) return false;
  return (
    inv.bloodHerbs >= r.bloodHerbCost &&
    inv.heavenHerbs >= r.heavenHerbCost &&
    inv.dragonPearls >= r.dragonPearlCost &&
    inv.spiritStones >= r.stoneCost
  );
}

export function evaluateAlchemyQuality(heat: number, sweetMin = 0.38, sweetMax = 0.64): 'supreme' | 'normal' {
  return heat >= sweetMin && heat <= sweetMax ? 'supreme' : 'normal';
}

export function createInitialQuests(): QuestState[] {
  return QUESTS.map((q, idx) => ({
    id: q.id,
    progress: 0,
    accepted: idx === 0,
    completed: false,
    claimed: false,
  }));
}

export function advanceQuestProgress(
  quests: QuestState[],
  eventType: 'kill_any' | 'harvest_herb' | 'craft_pill' | 'breakthrough' | 'kill_boss',
  amount = 1
): QuestState[] {
  return quests.map((qs) => {
    if (!qs.accepted || qs.completed || qs.claimed) return qs;
    const def = QUESTS.find((q) => q.id === qs.id);
    if (!def) return qs;
    const matches =
      def.targetType === eventType || (def.targetType === 'kill_any' && eventType === 'kill_boss');
    if (!matches) return qs;
    const nextProgress = Math.min(def.targetCount, qs.progress + amount);
    return {
      ...qs,
      progress: nextProgress,
      completed: nextProgress >= def.targetCount,
    };
  });
}

export function computeOfflineSectRewards(
  lastTs: number,
  nowTs: number,
  spiritArrayLevel: number
): { stones: number; tuVi: number } {
  if (spiritArrayLevel <= 0 || lastTs <= 0 || nowTs <= lastTs) {
    return { stones: 0, tuVi: 0 };
  }
  const elapsedHours = Math.min(8, (nowTs - lastTs) / (1000 * 3600));
  if (elapsedHours < 0.05) return { stones: 0, tuVi: 0 };
  const stones = Math.floor(elapsedHours * spiritArrayLevel * 18);
  const tuVi = Math.floor(elapsedHours * spiritArrayLevel * 15);
  return { stones, tuVi };
}

export function createDefaultSave(
  sectPath: SectPathId = 'chinh_dao',
  playerName = 'Lâm Phong',
  primaryWeapon: WeaponId = SECTS[sectPath].recommendedWeapon
): SaveData {
  const now = Date.now();
  return {
    version: '1.0',
    updatedAt: now,
    playerName,
    sectPath,
    realmIndex: 0,
    realm: REALMS[0].name,
    hasStarted: false,
    tuVi: 0,
    spiritStones: 45,
    bloodHerbs: 2,
    heavenHerbs: 0,
    bloodSeeds: 3,
    heavenSeeds: 0,
    dragonPearls: 0,
    iceCrystals: 0,
    healPills: 2,
    tuViPills: 1,
    guardPills: 0,
    guardPillBuffPct: 0,
    unlockedMounts: [],
    activeMount: 'none',
    currentZone: 'tong_mon',
    weapon: primaryWeapon,
    primaryWeapon,
    totalKills: 0,
    bossKills: 0,
    bestRealmIndex: 0,
    quests: createInitialQuests(),
    storyQuests: createInitialStoryQuests(),
    storyActOneComplete: false,
    storyActTwoComplete: false,
    farmPlots: [
      { status: 'ready', seedKind: 'blood_herb', progress: 1 },
      { status: 'growing', seedKind: 'blood_herb', progress: 0.55 },
      { status: 'empty', seedKind: 'blood_herb', progress: 0 },
      { status: 'empty', seedKind: 'blood_herb', progress: 0 },
      { status: 'empty', seedKind: 'blood_herb', progress: 0 },
      { status: 'empty', seedKind: 'blood_herb', progress: 0 },
    ],
    timeOfDay: 14.2,
    muted: false,
    volume: 0.7,
    equippedGear: {},
    bagGear: [],
    companions: {
      tieu_linh_nhi: { unlocked: true, level: 1, affinity: 10, bonded: false },
      thiet_nguu: { unlocked: false, level: 1, affinity: 0, bonded: false },
      lanh_nguyet: { unlocked: false, level: 1, affinity: 0, bonded: false },
    },
    activeCompanion: 'tieu_linh_nhi',
    learnedPassives: [],
    mobileMode: 'auto',
    graphicsQuality: 'high',
    showFps: false,
    achievementsUnlocked: [],
    achievementsClaimed: [],
    unlockedTitles: [],
    equippedTitle: '',
    siegeBestWave: 0,
    alchemySupremeCount: 0,
    xianxuBestChests: 0,
    demonEmperorDefeated: false,
    towerBestFloor: 0,
    ascensionLevel: 0,
    ascensionEssence: 0,
    gems: { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 },
    dragonScales: 0,
    yellowSandGems: 0,
    scorpionVenomPearls: 0,
    fireDemonHearts: 0,
    maDeSouls: 0,
    eastSeaPearls: 0,
    fishCaughtTotal: 0,
    fishBag: { silver_carp: 0, jade_fish: 0, golden_dragon_fish: 0, hai_long_fish: 0 },
    sectName: SECTS[sectPath].name,
    sectBuildings: { spiritArray: 1, herbGarden: 1, swordPavilion: 1 },
    lastOfflineCollectTs: Date.now(),
    codexKills: {},
    codexItems: [],
    codexCollectibles: {},
    codexMilestonesClaimed: [],
    peachTokens: 0,
    outfitId: 'thanh_van',
    backAccId: 'none',
    hairId: 'topknot',
    unlockedOutfits: ['thanh_van'],
    unlockedBackAccs: ['none'],
    unlockedHairs: ['topknot'],
    bossRushTop5: [],
    petEggs: 0,
    eggIncubator: null,
    pets: {
      fire_dragon: { unlocked: false, stage: 1, xp: 0 },
      ice_cat: { unlocked: false, stage: 1, xp: 0 },
      thunder_bird: { unlocked: false, stage: 1, xp: 0 },
    },
    activePet: null,
    rageTalismans: 0,
    tuViTalismans: 0,
    marrowPills: 0,
    tribulationTalismans: 0,
    permanentHpBonus: 0,
    bossPityPct: 0,
    meritPoints: 0,
    tayDaoLenh: 0,
    daoTam: 0,
    dailyQuests: createDailyQuestsForDate(getTodayKey()),
    meridians: { unlockedNodes: [], spentPoints: 0 },
    unlockedFormations: ['tu_linh'],
    equippedFormation: 'tu_linh',
    talismans: {
      thunder_talisman: { normal: 1, gold: 0 },
      blink_talisman: { normal: 0, gold: 0 },
      shield_talisman: { normal: 1, gold: 0 },
      sword_swarm_talisman: { normal: 0, gold: 0 },
    },
    equippedTalisman: 'thunder_talisman',
    divinationDateKey: '',
    divinationBuff: null,
    guildId: null,
    guildName: null,
    guildEmblem: 0,
    guildContribution: 0,
    guildDonateDateKey: '',
    guildDonateCountToday: 0,
    guildBossDateKey: '',
    guildBossAttemptsLeft: 2,
    guildBossChestClaimed: false,
    mails: [
      {
        id: `mail_welcome_${now.toString(36)}`,
        title: 'Chào Mừng Tân Đệ Tử Nhập Môn',
        body: `Chúc mừng đạo hữu ${playerName} bước vào con đường Nghịch Thiên tu tiên! Tông Môn gửi tặng lễ bao nhập môn nhỏ. Đừng quên Điểm Danh 7 Ngày và thử nhập mã Giftcode NGHICHTHIEN nhé!`,
        sender: 'Chưởng Môn Thanh Hư',
        createdAt: now,
        claimed: false,
        read: false,
        attachments: {
          spiritStones: 150,
          healPills: 2,
          tuViTalismans: 1,
        },
      },
    ],
    redeemedGiftcodes: [],
    checkIn: { claimedDays: 0, lastClaimDateKey: '' },
    welcomeMailSent: true,
    linkRewardClaimed: false,
  };
}

const VALID_SECT_PATHS: SectPathId[] = ['chinh_dao', 'ma_dao', 'luyen_the', 'di_toc', 'tan_tu'];
const VALID_WEAPONS: WeaponId[] = ['kiem', 'truong', 'cung', 'dao', 'quyen', 'quat'];
const VALID_FORMATIONS: FormationId[] = ['tu_linh', 'cuu_cung', 'chu_tuoc'];
const VALID_TALISMANS: BattleTalismanId[] = [
  'thunder_talisman',
  'blink_talisman',
  'shield_talisman',
  'sword_swarm_talisman',
];

export function migrateSave(raw: Record<string, unknown>): SaveData {
  const rawSect = typeof raw.sectPath === 'string' && VALID_SECT_PATHS.includes(raw.sectPath as SectPathId)
    ? (raw.sectPath as SectPathId)
    : 'chinh_dao';
  const base = createDefaultSave(rawSect);
  // Preserve completed Act 1 chapters and append newly added Act 2 chapters if migrating from old 5-chapter save
  let storyQuests = base.storyQuests;
  if (Array.isArray(raw.storyQuests)) {
    const incoming = raw.storyQuests as SaveData['storyQuests'];
    storyQuests = STORY_QUESTS.map((def, idx) => {
      const found = incoming.find((q) => q.id === def.id);
      if (found) return found;
      const prevClaimed = idx > 0 && Boolean(incoming[idx - 1]?.claimed);
      return {
        id: def.id,
        progress: 0,
        accepted: idx === 0 || (def.id === 'story_6' && Boolean(raw.storyActOneComplete)) || prevClaimed,
        completed: false,
        claimed: false,
      };
    });
  }

  const rawWeapon = typeof raw.weapon === 'string' && VALID_WEAPONS.includes(raw.weapon as WeaponId)
    ? (raw.weapon as WeaponId)
    : base.weapon;
  const rawPrimaryWeapon = typeof raw.primaryWeapon === 'string' && VALID_WEAPONS.includes(raw.primaryWeapon as WeaponId)
    ? (raw.primaryWeapon as WeaponId)
    : rawWeapon;

  const rawFormations = Array.isArray(raw.unlockedFormations)
    ? (raw.unlockedFormations as unknown[]).filter((f): f is FormationId => typeof f === 'string' && VALID_FORMATIONS.includes(f as FormationId))
    : base.unlockedFormations!;
  if (!rawFormations.includes('tu_linh')) rawFormations.unshift('tu_linh');

  const rawEquippedFormation =
    typeof raw.equippedFormation === 'string' && VALID_FORMATIONS.includes(raw.equippedFormation as FormationId)
      ? (raw.equippedFormation as FormationId)
      : 'tu_linh';

  const rawEquippedTalisman =
    typeof raw.equippedTalisman === 'string' && VALID_TALISMANS.includes(raw.equippedTalisman as BattleTalismanId)
      ? (raw.equippedTalisman as BattleTalismanId)
      : 'thunder_talisman';

  const resolvedRealmIndex =
    typeof raw.realmIndex === 'number' && Number.isFinite(raw.realmIndex)
      ? Math.max(0, Math.min(REALMS.length - 1, Math.floor(raw.realmIndex)))
      : 0;
  const resolvedRealmName =
    typeof raw.realm === 'string' && raw.realm.trim().length > 0
      ? raw.realm.trim()
      : REALMS[resolvedRealmIndex].name;

  return {
    ...base,
    ...raw,
    version: '1.0',
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
    sectPath: rawSect,
    realmIndex: resolvedRealmIndex,
    realm: resolvedRealmName,
    hasStarted: raw.hasStarted === true,
    weapon: rawPrimaryWeapon,
    primaryWeapon: rawPrimaryWeapon,
    mails: Array.isArray(raw.mails) ? (raw.mails as SaveData['mails']) : base.mails,
    redeemedGiftcodes: Array.isArray(raw.redeemedGiftcodes) ? (raw.redeemedGiftcodes as string[]) : [],
    checkIn:
      raw.checkIn && typeof raw.checkIn === 'object'
        ? (raw.checkIn as SaveData['checkIn'])
        : { claimedDays: 0, lastClaimDateKey: '' },
    welcomeMailSent: typeof raw.welcomeMailSent === 'boolean' ? raw.welcomeMailSent : true,
    bloodHerbs: typeof raw.bloodHerbs === 'number' ? raw.bloodHerbs : (typeof raw.herbs === 'number' ? raw.herbs : base.bloodHerbs),
    healPills: typeof raw.healPills === 'number' ? raw.healPills : (typeof raw.pills === 'number' ? raw.pills : base.healPills),
    storyQuests,
    unlockedMounts: Array.isArray(raw.unlockedMounts) ? (raw.unlockedMounts as SaveData['unlockedMounts']) : base.unlockedMounts,
    arenaChampion: Boolean(raw.arenaChampion),
    arenaBestTier:
      raw.arenaBestTier === 'luyen_khi' || raw.arenaBestTier === 'truc_co' || raw.arenaBestTier === 'kim_dan'
        ? raw.arenaBestTier
        : undefined,
    farmPlots: Array.isArray(raw.farmPlots) && raw.farmPlots.length === 6
      ? (raw.farmPlots as Array<Record<string, unknown>>).map((p) => ({
          status: (p.status === 'ready' || p.status === 'growing' ? p.status : 'empty') as FarmPlot['status'],
          seedKind: (p.seedKind === 'heaven_herb' ? 'heaven_herb' : 'blood_herb') as FarmPlot['seedKind'],
          progress: typeof p.progress === 'number' ? p.progress : 0,
        }))
      : base.farmPlots,
    companions: {
      ...base.companions!,
      ...(typeof raw.companions === 'object' && raw.companions ? (raw.companions as SaveData['companions']) : {}),
    },
    gems: {
      ...base.gems!,
      ...(typeof raw.gems === 'object' && raw.gems ? (raw.gems as SaveData['gems']) : {}),
    },
    fishBag: {
      ...base.fishBag!,
      ...(typeof raw.fishBag === 'object' && raw.fishBag ? (raw.fishBag as SaveData['fishBag']) : {}),
    },
    sectBuildings: {
      ...base.sectBuildings!,
      ...(typeof raw.sectBuildings === 'object' && raw.sectBuildings ? (raw.sectBuildings as SaveData['sectBuildings']) : {}),
    },
    pets: {
      ...base.pets!,
      ...(typeof raw.pets === 'object' && raw.pets ? (raw.pets as SaveData['pets']) : {}),
    },
    dailyQuests: getOrRefreshDailyQuests(
      typeof raw.dailyQuests === 'object' && raw.dailyQuests ? (raw.dailyQuests as SaveData['dailyQuests']) : undefined
    ),
    meridians:
      typeof raw.meridians === 'object' && raw.meridians
        ? {
            unlockedNodes: Array.isArray((raw.meridians as Record<string, unknown>).unlockedNodes)
              ? ((raw.meridians as Record<string, unknown>).unlockedNodes as string[])
              : [],
            spentPoints:
              typeof (raw.meridians as Record<string, unknown>).spentPoints === 'number'
                ? ((raw.meridians as Record<string, unknown>).spentPoints as number)
                : 0,
          }
        : base.meridians,
    unlockedFormations: rawFormations,
    equippedFormation: rawEquippedFormation,
    talismans: {
      ...base.talismans!,
      ...(typeof raw.talismans === 'object' && raw.talismans ? (raw.talismans as SaveData['talismans']) : {}),
    },
    equippedTalisman: rawEquippedTalisman,
    daoTam: typeof raw.daoTam === 'number' ? Math.max(-100, Math.min(100, raw.daoTam)) : 0,
    meritPoints: typeof raw.meritPoints === 'number' ? Math.max(0, raw.meritPoints) : 0,
    tayDaoLenh: typeof raw.tayDaoLenh === 'number' ? Math.max(0, raw.tayDaoLenh) : 0,
    eastSeaPearls: typeof raw.eastSeaPearls === 'number' ? Math.max(0, raw.eastSeaPearls) : 0,
  };
}

export const migrateSaveData = migrateSave;
