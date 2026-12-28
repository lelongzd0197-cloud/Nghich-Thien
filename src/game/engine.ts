import { AudioEngine, MusicMood } from './AudioEngine';
import { getTribulationConfig, renderBreakthroughOverlay } from './BreakthroughVFX';
import {
  applyDropToSave,
  bakeZoneMinimapBg,
  checkAchievementUnlocks,
  getMapDimensions,
  spawnBossRushBoss,
  spawnSiegeWaveEnemies,
  spawnTowerFloorEnemies,
  ZoneMapKey,
  zoneIdToMapKey,
} from './engineHelpers';
import {
  CompanionRuntimeState,
  drawCompanionSprite,
  drawCosmeticPlayer,
  drawCustomEnemy,
  drawGroundLootDrop,
  drawPetSprite,
  exportCultivatorCardPngCanvas,
  GuardNpcRuntime,
  PetRuntimeState,
} from './entityRenderers';
import {
  computePlayerTotalStats,
  createEquipItem,
  createForgedMythicItem,
  createSectSetItem,
  FORGE_RECIPES,
  fuseThreeEquipItems,
  getEnhanceCostStones,
  GEMS,
  quickSalvageBag,
  RARITIES,
  rerollEquipAffixes,
  rollBossDropPackage,
  rollRarityForContext,
  salvageRarityStones,
  evaluateBossRushGrade,
} from './LootSystem';
import {
  ALCHEMY_RECIPES,
  ARENA_CENTER,
  ARENA_COLS,
  ARENA_HALF_H,
  ARENA_HALF_W,
  ARENA_ROWS,
  ARENA_WORLD_HEIGHT,
  ARENA_WORLD_WIDTH,
  BATTLEFIELD_HEIGHT,
  BATTLEFIELD_WIDTH,
  DONG_HAI_BOSS_CENTER,
  DRAGON_LAIR_CENTER,
  DRAGON_LAIR_RADIUS,
  FORMATION_CENTER,
  FORMATION_RADIUS,
  MAP_COLS,
  MAP_ROWS,
  MOUNTS,
  MORTAL_MAX_REALM_INDEX,
  QUESTS,
  REALMS,
  SA_MAC_BOSS_CENTER,
  SA_MAC_COLS,
  SA_MAC_OASIS_CENTER,
  SA_MAC_ROWS,
  SA_MAC_HEIGHT,
  SHOP_ITEMS,
  SNOW_COLS,
  SNOW_ROWS,
  SNOW_WORLD_HEIGHT,
  SNOW_WORLD_WIDTH,
  TELEPORT_POINTS,
  THIEN_MA_CENTER,
  THIEN_MA_COLS,
  THIEN_MA_ROWS,
  TILE_SIZE,
  TIEN_KHU_COLS,
  TIEN_KHU_ROWS,
  TOWER_CENTER,
  TOWER_COLS,
  TOWER_ROWS,
  WEAPON_ORDER,
  WEAPONS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  ZONE_NAMES,
} from './data';
import {
  advanceFarmPlot,
  advanceQuestProgress,
  applyBreakthrough,
  canBreakthrough,
  canCraftRecipe,
  canTeleportToZone,
  canUnlockMount,
  computeDamage,
  computeDayNightState,
  computeMountSpeedMult,
  computeOfflineSectRewards,
  computeSlowedSpeed,
  computeTribulationFailure,
  computeTribulationStrikeDamage,
  createDefaultSave,
  evaluateAlchemyQuality,
  getRealm,
  getZoneForWorldPos,
  migrateSave,
  migrateSaveData,
} from './rules';
import { CHECKIN_REWARDS, findGiftcode, GiftcodeRewardItem } from '../data/giftcodes';
import { getSavedSessionUser, logoutAuthUser, syncAccountToCloud } from './authService';
import { coopService } from './coopService';
import { getGuildLevelBuffPct, GUILD_BOSS_MAX_HP, guildService } from './guildService';
import { socialService } from './socialService';
import {
  canGuestContinue,
  depositToSharedStash,
  encodeAccountBase64,
  findValidGuestContinueSlotFromStorage,
  importSaveOrAccountPayload,
  isCurrentUserGuest,
  listSlotSummaries,
  loadAccountStore,
  saveAccountStore,
  saveToActiveSlot,
  createSaveInSlot,
  setActiveStorageUser,
  switchActiveSlot,
  deleteSaveSlot,
  withdrawFromSharedStash,
} from './saveSlots';
import {
  advanceDailyQuests,
  BATTLE_TALISMANS,
  computeMeridianBonuses,
  computeSectSetBonuses,
  computeTotalMeridianPoints,
  DAILY_FORTUNES,
  DIVINATION_ORDER,
  FORMATIONS,
  getDaoTamTier,
  getOrRefreshDailyQuests,
  getSectRankForMerit,
  getTodayKey,
  MERIDIAN_NODES,
  MERIT_SET_SLOTS,
  SECT_ORDER,
  SECTS,
} from './SectMeridianData';
import { createSpriteAtlas, SpriteAtlas } from './sprites';
import {
  advanceStoryEvent,
  getActiveStoryIndex,
  getNpcQuestMarker,
  getStoryGuideTarget,
  STORY_QUESTS,
} from './storyQuests';
import {
  advanceTournamentAfterPlayerResult,
  CHAMPION_REWARDS,
  computeArenaOpponentStats,
  createTournament,
  getMatchOpponent,
  getPlayerNextMatch,
  getRoundLabel,
  getTierDef,
} from './tournament';
import {
  AccountSaveStore,
  ArenaHudState,
  AuctionHudState,
  AuthUser,
  BattlefieldHudState,
  BattleTalismanId,
  BossRushHudState,
  CompanionId,
  CoopDuelInvite,
  CoopGiftOffer,
  CoopMember,
  DialoguePayload,
  EnemyEntity,
  EquipItem,
  EquipSlot,
  FishKind,
  FishingHudState,
  FormationId,
  GamePhase,
  GemKind,
  GlobalAnnouncement,
  GroundLootDrop,
  GuildBossHudState,
  HerbSeedKind,
  HudSnapshot,
  LeaderboardEntry,
  MailAttachment,
  MailItem,
  ModalType,
  PvpDuelHudState,
  MountId,
  NpcEntity,
  NpcId,
  PetKind,
  PillKind,
  PropInteractableKind,
  RandomEncounterKind,
  RarityId,
  SaveData,
  SaveSlotSummary,
  SectPathId,
  SharedStashItem,
  SiegeHudState,
  TournamentFighter,
  TournamentState,
  TournamentTierId,
  TowerBuffDef,
  TowerHudState,
  WeaponId,
  WeatherKind,
  ZoneId,
} from './types';
import {
  ACHIEVEMENTS,
  AUCTION_NPCS,
  BACK_ACCESSORIES,
  CODEX_MILESTONES,
  COMPANIONS,
  computeCodexCompletionPct,
  createAuctionLot,
  encodeSaveBase64,
  FISH_DEFS,
  HAIRSTYLES,
  OUTFITS,
  PETS,
  pickThreeTowerBuffs,
  SECT_BUILDINGS,
  TANG_KINH_CAC_PASSIVES,
} from './WorldEventsData';
import {
  buildArenaMap,
  buildBattlefieldMap,
  buildDongHaiMap,
  buildSaMacMap,
  buildSnowMap,
  buildThienMaDienMap,
  buildTienKhuMap,
  buildTowerMap,
  buildWorldMap,
  isTileWalkable,
  WorldMapData,
} from './worldMap';

interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onOpenModal: (modal: ModalType) => void;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  damage: number;
  fromPlayer: boolean;
  pierce: number;
  life: number;
  hitIds: Set<string>;
  kind: 'wave' | 'arrow' | 'orb' | 'frost' | 'phoenix' | 'boss_breath';
  slowDuration?: number;
  explodeRadius?: number;
}

interface SlashArc {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  timer: number;
  duration: number;
}

interface SkyEffect {
  x: number;
  y: number;
  radius: number;
  color: string;
  timer: number;
  duration: number;
  kind: 'lightning' | 'ring' | 'giant_sword' | 'ice_pillar' | 'boss_pillar' | 'arena_telegraph';
  warnOnly?: boolean;
  triggered?: boolean;
  damage?: number;
  subKind?: 'lightning' | 'giant_sword' | 'ice_pillar' | 'fire_burst';
}

interface RainZone {
  x: number;
  y: number;
  radius: number;
  timer: number;
  duration: number;
  tickTimer: number;
  kind: 'sword_rain' | 'fire_rain' | 'wuxing_array';
  drops: Array<{ ox: number; oy: number; phase: number }>;
}

interface PickupOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'tuvi' | 'stone' | 'pearl' | 'heaven_seed' | 'blood_seed' | 'ice_crystal';
  amount: number;
  age: number;
}

interface DashAfterimage {
  x: number;
  y: number;
  facing: number;
  life: number;
  maxLife: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity?: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface SnowFlake {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
}

export class CultivationEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private minimapCtx: CanvasRenderingContext2D | null = null;
  private callbacks: EngineCallbacks;

  private atlas: SpriteAtlas;
  private mainMap: WorldMapData;
  private snowMap: WorldMapData;
  private arenaMap: WorldMapData;
  private tienKhuMap: WorldMapData;
  private thienMaMap: WorldMapData;
  private towerMap: WorldMapData;
  private saMacMap: WorldMapData;
  private battlefieldMap: WorldMapData;
  private dongHaiMap: WorldMapData;
  private activeMap: WorldMapData;
  private audio = new AudioEngine();
  private glowCache = new Map<string, HTMLCanvasElement>();
  private minimapBgs = new Map<ZoneMapKey, HTMLCanvasElement>();

  private accountStore: AccountSaveStore;
  private save: SaveData;
  private phase: GamePhase = 'title';
  private activeZoneMap: ZoneMapKey = 'main';

  // Viewport
  private vw = 1280;
  private vh = 720;
  private dpr = 1;
  private camX = FORMATION_CENTER.x;
  private camY = FORMATION_CENTER.y;

  // Player state
  private px = FORMATION_CENTER.x;
  private py = FORMATION_CENTER.y + 42;
  private pvx = 0;
  private pvy = 0;
  private pFacing = 1;
  private pWalkDist = 0;
  private hp = 130;
  private hpGhost = 130;
  private mp = 100;
  private invulnTimer = 0;
  private hitFlash = 0;
  private playerSlowTimer = 0;
  private isMeditating = false;
  private isFlying = false;
  private meditateTick = 0;
  private attackCooldown = 0;
  private attackSpeedBuffTimer = 0;
  private skillCooldowns: [number, number, number, number] = [0, 0, 0, 0];

  // Combat VFX
  private orbitTimer = 0;
  private orbitHitCooldown = 0;
  private orbitColor = '#f2d06b';
  private projectiles: Projectile[] = [];
  private slashArcs: SlashArc[] = [];
  private skyEffects: SkyEffect[] = [];
  private rainZones: RainZone[] = [];
  private pickupOrbs: PickupOrb[] = [];
  private dashAfterimages: DashAfterimage[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private petals: Array<{ x: number; y: number; vx: number; vy: number; color: string; size: number }> = [];
  private snowFlakes: SnowFlake[] = [];
  private goldenRain: Array<{ x: number; y: number; vy: number; len: number; alpha: number }> = [];

  // Entities (main & snow persisted independently)
  private mainEnemies: EnemyEntity[] = [];
  private snowEnemies: EnemyEntity[] = [];
  private enemies: EnemyEntity[] = [];

  // Screen juice
  private trauma = 0;
  private flashAlpha = 0;
  private flashColor = '#ffffff';
  private hitStopTimer = 0;

  // Breakthrough & Thiên Kiếp
  private isTribulation = false;
  private tribulationTimer = 0;
  private tribulationDuration = 6.0;
  private tribulationTotal = 6;
  private tribulationHits = 0;
  private tribulationNextStrikeAt = 0.7;
  private tribulationRingProgress = 0; // 0 -> 1 approaching strike
  private tribulationParried = false;
  private tribulationBanner: string | null = null;
  private tribulationBannerTimer = 0;
  private phenomenonTimer = 0;
  private restCooldown = 0;

  // Teleport fade & rune swirl
  private teleportTimer = 0;
  private teleportTargetZone: ZoneId | null = null;
  private teleportSwitched = false;

  // Alchemy Khống Hỏa minigame
  private alchemyMinigame: {
    active: boolean;
    recipeId: PillKind;
    heat: number;
    dir: number;
    remaining: number;
  } | null = null;

  // Dialogue
  private activeDialogue: DialoguePayload | null = null;

  // Input & Loop
  private keys = new Set<string>();
  private mouseScreenX = 0;
  private mouseScreenY = 0;
  private mouseDown = false;
  private rafId: number | null = null;
  private lastTs = 0;
  private animTime = 0;
  private elapsedTime = 0;
  private runKills = 0;
  private hudTimer = 0;
  private autoSaveTimer = 0;
  private toastMessage: string | null = null;
  private toastTimer = 0;
  private modalOpen = false;
  private inputFocused = false;

  // Tournament & Võ Đài Thái Cực state (Prompt Lượt 7)
  private tournament: TournamentState | null = null;
  private arenaOpponent: (EnemyEntity & { fighter: TournamentFighter }) | null = null;
  private arenaPhase: ArenaHudState['phase'] = 'countdown';
  private arenaCountdownTimer = 0;
  private arenaCountdownLastSec = 4;
  private arenaMatchTimer = 90;
  private arenaEndTimer = 0;
  private arenaAiSkillCd = 2.0;
  private arenaAiDashCd = 3.2;
  private arenaAiAtkCd = 1.1;
  private arenaGoldPetals: Array<{ x: number; y: number; vx: number; vy: number; size: number; color: string }> = [];
  private interactTarget:
    | { kind: 'npc'; id: NpcId; label: string }
    | { kind: 'herb'; id: string; label: string }
    | { kind: 'farm'; index: number; label: string }
    | { kind: 'prop'; interactable: PropInteractableKind; propId: string; label: string }
    | { kind: 'encounter'; label: string }
    | { kind: 'formation'; label: string }
    | null = null;

  // Extended Lượt 10-25 Runtime State
  private groundDrops: GroundLootDrop[] = [];
  private rageBuffTimer = 0;
  private tuViBuffTimer = 0;
  private artifactAtkCd = 0;
  private isPreviewTribulation = false;
  private previewReturnRealm = 0;

  // Mobile touch input & FPS
  private virtualMoveX = 0;
  private virtualMoveY = 0;
  private virtualAimAngle: number | null = null;
  private fps = 60;
  private fpsAccum = 0;
  private fpsFrames = 0;

  // Companion, Pet & Sect Offline
  private companionState: CompanionRuntimeState | null = null;
  private petState: PetRuntimeState | null = null;
  private comboSkillCd = 0;
  private marriageCeremonyTimer = 0;
  private songTuActive = false;
  private pendingOfflineStones = 0;
  private pendingOfflineTuVi = 0;

  // Extraction (Bí Cảnh Tiên Khư)
  private extractionState: {
    active: boolean;
    timeLeft: number;
    chestsOpened: number;
    totalChests: number;
    extractProgress: number;
    lootStones: number;
    lootItems: GroundLootDrop[];
    channelPropId: string | null;
    channelProgress: number;
  } | null = null;

  // Siege (Yêu Thú Công Thành)
  private siegeState: {
    active: boolean;
    wave: number;
    maxWaves: number;
    gateHp: number;
    gateMaxHp: number;
    leftTowerCd: number;
    rightTowerCd: number;
    enemies: EnemyEntity[];
    guards: GuardNpcRuntime[];
    result: 'fighting' | 'victory' | 'defeat';
    endTimer: number;
  } | null = null;

  // Tower & Boss Rush & Thiên Ma Đế Safe Zones
  private towerState: {
    active: boolean;
    floor: number;
    enemies: EnemyEntity[];
    accumulatedStones: number;
    accumulatedTuVi: number;
    accumulatedEssence: number;
    choosingBuff: boolean;
    buffChoices: TowerBuffDef[];
    activeBuffs: TowerBuffDef[];
    lightningCd: number;
    result: 'fighting' | 'defeat';
    endTimer: number;
  } | null = null;
  private bossRushState: {
    active: boolean;
    stage: 1 | 2 | 3;
    elapsedSec: number;
    enemies: EnemyEntity[];
    result: 'fighting' | 'victory' | 'defeat';
    grade?: 'S' | 'A' | 'B';
  } | null = null;
  private maDeSafeZones: Array<{ x: number; y: number; radius: number }> = [];
  private maDeSafeZoneTimer = 0;
  private maDeSafeZoneActive = false;
  private maDeBlackLightningLeft = 0;
  private maDeBlackLightningCd = 0;

  // Weather, Fishing, Auction
  private activeWeather: WeatherKind = 'Quang đãng';
  private weatherTimer = 140;
  private rainDrops: Array<{ x: number; y: number; len: number }> = [];
  private sandParticles: Array<{ x: number; y: number; vx: number; vy: number }> = [];
  private fishingState: {
    active: boolean;
    phase: 'casting' | 'bite' | 'reeling';
    timer: number;
    cursor: number;
    dir: number;
    zoneMin: number;
    zoneMax: number;
    lastCatch?: { name: string; rarity: RarityId; desc: string } | null;
  } | null = null;
  private auctionState: (AuctionHudState & { npcTick: number }) | null = null;

  // Lượt 26-35 Runtime State
  private sectSkillCooldown = 0;
  private kimCuongTimer = 0;
  private huyetMachTimer = 0;
  private haoNhienTimer = 0;
  private tanTuDodgeTimer = 0;
  private photoMode = false;
  private autoBattle = false;
  private manualMoveHoldTimer = 0;
  private autoHealCd = 0;
  private formationActive: { id: FormationId; x: number; y: number; remaining: number; tickTimer: number } | null = null;
  private formationCooldown = 0;
  private talismanCooldown = 0;
  private talismanShieldHp = 0;
  private nirvanaReviveCd = 0;
  private idleRegenTick = 0;
  private quyenHitCombo = 0;
  private kuangZhanTimer = 0;
  private encounterBuffTimer = 0;
  private encounterBuffLabel: string | null = null;
  private encounterAtkBonusPct = 0;
  private randomEncounterTimer = 185;
  private randomEncounterState: {
    active: boolean;
    kind: RandomEncounterKind;
    title: string;
    subtitle: string;
    x: number;
    y: number;
    timeLeft: number;
    opened: boolean;
    mapKey: ZoneMapKey;
  } | null = null;
  // Lượt 36-41 Runtime State
  private authUser: AuthUser | null = null;
  private coopMembers: CoopMember[] = [];
  private pendingGift: CoopGiftOffer | null = null;
  private pendingDuelInvite: CoopDuelInvite | null = null;
  private activeAnnouncement: GlobalAnnouncement | null = null;
  private announcementTimer = 0;
  private guildBossState: (GuildBossHudState & { enemyId: string }) | null = null;
  private pvpDuelState: PvpDuelHudState | null = null;
  private pvpPlayerScore = 0;
  private pvpOppScore = 0;
  private pvpOppName = '';
  private pvpOppUid = '';
  private pvpOppSect: SectPathId = 'chinh_dao';
  private pvpOppWeapon: WeaponId = 'kiem';
  private pvpOppIsAi = true;
  private battlefieldState: {
    active: boolean;
    timeLeft: number;
    allyScore: number;
    enemyScore: number;
    scoreTick: number;
    respawnTimer: number;
    bossSpawned: boolean;
    bossActive: boolean;
    result: 'fighting' | 'victory' | 'defeat';
    meritEarned: number;
    flags: Array<{
      id: 'top' | 'mid' | 'bot';
      label: string;
      x: number;
      y: number;
      owner: 'ally' | 'enemy' | 'neutral';
      progress: number; // -1 enemy .. 1 ally
    }>;
    bots: Array<{
      id: string;
      team: 'ally' | 'enemy';
      name: string;
      sectPath: SectPathId;
      x: number;
      y: number;
      hp: number;
      maxHp: number;
      atk: number;
      facing: number;
      respawn: number;
      atkCd: number;
      ultCd: number;
      targetFlag: 'top' | 'mid' | 'bot';
    }>;
  } | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    this.callbacks = callbacks;

    this.authUser = getSavedSessionUser();
    setActiveStorageUser(this.authUser?.uid ?? null);
    this.accountStore = loadAccountStore();
    this.save = this.loadSave();
    this.atlas = createSpriteAtlas();
    this.mainMap = buildWorldMap(this.save);
    this.snowMap = buildSnowMap();
    this.arenaMap = buildArenaMap();
    this.tienKhuMap = buildTienKhuMap();
    this.thienMaMap = buildThienMaDienMap();
    this.towerMap = buildTowerMap();
    this.saMacMap = buildSaMacMap();
    this.battlefieldMap = buildBattlefieldMap();
    this.dongHaiMap = buildDongHaiMap();
    this.mainEnemies = this.mainMap.initialEnemies;
    this.snowEnemies = this.snowMap.initialEnemies;

    this.activeZoneMap = zoneIdToMapKey(this.save.currentZone);
    this.activeMap = this.getMapByKey(this.activeZoneMap);
    this.enemies =
      this.activeZoneMap === 'snow'
        ? this.snowEnemies
        : this.activeZoneMap === 'main'
          ? this.mainEnemies
          : this.activeMap.initialEnemies;

    const tp = TELEPORT_POINTS.find((t) => t.zone === this.save.currentZone) ?? TELEPORT_POINTS[0];
    this.px = tp.x;
    this.py = tp.y;
    this.camX = this.px;
    this.camY = this.py;

    const stats = this.getEffectiveStats();
    this.hp = stats.maxHp;
    this.hpGhost = stats.maxHp;
    this.mp = stats.maxMp;

    this.audio.setMuted(this.save.muted);
    this.audio.setVolume(this.save.volume);

    const mapKeys: ZoneMapKey[] = [
      'main',
      'snow',
      'arena',
      'tien_khu',
      'thien_ma_dien',
      'thap_tran_yeu',
      'sa_mac',
      'co_chien_truong',
      'dong_hai',
    ];
    for (const k of mapKeys) {
      const dims = getMapDimensions(k);
      this.minimapBgs.set(k, bakeZoneMinimapBg(this.getMapByKey(k), dims.cols, dims.rows));
    }

    const r = getRealm(this.save.realmIndex);
    this.tournament = createTournament('luyen_khi', this.save.playerName, r.name, this.save.weapon);

    // Offline Tụ Linh Trận calculation
    const offline = computeOfflineSectRewards(
      this.save.lastOfflineCollectTs ?? Date.now(),
      Date.now(),
      this.save.sectBuildings?.spiritArray ?? 1
    );
    this.pendingOfflineStones = offline.stones;
    this.pendingOfflineTuVi = offline.tuVi;
    this.syncCompanionAndPetEntities();
    this.rollNextWeather();

    this.initAmbientParticles();
    this.handleResize();
    this.bindEvents();
    this.initOnlineServices();
    this.pushHud();
  }

  private initOnlineServices() {
    this.authUser = getSavedSessionUser();
    if (this.authUser) {
      setActiveStorageUser(this.authUser.uid);
    }
    socialService.onAnnouncement((ann) => {
      this.activeAnnouncement = ann;
      this.announcementTimer = 6.5;
      this.audio.playChime(true);
      this.pushHud();
    });
    coopService.onMembers((list) => {
      this.coopMembers = list;
      this.pushHud();
    });
    coopService.onGift((gift) => {
      this.pendingGift = gift;
      this.audio.playCoinFlip();
      this.pushHud();
    });
    coopService.onDuelInvite((duel) => {
      this.pendingDuelInvite = duel;
      this.audio.playBattleHorn();
      this.pushHud();
    });
    coopService.onSkillEvent((ev) => {
      this.spawnBurst(ev.x, ev.y, '#7dd3fc', 12, 120);
    });
  }

  private initAmbientParticles() {
    this.petals = Array.from({ length: 24 }, () => ({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      vx: -14 - Math.random() * 14,
      vy: 14 + Math.random() * 14,
      color: Math.random() < 0.72 ? '#f4a9c0' : '#ffe3ec',
      size: Math.random() < 0.5 ? 2 : 3,
    }));
    this.snowFlakes = Array.from({ length: 72 }, () => ({
      x: Math.random() * SNOW_WORLD_WIDTH,
      y: Math.random() * SNOW_WORLD_HEIGHT,
      vx: -16 - Math.random() * 18,
      vy: 36 + Math.random() * 44,
      size: Math.random() < 0.65 ? 2 : 3,
    }));
    this.goldenRain = Array.from({ length: 58 }, () => ({
      x: Math.random() * 1600,
      y: Math.random() * 960,
      vy: 210 + Math.random() * 180,
      len: 14 + Math.random() * 20,
      alpha: 0.4 + Math.random() * 0.5,
    }));
  }

  private loadSave(): SaveData {
    const active = this.accountStore.slots[this.accountStore.activeSlot];
    const base = active ? migrateSave(active as unknown as Record<string, unknown>) : createDefaultSave();
    base.dailyQuests = getOrRefreshDailyQuests(base.dailyQuests);
    if (base.divinationDateKey !== getTodayKey()) {
      base.divinationBuff = null;
    }
    return base;
  }

  private getMapByKey(k: ZoneMapKey): WorldMapData {
    switch (k) {
      case 'snow':
        return this.snowMap;
      case 'arena':
        return this.arenaMap;
      case 'tien_khu':
        return this.tienKhuMap;
      case 'thien_ma_dien':
        return this.thienMaMap;
      case 'thap_tran_yeu':
        return this.towerMap;
      case 'sa_mac':
        return this.saMacMap;
      case 'co_chien_truong':
        return this.battlefieldMap;
      case 'dong_hai':
        return this.dongHaiMap;
      default:
        return this.mainMap;
    }
  }

  private getEffectiveStats() {
    let atkPct = this.rageBuffTimer > 0 ? 30 : 0;
    let hpPct = 0;
    let cdrPct = 0;
    let lifestealPct = 0;
    if (this.towerState?.active) {
      for (const b of this.towerState.activeBuffs) {
        if (b.atkPct) atkPct += b.atkPct;
        if (b.hpPct) hpPct += b.hpPct;
        if (b.cdrPct) cdrPct += b.cdrPct;
        if (b.lifestealPct) lifestealPct += b.lifestealPct;
      }
    }
    const guild = guildService.getGuildById(this.save.guildId);
    const guildBuffPct = guild ? getGuildLevelBuffPct(guild.level) : 0;
    atkPct += guildBuffPct;
    hpPct += guildBuffPct;
    return computePlayerTotalStats(
      this.save,
      { atkPct, hpPct, cdrPct, lifestealPct },
      { kuangZhan: this.kuangZhanTimer > 0, encounterAtkPct: this.encounterAtkBonusPct }
    );
  }

  private persistCurrentState() {
    if (!this.save.hasStarted) return;
    try {
      this.save.version = '1.0';
      this.save.updatedAt = Date.now();
      this.save.realm = getRealm(this.save.realmIndex).name;
      this.save.farmPlots = this.mainMap.farmPlots.map((p) => ({
        status: p.status,
        seedKind: p.seedKind,
        progress: p.progress,
      }));
      this.save.currentZone =
        this.activeZoneMap === 'snow'
          ? 'bang_nguyen'
          : this.activeZoneMap === 'sa_mac'
            ? 'sa_mac'
            : this.activeZoneMap === 'dong_hai'
              ? 'dong_hai'
              : this.activeZoneMap === 'thien_ma_dien'
                ? 'thien_ma_dien'
                : this.activeZoneMap === 'arena' ||
                    this.activeZoneMap === 'tien_khu' ||
                    this.activeZoneMap === 'thap_tran_yeu' ||
                    this.activeZoneMap === 'co_chien_truong'
                  ? 'tong_mon'
                  : getZoneForWorldPos(this.px, 'tong_mon');
      this.accountStore = saveToActiveSlot(this.save);
    } catch {
      // ignore storage errors
    }
  }

  public setInputFocused(focused: boolean) {
    this.inputFocused = focused;
    if (focused) {
      this.keys.clear();
      this.mouseDown = false;
    }
  }

  public startNewGame(playerName: string, sectPath: SectPathId = 'chinh_dao', primaryWeapon?: WeaponId) {
    this.audio.unlock();
    this.resetSave(playerName.trim().slice(0, 20) || 'Lâm Phong', sectPath, primaryWeapon);
  }

  public resetSave(
    customName?: string,
    sectPath: SectPathId = this.save?.sectPath ?? 'chinh_dao',
    primaryWeapon?: WeaponId
  ) {
    const cleanName = customName || this.save?.playerName || 'Lâm Phong';
    const created = createSaveInSlot(this.accountStore.activeSlot, cleanName, sectPath, undefined, primaryWeapon);
    this.accountStore = created.store;
    this.save = created.save;
    this.reloadRuntimeFromActiveSave(`Chào mừng ${this.save.playerName} nhập môn ${SECTS[sectPath].name}!`);
  }

  private reloadRuntimeFromActiveSave(toastText: string) {
    this.save.dailyQuests = getOrRefreshDailyQuests(this.save.dailyQuests);
    if (this.save.divinationDateKey !== getTodayKey()) {
      this.save.divinationBuff = null;
    }
    this.mainMap = buildWorldMap(this.save);
    this.snowMap = buildSnowMap();
    this.tienKhuMap = buildTienKhuMap();
    this.thienMaMap = buildThienMaDienMap();
    this.towerMap = buildTowerMap();
    this.saMacMap = buildSaMacMap();
    this.battlefieldMap = buildBattlefieldMap();
    this.dongHaiMap = buildDongHaiMap();
    this.mainEnemies = this.mainMap.initialEnemies;
    this.snowEnemies = this.snowMap.initialEnemies;
    this.activeZoneMap = 'main';
    this.activeMap = this.mainMap;
    this.enemies = this.mainEnemies;
    this.arenaOpponent = null;
    this.arenaGoldPetals = [];
    this.extractionState = null;
    this.siegeState = null;
    this.towerState = null;
    this.bossRushState = null;
    this.battlefieldState = null;
    this.fishingState = null;
    this.auctionState = null;
    this.formationActive = null;
    this.randomEncounterState = null;
    this.groundDrops = [];
    this.photoMode = false;
    this.autoBattle = false;
    this.talismanShieldHp = 0;
    this.save.weapon = this.save.primaryWeapon ?? this.save.weapon;
    this.guildBossState = null;
    this.pvpDuelState = null;
    this.pendingOfflineStones = 0;
    this.pendingOfflineTuVi = 0;
    this.px = FORMATION_CENTER.x;
    this.py = FORMATION_CENTER.y + 42;
    this.camX = this.px;
    this.camY = this.py;
    const stats = this.getEffectiveStats();
    this.hp = stats.maxHp;
    this.hpGhost = stats.maxHp;
    this.mp = stats.maxMp;
    const r = getRealm(this.save.realmIndex);
    this.tournament = createTournament('luyen_khi', this.save.playerName, r.name, this.save.weapon);
    this.phase = 'playing';
    this.isFlying = false;
    this.save.activeMount = 'none';
    this.isTribulation = false;
    this.isPreviewTribulation = false;
    this.phenomenonTimer = 0;
    this.restCooldown = 0;
    this.syncCompanionAndPetEntities();
    this.callbacks.onOpenModal('none');
    this.persistCurrentState();
    this.showToast(toastText);
    this.pushHud();
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
  }

  public destroy() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    this.canvas.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    this.persistCurrentState();
    this.audio.dispose();
  }

  public start() {
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTs) / 1000;
      this.lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public attachMinimap(canvas: HTMLCanvasElement | null) {
    this.minimapCanvas = canvas;
    this.minimapCtx = canvas ? canvas.getContext('2d') : null;
    if (canvas) this.renderMinimap();
  }

  public setModalOpen(open: boolean) {
    this.modalOpen = open;
    if (open) {
      this.keys.clear();
      this.mouseDown = false;
    }
  }

  public beginGame() {
    this.audio.unlock();
    this.phase = 'playing';
    this.callbacks.onOpenModal('none');
    this.pushHud();
  }

  public continueAsGuest(): boolean {
    if (!isCurrentUserGuest(this.authUser)) return false;
    const valid = findValidGuestContinueSlotFromStorage();
    if (!valid) return false;
    this.audio.unlock();
    setActiveStorageUser(null);
    const migrated = migrateSaveData(valid.save as unknown as Record<string, unknown>);
    const res = switchActiveSlot(valid.slotIndex);
    this.accountStore = res.store;
    this.save = {
      ...migrated,
      hasStarted: true,
      realm: migrated.realm?.trim() || getRealm(migrated.realmIndex).name,
    };
    this.reloadRuntimeFromActiveSave(`Tiếp tục tu luyện [${this.save.playerName}]!`);
    return true;
  }

  public playReplyChime() {
    this.audio.unlock();
    this.audio.playReplyChime();
  }

  public togglePause() {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.keys.clear();
      this.mouseDown = false;
      this.pushHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.pushHud();
    }
  }

  public returnToTitle() {
    this.persistCurrentState();
    this.phase = 'title';
    this.keys.clear();
    this.mouseDown = false;
    this.isMeditating = false;
    this.callbacks.onOpenModal('none');
    this.pushHud();
  }

  public respawnToSect() {
    const stats = this.getEffectiveStats();
    this.hp = stats.maxHp;
    this.hpGhost = stats.maxHp;
    this.mp = stats.maxMp;
    this.extractionState = null;
    this.siegeState = null;
    this.towerState = null;
    this.bossRushState = null;
    this.maDeSafeZoneActive = false;
    this.maDeSafeZones = [];
    this.switchToMap('main');
    this.px = FORMATION_CENTER.x;
    this.py = FORMATION_CENTER.y + 42;
    this.camX = this.px;
    this.camY = this.py;
    this.invulnTimer = 1.6;
    this.isTribulation = false;
    this.isPreviewTribulation = false;
    this.phase = 'playing';
    this.callbacks.onOpenModal('none');
    this.showToast('Đã trở về quảng trường Tông Môn Thanh Vân');
    this.pushHud();
  }

  public toggleMute() {
    this.audio.unlock();
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.save.muted = next;
    this.persistCurrentState();
    this.pushHud();
  }

  public setVolume(v: number) {
    this.audio.unlock();
    const clamped = Math.max(0, Math.min(1, v));
    this.audio.setVolume(clamped);
    this.save.volume = clamped;
    this.persistCurrentState();
    this.pushHud();
  }

  public advanceTimeOfDay(hours = 6) {
    this.save.timeOfDay = (this.save.timeOfDay + hours) % 24;
    this.persistCurrentState();
    this.pushHud();
  }

  public setWeapon(_w: WeaponId) {
    // Chế độ Chuyên Tu 1 Vũ Khí Duy Nhất: chỉ đổi qua changePrimaryWeaponWithToken() tại Thiết Chùy.
    this.showToast('Chế độ Chuyên Tu: Đến gặp Luyện Khí Sư Thiết Chùy (dùng 1 Tẩy Đạo Lệnh) để đổi vũ khí bản mệnh!');
  }

  public cycleWeapon() {
    this.showToast('Chế độ Chuyên Tu: Mỗi nhân vật chỉ dùng 1 vũ khí bản mệnh cố định!');
  }

  public changePrimaryWeaponWithToken(newWeapon: WeaponId): boolean {
    const current = this.save.primaryWeapon ?? this.save.weapon;
    if (current === newWeapon) {
      this.showToast('Đây đã là vũ khí bản mệnh hiện tại của bạn!');
      return false;
    }
    if ((this.save.tayDaoLenh ?? 0) < 1) {
      this.showToast('Cần 1 Tẩy Đạo Lệnh (mua tại Tiệm Chưởng Quỹ hoặc Giftcode)!');
      return false;
    }
    this.save.tayDaoLenh = (this.save.tayDaoLenh ?? 1) - 1;
    this.save.primaryWeapon = newWeapon;
    this.save.weapon = newWeapon;
    this.audio.unlock();
    this.audio.playAchievement();
    this.spawnBurst(this.px, this.py - 16, '#fde047', 26, 150);
    this.showToast(`Đã tẩy đạo đổi vũ khí bản mệnh sang [${WEAPONS[newWeapon].name}]!`);
    this.persistCurrentState();
    this.pushHud();
    return true;
  }

  public toggleFlight() {
    if (this.isTribulation || this.activeZoneMap === 'arena') return;
    this.audio.unlock();
    this.isFlying = !this.isFlying;
    if (this.isFlying) {
      this.save.activeMount = 'none'; // Mutually exclusive with mount
      this.isMeditating = false;
      this.audio.playChime(true);
      this.spawnBurst(this.px, this.py + 4, '#6be0c2', 14, 70);
      this.showToast('Ngự Kiếm Phi Hành');
    } else {
      this.showToast('Hạ kiếm trở về mặt đất');
    }
    this.pushHud();
  }

  public toggleMount() {
    if (this.isTribulation || this.activeZoneMap === 'arena') return;
    this.audio.unlock();
    if (this.save.activeMount !== 'none') {
      this.save.activeMount = 'none';
      this.showToast('Đã thu hồi thú cưỡi');
      this.pushHud();
      return;
    }
    if (this.save.unlockedMounts.length === 0) {
      this.showToast('Chưa có thú cưỡi — mở Túi Đồ [I] tab Thú Cưỡi');
      return;
    }
    const targetMount: MountId = this.save.unlockedMounts.includes('crane') ? 'crane' : this.save.unlockedMounts[0];
    this.isFlying = false; // Mutually exclusive with Ngự Kiếm
    this.isMeditating = false;
    this.save.activeMount = targetMount;
    this.audio.playChime(true);
    const name = MOUNTS.find((m) => m.id === targetMount)?.name ?? '';
    this.showToast(`Triệu hồi ${name}`);
    this.persistCurrentState();
    this.pushHud();
  }

  public selectMount(mountId: Exclude<MountId, 'none'>) {
    if (!this.save.unlockedMounts.includes(mountId)) {
      if (!canUnlockMount(mountId, this.save)) {
        this.showToast('Chưa đủ điều kiện mở khóa thú cưỡi này');
        return;
      }
      const def = MOUNTS.find((m) => m.id === mountId)!;
      if (def.costStones) this.save.spiritStones -= def.costStones;
      if (def.costIceCrystals) this.save.iceCrystals -= def.costIceCrystals;
      if (def.costDragonPearls) this.save.dragonPearls -= def.costDragonPearls;
      if (def.costYellowSand) this.save.yellowSandGems = Math.max(0, (this.save.yellowSandGems ?? 0) - def.costYellowSand);
      if (def.costScorpionPearls) this.save.scorpionVenomPearls = Math.max(0, (this.save.scorpionVenomPearls ?? 0) - def.costScorpionPearls);
      this.save.unlockedMounts.push(mountId);
      this.audio.playChime(true);
      this.showToast(`Đã mở khóa ${def.name}!`);
    }
    this.isFlying = false;
    this.save.activeMount = mountId;
    this.persistCurrentState();
    this.pushHud();
  }

  public teleportTo(zone: ZoneId) {
    if (this.isTribulation) {
      this.showToast('Không thể truyền tống khi đang Độ Kiếp!');
      return;
    }
    if (this.activeZoneMap === 'arena') {
      this.exitArenaToSect(false);
    }
    if (!canTeleportToZone(zone, this.save.realmIndex)) {
      const tpReq = TELEPORT_POINTS.find((t) => t.zone === zone);
      const realmReqName = tpReq?.minRealmIndex !== undefined ? getRealm(tpReq.minRealmIndex).name : 'Luyện Khí tầng 2';
      this.showToast(`Cần đạt ${realmReqName} để vào ${ZONE_NAMES[zone]}!`);
      return;
    }
    if (zone === 'thap_tran_yeu') {
      this.enterTower();
      return;
    }
    if (zone === 'co_chien_truong') {
      this.enterBattlefield();
      return;
    }
    this.audio.unlock();
    this.audio.playTeleport();
    this.extractionState = null;
    this.siegeState = null;
    this.towerState = null;
    this.bossRushState = null;
    this.battlefieldState = null;
    this.formationActive = null;
    this.randomEncounterState = null;
    this.teleportTimer = 0.85;
    this.teleportTargetZone = zone;
    this.teleportSwitched = false;
    this.callbacks.onOpenModal('none');
    this.pushHud();
  }

  private switchToMap(target: ZoneMapKey) {
    if (this.activeZoneMap === target) return;
    this.activeZoneMap = target;
    this.activeMap = this.getMapByKey(target);
    this.enemies =
      target === 'snow'
        ? this.snowEnemies
        : target === 'arena'
          ? this.arenaOpponent
            ? [this.arenaOpponent]
            : []
          : target === 'thap_tran_yeu'
            ? this.towerState?.enemies ?? []
            : target === 'main'
              ? this.mainEnemies
              : this.activeMap.initialEnemies;
    this.projectiles = [];
    this.skyEffects = [];
    this.rainZones = [];
    this.pickupOrbs = [];
    this.groundDrops = [];
    this.dashAfterimages = [];
    this.maDeSafeZones = [];
    this.maDeSafeZoneActive = false;
    this.formationActive = null;
    this.randomEncounterState = null;
    this.syncCompanionAndPetEntities();
  }

  // --- Extended Public Methods (Lượt 10-25) ---

  public setVirtualMove(vx: number, vy: number) {
    this.virtualMoveX = Math.max(-1, Math.min(1, vx));
    this.virtualMoveY = Math.max(-1, Math.min(1, vy));
  }

  public setVirtualAim(angle: number | null) {
    this.virtualAimAngle = angle;
  }

  public triggerBasicAttackPublic() {
    this.performBasicAttack(true);
  }

  public tryInteractPublic() {
    this.tryInteract();
  }

  public setMobileMode(mode: 'auto' | 'on' | 'off') {
    this.save.mobileMode = mode;
    this.persistCurrentState();
    this.pushHud();
  }

  public setGraphicsQuality(quality: 'high' | 'smooth') {
    this.save.graphicsQuality = quality;
    this.persistCurrentState();
    this.pushHud();
  }

  public toggleShowFps() {
    this.save.showFps = !this.save.showFps;
    this.persistCurrentState();
    this.pushHud();
  }

  public previewTribulationStage(stage: 'luyen_khi' | 'truc_co' | 'kim_dan' | 'nguyen_anh' | 'hoa_than') {
    if (this.isTribulation) return;
    this.audio.unlock();
    const mapIdx: Record<typeof stage, number> = {
      luyen_khi: 1,
      truc_co: 4,
      kim_dan: 6,
      nguyen_anh: 7,
      hoa_than: 8,
    };
    this.previewReturnRealm = this.save.realmIndex;
    this.isPreviewTribulation = true;
    this.isMeditating = true;
    this.isFlying = false;
    this.save.activeMount = 'none';
    this.isTribulation = true;
    const cfg = getTribulationConfig(stage);
    this.tribulationDuration = 4.5;
    this.tribulationTotal = Math.min(5, cfg.boltCount);
    this.tribulationTimer = 0;
    this.tribulationHits = 0;
    this.tribulationNextStrikeAt = 0.75;
    this.tribulationRingProgress = 0;
    this.tribulationParried = false;
    this.save.realmIndex = mapIdx[stage];
    this.tribulationBanner = `Xem trước: ${cfg.stageLabel}! Bấm [Space] thử hóa giải sét!`;
    this.tribulationBannerTimer = 4.5;
    this.phase = 'playing';
    this.callbacks.onOpenModal('none');
    this.audio.playThunder();
    this.pushHud();
  }

  public equipGearItem(uid: string) {
    const bag = this.save.bagGear ?? [];
    const idx = bag.findIndex((i) => i.uid === uid);
    if (idx === -1) return;
    const item = bag[idx];
    if (!this.save.equippedGear) this.save.equippedGear = {};
    const prev = this.save.equippedGear[item.slot] ?? null;
    bag.splice(idx, 1);
    if (prev) bag.push(prev);
    this.save.equippedGear[item.slot] = item;
    this.save.bagGear = bag;
    const stats = this.getEffectiveStats();
    this.hp = Math.min(stats.maxHp, this.hp);
    this.mp = Math.min(stats.maxMp, this.mp);
    this.audio.playChime(true);
    this.showToast(`Trang bị ${item.name}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public unequipGearSlot(slot: EquipSlot) {
    const prev = this.save.equippedGear?.[slot];
    if (!prev) return;
    if (!this.save.bagGear) this.save.bagGear = [];
    this.save.bagGear.push(prev);
    this.save.equippedGear![slot] = null;
    this.audio.playChime(false);
    this.persistCurrentState();
    this.pushHud();
  }

  public enhanceEquipItem(uid: string) {
    const bag = this.save.bagGear ?? [];
    const eqMap = this.save.equippedGear ?? {};
    const item = bag.find((x) => x.uid === uid) ?? Object.values(eqMap).find((x) => x?.uid === uid);
    if (!item) return;
    if (item.enhanceLevel >= 5) {
      this.showToast('Trang bị đã đạt cường hóa tối đa (+5)!');
      return;
    }
    const cost = getEnhanceCostStones(item.enhanceLevel);
    if (this.save.spiritStones < cost) {
      this.showToast(`Cần ${cost} Linh Thạch để cường hóa!`);
      return;
    }
    this.save.spiritStones -= cost;
    item.enhanceLevel += 1;
    this.audio.playAnvil();
    this.showToast(`Cường hóa thành công ${item.name} (+${item.enhanceLevel})!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public salvageEquipItem(uid: string) {
    const bag = this.save.bagGear ?? [];
    const idx = bag.findIndex((i) => i.uid === uid);
    if (idx === -1) return;
    const item = bag[idx];
    const stones = salvageRarityStones(item.rarity, item.enhanceLevel);
    bag.splice(idx, 1);
    this.save.bagGear = bag;
    this.save.spiritStones += stones;
    this.audio.playChime(true);
    this.showToast(`Phân giải ${item.name}: +${stones} Linh Thạch`);
    this.persistCurrentState();
    this.pushHud();
  }

  public quickSalvageBagItems(rarities: RarityId[] = ['pham', 'linh']) {
    const bag = this.save.bagGear ?? [];
    const res = quickSalvageBag(bag, rarities);
    if (res.salvagedCount === 0) {
      this.showToast('Không có trang bị Phàm/Linh nào trong túi.');
      return;
    }
    this.save.bagGear = res.remainingBag;
    this.save.spiritStones += res.gainedStones;
    this.audio.playChime(true);
    this.showToast(`Phân giải ${res.salvagedCount} món: +${res.gainedStones} Linh Thạch!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public socketGem(uid: string, socketIdx: number, gemKind: GemKind | null) {
    const bag = this.save.bagGear ?? [];
    const eqMap = this.save.equippedGear ?? {};
    const item = bag.find((x) => x.uid === uid) ?? Object.values(eqMap).find((x) => x?.uid === uid);
    if (!item || socketIdx < 0 || socketIdx >= item.slotCount) return;
    if (!this.save.gems) this.save.gems = { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
    const existing = item.sockets[socketIdx];
    if (existing) {
      this.save.gems[existing] = (this.save.gems[existing] ?? 0) + 1;
      item.sockets[socketIdx] = null;
    }
    if (gemKind) {
      if ((this.save.gems[gemKind] ?? 0) <= 0) {
        this.showToast('Không đủ Linh Ngọc này!');
        return;
      }
      this.save.gems[gemKind] -= 1;
      item.sockets[socketIdx] = gemKind;
      this.showToast(`Đã khảm ${GEMS[gemKind].name} vào ${item.name}!`);
    } else if (existing) {
      this.showToast(`Đã tháo ${GEMS[existing].name} về túi.`);
    }
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  public forgeMythicRecipe(recipeId: string) {
    const rec = FORGE_RECIPES.find((r) => r.id === recipeId);
    if (!rec) return;
    const c = rec.costs;
    if (
      (c.stones && this.save.spiritStones < c.stones) ||
      (c.dragonPearls && this.save.dragonPearls < c.dragonPearls) ||
      (c.dragonScales && (this.save.dragonScales ?? 0) < c.dragonScales) ||
      (c.iceCrystals && this.save.iceCrystals < c.iceCrystals) ||
      (c.fireDemonHearts && (this.save.fireDemonHearts ?? 0) < c.fireDemonHearts) ||
      (c.yellowSandGems && (this.save.yellowSandGems ?? 0) < c.yellowSandGems) ||
      (c.scorpionVenomPearls && (this.save.scorpionVenomPearls ?? 0) < c.scorpionVenomPearls) ||
      (c.maDeSouls && (this.save.maDeSouls ?? 0) < c.maDeSouls) ||
      (c.eastSeaPearls && (this.save.eastSeaPearls ?? 0) < c.eastSeaPearls)
    ) {
      this.showToast('Chưa đủ nguyên liệu Thần Binh!');
      return;
    }
    if (c.stones) this.save.spiritStones -= c.stones;
    if (c.dragonPearls) this.save.dragonPearls -= c.dragonPearls;
    if (c.dragonScales) this.save.dragonScales = (this.save.dragonScales ?? 0) - c.dragonScales;
    if (c.iceCrystals) this.save.iceCrystals -= c.iceCrystals;
    if (c.fireDemonHearts) this.save.fireDemonHearts = (this.save.fireDemonHearts ?? 0) - c.fireDemonHearts;
    if (c.yellowSandGems) this.save.yellowSandGems = (this.save.yellowSandGems ?? 0) - c.yellowSandGems;
    if (c.scorpionVenomPearls) this.save.scorpionVenomPearls = (this.save.scorpionVenomPearls ?? 0) - c.scorpionVenomPearls;
    if (c.maDeSouls) this.save.maDeSouls = (this.save.maDeSouls ?? 0) - c.maDeSouls;
    if (c.eastSeaPearls) this.save.eastSeaPearls = (this.save.eastSeaPearls ?? 0) - c.eastSeaPearls;

    const item = createForgedMythicItem(recipeId);
    if (!item) return;
    if (!this.save.bagGear) this.save.bagGear = [];
    this.save.bagGear.unshift(item);
    if (!this.save.codexItems) this.save.codexItems = [];
    if (!this.save.codexItems.includes(item.templateId)) this.save.codexItems.push(item.templateId);
    this.audio.playAnvil();
    this.flashColor = '#fb923c';
    this.flashAlpha = 0.42;
    this.spawnBurst(this.px, this.py - 16, '#fb923c', 30, 140);
    this.showToast(`Rèn thành công Thần Binh: ${item.name}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public useConsumable(kind: 'rage_talisman' | 'tuvi_talisman' | 'marrow_pill' | 'tribulation_talisman') {
    if (kind === 'rage_talisman') {
      if ((this.save.rageTalismans ?? 0) <= 0) return;
      this.save.rageTalismans!--;
      this.rageBuffTimer = 60;
      this.showToast('Bạo Lực Phù kích hoạt: +30% Công kích (60s)!');
    } else if (kind === 'tuvi_talisman') {
      if ((this.save.tuViTalismans ?? 0) <= 0) return;
      this.save.tuViTalismans!--;
      this.tuViBuffTimer = 120;
      this.showToast('Tụ Linh Phù kích hoạt: x2 Tu Vi diệt quái (120s)!');
    } else if (kind === 'marrow_pill') {
      if ((this.save.marrowPills ?? 0) <= 0) return;
      this.save.marrowPills!--;
      this.save.permanentHpBonus = (this.save.permanentHpBonus ?? 0) + 50;
      this.hp += 50;
      this.showToast('Tẩy Tủy Đan: +50 Sinh lực tối đa vĩnh viễn!');
    } else if (kind === 'tribulation_talisman') {
      if ((this.save.tribulationTalismans ?? 0) <= 0) return;
      this.save.tribulationTalismans!--;
      this.save.guardPillBuffPct = Math.max(this.save.guardPillBuffPct, 55);
      this.showToast('Thiên Kiếp Hộ Thân Phù (-55% sát thương sét kế tiếp)!');
    }
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  // Companions, Marriage & Combo [V]
  private syncCompanionAndPetEntities() {
    const cid = this.save.activeCompanion ?? null;
    if (cid && this.save.companions?.[cid]?.unlocked) {
      const stats = this.getEffectiveStats();
      const lvl = this.save.companions[cid].level;
      const maxHp = Math.round(stats.maxHp * (0.65 + lvl * 0.1));
      if (!this.companionState || this.companionState.id !== cid) {
        this.companionState = {
          id: cid,
          x: this.px - 44,
          y: this.py + 12,
          facing: 1,
          hp: maxHp,
          maxHp,
          restingTimer: 0,
          actionCd: 0.6,
          bubbleText: 'Đệ tử xin theo hộ giá!',
          bubbleTimer: 2.5,
        };
      } else {
        this.companionState.maxHp = maxHp;
        this.companionState.hp = Math.min(maxHp, this.companionState.hp);
      }
    } else {
      this.companionState = null;
    }

    const pid = this.save.activePet ?? null;
    if (pid && this.save.pets?.[pid]?.unlocked) {
      const st = this.save.pets[pid].stage;
      this.petState = {
        kind: pid,
        stage: st,
        x: this.px + 34,
        y: this.py + 10,
        facing: 1,
        skillCd: 3,
      };
    } else {
      this.petState = null;
    }
  }

  public selectCompanion(cid: CompanionId | null) {
    if (cid && !this.save.companions?.[cid]?.unlocked) {
      const def = COMPANIONS[cid];
      if (def.unlockMinRealmIndex && this.save.realmIndex < def.unlockMinRealmIndex) {
        this.showToast(`Cần đạt ${getRealm(def.unlockMinRealmIndex).name} để chiêu mộ ${def.name}!`);
        return;
      }
      if ((def.unlockCostStones ?? 0) > this.save.spiritStones) {
        this.showToast(`Cần ${def.unlockCostStones} Linh Thạch để chiêu mộ ${def.name}!`);
        return;
      }
      if (def.unlockCostStones) this.save.spiritStones -= def.unlockCostStones;
      if (!this.save.companions) this.save.companions = createDefaultSave().companions!;
      this.save.companions[cid] = { unlocked: true, level: 1, affinity: 10, bonded: false };
      this.showToast(`Chiêu mộ thành công Đồng hành ${def.name}!`);
    }
    this.save.activeCompanion = cid;
    this.syncCompanionAndPetEntities();
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  public toggleCompanion() {
    if (this.activeZoneMap === 'arena') return;
    if (this.save.activeCompanion) {
      this.save.activeCompanion = null;
      this.showToast('Đã thu hồi Đồng hành');
    } else {
      const unlocked = (Object.keys(COMPANIONS) as CompanionId[]).find((k) => this.save.companions?.[k]?.unlocked);
      if (!unlocked) {
        this.showToast('Chưa mở khóa Đồng hành nào ([C] tab Đồng Hành)');
        return;
      }
      this.save.activeCompanion = unlocked;
      this.showToast(`Triệu hồi ${COMPANIONS[unlocked].name} xuất chiến!`);
    }
    this.syncCompanionAndPetEntities();
    this.persistCurrentState();
    this.pushHud();
  }

  public upgradeCompanion(cid: CompanionId) {
    const st = this.save.companions?.[cid];
    if (!st || !st.unlocked || st.level >= 5) return;
    const cost = 90 * st.level;
    if (this.save.spiritStones < cost) {
      this.showToast(`Cần ${cost} Linh Thạch để thăng cấp Đồng hành!`);
      return;
    }
    this.save.spiritStones -= cost;
    st.level += 1;
    this.syncCompanionAndPetEntities();
    this.audio.playChime(true);
    this.showToast(`${COMPANIONS[cid].name} đạt Cấp ${st.level}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public giftCompanionPeachToken(cid: CompanionId) {
    const st = this.save.companions?.[cid];
    if (!st || !st.unlocked) return;
    if ((this.save.peachTokens ?? 0) <= 0) {
      this.showToast('Hết Hoa Đào Tín Vật (mua tại Dược Sư Bạch Liên)');
      return;
    }
    this.save.peachTokens!--;
    st.affinity = Math.min(100, st.affinity + 20);
    this.audio.playChime(true);
    this.showToast(`Tặng Hoa Đào Tín Vật: ${COMPANIONS[cid].name} +20 Thân Mật!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public marryCompanion(cid: CompanionId) {
    const st = this.save.companions?.[cid];
    if (!st || !st.unlocked) return;
    if (st.affinity < 80) {
      this.showToast('Cần đạt 80+ điểm Thân Mật mới có thể Kết Duyên Đạo Lữ!');
      return;
    }
    if ((this.save.peachTokens ?? 0) < 1 && !st.bonded) {
      this.showToast('Cần 1 Hoa Đào Tín Vật làm lễ vật Kết Duyên!');
      return;
    }
    if (!st.bonded) this.save.peachTokens!--;
    st.bonded = true;
    this.save.activeCompanion = cid;
    this.syncCompanionAndPetEntities();
    this.marriageCeremonyTimer = 4.2;
    if (!this.save.unlockedTitles) this.save.unlockedTitles = [];
    if (!this.save.unlockedTitles.includes('Đạo Lữ Đồng Tâm')) this.save.unlockedTitles.push('Đạo Lữ Đồng Tâm');
    this.save.equippedTitle = 'Đạo Lữ Đồng Tâm';
    this.callbacks.onOpenModal('none');
    this.audio.playAchievement();
    this.flashColor = '#fbcfe8';
    this.flashAlpha = 0.45;
    this.showToast(`Bái Đường Thành Công! ${COMPANIONS[cid].name} trở thành Đạo Lữ!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public toggleSongTu() {
    const cid = this.save.activeCompanion;
    if (!cid || !this.save.companions?.[cid]?.bonded) {
      this.showToast('Cần Kết Duyên Đạo Lữ trước khi Song Tu!');
      return;
    }
    this.songTuActive = !this.songTuActive;
    this.isMeditating = this.songTuActive;
    if (this.songTuActive) {
      const stats = this.getEffectiveStats();
      this.hp = stats.maxHp;
      this.mp = stats.maxMp;
      this.showToast(`Đang Song Tu cùng ${COMPANIONS[cid].name} (+25% tốc độ Tu Vi & Hồi đầy Máu)!`);
    } else {
      this.showToast('Kết thúc Song Tu.');
    }
    this.pushHud();
  }

  public triggerComboSkill() {
    if (this.phase !== 'playing' || this.activeZoneMap === 'arena' || this.isTribulation) return;
    if (!this.companionState || this.companionState.restingTimer > 0) {
      this.showToast('Đồng hành chưa xuất chiến hoặc đang Tĩnh Dưỡng!');
      return;
    }
    if (this.comboSkillCd > 0) {
      this.showToast(`Hợp Kích đang hồi (${Math.ceil(this.comboSkillCd)}s)`);
      return;
    }
    this.audio.unlock();
    this.comboSkillCd = 25;
    const cid = this.companionState.id;
    const stats = this.getEffectiveStats();
    this.trauma = Math.min(1, this.trauma + 0.5);
    this.flashColor = COMPANIONS[cid].accent;
    this.flashAlpha = 0.35;

    if (cid === 'tieu_linh_nhi') {
      this.hp = Math.min(stats.maxHp, this.hp + Math.round(stats.maxHp * 0.45));
      this.skyEffects.push({ x: this.px, y: this.py, radius: 160, color: '#4ade80', timer: 0, duration: 0.7, kind: 'ring' });
      this.spawnBurst(this.px, this.py - 12, '#4ade80', 36, 150);
      for (const e of this.enemies) {
        if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 165 + e.radius) {
          this.damageEnemy(e, 2.8, true);
        }
      }
      this.showToast('HỢP KÍCH: Thanh Liên Tịnh Thế (+45% HP + AoE)!');
    } else if (cid === 'thiet_nguu') {
      this.skyEffects.push({ x: this.px, y: this.py, radius: 155, color: '#fb923c', timer: 0, duration: 0.8, kind: 'giant_sword' });
      for (const e of this.enemies) {
        if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 170 + e.radius) {
          e.slowTimer = Math.max(e.slowTimer, 2.5);
          this.damageEnemy(e, 3.2, true);
        }
      }
      this.audio.playThunder();
      this.showToast('HỢP KÍCH: Bàn Cổ Trấn Sơn (Choáng 2.5s)!');
    } else {
      const aim = this.getAimAngle();
      for (let i = -3; i <= 3; i++) {
        const a = aim + i * 0.16;
        this.projectiles.push({
          x: this.px + Math.cos(a) * 20,
          y: this.py - 12 + Math.sin(a) * 20,
          vx: Math.cos(a) * 440,
          vy: Math.sin(a) * 440,
          radius: 14,
          color: '#38bdf8',
          damage: 2.3,
          fromPlayer: true,
          pierce: 6,
          life: 0.9,
          hitIds: new Set(),
          kind: 'wave',
        });
      }
      this.audio.playAttack('kiem');
      this.showToast('HỢP KÍCH: Song Kiếm Hợp Bích!');
    }
    this.companionState.bubbleText = `${COMPANIONS[cid].comboName}!`;
    this.companionState.bubbleTimer = 2.5;
    this.pushHud();
  }

  // Bảo Các & Auction
  public learnPassiveSkill(skillId: string) {
    const def = TANG_KINH_CAC_PASSIVES.find((p) => p.id === skillId);
    if (!def) return;
    if ((this.save.learnedPassives ?? []).includes(skillId)) {
      this.showToast('Đã lĩnh ngộ bí kíp này rồi!');
      return;
    }
    if (this.save.spiritStones < def.costStones) {
      this.showToast(`Cần ${def.costStones} Linh Thạch!`);
      return;
    }
    this.save.spiritStones -= def.costStones;
    if (!this.save.learnedPassives) this.save.learnedPassives = [];
    this.save.learnedPassives.push(skillId);
    this.audio.playChime(true);
    this.showToast(`Lĩnh ngộ thành công ${def.name}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public startAuction() {
    const item = createAuctionLot();
    this.auctionState = {
      active: true,
      item,
      currentBid: item.startPrice,
      highestBidder: 'Chưởng Quỹ Bảo Các',
      playerIsHighest: false,
      timeRemaining: 20,
      npcTick: 2.6,
      logs: [{ bidder: 'Chưởng Quỹ', amount: item.startPrice, quote: `Khởi điểm ${item.title}!`, isPlayer: false }],
      settled: false,
      wonByPlayer: false,
    };
    this.audio.playGavel();
    this.pushHud();
  }

  public placeAuctionBid(increment: 10 | 30 = 10) {
    if (!this.auctionState || !this.auctionState.active || this.auctionState.settled) return;
    const nextPrice = this.auctionState.playerIsHighest ? this.auctionState.currentBid : this.auctionState.currentBid + increment;
    if (this.auctionState.playerIsHighest) return;
    if (this.save.spiritStones < nextPrice) {
      this.showToast(`Cần ${nextPrice} Linh Thạch để ra giá!`);
      return;
    }
    this.auctionState.currentBid = nextPrice;
    this.auctionState.highestBidder = this.save.playerName;
    this.auctionState.playerIsHighest = true;
    if (this.auctionState.timeRemaining <= 5) {
      this.auctionState.timeRemaining += 5;
    }
    this.auctionState.logs.unshift({
      bidder: this.save.playerName,
      amount: nextPrice,
      quote: `Ra giá ${nextPrice} Linh Thạch!`,
      isPlayer: true,
    });
    this.audio.playChime(true);
    this.pushHud();
  }

  // Pet & Egg Incubation
  public startEggIncubator() {
    if (this.save.eggIncubator) {
      this.showToast(`Ổ Ấp đang ấp trứng (${Math.ceil(this.save.eggIncubator.remaining)}s)...`);
      return;
    }
    if ((this.save.petEggs ?? 0) <= 0) {
      this.showToast('Chưa có Trứng Linh Thú (săn Boss hoặc mua ở Đấu Giá)!');
      return;
    }
    this.save.petEggs!--;
    this.save.eggIncubator = { remaining: 30 };
    this.audio.playChime(true);
    this.showToast('Đã đặt Trứng vào Ổ Ấp Động Phủ (30s)!');
    this.persistCurrentState();
    this.pushHud();
  }

  public selectPet(kind: PetKind | null) {
    if (kind && !this.save.pets?.[kind]?.unlocked) return;
    this.save.activePet = kind;
    this.syncCompanionAndPetEntities();
    this.audio.playChime(true);
    this.showToast(kind ? `Triệu hồi Linh Thú ${PETS[kind].name}!` : 'Đã thu hồi Linh Thú');
    this.persistCurrentState();
    this.pushHud();
  }

  public feedPet(kind: PetKind, food: 'blood_herb' | 'fish') {
    const pet = this.save.pets?.[kind];
    if (!pet || !pet.unlocked) return;
    let xpGain = 0;
    if (food === 'blood_herb') {
      if (this.save.bloodHerbs <= 0) {
        this.showToast('Hết Huyết Linh Thảo!');
        return;
      }
      this.save.bloodHerbs -= 1;
      xpGain = 25;
    } else {
      const bag = this.save.fishBag ?? { silver_carp: 0, jade_fish: 0, golden_dragon_fish: 0, hai_long_fish: 0 };
      if ((bag.hai_long_fish ?? 0) > 0) { bag.hai_long_fish--; xpGain = 95; }
      else if (bag.golden_dragon_fish > 0) { bag.golden_dragon_fish--; xpGain = 80; }
      else if (bag.jade_fish > 0) { bag.jade_fish--; xpGain = 45; }
      else if (bag.silver_carp > 0) { bag.silver_carp--; xpGain = 25; }
      else {
        this.showToast('Chưa có cá trong giỏ (câu ở Bến Câu Cá)!');
        return;
      }
    }
    pet.xp += xpGain;
    if (pet.stage === 1 && pet.xp >= 100) {
      pet.stage = 2;
      this.showToast(`${PETS[kind].name} tiến hóa Giai đoạn 2: ${PETS[kind].forms[1]}!`);
    } else if (pet.stage === 2 && pet.xp >= 250) {
      pet.stage = 3;
      this.showToast(`${PETS[kind].name} tiến hóa Đỉnh Cao: ${PETS[kind].forms[2]}!`);
    } else {
      this.showToast(`Cho ${PETS[kind].name} ăn (+${xpGain} XP)`);
    }
    this.syncCompanionAndPetEntities();
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  // Siege Defense (Yêu Thú Công Thành)
  public startSiegeMode() {
    if (this.isTribulation) return;
    this.audio.unlock();
    this.callbacks.onOpenModal('none');
    this.switchToMap('main');
    this.px = 41 * TILE_SIZE;
    this.py = 23 * TILE_SIZE;
    this.camX = this.px;
    this.camY = this.py;
    const enemies = spawnSiegeWaveEnemies(1);
    this.siegeState = {
      active: true,
      wave: 1,
      maxWaves: 5,
      gateHp: 1200,
      gateMaxHp: 1200,
      leftTowerCd: 0,
      rightTowerCd: 0,
      enemies,
      guards: [
        { id: 'g1', x: 42.5 * TILE_SIZE, y: 21 * TILE_SIZE, facing: 1, atkCd: 0.5 },
        { id: 'g2', x: 42.5 * TILE_SIZE, y: 25 * TILE_SIZE, facing: 1, atkCd: 0.8 },
      ],
      result: 'fighting',
      endTimer: 0,
    };
    this.enemies = enemies;
    this.showToast('BÁO ĐỘNG: Yêu Thú Công Thành Đợt 1/5! Bảo vệ Cổng Đông!');
    this.pushHud();
  }

  public activateSiegeTower(side: 'left' | 'right') {
    if (!this.siegeState?.active || this.siegeState.result !== 'fighting') return;
    if (side === 'left' && this.siegeState.leftTowerCd > 0) return;
    if (side === 'right' && this.siegeState.rightTowerCd > 0) return;
    if (this.save.spiritStones < 100) {
      this.showToast('Cần 100 Linh Thạch để kích hoạt Lôi Trụ!');
      return;
    }
    this.save.spiritStones -= 100;
    if (side === 'left') this.siegeState.leftTowerCd = 20;
    else this.siegeState.rightTowerCd = 20;
    this.audio.playThunder();
    this.trauma = Math.min(1, this.trauma + 0.5);
    this.flashColor = '#7dd3fc';
    this.flashAlpha = 0.4;
    for (const e of this.siegeState.enemies) {
      if (!e.dead && e.state !== 'ko') {
        this.skyEffects.push({ x: e.x, y: e.y, radius: 55, color: '#38bdf8', timer: 0, duration: 0.55, kind: 'lightning' });
        this.damageEnemy(e, 3.4, false);
      }
    }
    this.showToast('LÔI TRỤ ĐẠI PHÁP giáng sét toàn bộ yêu thú công thành!');
    this.pushHud();
  }

  // Tháp Trấn Yêu & Phi Thăng
  public enterTower() {
    if (this.isTribulation) return;
    if (this.save.realmIndex < 1) {
      this.showToast('Cần đạt Luyện Khí tầng 2 để khiêu chiến Tháp Trấn Yêu!');
      return;
    }
    this.audio.unlock();
    this.callbacks.onOpenModal('none');
    const floor1 = spawnTowerFloorEnemies(1);
    this.towerState = {
      active: true,
      floor: 1,
      enemies: floor1,
      accumulatedStones: 0,
      accumulatedTuVi: 0,
      accumulatedEssence: 0,
      choosingBuff: false,
      buffChoices: [],
      activeBuffs: [],
      lightningCd: 3.5,
      result: 'fighting',
      endTimer: 0,
    };
    this.switchToMap('thap_tran_yeu');
    this.enemies = floor1;
    this.px = TOWER_CENTER.x;
    this.py = TOWER_CENTER.y + 115;
    this.camX = TOWER_CENTER.x;
    this.camY = TOWER_CENTER.y;
    const stats = this.getEffectiveStats();
    this.hp = stats.maxHp;
    this.mp = stats.maxMp;
    this.showToast('Tháp Trấn Yêu · Tầng 1 Khai Chiến!');
    this.pushHud();
  }

  public pickTowerBuff(buffId: string) {
    if (!this.towerState?.active || !this.towerState.choosingBuff) return;
    const chosen = this.towerState.buffChoices.find((b) => b.id === buffId) ?? this.towerState.buffChoices[0];
    if (!chosen) return;
    this.towerState.activeBuffs.push(chosen);
    if (chosen.healPct) {
      const stats = this.getEffectiveStats();
      this.hp = Math.min(stats.maxHp, this.hp + Math.round((stats.maxHp * chosen.healPct) / 100));
      if (chosen.healPct >= 100) this.mp = stats.maxMp;
    }
    this.towerState.choosingBuff = false;
    this.towerState.buffChoices = [];
    this.towerState.floor += 1;
    this.save.towerBestFloor = Math.max(this.save.towerBestFloor ?? 0, this.towerState.floor);
    const nextEnemies = spawnTowerFloorEnemies(this.towerState.floor);
    this.towerState.enemies = nextEnemies;
    this.enemies = nextEnemies;
    this.callbacks.onOpenModal('none');
    this.audio.playChime(true);
    this.showToast(`Tháp Tầng ${this.towerState.floor}: nhận [${chosen.name}]!`);
    this.pushHud();
  }

  public retreatTower(fullReward = true) {
    if (!this.towerState) return;
    const mult = fullReward ? 1 : 0.5;
    const stones = Math.round(this.towerState.accumulatedStones * mult);
    const tuVi = Math.round(this.towerState.accumulatedTuVi * mult);
    const essence = Math.round(this.towerState.accumulatedEssence * mult);
    this.save.spiritStones += stones;
    this.gainTuVi(tuVi, 'Tháp Trấn Yêu');
    this.save.ascensionEssence = (this.save.ascensionEssence ?? 0) + essence;
    this.towerState = null;
    this.respawnToSect();
    this.showToast(`Rút lui Tháp (${fullReward ? '100%' : '50%'}): +${stones} Linh Thạch · +${tuVi} Tu Vi · +${essence} Tinh Hoa Phi Thăng!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public ascendToImmortalRealm() {
    const canAscend =
      this.save.realmIndex >= MORTAL_MAX_REALM_INDEX &&
      (Boolean(this.save.demonEmperorDefeated) || (this.save.towerBestFloor ?? 0) >= 15);
    if (!canAscend) {
      this.showToast('Cần Hóa Thần + hạ Thiên Ma Đế (hoặc đạt Tháp tầng 15) để Phi Thăng Tiên Giới!');
      return;
    }
    this.save.ascensionLevel = (this.save.ascensionLevel ?? 0) + 1;
    if (this.save.realmIndex < 9) this.save.realmIndex = 9;
    this.save.bestRealmIndex = Math.max(this.save.bestRealmIndex, this.save.realmIndex);
    const stats = this.getEffectiveStats();
    this.hp = stats.maxHp;
    this.hpGhost = stats.maxHp;
    this.mp = stats.maxMp;
    this.phenomenonTimer = 9.0;
    this.flashColor = '#fef08a';
    this.flashAlpha = 0.85;
    this.spawnBurst(this.px, this.py - 20, '#fde047', 48, 195);
    this.audio.playAchievement();
    this.callbacks.onOpenModal('none');
    this.showToast(`PHI THĂNG TIÊN GIỚI (Tiên Ấn +${this.save.ascensionLevel})! Bước vào Địa Tiên!`);
    this.persistCurrentState();
    this.pushHud();
  }

  // Boss Rush
  public startBossRush() {
    if (this.isTribulation) return;
    this.audio.unlock();
    const boss1 = spawnBossRushBoss(1);
    this.bossRushState = {
      active: true,
      stage: 1,
      elapsedSec: 0,
      enemies: [boss1],
      result: 'fighting',
    };
    this.switchToMap('thien_ma_dien');
    this.enemies = this.bossRushState.enemies;
    this.px = THIEN_MA_CENTER.x;
    this.py = THIEN_MA_CENTER.y + 165;
    this.camX = THIEN_MA_CENTER.x;
    this.camY = THIEN_MA_CENTER.y;
    const stats = this.getEffectiveStats();
    this.hp = stats.maxHp;
    this.mp = stats.maxMp;
    this.callbacks.onOpenModal('none');
    this.showToast('BOSS RUSH KHAI MẠC: 1/3 Thanh Long Yêu Tôn!');
    this.pushHud();
  }

  // Fishing
  public startFishing() {
    if (this.fishingState?.active) return;
    this.audio.unlock();
    this.isMeditating = false;
    this.fishingState = {
      active: true,
      phase: 'casting',
      timer: 1.5 + Math.random() * 1.5,
      cursor: 0.5,
      dir: 1,
      zoneMin: 0.36,
      zoneMax: 0.64,
      lastCatch: null,
    };
    this.audio.playSplash();
    this.showToast('Đang thả câu... Chờ cá cắn câu!');
    this.pushHud();
  }

  public reelFish() {
    if (!this.fishingState?.active) return;
    if (this.fishingState.phase === 'casting') {
      this.fishingState = null;
      this.showToast('Kéo cần quá sớm, cá chạy mất rồi!');
      this.pushHud();
      return;
    }
    if (this.fishingState.phase === 'bite') {
      this.fishingState.phase = 'reeling';
      this.fishingState.timer = 4.0;
      this.pushHud();
      return;
    }
    // Evaluate reeling timing
    const hit = this.fishingState.cursor >= this.fishingState.zoneMin && this.fishingState.cursor <= this.fishingState.zoneMax;
    if (hit) {
      const rainBonus = this.activeWeather === 'Mưa Linh Vũ' ? 2 : 1;
      const roll = Math.random();
      if (!this.save.fishBag) {
        this.save.fishBag = { silver_carp: 0, jade_fish: 0, golden_dragon_fish: 0, hai_long_fish: 0 };
      }
      if (!this.save.codexCollectibles) this.save.codexCollectibles = {};

      if (this.activeZoneMap === 'dong_hai' && roll < 0.28 * rainBonus) {
        const fk: FishKind = 'hai_long_fish';
        this.save.fishBag[fk] = (this.save.fishBag[fk] ?? 0) + 1;
        this.save.spiritStones += 70;
        this.save.codexCollectibles[fk] = (this.save.codexCollectibles[fk] ?? 0) + 1;
        this.fishingState.lastCatch = { name: FISH_DEFS[fk].name, rarity: FISH_DEFS[fk].rarity, desc: FISH_DEFS[fk].desc };
        this.showToast(`CỰC PHẨM ĐÔNG HẢI! Câu được ${FISH_DEFS[fk].name} (+70 Linh Thạch)!`);
      } else if (roll < 0.08 * rainBonus) {
        const fk: FishKind = 'golden_dragon_fish';
        this.save.fishBag[fk] += 1;
        this.save.spiritStones += 55;
        this.save.codexCollectibles[fk] = (this.save.codexCollectibles[fk] ?? 0) + 1;
        this.fishingState.lastCatch = { name: FISH_DEFS[fk].name, rarity: FISH_DEFS[fk].rarity, desc: FISH_DEFS[fk].desc };
        this.showToast(`CỰC PHẨM! Câu được ${FISH_DEFS[fk].name} (+55 Linh Thạch)!`);
      } else if (roll < 0.35 * rainBonus) {
        const fk: FishKind = 'jade_fish';
        this.save.fishBag[fk] += 1;
        this.save.codexCollectibles[fk] = (this.save.codexCollectibles[fk] ?? 0) + 1;
        this.fishingState.lastCatch = { name: FISH_DEFS[fk].name, rarity: FISH_DEFS[fk].rarity, desc: FISH_DEFS[fk].desc };
        this.showToast(`Câu được ${FISH_DEFS[fk].name}!`);
      } else if (roll < 0.9) {
        const fk: FishKind = 'silver_carp';
        this.save.fishBag[fk] += 1;
        this.save.codexCollectibles[fk] = (this.save.codexCollectibles[fk] ?? 0) + 1;
        this.fishingState.lastCatch = { name: FISH_DEFS[fk].name, rarity: FISH_DEFS[fk].rarity, desc: FISH_DEFS[fk].desc };
        this.showToast(`Câu được ${FISH_DEFS[fk].name}!`);
      } else {
        this.save.spiritStones += 35;
        this.fishingState.lastCatch = { name: 'Rương Trôi Sông', rarity: 'linh', desc: '+35 Linh Thạch!' };
        this.showToast('Câu trúng Rương Trôi Sông (+35 Linh Thạch)!');
      }
      this.save.fishCaughtTotal = (this.save.fishCaughtTotal ?? 0) + 1;
      this.recordDailyQuestEvent('craft_or_farm', 1);
      this.audio.playSplash();
      this.persistCurrentState();
    } else {
      this.showToast('Cá vùng vẫy thoát mất!');
    }
    this.fishingState.active = false;
    setTimeout(() => {
      if (this.fishingState && !this.fishingState.active) {
        this.fishingState = null;
        this.pushHud();
      }
    }, 1800);
    this.pushHud();
  }

  public eatFish(kind: FishKind) {
    const bag = this.save.fishBag;
    if (!bag || (bag[kind] ?? 0) <= 0) return;
    bag[kind] -= 1;
    const def = FISH_DEFS[kind];
    const stats = this.getEffectiveStats();
    this.mp = Math.min(stats.maxMp, this.mp + Math.round((stats.maxMp * def.healMpPct) / 100));
    this.gainTuVi(def.tuViValue, def.name);
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  // Sect, Codex, Achievements, Cosmetics, Save Export/Import
  public renameSect(name: string) {
    const cleaned = name.trim().slice(0, 22);
    if (!cleaned) return;
    this.save.sectName = cleaned;
    this.audio.playChime(true);
    this.showToast(`Đổi tên Tông Môn thành [${cleaned}]!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public upgradeSectBuilding(key: 'spiritArray' | 'herbGarden' | 'swordPavilion') {
    const def = SECT_BUILDINGS.find((b) => b.key === key);
    if (!def) return;
    if (!this.save.sectBuildings) this.save.sectBuildings = { spiritArray: 1, herbGarden: 1, swordPavilion: 1 };
    const lvl = this.save.sectBuildings[key];
    if (lvl >= def.maxLevel) return;
    const cost = def.baseCost * lvl;
    if (this.save.spiritStones < cost) {
      this.showToast(`Cần ${cost} Linh Thạch để nâng cấp ${def.name}!`);
      return;
    }
    this.save.spiritStones -= cost;
    this.save.sectBuildings[key] = lvl + 1;
    this.audio.playAnvil();
    this.showToast(`Nâng cấp ${def.name} lên Cấp ${lvl + 1}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public collectSectOfflineRewards() {
    if (this.pendingOfflineStones <= 0 && this.pendingOfflineTuVi <= 0) return;
    this.save.spiritStones += this.pendingOfflineStones;
    this.gainTuVi(this.pendingOfflineTuVi, 'Tụ Linh Trận');
    this.pendingOfflineStones = 0;
    this.pendingOfflineTuVi = 0;
    this.save.lastOfflineCollectTs = Date.now();
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  public claimCodexMilestone(pct: number) {
    const claimed = this.save.codexMilestonesClaimed ?? [];
    if (claimed.includes(pct)) return;
    if (computeCodexCompletionPct(this.save) < pct) return;
    const m = CODEX_MILESTONES.find((x) => x.pct === pct);
    if (!m) return;
    this.save.spiritStones += m.rewardStones;
    if (pct === 50) this.save.marrowPills = (this.save.marrowPills ?? 0) + 1;
    if (pct === 75) this.save.petEggs = (this.save.petEggs ?? 0) + 1;
    if (pct === 100) {
      if (!this.save.unlockedTitles) this.save.unlockedTitles = [];
      if (!this.save.unlockedTitles.includes('Bách Khoa Tiên Tôn')) this.save.unlockedTitles.push('Bách Khoa Tiên Tôn');
    }
    this.save.codexMilestonesClaimed = [...claimed, pct];
    this.audio.playAchievement();
    this.showToast(`Nhận mốc Đồ Giám ${pct}%!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public claimAchievement(achId: string) {
    const def = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!def) return;
    const claimed = new Set(this.save.achievementsClaimed ?? []);
    if (claimed.has(achId)) return;
    if (def.getValue(this.save) < def.target) return;
    claimed.add(achId);
    this.save.achievementsClaimed = Array.from(claimed);
    if (!this.save.unlockedTitles) this.save.unlockedTitles = [];
    if (!this.save.unlockedTitles.includes(def.titleReward)) this.save.unlockedTitles.push(def.titleReward);
    if (!this.save.equippedTitle) this.save.equippedTitle = def.titleReward;
    this.audio.playAchievement();
    this.showToast(`Nhận Thành Tựu [${def.name}] · Danh hiệu [${def.titleReward}]!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public equipTitle(title: string) {
    this.save.equippedTitle = title;
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  public selectOrUnlockCosmetic(kind: 'outfit' | 'back' | 'hair', id: string) {
    const list = kind === 'outfit' ? OUTFITS : kind === 'back' ? BACK_ACCESSORIES : HAIRSTYLES;
    const opt = list.find((o) => o.id === id);
    if (!opt) return;
    const unlockedArr =
      kind === 'outfit'
        ? (this.save.unlockedOutfits ??= ['thanh_van'])
        : kind === 'back'
          ? (this.save.unlockedBackAccs ??= ['none'])
          : (this.save.unlockedHairs ??= ['topknot']);
    if (!unlockedArr.includes(id)) {
      const cost = opt.unlockCostStones ?? 0;
      if (this.save.spiritStones < cost) {
        this.showToast(`Cần ${cost} Linh Thạch để mở khóa ${opt.name}!`);
        return;
      }
      this.save.spiritStones -= cost;
      unlockedArr.push(id);
      this.audio.playChime(true);
      this.showToast(`Mở khóa Ngoại Hình: ${opt.name}!`);
    }
    if (kind === 'outfit') this.save.outfitId = id;
    else if (kind === 'back') this.save.backAccId = id;
    else this.save.hairId = id;
    this.persistCurrentState();
    this.pushHud();
  }

  public exportSaveBase64(): string {
    this.persistCurrentState();
    return encodeSaveBase64(this.save);
  }

  public exportAccountBase64(): string {
    this.persistCurrentState();
    return encodeAccountBase64(this.accountStore);
  }

  public getRawSaveObject(): SaveData {
    this.persistCurrentState();
    return this.save;
  }

  public getAccountStore(): AccountSaveStore {
    this.persistCurrentState();
    return this.accountStore;
  }

  public getAccountStoreReadOnly(): AccountSaveStore {
    return this.accountStore;
  }

  public getSlotSummaries(): SaveSlotSummary[] {
    return listSlotSummaries(this.accountStore);
  }

  public switchSlot(slotIndex: 0 | 1 | 2) {
    this.persistCurrentState();
    const res = switchActiveSlot(slotIndex);
    this.accountStore = res.store;
    if (res.save) {
      this.save = migrateSaveData(res.save as unknown as Record<string, unknown>);
      this.reloadRuntimeFromActiveSave(`Đã chuyển sang Nhân Vật [${this.save.playerName}]!`);
    } else {
      this.pushHud();
    }
  }

  public createSlotAndStart(
    slotIndex: 0 | 1 | 2,
    playerName: string,
    sectPath: SectPathId,
    primaryWeapon?: WeaponId
  ) {
    this.audio.unlock();
    const created = createSaveInSlot(slotIndex, playerName, sectPath, undefined, primaryWeapon);
    this.accountStore = created.store;
    this.save = created.save;
    this.reloadRuntimeFromActiveSave(
      `Khởi tạo [${this.save.playerName}] · ${SECTS[sectPath].name} · ${WEAPONS[this.save.primaryWeapon ?? this.save.weapon].name}!`
    );
  }

  public deleteSlotByIndex(slotIndex: 0 | 1 | 2) {
    this.accountStore = deleteSaveSlot(slotIndex);
    const active = this.accountStore.slots[this.accountStore.activeSlot];
    if (active) {
      this.save = active;
    }
    this.showToast(`Đã xóa Ô Lưu #${slotIndex + 1}!`);
    this.pushHud();
  }

  public depositGearToVault(uid: string) {
    const bag = this.save.bagGear ?? [];
    const idx = bag.findIndex((i) => i.uid === uid);
    if (idx < 0) return;
    const item = bag[idx];
    const res = depositToSharedStash(this.accountStore, {
      kind: 'equip',
      label: item.name,
      rarity: item.rarity,
      amount: 1,
      equip: item,
    });
    if (!res.ok) {
      this.showToast(res.error);
      return;
    }
    bag.splice(idx, 1);
    this.save.bagGear = bag;
    this.accountStore = res.store;
    saveAccountStore(this.accountStore);
    this.audio.playChime(true);
    this.showToast(`Đã cất [${item.name}] vào Rương Bảo Khố Chung!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public depositResourceToVault(
    kind: 'gem' | 'guard_pill' | 'pet_egg' | 'material',
    amount = 1,
    gemKind?: GemKind,
    materialKey?: SharedStashItem['materialKey']
  ) {
    if (kind === 'guard_pill') {
      if (this.save.guardPills < amount) return;
      const res = depositToSharedStash(this.accountStore, {
        kind: 'guard_pill',
        label: 'Hộ Kiếp Đan',
        rarity: 'dia',
        amount,
      });
      if (!res.ok) { this.showToast(res.error); return; }
      this.save.guardPills -= amount;
      this.accountStore = res.store;
    } else if (kind === 'pet_egg') {
      if ((this.save.petEggs ?? 0) < amount) return;
      const res = depositToSharedStash(this.accountStore, {
        kind: 'pet_egg',
        label: 'Trứng Linh Thú',
        rarity: 'thien',
        amount,
      });
      if (!res.ok) { this.showToast(res.error); return; }
      this.save.petEggs = (this.save.petEggs ?? 0) - amount;
      this.accountStore = res.store;
    } else if (kind === 'gem' && gemKind) {
      if (!this.save.gems || (this.save.gems[gemKind] ?? 0) < amount) return;
      const res = depositToSharedStash(this.accountStore, {
        kind: 'gem',
        label: GEMS[gemKind].name,
        rarity: 'huyen',
        amount,
        gemKind,
      });
      if (!res.ok) { this.showToast(res.error); return; }
      this.save.gems[gemKind] -= amount;
      this.accountStore = res.store;
    } else if (kind === 'material' && materialKey) {
      const cur = (this.save[materialKey] as number | undefined) ?? 0;
      if (cur < amount) return;
      const matLabels: Record<NonNullable<SharedStashItem['materialKey']>, string> = {
        dragonPearls: 'Long Châu',
        dragonScales: 'Vảy Rồng',
        iceCrystals: 'Hàn Băng Tinh',
        yellowSandGems: 'Hoàng Sa Kim Tinh',
        scorpionVenomPearls: 'Sa Vương Độc Châu',
        fireDemonHearts: 'Trái Tim Hỏa Ma',
        maDeSouls: 'Ma Đế Thần Hồn',
        eastSeaPearls: 'Đông Hải Minh Châu',
      };
      const res = depositToSharedStash(this.accountStore, {
        kind: 'material',
        label: matLabels[materialKey],
        rarity: 'huyen',
        amount,
        materialKey,
      });
      if (!res.ok) { this.showToast(res.error); return; }
      (this.save as unknown as Record<string, number>)[materialKey] = cur - amount;
      this.accountStore = res.store;
    } else {
      return;
    }
    saveAccountStore(this.accountStore);
    this.audio.playChime(true);
    this.showToast('Đã chuyển vào Rương Bảo Khố Chung!');
    this.persistCurrentState();
    this.pushHud();
  }

  public withdrawVaultItem(stashId: string) {
    const res = withdrawFromSharedStash(this.accountStore, stashId);
    if (!res) return;
    const item = res.item;
    if (item.kind === 'equip' && item.equip) {
      if (!this.save.bagGear) this.save.bagGear = [];
      this.save.bagGear.unshift(item.equip);
    } else if (item.kind === 'guard_pill') {
      this.save.guardPills += item.amount;
    } else if (item.kind === 'pet_egg') {
      this.save.petEggs = (this.save.petEggs ?? 0) + item.amount;
    } else if (item.kind === 'gem' && item.gemKind) {
      if (!this.save.gems) this.save.gems = { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
      this.save.gems[item.gemKind] = (this.save.gems[item.gemKind] ?? 0) + item.amount;
    } else if (item.kind === 'material' && item.materialKey) {
      const cur = (this.save[item.materialKey] as number | undefined) ?? 0;
      (this.save as unknown as Record<string, number>)[item.materialKey] = cur + item.amount;
    }
    this.accountStore = res.store;
    saveAccountStore(this.accountStore);
    this.audio.playChime(true);
    this.showToast(`Đã rút [${item.label}] về nhân vật hiện tại!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public importSaveObject(raw: Record<string, unknown>) {
    this.save = migrateSave(raw);
    this.accountStore = saveToActiveSlot(this.save);
    this.reloadRuntimeFromActiveSave(`Khôi phục Đạo Lộ [${this.save.playerName}] thành công!`);
  }

  public importAnyPayload(rawStr: string): { ok: boolean; error?: string } {
    const res = importSaveOrAccountPayload(rawStr);
    if (!res.ok) return { ok: false, error: res.error };
    this.accountStore = res.store;
    if (res.activeSave) {
      this.save = res.activeSave;
      this.reloadRuntimeFromActiveSave(
        res.mode === 'account'
          ? `Khôi phục toàn bộ Tài Khoản (3 Ô + Kho Chung) thành công!`
          : `Khôi phục Đạo Lộ [${this.save.playerName}] thành công!`
      );
    }
    return { ok: true };
  }

  // --- Lượt 26: 5 Đại Môn Phái & Merit Shop ---
  public activateSectSkill() {
    if (this.phase !== 'playing' || this.modalOpen || this.isTribulation) return;
    if (this.sectSkillCooldown > 0) {
      this.showToast(`Tuyệt Kỹ Môn Phái đang hồi (${Math.ceil(this.sectSkillCooldown)}s)`);
      return;
    }
    const sectPath: SectPathId = this.save.sectPath ?? 'chinh_dao';
    const sect = SECTS[sectPath];
    const stats = this.getEffectiveStats();
    this.sectSkillCooldown = 20;
    this.audio.unlock();
    this.audio.playChime(true);
    this.trauma = Math.min(1, this.trauma + 0.38);
    this.flashColor = sect.primaryColor;
    this.flashAlpha = 0.28;

    if (sectPath === 'chinh_dao') {
      this.haoNhienTimer = 6.0;
      this.hp = Math.min(stats.maxHp, this.hp + Math.round(stats.maxHp * 0.15));
      this.skyEffects.push({ x: this.px, y: this.py, radius: 145, color: '#2dd4bf', timer: 0, duration: 0.65, kind: 'ring' });
      this.spawnBurst(this.px, this.py - 12, '#fde047', 26, 140);
      for (const e of this.enemies) {
        if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 155 + e.radius) {
          this.damageEnemy(e, 2.2, true);
        }
      }
      this.showToast('HẠO NHIÊN CHÍNH KHÍ! Thanh tẩy xung quanh & +15% HP!');
    } else if (sectPath === 'ma_dao') {
      let drainedHp = 0;
      let hitCount = 0;
      this.skyEffects.push({ x: this.px, y: this.py, radius: 165, color: '#ef4444', timer: 0, duration: 0.7, kind: 'ring' });
      for (const e of this.enemies) {
        if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 170 + e.radius) {
          this.damageEnemy(e, 2.0, true);
          drainedHp += Math.round(stats.maxHp * 0.08);
          hitCount += 1;
        }
      }
      if (drainedHp > 0) this.hp = Math.min(stats.maxHp, this.hp + Math.min(Math.round(stats.maxHp * 0.4), drainedHp));
      if (hitCount > 0) this.gainTuVi(hitCount * 6, 'Huyết Hải');
      this.spawnBurst(this.px, this.py - 12, '#ef4444', 28, 150);
      this.showToast(`HUYẾT HẢI THÔN PHỆ! Hút sinh lực ${hitCount} mục tiêu!`);
    } else if (sectPath === 'luyen_the') {
      this.kimCuongTimer = 6.0;
      this.skyEffects.push({ x: this.px, y: this.py, radius: 110, color: '#d97706', timer: 0, duration: 0.55, kind: 'ring' });
      this.spawnBurst(this.px, this.py - 14, '#fef3c7', 24, 120);
      this.showToast('KIM CƯƠNG PHÁP THÂN (6s): -50% sát thương & đòn đánh gây choáng!');
    } else if (sectPath === 'di_toc') {
      this.huyetMachTimer = 7.0;
      this.attackSpeedBuffTimer = Math.max(this.attackSpeedBuffTimer, 7.0);
      this.skyEffects.push({ x: this.px, y: this.py, radius: 120, color: '#10b981', timer: 0, duration: 0.65, kind: 'ring' });
      this.spawnBurst(this.px, this.py - 18, '#c084fc', 28, 145);
      this.showToast('HUYẾT MẠCH THỨC TỈNH (7s): +35% tốc đánh & nổ Ngũ Hành!');
    } else {
      for (let i = 0; i < 4; i++) this.skillCooldowns[i] *= 0.5;
      this.tanTuDodgeTimer = 4.0;
      this.invulnTimer = Math.max(this.invulnTimer, 0.8);
      this.spawnBurst(this.px, this.py - 12, '#38bdf8', 22, 130);
      this.showToast('TÂM PHÁP BIẾN HÓA! Giảm 50% hồi chiêu & né tránh 4s!');
    }
    this.pushHud();
  }

  public changeSectWithToken(newSect: SectPathId) {
    if (this.save.sectPath === newSect) {
      this.showToast('Đạo hữu đang thuộc môn phái này rồi.');
      return;
    }
    if ((this.save.tayDaoLenh ?? 0) <= 0) {
      this.showToast('Cần 1 Tẩy Đạo Lệnh (mua tại Dược Sư Bạch Liên: 500 Linh Thạch)!');
      return;
    }
    this.save.tayDaoLenh = (this.save.tayDaoLenh ?? 0) - 1;
    this.save.sectPath = newSect;
    this.audio.playAchievement();
    this.flashColor = SECTS[newSect].primaryColor;
    this.flashAlpha = 0.45;
    this.showToast(`Đã cải nhập môn phái: ${SECTS[newSect].name}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public buyMeritSetPiece(slot: EquipSlot) {
    const def = MERIT_SET_SLOTS.find((m) => m.slot === slot);
    if (!def) return;
    if ((this.save.meritPoints ?? 0) < def.costMerit) {
      this.showToast(`Cần ${def.costMerit} điểm Công Huân!`);
      return;
    }
    this.save.meritPoints = (this.save.meritPoints ?? 0) - def.costMerit;
    const eq = createSectSetItem(
      this.save.sectPath ?? 'chinh_dao',
      slot,
      this.save.primaryWeapon ?? this.save.weapon
    );
    if (!this.save.bagGear) this.save.bagGear = [];
    this.save.bagGear.unshift(eq);
    this.audio.playAchievement();
    this.showToast(`Đổi thành công [${eq.name}]!`);
    this.persistCurrentState();
    this.pushHud();
  }

  // --- Lượt 27: Cổ Chiến Trường 5v5 ---
  public enterBattlefield() {
    if (this.isTribulation) return;
    this.audio.unlock();
    this.audio.playBattleHorn();
    this.callbacks.onOpenModal('none');
    this.extractionState = null;
    this.siegeState = null;
    this.towerState = null;
    this.bossRushState = null;
    this.autoBattle = false;
    this.battlefieldMap = buildBattlefieldMap();

    const stats = this.getEffectiveStats();
    const allyNames = ['Thanh Sơn', 'Bích Ngọc', 'Vân Phi', 'Lôi Phong'];
    const enemyNames = ['Huyết Sát', 'Ma Ảnh', 'Cổ Thiết', 'Yêu Linh', 'Thiên Sát'];
    const allySpawnX = 7 * TILE_SIZE + 16;
    const enemySpawnX = (BATTLEFIELD_WIDTH - 7 * TILE_SIZE) - 16;
    const flagTargets: Array<'top' | 'mid' | 'bot'> = ['top', 'mid', 'bot'];

    this.battlefieldState = {
      active: true,
      timeLeft: 150,
      allyScore: 0,
      enemyScore: 0,
      scoreTick: 0,
      respawnTimer: 0,
      bossSpawned: false,
      bossActive: false,
      result: 'fighting',
      meritEarned: 0,
      flags: [
        { id: 'top', label: 'Cờ Thượng', x: 27 * TILE_SIZE + 16, y: 9 * TILE_SIZE + 16, owner: 'neutral', progress: 0 },
        { id: 'mid', label: 'Cờ Trung', x: 27 * TILE_SIZE + 16, y: 19 * TILE_SIZE + 16, owner: 'neutral', progress: 0 },
        { id: 'bot', label: 'Cờ Hạ', x: 27 * TILE_SIZE + 16, y: 29 * TILE_SIZE + 16, owner: 'neutral', progress: 0 },
      ],
      bots: [
        ...allyNames.map((name, i) => ({
          id: `bf_ally_${i}`,
          team: 'ally' as const,
          name,
          sectPath: SECT_ORDER[i % SECT_ORDER.length],
          x: allySpawnX + 40,
          y: (14 + i * 3) * TILE_SIZE,
          hp: Math.round(stats.maxHp * 0.9),
          maxHp: Math.round(stats.maxHp * 0.9),
          atk: Math.round(stats.atk * 0.65),
          facing: 1,
          respawn: 0,
          atkCd: 1.0,
          ultCd: 10 + i * 2,
          targetFlag: flagTargets[i % 3],
        })),
        ...enemyNames.map((name, i) => ({
          id: `bf_enemy_${i}`,
          team: 'enemy' as const,
          name,
          sectPath: SECT_ORDER[(i + 1) % SECT_ORDER.length],
          x: enemySpawnX - 40,
          y: (13 + i * 2.5) * TILE_SIZE,
          hp: Math.round(stats.maxHp * 0.9),
          maxHp: Math.round(stats.maxHp * 0.9),
          atk: Math.round(stats.atk * 0.62),
          facing: -1,
          respawn: 0,
          atkCd: 1.0,
          ultCd: 11 + i * 2,
          targetFlag: flagTargets[i % 3],
        })),
      ],
    };

    this.switchToMap('co_chien_truong');
    this.enemies = [];
    this.px = allySpawnX;
    this.py = 19 * TILE_SIZE + 16;
    this.camX = this.px;
    this.camY = this.py;
    this.hp = stats.maxHp;
    this.hpGhost = stats.maxHp;
    this.mp = stats.maxMp;
    this.showToast('CỔ CHIẾN TRƯỜNG 5v5 KHAI CHIẾN! Chiếm 3 Cờ đạt 1000 điểm trước!');
    this.pushHud();
  }

  public exitBattlefield() {
    this.battlefieldState = null;
    this.respawnToSect();
  }

  // --- Lượt 28: Kỳ Ngộ, Đạo Tâm & Daily Quests ---
  private recordDailyQuestEvent(type: 'kill_any' | 'craft_or_farm' | 'boss_or_tower', amount = 1) {
    this.save.dailyQuests = advanceDailyQuests(getOrRefreshDailyQuests(this.save.dailyQuests), type, amount);
  }

  public claimDailyQuestChest() {
    const dq = getOrRefreshDailyQuests(this.save.dailyQuests);
    this.save.dailyQuests = dq;
    if (dq.chestClaimed) {
      this.showToast('Hôm nay đạo hữu đã nhận Rương Cơ Duyên rồi!');
      return;
    }
    if (!dq.items.every((i) => i.done)) {
      this.showToast('Hãy hoàn thành đủ 3 Nhiệm Vụ Ngày trước khi mở rương!');
      return;
    }
    dq.chestClaimed = true;
    this.save.spiritStones += 250;
    this.save.tuViTalismans = (this.save.tuViTalismans ?? 0) + 1;
    this.save.bossPityPct = Math.min(100, (this.save.bossPityPct ?? 0) + 15);
    this.audio.playAchievement();
    this.showToast('Mở Rương Cơ Duyên: +250 Linh Thạch · +1 Tụ Linh Phù · +15% Pity Boss!');
    this.persistCurrentState();
    this.pushHud();
  }

  public resolveEncounterChoice(choiceIdx: 0 | 1) {
    const enc = this.randomEncounterState;
    if (!enc || !enc.active) return;
    const adjustDaoTam = (delta: number) => {
      this.save.daoTam = Math.max(-100, Math.min(100, (this.save.daoTam ?? 0) + delta));
    };

    if (enc.kind === 'hermit') {
      if (choiceIdx === 0) {
        adjustDaoTam(15);
        this.gainTuVi(120, 'Cao Nhân Điểm Hóa');
        this.showToast('Hành lễ thụ giáo: +120 Tu Vi · Đạo Tâm +15 (Thanh Tịnh)!');
      } else {
        adjustDaoTam(-15);
        this.save.spiritStones += 140;
        this.showToast('Đoạt Cơ Duyên: +140 Linh Thạch · Đạo Tâm -15 (Cuồng Ngạo)!');
      }
    } else if (enc.kind === 'meteor') {
      if (choiceIdx === 0) {
        adjustDaoTam(8);
        this.save.spiritStones += 90;
        this.save.iceCrystals += 2;
        this.showToast('Thu thập Vẫn Thạch: +90 Linh Thạch · +2 Hàn Băng Tinh!');
      } else {
        adjustDaoTam(-10);
        const eq = createEquipItem({ rarity: 'dia', preferredWeapon: this.save.primaryWeapon ?? this.save.weapon });
        if (!this.save.bagGear) this.save.bagGear = [];
        this.save.bagGear.unshift(eq);
        this.showToast(`Luyện Vẫn Thạch thành [${eq.name}]!`);
      }
    } else if (enc.kind === 'merchant') {
      if (choiceIdx === 0) {
        if (this.save.spiritStones < 80) {
          this.showToast('Cần 80 Linh Thạch để mua Hộp Bảo Vật!');
          return;
        }
        this.save.spiritStones -= 80;
        this.save.guardPills += 1;
        this.save.marrowPills = (this.save.marrowPills ?? 0) + 1;
        this.showToast('Mua thành công: +1 Hộ Kiếp Đan & +1 Tẩy Tủy Đan!');
      } else {
        adjustDaoTam(5);
        this.showToast('Từ chối giao dịch, tiếp tục hành trình tu đạo.');
      }
    } else {
      // demon_stele
      if (choiceIdx === 0) {
        adjustDaoTam(20);
        this.encounterAtkBonusPct = 15;
        this.encounterBuffTimer = 90;
        this.encounterBuffLabel = 'Đạo Tâm Minh Kính (+15% ATK)';
        this.showToast('Phá giải Tâm Ma: +15% Công kích trong 90s · Đạo Tâm +20!');
      } else {
        adjustDaoTam(-25);
        this.encounterAtkBonusPct = 30;
        this.encounterBuffTimer = 75;
        this.encounterBuffLabel = 'Huyễn Ma Nhập Thể (+30% ATK)';
        this.showToast('Thôn phệ Tâm Ma: +30% Công kích trong 75s · Đạo Tâm -25!');
      }
    }
    this.randomEncounterState = null;
    this.callbacks.onOpenModal('none');
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  // --- Lượt 29: Đả Thông Kinh Mạch & Photo Mode ---
  public unlockMeridianNode(nodeId: string) {
    const def = MERIDIAN_NODES.find((n) => n.id === nodeId);
    if (!def) return;
    if (!this.save.meridians) this.save.meridians = { unlockedNodes: [], spentPoints: 0 };
    if (this.save.meridians.unlockedNodes.includes(nodeId)) return;
    if (def.requires && !this.save.meridians.unlockedNodes.includes(def.requires)) {
      this.showToast('Cần đả thông huyệt đạo trước đó!');
      return;
    }
    const total = computeTotalMeridianPoints(this.save);
    const avail = total - this.save.meridians.spentPoints;
    if (avail < def.cost) {
      this.showToast(`Cần ${def.cost} Điểm Kinh Mạch (hiện có ${avail})!`);
      return;
    }
    this.save.meridians.unlockedNodes.push(nodeId);
    this.save.meridians.spentPoints += def.cost;
    this.audio.playMeridianChime();
    const stats = this.getEffectiveStats();
    this.hp = Math.min(stats.maxHp, this.hp + Math.round(stats.maxHp * 0.1));
    this.showToast(`Đả thông thành công [${def.name}]!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public resetMeridians() {
    if (!this.save.meridians || this.save.meridians.unlockedNodes.length === 0) return;
    if (this.save.spiritStones < 100) {
      this.showToast('Cần 100 Linh Thạch để Tẩy Kinh Mạch!');
      return;
    }
    this.save.spiritStones -= 100;
    this.save.meridians = { unlockedNodes: [], spentPoints: 0 };
    this.audio.playMeridianChime();
    this.showToast('Tẩy Kinh Mạch thành công! Hoàn lại 100% điểm huyệt đạo!');
    this.persistCurrentState();
    this.pushHud();
  }

  public togglePhotoMode() {
    if (this.phase !== 'playing' && !this.photoMode) return;
    this.photoMode = !this.photoMode;
    this.keys.clear();
    this.mouseDown = false;
    if (this.photoMode) {
      this.callbacks.onOpenModal('none');
      this.showToast('Chế độ Chụp Ảnh [P / Esc để thoát]');
    }
    this.pushHud();
  }

  public capturePhotoPng() {
    this.render();
    const out = document.createElement('canvas');
    out.width = this.canvas.width;
    out.height = this.canvas.height;
    const octx = out.getContext('2d')!;
    octx.drawImage(this.canvas, 0, 0);
    octx.font = `700 ${Math.round(22 * this.dpr)}px "Cinzel", serif`;
    octx.textAlign = 'right';
    octx.fillStyle = 'rgba(0,0,0,0.55)';
    octx.fillText('Nghịch Thiên • v1.0', out.width - 22 * this.dpr, out.height - 20 * this.dpr);
    octx.fillStyle = '#f5d376';
    octx.fillText('Nghịch Thiên • v1.0', out.width - 24 * this.dpr, out.height - 22 * this.dpr);
    const link = document.createElement('a');
    link.download = `nghich-thien-photo-${Date.now()}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    this.audio.playChime(true);
    this.showToast('Đã lưu ảnh chụp màn hình PNG!');
  }

  // --- Lượt 32: Auto-Battle & Chiến Trận Pháp ---
  public toggleAutoBattle() {
    const allowedZones: ZoneMapKey[] = ['main', 'snow', 'sa_mac', 'dong_hai'];
    if (!this.autoBattle && (!allowedZones.includes(this.activeZoneMap) || this.isTribulation)) {
      this.showToast('Tự Động Chiến Đấu chỉ dùng ở bản đồ dã ngoại!');
      return;
    }
    this.autoBattle = !this.autoBattle;
    this.showToast(this.autoBattle ? 'Bật Tự Động Chiến Đấu [Z]' : 'Tắt Tự Động Chiến Đấu');
    this.pushHud();
  }

  public unlockFormation(id: FormationId) {
    const def = FORMATIONS[id];
    const unlocked = this.save.unlockedFormations ?? ['tu_linh'];
    if (unlocked.includes(id)) {
      this.save.equippedFormation = id;
      this.pushHud();
      return;
    }
    if (this.save.spiritStones < def.costStones) {
      this.showToast(`Cần ${def.costStones} Linh Thạch để lĩnh ngộ ${def.name}!`);
      return;
    }
    this.save.spiritStones -= def.costStones;
    this.save.unlockedFormations = [...unlocked, id];
    this.save.equippedFormation = id;
    this.audio.playMeridianChime();
    this.showToast(`Đã mở khóa & trang bị [${def.name}]!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public equipFormation(id: FormationId) {
    if (!(this.save.unlockedFormations ?? ['tu_linh']).includes(id)) {
      this.unlockFormation(id);
      return;
    }
    this.save.equippedFormation = id;
    this.audio.playChime(true);
    this.showToast(`Trang bị Trận Pháp: ${FORMATIONS[id].name}`);
    this.persistCurrentState();
    this.pushHud();
  }

  public activateFormation() {
    if (this.phase !== 'playing' || this.modalOpen || this.isTribulation) return;
    if (this.formationCooldown > 0) {
      this.showToast(`Chiến Trận Pháp đang hồi (${Math.ceil(this.formationCooldown)}s)`);
      return;
    }
    const id: FormationId = this.save.equippedFormation ?? 'tu_linh';
    const def = FORMATIONS[id];
    this.formationActive = { id, x: this.px, y: this.py, remaining: def.durationSec, tickTimer: 0 };
    this.formationCooldown = def.cooldownSec;
    this.audio.playMeridianChime();
    this.spawnBurst(this.px, this.py, def.color, 26, 135);
    this.showToast(`Khai triển [${def.name}] (${def.durationSec}s)!`);
    this.pushHud();
  }

  // --- Lượt 33: Bói Quẻ Thiên Cơ Lão Nhân ---
  public performDailyDivination() {
    const today = getTodayKey();
    if (this.save.divinationDateKey === today && this.save.divinationBuff) {
      this.showToast('Hôm nay đạo hữu đã gieo quẻ rồi! Mai quay lại nhé!');
      return;
    }
    const pick = DIVINATION_ORDER[Math.floor(Math.random() * DIVINATION_ORDER.length)];
    this.save.divinationDateKey = today;
    this.save.divinationBuff = pick;
    this.audio.playCoinFlip();
    this.showToast(`Gieo quẻ thành công: ${DAILY_FORTUNES[pick].name}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  // --- Lượt 35: Phù Lục & Tẩy Luyện / Dung Hợp ---
  public craftBattleTalisman(id: BattleTalismanId, isPerfect: boolean) {
    const def = BATTLE_TALISMANS[id];
    if (this.save.spiritStones < def.stoneCost || this.save.bloodHerbs < def.herbCost) {
      this.showToast(`Cần ${def.stoneCost} Linh Thạch & ${def.herbCost} Huyết Linh Thảo!`);
      return;
    }
    this.save.spiritStones -= def.stoneCost;
    this.save.bloodHerbs -= def.herbCost;
    if (!this.save.talismans) {
      this.save.talismans = {
        thunder_talisman: { normal: 0, gold: 0 },
        blink_talisman: { normal: 0, gold: 0 },
        shield_talisman: { normal: 0, gold: 0 },
        sword_swarm_talisman: { normal: 0, gold: 0 },
      };
    }
    if (isPerfect) this.save.talismans[id].gold += 1;
    else this.save.talismans[id].normal += 1;
    this.save.equippedTalisman = id;
    this.audio.playMeridianChime();
    this.showToast(isPerfect ? `KIM PHÙ! Vẽ thành công ${def.name} (x1.5 uy lực)!` : `Vẽ thành công ${def.name}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public equipBattleTalisman(id: BattleTalismanId) {
    this.save.equippedTalisman = id;
    this.audio.playChime(true);
    this.showToast(`Trang bị Phù: ${BATTLE_TALISMANS[id].name}`);
    this.persistCurrentState();
    this.pushHud();
  }

  public activateBattleTalisman() {
    if (this.phase !== 'playing' || this.modalOpen) return;
    const id: BattleTalismanId = this.save.equippedTalisman ?? 'thunder_talisman';
    // Only shield_talisman works during Tribulation!
    if (this.isTribulation && id !== 'shield_talisman') {
      this.showToast('Trong lúc Độ Kiếp chỉ dùng được Kim Cang Hộ Phù!');
      return;
    }
    if (this.talismanCooldown > 0) {
      this.showToast(`Phù lục đang hồi (${Math.ceil(this.talismanCooldown)}s)`);
      return;
    }
    const bag = this.save.talismans?.[id];
    if (!bag || (bag.gold <= 0 && bag.normal <= 0)) {
      this.showToast(`Hết ${BATTLE_TALISMANS[id].name}! Vẽ thêm ở Bàn Vẽ Phù trong Động Phủ.`);
      return;
    }
    const isGold = bag.gold > 0;
    if (isGold) bag.gold -= 1;
    else bag.normal -= 1;
    const mult = isGold ? 1.5 : 1.0;
    this.talismanCooldown = 8.0;
    this.audio.unlock();
    const stats = this.getEffectiveStats();

    if (id === 'thunder_talisman') {
      const target = this.enemies
        .filter((e) => !e.dead && e.state !== 'ko')
        .sort((a, b) => Math.hypot(a.x - this.px, a.y - this.py) - Math.hypot(b.x - this.px, b.y - this.py))[0];
      const tx = target?.x ?? this.px + this.pFacing * 110;
      const ty = target?.y ?? this.py;
      this.skyEffects.push({ x: tx, y: ty, radius: 75, color: isGold ? '#fde047' : '#c4b5fd', timer: 0, duration: 0.55, kind: 'lightning' });
      this.audio.playThunder();
      if (target) {
        target.slowTimer = Math.max(target.slowTimer, 2.0 * mult);
        this.damageEnemy(target, 3.0 * mult, true);
      }
      this.showToast(`${isGold ? 'Kim ' : ''}Lôi Kích Phù!`);
    } else if (id === 'blink_talisman') {
      const ang = this.getAimAngle();
      for (let i = 0; i < 4; i++) {
        this.dashAfterimages.push({ x: this.px, y: this.py, facing: this.pFacing, life: 0, maxLife: 0.35 });
        this.tryMovePlayer(Math.cos(ang) * 42 * mult, Math.sin(ang) * 42 * mult);
      }
      this.invulnTimer = Math.max(this.invulnTimer, 1.0 * mult);
      this.audio.playChime(true);
      this.showToast(`${isGold ? 'Kim ' : ''}Tức Thời Độn Phù!`);
    } else if (id === 'shield_talisman') {
      this.talismanShieldHp = Math.round(stats.maxHp * 0.3 * mult);
      this.spawnBurst(this.px, this.py - 12, '#fde047', 22, 110);
      this.audio.playChime(true);
      this.showToast(`${isGold ? 'Kim ' : ''}Kim Cang Hộ Phù (+${this.talismanShieldHp} Giáp)!`);
    } else {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        this.projectiles.push({
          x: this.px + Math.cos(a) * 18,
          y: this.py - 10 + Math.sin(a) * 18,
          vx: Math.cos(a) * 390,
          vy: Math.sin(a) * 390,
          radius: 10,
          color: isGold ? '#fde047' : '#4ade80',
          damage: 1.45 * mult,
          fromPlayer: true,
          pierce: 3,
          life: 0.9,
          hitIds: new Set(),
          kind: 'wave',
        });
      }
      this.audio.playAttack('kiem');
      this.showToast(`${isGold ? 'Kim ' : ''}Vạn Kiếm Phù!`);
    }
    this.persistCurrentState();
    this.pushHud();
  }

  public rerollGearAffixes(uid: string, lockedIndex: number | null = null) {
    const bag = this.save.bagGear ?? [];
    const eqMap = this.save.equippedGear ?? {};
    let idxBag = bag.findIndex((i) => i.uid === uid);
    let slotEq: EquipSlot | null = null;
    if (idxBag < 0) {
      for (const s of Object.keys(eqMap) as EquipSlot[]) {
        if (eqMap[s]?.uid === uid) { slotEq = s; break; }
      }
    }
    const target = idxBag >= 0 ? bag[idxBag] : slotEq ? eqMap[slotEq] : null;
    if (!target) return;
    const cost = 80 + (lockedIndex !== null ? 50 : 0);
    if (this.save.spiritStones < cost) {
      this.showToast(`Cần ${cost} Linh Thạch để Tẩy Luyện Dòng Phụ!`);
      return;
    }
    this.save.spiritStones -= cost;
    const updated = rerollEquipAffixes(target, lockedIndex);
    if (idxBag >= 0) bag[idxBag] = updated;
    else if (slotEq) eqMap[slotEq] = updated;
    this.audio.playAnvil();
    this.showToast(`Tẩy luyện thành công [${updated.name}]!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public fuseBagGear(uids: [string, string, string]) {
    const bag = this.save.bagGear ?? [];
    const unique = Array.from(new Set(uids));
    if (unique.length !== 3) {
      this.showToast('Cần chọn 3 món khác nhau trong túi!');
      return;
    }
    const picked = unique.map((id) => bag.find((x) => x.uid === id)).filter((x): x is EquipItem => Boolean(x));
    if (picked.length !== 3) return;
    const res = fuseThreeEquipItems([picked[0], picked[1], picked[2]]);
    if (!res.ok) {
      this.showToast(res.error);
      return;
    }
    this.save.bagGear = bag.filter((x) => !unique.includes(x.uid));
    this.save.bagGear.unshift(res.item);
    this.audio.playAchievement();
    this.showToast(`Dung hợp thành công: [${res.item.name}] (${RARITIES[res.item.rarity].name})!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public exportCultivatorCardPng(hudSnapshot: HudSnapshot) {
    exportCultivatorCardPngCanvas(hudSnapshot);
    this.showToast('Đã xuất thẻ tu sĩ nghich-thien-card.png!');
  }

  // --- Quân Anh Bảng & Võ Đài Thái Cực methods ---
  public openTournamentModal() {
    if (this.activeZoneMap === 'arena' && this.arenaPhase === 'fighting') return;
    const r = getRealm(this.save.realmIndex);
    if (!this.tournament) {
      this.tournament = createTournament('luyen_khi', this.save.playerName, r.name, this.save.weapon);
    }
    this.callbacks.onOpenModal('tournament');
    this.pushHud();
  }

  public selectTournamentTier(tier: TournamentTierId) {
    const r = getRealm(this.save.realmIndex);
    this.tournament = createTournament(tier, this.save.playerName, r.name, this.save.weapon);
    this.audio.playChime(true);
    this.pushHud();
  }

  public registerNewTournament(tier?: TournamentTierId) {
    const r = getRealm(this.save.realmIndex);
    const chosenTier = tier ?? this.tournament?.tier ?? 'luyen_khi';
    this.tournament = createTournament(chosenTier, this.save.playerName, r.name, this.save.weapon);
    if (this.activeZoneMap === 'arena') {
      this.exitArenaToSect(true);
    } else {
      this.callbacks.onOpenModal('tournament');
      this.pushHud();
    }
  }

  public startTournamentMatch() {
    if (this.isTribulation) {
      this.showToast('Không thể lên Võ Đài khi đang Độ Kiếp!');
      return;
    }
    const r = getRealm(this.save.realmIndex);
    if (!this.tournament || this.tournament.status !== 'bracket') {
      this.tournament = createTournament(this.tournament?.tier ?? 'luyen_khi', this.save.playerName, r.name, this.save.weapon);
    }
    const nextMatch = getPlayerNextMatch(this.tournament);
    if (!nextMatch) return;
    const opp = getMatchOpponent(nextMatch);
    if (!opp) return;

    this.audio.unlock();
    const stats = computeArenaOpponentStats(this.tournament.tier, this.tournament.currentRound, opp);

    // Sync player's current weapon & realm into bracket entry
    if (nextMatch.a?.isPlayer) {
      nextMatch.a = { ...nextMatch.a, name: this.save.playerName, realmLabel: r.name, weapon: this.save.weapon };
    } else if (nextMatch.b?.isPlayer) {
      nextMatch.b = { ...nextMatch.b, name: this.save.playerName, realmLabel: r.name, weapon: this.save.weapon };
    }

    this.arenaOpponent = {
      id: opp.id,
      archetype: 'wolf',
      name: opp.name,
      realmLabel: opp.realmLabel,
      level: this.tournament.currentRound + 1,
      x: ARENA_CENTER.x + 190,
      y: ARENA_CENTER.y,
      spawnX: ARENA_CENTER.x + 190,
      spawnY: ARENA_CENTER.y,
      vx: 0,
      vy: 0,
      radius: 17,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      atk: stats.atk,
      speed: stats.speed,
      tuViReward: 0,
      stoneReward: 0,
      patrolAngle: Math.PI,
      patrolTimer: 1,
      state: 'chase',
      stateTimer: 0,
      attackCooldown: 1.4,
      hitFlash: 0,
      slowTimer: 0,
      targetX: ARENA_CENTER.x - 190,
      targetY: ARENA_CENTER.y,
      facing: -1,
      koTimer: 0,
      respawnDelay: 9999,
      dead: false,
      fighter: opp,
    };

    // Temporarily dismiss mount & Ngự Kiếm, heal 100% HP & MP
    const effStats = this.getEffectiveStats();
    this.isFlying = false;
    this.save.activeMount = 'none';
    this.isMeditating = false;
    this.hp = effStats.maxHp;
    this.hpGhost = effStats.maxHp;
    this.mp = effStats.maxMp;
    this.skillCooldowns = [0, 0, 0, 0];
    this.orbitTimer = 0;

    this.switchToMap('arena');
    this.enemies = [this.arenaOpponent];
    this.px = ARENA_CENTER.x - 190;
    this.py = ARENA_CENTER.y;
    this.pFacing = 1;
    this.camX = ARENA_CENTER.x;
    this.camY = ARENA_CENTER.y;
    this.arenaGoldPetals = [];

    this.tournament = { ...this.tournament, status: 'fighting' };
    this.arenaPhase = 'countdown';
    this.arenaCountdownTimer = 3.0;
    this.arenaCountdownLastSec = 4;
    this.arenaMatchTimer = 90.0;
    this.arenaEndTimer = 0;
    this.arenaAiSkillCd = stats.skillCooldown;
    this.arenaAiDashCd = 3.0;
    this.arenaAiAtkCd = 1.1;

    this.callbacks.onOpenModal('none');
    this.audio.setMood('arena');
    this.pushHud();
  }

  private finishArenaMatch(playerWon: boolean) {
    if (!this.tournament || this.arenaPhase === 'victory_round' || this.arenaPhase === 'victory_champion' || this.arenaPhase === 'defeat') {
      return;
    }
    this.projectiles = [];
    this.rainZones = [];
    this.keys.clear();
    this.mouseDown = false;

    const updated = advanceTournamentAfterPlayerResult(this.tournament, playerWon);
    this.tournament = updated;

    if (playerWon) {
      if (updated.status === 'champion') {
        this.arenaPhase = 'victory_champion';
        this.arenaEndTimer = 999;
        if (!updated.championRewardClaimed) {
          this.tournament = { ...updated, championRewardClaimed: true };
          this.save.arenaChampion = true;
          this.save.arenaBestTier = updated.tier;
          this.save.spiritStones += CHAMPION_REWARDS.spiritStones;
          this.gainTuVi(CHAMPION_REWARDS.tuVi, 'Quán Quân Võ Đài');
          this.save.guardPills += CHAMPION_REWARDS.guardPills;
          this.persistCurrentState();
        }
        // Golden petal celebration rain across Võ Đài!
        this.arenaGoldPetals = Array.from({ length: 68 }, () => ({
          x: Math.random() * ARENA_WORLD_WIDTH,
          y: Math.random() * ARENA_WORLD_HEIGHT,
          vx: (Math.random() - 0.5) * 45,
          vy: 55 + Math.random() * 65,
          size: Math.random() < 0.5 ? 4 : 6,
          color: Math.random() < 0.65 ? '#fde047' : '#fef3c7',
        }));
        this.audio.playCountdownDrum(true);
        this.spawnBurst(this.px, this.py - 20, '#fde047', 48, 195);
        this.flashColor = '#fef08a';
        this.flashAlpha = 0.5;
        this.showToast('Chúc mừng! Đạt danh hiệu [Quán Quân Võ Đài]!');
      } else {
        this.arenaPhase = 'victory_round';
        this.arenaEndTimer = 2.1;
        this.audio.playChime(true);
        this.spawnBurst(this.px, this.py - 18, '#fde047', 36, 175);
        this.spawnBurst(ARENA_CENTER.x, ARENA_CENTER.y - 40, '#6be0c2', 32, 165);
        this.showToast('TOÀN THẮNG! Đang mở lại Quân Anh Bảng...');
      }
    } else {
      // Gentle defeat: NO Tu Vi/item penalty
      this.arenaPhase = 'defeat';
      this.arenaEndTimer = 999;
      this.audio.playChime(false);
    }
    this.pushHud();
  }

  public exitArenaToSect(reopenTournament = false) {
    const effStats = this.getEffectiveStats();
    this.hp = effStats.maxHp;
    this.hpGhost = effStats.maxHp;
    this.mp = effStats.maxMp;
    this.arenaOpponent = null;
    this.arenaGoldPetals = [];
    this.switchToMap('main');
    this.px = FORMATION_CENTER.x;
    this.py = FORMATION_CENTER.y + 42;
    this.camX = this.px;
    this.camY = this.py;
    this.callbacks.onOpenModal(reopenTournament ? 'tournament' : 'none');
    this.pushHud();
  }

  public usePill(kind: PillKind = 'heal_pill') {
    this.audio.unlock();
    const r = getRealm(this.save.realmIndex);
    const effStats = this.getEffectiveStats();
    if (kind === 'heal_pill') {
      if (this.save.healPills <= 0) {
        this.showToast('Không còn Hồi Nguyên Đan');
        return;
      }
      this.save.healPills -= 1;
      const daoHealMult = 1 + getDaoTamTier(this.save.daoTam ?? 0).pillHealBonusPct / 100;
      const healPct = 0.5 * daoHealMult;
      this.hp = Math.min(effStats.maxHp, this.hp + Math.round(effStats.maxHp * healPct));
      this.mp = Math.min(effStats.maxMp, this.mp + Math.round(effStats.maxMp * 0.3));
      this.spawnBurst(this.px, this.py - 12, '#7ee081', 16, 95);
      this.showToast(`Uống Hồi Nguyên Đan (+${Math.round(healPct * 100)}% HP)`);
    } else if (kind === 'tuvi_pill') {
      if (this.save.tuViPills <= 0) {
        this.showToast('Không còn Tụ Khí Đan');
        return;
      }
      this.save.tuViPills -= 1;
      const gain = Math.round(r.requiredTuVi * 0.35);
      this.gainTuVi(gain, 'Tụ Khí Đan');
      this.spawnBurst(this.px, this.py - 12, '#f5d376', 18, 100);
    } else if (kind === 'guard_pill') {
      if (this.save.guardPills <= 0) {
        this.showToast('Không còn Hộ Kiếp Đan');
        return;
      }
      this.save.guardPills -= 1;
      this.save.guardPillBuffPct = Math.max(this.save.guardPillBuffPct, 45);
      this.spawnBurst(this.px, this.py - 12, '#fde047', 18, 95);
      this.showToast('Hộ Kiếp Đan kích hoạt (-45% sát thương sét)');
    }
    this.audio.playChime(true);
    this.persistCurrentState();
    this.pushHud();
  }

  public startAlchemyMinigame(recipeId: PillKind) {
    if (!canCraftRecipe(recipeId, this.save)) {
      this.showToast('Chưa đủ nguyên liệu luyện đan');
      return;
    }
    this.audio.unlock();
    this.alchemyMinigame = {
      active: true,
      recipeId,
      heat: 0.08,
      dir: 1,
      remaining: 4.0,
    };
    this.pushHud();
  }

  public strikeAlchemyHeat() {
    if (!this.alchemyMinigame?.active) return;
    const { recipeId, heat } = this.alchemyMinigame;
    const quality = evaluateAlchemyQuality(heat);
    this.finishAlchemy(recipeId, quality);
  }

  private finishAlchemy(recipeId: PillKind, quality: 'supreme' | 'normal') {
    const def = ALCHEMY_RECIPES.find((r) => r.id === recipeId)!;
    this.alchemyMinigame = null;
    if (!canCraftRecipe(recipeId, this.save)) return;

    this.save.bloodHerbs -= def.bloodHerbCost;
    this.save.heavenHerbs -= def.heavenHerbCost;
    this.save.dragonPearls -= def.dragonPearlCost;
    this.save.spiritStones -= def.stoneCost;

    const danThanBonus =
      this.save.divinationBuff === 'dan_than' && Math.random() * 100 < DAILY_FORTUNES.dan_than.alchemyFreeDoubleChancePct;
    const effectiveQuality = danThanBonus ? 'supreme' : quality;
    const bonusQty = effectiveQuality === 'supreme' ? 2 : 1;
    if (recipeId === 'heal_pill') this.save.healPills += bonusQty;
    if (recipeId === 'tuvi_pill') this.save.tuViPills += bonusQty;
    if (recipeId === 'guard_pill') {
      this.save.guardPills += 1;
      if (effectiveQuality === 'supreme') this.save.guardPillBuffPct = Math.max(this.save.guardPillBuffPct, 55);
    }
    if (effectiveQuality === 'supreme') {
      this.save.alchemySupremeCount = (this.save.alchemySupremeCount ?? 0) + 1;
    }

    this.save.quests = advanceQuestProgress(this.save.quests, 'craft_pill', 1);
    this.recordDailyQuestEvent('craft_or_farm', 1);
    checkAchievementUnlocks(this.save);
    this.audio.playChime(true);
    this.spawnBurst(this.px, this.py - 18, effectiveQuality === 'supreme' ? '#fde047' : '#fb923c', 22, 120);
    this.showToast(
      effectiveQuality === 'supreme'
        ? `Luyện thành Đan Thượng Phẩm: ${def.name} (x${bonusQty})!`
        : `Luyện thành ${def.name} (Phẩm thường)`
    );
    this.persistCurrentState();
    this.pushHud();
  }

  public plantSeed(plotIndex: number, seedKind: HerbSeedKind) {
    const plot = this.mainMap.farmPlots[plotIndex];
    if (!plot || plot.status !== 'empty') return;
    if (seedKind === 'blood_herb' && this.save.bloodSeeds <= 0) {
      this.showToast('Hết Hạt Huyết Linh Thảo (mua ở Dược Sư Bạch Liên)');
      return;
    }
    if (seedKind === 'heaven_herb' && this.save.heavenSeeds <= 0) {
      this.showToast('Hết Hạt Thiên Linh Thảo (rơi từ Boss Rồng)');
      return;
    }
    if (seedKind === 'blood_herb') this.save.bloodSeeds -= 1;
    else this.save.heavenSeeds -= 1;
    plot.seedKind = seedKind;
    plot.status = 'growing';
    plot.progress = 0.02;
    plot.growDuration = 25;
    this.audio.playHarvest();
    this.spawnBurst(plot.x, plot.y - 8, seedKind === 'heaven_herb' ? '#fde047' : '#4ade80', 12, 65);
    this.showToast(seedKind === 'heaven_herb' ? 'Đã gieo Thiên Linh Thảo (25s)' : 'Đã gieo Huyết Linh Thảo (25s)');
    this.persistCurrentState();
    this.pushHud();
  }

  public buyShopItem(itemId: (typeof SHOP_ITEMS)[number]['id']) {
    const item = SHOP_ITEMS.find((s) => s.id === itemId);
    if (!item) return;
    if (itemId === 'mount_fox' && this.save.unlockedMounts.includes('fox')) {
      this.showToast('Đã sở hữu Bạch Vĩ Hồ Ly');
      return;
    }
    const sect = SECTS[this.save.sectPath ?? 'chinh_dao'];
    const isDiscounted =
      (itemId === 'heal_pill' || itemId === 'guard_pill' || itemId === 'blood_seed') && (sect.pillDiscountPct ?? 0) > 0;
    const cost = isDiscounted ? Math.round(item.costStones * (1 - (sect.pillDiscountPct ?? 0) / 100)) : item.costStones;
    if (this.save.spiritStones < cost) {
      this.showToast(`Không đủ ${cost} Linh Thạch!`);
      return;
    }
    this.save.spiritStones -= cost;
    if (itemId === 'heal_pill') this.save.healPills += 1;
    if (itemId === 'guard_pill') this.save.guardPills += 1;
    if (itemId === 'blood_seed') this.save.bloodSeeds += 1;
    if (itemId === 'peach_token') this.save.peachTokens = (this.save.peachTokens ?? 0) + 1;
    if (itemId === 'tay_dao_lenh') this.save.tayDaoLenh = (this.save.tayDaoLenh ?? 0) + 1;
    if (itemId === 'mount_fox') {
      this.save.unlockedMounts.push('fox');
      this.save.activeMount = 'fox';
    }
    this.audio.playChime(true);
    this.showToast(`Đã mua: ${item.name} (-${cost} Thạch)`);
    this.persistCurrentState();
    this.pushHud();
  }

  public openNpcDialogue(npcId: NpcId, mode: 'chat' | 'shop' = 'chat') {
    if (npcId === 'giam_khao') {
      this.audio.playChime(true);
      this.openTournamentModal();
      return;
    }
    if (npcId === 'chuong_quy') {
      this.audio.playChime(true);
      this.callbacks.onOpenModal('bao_cac');
      this.pushHud();
      return;
    }
    if (npcId === 'thiet_chuy') {
      this.audio.playChime(true);
      this.callbacks.onOpenModal('forge');
      this.pushHud();
      return;
    }
    if (npcId === 'thien_co') {
      this.audio.playCoinFlip();
      this.callbacks.onOpenModal('divination');
      this.pushHud();
      return;
    }
    const npc = this.mainMap.npcs.find((n) => n.id === npcId);
    if (!npc) return;
    this.save.storyQuests = advanceStoryEvent(this.save.storyQuests, 'talk_npc', { npcId });
    const activeIdx = getActiveStoryIndex(this.save.storyQuests);
    const activeDef = activeIdx >= 0 ? STORY_QUESTS[activeIdx] : null;
    const activeQs = activeIdx >= 0 ? this.save.storyQuests[activeIdx] : null;
    const isRelated = activeDef && activeDef.npcId === npcId;

    let text = npc.greeting;
    let canAcceptStory = false;
    let canClaimStory = false;
    let storyActionLabel: string | undefined;

    if (isRelated && activeDef && activeQs) {
      if (activeQs.completed && !activeQs.claimed) {
        text = activeDef.dialogueComplete;
        canClaimStory = true;
        storyActionLabel = `Trả nhiệm vụ (${activeDef.rewardLabel})`;
      } else if (!activeQs.accepted) {
        text = activeDef.dialogueIntro;
        canAcceptStory = true;
        storyActionLabel = `Nhận: ${activeDef.title}`;
      } else {
        text = activeDef.dialogueProgress;
      }
    }

    this.activeDialogue = {
      npcId,
      npcName: npc.name,
      npcTitle: npc.title,
      text,
      portraitDataUrl: this.atlas.npcPortraits[npcId] ?? this.atlas.npcPortraits.thanh_hu,
      mode,
      canAcceptStory,
      canClaimStory,
      storyActionLabel,
      storyQuestTitle: isRelated && activeDef ? activeDef.title : undefined,
    };
    this.audio.playChime(true);
    this.callbacks.onOpenModal('dialogue');
    this.pushHud();
  }

  public switchDialogueShop(mode: 'chat' | 'shop') {
    if (!this.activeDialogue) return;
    this.activeDialogue = { ...this.activeDialogue, mode };
    this.pushHud();
  }

  public handleDialogueStoryAction() {
    if (!this.activeDialogue) return;
    const activeIdx = getActiveStoryIndex(this.save.storyQuests);
    if (activeIdx === -1) return;
    const def = STORY_QUESTS[activeIdx];
    const qs = this.save.storyQuests[activeIdx];

    if (qs.completed && !qs.claimed) {
      qs.claimed = true;
      if (def.rewardStones) this.save.spiritStones += def.rewardStones;
      if (def.rewardTuVi) this.gainTuVi(def.rewardTuVi, 'Nhiệm vụ');
      if (def.rewardHealPills) this.save.healPills += def.rewardHealPills;
      if (def.rewardGuardPills) this.save.guardPills += def.rewardGuardPills;
      if (this.save.storyQuests[activeIdx + 1]) {
        this.save.storyQuests[activeIdx + 1].accepted = true;
      }
      this.audio.playChime(true);
      this.showToast(`Hoàn thành ${def.title}! ${def.rewardLabel}`);
      if (def.id === 'story_5') {
        this.save.storyActOneComplete = true;
        this.activeDialogue = null;
        this.callbacks.onOpenModal('story_complete');
      } else if (def.id === 'story_9') {
        this.save.storyActTwoComplete = true;
        this.activeDialogue = null;
        this.callbacks.onOpenModal('ending');
      } else {
        this.activeDialogue = null;
        this.callbacks.onOpenModal('none');
      }
    } else if (!qs.accepted) {
      qs.accepted = true;
      this.audio.playChime(true);
      this.showToast(`Đã nhận: ${def.title}`);
      this.openNpcDialogue(this.activeDialogue.npcId, 'chat');
    }
    this.persistCurrentState();
    this.pushHud();
  }

  public playTypeTick() {
    this.audio.playTypeTick();
  }

  public acceptOrClaimQuest(questId: string) {
    const def = QUESTS.find((q) => q.id === questId);
    const qs = this.save.quests.find((q) => q.id === questId);
    if (!def || !qs) return;
    if (qs.completed && !qs.claimed) {
      qs.claimed = true;
      this.save.spiritStones += def.rewardStones;
      this.save.healPills += def.rewardPills;
      this.gainTuVi(def.rewardTuVi, 'Cáo Thị');
      // Reset repeatable notice board quest after claim
      qs.progress = 0;
      qs.completed = false;
      qs.claimed = false;
      qs.accepted = false;
      this.audio.playChime(true);
      this.showToast(`Hoàn thành cáo thị: +${def.rewardTuVi} Tu Vi · +${def.rewardStones} Linh Thạch`);
    } else if (!qs.accepted) {
      qs.accepted = true;
      this.audio.playChime(true);
      this.showToast(`Đã nhận cáo thị: ${def.title}`);
    }
    this.persistCurrentState();
    this.pushHud();
  }

  public startBreakthroughOrMeditate() {
    this.audio.unlock();
    if (this.isTribulation) return;

    const ascLvl = this.save.ascensionLevel ?? 0;
    if (canBreakthrough(this.save.realmIndex, this.save.tuVi, this.restCooldown, ascLvl)) {
      const realm = getRealm(this.save.realmIndex);
      const cfg = getTribulationConfig(realm.stage);
      this.isMeditating = true;
      this.isFlying = false;
      this.save.activeMount = 'none';
      this.isPreviewTribulation = false;
      this.isTribulation = true;
      this.tribulationTimer = 0;
      this.tribulationDuration = cfg.durationSec;
      this.tribulationTotal = cfg.boltCount;
      this.tribulationHits = 0;
      this.tribulationNextStrikeAt = 0.85;
      this.tribulationRingProgress = 0;
      this.tribulationParried = false;
      this.tribulationBanner = `${cfg.stageLabel} Giáng Lâm! Bấm [Space] đúng nhịp vòng sáng để chống sét!`;
      this.tribulationBannerTimer = 3.6;
      this.callbacks.onOpenModal('none');
      this.audio.playThunder();
      this.pushHud();
      return;
    }
    if (this.restCooldown > 0 && canBreakthrough(this.save.realmIndex, this.save.tuVi, 0, ascLvl)) {
      this.showToast(`Đang Tĩnh Dưỡng (${Math.ceil(this.restCooldown)}s) trước khi độ kiếp lại`);
      return;
    }
    this.isMeditating = !this.isMeditating;
    this.isFlying = false;
    this.showToast(this.isMeditating ? 'Đang ngồi thiền tụ khí...' : 'Đã đứng dậy');
    this.pushHud();
  }

  public handleSpaceAction() {
    if (this.alchemyMinigame?.active) {
      this.strikeAlchemyHeat();
      return;
    }
    if (this.fishingState?.active) {
      this.reelFish();
      return;
    }
    if (this.isTribulation) {
      if (this.tribulationRingProgress >= 0.62 && this.tribulationRingProgress <= 1.0 && !this.tribulationParried) {
        this.tribulationParried = true;
        this.audio.playChime(true);
        this.spawnBurst(this.px, this.py - 18, '#6be0c2', 16, 120);
        this.floatingTexts.push({
          x: this.px,
          y: this.py - 56,
          vy: -42,
          text: 'HỘ THỂ!',
          color: '#6be0c2',
          size: 14,
          life: 0,
          maxLife: 0.75,
        });
      }
      return;
    }
    this.performBasicAttack();
  }

  public triggerSkill(slotIndex: 0 | 1 | 2 | 3) {
    if (this.phase !== 'playing' || this.isTribulation) return;
    this.audio.unlock();
    const weapon = WEAPONS[this.save.weapon];
    const skill = weapon.skills[slotIndex];
    if (this.skillCooldowns[slotIndex] > 0) return;
    if (this.mp < skill.mpCost) {
      this.showToast('Không đủ Linh Lực!');
      return;
    }
    const effStats = this.getEffectiveStats();
    const meridians = computeMeridianBonuses(this.save.meridians?.unlockedNodes ?? []);
    const freeProc = meridians.infiniteSpiritSea && Math.random() < 0.2;
    if (!freeProc) {
      this.mp -= skill.mpCost;
    } else {
      this.floatingTexts.push({
        x: this.px,
        y: this.py - 56,
        vy: -36,
        text: 'VÔ TẬN LINH HẢI!',
        color: '#38bdf8',
        size: 12,
        life: 0,
        maxLife: 0.75,
      });
    }
    const baseCd = skill.cooldown * (1 - effStats.cdrPct / 100);
    this.skillCooldowns[slotIndex] = Number(Math.max(0.4, freeProc ? baseCd - 2 : baseCd).toFixed(2));
    this.isMeditating = false;

    const aim = this.getAimAngle();
    const cursor = this.getCursorWorldPos();
    const getTargetPoint = (fallbackDist: number) => {
      if (this.virtualAimAngle === null && (this.mouseScreenX > 0 || this.mouseScreenY > 0)) {
        const dx = cursor.x - this.px;
        const dy = cursor.y - this.py;
        const d = Math.hypot(dx, dy);
        const cap = Math.min(270, d);
        return { x: this.px + (dx / Math.max(1, d)) * cap, y: this.py + (dy / Math.max(1, d)) * cap };
      }
      return { x: this.px + Math.cos(aim) * fallbackDist, y: this.py + Math.sin(aim) * fallbackDist };
    };

    switch (skill.kind) {
      case 'wave':
        this.audio.playAttack('kiem');
        this.projectiles.push({
          x: this.px + Math.cos(aim) * 18,
          y: this.py - 12 + Math.sin(aim) * 18,
          vx: Math.cos(aim) * 350,
          vy: Math.sin(aim) * 350,
          radius: 19,
          color: skill.color,
          damage: 1.55,
          fromPlayer: true,
          pierce: 5,
          life: 0.72,
          hitIds: new Set(),
          kind: 'wave',
        });
        break;
      case 'orbit_swords':
        this.orbitTimer = 5.0;
        this.orbitHitCooldown = 0;
        this.orbitColor = skill.color;
        this.audio.playChime(true);
        this.spawnBurst(this.px, this.py - 8, skill.color, 18, 115);
        this.showToast('Bát Quái Kiếm Trận: 6 phi kiếm hộ thân (5s)');
        break;
      case 'giant_sword': {
        const pt = getTargetPoint(120);
        this.skyEffects.push({ x: pt.x, y: pt.y, radius: 96, color: '#fde047', timer: 0, duration: 0.78, kind: 'giant_sword' });
        this.trauma = Math.min(1, this.trauma + 0.42);
        this.audio.playThunder();
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - pt.x, e.y - pt.y) <= 98 + e.radius) {
            this.damageEnemy(e, 2.55, true);
          }
        }
        this.spawnBurst(pt.x, pt.y, '#fde047', 24, 145);
        break;
      }
      case 'sword_rain': {
        const pt = getTargetPoint(130);
        this.rainZones.push({
          x: pt.x,
          y: pt.y,
          radius: 122,
          timer: 0,
          duration: 2.8,
          tickTimer: 0,
          kind: 'sword_rain',
          drops: Array.from({ length: 18 }, () => ({ ox: (Math.random() - 0.5) * 190, oy: (Math.random() - 0.5) * 120, phase: Math.random() })),
        });
        this.trauma = Math.min(1, this.trauma + 0.45);
        this.audio.playThunder();
        this.showToast('Vạn Kiếm Quy Tông!');
        break;
      }
      case 'frost_bolt':
        this.audio.playAttack('truong');
        this.projectiles.push({
          x: this.px + Math.cos(aim) * 18,
          y: this.py - 12 + Math.sin(aim) * 18,
          vx: Math.cos(aim) * 320,
          vy: Math.sin(aim) * 320,
          radius: 13,
          color: skill.color,
          damage: 1.45,
          fromPlayer: true,
          pierce: 2,
          life: 0.9,
          hitIds: new Set(),
          kind: 'frost',
          slowDuration: 2.0,
        });
        break;
      case 'triple_lightning': {
        const alive = this.enemies
          .filter((e) => !e.dead && e.state !== 'ko')
          .sort((a, b) => Math.hypot(a.x - this.px, a.y - this.py) - Math.hypot(b.x - this.px, b.y - this.py))
          .slice(0, 3);
        const targets = alive.length > 0 ? alive.map((e) => ({ x: e.x, y: e.y })) : [getTargetPoint(120), getTargetPoint(155), getTargetPoint(85)];
        targets.forEach((t, idx) => {
          this.skyEffects.push({
            x: t.x + (alive.length === 0 ? (idx - 1) * 48 : 0),
            y: t.y,
            radius: 56,
            color: '#c4b5fd',
            timer: 0,
            duration: 0.52,
            kind: 'lightning',
          });
        });
        this.trauma = Math.min(1, this.trauma + 0.34);
        this.audio.playThunder();
        for (const t of targets) {
          for (const e of this.enemies) {
            if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - t.x, e.y - t.y) <= 60 + e.radius) {
              this.damageEnemy(e, 1.9, true);
            }
          }
        }
        break;
      }
      case 'ice_pillar': {
        const pt = getTargetPoint(115);
        this.skyEffects.push({ x: pt.x, y: pt.y, radius: 86, color: '#38bdf8', timer: 0, duration: 0.85, kind: 'ice_pillar' });
        this.trauma = Math.min(1, this.trauma + 0.34);
        this.audio.playHit(true);
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - pt.x, e.y - pt.y) <= 88 + e.radius) {
            e.slowTimer = Math.max(e.slowTimer, 2.2);
            this.damageEnemy(e, 2.25, true);
          }
        }
        this.spawnBurst(pt.x, pt.y - 16, '#bae6fd', 22, 135);
        break;
      }
      case 'wuxing_array': {
        const pt = getTargetPoint(60);
        this.rainZones.push({ x: pt.x, y: pt.y, radius: 138, timer: 0, duration: 3.6, tickTimer: 0, kind: 'wuxing_array', drops: [] });
        this.trauma = Math.min(1, this.trauma + 0.4);
        this.audio.playChime(true);
        this.showToast('Ngũ Hành Đại Trận!');
        break;
      }
      case 'fan_arrows':
        this.audio.playAttack('cung');
        for (const offset of [-0.24, 0, 0.24]) {
          const a = aim + offset;
          this.projectiles.push({
            x: this.px + Math.cos(a) * 16,
            y: this.py - 12 + Math.sin(a) * 16,
            vx: Math.cos(a) * 440,
            vy: Math.sin(a) * 440,
            radius: 7,
            color: '#4ade80',
            damage: 1.3,
            fromPlayer: true,
            pierce: 2,
            life: 0.85,
            hitIds: new Set(),
            kind: 'arrow',
          });
        }
        break;
      case 'phoenix_arrow':
        this.audio.playAttack('cung');
        this.projectiles.push({
          x: this.px + Math.cos(aim) * 16,
          y: this.py - 12 + Math.sin(aim) * 16,
          vx: Math.cos(aim) * 410,
          vy: Math.sin(aim) * 410,
          radius: 10,
          color: '#fb923c',
          damage: 2.1,
          fromPlayer: true,
          pierce: 1,
          life: 0.95,
          hitIds: new Set(),
          kind: 'phoenix',
          explodeRadius: 78,
        });
        break;
      case 'dash_shadow': {
        let dx = 0;
        let dy = 0;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
        const dashAngle = dx !== 0 || dy !== 0 ? Math.atan2(dy, dx) : aim;
        for (let step = 0; step < 5; step++) {
          this.dashAfterimages.push({ x: this.px, y: this.py, facing: this.pFacing, life: 0, maxLife: 0.34 + step * 0.04 });
          this.tryMovePlayer(Math.cos(dashAngle) * 26, Math.sin(dashAngle) * 26);
        }
        this.invulnTimer = Math.max(this.invulnTimer, 0.35);
        this.attackSpeedBuffTimer = 3.0;
        this.audio.playChime(true);
        this.spawnBurst(this.px, this.py - 10, '#a7f3d0', 14, 110);
        this.showToast('Đạp Ảnh Bộ · Tăng tốc bắn 3s');
        break;
      }
      case 'fire_rain': {
        const pt = getTargetPoint(130);
        this.rainZones.push({
          x: pt.x,
          y: pt.y,
          radius: 128,
          timer: 0,
          duration: 3.0,
          tickTimer: 0,
          kind: 'fire_rain',
          drops: Array.from({ length: 22 }, () => ({ ox: (Math.random() - 0.5) * 205, oy: (Math.random() - 0.5) * 130, phase: Math.random() })),
        });
        this.trauma = Math.min(1, this.trauma + 0.45);
        this.audio.playThunder();
        this.showToast('Thiên Hỏa Mưa Tên!');
        break;
      }
      case 'flame_slash':
        this.audio.playAttack('dao');
        this.projectiles.push({
          x: this.px + Math.cos(aim) * 20,
          y: this.py - 12 + Math.sin(aim) * 20,
          vx: Math.cos(aim) * 340,
          vy: Math.sin(aim) * 340,
          radius: 22,
          color: '#f97316',
          damage: 1.7,
          fromPlayer: true,
          pierce: 4,
          life: 0.72,
          hitIds: new Set(),
          kind: 'wave',
          explodeRadius: 48,
        });
        break;
      case 'crimson_cleave':
        this.audio.playAttack('dao');
        this.trauma = Math.min(1, this.trauma + 0.3);
        this.skyEffects.push({ x: this.px, y: this.py, radius: 112, color: '#ef4444', timer: 0, duration: 0.45, kind: 'ring' });
        this.slashArcs.push({ x: this.px, y: this.py - 10, angle: aim, radius: 92, color: '#ef4444', timer: 0, duration: 0.25 });
        this.slashArcs.push({ x: this.px, y: this.py - 10, angle: aim + Math.PI, radius: 92, color: '#f97316', timer: 0, duration: 0.25 });
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 116 + e.radius) {
            this.damageEnemy(e, 2.25, true);
          }
        }
        break;
      case 'blood_dash': {
        let dx = 0;
        let dy = 0;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
        const dashAngle = dx !== 0 || dy !== 0 ? Math.atan2(dy, dx) : aim;
        for (let step = 0; step < 5; step++) {
          this.dashAfterimages.push({ x: this.px, y: this.py, facing: this.pFacing, life: 0, maxLife: 0.32 + step * 0.04 });
          this.tryMovePlayer(Math.cos(dashAngle) * 28, Math.sin(dashAngle) * 28);
        }
        this.invulnTimer = Math.max(this.invulnTimer, 0.35);
        this.skyEffects.push({ x: this.px, y: this.py, radius: 88, color: '#fb7185', timer: 0, duration: 0.45, kind: 'ring' });
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 96 + e.radius) {
            this.damageEnemy(e, 1.9, true);
          }
        }
        this.audio.playAttack('dao');
        this.showToast('Huyết Sát Cuồng Đao!');
        break;
      }
      case 'hell_blade': {
        const pt = getTargetPoint(125);
        this.skyEffects.push({ x: pt.x, y: pt.y, radius: 118, color: '#f97316', timer: 0, duration: 0.85, kind: 'giant_sword' });
        this.skyEffects.push({ x: pt.x, y: pt.y, radius: 122, color: '#ef4444', timer: 0, duration: 0.65, kind: 'ring' });
        this.trauma = Math.min(1, this.trauma + 0.52);
        this.audio.playThunder();
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - pt.x, e.y - pt.y) <= 122 + e.radius) {
            this.damageEnemy(e, 3.0, true);
          }
        }
        this.spawnBurst(pt.x, pt.y, '#fb923c', 30, 165);
        this.showToast('Phần Thiên Diệt Địa!');
        break;
      }
      case 'earth_punch': {
        this.audio.playAttack('quyen');
        for (const off of [-0.14, 0, 0.14]) {
          const a = aim + off;
          this.projectiles.push({
            x: this.px + Math.cos(a) * 14,
            y: this.py - 12 + Math.sin(a) * 14,
            vx: Math.cos(a) * 320,
            vy: Math.sin(a) * 320,
            radius: 13,
            color: '#facc15',
            damage: 1.05,
            fromPlayer: true,
            pierce: 2,
            life: 0.42,
            hitIds: new Set(),
            kind: 'orb',
          });
        }
        break;
      }
      case 'iron_guard': {
        this.talismanShieldHp = Math.max(this.talismanShieldHp, Math.round(effStats.maxHp * 0.25));
        this.kimCuongTimer = Math.max(this.kimCuongTimer, 4.0);
        this.skyEffects.push({ x: this.px, y: this.py, radius: 92, color: '#d97706', timer: 0, duration: 0.5, kind: 'ring' });
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 95 + e.radius) {
            e.slowTimer = Math.max(e.slowTimer, 1.5);
            this.damageEnemy(e, 1.2, false);
          }
        }
        this.audio.playChime(true);
        this.showToast('Bất Động Minh Vương (+Giáp & -50% ST nhận 4s)!');
        break;
      }
      case 'quake_slam': {
        this.skyEffects.push({ x: this.px, y: this.py, radius: 130, color: '#a78bfa', timer: 0, duration: 0.6, kind: 'ring' });
        this.trauma = Math.min(1, this.trauma + 0.4);
        this.audio.playThunder();
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 134 + e.radius) {
            e.slowTimer = Math.max(e.slowTimer, 1.8);
            this.damageEnemy(e, 2.2, true);
          }
        }
        this.spawnBurst(this.px, this.py, '#fde047', 22, 130);
        break;
      }
      case 'thunder_fist': {
        const alive = this.enemies
          .filter((e) => !e.dead && e.state !== 'ko')
          .sort((a, b) => Math.hypot(a.x - this.px, a.y - this.py) - Math.hypot(b.x - this.px, b.y - this.py));
        for (let k = 0; k < 7; k++) {
          const t = alive.length > 0 ? alive[k % alive.length] : null;
          const tx = t ? t.x + (Math.random() - 0.5) * 44 : this.px + Math.cos(aim + (k - 3) * 0.28) * 115;
          const ty = t ? t.y + (Math.random() - 0.5) * 44 : this.py + Math.sin(aim + (k - 3) * 0.28) * 115;
          this.skyEffects.push({ x: tx, y: ty, radius: 48, color: '#fde047', timer: 0, duration: 0.42, kind: 'lightning' });
          for (const e of this.enemies) {
            if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - tx, e.y - ty) <= 52 + e.radius) {
              this.damageEnemy(e, 0.9, k === 0);
            }
          }
        }
        this.trauma = Math.min(1, this.trauma + 0.46);
        this.audio.playThunder();
        this.showToast('Cửu Thiên Lôi Quyền!');
        break;
      }
      case 'wind_blade': {
        this.audio.playAttack('quat');
        for (const off of [-0.18, 0.18]) {
          const a = aim + off;
          this.projectiles.push({
            x: this.px + Math.cos(a) * 16,
            y: this.py - 12 + Math.sin(a) * 16,
            vx: Math.cos(a) * 380,
            vy: Math.sin(a) * 380,
            radius: 14,
            color: '#5eead4',
            damage: 1.25,
            fromPlayer: true,
            pierce: 3,
            life: 0.85,
            hitIds: new Set(),
            kind: 'wave',
          });
        }
        break;
      }
      case 'spirit_whirl': {
        const pt = getTargetPoint(120);
        this.rainZones.push({ x: pt.x, y: pt.y, radius: 118, timer: 0, duration: 3.0, tickTimer: 0, kind: 'wuxing_array', drops: [] });
        this.audio.playChime(true);
        this.showToast('Linh Tuyền Toàn Qua!');
        break;
      }
      case 'heal_breeze': {
        this.hp = Math.min(effStats.maxHp, this.hp + Math.round(effStats.maxHp * 0.18));
        this.attackSpeedBuffTimer = Math.max(this.attackSpeedBuffTimer, 4.0);
        this.skyEffects.push({ x: this.px, y: this.py, radius: 95, color: '#4ade80', timer: 0, duration: 0.6, kind: 'ring' });
        this.spawnBurst(this.px, this.py - 12, '#4ade80', 22, 105);
        this.audio.playChime(true);
        this.showToast('Xuân Phong Hóa Vũ (+18% HP & +Tốc 4s)!');
        break;
      }
      case 'sky_hurricane': {
        const pt = getTargetPoint(130);
        this.rainZones.push({
          x: pt.x,
          y: pt.y,
          radius: 140,
          timer: 0,
          duration: 3.2,
          tickTimer: 0,
          kind: 'sword_rain',
          drops: Array.from({ length: 22 }, () => ({ ox: (Math.random() - 0.5) * 210, oy: (Math.random() - 0.5) * 140, phase: Math.random() })),
        });
        this.trauma = Math.min(1, this.trauma + 0.44);
        this.audio.playThunder();
        this.showToast('Phong Quyển Tàn Vân!');
        break;
      }
    }

    // Chính Đạo 4pc Set Bonus: Casting skills launches 2 extra purifying sword qi waves!
    const setBonuses = computeSectSetBonuses(this.save.equippedGear, this.save.sectPath ?? 'chinh_dao');
    if (this.save.sectPath === 'chinh_dao' && setBonuses.has4pc) {
      for (const off of [-0.22, 0.22]) {
        const a = aim + off;
        this.projectiles.push({
          x: this.px + Math.cos(a) * 16,
          y: this.py - 12 + Math.sin(a) * 16,
          vx: Math.cos(a) * 390,
          vy: Math.sin(a) * 390,
          radius: 14,
          color: '#fde047',
          damage: 1.05,
          fromPlayer: true,
          pierce: 3,
          life: 0.72,
          hitIds: new Set(),
          kind: 'wave',
        });
      }
    }

    this.pushHud();
  }

  private performBasicAttack(autoHold = false) {
    if (this.phase !== 'playing' || this.isTribulation || this.photoMode) return;
    if (this.attackCooldown > 0) return;
    this.audio.unlock();
    const weapon = WEAPONS[this.save.weapon];
    const daoSpdMult = 1 - getDaoTamTier(this.save.daoTam ?? 0).atkSpeedBonusPct / 100;
    const buffSpdMult = this.attackSpeedBuffTimer > 0 ? 0.62 : 1;
    const huyetMachMult = this.huyetMachTimer > 0 ? 0.74 : 1;
    this.attackCooldown = weapon.attackCooldown * buffSpdMult * huyetMachMult * daoSpdMult;
    this.isMeditating = false;

    const aim = this.getAimAngle(autoHold);
    this.pFacing = Math.cos(aim) >= 0 ? 1 : -1;
    this.audio.playAttack(this.save.weapon);

    const equippedWeapon = this.save.equippedGear?.weapon;
    const mythic = equippedWeapon?.mythicEffect;

    if (this.save.weapon === 'kiem') {
      this.slashArcs.push({
        x: this.px + Math.cos(aim) * 18,
        y: this.py - 12 + Math.sin(aim) * 18,
        angle: aim,
        radius: mythic === 'sword_beam' ? 58 : 48,
        color: mythic === 'sword_beam' ? '#fde047' : '#6be0c2',
        timer: 0,
        duration: 0.16,
      });
      for (const e of this.enemies) {
        if (e.dead || e.state === 'ko') continue;
        const dx = e.x - this.px;
        const dy = e.y - (this.py - 8);
        const dist = Math.hypot(dx, dy);
        if (dist <= weapon.range + e.radius) {
          const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - aim), Math.cos(Math.atan2(dy, dx) - aim)));
          if (diff <= 1.2) this.damageEnemy(e, 1.0, true);
        }
      }
      if (mythic === 'sword_beam') {
        this.projectiles.push({
          x: this.px + Math.cos(aim) * 20,
          y: this.py - 12 + Math.sin(aim) * 20,
          vx: Math.cos(aim) * 390,
          vy: Math.sin(aim) * 390,
          radius: 16,
          color: '#fde047',
          damage: 0.9,
          fromPlayer: true,
          pierce: 3,
          life: 0.52,
          hitIds: new Set(),
          kind: 'wave',
        });
      }
    } else if (this.save.weapon === 'dao') {
      this.slashArcs.push({
        x: this.px + Math.cos(aim) * 20,
        y: this.py - 12 + Math.sin(aim) * 20,
        angle: aim,
        radius: mythic === 'fire_wave_dao' ? 66 : 56,
        color: '#f97316',
        timer: 0,
        duration: 0.2,
      });
      for (const e of this.enemies) {
        if (e.dead || e.state === 'ko') continue;
        const dx = e.x - this.px;
        const dy = e.y - (this.py - 8);
        const dist = Math.hypot(dx, dy);
        if (dist <= weapon.range + e.radius) {
          const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - aim), Math.cos(Math.atan2(dy, dx) - aim)));
          if (diff <= 1.4) this.damageEnemy(e, 1.18, true);
        }
      }
      if (mythic === 'fire_wave_dao') {
        this.projectiles.push({
          x: this.px + Math.cos(aim) * 20,
          y: this.py - 12 + Math.sin(aim) * 20,
          vx: Math.cos(aim) * 330,
          vy: Math.sin(aim) * 330,
          radius: 18,
          color: '#f97316',
          damage: 1.05,
          fromPlayer: true,
          pierce: 3,
          life: 0.58,
          hitIds: new Set(),
          kind: 'wave',
          explodeRadius: 46,
        });
      }
    } else if (this.save.weapon === 'quyen') {
      this.quyenHitCombo = (this.quyenHitCombo + 1) % 3;
      this.slashArcs.push({
        x: this.px + Math.cos(aim) * 16,
        y: this.py - 12 + Math.sin(aim) * 16,
        angle: aim,
        radius: 38,
        color: this.quyenHitCombo === 2 ? '#fde047' : '#facc15',
        timer: 0,
        duration: 0.14,
      });
      for (const e of this.enemies) {
        if (e.dead || e.state === 'ko') continue;
        const dx = e.x - this.px;
        const dy = e.y - (this.py - 8);
        if (Math.hypot(dx, dy) <= weapon.range + e.radius) {
          this.damageEnemy(e, this.quyenHitCombo === 2 ? 1.28 : 0.92, true);
        }
      }
      if (mythic === 'thunder_aoe_quyen' && this.quyenHitCombo === 2) {
        const tx = this.px + Math.cos(aim) * 44;
        const ty = this.py + Math.sin(aim) * 44;
        this.skyEffects.push({ x: tx, y: ty, radius: 64, color: '#fde047', timer: 0, duration: 0.35, kind: 'lightning' });
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - tx, e.y - ty) <= 68 + e.radius) {
            this.damageEnemy(e, 0.85, false);
          }
        }
      }
    } else if (this.save.weapon === 'quat') {
      this.projectiles.push({
        x: this.px + Math.cos(aim) * 18,
        y: this.py - 12 + Math.sin(aim) * 18,
        vx: Math.cos(aim) * 350,
        vy: Math.sin(aim) * 350,
        radius: mythic === 'jade_whirl_quat' ? 14 : 11,
        color: '#5eead4',
        damage: mythic === 'jade_whirl_quat' ? 1.15 : 0.95,
        fromPlayer: true,
        pierce: mythic === 'jade_whirl_quat' ? 4 : 2,
        life: 0.8,
        hitIds: new Set(),
        kind: 'wave',
        slowDuration: mythic === 'jade_whirl_quat' ? 1.4 : undefined,
      });
    } else if (this.save.weapon === 'truong') {
      this.projectiles.push({
        x: this.px + Math.cos(aim) * 18,
        y: this.py - 12 + Math.sin(aim) * 18,
        vx: Math.cos(aim) * 305,
        vy: Math.sin(aim) * 305,
        radius: mythic === 'frost_aoe' ? 14 : 10,
        color: mythic === 'frost_aoe' ? '#38bdf8' : '#93c5fd',
        damage: mythic === 'frost_aoe' ? 1.25 : 1.05,
        fromPlayer: true,
        pierce: 1,
        life: 0.88,
        hitIds: new Set(),
        kind: mythic === 'frost_aoe' ? 'frost' : 'orb',
        slowDuration: mythic === 'frost_aoe' ? 2.2 : 1.4,
        explodeRadius: mythic === 'frost_aoe' ? 62 : undefined,
      });
    } else {
      if (mythic === 'tri_fire_arrow') {
        for (const off of [-0.14, 0, 0.14]) {
          const a = aim + off;
          this.projectiles.push({
            x: this.px + Math.cos(a) * 16,
            y: this.py - 12 + Math.sin(a) * 16,
            vx: Math.cos(a) * 455,
            vy: Math.sin(a) * 455,
            radius: 7,
            color: '#fb923c',
            damage: 0.68,
            fromPlayer: true,
            pierce: 1,
            life: 0.88,
            hitIds: new Set(),
            kind: 'phoenix',
          });
        }
      } else {
        this.projectiles.push({
          x: this.px + Math.cos(aim) * 18,
          y: this.py - 12 + Math.sin(aim) * 18,
          vx: Math.cos(aim) * 430,
          vy: Math.sin(aim) * 430,
          radius: 6,
          color: '#fb923c',
          damage: 0.96,
          fromPlayer: true,
          pierce: 1,
          life: 0.85,
          hitIds: new Set(),
          kind: 'arrow',
        });
      }
    }

    // Dị Tộc Huyết Mạch Thức Tỉnh or 4pc bonus elemental burst!
    const diSet = computeSectSetBonuses(this.save.equippedGear, this.save.sectPath ?? 'chinh_dao');
    if (this.huyetMachTimer > 0 || (this.save.sectPath === 'di_toc' && diSet.has4pc)) {
      const elemColors = ['#fde047', '#4ade80', '#38bdf8', '#fb923c', '#c084fc'];
      this.projectiles.push({
        x: this.px + Math.cos(aim) * 18,
        y: this.py - 12 + Math.sin(aim) * 18,
        vx: Math.cos(aim) * 370,
        vy: Math.sin(aim) * 370,
        radius: 9,
        color: elemColors[Math.floor(Math.random() * elemColors.length)],
        damage: 0.65,
        fromPlayer: true,
        pierce: 2,
        life: 0.68,
        hitIds: new Set(),
        kind: 'orb',
      });
    }
  }

  private getCursorWorldPos(): { x: number; y: number } {
    return { x: this.camX - this.vw / 2 + this.mouseScreenX, y: this.camY - this.vh / 2 + this.mouseScreenY };
  }

  private getAimAngle(preferCursor = false): number {
    if (this.virtualAimAngle !== null) {
      return this.virtualAimAngle;
    }
    if ((preferCursor || this.save.weapon === 'cung') && (this.mouseScreenX > 0 || this.mouseScreenY > 0)) {
      const c = this.getCursorWorldPos();
      return Math.atan2(c.y - (this.py - 12), c.x - this.px);
    }
    let nearest: EnemyEntity | null = null;
    let bestDist = 300;
    for (const e of this.enemies) {
      if (e.dead || e.state === 'ko') continue;
      const d = Math.hypot(e.x - this.px, e.y - this.py);
      if (d < bestDist) {
        bestDist = d;
        nearest = e;
      }
    }
    if (nearest) return Math.atan2(nearest.y - (this.py - 12), nearest.x - this.px);
    if (this.mouseScreenX > 0 || this.mouseScreenY > 0) {
      const c = this.getCursorWorldPos();
      return Math.atan2(c.y - (this.py - 12), c.x - this.px);
    }
    return this.pFacing >= 0 ? 0 : Math.PI;
  }

  private damageEnemy(e: EnemyEntity, skillMult: number, allowHitStop: boolean) {
    const stats = this.getEffectiveStats();
    const isBossType =
      e.archetype === 'dragon_boss' ||
      e.archetype === 'scorpion_boss' ||
      e.archetype === 'fire_demon_boss' ||
      e.archetype === 'ma_de_boss' ||
      e.archetype === 'dong_hai_giao_vuong' ||
      e.archetype === 'battlefield_boss';

    const targetDef =
      e.archetype === 'ma_de_boss'
        ? 22
        : e.archetype === 'dong_hai_giao_vuong'
          ? 20
          : e.archetype === 'battlefield_boss'
            ? 16
            : e.archetype === 'fire_demon_boss'
              ? 18
              : e.archetype === 'scorpion_boss'
                ? 15
                : e.archetype === 'dragon_boss'
                  ? 14
                  : e.archetype === 'ice_golem'
                    ? 12
                    : e.level * 1.4;

    const cuuCungMult =
      this.formationActive?.id === 'cuu_cung' && Math.hypot(e.x - this.formationActive.x, e.y - this.formationActive.y) <= 145
        ? 1.25
        : 1;
    const haoNhienMult = this.haoNhienTimer > 0 ? 1.3 : 1;
    const kuangZhanMult = this.kuangZhanTimer > 0 ? 1.25 : 1;
    const encounterMult = this.encounterBuffTimer > 0 ? 1 + this.encounterAtkBonusPct / 100 : 1;
    const dmgMult =
      (isBossType ? 1 + stats.bossDmgPct / 100 : 1) * cuuCungMult * haoNhienMult * kuangZhanMult * encounterMult;
    const res = computeDamage({
      realmIndex: this.save.realmIndex,
      weapon: this.save.weapon,
      skillMultiplier: skillMult,
      targetDef,
      critRoll: Math.random(),
      varianceRoll: Math.random(),
      atkOverride: stats.atk,
      critChanceBonus: stats.critChance,
      critDmgMultOverride: stats.critDmgMult,
      damageMult: dmgMult,
    });

    const meridians = computeMeridianBonuses(this.save.meridians?.unlockedNodes ?? []);
    const oneHitBurst = res.isCrit && meridians.nghichThienOneHit && Math.random() < 0.15;
    const finalDmg = oneHitBurst ? res.damage * 2 : res.damage;

    const appliedDmg = this.pvpDuelState?.active ? Math.max(1, Math.round(finalDmg * 0.5)) : finalDmg;
    e.hp -= appliedDmg;
    e.hitFlash = 0.14;
    if (this.guildBossState?.active && e.id === this.guildBossState.enemyId && this.save.guildId) {
      this.guildBossState.damageDealtThisRun += appliedDmg;
      const updatedG = guildService.recordBossDamage(
        this.save.guildId,
        this.authUser?.uid ?? 'guest',
        this.save.playerName,
        appliedDmg
      );
      if (updatedG) {
        this.guildBossState.bossHp = updatedG.bossHp;
        e.hp = Math.max(1, updatedG.bossHp);
        if (updatedG.bossDefeated) {
          this.guildBossState.result = 'defeated';
          this.guildBossState.active = false;
          this.addMailToSave({
            title: 'Chiến Công Hạ Huyền Vũ Cổ Ma Tôn',
            body: `Bang hội [${updatedG.name}] đã đồng tâm hạ gục Huyền Vũ Cổ Ma Tôn! Mau nhận Rương Hạ Boss Bang tại đây hoặc trong cửa sổ Bang Hội.`,
            sender: 'Tổng Quản Bang Hội',
            attachments: {
              spiritStones: 400,
              gems: { thuy: 1, hoa: 1 },
              petEggs: 1,
              bossPityPct: 25,
            },
          });
          this.showToast('Huyền Vũ Cổ Ma Tôn đã gục ngã! Thưởng đã gửi vào Hộp Thư Tông Môn!');
          this.teleportTo('tong_mon');
        }
      }
    }
    if (this.pvpDuelState?.active && this.pvpDuelState.phase === 'fighting') {
      this.pvpDuelState.opponentHp = Math.max(0, e.hp);
      if (e.hp <= 0) {
        this.pvpPlayerScore += 1;
        this.pvpDuelState.phase = 'result';
        this.pvpDuelState.winnerName = this.save.playerName;
        this.pvpDuelState.playerScore = this.pvpPlayerScore;
        this.pvpDuelState.opponentScore = this.pvpOppScore;
        this.audio.playAchievement();
        this.pushHud();
      }
    }
    if (this.kimCuongTimer > 0 && !isBossType) {
      e.slowTimer = Math.max(e.slowTimer, 1.4);
    }

    // Lifesteal healing
    if (stats.lifestealPct > 0 && finalDmg > 0) {
      const heal = Math.max(1, Math.round((finalDmg * stats.lifestealPct) / 100));
      this.hp = Math.min(stats.maxHp, this.hp + heal);
    }

    if (!isBossType) {
      const a = Math.atan2(e.y - this.py, e.x - this.px);
      e.vx += Math.cos(a) * 115;
      e.vy += Math.sin(a) * 115;
    }

    this.audio.playHit(res.isCrit || oneHitBurst);
    this.spawnBurst(e.x, e.y - 10, oneHitBurst ? '#fde047' : res.isCrit ? '#fb923c' : '#fff3bf', res.isCrit ? 12 : 6, res.isCrit ? 115 : 70);
    this.floatingTexts.push({
      x: e.x + (Math.random() - 0.5) * 16,
      y: e.y - 26,
      vy: res.isCrit ? -58 : -44,
      text: oneHitBurst ? `${finalDmg}!!` : res.isCrit ? `${finalDmg}!` : `${finalDmg}`,
      color: oneHitBurst ? '#fde047' : res.isCrit ? '#fb923c' : '#ffffff',
      size: oneHitBurst ? 20 : res.isCrit ? 17 : 12,
      life: 0,
      maxLife: 0.85,
    });

    if (res.isCrit && allowHitStop) {
      this.hitStopTimer = 0.032;
      this.trauma = Math.min(1, this.trauma + 0.15);
    }

    // Thiên Ma Đế Phase 2 transition at <= 50% HP
    if (e.archetype === 'ma_de_boss' && e.bossPhase !== 2 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
      e.bossPhase = 2;
      e.phaseCutsceneTimer = 2.5;
      e.atk = Math.round(e.atk * 1.28);
      e.speed = Math.round(e.speed * 1.18);
      this.trauma = 0.7;
      this.flashColor = '#4c1d95';
      this.flashAlpha = 0.55;
      this.audio.playThunder();
      this.tribulationBanner = 'THẦN MA THỨC TỈNH! Thiên Ma Đế tiến vào Trạng Thái Thứ 2!';
      this.tribulationBannerTimer = 3.2;
      // Summon 2 clones around player
      for (const side of [-1, 1]) {
        this.enemies.push({
          id: `ma_de_clone_${Date.now()}_${side}`,
          archetype: 'ma_de_clone',
          name: 'Huyễn Ảnh Ma Đế',
          realmLabel: 'Phân Thân',
          level: 14,
          x: e.x + side * 95,
          y: e.y + 40,
          spawnX: e.x + side * 95,
          spawnY: e.y + 40,
          vx: 0,
          vy: 0,
          radius: 18,
          hp: 260,
          maxHp: 260,
          atk: 26,
          speed: 105,
          tuViReward: 40,
          stoneReward: 30,
          patrolAngle: 0,
          patrolTimer: 1,
          state: 'chase',
          stateTimer: 0,
          attackCooldown: 1.0,
          hitFlash: 0,
          slowTimer: 0,
          targetX: this.px,
          targetY: this.py,
          facing: -1,
          koTimer: 0,
          respawnDelay: 99999,
          dead: false,
        });
      }
      this.pushHud();
    }

    if (e.hp <= 0 && e.state !== 'ko') {
      e.hp = 0;
      e.state = 'ko';
      e.koTimer = 0.25;

      // Arena duel victory
      if (this.activeZoneMap === 'arena' && this.arenaOpponent && e.id === this.arenaOpponent.id) {
        this.spawnBurst(e.x, e.y - 12, '#fde047', 28, 150);
        this.finishArenaMatch(true);
        return;
      }

      // Codex monster kill tracking
      if (!this.save.codexKills) this.save.codexKills = {};
      this.save.codexKills[e.archetype] = (this.save.codexKills[e.archetype] ?? 0) + 1;
      this.save.totalKills += 1;
      this.runKills += 1;
      this.recordDailyQuestEvent('kill_any', 1);
      if (isBossType) this.recordDailyQuestEvent('boss_or_tower', 1);

      // Ma Đạo 4pc Set Bonus: Killing an enemy triggers a Blood Wave AoE!
      const maSet = computeSectSetBonuses(this.save.equippedGear, this.save.sectPath ?? 'chinh_dao');
      if (this.save.sectPath === 'ma_dao' && maSet.has4pc) {
        this.skyEffects.push({ x: e.x, y: e.y, radius: 95, color: '#ef4444', timer: 0, duration: 0.4, kind: 'ring' });
        for (const other of this.enemies) {
          if (other.id !== e.id && !other.dead && other.state !== 'ko' && Math.hypot(other.x - e.x, other.y - e.y) <= 95 + other.radius) {
            other.hp -= Math.round(stats.atk * 0.85);
            other.hitFlash = 0.1;
          }
        }
      }

      // Battlefield Boss kill grants +250 ally pts & 15s Cuồng Chiến buff!
      if (this.battlefieldState?.active && e.archetype === 'battlefield_boss') {
        this.battlefieldState.allyScore = Math.min(1000, this.battlefieldState.allyScore + 250);
        this.battlefieldState.bossActive = false;
        this.kuangZhanTimer = 15.0;
        this.audio.playAchievement();
        this.showToast('Hạ Thượng Cổ Chiến Ma! +250 điểm & Cuồng Chiến (+25% ATK, 15s)!');
        this.pushHud();
        return;
      }

      const stoneMult = 1 + stats.stoneBonusPct / 100;
      const finalStoneReward = Math.round(e.stoneReward * stoneMult);

      // Boss Rush progression
      if (this.bossRushState?.active) {
        this.spawnBurst(e.x, e.y - 18, '#fde047', 36, 175);
        this.save.spiritStones += finalStoneReward;
        this.gainTuVi(e.tuViReward, 'Boss Rush');
        if (this.bossRushState.stage < 3) {
          this.bossRushState.stage = (this.bossRushState.stage + 1) as 2 | 3;
          const nextBoss = spawnBossRushBoss(this.bossRushState.stage);
          this.bossRushState.enemies = [nextBoss];
          this.enemies = [nextBoss];
          this.showToast(`Hạ gục! Boss tiếp theo: ${nextBoss.name}`);
          this.audio.playChime(true);
        } else {
          const grade = evaluateBossRushGrade(this.bossRushState.elapsedSec);
          this.bossRushState.result = 'victory';
          this.bossRushState.grade = grade;
          if (!this.save.bossRushTop5) this.save.bossRushTop5 = [];
          this.save.bossRushTop5.push({
            timeSec: Number(this.bossRushState.elapsedSec.toFixed(1)),
            grade,
            date: new Date().toLocaleDateString('vi-VN'),
          });
          this.save.bossRushTop5.sort((a, b) => a.timeSec - b.timeSec);
          this.save.bossRushTop5 = this.save.bossRushTop5.slice(0, 5);
          this.audio.playAchievement();
          this.showToast(`Hoàn thành Boss Rush! Hạng ${grade} (${this.bossRushState.elapsedSec.toFixed(1)}s)`);
        }
        this.persistCurrentState();
        this.pushHud();
        return;
      }

      // Tháp Trấn Yêu floor progression
      if (this.towerState?.active) {
        this.towerState.accumulatedStones += finalStoneReward;
        this.towerState.accumulatedTuVi += e.tuViReward;
        const aliveLeft = this.towerState.enemies.filter((x) => !x.dead && x.state !== 'ko').length;
        if (aliveLeft === 0) {
          this.towerState.accumulatedEssence += this.towerState.floor % 5 === 0 ? 3 : 1;
          this.save.towerBestFloor = Math.max(this.save.towerBestFloor ?? 0, this.towerState.floor);
          this.recordDailyQuestEvent('boss_or_tower', 1);
          this.towerState.choosingBuff = true;
          this.towerState.buffChoices = pickThreeTowerBuffs();
          this.audio.playChime(true);
          this.showToast(`Vượt Tầng ${this.towerState.floor}! Chọn 1 Thẻ Thiên Phú để lên tầng tiếp theo!`);
        }
        this.persistCurrentState();
        this.pushHud();
        return;
      }

      // Siege wave progression
      if (this.siegeState?.active && e.isSiegeUnit) {
        this.save.spiritStones += finalStoneReward;
        this.gainTuVi(e.tuViReward, 'Hộ Tông');
        const aliveLeft = this.siegeState.enemies.filter((x) => !x.dead && x.state !== 'ko').length;
        if (aliveLeft === 0) {
          if (this.siegeState.wave < this.siegeState.maxWaves) {
            this.siegeState.wave += 1;
            const nextWave = spawnSiegeWaveEnemies(this.siegeState.wave);
            this.siegeState.enemies = nextWave;
            this.enemies = nextWave;
            this.audio.playCountdownDrum(this.siegeState.wave === 5);
            this.showToast(
              this.siegeState.wave === 5
                ? 'CẢNH BÁO! Đợt 5: Hỏa Ma Vương Tướng xuất hiện!'
                : `Đợt ${this.siegeState.wave}/${this.siegeState.maxWaves} yêu thú tấn công!`
            );
          } else {
            this.siegeState.result = 'victory';
            this.siegeState.endTimer = 3.5;
            this.save.siegeBestWave = 5;
            this.save.spiritStones += 260;
            this.gainTuVi(240, 'Thủ Thành Thắng Lợi');
            this.save.fireDemonHearts = (this.save.fireDemonHearts ?? 0) + 1;
            const eq = createEquipItem({ rarity: 'thien', preferredWeapon: this.save.primaryWeapon ?? this.save.weapon });
            if (!this.save.bagGear) this.save.bagGear = [];
            this.save.bagGear.push(eq);
            checkAchievementUnlocks(this.save);
            this.audio.playAchievement();
            this.showToast('Thủ thành thắng lợi! +260 Linh Thạch + Trái Tim Hỏa Ma + Trang bị Thiên Phẩm!');
          }
        }
        this.persistCurrentState();
        this.pushHud();
        return;
      }

      // Extraction mode (Bí Cảnh Tiên Khư) -> put drops into temporary extraction loot bag
      if (this.activeZoneMap === 'tien_khu' && this.extractionState?.active) {
        e.respawnDelay = 45;
        this.extractionState.lootStones += finalStoneReward;
        this.gainTuVi(e.tuViReward, 'Tiên Khư');
        if (Math.random() < 0.65) {
          const r = rollRarityForContext('elite');
          const eq = createEquipItem({ rarity: r, preferredWeapon: this.save.primaryWeapon ?? this.save.weapon });
          this.extractionState.lootItems.push({
            id: `ext_${Date.now()}_${Math.random()}`,
            x: e.x,
            y: e.y,
            rarity: r,
            label: `${eq.name} [${RARITIES[r].name}]`,
            age: 0,
            kind: 'equip',
            equip: eq,
            amount: 1,
          });
          this.showToast(`Nhặt vào Túi Chiến Lợi Phẩm: ${eq.name}`);
        }
        this.persistCurrentState();
        this.pushHud();
        return;
      }

      e.respawnDelay =
        e.archetype === 'ma_de_clone'
          ? 99999
          : isBossType
            ? 60
            : 8;

      if (isBossType) {
        this.save.bossKills += 1;
        this.spawnBurst(e.x, e.y - 16, '#fde047', 42, 185);
        this.trauma = Math.min(1, this.trauma + 0.62);
        this.flashColor = e.archetype === 'ma_de_boss' ? '#c084fc' : '#fef08a';
        this.flashAlpha = 0.5;
        this.audio.playChime(true);

        const sect = SECTS[this.save.sectPath ?? 'chinh_dao'];
        const prevPity = this.save.bossPityPct ?? 0;
        const pkg = rollBossDropPackage({
          archetype: e.archetype,
          x: e.x,
          y: e.y,
          bossPityPct: prevPity,
          preferredWeapon: this.save.primaryWeapon ?? this.save.weapon,
        });
        this.save.bossPityPct =
          pkg.newPityPct > prevPity
            ? Math.min(100, Math.round(prevPity + (pkg.newPityPct - prevPity) * (sect.pityBuildMult ?? 1)))
            : pkg.newPityPct;
        this.groundDrops.push(...pkg.drops);
        const mythicDrop = pkg.drops.find((d) => d.rarity === 'than');
        if (mythicDrop) {
          void socialService.broadcastAnnouncement(
            `⚡ Thiên địa dị tượng! Đạo hữu ${this.save.playerName} (${sect.shortName}) vừa nhặt được [${mythicDrop.label}]!`,
            '#fb7185'
          );
        }

        if (e.archetype === 'dragon_boss') {
          this.pickupOrbs.push({ x: e.x, y: e.y - 10, vx: 55, vy: -35, kind: 'heaven_seed', amount: 1, age: 0 });
          this.showToast('Đã trảm Thanh Long Yêu Tôn! Bảo vật rơi rực sáng!');
        } else if (e.archetype === 'dong_hai_giao_vuong') {
          this.showToast('Đã trảm Đông Hải Giao Vương! Rơi Đông Hải Minh Châu!');
        } else if (e.archetype === 'scorpion_boss') {
          this.save.storyQuests = advanceStoryEvent(this.save.storyQuests, 'defeat_scorpion', { amount: 1 });
          this.showToast('Đã trảm Sa Vương Bọ Cạp! Rơi Hoàng Sa Kim Tinh & Độc Châu!');
        } else if (e.archetype === 'ma_de_boss') {
          this.hitStopTimer = 0.14;
          this.save.demonEmperorDefeated = true;
          this.save.storyActTwoComplete = true;
          this.save.storyQuests = advanceStoryEvent(this.save.storyQuests, 'defeat_ma_de', { amount: 1 });
          if (!this.save.unlockedTitles) this.save.unlockedTitles = [];
          if (!this.save.unlockedTitles.includes('Nghịch Thiên Tiên Đế')) {
            this.save.unlockedTitles.push('Nghịch Thiên Tiên Đế');
            this.save.equippedTitle = 'Nghịch Thiên Tiên Đế';
          }
          checkAchievementUnlocks(this.save);
          this.audio.playAchievement();
          this.showToast('NGHỊCH THIÊN THÀNH CÔNG! Đã trảm Thiên Ma Đế!');
          void socialService.broadcastAnnouncement(
            `⚡ Cửu thiên chấn động! Đạo hữu ${this.save.playerName} (${sect.shortName}) vừa trảm sát Trùm Cuối Thiên Ma Đế!`,
            '#fde047'
          );
          this.callbacks.onOpenModal('ending');
        }
      } else {
        if (e.archetype === 'snow_ape' || e.archetype === 'ice_golem') {
          if (Math.random() < 0.72) {
            this.pickupOrbs.push({ x: e.x, y: e.y - 6, vx: (Math.random() - 0.5) * 60, vy: -40, kind: 'ice_crystal', amount: 1, age: 0 });
          }
        } else if (e.archetype === 'sand_mummy' || e.archetype === 'sand_lizard') {
          if (Math.random() < 0.45) {
            this.groundDrops.push({
              id: `sand_${Date.now()}_${Math.random()}`,
              x: e.x + 12,
              y: e.y,
              rarity: 'huyen',
              label: 'Hoàng Sa Kim Tinh',
              age: 0,
              kind: 'yellow_sand',
              amount: 1,
            });
          }
        } else if (Math.random() < 0.35) {
          this.pickupOrbs.push({ x: e.x, y: e.y - 6, vx: (Math.random() - 0.5) * 60, vy: -35, kind: 'blood_seed', amount: 1, age: 0 });
        }

        // Equipment/consumable ground loot roll
        if (Math.random() < 0.24) {
          const r = rollRarityForContext('normal');
          const eq = createEquipItem({ rarity: r, preferredWeapon: this.save.primaryWeapon ?? this.save.weapon });
          this.groundDrops.push({
            id: `eq_${Date.now()}_${Math.random()}`,
            x: e.x + (Math.random() - 0.5) * 28,
            y: e.y + (Math.random() - 0.5) * 18,
            rarity: r,
            label: `${eq.name} [${RARITIES[r].name}]`,
            age: 0,
            kind: 'equip',
            equip: eq,
            amount: 1,
          });
        } else if (Math.random() < 0.09) {
          const consPool = ['rage_talisman', 'tuvi_talisman', 'marrow_pill', 'tribulation_talisman'] as const;
          const ck = consPool[Math.floor(Math.random() * consPool.length)];
          this.groundDrops.push({
            id: `con_${Date.now()}_${Math.random()}`,
            x: e.x,
            y: e.y,
            rarity: ck === 'marrow_pill' || ck === 'tribulation_talisman' ? 'dia' : 'linh',
            label: ck === 'rage_talisman' ? 'Bạo Lực Phù' : ck === 'tuvi_talisman' ? 'Ngộ Đạo Phù' : ck === 'marrow_pill' ? 'Tẩy Tủy Đan' : 'Độ Kiếp Phù',
            age: 0,
            kind: ck,
            amount: 1,
          });
        }
      }

      // Drop magnetic glowing orbs for Tu Vi & Linh Thạch
      const tuViOrbs = isBossType ? 5 : 2;
      const perOrb = Math.max(1, Math.round(e.tuViReward / tuViOrbs));
      for (let i = 0; i < tuViOrbs; i++) {
        const ang = (Math.PI * 2 * i) / tuViOrbs + Math.random() * 0.4;
        const spd = 45 + Math.random() * 55;
        this.pickupOrbs.push({ x: e.x, y: e.y - 8, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, kind: 'tuvi', amount: perOrb, age: 0 });
      }
      this.pickupOrbs.push({ x: e.x, y: e.y - 8, vx: (Math.random() - 0.5) * 75, vy: (Math.random() - 0.5) * 75, kind: 'stone', amount: finalStoneReward, age: 0 });

      this.save.quests = advanceQuestProgress(this.save.quests, isBossType ? 'kill_boss' : 'kill_any', 1);
      this.save.storyQuests = advanceStoryEvent(this.save.storyQuests, 'kill_any', { amount: 1 });
      checkAchievementUnlocks(this.save);
      this.persistCurrentState();
      this.pushHud();
    }
  }

  private gainTuVi(amount: number, sourceLabel?: string) {
    const finalAmt = this.tuViBuffTimer > 0 ? amount * 2 : amount;
    const r = getRealm(this.save.realmIndex);
    this.save.tuVi = Math.min(r.requiredTuVi, this.save.tuVi + finalAmt);
    this.floatingTexts.push({
      x: this.px + (Math.random() - 0.5) * 20,
      y: this.py - 46,
      vy: -34,
      text: `+${finalAmt} tu vi`,
      color: '#fde047',
      size: 11,
      life: 0,
      maxLife: 0.95,
    });
    if (
      this.save.tuVi >= r.requiredTuVi &&
      sourceLabel &&
      canBreakthrough(this.save.realmIndex, this.save.tuVi, 0, this.save.ascensionLevel ?? 0)
    ) {
      this.showToast('Tu Vi đạt 100%! Về Trận Pháp Thái Cực bấm [B] độ kiếp!');
    }
  }

  private hurtPlayer(amount: number, isTribulationBolt = false) {
    if (!isTribulationBolt && this.invulnTimer > 0) return;
    if (this.battlefieldState?.active && this.battlefieldState.respawnTimer > 0) return;
    // Tán Tu ultimate dodge window (35%)
    if (!isTribulationBolt && this.tanTuDodgeTimer > 0 && Math.random() < 0.35) {
      this.floatingTexts.push({
        x: this.px,
        y: this.py - 40,
        vy: -38,
        text: 'NÉ TRÁNH!',
        color: '#38bdf8',
        size: 13,
        life: 0,
        maxLife: 0.72,
      });
      return;
    }

    const stats = this.getEffectiveStats();
    let dmg = isTribulationBolt ? Math.max(4, Math.round(amount)) : Math.max(3, Math.round(amount - stats.def * 0.45));
    dmg = Math.round(dmg * stats.damageTakenMult * (this.kimCuongTimer > 0 ? 0.5 : 1));
    dmg = Math.max(1, dmg);

    // Kim Cang Hộ Phù Shield absorb
    if (this.talismanShieldHp > 0) {
      const absorbed = Math.min(this.talismanShieldHp, dmg);
      this.talismanShieldHp -= absorbed;
      dmg -= absorbed;
      if (absorbed > 0) {
        this.floatingTexts.push({
          x: this.px + 12,
          y: this.py - 50,
          vy: -34,
          text: `Giáp -${absorbed}`,
          color: '#fde047',
          size: 11,
          life: 0,
          maxLife: 0.65,
        });
      }
      if (dmg <= 0) {
        this.pushHud();
        return;
      }
    }

    this.hp = Math.max(0, this.hp - dmg);
    this.hitFlash = 0.2;
    if (!isTribulationBolt) this.invulnTimer = 0.55;
    this.trauma = Math.min(1, this.trauma + (isTribulationBolt ? 0.35 : 0.2));
    this.floatingTexts.push({
      x: this.px,
      y: this.py - 36,
      vy: -42,
      text: `-${dmg}`,
      color: isTribulationBolt ? '#e879f9' : '#f87171',
      size: isTribulationBolt ? 15 : 13,
      life: 0,
      maxLife: 0.78,
    });

    // Luyện Thể 4pc reflect 20% melee damage back
    const ltSet = computeSectSetBonuses(this.save.equippedGear, this.save.sectPath ?? 'chinh_dao');
    if (!isTribulationBolt && this.save.sectPath === 'luyen_the' && ltSet.has4pc) {
      const reflect = Math.max(4, Math.round(dmg * 0.2));
      for (const e of this.enemies) {
        if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 95 + e.radius) {
          e.hp -= reflect;
          e.hitFlash = 0.1;
        }
      }
    }

    if (this.hp <= 0) {
      const meridians = computeMeridianBonuses(this.save.meridians?.unlockedNodes ?? []);
      if (
        !isTribulationBolt &&
        this.activeZoneMap !== 'arena' &&
        meridians.nirvanaRevive &&
        this.nirvanaReviveCd <= 0
      ) {
        this.nirvanaReviveCd = 120;
        this.hp = Math.round(stats.maxHp * 0.4);
        this.hpGhost = this.hp;
        this.invulnTimer = 2.0;
        this.skyEffects.push({ x: this.px, y: this.py, radius: 115, color: '#4ade80', timer: 0, duration: 0.7, kind: 'ring' });
        this.spawnBurst(this.px, this.py - 12, '#fde047', 28, 145);
        this.audio.playAchievement();
        this.showToast('NIẾT BÀN TRỌNG SINH! Hồi 40% HP & Bất tử 2s!');
        this.pushHud();
        return;
      }

      if (isTribulationBolt) {
        if (this.isPreviewTribulation) {
          this.hp = stats.maxHp;
          this.hpGhost = stats.maxHp;
          this.isTribulation = false;
          this.isPreviewTribulation = false;
          this.isMeditating = false;
          this.save.realmIndex = this.previewReturnRealm;
          this.pushHud();
          return;
        }
        // Breakthrough failure: NOT permanent death — 10% HP, -20% Tu Vi, 10s Tĩnh Dưỡng
        const fail = computeTribulationFailure(stats.maxHp, this.save.tuVi);
        this.hp = fail.hpAfter;
        this.hpGhost = fail.hpAfter;
        this.save.tuVi = fail.tuViAfter;
        this.restCooldown = fail.restSeconds;
        this.isTribulation = false;
        this.isMeditating = false;
        this.save.guardPillBuffPct = 0;
        this.tribulationBanner = 'Độ kiếp thất bại! Trọng thương (còn 10% HP, mất 20% Tu Vi) · Tĩnh Dưỡng 10s.';
        this.tribulationBannerTimer = 4.2;
        this.audio.playChime(false);
        this.persistCurrentState();
      } else if (this.activeZoneMap === 'arena') {
        this.finishArenaMatch(false);
      } else if (this.activeZoneMap === 'co_chien_truong' && this.battlefieldState?.active) {
        this.battlefieldState.respawnTimer = 5.0;
        this.hp = 0;
        this.showToast('Tử trận tại Cổ Chiến Trường! Hồi sinh tại doanh trại sau 5s...');
        this.audio.playChime(false);
      } else if (this.activeZoneMap === 'tien_khu' && this.extractionState?.active) {
        // Extraction fail: lose temporary loot bag, keep all equipped gear, return sect safely!
        this.extractionState = null;
        this.respawnToSect();
        this.showToast('Kiệt sức tại Tiên Khư! Mất Túi Chiến Lợi Phẩm, trang bị trên người vẫn an toàn!');
        this.audio.playChime(false);
      } else if (this.siegeState?.active) {
        this.siegeState.result = 'defeat';
        this.siegeState.endTimer = 2.6;
        this.audio.playChime(false);
        this.showToast('Trọng thương khi thủ thành! Đang rút về quảng trường...');
      } else if (this.towerState?.active) {
        this.retreatTower(true);
      } else if (this.bossRushState?.active) {
        this.bossRushState.result = 'defeat';
        this.audio.playChime(false);
      } else {
        this.phase = 'gameover';
        this.keys.clear();
        this.mouseDown = false;
        this.audio.playChime(false);
      }
      this.pushHud();
    }
  }

  private tryInteract() {
    this.audio.unlock();
    // Pick up nearest ground loot drop if within 72px and no priority modal target
    for (let i = this.groundDrops.length - 1; i >= 0; i--) {
      const gd = this.groundDrops[i];
      if (Math.hypot(gd.x - this.px, gd.y - this.py) <= 72) {
        const msg = applyDropToSave(this.save, gd);
        this.groundDrops.splice(i, 1);
        this.audio.playChime(true);
        this.showToast(`Nhặt: ${msg}`);
        this.persistCurrentState();
        this.pushHud();
        return;
      }
    }

    const target = this.interactTarget;
    if (!target) return;
    if (target.kind === 'npc') {
      this.openNpcDialogue(target.id, 'chat');
    } else if (target.kind === 'herb') {
      const h = this.mainMap.herbs.find((item) => item.id === target.id);
      if (h && !h.harvested) {
        h.harvested = true;
        h.respawnTimer = 28;
        this.save.bloodHerbs += 1;
        if (Math.random() < 0.35) this.save.bloodSeeds += 1;
        this.gainTuVi(8, 'Linh thảo');
        this.save.quests = advanceQuestProgress(this.save.quests, 'harvest_herb', 1);
        this.save.storyQuests = advanceStoryEvent(this.save.storyQuests, 'harvest_herb', { amount: 1 });
        this.recordDailyQuestEvent('craft_or_farm', 1);
        this.spawnBurst(h.x, h.y - 8, '#7ee081', 14, 70);
        this.audio.playHarvest();
        this.showToast(`Đã hái ${h.name} (+1 Huyết Linh Thảo)`);
        this.persistCurrentState();
      }
    } else if (target.kind === 'farm') {
      const plot = this.mainMap.farmPlots[target.index];
      if (!plot) return;
      if (plot.status === 'ready') {
        const isHeaven = plot.seedKind === 'heaven_herb';
        if (isHeaven) this.save.heavenHerbs += 1;
        else this.save.bloodHerbs += 1;
        plot.status = 'empty';
        plot.progress = 0;
        this.gainTuVi(isHeaven ? 24 : 12, 'Linh điền');
        this.save.quests = advanceQuestProgress(this.save.quests, 'harvest_herb', 1);
        this.save.storyQuests = advanceStoryEvent(this.save.storyQuests, 'harvest_herb', { amount: 1 });
        this.recordDailyQuestEvent('craft_or_farm', 1);
        this.spawnBurst(plot.x, plot.y - 10, isHeaven ? '#fde047' : '#7ee081', 16, 80);
        this.audio.playHarvest();
        this.showToast(isHeaven ? 'Thu hoạch +1 Thiên Linh Thảo!' : 'Thu hoạch +1 Huyết Linh Thảo!');
        this.persistCurrentState();
      } else if (plot.status === 'empty') {
        if (this.save.bloodSeeds > 0) this.plantSeed(plot.index, 'blood_herb');
        else if (this.save.heavenSeeds > 0) this.plantSeed(plot.index, 'heaven_herb');
        else this.showToast('Cần Hạt Giống (mua ở Dược Sư Bạch Liên hoặc đánh quái)');
      } else {
        this.showToast(`Linh thảo đang lớn (${Math.round(plot.progress * 100)}%)`);
      }
    } else if (target.kind === 'encounter') {
      if (this.randomEncounterState?.active) {
        this.randomEncounterState.opened = true;
        this.audio.playChime(true);
        this.callbacks.onOpenModal('encounter');
      }
    } else if (target.kind === 'prop') {
      const kind = target.interactable;
      if (kind === 'notice_board') this.callbacks.onOpenModal('notice_board');
      else if (kind === 'alchemy_furnace') this.callbacks.onOpenModal('alchemy');
      else if (kind === 'stele') {
        this.gainTuVi(6, 'Bia đá');
        this.spawnBurst(this.px, this.py - 16, '#7dd3fc', 12, 65);
        this.audio.playChime(true);
        this.showToast('Lĩnh ngộ Bia Đá Cổ Pháp (+6 Tu Vi)');
      } else if (kind === 'xianxu_portal') {
        this.teleportTo('tien_khu');
      } else if (kind === 'tran_yeu_tower') {
        this.enterTower();
      } else if (kind === 'forge_anvil') {
        this.callbacks.onOpenModal('forge');
      } else if (kind === 'fishing_dock') {
        this.startFishing();
      } else if (kind === 'sect_stele') {
        this.callbacks.onOpenModal('sect_manage');
      } else if (kind === 'talisman_desk') {
        this.callbacks.onOpenModal('talisman_craft');
      } else if (kind === 'shared_vault') {
        this.callbacks.onOpenModal('shared_stash');
      } else if (kind === 'pet_nest') {
        if (this.save.eggIncubator) {
          this.showToast(`Trứng Linh Thú đang ấp (${Math.ceil(this.save.eggIncubator.remaining)}s)...`);
        } else if ((this.save.petEggs ?? 0) > 0) {
          this.startEggIncubator();
        } else {
          this.callbacks.onOpenModal('character');
          this.showToast('Cần Trứng Linh Thú (mua Đấu Giá, Boss hoặc mốc 75% Đồ Giám)!');
        }
      } else if (kind === 'marriage_tree') {
        if (this.save.activeCompanion) {
          const st = this.save.companions?.[this.save.activeCompanion];
          if (st?.bonded) {
            this.toggleSongTu();
          } else {
            this.marryCompanion(this.save.activeCompanion);
          }
        } else {
          this.showToast('Hãy xuất chiến 1 Đạo Lữ trước khi đến Cây Đào Kết Duyên!');
        }
      } else if (kind === 'siege_tower_left') {
        this.activateSiegeTower('left');
      } else if (kind === 'siege_tower_right') {
        this.activateSiegeTower('right');
      } else if (kind === 'ancient_chest' && this.extractionState?.active) {
        if (!this.extractionState.channelPropId) {
          this.extractionState.channelPropId = target.propId;
          this.extractionState.channelProgress = 0;
          this.showToast('Đang mở Rương Cổ Bảo (1.5s)...');
        }
      }
    } else if (target.kind === 'formation') {
      this.startBreakthroughOrMeditate();
    }
    this.pushHud();
  }

  private rollNextWeather() {
    const pool: WeatherKind[] = ['Quang đãng', 'Hoa đào Phi Vũ', 'Mưa Linh Vũ', 'Tuyết Bay'];
    this.activeWeather = pool[Math.floor(Math.random() * pool.length)];
    this.weatherTimer = 110 + Math.random() * 70;
    this.audio.setWeatherRain(this.activeWeather === 'Mưa Linh Vũ');
    if (this.activeWeather === 'Mưa Linh Vũ' && this.rainDrops.length === 0) {
      this.rainDrops = Array.from({ length: 65 }, () => ({
        x: Math.random() * 1600,
        y: Math.random() * 960,
        len: 10 + Math.random() * 12,
      }));
    }
    if (this.sandParticles.length === 0) {
      this.sandParticles = Array.from({ length: 55 }, () => ({
        x: Math.random() * 1600,
        y: Math.random() * 960,
        vx: -240 - Math.random() * 120,
        vy: 30 + Math.random() * 40,
      }));
    }
  }

  private update(dt: number) {
    this.animTime += dt;
    this.fpsAccum += dt;
    this.fpsFrames += 1;
    if (this.fpsAccum >= 0.5) {
      this.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    // Gentle ambient world clock & dynamic weather cycle
    this.save.timeOfDay = (this.save.timeOfDay + dt * 0.035) % 24;
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.rollNextWeather();
    }
    this.audio.setWeatherRain(this.activeWeather === 'Mưa Linh Vũ' && this.activeZoneMap !== 'arena');

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastMessage = null;
    }
    if (this.tribulationBannerTimer > 0) {
      this.tribulationBannerTimer -= dt;
      if (this.tribulationBannerTimer <= 0 && !this.isTribulation && this.phenomenonTimer <= 0) {
        this.tribulationBanner = null;
      }
    }
    if (this.phenomenonTimer > 0) {
      this.phenomenonTimer -= dt;
      if (this.phenomenonTimer <= 0) this.tribulationBanner = null;
    }
    if (this.restCooldown > 0) {
      this.restCooldown = Math.max(0, this.restCooldown - dt);
    }

    // Petals / Snowfall / Rain / Sand ambient
    if (this.activeZoneMap === 'snow' || this.activeWeather === 'Tuyết Bay') {
      const dims = getMapDimensions(this.activeZoneMap);
      for (const f of this.snowFlakes) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.y > dims.height) { f.y = 0; f.x = Math.random() * dims.width; }
        if (f.x < 0) f.x = dims.width;
      }
    } else {
      for (const p of this.petals) {
        const mult = this.activeWeather === 'Hoa đào Phi Vũ' ? 1.8 : 1;
        p.x += p.vx * mult * dt;
        p.y += p.vy * mult * dt;
        if (p.y > WORLD_HEIGHT) { p.y = 0; p.x = Math.random() * WORLD_WIDTH; }
        if (p.x < 0) p.x = WORLD_WIDTH;
      }
    }
    if (this.activeWeather === 'Mưa Linh Vũ') {
      for (const r of this.rainDrops) {
        r.x -= 95 * dt;
        r.y += 420 * dt;
        if (r.y > this.vh + 20) { r.y = -20; r.x = Math.random() * this.vw; }
        if (r.x < -20) r.x = this.vw;
      }
    }
    if (this.activeZoneMap === 'sa_mac') {
      for (const s of this.sandParticles) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < -20) { s.x = this.vw + 20; s.y = Math.random() * this.vh; }
        if (s.y > this.vh + 20) s.y = 0;
      }
    }

    // Golden rain during Thiên Địa Dị Tượng
    if (this.phenomenonTimer > 0) {
      for (const g of this.goldenRain) {
        g.y += g.vy * dt;
        if (g.y > this.vh + 30) { g.y = -20; g.x = Math.random() * this.vw; }
      }
    }

    // Farm plots with Dược Viên Đường + Hoa đào Phi Vũ speed mult + Lv.3 auto-harvest
    const gardenLvl = this.save.sectBuildings?.herbGarden ?? 1;
    const farmMult = (1 + (gardenLvl - 1) * 0.15) * (this.activeWeather === 'Hoa đào Phi Vũ' ? 1.15 : 1);
    for (let i = 0; i < this.mainMap.farmPlots.length; i++) {
      let plot = advanceFarmPlot(this.mainMap.farmPlots[i], dt, farmMult);
      if (gardenLvl >= 3 && plot.status === 'ready') {
        if (plot.seedKind === 'heaven_herb') this.save.heavenHerbs += 1;
        else this.save.bloodHerbs += 1;
        plot = { ...plot, status: 'empty', progress: 0 };
      }
      this.mainMap.farmPlots[i] = plot;
    }

    // Pet egg incubator countdown
    if (this.save.eggIncubator) {
      this.save.eggIncubator.remaining -= dt;
      if (this.save.eggIncubator.remaining <= 0) {
        this.save.eggIncubator = null;
        if (!this.save.pets) {
          this.save.pets = {
            fire_dragon: { unlocked: false, stage: 1, xp: 0 },
            ice_cat: { unlocked: false, stage: 1, xp: 0 },
            thunder_bird: { unlocked: false, stage: 1, xp: 0 },
          };
        }
        const pool: PetKind[] = ['fire_dragon', 'ice_cat', 'thunder_bird'];
        const locked = pool.filter((k) => !this.save.pets![k].unlocked);
        const picked = (locked.length > 0 ? locked : pool)[Math.floor(Math.random() * (locked.length || pool.length))];
        this.save.pets[picked].unlocked = true;
        this.save.activePet = picked;
        this.syncCompanionAndPetEntities();
        this.audio.playAchievement();
        this.showToast(`Ấp nở thành công Linh Thú: ${PETS[picked].name}!`);
        this.persistCurrentState();
      }
    }

    // Auction live bidding tick (updates even while modal is open!)
    if (this.auctionState?.active && !this.auctionState.settled) {
      this.auctionState.timeRemaining -= dt;
      this.auctionState.npcTick -= dt;
      if (this.auctionState.npcTick <= 0 && this.auctionState.timeRemaining > 1) {
        this.auctionState.npcTick = 2.6 + Math.random() * 2.2;
        if (Math.random() < 0.72 && this.auctionState.currentBid < this.auctionState.item.startPrice * 2.6) {
          const npc = AUCTION_NPCS[Math.floor(Math.random() * AUCTION_NPCS.length)];
          const inc = Math.random() < 0.35 ? 25 : 15;
          this.auctionState.currentBid += inc;
          this.auctionState.highestBidder = npc.name;
          this.auctionState.playerIsHighest = false;
          this.auctionState.logs.unshift({
            bidder: npc.name,
            amount: this.auctionState.currentBid,
            quote: npc.quotes[Math.floor(Math.random() * npc.quotes.length)],
            isPlayer: false,
          });
          this.audio.playChime(false);
        }
      }
      if (this.auctionState.timeRemaining <= 0) {
        this.auctionState.timeRemaining = 0;
        this.auctionState.settled = true;
        this.audio.playGavel();
        if (this.auctionState.playerIsHighest && this.save.spiritStones >= this.auctionState.currentBid) {
          this.save.spiritStones -= this.auctionState.currentBid;
          this.auctionState.wonByPlayer = true;
          const it = this.auctionState.item;
          if (it.rewardKind === 'equip' && it.equip) {
            if (!this.save.bagGear) this.save.bagGear = [];
            this.save.bagGear.unshift(it.equip);
          } else if (it.rewardKind === 'gem' && it.gemKind) {
            if (!this.save.gems) this.save.gems = { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
            this.save.gems[it.gemKind] += 1;
          } else if (it.rewardKind === 'guard_pill') {
            this.save.guardPills += 1;
          } else if (it.rewardKind === 'pet_egg') {
            this.save.petEggs = (this.save.petEggs ?? 0) + 1;
          }
          this.showToast(`Đấu giá thành công: ${it.title}!`);
          this.persistCurrentState();
        } else {
          this.auctionState.wonByPlayer = false;
          this.showToast(`Phiên đấu giá kết thúc! ${this.auctionState.highestBidder} đã thắng.`);
        }
        this.pushHud();
      }
    }

    // Update music mood dynamically
    this.updateMusicMood();

    // Title screen scenic camera orbit over Tông Môn plaza
    if (this.phase === 'title') {
      this.camX = FORMATION_CENTER.x + Math.sin(this.animTime * 0.25) * 44;
      this.camY = FORMATION_CENTER.y - 42 + Math.cos(this.animTime * 0.2) * 18;
      return;
    }

    if (this.phase !== 'playing') return;

    // Teleport transition
    if (this.teleportTimer > 0) {
      this.teleportTimer -= dt;
      if (!this.teleportSwitched && this.teleportTimer <= 0.42 && this.teleportTargetZone) {
        const tp = TELEPORT_POINTS.find((t) => t.zone === this.teleportTargetZone)!;
        const mapKey = zoneIdToMapKey(tp.zone);
        this.switchToMap(mapKey);
        this.px = tp.x;
        this.py = tp.y;
        this.camX = tp.x;
        this.camY = tp.y;
        this.teleportSwitched = true;
        if (tp.zone === 'tien_khu') {
          for (const p of this.tienKhuMap.props) {
            if (p.kind === 'ancient_chest') p.chestOpened = false;
          }
          this.extractionState = {
            active: true,
            timeLeft: 180,
            chestsOpened: 0,
            totalChests: 6,
            extractProgress: 0,
            lootStones: 0,
            lootItems: [],
            channelPropId: null,
            channelProgress: 0,
          };
          this.showToast('Đã vào Bí Cảnh Tiên Khư! Mở Rương Cổ Bảo & tìm Trận Pháp Thoát Ly trong 3 phút!');
        } else {
          this.showToast(`Đã truyền tống tới ${tp.name}`);
        }
        this.persistCurrentState();
      }
      if (this.teleportTimer <= 0) this.teleportTargetZone = null;
      this.pushHud();
      return;
    }

    // Alchemy Khống Hỏa minigame oscillation
    if (this.alchemyMinigame?.active) {
      this.alchemyMinigame.heat += this.alchemyMinigame.dir * dt * 0.92;
      if (this.alchemyMinigame.heat >= 1) { this.alchemyMinigame.heat = 1; this.alchemyMinigame.dir = -1; }
      if (this.alchemyMinigame.heat <= 0) { this.alchemyMinigame.heat = 0; this.alchemyMinigame.dir = 1; }
      this.alchemyMinigame.remaining -= dt;
      if (this.alchemyMinigame.remaining <= 0) {
        this.finishAlchemy(this.alchemyMinigame.recipeId, evaluateAlchemyQuality(this.alchemyMinigame.heat));
      }
    }

    // Fishing minigame timing bar
    if (this.fishingState?.active) {
      if (this.fishingState.phase === 'casting') {
        this.fishingState.timer -= dt;
        if (this.fishingState.timer <= 0) {
          this.fishingState.phase = 'bite';
          this.fishingState.timer = 2.0;
          this.audio.playChime(true);
          this.showToast('CÁ CẮN CÂU! Bấm [Space] ngay!');
        }
      } else if (this.fishingState.phase === 'bite') {
        this.fishingState.timer -= dt;
        if (this.fishingState.timer <= 0) {
          this.fishingState = null;
          this.showToast('Quá chậm, cá đã bơi đi mất!');
        }
      } else if (this.fishingState.phase === 'reeling') {
        this.fishingState.cursor += this.fishingState.dir * dt * 1.45;
        if (this.fishingState.cursor >= 1) { this.fishingState.cursor = 1; this.fishingState.dir = -1; }
        if (this.fishingState.cursor <= 0) { this.fishingState.cursor = 0; this.fishingState.dir = 1; }
        this.fishingState.timer -= dt;
        if (this.fishingState.timer <= 0) {
          this.fishingState = null;
          this.showToast('Hết thời gian kéo cần!');
        }
      }
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      return;
    }

    this.elapsedTime += dt;
    this.autoSaveTimer += dt;
    if (this.autoSaveTimer >= 10) {
      this.autoSaveTimer = 0;
      this.persistCurrentState();
    }

    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.playerSlowTimer > 0) this.playerSlowTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.attackSpeedBuffTimer > 0) this.attackSpeedBuffTimer -= dt;
    if (this.rageBuffTimer > 0) this.rageBuffTimer = Math.max(0, this.rageBuffTimer - dt);
    if (this.tuViBuffTimer > 0) this.tuViBuffTimer = Math.max(0, this.tuViBuffTimer - dt);
    if (this.comboSkillCd > 0) this.comboSkillCd = Math.max(0, this.comboSkillCd - dt);
    if (this.sectSkillCooldown > 0) this.sectSkillCooldown = Math.max(0, this.sectSkillCooldown - dt);
    if (this.kimCuongTimer > 0) this.kimCuongTimer = Math.max(0, this.kimCuongTimer - dt);
    if (this.huyetMachTimer > 0) this.huyetMachTimer = Math.max(0, this.huyetMachTimer - dt);
    if (this.haoNhienTimer > 0) this.haoNhienTimer = Math.max(0, this.haoNhienTimer - dt);
    if (this.tanTuDodgeTimer > 0) this.tanTuDodgeTimer = Math.max(0, this.tanTuDodgeTimer - dt);
    if (this.formationCooldown > 0) this.formationCooldown = Math.max(0, this.formationCooldown - dt);
    if (this.talismanCooldown > 0) this.talismanCooldown = Math.max(0, this.talismanCooldown - dt);
    if (this.nirvanaReviveCd > 0) this.nirvanaReviveCd = Math.max(0, this.nirvanaReviveCd - dt);
    if (this.kuangZhanTimer > 0) this.kuangZhanTimer = Math.max(0, this.kuangZhanTimer - dt);
    if (this.encounterBuffTimer > 0) {
      this.encounterBuffTimer = Math.max(0, this.encounterBuffTimer - dt);
      if (this.encounterBuffTimer <= 0) this.encounterBuffLabel = null;
    }
    if (this.autoHealCd > 0) this.autoHealCd = Math.max(0, this.autoHealCd - dt);
    if (this.marriageCeremonyTimer > 0) {
      this.marriageCeremonyTimer -= dt;
      if (Math.random() < 0.65) {
        this.spawnBurst(this.px + (Math.random() - 0.5) * 90, this.py - 30, '#f472b6', 2, 48);
      }
    }
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.2);
    this.trauma = Math.max(0, this.trauma - dt * 1.45);
    for (let i = 0; i < 4; i++) {
      if (this.skillCooldowns[i] > 0) this.skillCooldowns[i] = Math.max(0, this.skillCooldowns[i] - dt);
    }

    const effStats = this.getEffectiveStats();
    const rainMpMult = this.activeWeather === 'Mưa Linh Vũ' ? 1.15 : 1;
    const daoMpMult = 1 + getDaoTamTier(this.save.daoTam ?? 0).mpRegenBonusPct / 100;
    this.mp = Math.min(effStats.maxMp, this.mp + dt * (5.2 + effStats.mpRegenBonus) * rainMpMult * effStats.mpRegenMult * daoMpMult);
    this.hpGhost += (this.hp - this.hpGhost) * Math.min(1, dt * 4.5);

    // Desert Oasis healing (+5% HP/MP per sec)
    if (this.activeZoneMap === 'sa_mac' && Math.hypot(this.px - SA_MAC_OASIS_CENTER.x, this.py - SA_MAC_OASIS_CENTER.y) <= 135) {
      this.hp = Math.min(effStats.maxHp, this.hp + effStats.maxHp * 0.05 * dt);
      this.mp = Math.min(effStats.maxMp, this.mp + effStats.maxMp * 0.05 * dt);
    }

    // Equipped Pháp Bảo auto attack bolt every 3s
    const artifact = this.save.equippedGear?.artifact;
    if (artifact && this.activeZoneMap !== 'arena') {
      this.artifactAtkCd -= dt;
      if (this.artifactAtkCd <= 0) {
        let nearest: EnemyEntity | null = null;
        let bestD = 260;
        for (const e of this.enemies) {
          if (e.dead || e.state === 'ko') continue;
          const d = Math.hypot(e.x - this.px, e.y - this.py);
          if (d < bestD) { bestD = d; nearest = e; }
        }
        if (nearest) {
          this.artifactAtkCd = artifact.artifactKind === 'sand_gourd' ? 2.4 : 3.2;
          const a = Math.atan2(nearest.y - (this.py - 12), nearest.x - this.px);
          this.projectiles.push({
            x: this.px,
            y: this.py - 22,
            vx: Math.cos(a) * 340,
            vy: Math.sin(a) * 340,
            radius: 9,
            color: artifact.artifactKind === 'sand_gourd' ? '#facc15' : artifact.artifactKind === 'ice_orb' ? '#38bdf8' : '#fde047',
            damage: 0.72,
            fromPlayer: true,
            pierce: 1,
            life: 0.9,
            hitIds: new Set(),
            kind: 'orb',
            slowDuration: artifact.artifactKind === 'ice_orb' ? 1.5 : undefined,
          });
        } else {
          this.artifactAtkCd = 0.5;
        }
      }
    }

    // Tribulation state machine
    if (this.isTribulation) {
      this.updateTribulation(dt);
    } else if (this.isMeditating) {
      this.meditateTick += dt;
      const inFormation =
        this.activeZoneMap === 'main' && Math.hypot(this.px - FORMATION_CENTER.x, this.py - FORMATION_CENTER.y) <= FORMATION_RADIUS;
      const songTuMult = this.songTuActive ? 0.8 : 1;
      if (this.meditateTick >= (inFormation ? 0.65 : 1.15) * songTuMult) {
        this.meditateTick = 0;
        this.gainTuVi(inFormation ? 3 : 1);
      }
      this.mp = Math.min(effStats.maxMp, this.mp + dt * 8);
      if (Math.random() < 0.35) {
        const ang = Math.random() * Math.PI * 2;
        this.particles.push({
          x: this.px + Math.cos(ang) * 58,
          y: this.py + Math.sin(ang) * 40,
          vx: -Math.cos(ang) * 65,
          vy: -Math.sin(ang) * 50,
          size: 3,
          color: this.songTuActive ? '#f472b6' : Math.random() < 0.5 ? '#6be0c2' : '#f2d06b',
          life: 0,
          maxLife: 0.72,
        });
      }
    }

    // Player movement (Keyboard + Virtual Joystick)
    let ix = this.virtualMoveX;
    let iy = this.virtualMoveY;
    const lockMovement =
      this.isTribulation ||
      Boolean(this.alchemyMinigame?.active) ||
      Boolean(this.fishingState?.active) ||
      this.photoMode ||
      Boolean(this.battlefieldState?.active && this.battlefieldState.respawnTimer > 0);
    if (!lockMovement) {
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;
    }

    const sectObj = SECTS[this.save.sectPath ?? 'chinh_dao'];
    if (Math.abs(ix) > 0.05 || Math.abs(iy) > 0.05) {
      this.isMeditating = false;
      this.songTuActive = false;
      if (this.autoBattle) {
        this.manualMoveHoldTimer += dt;
        if (this.manualMoveHoldTimer > 1.0) {
          this.autoBattle = false;
          this.manualMoveHoldTimer = 0;
          this.showToast('Đã nhường điều khiển — Tắt Tự Động Chiến Đấu');
        }
      }
      const len = Math.max(1, Math.hypot(ix, iy));
      ix /= len;
      iy /= len;
      const stormPenalty =
        this.activeZoneMap === 'sa_mac' && !this.isFlying && this.save.activeMount !== 'golden_gourd' && !sectObj.weatherSlowImmune
          ? 0.85
          : 1;
      const slowMult = this.playerSlowTimer > 0 && !sectObj.weatherSlowImmune ? 0.62 : 1;
      const baseSpeed = (148 + effStats.speedBonusPct) * slowMult * stormPenalty;
      const speed = this.isFlying
        ? baseSpeed * 1.78
        : baseSpeed * computeMountSpeedMult(this.save.activeMount);
      const prevX = this.px;
      const prevY = this.py;
      this.tryMovePlayer((ix * speed + this.pvx) * dt, (iy * speed + this.pvy) * dt);
      if (Math.abs(ix) > 0.08) this.pFacing = ix > 0 ? 1 : -1;
      this.pWalkDist += Math.hypot(this.px - prevX, this.py - prevY);
      if (this.isFlying && Math.random() < 0.65) {
        this.spawnBurst(this.px, this.py + 8, this.save.realmIndex >= 3 ? '#fde047' : '#6be0c2', 1, 22);
      } else if (this.save.activeMount === 'fox' && Math.random() < 0.4) {
        this.spawnBurst(this.px, this.py + 6, '#f9a8d4', 1, 18);
      } else if (this.save.activeMount === 'crane' && Math.random() < 0.5) {
        this.spawnBurst(this.px, this.py + 4, '#bae6fd', 1, 22);
      } else if (this.save.activeMount === 'golden_gourd' && Math.random() < 0.55) {
        this.spawnBurst(this.px, this.py + 6, '#facc15', 1, 20);
      }
    } else {
      this.manualMoveHoldTimer = 0;
      if (Math.abs(this.pvx) > 1 || Math.abs(this.pvy) > 1) {
        this.tryMovePlayer(this.pvx * dt, this.pvy * dt);
      }
    }

    // Meridian bd_3: Idle / flying regenerates 1% HP every 2s
    const meridians = computeMeridianBonuses(this.save.meridians?.unlockedNodes ?? []);
    if (meridians.idleRegen && (Math.hypot(ix, iy) < 0.05 || this.isFlying) && this.hp > 0 && this.hp < effStats.maxHp) {
      this.idleRegenTick += dt;
      if (this.idleRegenTick >= 2.0) {
        this.idleRegenTick = 0;
        this.hp = Math.min(effStats.maxHp, this.hp + Math.max(1, Math.round(effStats.maxHp * 0.01)));
      }
    } else {
      this.idleRegenTick = 0;
    }

    this.pvx *= Math.exp(-10 * dt);
    this.pvy *= Math.exp(-10 * dt);

    if (this.mouseDown && !lockMovement) {
      this.performBasicAttack(true);
    }

    // Companion & Pet AI + Auto-Loot
    this.updateCompanionAndPet(dt);

    // Lượt 26-35 updates: Formation, Random Encounter, Battlefield 5v5, Auto-Battle
    this.updateFormation(dt);
    this.updateRandomEncounter(dt);
    if (this.activeZoneMap === 'co_chien_truong' && this.battlefieldState?.active) {
      this.updateBattlefield(dt);
    }
    if (this.autoBattle) {
      this.updateAutoBattle(dt);
    }

    // Lượt 37-40: Online Broadcast, Co-op lerp/sync, Guild Boss timer, PvP Duel timer
    if (this.announcementTimer > 0) {
      this.announcementTimer -= dt;
      if (this.announcementTimer <= 0) {
        this.activeAnnouncement = null;
      }
    }
    if (coopService.getRoomCode()) {
      const r = getRealm(this.save.realmIndex);
      coopService.syncSelfState({
        uid: this.authUser?.uid ?? 'guest',
        name: this.save.playerName,
        sectPath: this.save.sectPath ?? 'chinh_dao',
        realmLabel: r.name,
        weapon: this.save.primaryWeapon ?? this.save.weapon,
        mapId: this.activeZoneMap,
        x: this.px,
        y: this.py,
        dir: this.pFacing,
        hp: this.hp,
        maxHp: this.getEffectiveStats().maxHp,
        isFlying: this.isFlying,
        mount: this.save.activeMount,
        guildTag: this.save.guildName ?? undefined,
      });
      coopService.updateOfflineAiMembers(dt, this.px, this.py, this.activeZoneMap, this.isFlying);
      coopService.stepRemoteLerp(dt);
    }
    if (this.guildBossState?.active) {
      this.guildBossState.timeLeft -= dt;
      if (this.guildBossState.timeLeft <= 0) {
        this.guildBossState.active = false;
        this.guildBossState.result = 'ended';
        this.showToast(`Hết giờ khiêu chiến! Sát thương đóng góp: +${this.guildBossState.damageDealtThisRun}.`);
        this.teleportTo('tong_mon');
      }
    }
    if (this.pvpDuelState?.active) {
      if (this.pvpDuelState.phase === 'countdown') {
        this.pvpDuelState.countdown -= dt;
        if (this.pvpDuelState.countdown <= 0) {
          this.pvpDuelState.phase = 'fighting';
          this.audio.playBattleHorn();
        }
      } else if (this.pvpDuelState.phase === 'fighting') {
        this.pvpDuelState.timer -= dt;
        if (this.pvpDuelState.timer <= 0) {
          const myPct = this.hp / Math.max(1, this.getEffectiveStats().maxHp);
          const oppPct = this.pvpDuelState.opponentHp / Math.max(1, this.pvpDuelState.opponentMaxHp);
          this.pvpDuelState.phase = 'result';
          if (myPct >= oppPct) {
            this.pvpPlayerScore += 1;
            this.pvpDuelState.winnerName = this.save.playerName;
          } else {
            this.pvpOppScore += 1;
            this.pvpDuelState.winnerName = this.pvpDuelState.opponentName;
          }
          this.pvpDuelState.playerScore = this.pvpPlayerScore;
          this.pvpDuelState.opponentScore = this.pvpOppScore;
          this.audio.playChime(true);
        }
      }
    }

    // Extraction, Siege, Tower & Boss Rush active states
    if (this.activeZoneMap === 'tien_khu' && this.extractionState?.active) {
      this.updateExtraction(dt);
    }
    if (this.siegeState?.active) {
      this.updateSiege(dt);
    }
    if (this.towerState?.active) {
      this.updateTower(dt);
    }
    if (this.bossRushState?.active) {
      if (this.bossRushState.result === 'fighting') {
        this.bossRushState.elapsedSec += dt;
      }
    }

    // Orbit swords (Bát Quái Kiếm Trận)
    if (this.orbitTimer > 0) {
      this.orbitTimer -= dt;
      this.orbitHitCooldown -= dt;
      if (this.orbitHitCooldown <= 0) {
        let hitAny = false;
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) <= 84 + e.radius) {
            this.damageEnemy(e, 0.72, false);
            hitAny = true;
          }
        }
        this.orbitHitCooldown = hitAny ? 0.34 : 0.08;
      }
    }

    // Rain / Ngũ Hành Đại Trận zones
    for (let i = this.rainZones.length - 1; i >= 0; i--) {
      const rz = this.rainZones[i];
      rz.timer += dt;
      rz.tickTimer -= dt;
      if (rz.tickTimer <= 0) {
        rz.tickTimer = rz.kind === 'wuxing_array' ? 0.55 : 0.38;
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - rz.x, e.y - rz.y) <= rz.radius + e.radius) {
            if (rz.kind === 'wuxing_array') e.slowTimer = Math.max(e.slowTimer, 1.0);
            this.damageEnemy(e, rz.kind === 'wuxing_array' ? 0.92 : 0.78, false);
          }
        }
      }
      if (rz.timer >= rz.duration) this.rainZones.splice(i, 1);
    }

    // Pickup orbs
    for (let i = this.pickupOrbs.length - 1; i >= 0; i--) {
      const orb = this.pickupOrbs[i];
      orb.age += dt;
      const dx = this.px - orb.x;
      const dy = this.py - 10 - orb.y;
      const dist = Math.hypot(dx, dy);
      if (orb.age > 0.25) {
        const pull = 280 + orb.age * 170;
        orb.vx += (dx / Math.max(1, dist)) * pull * dt * 4;
        orb.vy += (dy / Math.max(1, dist)) * pull * dt * 4;
        const sp = Math.hypot(orb.vx, orb.vy);
        if (sp > 330) { orb.vx = (orb.vx / sp) * 330; orb.vy = (orb.vy / sp) * 330; }
      } else {
        orb.vx *= Math.exp(-4 * dt);
        orb.vy *= Math.exp(-4 * dt);
      }
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      if (dist < 22 || orb.age > 6.5) {
        if (orb.kind === 'tuvi') this.gainTuVi(orb.amount, 'Linh Khí');
        else if (orb.kind === 'stone') {
          this.save.spiritStones += orb.amount;
          this.floatingTexts.push({ x: this.px, y: this.py - 56, vy: -30, text: `+${orb.amount} Thạch`, color: '#7dd3fc', size: 11, life: 0, maxLife: 0.85 });
        } else if (orb.kind === 'pearl') {
          this.save.dragonPearls += orb.amount;
          this.floatingTexts.push({ x: this.px, y: this.py - 64, vy: -30, text: '+1 Long Châu!', color: '#fde047', size: 13, life: 0, maxLife: 1.2 });
        } else if (orb.kind === 'heaven_seed') {
          this.save.heavenSeeds += orb.amount;
          this.floatingTexts.push({ x: this.px, y: this.py - 72, vy: -30, text: '+1 Hạt Thiên Linh', color: '#fde047', size: 12, life: 0, maxLife: 1.2 });
        } else if (orb.kind === 'blood_seed') {
          this.save.bloodSeeds += orb.amount;
          this.floatingTexts.push({ x: this.px, y: this.py - 60, vy: -30, text: '+1 Hạt Huyết Linh', color: '#4ade80', size: 11, life: 0, maxLife: 1.0 });
        } else if (orb.kind === 'ice_crystal') {
          this.save.iceCrystals += orb.amount;
          this.floatingTexts.push({ x: this.px, y: this.py - 60, vy: -30, text: '+1 Hàn Băng Tinh', color: '#7dd3fc', size: 12, life: 0, maxLife: 1.0 });
        }
        this.pickupOrbs.splice(i, 1);
      }
    }

    // Ground Loot Drops auto-age & Pet / proximity pickup
    for (let i = this.groundDrops.length - 1; i >= 0; i--) {
      const gd = this.groundDrops[i];
      gd.age += dt;
      if (Math.hypot(gd.x - this.px, gd.y - this.py) < 26) {
        const msg = applyDropToSave(this.save, gd);
        this.audio.playLootPing(gd.rarity);
        this.showToast(`Nhặt: ${msg}`);
        this.groundDrops.splice(i, 1);
        this.persistCurrentState();
      }
    }

    // Herb respawns on main map
    for (const h of this.mainMap.herbs) {
      if (h.harvested) {
        h.respawnTimer -= dt;
        if (h.respawnTimer <= 0) h.harvested = false;
      }
    }

    if (this.activeZoneMap === 'arena') {
      this.updateArena(dt);
    } else {
      this.updateEnemies(dt);
    }
    this.updateProjectiles(dt);
    this.updateVfx(dt);
    this.updateInteractTarget();

    // Smooth camera clamp for any of the 7 zones
    const dims = getMapDimensions(this.activeZoneMap);
    const targetCamX = this.activeZoneMap === 'arena' ? ARENA_CENTER.x : this.px;
    const targetCamY = this.activeZoneMap === 'arena' ? ARENA_CENTER.y : this.py;
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 8);
    this.camY += (targetCamY - this.camY) * Math.min(1, dt * 8);
    const halfW = Math.min(this.vw / 2, dims.width / 2);
    const halfH = Math.min(this.vh / 2, dims.height / 2);
    this.camX = Math.max(halfW, Math.min(dims.width - halfW, this.camX));
    this.camY = Math.max(halfH, Math.min(dims.height - halfH, this.camY));

    this.hudTimer += dt;
    if (this.hudTimer >= 0.1) {
      this.hudTimer = 0;
      this.pushHud();
      this.renderMinimap();
    }
  }

  private updateCompanionAndPet(dt: number) {
    // Companion hidden in 1v1 Arena
    if (this.companionState && this.activeZoneMap !== 'arena') {
      const comp = this.companionState;
      const compSave = this.save.companions?.[comp.id];
      const lvl = compSave?.level ?? 1;
      if (comp.bubbleTimer > 0) comp.bubbleTimer -= dt;
      if (comp.restingTimer > 0) {
        comp.restingTimer -= dt;
        if (comp.restingTimer <= 0) {
          comp.hp = comp.maxHp;
          comp.bubbleText = 'Ta đã hồi phục!';
          comp.bubbleTimer = 2.0;
        }
      } else {
        const tx = this.px - this.pFacing * 44;
        const ty = this.py + 14;
        const dx = tx - comp.x;
        const dy = ty - comp.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          const spd = Math.min(220, 120 + dist * 0.7);
          comp.x += (dx / dist) * spd * dt;
          comp.y += (dy / dist) * spd * dt;
          comp.facing = dx >= 0 ? 1 : -1;
        }
        comp.actionCd -= dt;
        if (comp.actionCd <= 0) {
          const stats = this.getEffectiveStats();
          if (comp.id === 'tieu_linh_nhi') {
            if (this.hp < stats.maxHp * 0.55) {
              comp.actionCd = Math.max(3.5, 6 - lvl * 0.4);
              const healAmt = Math.round(stats.maxHp * (0.14 + lvl * 0.02));
              this.hp = Math.min(stats.maxHp, this.hp + healAmt);
              this.playerSlowTimer = 0;
              this.spawnBurst(this.px, this.py - 12, '#4ade80', 14, 85);
              comp.bubbleText = 'Thanh Liên Trị Liệu!';
              comp.bubbleTimer = 1.8;
            } else {
              comp.actionCd = 1.0;
            }
          } else {
            let nearest: EnemyEntity | null = null;
            let bestD = comp.id === 'lanh_nguyet' ? 270 : 140;
            for (const e of this.enemies) {
              if (e.dead || e.state === 'ko') continue;
              const d = Math.hypot(e.x - comp.x, e.y - comp.y);
              if (d < bestD) { bestD = d; nearest = e; }
            }
            if (nearest) {
              comp.actionCd = comp.id === 'lanh_nguyet' ? 1.45 : 2.8;
              const swordMult = 1 + (this.save.sectBuildings?.swordPavilion ?? 0) * 0.05;
              if (comp.id === 'thiet_nguu') {
                nearest.slowTimer = Math.max(nearest.slowTimer, 1.5);
                this.skyEffects.push({ x: nearest.x, y: nearest.y, radius: 68, color: '#fb923c', timer: 0, duration: 0.45, kind: 'ring' });
                this.damageEnemy(nearest, (0.75 + lvl * 0.14) * swordMult, false);
                comp.bubbleText = 'Trấn Sơn Giậm!';
                comp.bubbleTimer = 1.5;
              } else {
                const a = Math.atan2(nearest.y - comp.y, nearest.x - comp.x);
                this.projectiles.push({
                  x: comp.x,
                  y: comp.y - 14,
                  vx: Math.cos(a) * 390,
                  vy: Math.sin(a) * 390,
                  radius: 11,
                  color: '#38bdf8',
                  damage: (0.82 + lvl * 0.16) * swordMult,
                  fromPlayer: true,
                  pierce: 2,
                  life: 0.85,
                  hitIds: new Set(),
                  kind: 'wave',
                });
              }
            } else {
              comp.actionCd = 0.6;
            }
          }
        }
      }
    }

    // Pet following & Auto-Looting ground drops & orbs!
    if (this.petState && this.activeZoneMap !== 'arena') {
      const pet = this.petState;
      let targetX = this.px + this.pFacing * 36;
      let targetY = this.py + 12;
      if (this.groundDrops.length > 0) {
        const gd = this.groundDrops[0];
        targetX = gd.x;
        targetY = gd.y;
        if (Math.hypot(gd.x - pet.x, gd.y - pet.y) < 26) {
          const msg = applyDropToSave(this.save, gd);
          this.audio.playLootPing(gd.rarity);
          this.showToast(`Linh Thú nhặt: ${msg}`);
          this.groundDrops.splice(0, 1);
          this.persistCurrentState();
        }
      } else if (this.pickupOrbs.length > 0) {
        targetX = this.pickupOrbs[0].x;
        targetY = this.pickupOrbs[0].y;
      }
      const dx = targetX - pet.x;
      const dy = targetY - pet.y;
      const d = Math.hypot(dx, dy);
      if (d > 14) {
        const spd = 175 + pet.stage * 24;
        pet.x += (dx / d) * spd * dt;
        pet.y += (dy / d) * spd * dt;
        pet.facing = dx >= 0 ? 1 : -1;
      }
      // Pet stage 2+ skill assist
      if (pet.stage >= 2) {
        pet.skillCd -= dt;
        if (pet.skillCd <= 0) {
          const near = this.enemies.find((e) => !e.dead && e.state !== 'ko' && Math.hypot(e.x - pet.x, e.y - pet.y) <= 220);
          if (near) {
            pet.skillCd = pet.stage === 3 ? 3.5 : 5.0;
            this.damageEnemy(near, pet.stage === 3 ? 0.95 : 0.6, false);
            this.spawnBurst(near.x, near.y - 10, PETS[pet.kind].color, 10, 80);
          } else {
            pet.skillCd = 0.8;
          }
        }
      }
    }
  }

  private updateExtraction(dt: number) {
    const ex = this.extractionState;
    if (!ex || !ex.active) return;
    ex.timeLeft -= dt;
    if (ex.timeLeft <= 0) {
      this.extractionState = null;
      this.respawnToSect();
      this.showToast('Hết giờ tại Bí Cảnh Tiên Khư! Mất Túi Chiến Lợi Phẩm.');
      return;
    }

    // Channeling ancient chest (1.5s)
    if (ex.channelPropId) {
      const prop = this.tienKhuMap.props.find((p) => p.id === ex.channelPropId);
      if (!prop || prop.chestOpened || Math.hypot(prop.x - this.px, prop.y - this.py) > 85) {
        ex.channelPropId = null;
        ex.channelProgress = 0;
      } else {
        ex.channelProgress += dt;
        if (ex.channelProgress >= 1.5) {
          prop.chestOpened = true;
          ex.chestsOpened += 1;
          ex.channelPropId = null;
          ex.channelProgress = 0;
          const stones = 45 + Math.floor(Math.random() * 40);
          ex.lootStones += stones;
          const r = rollRarityForContext('chest');
          const eq = createEquipItem({ rarity: r });
          ex.lootItems.push({
            id: `chest_${Date.now()}_${Math.random()}`,
            x: prop.x,
            y: prop.y,
            rarity: r,
            label: `${eq.name} [${RARITIES[r].name}]`,
            age: 0,
            kind: 'equip',
            equip: eq,
            amount: 1,
          });
          this.audio.playLootPing(r);
          this.spawnBurst(prop.x, prop.y - 12, RARITIES[r].color, 20, 110);
          this.showToast(`Mở Rương Cổ Bảo: +${stones} Linh Thạch & ${eq.name}!`);
        }
      }
    }

    // Green extract circle (3s stand inside to extract!)
    const ec = this.tienKhuMap.props.find((p) => p.kind === 'extract_circle');
    if (ec && Math.hypot(this.px - ec.x, this.py - ec.y) <= 58) {
      ex.extractProgress += dt;
      if (ex.extractProgress >= 3.0) {
        this.save.spiritStones += ex.lootStones;
        for (const item of ex.lootItems) applyDropToSave(this.save, item);
        this.save.xianxuBestChests = Math.max(this.save.xianxuBestChests ?? 0, ex.chestsOpened);
        checkAchievementUnlocks(this.save);
        const summaryMsg = `Thoát ly thành công! +${ex.lootStones} Linh Thạch & ${ex.lootItems.length} Bảo Vật!`;
        this.extractionState = null;
        this.respawnToSect();
        this.audio.playAchievement();
        this.showToast(summaryMsg);
        this.persistCurrentState();
      }
    } else {
      ex.extractProgress = Math.max(0, ex.extractProgress - dt * 1.5);
    }
  }

  private updateSiege(dt: number) {
    const sg = this.siegeState;
    if (!sg || !sg.active) return;
    if (sg.leftTowerCd > 0) sg.leftTowerCd = Math.max(0, sg.leftTowerCd - dt);
    if (sg.rightTowerCd > 0) sg.rightTowerCd = Math.max(0, sg.rightTowerCd - dt);

    if (sg.result !== 'fighting') {
      sg.endTimer -= dt;
      if (sg.endTimer <= 0) {
        this.siegeState = null;
        this.respawnToSect();
      }
      return;
    }

    // Guard NPCs fighting alongside player
    for (const g of sg.guards) {
      g.atkCd -= dt;
      if (g.atkCd <= 0) {
        const target = sg.enemies.find((e) => !e.dead && e.state !== 'ko' && Math.hypot(e.x - g.x, e.y - g.y) <= 185);
        if (target) {
          g.atkCd = 1.3;
          g.facing = target.x >= g.x ? 1 : -1;
          const a = Math.atan2(target.y - g.y, target.x - g.x);
          this.projectiles.push({
            x: g.x,
            y: g.y - 14,
            vx: Math.cos(a) * 320,
            vy: Math.sin(a) * 320,
            radius: 7,
            color: '#6be0c2',
            damage: 0.72,
            fromPlayer: true,
            pierce: 1,
            life: 0.8,
            hitIds: new Set(),
            kind: 'wave',
          });
        }
      }
    }

    // Enemies hitting East Gate
    const gateX = 44 * TILE_SIZE;
    const gateY = 23 * TILE_SIZE;
    for (const e of sg.enemies) {
      if (e.dead || e.state === 'ko') continue;
      if (Math.hypot(e.x - gateX, e.y - gateY) <= 58 && e.attackCooldown <= 0) {
        e.attackCooldown = 1.5;
        sg.gateHp = Math.max(0, sg.gateHp - e.atk * 1.15);
        this.spawnBurst(gateX, gateY - 12, '#ef4444', 8, 60);
        if (sg.gateHp <= 0) {
          sg.result = 'defeat';
          sg.endTimer = 2.6;
          this.audio.playChime(false);
          this.showToast('Cổng Đông Tông Môn bị phá! Thủ thành thất bại!');
          return;
        }
      }
    }
  }

  private updateTower(dt: number) {
    const tw = this.towerState;
    if (!tw || !tw.active || tw.choosingBuff) return;
    if (tw.activeBuffs.some((b) => b.autoLightning)) {
      tw.lightningCd -= dt;
      if (tw.lightningCd <= 0) {
        tw.lightningCd = 4.0;
        const near = tw.enemies.find((e) => !e.dead && e.state !== 'ko');
        if (near) {
          this.skyEffects.push({ x: near.x, y: near.y, radius: 58, color: '#a78bfa', timer: 0, duration: 0.45, kind: 'lightning' });
          this.audio.playThunder();
          this.damageEnemy(near, 1.9, false);
        }
      }
    }
  }

  private updateFormation(dt: number) {
    if (!this.formationActive) return;
    const fm = this.formationActive;
    fm.remaining -= dt;
    fm.tickTimer -= dt;
    const effStats = this.getEffectiveStats();
    if (fm.tickTimer <= 0) {
      fm.tickTimer = fm.id === 'chu_tuoc' ? 0.5 : 1.0;
      if (fm.id === 'tu_linh' && Math.hypot(this.px - fm.x, this.py - fm.y) <= 145) {
        this.hp = Math.min(effStats.maxHp, this.hp + Math.round(effStats.maxHp * 0.08));
        this.mp = Math.min(effStats.maxMp, this.mp + Math.round(effStats.maxMp * 0.15));
        this.spawnBurst(this.px, this.py - 8, '#4ade80', 6, 45);
      } else if (fm.id === 'cuu_cung') {
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - fm.x, e.y - fm.y) <= 145 + e.radius) {
            e.slowTimer = Math.max(e.slowTimer, 1.2);
          }
        }
      } else if (fm.id === 'chu_tuoc') {
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - fm.x, e.y - fm.y) <= 145 + e.radius) {
            this.damageEnemy(e, 0.72, false);
          }
        }
      }
    }
    if (fm.remaining <= 0) {
      if (fm.id === 'chu_tuoc') {
        this.skyEffects.push({ x: fm.x, y: fm.y, radius: 155, color: '#f97316', timer: 0, duration: 0.7, kind: 'ring' });
        this.spawnBurst(fm.x, fm.y, '#fde047', 30, 165);
        this.audio.playThunder();
        for (const e of this.enemies) {
          if (!e.dead && e.state !== 'ko' && Math.hypot(e.x - fm.x, e.y - fm.y) <= 155 + e.radius) {
            this.damageEnemy(e, 2.8, true);
          }
        }
      }
      this.formationActive = null;
    }
  }

  private updateRandomEncounter(dt: number) {
    const allowed: ZoneMapKey[] = ['main', 'snow', 'sa_mac', 'dong_hai'];
    if (this.randomEncounterState?.active) {
      this.randomEncounterState.timeLeft -= dt;
      if (this.randomEncounterState.timeLeft <= 0) {
        this.randomEncounterState = null;
      }
      return;
    }
    if (!allowed.includes(this.activeZoneMap) || this.isTribulation || this.siegeState?.active) return;
    this.randomEncounterTimer -= dt;
    if (this.randomEncounterTimer <= 0) {
      this.randomEncounterTimer = 180 + Math.random() * 60;
      const pool: Array<{ kind: RandomEncounterKind; title: string; subtitle: string }> = [
        { kind: 'hermit', title: 'Kỳ Ngộ: Ẩn Sĩ Cao Nhân', subtitle: 'Vị lão giả bí ẩn đang ngồi thiền gần đây.' },
        { kind: 'meteor', title: 'Kỳ Ngộ: Vẫn Thạch Giáng Thế', subtitle: 'Một khối tinh thiết phát sáng vừa rơi xuống.' },
        { kind: 'merchant', title: 'Kỳ Ngộ: Hắc Thị Lãng Khách', subtitle: 'Thương nhân thần bí bán bảo vật quý hiếm.' },
        { kind: 'demon_stele', title: 'Kỳ Ngộ: Bia Đá Tâm Ma', subtitle: 'Tấm bia tỏa ra hắc khí thử thách Đạo Tâm.' },
      ];
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      const dims = getMapDimensions(this.activeZoneMap);
      const ex = Math.max(240, Math.min(dims.width - 240, this.px + (Math.random() < 0.5 ? -1 : 1) * (170 + Math.random() * 140)));
      const ey = Math.max(240, Math.min(dims.height - 240, this.py + (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 120)));
      this.randomEncounterState = {
        active: true,
        kind: chosen.kind,
        title: chosen.title,
        subtitle: chosen.subtitle,
        x: ex,
        y: ey,
        timeLeft: 90,
        opened: false,
        mapKey: this.activeZoneMap,
      };
      this.audio.playEncounterChime();
      this.showToast(`${chosen.title}! Xem dấu sao vàng nhấp nháy trên bản đồ nhỏ!`);
    }
  }

  private updateAutoBattle(dt: number) {
    const allowedZones: ZoneMapKey[] = ['main', 'snow', 'sa_mac', 'dong_hai'];
    if (!allowedZones.includes(this.activeZoneMap) || this.isTribulation || this.photoMode || this.modalOpen) {
      this.autoBattle = false;
      return;
    }
    const effStats = this.getEffectiveStats();
    // Auto-heal when HP < 40%
    if (this.hp < effStats.maxHp * 0.4 && this.save.healPills > 0 && this.autoHealCd <= 0) {
      this.autoHealCd = 3.0;
      this.usePill('heal_pill');
    }
    let nearest: EnemyEntity | null = null;
    let bestD = 520;
    for (const e of this.enemies) {
      if (e.dead || e.state === 'ko') continue;
      const d = Math.hypot(e.x - this.px, e.y - this.py);
      if (d < bestD) { bestD = d; nearest = e; }
    }
    if (!nearest) return;
    const dx = nearest.x - this.px;
    const dy = nearest.y - this.py;
    const ang = Math.atan2(dy, dx);
    const wDef = WEAPONS[this.save.weapon];
    const desiredDist = Math.max(48, wDef.range * 0.78);
    if (bestD > desiredDist + 24) {
      const spd = 148 + effStats.speedBonusPct;
      this.tryMovePlayer(Math.cos(ang) * spd * dt, Math.sin(ang) * spd * dt);
      this.pFacing = dx >= 0 ? 1 : -1;
    } else if (bestD < desiredDist - 42 && wDef.range > 120) {
      const spd = 128 + effStats.speedBonusPct;
      this.tryMovePlayer(-Math.cos(ang) * spd * dt, -Math.sin(ang) * spd * dt);
    }
    this.virtualAimAngle = ang;
    this.performBasicAttack(false);
    for (const sIdx of [0, 1, 2, 3] as const) {
      const sk = wDef.skills[sIdx];
      if (this.skillCooldowns[sIdx] <= 0 && this.mp >= sk.mpCost && bestD <= Math.max(180, wDef.range + 60)) {
        this.triggerSkill(sIdx);
        break;
      }
    }
    this.virtualAimAngle = null;
  }

  private updateBattlefield(dt: number) {
    const bf = this.battlefieldState;
    if (!bf || !bf.active) return;
    if (bf.result !== 'fighting') {
      return;
    }

    bf.timeLeft = Math.max(0, bf.timeLeft - dt);
    if (bf.respawnTimer > 0) {
      bf.respawnTimer -= dt;
      if (bf.respawnTimer <= 0) {
        const st = this.getEffectiveStats();
        this.px = 7 * TILE_SIZE + 16;
        this.py = 19 * TILE_SIZE + 16;
        this.hp = st.maxHp;
        this.hpGhost = st.maxHp;
        this.mp = st.maxMp;
        this.showToast('Đã hồi sinh tại doanh trại!');
      }
    }

    // Spawn battlefield boss at 75s left (midway)
    if (!bf.bossSpawned && bf.timeLeft <= 75) {
      bf.bossSpawned = true;
      bf.bossActive = true;
      const st = this.getEffectiveStats();
      this.enemies.push({
        id: 'bf_boss_center',
        archetype: 'battlefield_boss',
        name: 'Thượng Cổ Chiến Ma',
        realmLabel: 'Hóa Thần',
        level: 12,
        x: BATTLEFIELD_WIDTH / 2,
        y: BATTLEFIELD_HEIGHT / 2,
        spawnX: BATTLEFIELD_WIDTH / 2,
        spawnY: BATTLEFIELD_HEIGHT / 2,
        vx: 0,
        vy: 0,
        radius: 30,
        hp: Math.round(st.maxHp * 4.5),
        maxHp: Math.round(st.maxHp * 4.5),
        atk: 32,
        speed: 90,
        tuViReward: 150,
        stoneReward: 120,
        patrolAngle: 0,
        patrolTimer: 1,
        state: 'chase',
        stateTimer: 0,
        attackCooldown: 1.5,
        hitFlash: 0,
        slowTimer: 0,
        targetX: this.px,
        targetY: this.py,
        facing: -1,
        koTimer: 0,
        respawnDelay: 9999,
        dead: false,
      });
      this.audio.playBattleHorn();
      this.showToast('Thượng Cổ Chiến Ma xuất hiện tại Trung Tâm! (+250 điểm & Cuồng Chiến)');
    }

    // Update 3 flags capture progress
    for (const flag of bf.flags) {
      let allyCount = bf.respawnTimer <= 0 && Math.hypot(this.px - flag.x, this.py - flag.y) <= 92 ? 1.3 : 0;
      let enemyCount = 0;
      for (const b of bf.bots) {
        if (b.respawn > 0) continue;
        if (Math.hypot(b.x - flag.x, b.y - flag.y) <= 92) {
          if (b.team === 'ally') allyCount += 1;
          else enemyCount += 1;
        }
      }
      const delta = (allyCount - enemyCount) * dt * 0.34;
      if (delta !== 0) {
        flag.progress = Math.max(-1, Math.min(1, flag.progress + delta));
        if (flag.progress >= 1 && flag.owner !== 'ally') {
          flag.owner = 'ally';
          this.audio.playChime(true);
          this.showToast(`Phe ta đã chiếm giữ ${flag.label}!`);
        } else if (flag.progress <= -1 && flag.owner !== 'enemy') {
          flag.owner = 'enemy';
          this.audio.playChime(false);
          this.showToast(`Phe địch đã chiếm ${flag.label}!`);
        }
      }
    }

    // Score tick every 1.2s based on owned flags
    bf.scoreTick += dt;
    if (bf.scoreTick >= 1.2) {
      bf.scoreTick = 0;
      const allyFlags = bf.flags.filter((f) => f.owner === 'ally').length;
      const enemyFlags = bf.flags.filter((f) => f.owner === 'enemy').length;
      bf.allyScore = Math.min(1000, bf.allyScore + allyFlags * 18);
      bf.enemyScore = Math.min(1000, bf.enemyScore + enemyFlags * 18);
    }

    // Simple 5v5 AI bots movement & sect ultimates
    for (const b of bf.bots) {
      if (b.respawn > 0) {
        b.respawn -= dt;
        if (b.respawn <= 0) {
          b.hp = b.maxHp;
          b.x = b.team === 'ally' ? 7 * TILE_SIZE : BATTLEFIELD_WIDTH - 7 * TILE_SIZE;
          b.y = 19 * TILE_SIZE + (Math.random() - 0.5) * 180;
        }
        continue;
      }
      b.atkCd -= dt;
      b.ultCd -= dt;
      const enemyBot = bf.bots.find((o) => o.team !== b.team && o.respawn <= 0 && Math.hypot(o.x - b.x, o.y - b.y) <= 135);
      const canHitPlayer = b.team === 'enemy' && bf.respawnTimer <= 0 && Math.hypot(this.px - b.x, this.py - b.y) <= 120;
      if (enemyBot) {
        b.facing = enemyBot.x >= b.x ? 1 : -1;
        if (b.atkCd <= 0) {
          b.atkCd = 1.25;
          const mult = b.ultCd <= 0 ? 1.8 : 1;
          if (b.ultCd <= 0) {
            b.ultCd = 18;
            this.skyEffects.push({ x: b.x, y: b.y, radius: 52, color: SECTS[b.sectPath].primaryColor, timer: 0, duration: 0.45, kind: 'ring' });
          }
          enemyBot.hp -= b.atk * mult * 0.45;
          if (enemyBot.hp <= 0) {
            enemyBot.respawn = 5.0;
            if (b.team === 'ally') bf.allyScore = Math.min(1000, bf.allyScore + 25);
            else bf.enemyScore = Math.min(1000, bf.enemyScore + 25);
          }
        }
      } else if (canHitPlayer && b.atkCd <= 0) {
        b.atkCd = 1.5;
        b.facing = this.px >= b.x ? 1 : -1;
        this.hurtPlayer(b.atk * 0.4);
      } else {
        const fl = bf.flags.find((f) => f.id === b.targetFlag) ?? bf.flags[1];
        const dx = fl.x - b.x;
        const dy = fl.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d > 48) {
          b.x += (dx / d) * 108 * dt;
          b.y += (dy / d) * 108 * dt;
          b.facing = dx >= 0 ? 1 : -1;
        } else if (fl.owner === b.team) {
          const other = bf.flags.find((f) => f.owner !== b.team);
          if (other) b.targetFlag = other.id;
        }
      }
    }

    // End check
    if (bf.allyScore >= 1000 || bf.enemyScore >= 1000 || bf.timeLeft <= 0) {
      const won = bf.allyScore >= bf.enemyScore;
      bf.result = won ? 'victory' : 'defeat';
      const merit = won ? 200 : 80;
      bf.meritEarned = merit;
      this.save.meritPoints = (this.save.meritPoints ?? 0) + merit;
      this.recordDailyQuestEvent('boss_or_tower', 1);
      this.audio.playAchievement();
      this.showToast(won ? `CHIẾN THẮNG! +${merit} Công Huân!` : `KẾT THÚC! +${merit} Công Huân khích lệ!`);
      this.persistCurrentState();
      this.pushHud();
    }
  }

  private updateArena(dt: number) {
    // Update golden petal rain on champion victory
    for (const p of this.arenaGoldPetals) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > ARENA_WORLD_HEIGHT) {
        p.y = -12;
        p.x = Math.random() * ARENA_WORLD_WIDTH;
      }
    }

    if (this.arenaPhase === 'countdown') {
      this.arenaCountdownTimer -= dt;
      const ceilVal = Math.max(0, Math.ceil(this.arenaCountdownTimer));
      if (ceilVal < this.arenaCountdownLastSec && ceilVal >= 1) {
        this.arenaCountdownLastSec = ceilVal;
        this.audio.playCountdownDrum(false);
        this.pushHud();
      }
      if (this.arenaCountdownTimer <= 0) {
        this.arenaPhase = 'fighting';
        this.audio.playCountdownDrum(true);
        this.showToast('KHAI CHIẾN!');
        this.pushHud();
      }
      return;
    }

    if (this.arenaPhase === 'victory_round') {
      this.arenaEndTimer -= dt;
      if (this.arenaEndTimer <= 0) {
        this.exitArenaToSect(true);
      }
      return;
    }

    if (this.arenaPhase !== 'fighting' || !this.arenaOpponent || this.arenaOpponent.dead) return;

    this.arenaMatchTimer = Math.max(0, this.arenaMatchTimer - dt);
    if (this.arenaMatchTimer <= 0) {
      const r = getRealm(this.save.realmIndex);
      const pPct = this.hp / Math.max(1, r.maxHp);
      const oPct = this.arenaOpponent.hp / Math.max(1, this.arenaOpponent.maxHp);
      this.finishArenaMatch(pPct >= oPct);
      return;
    }

    const opp = this.arenaOpponent;
    if (opp.hitFlash > 0) opp.hitFlash -= dt;
    if (opp.slowTimer > 0) opp.slowTimer -= dt;

    const dx = this.px - opp.x;
    const dy = this.py - opp.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);
    opp.facing = dx >= 0 ? 1 : -1;

    const moveSpd = computeSlowedSpeed(opp.speed, opp.slowTimer);
    const w = opp.fighter.weapon;
    const isMelee = w === 'kiem' || w === 'dao' || w === 'quyen';
    const preferredMin = isMelee ? 48 : w === 'truong' || w === 'quat' ? 140 : 185;
    const preferredMax = isMelee ? 92 : w === 'truong' || w === 'quat' ? 215 : 265;

    // Weapon-archetype positioning AI
    if (dist > preferredMax) {
      opp.x += (dx / dist) * moveSpd * dt;
      opp.y += (dy / dist) * moveSpd * dt;
    } else if (dist < preferredMin && !isMelee) {
      opp.x -= (dx / dist) * moveSpd * 0.9 * dt;
      opp.y -= (dy / dist) * moveSpd * 0.9 * dt;
    } else {
      // Gentle strafe circle
      const strafeAng = ang + Math.PI / 2 * Math.sin(this.animTime * 1.4);
      opp.x += Math.cos(strafeAng) * moveSpd * 0.58 * dt;
      opp.y += Math.sin(strafeAng) * moveSpd * 0.58 * dt;
    }

    // Evasive dash dodge occasionally when player closes in
    this.arenaAiDashCd -= dt;
    if (this.arenaAiDashCd <= 0 && dist < 135) {
      this.arenaAiDashCd = 3.8 + Math.random() * 1.5;
      const side = Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2;
      opp.vx += Math.cos(ang + side) * 240;
      opp.vy += Math.sin(ang + side) * 240;
      this.spawnBurst(opp.x, opp.y - 10, opp.fighter.accent, 8, 80);
    }

    opp.x += opp.vx * dt;
    opp.y += opp.vy * dt;
    opp.vx *= Math.exp(-6 * dt);
    opp.vy *= Math.exp(-6 * dt);

    // Clamp opponent cleanly within Võ Đài raised platform
    opp.x = Math.max(ARENA_CENTER.x - ARENA_HALF_W + 24, Math.min(ARENA_CENTER.x + ARENA_HALF_W - 24, opp.x));
    opp.y = Math.max(ARENA_CENTER.y - ARENA_HALF_H + 24, Math.min(ARENA_CENTER.y + ARENA_HALF_H - 24, opp.y));

    // Basic attacks
    this.arenaAiAtkCd -= dt;
    if (this.arenaAiAtkCd <= 0) {
      if (isMelee && dist <= 94) {
        this.arenaAiAtkCd = w === 'quyen' ? 0.85 : w === 'dao' ? 1.18 : 1.05;
        this.slashArcs.push({ x: opp.x, y: opp.y - 12, angle: ang, radius: w === 'dao' ? 66 : 56, color: opp.fighter.accent, timer: 0, duration: 0.22 });
        if (dist <= 80) this.hurtPlayer(opp.atk * (w === 'dao' ? 1.02 : 0.9));
      } else if (!isMelee) {
        this.arenaAiAtkCd = w === 'cung' ? 1.15 : w === 'quat' ? 1.12 : 1.38;
        this.projectiles.push({
          x: opp.x + Math.cos(ang) * 16,
          y: opp.y - 12 + Math.sin(ang) * 16,
          vx: Math.cos(ang) * (w === 'cung' ? 305 : 245),
          vy: Math.sin(ang) * (w === 'cung' ? 305 : 245),
          radius: w === 'cung' ? 8 : 11,
          color: opp.fighter.accent,
          damage: opp.atk * 0.85,
          fromPlayer: false,
          pierce: 1,
          life: 1.6,
          hitIds: new Set(),
          kind: w === 'cung' ? 'arrow' : w === 'quat' ? 'wave' : 'frost',
          slowDuration: w === 'truong' ? 1.2 : undefined,
        });
      }
    }

    // Special Ngũ Hành pixel skill with 0.6s warning telegraph ring!
    this.arenaAiSkillCd -= dt;
    if (this.arenaAiSkillCd <= 0 && this.tournament) {
      const stats = computeArenaOpponentStats(this.tournament.tier, this.tournament.currentRound, opp.fighter);
      this.arenaAiSkillCd = stats.skillCooldown;
      const subKind: SkyEffect['subKind'] =
        w === 'kiem' || w === 'dao'
          ? 'giant_sword'
          : w === 'truong' || w === 'quat'
            ? (Math.random() < 0.5 ? 'ice_pillar' : 'lightning')
            : 'fire_burst';
      const count = opp.fighter.id === 'npc_diep_thanh_phong' ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const tx = i === 0 ? this.px : Math.max(ARENA_CENTER.x - ARENA_HALF_W + 48, Math.min(ARENA_CENTER.x + ARENA_HALF_W - 48, this.px + (Math.random() - 0.5) * 140));
        const ty = i === 0 ? this.py : Math.max(ARENA_CENTER.y - ARENA_HALF_H + 48, Math.min(ARENA_CENTER.y + ARENA_HALF_H - 48, this.py + (Math.random() - 0.5) * 100));
        this.skyEffects.push({
          x: tx,
          y: ty,
          radius: isMelee ? 64 : 58,
          color: opp.fighter.accent,
          timer: 0,
          duration: 1.05,
          kind: 'arena_telegraph',
          subKind,
          triggered: false,
          damage: opp.atk * 1.45,
        });
      }
      this.spawnBurst(opp.x, opp.y - 18, opp.fighter.accent, 14, 110);
    }
  }

  private updateTribulation(dt: number) {
    this.tribulationTimer += dt;
    const strikeInterval = this.tribulationDuration / this.tribulationTotal;
    const timeToNext = this.tribulationNextStrikeAt - this.tribulationTimer;
    this.tribulationRingProgress = Math.max(0, Math.min(1, 1 - timeToNext / strikeInterval));

    const realm = getRealm(this.save.realmIndex);
    const cfg = getTribulationConfig(realm.stage);

    if (Math.random() < 0.7) {
      const ang = this.animTime * 4 + Math.random() * Math.PI * 2;
      this.particles.push({
        x: this.px + Math.cos(ang) * 90,
        y: this.py + Math.sin(ang) * 60,
        vx: -Math.cos(ang) * 140,
        vy: -Math.sin(ang) * 95,
        size: 3,
        color: cfg.particleColors[Math.floor(Math.random() * cfg.particleColors.length)],
        life: 0,
        maxLife: 0.65,
      });
    }

    if (this.tribulationTimer >= this.tribulationNextStrikeAt && this.tribulationHits < this.tribulationTotal) {
      this.tribulationHits += 1;
      this.tribulationNextStrikeAt += strikeInterval;
      const stats = this.getEffectiveStats();
      const sect = SECTS[this.save.sectPath ?? 'chinh_dao'];
      const dmg = this.isPreviewTribulation
        ? 0
        : Math.round(
            computeTribulationStrikeDamage({
              maxHp: stats.maxHp,
              totalStrikes: this.tribulationTotal,
              guardBuffPct: this.save.guardPillBuffPct,
              parried: this.tribulationParried,
            }) * (sect.tribulationDmgMult ?? 1)
          );
      this.tribulationParried = false;

      this.skyEffects.push({ x: this.px, y: this.py - 10, radius: 64, color: cfg.boltOuterColor, timer: 0, duration: 0.45, kind: 'lightning' });
      this.flashColor = cfg.boltCoreColor;
      this.flashAlpha = 0.52;
      this.trauma = Math.min(1, this.trauma + 0.55);
      this.audio.playThunder();
      this.spawnBurst(this.px, this.py - 8, cfg.boltOuterColor, 20, 140);
      if (dmg > 0) {
        this.hurtPlayer(dmg, true);
        if (!this.isTribulation) return;
      }
    }

    if (this.tribulationTimer >= this.tribulationDuration && this.tribulationHits >= this.tribulationTotal) {
      if (this.isPreviewTribulation) {
        this.isTribulation = false;
        this.isPreviewTribulation = false;
        this.isMeditating = false;
        this.save.realmIndex = this.previewReturnRealm;
        this.tribulationBanner = 'Hoàn tất xem trước hiệu ứng Thiên Kiếp!';
        this.tribulationBannerTimer = 2.5;
        this.pushHud();
        return;
      }

      const outcome = applyBreakthrough(this.save.realmIndex, this.save.tuVi, this.save.ascensionLevel ?? 0);
      this.isTribulation = false;
      this.isMeditating = false;
      this.save.guardPillBuffPct = 0;
      if (outcome.success) {
        this.save.realmIndex = outcome.newRealmIndex;
        this.save.bestRealmIndex = Math.max(this.save.bestRealmIndex, outcome.newRealmIndex);
        this.save.tuVi = outcome.remainingTuVi;
        const newStats = this.getEffectiveStats();
        this.hp = newStats.maxHp;
        this.hpGhost = newStats.maxHp;
        this.mp = newStats.maxMp;
        this.phenomenonTimer = 8.0;
        this.tribulationBanner = `Thiên địa dị tượng! ${this.save.playerName} độ kiếp thành công, bước vào cảnh giới ${outcome.realmName}!`;
        this.tribulationBannerTimer = 8.0;
        this.flashColor = '#fef08a';
        this.flashAlpha = 0.72;
        this.spawnBurst(this.px, this.py - 16, '#fde047', 42, 185);
        this.audio.playChime(true);
        this.save.quests = advanceQuestProgress(this.save.quests, 'breakthrough', 1);
        this.save.storyQuests = advanceStoryEvent(this.save.storyQuests, 'reach_realm', { realmIndex: this.save.realmIndex });
        checkAchievementUnlocks(this.save);
        if (this.save.realmIndex >= 6 || (this.save.ascensionLevel ?? 0) > 0) {
          void socialService.broadcastAnnouncement(
            `Thiên địa dị tượng! Đạo hữu ${this.save.playerName} đã độ kiếp thành công bước vào cảnh giới ${outcome.realmName}!`,
            '#fde047'
          );
        }
        void socialService.submitLeaderboardScore(this.getSelfLeaderboardEntry());
        this.persistCurrentState();
      }
      this.pushHud();
    }
  }

  private updateMusicMood() {
    let target: MusicMood = 'calm';
    if (this.activeZoneMap === 'arena') target = 'arena';
    else if (this.isTribulation) target = 'tribulation';
    else if (this.phenomenonTimer > 0) target = 'phenomenon';
    else if (this.siegeState?.active) target = 'siege';
    else if (this.activeZoneMap === 'snow') target = 'snow';
    else if (this.activeZoneMap === 'tien_khu') target = 'tien_khu';
    else if (this.activeZoneMap === 'thien_ma_dien') target = 'thien_ma_dien';
    else if (this.activeZoneMap === 'thap_tran_yeu') target = 'tower';
    else if (this.activeZoneMap === 'sa_mac') target = 'sa_mac';
    else if (this.activeZoneMap === 'co_chien_truong') target = 'battlefield';
    else if (this.activeZoneMap === 'dong_hai') target = 'dong_hai';
    else {
      const boss = this.mainEnemies.find((e) => e.archetype === 'dragon_boss' && !e.dead);
      const inLair = boss && Math.hypot(this.px - DRAGON_LAIR_CENTER.x, this.py - DRAGON_LAIR_CENTER.y) <= DRAGON_LAIR_RADIUS;
      if (inLair) target = 'boss';
      else if (getZoneForWorldPos(this.px, 'tong_mon') === 'rung_yeu_thu') target = 'battle';
    }
    this.audio.setMood(target);
  }

  private updateEnemies(dt: number) {
    // Thiên Ma Đế Safe Zones & Black Lightning mechanic
    if (this.maDeSafeZoneActive) {
      this.maDeSafeZoneTimer -= dt;
      if (this.maDeSafeZoneTimer <= 0 && this.maDeBlackLightningLeft > 0) {
        this.maDeBlackLightningCd -= dt;
        if (this.maDeBlackLightningCd <= 0) {
          this.maDeBlackLightningCd = 0.45;
          this.maDeBlackLightningLeft -= 1;
          const inSafe = this.maDeSafeZones.some((z) => Math.hypot(this.px - z.x, this.py - z.y) <= z.radius);
          this.skyEffects.push({ x: this.px, y: this.py, radius: 55, color: '#9333ea', timer: 0, duration: 0.4, kind: 'lightning' });
          this.audio.playThunder();
          if (!inSafe) {
            this.hurtPlayer(48);
          } else {
            this.floatingTexts.push({ x: this.px, y: this.py - 46, vy: -30, text: 'MIỄN SÁT THƯƠNG!', color: '#f8fafc', size: 12, life: 0, maxLife: 0.7 });
          }
          if (this.maDeBlackLightningLeft <= 0) {
            this.maDeSafeZoneActive = false;
            this.maDeSafeZones = [];
          }
        }
      }
    }

    for (const e of this.enemies) {
      if (e.dead) {
        if (e.isSiegeUnit || e.isTowerElite || e.archetype === 'ma_de_clone' || this.bossRushState?.active) continue;
        e.respawnDelay -= dt;
        if (e.respawnDelay <= 0) {
          e.dead = false;
          e.state = 'patrol';
          e.hp = e.maxHp;
          e.x = e.spawnX;
          e.y = e.spawnY;
          e.slowTimer = 0;
          if (e.dragonSegments) {
            e.dragonSegments = e.dragonSegments.map((_, idx) => ({ x: e.x + idx * 14, y: e.y }));
          }
        }
        continue;
      }
      if (e.state === 'ko') {
        e.koTimer -= dt;
        if (e.koTimer <= 0) e.dead = true;
        continue;
      }

      if (e.phaseCutsceneTimer && e.phaseCutsceneTimer > 0) {
        e.phaseCutsceneTimer -= dt;
        continue;
      }

      // Scorpion burrow vanish/emerge
      if (e.burrowTimer && e.burrowTimer > 0) {
        e.burrowTimer -= dt;
        if (e.burrowTimer <= 0 && e.burrowTargetX !== undefined && e.burrowTargetY !== undefined) {
          e.x = e.burrowTargetX;
          e.y = e.burrowTargetY;
          this.skyEffects.push({ x: e.x, y: e.y, radius: 92, color: '#eab308', timer: 0, duration: 0.5, kind: 'ring' });
          this.spawnBurst(e.x, e.y, '#d97706', 24, 130);
          this.audio.playThunder();
          if (Math.hypot(this.px - e.x, this.py - e.y) <= 95) {
            this.playerSlowTimer = 1.6;
            this.hurtPlayer(e.atk * 1.35);
          }
        }
        continue;
      }

      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;
      if (e.attackCooldown > 0) e.attackCooldown -= dt;

      // Siege enemies focus East Gate if player is far
      const goalX = e.isSiegeUnit && Math.hypot(this.px - e.x, this.py - e.y) > 155 ? 44 * TILE_SIZE : this.px;
      const goalY = e.isSiegeUnit && Math.hypot(this.px - e.x, this.py - e.y) > 155 ? 23 * TILE_SIZE : this.py;

      const distGoal = Math.hypot(goalX - e.x, goalY - e.y);
      const distPlayer = Math.hypot(this.px - e.x, this.py - e.y);
      const isBoss =
        e.archetype === 'dragon_boss' ||
        e.archetype === 'scorpion_boss' ||
        e.archetype === 'fire_demon_boss' ||
        e.archetype === 'ma_de_boss' ||
        e.archetype === 'dong_hai_giao_vuong' ||
        e.archetype === 'battlefield_boss';
      const aggroRange = e.isSiegeUnit || e.isTowerElite || this.bossRushState?.active ? 1400 : isBoss ? 340 : 220;
      const moveSpeed = computeSlowedSpeed(e.speed, e.slowTimer);

      if (e.state === 'patrol') {
        e.patrolTimer -= dt;
        if (e.patrolTimer <= 0) {
          e.patrolTimer = 1.6 + Math.random() * 2;
          e.patrolAngle = Math.random() * Math.PI * 2;
        }
        const pxMove = Math.cos(e.patrolAngle) * moveSpeed * 0.45 * dt;
        const pyMove = Math.sin(e.patrolAngle) * moveSpeed * 0.45 * dt;
        if (Math.hypot(e.x + pxMove - e.spawnX, e.y + pyMove - e.spawnY) < (isBoss ? 140 : 120)) {
          e.x += pxMove;
          e.y += pyMove;
        } else {
          e.patrolAngle = Math.atan2(e.spawnY - e.y, e.spawnX - e.x);
        }
        e.facing = Math.cos(e.patrolAngle) >= 0 ? 1 : -1;
        if (distPlayer < aggroRange && !this.isTribulation) e.state = 'chase';
      } else if (e.state === 'chase') {
        if (distGoal > aggroRange * 1.45 && !e.isSiegeUnit && !e.isTowerElite && !this.bossRushState?.active) {
          e.state = 'patrol';
        } else {
          const ang = Math.atan2(goalY - e.y, goalX - e.x);
          e.facing = Math.cos(ang) >= 0 ? 1 : -1;
          const stopDist = isBoss ? 130 : e.archetype === 'ice_golem' || e.archetype === 'ruin_guardian' ? 54 : 38;
          if (distGoal > stopDist) {
            e.x += (Math.cos(ang) * moveSpeed + e.vx) * dt;
            e.y += (Math.sin(ang) * moveSpeed + e.vy) * dt;
          }
          if (distGoal <= stopDist + 18 && e.attackCooldown <= 0) {
            e.state = 'windup';
            e.targetX = this.px;
            e.targetY = this.py;
            if (isBoss) {
              e.bossAttackPattern = (((e.bossAttackPattern ?? 0) + 1) % 3) as 0 | 1 | 2;
              e.bossChargeAngle = ang;
              e.stateTimer = e.bossAttackPattern === 1 ? 1.2 : 0.95;
              if ((e.archetype === 'dragon_boss' || e.archetype === 'dong_hai_giao_vuong') && e.bossAttackPattern === 1) {
                const center = e.archetype === 'dong_hai_giao_vuong' ? DONG_HAI_BOSS_CENTER : DRAGON_LAIR_CENTER;
                for (let k = 0; k < 5; k++) {
                  const tx = k === 0 ? this.px : center.x + (Math.random() - 0.5) * 320;
                  const ty = k === 0 ? this.py : center.y + (Math.random() - 0.5) * 240;
                  this.skyEffects.push({
                    x: tx,
                    y: ty,
                    radius: 48,
                    color: e.archetype === 'dong_hai_giao_vuong' ? '#0ea5e9' : '#38bdf8',
                    timer: 0,
                    duration: 1.55,
                    kind: 'boss_pillar',
                    warnOnly: true,
                    triggered: false,
                    damage: e.atk * 1.15,
                  });
                }
              } else if (e.archetype === 'ma_de_boss' && e.bossPhase === 2 && e.bossAttackPattern === 2 && !this.maDeSafeZoneActive) {
                // Thiên Ma Diệt Thế Trận: 2 White Safe Zones + 5 black lightning strikes after 2.2s
                this.maDeSafeZones = [
                  { x: e.x - 135, y: e.y + 85, radius: 56 },
                  { x: e.x + 135, y: e.y + 85, radius: 56 },
                ];
                this.maDeSafeZoneActive = true;
                this.maDeSafeZoneTimer = 2.2;
                this.maDeBlackLightningLeft = 5;
                this.maDeBlackLightningCd = 0.2;
                this.showToast('THIÊN MA DIỆT THẾ TRẬN! Chạy ngay vào Vòng Trắng An Toàn!');
              }
            } else {
              e.stateTimer = e.archetype === 'ice_golem' || e.archetype === 'ruin_guardian' ? 0.65 : 0.48;
            }
          }
        }
      } else if (e.state === 'windup') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'recover';
          e.stateTimer = 0.55;
          if (e.archetype === 'dragon_boss' || e.archetype === 'dong_hai_giao_vuong') {
            e.attackCooldown = 2.3;
            const pat = e.bossAttackPattern ?? 0;
            if (pat === 0) {
              const baseAng = e.bossChargeAngle ?? Math.atan2(this.py - e.y, this.px - e.x);
              for (const off of [-0.28, -0.14, 0, 0.14, 0.28]) {
                const a = baseAng + off;
                this.projectiles.push({
                  x: e.x + Math.cos(a) * 22,
                  y: e.y - 10 + Math.sin(a) * 22,
                  vx: Math.cos(a) * 255,
                  vy: Math.sin(a) * 255,
                  radius: 13,
                  color: e.archetype === 'dong_hai_giao_vuong' ? '#0ea5e9' : '#38bdf8',
                  damage: e.atk * 0.85,
                  fromPlayer: false,
                  pierce: 1,
                  life: 1.2,
                  hitIds: new Set(),
                  kind: 'boss_breath',
                  slowDuration: 1.2,
                });
              }
              this.audio.playAttack('truong');
            } else if (pat === 2) {
              const ang = e.bossChargeAngle ?? Math.atan2(this.py - e.y, this.px - e.x);
              e.vx = Math.cos(ang) * 420;
              e.vy = Math.sin(ang) * 420;
              this.spawnBurst(e.x, e.y, '#7dd3fc', 18, 120);
              this.audio.playThunder();
            }
          } else if (e.archetype === 'battlefield_boss') {
            e.attackCooldown = 1.9;
            this.skyEffects.push({ x: e.x, y: e.y, radius: 105, color: '#ef4444', timer: 0, duration: 0.45, kind: 'ring' });
            if (distPlayer <= 108) this.hurtPlayer(e.atk * 1.1);
          } else if (e.archetype === 'scorpion_boss') {
            e.attackCooldown = 2.2;
            const pat = e.bossAttackPattern ?? 0;
            if (pat === 0) {
              const baseAng = e.bossChargeAngle ?? Math.atan2(this.py - e.y, this.px - e.x);
              for (const off of [-0.22, 0, 0.22]) {
                const a = baseAng + off;
                this.projectiles.push({
                  x: e.x,
                  y: e.y - 10,
                  vx: Math.cos(a) * 270,
                  vy: Math.sin(a) * 270,
                  radius: 11,
                  color: '#a855f7',
                  damage: e.atk * 0.8,
                  fromPlayer: false,
                  pierce: 1,
                  life: 1.25,
                  hitIds: new Set(),
                  kind: 'orb',
                  slowDuration: 1.5,
                });
              }
            } else if (pat === 2) {
              e.burrowTimer = 1.4;
              e.burrowTargetX = Math.max(200, Math.min(SA_MAC_BOSS_CENTER.x + 260, this.px));
              e.burrowTargetY = Math.max(200, Math.min(SA_MAC_HEIGHT - 120, this.py));
              this.spawnBurst(e.x, e.y, '#d97706', 18, 95);
            } else {
              this.skyEffects.push({ x: e.x, y: e.y, radius: 105, color: '#eab308', timer: 0, duration: 0.45, kind: 'ring' });
              if (distPlayer <= 105) this.hurtPlayer(e.atk * 1.1);
            }
          } else if (e.archetype === 'fire_demon_boss' || e.archetype === 'ma_de_boss') {
            e.attackCooldown = 2.0;
            const baseAng = e.bossChargeAngle ?? Math.atan2(this.py - e.y, this.px - e.x);
            const count = e.archetype === 'ma_de_boss' ? 7 : 5;
            for (let k = 0; k < count; k++) {
              const a = baseAng + (k - (count - 1) / 2) * 0.2;
              this.projectiles.push({
                x: e.x,
                y: e.y - 12,
                vx: Math.cos(a) * 275,
                vy: Math.sin(a) * 275,
                radius: 12,
                color: e.archetype === 'ma_de_boss' ? '#c084fc' : '#fb923c',
                damage: e.atk * 0.85,
                fromPlayer: false,
                pierce: 1,
                life: 1.25,
                hitIds: new Set(),
                kind: 'boss_breath',
              });
            }
            this.audio.playAttack('cung');
          } else if (e.archetype === 'ice_golem' || e.archetype === 'ruin_guardian') {
            e.attackCooldown = 2.1;
            this.skyEffects.push({ x: e.x, y: e.y, radius: 92, color: e.archetype === 'ruin_guardian' ? '#c084fc' : '#38bdf8', timer: 0, duration: 0.45, kind: 'ring' });
            if (distPlayer <= 94) {
              this.playerSlowTimer = 1.5;
              this.hurtPlayer(e.atk);
            }
          } else {
            e.attackCooldown = 1.25;
            if (distPlayer <= 56) this.hurtPlayer(e.atk);
          }
        }
      } else if (e.state === 'recover') {
        e.stateTimer -= dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.archetype === 'dragon_boss' && distPlayer <= 42) this.hurtPlayer(e.atk * 0.9);
        if (e.stateTimer <= 0) e.state = 'chase';
      }

      e.vx *= Math.exp(-6.5 * dt);
      e.vy *= Math.exp(-6.5 * dt);

      if (e.dragonSegments) {
        const segs = e.dragonSegments;
        segs[0].x = e.x;
        segs[0].y = e.y;
        const segDist = 14;
        for (let i = 1; i < segs.length; i++) {
          const prev = segs[i - 1];
          const cur = segs[i];
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          const d = Math.max(0.01, Math.hypot(dx, dy));
          if (d > segDist) {
            cur.x = prev.x + (dx / d) * segDist;
            cur.y = prev.y + (dy / d) * segDist;
          }
        }
      }
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.kind === 'phoenix' && Math.random() < 0.75) {
        this.spawnBurst(pr.x, pr.y, '#fb923c', 1, 28);
      }

      let removed = pr.life <= 0;
      if (!removed && pr.fromPlayer) {
        for (const e of this.enemies) {
          if (e.dead || e.state === 'ko' || pr.hitIds.has(e.id)) continue;
          if (Math.hypot(e.x - pr.x, e.y - 10 - pr.y) <= e.radius + pr.radius) {
            pr.hitIds.add(e.id);
            if (pr.slowDuration) e.slowTimer = Math.max(e.slowTimer, pr.slowDuration);
            if (pr.explodeRadius) {
              this.spawnBurst(pr.x, pr.y, '#fb923c', 22, 130);
              this.audio.playHit(true);
              for (const other of this.enemies) {
                if (!other.dead && other.state !== 'ko' && Math.hypot(other.x - pr.x, other.y - pr.y) <= pr.explodeRadius + other.radius) {
                  this.damageEnemy(other, pr.damage * (other.id === e.id ? 1 : 0.72), other.id === e.id);
                }
              }
              removed = true;
              break;
            }
            this.damageEnemy(e, pr.damage, pr.pierce === 1);
            pr.pierce -= 1;
            if (pr.pierce <= 0) { removed = true; break; }
          }
        }
      } else if (!removed && !pr.fromPlayer) {
        if (Math.hypot(this.px - pr.x, this.py - 10 - pr.y) <= pr.radius + 14) {
          if (pr.slowDuration) this.playerSlowTimer = Math.max(this.playerSlowTimer, pr.slowDuration);
          this.hurtPlayer(pr.damage);
          removed = true;
        }
      }
      if (removed) this.projectiles.splice(i, 1);
    }
  }

  private updateVfx(dt: number) {
    for (let i = this.slashArcs.length - 1; i >= 0; i--) {
      this.slashArcs[i].timer += dt;
      if (this.slashArcs[i].timer >= this.slashArcs[i].duration) this.slashArcs.splice(i, 1);
    }
    for (let i = this.skyEffects.length - 1; i >= 0; i--) {
      const fx = this.skyEffects[i];
      fx.timer += dt;
      if (fx.kind === 'boss_pillar' && !fx.triggered && fx.timer >= 1.2) {
        fx.triggered = true;
        this.audio.playThunder();
        this.trauma = Math.min(1, this.trauma + 0.25);
        this.spawnBurst(fx.x, fx.y, '#7dd3fc', 16, 125);
        if (Math.hypot(this.px - fx.x, this.py - fx.y) <= fx.radius) {
          this.hurtPlayer(fx.damage ?? 30);
        }
      }
      if (fx.kind === 'arena_telegraph' && !fx.triggered && fx.timer >= 0.6) {
        fx.triggered = true;
        this.audio.playThunder();
        this.trauma = Math.min(1, this.trauma + 0.22);
        this.spawnBurst(fx.x, fx.y, fx.color, 20, 130);
        if (this.arenaPhase === 'fighting' && Math.hypot(this.px - fx.x, this.py - fx.y) <= fx.radius) {
          this.hurtPlayer(fx.damage ?? 22);
        }
      }
      if (fx.timer >= fx.duration) this.skyEffects.splice(i, 1);
    }
    for (let i = this.dashAfterimages.length - 1; i >= 0; i--) {
      this.dashAfterimages[i].life += dt;
      if (this.dashAfterimages[i].life >= this.dashAfterimages[i].maxLife) this.dashAfterimages.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.y += ft.vy * dt;
      ft.vy *= Math.exp(-2.8 * dt);
      if (ft.life >= ft.maxLife) this.floatingTexts.splice(i, 1);
    }
  }

  private updateInteractTarget() {
    type Candidate =
      | { kind: 'npc'; id: NpcId; label: string }
      | { kind: 'herb'; id: string; label: string }
      | { kind: 'farm'; index: number; label: string }
      | { kind: 'prop'; interactable: PropInteractableKind; propId: string; label: string }
      | { kind: 'encounter'; label: string }
      | { kind: 'formation'; label: string };
    const state: { best: Candidate | null; dist: number } = { best: null, dist: 72 };
    const pick = (candidate: Candidate, d: number) => {
      if (d < state.dist) { state.dist = d; state.best = candidate; }
    };

    if (this.randomEncounterState?.active && this.randomEncounterState.mapKey === this.activeZoneMap) {
      pick(
        { kind: 'encounter', label: `Khám phá ${this.randomEncounterState.title}` },
        Math.hypot(this.randomEncounterState.x - this.px, this.randomEncounterState.y - this.py)
      );
    }

    for (const p of this.activeMap.props) {
      if (p.interactable) {
        if (p.kind === 'ancient_chest' && p.chestOpened) continue;
        if ((p.interactable === 'siege_tower_left' || p.interactable === 'siege_tower_right') && !this.siegeState?.active) continue;
        pick({ kind: 'prop', interactable: p.interactable, propId: p.id, label: p.label ?? 'Tương tác' }, Math.hypot(p.x - this.px, p.y - 14 - this.py));
      }
    }

    if (this.activeZoneMap === 'main') {
      for (const npc of this.mainMap.npcs) {
        pick({ kind: 'npc', id: npc.id, label: `Trò chuyện (${npc.name})` }, Math.hypot(npc.x - this.px, npc.y - this.py));
      }
      for (const h of this.mainMap.herbs) {
        if (!h.harvested) pick({ kind: 'herb', id: h.id, label: `Hái ${h.name}` }, Math.hypot(h.x - this.px, h.y - this.py));
      }
      for (const fp of this.mainMap.farmPlots) {
        const lbl = fp.status === 'ready' ? 'Thu hoạch Linh Thảo' : fp.status === 'empty' ? 'Gieo hạt Linh Điền' : `Đang lớn (${Math.round(fp.progress * 100)}%)`;
        pick({ kind: 'farm', index: fp.index, label: lbl }, Math.hypot(fp.x - this.px, fp.y - this.py));
      }
      const distForm = Math.hypot(this.px - FORMATION_CENTER.x, this.py - FORMATION_CENTER.y);
      if (!state.best && distForm <= FORMATION_RADIUS) {
        state.best = {
          kind: 'formation',
          label: canBreakthrough(this.save.realmIndex, this.save.tuVi, this.restCooldown, this.save.ascensionLevel ?? 0)
            ? 'Độ Thiên Kiếp Đột Phá [B]'
            : 'Ngồi thiền tụ khí',
        };
      }
    }
    this.interactTarget = state.best;
  }

  private tryMovePlayer(dx: number, dy: number) {
    const canFlyOver = this.isFlying || this.save.activeMount === 'crane' || this.save.activeMount === 'golden_gourd';
    const nextX = this.px + dx;
    if (this.canStandAt(nextX, this.py, canFlyOver)) this.px = nextX;
    const nextY = this.py + dy;
    if (this.canStandAt(this.px, nextY, canFlyOver)) this.py = nextY;
  }

  private canStandAt(x: number, y: number, canFlyOver: boolean): boolean {
    if (this.activeZoneMap === 'arena') {
      return (
        x >= ARENA_CENTER.x - ARENA_HALF_W + 18 &&
        x <= ARENA_CENTER.x + ARENA_HALF_W - 18 &&
        y >= ARENA_CENTER.y - ARENA_HALF_H + 18 &&
        y <= ARENA_CENTER.y + ARENA_HALF_H - 18
      );
    }
    const dims = getMapDimensions(this.activeZoneMap);
    if (x < 64 || x > dims.width - 64 || y < 64 || y > dims.height - 64) return false;
    const tc = Math.floor(x / TILE_SIZE);
    const tr = Math.floor(y / TILE_SIZE);
    if (tc < 0 || tc >= dims.cols || tr < 0 || tr >= dims.rows) return false;
    const tile = this.activeMap.tiles[tr][tc];
    if (!canFlyOver && !isTileWalkable(tile)) return false;
    if (canFlyOver) return tile !== 'cliff';

    for (const p of this.activeMap.props) {
      if (!p.collidable) continue;
      const cy = p.y + (p.colOffsetY ?? 0) - p.colH / 2;
      if (Math.abs(x - p.x) < p.colW / 2 + 8 && Math.abs(y - cy) < p.colH / 2 + 6) return false;
    }
    return true;
  }

  private spawnBurst(x: number, y: number, color: string, count: number, speed: number) {
    const cap = this.save.graphicsQuality === 'smooth' || this.save.mobileMode === 'on' ? 75 : 150;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= cap) this.particles.shift();
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.7);
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: Math.random() < 0.5 ? 2 : 3, color, life: 0, maxLife: 0.32 + Math.random() * 0.25 });
    }
  }

  private showToast(msg: string) {
    this.toastMessage = msg;
    this.toastTimer = 2.6;
  }

  private pushHud() {
    const r = getRealm(this.save.realmIndex);
    const effStats = this.getEffectiveStats();
    const zone: ZoneId =
      this.activeZoneMap === 'snow'
        ? 'bang_nguyen'
        : this.activeZoneMap === 'arena'
          ? 'vo_dai'
          : this.activeZoneMap === 'tien_khu'
            ? 'tien_khu'
            : this.activeZoneMap === 'thien_ma_dien'
              ? 'thien_ma_dien'
              : this.activeZoneMap === 'thap_tran_yeu'
                ? 'thap_tran_yeu'
                : this.activeZoneMap === 'sa_mac'
                  ? 'sa_mac'
                  : this.activeZoneMap === 'co_chien_truong'
                    ? 'co_chien_truong'
                    : this.activeZoneMap === 'dong_hai'
                      ? 'dong_hai'
                      : getZoneForWorldPos(this.px, 'tong_mon');

    const storyIdx = getActiveStoryIndex(this.save.storyQuests);
    const activeStoryDef = storyIdx >= 0 ? STORY_QUESTS[storyIdx] : null;
    const activeStoryQs = storyIdx >= 0 ? this.save.storyQuests[storyIdx] : null;

    let activeQuest: HudSnapshot['activeQuest'] = null;
    if (activeStoryDef && activeStoryQs) {
      activeQuest = {
        id: activeStoryDef.id,
        title: activeStoryDef.title,
        description: activeStoryQs.completed
          ? `Quay lại gặp ${this.mainMap.npcs.find((n) => n.id === activeStoryDef.npcId)?.name ?? 'NPC'} nhận thưởng.`
          : activeStoryDef.description,
        progress: activeStoryQs.progress,
        targetCount: activeStoryDef.targetCount,
        completed: activeStoryQs.completed,
        claimed: activeStoryQs.claimed,
        isStory: true,
      };
    }

    // Guide arrow toward active story objective (hidden inside dedicated Võ Đài arena)
    let guideArrow: HudSnapshot['guideArrow'] = null;
    if (this.activeZoneMap !== 'arena') {
      const target = getStoryGuideTarget(this.save.storyQuests, this.mainMap.npcs, zone, FORMATION_CENTER);
      if (target) {
        const dx = target.x - this.px;
        const dy = target.y - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist > 220) {
          guideArrow = { angle: Math.atan2(dy, dx), label: target.label, distance: Math.round(dist / 32) };
        }
      }
    }

    // Boss HP bar across Long Đàm, Sa Mạc, Thiên Ma Điện, Đông Hải, Battlefield, Siege wave 5, Tower Boss & Boss Rush
    let bossBar: HudSnapshot['bossBar'] = null;
    const activeBoss = this.enemies.find(
      (e) =>
        (e.archetype === 'dragon_boss' ||
          e.archetype === 'scorpion_boss' ||
          e.archetype === 'fire_demon_boss' ||
          e.archetype === 'ma_de_boss' ||
          e.archetype === 'dong_hai_giao_vuong' ||
          e.archetype === 'battlefield_boss') &&
        !e.dead &&
        e.state !== 'ko'
    );
    if (activeBoss) {
      const showBoss =
        activeBoss.archetype !== 'dragon_boss' ||
        this.activeZoneMap !== 'main' ||
        Math.hypot(this.px - DRAGON_LAIR_CENTER.x, this.py - DRAGON_LAIR_CENTER.y) <= DRAGON_LAIR_RADIUS + 80;
      if (showBoss) {
        const title =
          activeBoss.archetype === 'dragon_boss'
            ? 'Cổ Long Huyết Đàm'
            : activeBoss.archetype === 'dong_hai_giao_vuong'
              ? 'Bá Chủ Đông Hải'
              : activeBoss.archetype === 'battlefield_boss'
                ? 'Trung Tâm Chiến Trường'
                : activeBoss.archetype === 'scorpion_boss'
                  ? 'Vua Bọ Cạp Sa Mạc'
                  : activeBoss.archetype === 'fire_demon_boss'
                    ? 'Thống Lĩnh Ma Hỏa'
                    : activeBoss.bossPhase === 2
                      ? 'Hắc Thiên Ma Đế · Giai Đoạn 2'
                      : 'Hắc Thiên Ma Đế · Giai Đoạn 1';
        bossBar = {
          name: activeBoss.name,
          title,
          hp: Math.max(0, Math.round(activeBoss.hp)),
          maxHp: activeBoss.maxHp,
          phase: activeBoss.bossPhase,
        };
      }
    }

    const dn = computeDayNightState(this.save.timeOfDay);
    const fishBag = {
      silver_carp: this.save.fishBag?.silver_carp ?? 0,
      jade_fish: this.save.fishBag?.jade_fish ?? 0,
      golden_dragon_fish: this.save.fishBag?.golden_dragon_fish ?? 0,
      hai_long_fish: this.save.fishBag?.hai_long_fish ?? 0,
    };
    const fishCount = fishBag.silver_carp + fishBag.jade_fish + fishBag.golden_dragon_fish + fishBag.hai_long_fish;
    const gems = this.save.gems ?? { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
    const tribCfg = getTribulationConfig(r.stage);
    const sectPath = this.save.sectPath ?? 'chinh_dao';
    const sectDef = SECTS[sectPath];
    const rankDef = getSectRankForMerit(this.save.meritPoints ?? 0);
    const setRes = computeSectSetBonuses(this.save.equippedGear, sectPath);
    const setBonusSummary = setRes.has4pc
      ? `${sectDef.setName} (4/4): ${sectDef.set4BonusDesc}`
      : setRes.has2pc
        ? `${sectDef.setName} (2/4): ${sectDef.set2BonusDesc}`
        : null;
    const daoTier = getDaoTamTier(this.save.daoTam ?? 0);
    const dailyQuests = getOrRefreshDailyQuests(this.save.dailyQuests);
    this.save.dailyQuests = dailyQuests;
    const totalMeridianPts = computeTotalMeridianPoints(this.save);
    const spentMeridianPts = this.save.meridians?.spentPoints ?? 0;

    this.callbacks.onHudUpdate({
      phase: this.phase,
      playerName: this.save.playerName,
      sectPath,
      sectTitle: sectDef.title,
      sectRankName: rankDef.name,
      sectRankBonusPct: rankDef.bonusPct,
      meritPoints: this.save.meritPoints ?? 0,
      sectSkillCooldown: Math.max(0, this.sectSkillCooldown),
      setBonusSummary,
      realmName: r.name,
      realmIndex: this.save.realmIndex,
      realmMax: REALMS.length - 1,
      canBreakthrough: canBreakthrough(this.save.realmIndex, this.save.tuVi, this.restCooldown, this.save.ascensionLevel ?? 0),
      canAscend:
        this.save.realmIndex >= MORTAL_MAX_REALM_INDEX &&
        (Boolean(this.save.demonEmperorDefeated) || (this.save.towerBestFloor ?? 0) >= 15),
      ascensionLevel: this.save.ascensionLevel ?? 0,
      isMeditating: this.isMeditating,
      isFlying: this.isFlying,
      activeMount: this.save.activeMount,
      unlockedMounts: [...this.save.unlockedMounts],
      isTribulation: this.isTribulation,
      isPreviewTribulation: this.isPreviewTribulation,
      tribulationStageLabel: tribCfg.stageLabel,
      tribulationTimer: this.tribulationTimer,
      tribulationHits: this.tribulationHits,
      tribulationTotal: this.tribulationTotal,
      tribulationRingProgress: this.tribulationRingProgress,
      tribulationParryOpen: this.tribulationRingProgress >= 0.62 && !this.tribulationParried,
      tribulationBanner: this.tribulationBanner,
      phenomenonActive: this.phenomenonTimer > 0,
      restCooldown: this.restCooldown,
      guardPillBuffPct: this.save.guardPillBuffPct,
      rageBuffRemaining: Math.max(0, this.rageBuffTimer),
      tuViBuffRemaining: Math.max(0, this.tuViBuffTimer),
      hp: Math.round(this.hp),
      maxHp: effStats.maxHp,
      hpGhost: Math.round(this.hpGhost),
      mp: Math.round(this.mp),
      maxMp: effStats.maxMp,
      tuVi: Math.round(this.save.tuVi),
      requiredTuVi: r.requiredTuVi,
      inventory: {
        spiritStones: this.save.spiritStones,
        bloodHerbs: this.save.bloodHerbs,
        heavenHerbs: this.save.heavenHerbs,
        bloodSeeds: this.save.bloodSeeds,
        heavenSeeds: this.save.heavenSeeds,
        dragonPearls: this.save.dragonPearls,
        iceCrystals: this.save.iceCrystals,
        healPills: this.save.healPills,
        tuViPills: this.save.tuViPills,
        guardPills: this.save.guardPills,
        rageTalismans: this.save.rageTalismans ?? 0,
        tuViTalismans: this.save.tuViTalismans ?? 0,
        marrowPills: this.save.marrowPills ?? 0,
        tribulationTalismans: this.save.tribulationTalismans ?? 0,
        peachTokens: this.save.peachTokens ?? 0,
        petEggs: this.save.petEggs ?? 0,
        ascensionEssence: this.save.ascensionEssence ?? 0,
        yellowSandGems: this.save.yellowSandGems ?? 0,
        scorpionVenomPearls: this.save.scorpionVenomPearls ?? 0,
        fireDemonHearts: this.save.fireDemonHearts ?? 0,
        maDeSouls: this.save.maDeSouls ?? 0,
        eastSeaPearls: this.save.eastSeaPearls ?? 0,
        dragonScales: this.save.dragonScales ?? 0,
        tayDaoLenh: this.save.tayDaoLenh ?? 0,
        fishCount,
        gems,
      },
      atk: effStats.atk,
      def: effStats.def,
      critChancePct: Math.round(effStats.critChance * 100),
      critDmgPct: Math.round(effStats.critDmgMult * 100),
      lifestealPct: effStats.lifestealPct,
      cdrPct: effStats.cdrPct,
      speedBonusPct: effStats.speedBonusPct,
      weapon: this.save.weapon,
      zone,
      zoneName: ZONE_NAMES[zone],
      timeOfDay: this.save.timeOfDay,
      isNight: dn.isNight,
      weather: this.activeWeather,
      bgmLabel: this.audio.getMoodLabel(),
      cooldowns: [...this.skillCooldowns] as [number, number, number, number],
      maxCooldowns: WEAPONS[this.save.weapon].skills.map((s) => s.cooldown) as [number, number, number, number],
      comboCooldown: Math.max(0, this.comboSkillCd),
      interactHint: this.interactTarget?.label ?? null,
      activeFarmPlotIndex: this.interactTarget?.kind === 'farm' ? this.interactTarget.index : null,
      activeQuest,
      guideArrow,
      bossBar,
      alchemyMinigame: this.alchemyMinigame
        ? { active: true, recipeId: this.alchemyMinigame.recipeId, heat: this.alchemyMinigame.heat, remaining: this.alchemyMinigame.remaining, sweetMin: 0.38, sweetMax: 0.64 }
        : null,
      dialogue: this.activeDialogue,
      storyQuests: this.save.storyQuests,
      storyActOneComplete: this.save.storyActOneComplete,
      storyActTwoComplete: Boolean(this.save.storyActTwoComplete),
      quests: this.save.quests,
      farmReadyCount: this.mainMap.farmPlots.filter((p) => p.status === 'ready').length,
      farmGrowingCount: this.mainMap.farmPlots.filter((p) => p.status === 'growing').length,
      totalKills: this.save.totalKills,
      bossKills: this.save.bossKills,
      muted: this.audio.isMuted(),
      volume: this.audio.getVolume(),
      playerX: Math.round(this.px),
      playerY: Math.round(this.py),
      elapsedTime: this.elapsedTime,
      runKills: this.runKills,
      toastMessage: this.toastMessage,
      arenaChampion: Boolean(this.save.arenaChampion),
      equippedTitle: this.save.equippedTitle ?? (this.save.arenaChampion ? 'Quán Quân Võ Đài' : ''),
      unlockedTitles: this.save.unlockedTitles ?? [],
      arena:
        this.activeZoneMap === 'arena' && this.arenaOpponent && this.tournament
          ? {
              active: true,
              phase: this.arenaPhase,
              countdownValue: Math.max(0, Math.ceil(this.arenaCountdownTimer)),
              matchTimer: this.arenaMatchTimer,
              roundLabel: getRoundLabel(this.tournament.currentRound),
              opponentName: this.arenaOpponent.fighter.name,
              opponentRealm: this.arenaOpponent.fighter.realmLabel,
              opponentWeapon: this.arenaOpponent.fighter.weapon,
              opponentHp: Math.max(0, Math.round(this.arenaOpponent.hp)),
              opponentMaxHp: this.arenaOpponent.maxHp,
              tierLabel: getTierDef(this.tournament.tier).name,
            }
          : null,
      tournament: this.tournament,
      equippedGear: this.save.equippedGear ?? {},
      bagGear: this.save.bagGear ?? [],
      extraction: this.extractionState?.active
        ? {
            active: true,
            timeLeft: this.extractionState.timeLeft,
            chestsOpened: this.extractionState.chestsOpened,
            totalChests: this.extractionState.totalChests,
            extractProgress: this.extractionState.extractProgress,
            lootStones: this.extractionState.lootStones,
            lootItemsCount: this.extractionState.lootItems.length,
            lootSummary: this.extractionState.lootItems.slice(-4).map((i) => i.label),
            channelLabel: this.extractionState.channelPropId ? 'Đang mở Cổ Bảo Rương...' : null,
            channelProgress: this.extractionState.channelProgress,
          }
        : null,
      siege: this.siegeState?.active
        ? {
            active: true,
            wave: this.siegeState.wave,
            maxWaves: this.siegeState.maxWaves,
            gateHp: Math.max(0, Math.round(this.siegeState.gateHp)),
            gateMaxHp: this.siegeState.gateMaxHp,
            leftTowerActive: this.siegeState.leftTowerCd <= 0,
            rightTowerActive: this.siegeState.rightTowerCd <= 0,
            enemiesLeft: this.siegeState.enemies.filter((e) => !e.dead).length,
            result: this.siegeState.result,
          }
        : null,
      tower: this.towerState?.active
        ? {
            active: true,
            floor: this.towerState.floor,
            enemiesLeft: this.towerState.enemies.filter((e) => !e.dead).length,
            accumulatedStones: this.towerState.accumulatedStones,
            accumulatedTuVi: this.towerState.accumulatedTuVi,
            accumulatedEssence: this.towerState.accumulatedEssence,
            choosingBuff: this.towerState.choosingBuff,
            buffChoices: this.towerState.buffChoices,
            activeBuffIds: this.towerState.activeBuffs.map((b) => b.id),
            result: this.towerState.result,
          }
        : null,
      towerBestFloor: this.save.towerBestFloor ?? 0,
      bossRush: this.bossRushState?.active
        ? {
            active: true,
            stage: this.bossRushState.stage,
            elapsedSec: this.bossRushState.elapsedSec,
            result: this.bossRushState.result,
            grade: this.bossRushState.grade,
          }
        : null,
      bossRushTop5: this.save.bossRushTop5 ?? [],
      fishing: this.fishingState
        ? {
            active: this.fishingState.active,
            phase: this.fishingState.phase,
            cursor: this.fishingState.cursor,
            zoneMin: this.fishingState.zoneMin,
            zoneMax: this.fishingState.zoneMax,
            lastCatch: this.fishingState.lastCatch ?? null,
          }
        : null,
      auction: this.auctionState
        ? {
            active: this.auctionState.active,
            item: this.auctionState.item,
            currentBid: this.auctionState.currentBid,
            highestBidder: this.auctionState.highestBidder,
            playerIsHighest: this.auctionState.playerIsHighest,
            timeRemaining: this.auctionState.timeRemaining,
            logs: this.auctionState.logs,
            settled: this.auctionState.settled,
            wonByPlayer: this.auctionState.wonByPlayer,
          }
        : null,
      companion: {
        activeId: this.save.activeCompanion ?? null,
        hp: Math.round(this.companionState?.hp ?? 0),
        maxHp: Math.round(this.companionState?.maxHp ?? 100),
        restingTimer: Math.max(0, this.companionState?.restingTimer ?? 0),
        bondedActive: Boolean(this.save.activeCompanion && this.save.companions?.[this.save.activeCompanion]?.bonded),
        states: this.save.companions ?? createDefaultSave().companions!,
      },
      learnedPassives: this.save.learnedPassives ?? [],
      pets: {
        activeId: this.save.activePet ?? null,
        states: this.save.pets ?? createDefaultSave().pets!,
        incubator: this.save.eggIncubator ? { remaining: Math.max(0, this.save.eggIncubator.remaining) } : null,
      },
      achievements: {
        unlocked: this.save.achievementsUnlocked ?? [],
        claimed: this.save.achievementsClaimed ?? [],
      },
      sect: {
        name: this.save.sectName ?? 'Thanh Vân Tông',
        buildings: this.save.sectBuildings ?? { spiritArray: 1, herbGarden: 1, swordPavilion: 1 },
        pendingStones: this.pendingOfflineStones,
        pendingTuVi: this.pendingOfflineTuVi,
      },
      codex: {
        kills: this.save.codexKills ?? {},
        items: this.save.codexItems ?? [],
        collectibles: this.save.codexCollectibles ?? {},
        milestonesClaimed: this.save.codexMilestonesClaimed ?? [],
        completionPct: computeCodexCompletionPct(this.save),
        bossPityPct: this.save.bossPityPct ?? 0,
      },
      cosmetics: {
        outfitId: this.save.outfitId ?? 'thanh_van',
        backAccId: this.save.backAccId ?? 'none',
        hairId: this.save.hairId ?? 'topknot',
        unlockedOutfits: this.save.unlockedOutfits ?? ['thanh_van'],
        unlockedBackAccs: this.save.unlockedBackAccs ?? ['none'],
        unlockedHairs: this.save.unlockedHairs ?? ['topknot'],
      },
      fishBag,
      fishCaughtTotal: this.save.fishCaughtTotal ?? 0,
      mobileMode: this.save.mobileMode ?? 'auto',
      graphicsQuality: this.save.graphicsQuality ?? 'high',
      showFps: Boolean(this.save.showFps),
      fps: this.fps,
      demonEmperorDefeated: Boolean(this.save.demonEmperorDefeated),
      daoTam: this.save.daoTam ?? 0,
      daoTamBuffText: `${daoTier.label}: ${daoTier.buffText}`,
      dailyQuests,
      meridians: {
        unlockedNodes: this.save.meridians?.unlockedNodes ?? [],
        totalPoints: totalMeridianPts,
        spentPoints: spentMeridianPts,
        availablePoints: Math.max(0, totalMeridianPts - spentMeridianPts),
      },
      photoMode: this.photoMode,
      autoBattle: this.autoBattle,
      formation: {
        unlocked: this.save.unlockedFormations ?? ['tu_linh'],
        equipped: this.save.equippedFormation ?? 'tu_linh',
        activeRemaining: this.formationActive?.remaining ?? 0,
        cooldown: Math.max(0, this.formationCooldown),
      },
      talismans: {
        counts: this.save.talismans ?? {
          thunder_talisman: { normal: 0, gold: 0 },
          blink_talisman: { normal: 0, gold: 0 },
          shield_talisman: { normal: 0, gold: 0 },
          sword_swarm_talisman: { normal: 0, gold: 0 },
        },
        equipped: this.save.equippedTalisman ?? 'thunder_talisman',
        cooldown: Math.max(0, this.talismanCooldown),
        shieldHp: Math.max(0, Math.round(this.talismanShieldHp)),
      },
      divination: {
        usedToday: this.save.divinationDateKey === getTodayKey() && Boolean(this.save.divinationBuff),
        activeBuff: this.save.divinationDateKey === getTodayKey() ? (this.save.divinationBuff ?? null) : null,
      },
      battlefield: this.battlefieldState?.active
        ? {
            active: true,
            timeLeft: this.battlefieldState.timeLeft,
            allyScore: this.battlefieldState.allyScore,
            enemyScore: this.battlefieldState.enemyScore,
            flags: this.battlefieldState.flags.map((f) => ({
              id: f.id,
              label: f.label,
              owner: f.owner,
              progress: f.progress,
            })),
            respawnTimer: Math.max(0, this.battlefieldState.respawnTimer),
            bossActive: this.battlefieldState.bossActive,
            kuangZhanTimer: Math.max(0, this.kuangZhanTimer),
            result: this.battlefieldState.result,
            meritEarned: this.battlefieldState.meritEarned,
          }
        : null,
      randomEncounter: this.randomEncounterState?.active
        ? {
            active: true,
            kind: this.randomEncounterState.kind,
            title: this.randomEncounterState.title,
            subtitle: this.randomEncounterState.subtitle,
            x: this.randomEncounterState.x,
            y: this.randomEncounterState.y,
            timeLeft: this.randomEncounterState.timeLeft,
            opened: this.randomEncounterState.opened,
          }
        : null,
      encounterBuffRemaining: Math.max(0, this.encounterBuffTimer),
      encounterBuffLabel: this.encounterBuffLabel,
      activeSlot: this.accountStore.activeSlot,
      sharedStashCount: this.accountStore.sharedStash.length,
      primaryWeapon: this.save.primaryWeapon ?? this.save.weapon,
      unreadMailCount: (this.save.mails ?? []).filter((m) => !m.claimed || !m.read).length,
      mails: [...(this.save.mails ?? [])],
      checkIn: this.save.checkIn ?? { claimedDays: 0, lastClaimDateKey: '' },
      canCheckInToday:
        (this.save.checkIn?.claimedDays ?? 0) < 7 &&
        this.save.checkIn?.lastClaimDateKey !== getTodayKey(),
      guildId: this.save.guildId ?? null,
      guildName: this.save.guildName ?? null,
      guildLevel: guildService.getGuildById(this.save.guildId)?.level ?? 0,
      guildContribution: this.save.guildContribution ?? 0,
      guildDonateCount: this.save.guildDonateDateKey === getTodayKey() ? (this.save.guildDonateCountToday ?? 0) : 0,
      guildBossRunsToday: this.save.guildBossDateKey === getTodayKey() ? Math.max(0, 2 - (this.save.guildBossAttemptsLeft ?? 2)) : 0,
      guildBossChestClaimed: Boolean(this.save.guildBossDateKey === getTodayKey() && this.save.guildBossChestClaimed),
      guildBossHud: this.guildBossState
        ? {
            active: this.guildBossState.active,
            timeLeft: Math.max(0, this.guildBossState.timeLeft),
            damageDealtThisRun: this.guildBossState.damageDealtThisRun,
            bossHp: this.guildBossState.bossHp,
            bossMaxHp: this.guildBossState.bossMaxHp,
            result: this.guildBossState.result,
          }
        : null,
      pvpDuel: this.pvpDuelState ? { ...this.pvpDuelState } : null,
      authUser: this.authUser,
      coopRoomCode: coopService.getRoomCode(),
      coopMembers: this.coopMembers,
      pendingGift: this.pendingGift,
      pendingDuelInvite: this.pendingDuelInvite,
      activeAnnouncement: this.activeAnnouncement,
    });
  }

  private render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle =
      this.activeZoneMap === 'snow'
        ? '#10243a'
        : this.activeZoneMap === 'tien_khu'
          ? '#130b20'
          : this.activeZoneMap === 'thien_ma_dien'
            ? '#1a0812'
            : this.activeZoneMap === 'sa_mac'
              ? '#3d2812'
              : this.activeZoneMap === 'thap_tran_yeu'
                ? '#18181b'
                : this.activeZoneMap === 'co_chien_truong'
                  ? '#1d2428'
                  : this.activeZoneMap === 'dong_hai'
                    ? '#0c2a3f'
                    : '#121916';
    ctx.fillRect(0, 0, this.vw, this.vh);

    const shake = this.trauma * this.trauma;
    const ox = shake > 0 ? (Math.random() - 0.5) * 14 * shake : 0;
    const oy = shake > 0 ? (Math.random() - 0.5) * 14 * shake : 0;

    const cullLeft = this.camX - this.vw / 2 - 120;
    const cullRight = this.camX + this.vw / 2 + 120;
    const cullTop = this.camY - this.vh / 2 - 120;
    const cullBottom = this.camY + this.vh / 2 + 120;
    const inView = (x: number, y: number) => x >= cullLeft && x <= cullRight && y >= cullTop && y <= cullBottom;

    ctx.save();
    ctx.translate(Math.round(this.vw / 2 - this.camX + ox), Math.round(this.vh / 2 - this.camY + oy));

    const dims = getMapDimensions(this.activeZoneMap);
    const c0 = Math.max(0, Math.floor((this.camX - this.vw / 2) / TILE_SIZE) - 1);
    const c1 = Math.min(dims.cols - 1, Math.ceil((this.camX + this.vw / 2) / TILE_SIZE) + 1);
    const r0 = Math.max(0, Math.floor((this.camY - this.vh / 2) / TILE_SIZE) - 1);
    const r1 = Math.min(dims.rows - 1, Math.ceil((this.camY + this.vh / 2) / TILE_SIZE) + 1);

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const t = this.activeMap.tiles[r][c];
        const variant = (c + r + (t === 'water' || t === 'ice' || t === 'oasis_water' ? Math.floor(this.animTime * 2) : 0)) % 2;
        ctx.drawImage(this.atlas.tiles[t][variant], c * TILE_SIZE, r * TILE_SIZE);
      }
    }

    if (this.activeZoneMap === 'arena') {
      ctx.save();
      ctx.translate(ARENA_CENTER.x, ARENA_CENTER.y);
      ctx.rotate(this.animTime * 0.16);
      ctx.scale(1.48, 1.48);
      ctx.drawImage(this.atlas.taiji, -108, -108);
      ctx.restore();

      ctx.strokeStyle = 'rgba(245, 211, 118, 0.55)';
      ctx.lineWidth = 4;
      ctx.strokeRect(
        ARENA_CENTER.x - ARENA_HALF_W,
        ARENA_CENTER.y - ARENA_HALF_H,
        ARENA_HALF_W * 2,
        ARENA_HALF_H * 2
      );
    } else if (this.activeZoneMap === 'main') {
      ctx.save();
      ctx.translate(FORMATION_CENTER.x, FORMATION_CENTER.y);
      ctx.rotate(this.animTime * 0.14);
      ctx.drawImage(this.atlas.taiji, -108, -108);
      ctx.restore();

      // Siege East Gate Barricade HP & Tower cooldown halos
      if (this.siegeState?.active) {
        const gx = 44 * TILE_SIZE;
        const gy = 23 * TILE_SIZE;
        const hpRatio = Math.max(0, this.siegeState.gateHp / this.siegeState.gateMaxHp);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fillRect(gx - 64, gy - 62, 128, 22);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(gx - 58, gy - 48, Math.round(116 * hpRatio), 5);
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde68a';
        ctx.fillText(`Cổng Đông: ${Math.round(this.siegeState.gateHp)}/${this.siegeState.gateMaxHp}`, gx, gy - 51);
      }

      const boss = this.mainEnemies.find((e) => e.archetype === 'dragon_boss');
      if (boss && boss.dead && !this.siegeState?.active) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(DRAGON_LAIR_CENTER.x - 74, DRAGON_LAIR_CENTER.y - 16, 148, 28);
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`Long Tôn hồi sinh: ${Math.ceil(boss.respawnDelay)}s`, DRAGON_LAIR_CENTER.x, DRAGON_LAIR_CENTER.y + 3);
      }

      for (const fp of this.mainMap.farmPlots) {
        if (!inView(fp.x, fp.y)) continue;
        ctx.fillStyle = '#4c3825';
        ctx.fillRect(fp.x - 24, fp.y - 20, 48, 40);
        ctx.strokeStyle = fp.status === 'ready' ? '#f5d376' : '#785a3a';
        ctx.lineWidth = 2;
        ctx.strokeRect(fp.x - 24, fp.y - 20, 48, 40);
        if (fp.status === 'growing') {
          const stage = fp.progress < 0.5 ? 1 : 2;
          ctx.fillStyle = fp.seedKind === 'heaven_herb' ? '#facc15' : '#4ade80';
          if (stage === 1) {
            ctx.fillRect(fp.x - 2, fp.y - 4, 4, 10);
            ctx.fillRect(fp.x - 6, fp.y - 6, 4, 3);
            ctx.fillRect(fp.x + 2, fp.y - 6, 4, 3);
          } else {
            ctx.fillRect(fp.x - 3, fp.y - 10, 6, 16);
            ctx.fillRect(fp.x - 10, fp.y - 8, 7, 5);
            ctx.fillRect(fp.x + 3, fp.y - 8, 7, 5);
          }
          ctx.fillStyle = '#1f2937';
          ctx.fillRect(fp.x - 18, fp.y + 14, 36, 4);
          ctx.fillStyle = fp.seedKind === 'heaven_herb' ? '#fde047' : '#4ade80';
          ctx.fillRect(fp.x - 18, fp.y + 14, Math.round(36 * fp.progress), 4);
        } else if (fp.status === 'ready') {
          const pulse = Math.sin(this.animTime * 5) * 2;
          ctx.fillStyle = fp.seedKind === 'heaven_herb' ? '#fde047' : '#7ee081';
          ctx.fillRect(fp.x - 4, fp.y - 14 + pulse, 8, 18);
          ctx.fillRect(fp.x - 12, fp.y - 10 + pulse, 8, 6);
          ctx.fillRect(fp.x + 4, fp.y - 10 + pulse, 8, 6);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(fp.x - 2, fp.y - 16 + pulse, 4, 4);
        }
      }

      for (const h of this.mainMap.herbs) {
        if (h.harvested || !inView(h.x, h.y)) continue;
        const bob = Math.sin(this.animTime * 4 + h.x) * 2;
        ctx.fillStyle = 'rgba(126, 224, 129, 0.25)';
        ctx.beginPath();
        ctx.arc(h.x, h.y - 4, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(h.x - 3, h.y - 10 + bob, 6, 12);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(h.x - 4, h.y - 14 + bob, 8, 6);
      }
    } else if (this.activeZoneMap === 'sa_mac') {
      // Healing Oasis visual pulse
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(SA_MAC_OASIS_CENTER.x, SA_MAC_OASIS_CENTER.y, 132 + Math.sin(this.animTime * 3) * 4, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.activeZoneMap === 'tien_khu') {
      // Extraction green beacon & chest shimmer
      for (const p of this.activeMap.props) {
        if (p.kind === 'extract_circle') {
          ctx.strokeStyle = '#22c55e';
          ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 58 + Math.sin(this.animTime * 4) * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    } else if (this.activeZoneMap === 'thien_ma_dien' && this.maDeSafeZoneActive) {
      // Thiên Ma Diệt Thế Trận Safe Zones!
      for (const z of this.maDeSafeZones) {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.25)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.activeZoneMap === 'co_chien_truong' && this.battlefieldState?.active) {
      for (const f of this.battlefieldState.flags) {
        const col = f.owner === 'ally' ? '#2dd4bf' : f.owner === 'enemy' ? '#ef4444' : '#fde047';
        ctx.strokeStyle = col;
        ctx.fillStyle =
          f.owner === 'ally' ? 'rgba(45,212,191,0.16)' : f.owner === 'enemy' ? 'rgba(239,68,68,0.16)' : 'rgba(253,224,71,0.12)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 88, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Flagpole
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(f.x - 2, f.y - 44, 4, 44);
        ctx.fillStyle = col;
        ctx.fillRect(f.x + 2, f.y - 44, 24, 14);
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(f.label, f.x, f.y - 52);
      }
    }

    // Active Chiến Trận Pháp circle (Lượt 32)
    if (this.formationActive) {
      const fm = this.formationActive;
      const fDef = FORMATIONS[fm.id];
      ctx.save();
      ctx.translate(fm.x, fm.y);
      ctx.rotate(this.animTime * 0.7);
      ctx.strokeStyle = fDef.color;
      ctx.fillStyle = `${fDef.color}22`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 142, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 110, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Random Encounter pulsing golden star beacon (Lượt 28)
    if (this.randomEncounterState?.active && this.randomEncounterState.mapKey === this.activeZoneMap) {
      const enc = this.randomEncounterState;
      const pulse = Math.sin(this.animTime * 5) * 6;
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.fillStyle = 'rgba(253, 224, 71, 0.2)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(enc.x, enc.y, 28 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.font = '900 18px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('★', enc.x, enc.y + 6);
      ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.lineWidth = 3;
      ctx.strokeText(enc.title, enc.x, enc.y - 34);
      ctx.fillStyle = '#fef08a';
      ctx.fillText(enc.title, enc.x, enc.y - 34);
      ctx.restore();
    }

    // Ground loot drops (with 120px viewport culling)
    for (const drop of this.groundDrops) {
      if (inView(drop.x, drop.y)) {
        drawGroundLootDrop(ctx, this.animTime, drop);
      }
    }

    // Y-sorted draw list (culled +120px)
    const drawList: Array<{ sortY: number; draw: () => void }> = [];
    for (const p of this.activeMap.props) {
      if (!inView(p.x, p.y)) continue;
      const spr = this.atlas.props[p.kind];
      drawList.push({
        sortY: p.kind === 'blood_altar' || p.kind === 'ice_lotus' || p.kind === 'extract_circle' ? p.y - 500 : p.y,
        draw: () => {
          if (p.kind === 'ancient_chest' && p.chestOpened) {
            ctx.save();
            ctx.globalAlpha = 0.35;
            ctx.drawImage(spr, Math.floor(p.x - spr.width / 2), Math.floor(p.y - spr.height));
            ctx.restore();
          } else {
            ctx.drawImage(spr, Math.floor(p.x - spr.width / 2), Math.floor(p.y - spr.height));
          }
        },
      });
    }
    if (this.activeZoneMap === 'main') {
      for (const npc of this.mainMap.npcs) {
        if (inView(npc.x, npc.y)) drawList.push({ sortY: npc.y, draw: () => this.drawNpc(ctx, npc) });
      }
      if (this.siegeState?.active) {
        for (const guard of this.siegeState.guards) {
          drawList.push({
            sortY: guard.y,
            draw: () => {
              ctx.save();
              ctx.translate(Math.floor(guard.x), Math.floor(guard.y));
              ctx.scale(guard.facing, 1);
              ctx.drawImage(this.atlas.npcMacPhong, -16, -40);
              ctx.restore();
            },
          });
        }
      }
    }
    for (const e of this.enemies) {
      if (!e.dead && inView(e.x, e.y)) drawList.push({ sortY: e.y, draw: () => this.drawEnemy(ctx, e) });
    }
    if (this.activeZoneMap === 'co_chien_truong' && this.battlefieldState?.active) {
      for (const b of this.battlefieldState.bots) {
        if (b.respawn > 0 || !inView(b.x, b.y)) continue;
        drawList.push({
          sortY: b.y,
          draw: () => {
            ctx.save();
            ctx.translate(Math.floor(b.x), Math.floor(b.y));
            ctx.scale(b.facing, 1);
            ctx.drawImage(this.atlas.playerIdle, -16, -38);
            ctx.scale(b.facing, 1);
            ctx.fillStyle = b.team === 'ally' ? '#2dd4bf' : '#ef4444';
            ctx.fillRect(-16, -46, Math.round(32 * Math.max(0, b.hp / b.maxHp)), 3);
            ctx.font = '700 8px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(b.name, 0, -50);
            ctx.restore();
          },
        });
      }
    }
    if (this.companionState && this.activeZoneMap !== 'arena') {
      const comp = this.companionState;
      drawList.push({ sortY: comp.y, draw: () => drawCompanionSprite(ctx, this.animTime, this.atlas, comp) });
    }
    if (this.petState) {
      const pet = this.petState;
      drawList.push({ sortY: pet.y, draw: () => drawPetSprite(ctx, this.animTime, this.atlas, pet) });
    }
    // Remote / AI Co-op party members on the same map (smooth lerp!)
    const selfUid = this.authUser?.uid ?? 'guest';
    for (const m of this.coopMembers) {
      if (m.uid === selfUid || m.mapId !== this.activeZoneMap) continue;
      const mx = m.renderX ?? m.x;
      const my = m.renderY ?? m.y;
      drawList.push({
        sortY: my,
        draw: () => {
          drawCosmeticPlayer(ctx, this.animTime, this.atlas, {
            px: mx,
            py: my,
            hoverY: m.isFlying ? -10 : 0,
            facing: m.dir,
            hitFlash: 0,
            isMeditating: false,
            isTribulation: false,
            isFlying: m.isFlying,
            activeMount: m.mount,
            walkDist: 0,
            isMoving: false,
            weapon: m.weapon,
            realmIndex: 3,
            phenomenonActive: false,
            outfitId: m.sectPath === 'ma_dao' ? 'huyet_sat' : 'thanh_van',
            backAccId: 'none',
            hairId: 'topknot',
            artifactKind: undefined,
          });
          ctx.textAlign = 'center';
          ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
          ctx.strokeStyle = 'rgba(0,0,0,0.9)';
          ctx.lineWidth = 3;
          const label = m.guildTag ? `[${m.guildTag}] ${m.name}` : m.name;
          ctx.strokeText(label, mx, my - 48);
          ctx.fillStyle = '#5eead4';
          ctx.fillText(label, mx, my - 48);
        },
      });
    }
    drawList.push({ sortY: this.py, draw: () => this.drawPlayer(ctx) });
    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.draw();

    this.renderEntityLabels(ctx);
    this.renderVfx(ctx);

    // Ambient petals / snow / Champion golden petals
    if (this.activeZoneMap === 'arena') {
      for (const p of this.arenaGoldPetals) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    } else if (this.activeZoneMap === 'snow' || this.activeWeather === 'Tuyết Bay') {
      ctx.fillStyle = 'rgba(240, 249, 255, 0.85)';
      for (const f of this.snowFlakes) {
        ctx.fillRect(f.x, f.y, f.size, f.size);
      }
    } else if (this.activeZoneMap === 'sa_mac') {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
      for (const s of this.sandParticles) {
        ctx.fillRect(s.x, s.y, 3, 2);
      }
    } else {
      for (const p of this.petals) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    }

    ctx.restore();

    // Dynamic Weather: Mưa Linh Vũ rain overlay
    if (this.activeWeather === 'Mưa Linh Vũ' && this.activeZoneMap !== 'arena') {
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const r of this.rainDrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 4, r.y + r.len);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Bí Cảnh Tiên Khư Fog-of-War radius around cultivator
    if (this.activeZoneMap === 'tien_khu') {
      const sx = this.vw / 2 + (this.px - this.camX);
      const sy = this.vh / 2 + (this.py - 16 - this.camY);
      const fog = ctx.createRadialGradient(sx, sy, 145, sx, sy, 330);
      fog.addColorStop(0, 'rgba(10, 6, 18, 0)');
      fog.addColorStop(0.65, 'rgba(12, 7, 22, 0.52)');
      fog.addColorStop(1, 'rgba(8, 4, 15, 0.88)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, this.vw, this.vh);
    }

    // Day-night tint & additive glows
    const dn = computeDayNightState(this.save.timeOfDay);
    const stormDarkness = this.isTribulation ? 0.56 : 0;
    const darkAlpha = Math.max(dn.darknessAlpha, stormDarkness);
    if (darkAlpha > 0.01) {
      ctx.fillStyle = this.isTribulation
        ? `rgba(18, 12, 34, ${darkAlpha})`
        : `rgba(${dn.tintRgb[0]}, ${dn.tintRgb[1]}, ${dn.tintRgb[2]}, ${darkAlpha})`;
      ctx.fillRect(0, 0, this.vw, this.vh);
    }

    if (dn.lanternGlow > 0.35 || this.activeZoneMap === 'snow' || this.activeZoneMap === 'tien_khu' || this.activeZoneMap === 'thien_ma_dien') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = this.activeZoneMap === 'snow' ? 0.36 : dn.lanternGlow * 0.45;
      ctx.translate(Math.round(this.vw / 2 - this.camX + ox), Math.round(this.vh / 2 - this.camY + oy));
      for (const ls of this.activeMap.lightSources) {
        if (!inView(ls.x, ls.y)) continue;
        const g = this.getGlowCanvas(ls.color, ls.radius);
        ctx.drawImage(g, ls.x - ls.radius, ls.y - ls.radius);
      }
      ctx.restore();
    }

    // Breakthrough Stage-Scaled Thiên Kiếp VFX Overlay (Lượt 24)
    if (this.isTribulation) {
      renderBreakthroughOverlay({
        ctx,
        px: this.px,
        py: this.py,
        vw: this.vw,
        vh: this.vh,
        camX: this.camX,
        camY: this.camY,
        stage: getRealm(this.save.realmIndex).stage,
        elapsed: this.tribulationTimer,
        ringProgress: this.tribulationRingProgress,
        parryOpen: this.tribulationRingProgress >= 0.62 && !this.tribulationParried,
        flashAlpha: this.flashAlpha,
      });
    }

    if (this.phenomenonTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.08)';
      ctx.fillRect(0, 0, this.vw, this.vh);
      for (const g of this.goldenRain) {
        ctx.strokeStyle = `rgba(254, 240, 138, ${g.alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y);
        ctx.lineTo(g.x - 4, g.y + g.len);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillRect(0, 0, this.vw, this.vh);
      ctx.globalAlpha = 1;
    }

    if (this.teleportTimer > 0) {
      const fade = Math.sin((1 - this.teleportTimer / 0.85) * Math.PI);
      ctx.fillStyle = `rgba(8, 20, 38, ${fade * 0.88})`;
      ctx.fillRect(0, 0, this.vw, this.vh);
    }

  }

  private drawNpc(ctx: CanvasRenderingContext2D, npc: NpcEntity) {
    const bob = Math.sin(this.animTime * 2.8 + npc.x) * 1.5;
    const spr =
      npc.id === 'thanh_hu'
        ? this.atlas.npcThanhHu
        : npc.id === 'mac_phong'
          ? this.atlas.npcMacPhong
          : npc.id === 'giam_khao'
            ? this.atlas.npcGiamKhao
            : npc.id === 'chuong_quy'
              ? this.atlas.npcChuongQuy
              : npc.id === 'thiet_chuy'
                ? this.atlas.npcThietChuy
                : npc.id === 'thien_co'
                  ? this.atlas.npcThienCo
                  : this.atlas.npcBachLien;
    ctx.drawImage(spr, Math.floor(npc.x - 16), Math.floor(npc.y - 40 + bob));
  }

  private getPlayerHoverY(): number {
    return this.isTribulation
      ? -18 + Math.sin(this.animTime * 5) * 4
      : this.isFlying
        ? -12 + Math.sin(this.animTime * 6) * 2.5
        : this.save.activeMount === 'crane'
          ? -14 + Math.sin(this.animTime * 5) * 3
          : this.save.activeMount === 'golden_gourd'
            ? -10 + Math.sin(this.animTime * 5) * 2
            : this.save.activeMount === 'fox'
              ? -8
              : 0;
  }

  private renderEntityLabels(ctx: CanvasRenderingContext2D) {
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,0.92)';

    const cullLeft = this.camX - this.vw / 2 - 120;
    const cullRight = this.camX + this.vw / 2 + 120;
    const cullTop = this.camY - this.vh / 2 - 120;
    const cullBottom = this.camY + this.vh / 2 + 120;
    const inView = (x: number, y: number) => x >= cullLeft && x <= cullRight && y >= cullTop && y <= cullBottom;

    if (this.activeZoneMap === 'main') {
      for (const npc of this.mainMap.npcs) {
        if (!inView(npc.x, npc.y)) continue;
        const bob = Math.sin(this.animTime * 2.8 + npc.x) * 1.5;
        ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
        ctx.strokeText(npc.name, npc.x, npc.y - 48 + bob);
        ctx.fillStyle = npc.accent;
        ctx.fillText(npc.name, npc.x, npc.y - 48 + bob);

        const marker = getNpcQuestMarker(npc.id, this.save.storyQuests);
        if (marker) {
          const mBob = Math.sin(this.animTime * 5) * 3;
          const char = marker === '!' ? '!' : '?';
          ctx.font = '900 16px "Space Mono", monospace';
          ctx.strokeText(char, npc.x, npc.y - 62 + mBob);
          ctx.fillStyle = marker === '!' ? '#fde047' : marker === '?green' ? '#4ade80' : '#cbd5e1';
          ctx.fillText(char, npc.x, npc.y - 62 + mBob);
        }
      }
    }

    for (const e of this.enemies) {
      if (e.dead || !inView(e.x, e.y)) continue;
      if (this.activeZoneMap === 'arena' && this.arenaOpponent && e.id === this.arenaOpponent.id) {
        const opp = this.arenaOpponent;
        const hpPct = Math.max(0, opp.hp / opp.maxHp);
        const barW = 42;
        const barY = opp.y - 44;
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fillRect(opp.x - barW / 2, barY, barW, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(opp.x - barW / 2, barY, Math.round(barW * hpPct), 4);
        ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
        ctx.strokeText(opp.fighter.name, opp.x, barY - 12);
        ctx.fillStyle = opp.fighter.accent;
        ctx.fillText(opp.fighter.name, opp.x, barY - 12);
        ctx.font = '600 8.5px "Plus Jakarta Sans", sans-serif';
        ctx.strokeText(opp.fighter.realmLabel, opp.x, barY - 3);
        ctx.fillStyle = '#fde68a';
        ctx.fillText(opp.fighter.realmLabel, opp.x, barY - 3);
        continue;
      }
      const isBoss =
        e.archetype === 'dragon_boss' ||
        e.archetype === 'scorpion_boss' ||
        e.archetype === 'fire_demon_boss' ||
        e.archetype === 'ma_de_boss' ||
        e.archetype === 'dong_hai_giao_vuong' ||
        e.archetype === 'battlefield_boss';
      const hpPct = Math.max(0, e.hp / e.maxHp);
      const barW = isBoss ? 58 : 36;
      const labelY =
        e.archetype === 'dragon_boss' || e.archetype === 'dong_hai_giao_vuong'
          ? e.y - 48
          : e.archetype === 'ma_de_boss' || e.archetype === 'battlefield_boss'
            ? e.y - 68
            : e.archetype === 'scorpion_boss'
              ? e.y - 72
              : e.archetype === 'fire_demon_boss'
                ? e.y - 64
                : e.archetype === 'ice_golem'
                  ? e.y - 52
                  : e.archetype === 'ruin_guardian'
                    ? e.y - 44
                    : e.y - 34;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(e.x - barW / 2, labelY + 3, barW, 4);
      ctx.fillStyle = isBoss ? '#f5d376' : '#ef4444';
      ctx.fillRect(e.x - barW / 2, labelY + 3, Math.round(barW * hpPct), 4);
      ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.strokeText(`${e.name} Lv.${e.level}`, e.x, labelY - 1);
      ctx.fillStyle = isBoss ? '#fde047' : '#f8fafc';
      ctx.fillText(`${e.name} Lv.${e.level}`, e.x, labelY - 1);
    }

    if (this.phase !== 'title') {
      const hoverY = this.getPlayerHoverY();
      const realm = getRealm(this.save.realmIndex);
      const titleBadge = this.save.equippedTitle || (this.save.arenaChampion ? 'Quán Quân Võ Đài' : '');
      if (titleBadge) {
        ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.strokeText(`[${titleBadge}]`, this.px, this.py - 64 + hoverY);
        ctx.fillStyle = '#fde047';
        ctx.fillText(`[${titleBadge}]`, this.px, this.py - 64 + hoverY);
      }
      const nameDisplay = this.save.guildName ? `[${this.save.guildName}] ${this.save.playerName}` : this.save.playerName;
      ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      ctx.strokeText(nameDisplay, this.px, this.py - 52 + hoverY);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(nameDisplay, this.px, this.py - 52 + hoverY);
      ctx.font = '600 9px "Plus Jakarta Sans", sans-serif';
      ctx.strokeText(realm.name, this.px, this.py - 42 + hoverY);
      ctx.fillStyle = '#6be0c2';
      ctx.fillText(realm.name, this.px, this.py - 42 + hoverY);
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D) {
    const hoverY = this.getPlayerHoverY();
    const isMoving = this.keys.size > 0 || Math.hypot(this.virtualMoveX, this.virtualMoveY) > 0.1;
    drawCosmeticPlayer(ctx, this.animTime, this.atlas, {
      px: this.px,
      py: this.py,
      hoverY,
      facing: this.pFacing,
      hitFlash: this.hitFlash,
      isMeditating: this.isMeditating,
      isTribulation: this.isTribulation,
      isFlying: this.isFlying,
      activeMount: this.save.activeMount,
      walkDist: this.pWalkDist,
      isMoving,
      weapon: this.save.weapon,
      realmIndex: this.save.realmIndex,
      phenomenonActive: this.phenomenonTimer > 0,
      outfitId: this.save.outfitId ?? 'thanh_van',
      backAccId: this.save.backAccId ?? 'none',
      hairId: this.save.hairId ?? 'topknot',
      artifactKind: this.save.equippedGear?.artifact?.artifactKind,
      mythicEffect: this.save.equippedGear?.weapon?.mythicEffect,
    });
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: EnemyEntity) {
    if (e.state === 'windup') {
      const r = e.archetype === 'dragon_boss' ? 95 : e.archetype === 'ice_golem' ? 92 : 44;
      ctx.save();
      ctx.strokeStyle = e.archetype === 'ice_golem' ? '#38bdf8' : '#ef4444';
      ctx.fillStyle = e.archetype === 'ice_golem' ? 'rgba(56,189,248,0.18)' : 'rgba(239,68,68,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (e.slowTimer > 0) {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 4, e.radius + 5, (e.radius + 5) * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Arena Champion NPC cultivator sprite
    if (this.activeZoneMap === 'arena' && this.arenaOpponent && e.id === this.arenaOpponent.id) {
      const opp = this.arenaOpponent;
      ctx.save();
      ctx.translate(opp.x, opp.y);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.scale(opp.facing, 1);
      ctx.globalAlpha = opp.hitFlash > 0 ? 0.55 : 1;
      ctx.drawImage(this.atlas.playerIdle, -16, -38);
      ctx.globalAlpha = 1;
      ctx.fillStyle = opp.fighter.accent;
      ctx.fillRect(-7, -22, 14, 3);
      ctx.fillRect(-4, -36, 8, 2);
      if (opp.fighter.weapon === 'kiem') {
        ctx.fillStyle = opp.fighter.accent;
        ctx.fillRect(8, -28, 3, 22);
        ctx.fillStyle = '#f5d376';
        ctx.fillRect(6, -12, 7, 3);
      } else if (opp.fighter.weapon === 'dao') {
        ctx.fillStyle = '#f97316';
        ctx.fillRect(7, -30, 5, 24);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(6, -10, 7, 3);
      } else if (opp.fighter.weapon === 'quyen') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(7, -20, 7, 7);
      } else if (opp.fighter.weapon === 'quat') {
        ctx.fillStyle = '#5eead4';
        ctx.beginPath();
        ctx.moveTo(8, -14);
        ctx.arc(8, -14, 12, -1.1, 0.3);
        ctx.closePath();
        ctx.fill();
      } else if (opp.fighter.weapon === 'truong') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(9, -34, 3, 30);
        ctx.fillStyle = opp.fighter.accent;
        ctx.fillRect(7, -38, 7, 7);
      } else {
        ctx.strokeStyle = opp.fighter.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(8, -18, 11, -1.2, 1.2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Custom pixel bosses/elites (Tiên Khư, Sa Mạc, Ma Điện, Công Thành)
    if (drawCustomEnemy(ctx, this.animTime, e)) return;

    // Multi-segment Pixel Dragon Boss (Thanh Long Yêu Tôn)
    if (e.archetype === 'dragon_boss' && e.dragonSegments) {
      const segs = e.dragonSegments;
      for (let i = segs.length - 1; i >= 1; i--) {
        const s = segs[i];
        const size = Math.max(8, 22 - i * 1.1);
        const sway = Math.sin(this.animTime * 6 + i * 0.7) * 3;
        ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : i % 2 === 0 ? '#0d9488' : '#14b8a6';
        ctx.fillRect(s.x - size / 2, s.y - size / 2 - 8 + sway, size, size);
        ctx.fillStyle = '#5eead4';
        ctx.fillRect(s.x - size / 4, s.y - size / 2 - 11 + sway, size / 2, 4);
      }
      const hx = Math.floor(e.x);
      const hy = Math.floor(e.y - 12);
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#0f766e';
      ctx.fillRect(hx - 16, hy - 14, 32, 24);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(hx - 13, hy - 11, 26, 18);
      ctx.fillStyle = '#f5d376';
      ctx.fillRect(hx - 18, hy - 22, 6, 10);
      ctx.fillRect(hx + 12, hy - 22, 6, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(hx - 9, hy - 6, 5, 4);
      ctx.fillRect(hx + 4, hy - 6, 5, 4);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(hx - 24, hy + 2, 10, 2);
      ctx.fillRect(hx + 14, hy + 2, 10, 2);
    } else {
      const w = e.archetype === 'ice_golem' ? 38 : e.archetype === 'bear' ? 34 : 26;
      const h = e.archetype === 'ice_golem' ? 42 : e.archetype === 'bear' ? 30 : 22;
      const bodyColor =
        e.hitFlash > 0
          ? '#ffffff'
          : e.archetype === 'snow_ape'
            ? '#e2e8f0'
            : e.archetype === 'ice_golem'
              ? '#0284c7'
              : e.archetype === 'fox'
                ? '#c2410c'
                : e.archetype === 'bear'
                  ? '#5c4033'
                  : '#475569';
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 4, w * 0.55, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bodyColor;
      ctx.fillRect(e.x - w / 2, e.y - h, w, h);
      if (e.hitFlash <= 0) {
        ctx.fillStyle = e.archetype === 'ice_golem' ? '#bae6fd' : e.archetype === 'snow_ape' ? '#38bdf8' : '#ef4444';
        ctx.fillRect(e.x - 6, e.y - h + 7, 3, 3);
        ctx.fillRect(e.x + 3, e.y - h + 7, 3, 3);
      }
    }
  }

  private renderVfx(ctx: CanvasRenderingContext2D) {
    // Rain zones & Ngũ Hành Đại Trận (two counter-rotating rings + 5 element sigils)
    for (const rz of this.rainZones) {
      const fade = Math.min(1, (rz.duration - rz.timer) * 2.2);
      ctx.save();
      ctx.globalAlpha = fade;
      if (rz.kind === 'wuxing_array') {
        ctx.translate(rz.x, rz.y);
        ctx.fillStyle = 'rgba(245, 211, 118, 0.14)';
        ctx.beginPath();
        ctx.arc(0, 0, rz.radius * 1.06, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.rotate(-this.animTime * 0.85);
        ctx.strokeStyle = '#f5d376';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, rz.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, rz.radius - 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        ctx.save();
        ctx.rotate(this.animTime * 1.15);
        const elemColors = ['#facc15', '#4ade80', '#38bdf8', '#f87171', '#d97706'];
        const elemLabels = ['金', '木', '水', '火', '土'];
        ctx.strokeStyle = 'rgba(245, 211, 118, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const b = (((i + 2) % 5) * Math.PI * 2) / 5 - Math.PI / 2;
          ctx.moveTo(Math.cos(a) * rz.radius * 0.72, Math.sin(a) * rz.radius * 0.72);
          ctx.lineTo(Math.cos(b) * rz.radius * 0.72, Math.sin(b) * rz.radius * 0.72);
        }
        ctx.stroke();
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const sx = Math.cos(a) * rz.radius * 0.85;
          const sy = Math.sin(a) * rz.radius * 0.85;
          ctx.fillStyle = '#121916';
          ctx.beginPath();
          ctx.arc(sx, sy, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = elemColors[i];
          ctx.stroke();
          ctx.fillStyle = elemColors[i];
          ctx.font = '700 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(elemLabels[i], sx, sy + 1);
        }
        ctx.restore();
      } else {
        ctx.strokeStyle = rz.kind === 'fire_rain' ? '#f87171' : '#7dd3fc';
        ctx.fillStyle = rz.kind === 'fire_rain' ? 'rgba(239,68,68,0.14)' : 'rgba(56,189,248,0.12)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(rz.x, rz.y, rz.radius, rz.radius * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (const d of rz.drops) {
          const prog = (this.animTime * 2.8 + d.phase) % 1;
          const dx = rz.x + d.ox;
          const dy = rz.y + d.oy - 140 + prog * 140;
          if (rz.kind === 'sword_rain') {
            ctx.fillStyle = '#7dd3fc';
            ctx.fillRect(dx - 2, dy - 22, 4, 24);
            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(dx - 1, dy - 20, 2, 20);
          } else {
            ctx.fillStyle = '#fb923c';
            ctx.fillRect(dx - 2, dy - 16, 4, 18);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(dx - 2, dy, 4, 5);
          }
        }
      }
      ctx.restore();
    }

    // Dash afterimages
    for (const img of this.dashAfterimages) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 0.45 * (1 - img.life / img.maxLife));
      ctx.translate(Math.floor(img.x), Math.floor(img.y));
      ctx.scale(img.facing, 1);
      ctx.drawImage(this.atlas.playerIdle, -16, -38);
      ctx.restore();
    }

    // 6 orbiting swords
    if (this.orbitTimer > 0) {
      for (let i = 0; i < 6; i++) {
        const a = this.animTime * 4.6 + (i * Math.PI * 2) / 6;
        ctx.save();
        ctx.translate(this.px + Math.cos(a) * 62, this.py - 12 + Math.sin(a) * 62);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = this.orbitColor;
        ctx.fillRect(-3, -13, 6, 24);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-1, -11, 2, 19);
        ctx.restore();
      }
    }

    for (const s of this.slashArcs) {
      const p = s.timer / s.duration;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = 1 - p;
      ctx.lineWidth = 6 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, s.radius * (0.75 + p * 0.3), -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }

    for (const pr of this.projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(Math.atan2(pr.vy, pr.vx));
      if (pr.kind === 'wave') {
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(-8, 0, 18, -1.1, 1.1);
        ctx.stroke();
      } else if (pr.kind === 'arrow') {
        ctx.fillStyle = pr.color;
        ctx.fillRect(-11, -2, 22, 4);
        ctx.fillStyle = '#fff9db';
        ctx.fillRect(7, -3, 6, 6);
      } else if (pr.kind === 'phoenix') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-16, -4, 28, 8);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(8, -4, 9, 8);
      } else {
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const fx of this.skyEffects) {
      const p = fx.timer / fx.duration;
      ctx.save();
      if (fx.kind === 'arena_telegraph' && !fx.triggered) {
        const prog = Math.min(1, fx.timer / 0.6);
        ctx.strokeStyle = fx.color;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Shrinking timing ring inside
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, Math.max(4, fx.radius * (1 - prog)), 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.kind === 'arena_telegraph' && fx.triggered) {
        ctx.globalAlpha = Math.max(0, 1 - (fx.timer - 0.6) / 0.45);
        if (fx.subKind === 'giant_sword') {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(fx.x - 10, fx.y - 120, 20, 120);
          ctx.fillRect(fx.x - 24, fx.y - 84, 48, 8);
        } else if (fx.subKind === 'ice_pillar') {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(fx.x - 18, fx.y - 86, 36, 86);
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(fx.x - 8, fx.y - 98, 16, 98);
        } else if (fx.subKind === 'fire_burst') {
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, fx.radius * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(fx.x, fx.y - 320);
          ctx.lineTo(fx.x + 12, fx.y - 150);
          ctx.lineTo(fx.x, fx.y);
          ctx.stroke();
        }
      } else if (fx.kind === 'boss_pillar' && !fx.triggered) {
        ctx.strokeStyle = '#ef4444';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (fx.kind === 'lightning' || fx.kind === 'boss_pillar') {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = fx.kind === 'boss_pillar' ? '#7dd3fc' : '#f3e8ff';
        ctx.lineWidth = fx.kind === 'boss_pillar' ? 18 : 10;
        ctx.beginPath();
        ctx.moveTo(fx.x + (Math.random() - 0.5) * 18, fx.y - 360);
        ctx.lineTo(fx.x + (Math.random() - 0.5) * 20, fx.y - 160);
        ctx.lineTo(fx.x, fx.y);
        ctx.stroke();
      } else if (fx.kind === 'giant_sword') {
        const dropY = fx.y - Math.max(0, (1 - p * 3.5) * 260);
        ctx.globalAlpha = 1 - p * 0.85;
        ctx.fillStyle = '#fde047';
        ctx.fillRect(fx.x - 10, dropY - 120, 20, 120);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(fx.x - 4, dropY - 116, 8, 110);
      } else if (fx.kind === 'ice_pillar') {
        ctx.globalAlpha = 1 - p * 0.8;
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(fx.x - 18, fx.y - 96, 36, 96);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(fx.x - 10, fx.y - 90, 20, 88);
      } else if (fx.kind === 'ring') {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.radius * p, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const orb of this.pickupOrbs) {
      ctx.fillStyle =
        orb.kind === 'tuvi' || orb.kind === 'pearl' || orb.kind === 'heaven_seed'
          ? '#fde047'
          : orb.kind === 'blood_seed'
            ? '#4ade80'
            : '#7dd3fc';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.kind === 'pearl' ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.max(0, 1 - ft.life / ft.maxLife);
      ctx.font = `900 ${ft.size}px "Space Mono", monospace`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  private getGlowCanvas(color: string, radius: number): HTMLCanvasElement {
    const key = `${color}_${radius}`;
    const existing = this.glowCache.get(key);
    if (existing) return existing;
    const size = radius * 2;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gctx = c.getContext('2d')!;
    const g = gctx.createRadialGradient(radius, radius, 2, radius, radius, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
    this.glowCache.set(key, c);
    return c;
  }

  private renderMinimap() {
    if (!this.minimapCtx || !this.minimapCanvas) return;
    const bg = this.minimapBgs.get(this.activeZoneMap) ?? this.minimapBgs.get('main');
    if (!bg) return;
    const ctx = this.minimapCtx;
    ctx.drawImage(bg, 0, 0);
    const dims = getMapDimensions(this.activeZoneMap);
    const w = dims.width;
    const h = dims.height;

    for (const e of this.enemies) {
      if (e.dead) continue;
      const isBoss =
        e.archetype === 'dragon_boss' ||
        e.archetype === 'scorpion_boss' ||
        e.archetype === 'fire_demon_boss' ||
        e.archetype === 'ma_de_boss' ||
        e.archetype === 'dong_hai_giao_vuong' ||
        e.archetype === 'battlefield_boss';
      ctx.fillStyle = isBoss ? '#fde047' : '#ef4444';
      ctx.fillRect((e.x / w) * 108 - 1.5, (e.y / h) * 108 - 1.5, isBoss ? 5 : 3, isBoss ? 5 : 3);
    }
    if (this.activeZoneMap === 'main') {
      ctx.fillStyle = '#6be0c2';
      for (const npc of this.mainMap.npcs) {
        ctx.fillRect((npc.x / w) * 108 - 2, (npc.y / h) * 108 - 2, 4, 4);
      }
    }
    if (this.activeZoneMap === 'tien_khu') {
      for (const p of this.activeMap.props) {
        if (p.kind === 'extract_circle') {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect((p.x / w) * 108 - 3, (p.y / h) * 108 - 3, 6, 6);
        }
      }
    }
    if (this.activeZoneMap === 'co_chien_truong' && this.battlefieldState?.active) {
      for (const f of this.battlefieldState.flags) {
        ctx.fillStyle = f.owner === 'ally' ? '#2dd4bf' : f.owner === 'enemy' ? '#ef4444' : '#fde047';
        ctx.fillRect((f.x / w) * 108 - 3, (f.y / h) * 108 - 3, 6, 6);
      }
      for (const b of this.battlefieldState.bots) {
        if (b.respawn > 0) continue;
        ctx.fillStyle = b.team === 'ally' ? '#38bdf8' : '#fb7185';
        ctx.fillRect((b.x / w) * 108 - 1.5, (b.y / h) * 108 - 1.5, 3, 3);
      }
    }
    if (this.randomEncounterState?.active && this.randomEncounterState.mapKey === this.activeZoneMap) {
      const blink = Math.floor(this.animTime * 4) % 2 === 0;
      if (blink) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc((this.randomEncounterState.x / w) * 108, (this.randomEncounterState.y / h) * 108, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc((this.px / w) * 108, (this.py / h) * 108, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // =========================================================================
  // LƯỢT 36-41: AUTH, SOCIAL, LEADERBOARD, CO-OP, GIFTS, PVP 1V1, GUILD & MAIL
  // =========================================================================

  public getSelfLeaderboardEntry(): LeaderboardEntry {
    const stats = this.getEffectiveStats();
    const realm = getRealm(this.save.realmIndex);
    const powerScore = Math.round(stats.atk * 5 + stats.maxHp * 0.45 + stats.def * 6 + this.save.realmIndex * 250 + (this.save.ascensionLevel ?? 0) * 1500);
    const bestRush = (this.save.bossRushTop5 ?? [])[0]?.timeSec ?? 0;
    return {
      uid: this.authUser?.uid ?? 'guest',
      name: this.save.playerName,
      sectPath: this.save.sectPath ?? 'chinh_dao',
      guildTag: this.save.guildName ?? undefined,
      title: this.save.equippedTitle ?? undefined,
      realmIndex: this.save.realmIndex,
      realmName: realm.name,
      ascensionLevel: this.save.ascensionLevel ?? 0,
      powerScore,
      towerBestFloor: this.save.towerBestFloor ?? 0,
      bossRushBestSec: bestRush,
    };
  }

  public sendChatShowOff(): { ok: boolean; error?: string } {
    const realm = getRealm(this.save.realmIndex);
    const weaponName = WEAPONS[this.save.primaryWeapon ?? this.save.weapon]?.name ?? 'Vũ Khí';
    const text = `[Khoe Chiến Tích] ${realm.name} · Cầm ${weaponName} · Tháp Tầng ${this.save.towerBestFloor ?? 0} · Lực Chiến ${this.getSelfLeaderboardEntry().powerScore}!`;
    socialService.pushLocalMessage({
      channel: 'world',
      uid: this.authUser?.uid ?? 'guest',
      senderName: this.save.playerName,
      sectPath: this.save.sectPath ?? 'chinh_dao',
      realmLabel: realm.name,
      guildTag: this.save.guildName ?? undefined,
      text,
      isHighlight: true,
    });
    return { ok: true };
  }

  private addMailToSave(mail: Omit<MailItem, 'id' | 'createdAt' | 'read' | 'claimed'>) {
    const item: MailItem = {
      ...mail,
      id: `mail_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
      read: false,
      claimed: false,
    };
    this.save.mails = [item, ...(this.save.mails ?? [])].slice(0, 40);
    this.persistCurrentState();
    this.pushHud();
  }

  public markAllMailsRead() {
    this.save.mails = (this.save.mails ?? []).map((m) => ({ ...m, read: true }));
    this.persistCurrentState();
    this.pushHud();
  }

  private applyMailAttachment(att: MailAttachment): string[] {
    const notes: string[] = [];
    if (att.spiritStones) {
      this.save.spiritStones += att.spiritStones;
      notes.push(`+${att.spiritStones} Linh Thạch`);
    }
    if (att.healPills) {
      this.save.healPills += att.healPills;
      notes.push(`+${att.healPills} Hồi Nguyên Đan`);
    }
    if (att.guardPills) {
      this.save.guardPills += att.guardPills;
      notes.push(`+${att.guardPills} Hộ Kiếp Kim Đan`);
    }
    if (att.tuViTalismans) {
      this.save.tuViTalismans = (this.save.tuViTalismans ?? 0) + att.tuViTalismans;
      notes.push(`+${att.tuViTalismans} Tụ Linh Phù`);
    }
    if (att.rageTalismans) {
      this.save.rageTalismans = (this.save.rageTalismans ?? 0) + att.rageTalismans;
      notes.push(`+${att.rageTalismans} Bạo Lực Phù`);
    }
    if (att.marrowPills) {
      this.save.marrowPills = (this.save.marrowPills ?? 0) + att.marrowPills;
      notes.push(`+${att.marrowPills} Tẩy Tủy Đan`);
    }
    if (att.gems) {
      this.save.gems = this.save.gems ?? { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
      for (const [k, v] of Object.entries(att.gems)) {
        if (!v) continue;
        const gk = k as GemKind;
        this.save.gems[gk] = (this.save.gems[gk] ?? 0) + v;
        notes.push(`+${v} Ngọc ${GEMS[gk].name}`);
      }
    }
    if (att.petEggs) {
      this.save.petEggs = (this.save.petEggs ?? 0) + att.petEggs;
      notes.push(`+${att.petEggs} Trứng Linh Thú`);
    }
    if (att.tayDaoLenh) {
      this.save.tayDaoLenh = (this.save.tayDaoLenh ?? 0) + att.tayDaoLenh;
      notes.push(`+${att.tayDaoLenh} Tẩy Đạo Lệnh`);
    }
    if (att.meritPoints) {
      this.save.meritPoints = (this.save.meritPoints ?? 0) + att.meritPoints;
      notes.push(`+${att.meritPoints} Công Huân`);
    }
    if (att.bossPityPct) {
      this.save.bossPityPct = Math.min(100, (this.save.bossPityPct ?? 0) + att.bossPityPct);
      notes.push(`+${att.bossPityPct}% Bảo Hiểm Rơi Đồ Boss`);
    }
    if (att.equip) {
      if ((this.save.bagGear?.length ?? 0) < 36) {
        this.save.bagGear = [att.equip, ...(this.save.bagGear ?? [])];
        notes.push(`[${att.equip.name}]`);
      }
    }
    if (att.unlockTitle) {
      this.save.unlockedTitles = Array.from(new Set([...(this.save.unlockedTitles ?? []), att.unlockTitle]));
      this.save.equippedTitle = att.unlockTitle;
      notes.push(`Danh hiệu ${att.unlockTitle}`);
    }
    return notes;
  }

  private convertGiftcodeRewardToAttachment(r: GiftcodeRewardItem): MailAttachment {
    const att: MailAttachment = {};
    if (r.spiritStones) att.spiritStones = r.spiritStones;
    if (r.healPills) att.healPills = r.healPills;
    if (r.guardPills) att.guardPills = r.guardPills;
    if (r.tuViTalismans) att.tuViTalismans = r.tuViTalismans;
    if (r.rageTalismans) att.rageTalismans = r.rageTalismans;
    if (r.marrowPills) att.marrowPills = r.marrowPills;
    if (r.petEggs) att.petEggs = r.petEggs;
    if (r.tayDaoLenh) att.tayDaoLenh = r.tayDaoLenh;
    if (r.meritPoints) att.meritPoints = r.meritPoints;
    if (r.unlockTitle) att.unlockTitle = r.unlockTitle;

    if (r.randomGems || r.specificGem) {
      const gems: Partial<Record<GemKind, number>> = {};
      const kinds: GemKind[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
      if (r.specificGem) gems[r.specificGem] = 1;
      for (let i = 0; i < (r.randomGems ?? 0); i++) {
        const g = kinds[Math.floor(Math.random() * kinds.length)];
        gems[g] = (gems[g] ?? 0) + 1;
      }
      att.gems = gems;
    }

    if (r.randomEquipRarity) {
      att.equip = createEquipItem({
        rarity: r.randomEquipRarity,
        preferredWeapon: this.save.primaryWeapon ?? this.save.weapon,
      });
    }
    return att;
  }

  public claimMail(mailId: string): boolean {
    const mail = (this.save.mails ?? []).find((m) => m.id === mailId);
    if (!mail || mail.claimed) return false;
    mail.read = true;
    mail.claimed = true;
    const notes = this.applyMailAttachment(mail.attachments);
    this.audio.playAchievement();
    this.showToast(`Đã nhận thư: ${notes.join(', ') || 'Hoàn tất'}!`);
    this.persistCurrentState();
    this.pushHud();
    return true;
  }

  public claimAllMails(): number {
    let count = 0;
    for (const mail of this.save.mails ?? []) {
      if (mail.claimed) continue;
      mail.read = true;
      mail.claimed = true;
      this.applyMailAttachment(mail.attachments);
      count += 1;
    }
    if (count > 0) {
      this.audio.playAchievement();
      this.showToast(`Đã nhận toàn bộ ${count} thư thưởng!`);
      this.persistCurrentState();
      this.pushHud();
    }
    return count;
  }

  public deleteClaimedMails(): number {
    const before = (this.save.mails ?? []).length;
    this.save.mails = (this.save.mails ?? []).filter((m) => !m.claimed);
    const removed = before - this.save.mails.length;
    if (removed > 0) {
      this.persistCurrentState();
      this.pushHud();
      this.showToast(`Đã dọn ${removed} thư đã nhận.`);
    }
    return removed;
  }

  public redeemGiftcode(rawCode: string): { ok: true; title: string } | { ok: false; error: string } {
    const def = findGiftcode(rawCode);
    if (!def) {
      return { ok: false, error: 'Giftcode không hợp lệ hoặc không tồn tại.' };
    }
    const used = this.save.redeemedGiftcodes ?? [];
    if (used.includes(def.code)) {
      return { ok: false, error: `Mã [${def.code}] đã được nhận trên ô lưu này.` };
    }
    this.save.redeemedGiftcodes = [...used, def.code];
    this.addMailToSave({
      title: `Giftcode [${def.code}] — ${def.title}`,
      body: `Bạn đã đổi thành công mật lệnh [${def.code}]. Phần thưởng: ${def.desc}.`,
      sender: 'Thiên Đạo Sứ Giả',
      attachments: this.convertGiftcodeRewardToAttachment(def.rewards),
    });
    this.audio.playChime(true);
    this.showToast(`Đổi thành công [${def.code}]! Vào Hộp Thư để nhận thưởng.`);
    this.persistCurrentState();
    this.pushHud();
    return { ok: true, title: def.title };
  }

  public claimDailyCheckIn(): { ok: true; day: number; desc: string } | { ok: false; error: string } {
    const todayKey = getTodayKey();
    const ci = this.save.checkIn ?? { claimedDays: 0, lastClaimDateKey: '' };
    if (ci.lastClaimDateKey === todayKey) {
      return { ok: false, error: 'Hôm nay đạo hữu đã điểm danh rồi! Hãy quay lại vào ngày mai.' };
    }
    const nextDay = ci.claimedDays >= 7 ? 1 : ci.claimedDays + 1;
    const rewardDef = CHECKIN_REWARDS[nextDay - 1] ?? CHECKIN_REWARDS[0];
    const att = this.convertGiftcodeRewardToAttachment(rewardDef.rewards);
    const notes = this.applyMailAttachment(att);
    this.save.checkIn = {
      claimedDays: nextDay,
      lastClaimDateKey: todayKey,
    };
    this.audio.playAchievement();
    this.showToast(`Điểm danh Ngày ${nextDay}: ${notes.join(', ')}!`);
    this.persistCurrentState();
    this.pushHud();
    return { ok: true, day: nextDay, desc: rewardDef.desc };
  }

  public applyAuthUser(user: AuthUser, firstTimeLinkReward = false) {
    const wasOnTitle = this.phase === 'title';
    this.authUser = user;
    setActiveStorageUser(user.uid);
    this.accountStore = loadAccountStore();
    this.save = this.loadSave();
    if (firstTimeLinkReward && !this.save.linkRewardClaimed) {
      this.save.linkRewardClaimed = true;
      this.save.spiritStones += 300;
      this.save.guardPills += 1;
      this.showToast('Liên kết thành công! Thưởng +300 Linh Thạch & +1 Hộ Kiếp Kim Đan!');
      this.audio.playAchievement();
    } else {
      this.showToast(`Chào mừng đạo hữu ${user.displayName}!`);
    }
    if (wasOnTitle) {
      this.pushHud();
    } else {
      this.reloadRuntimeFromActiveSave(`Đã đồng bộ tài khoản [${user.displayName}].`);
    }
    if (user.uid !== 'guest') {
      void syncAccountToCloud(user.uid, this.accountStore);
    }
  }

  public async logoutCurrentUser() {
    await logoutAuthUser();
    this.authUser = null;
    setActiveStorageUser(null);
    this.accountStore = loadAccountStore();
    this.save = this.loadSave();
    this.phase = 'title';
    this.keys.clear();
    this.mouseDown = false;
    this.callbacks.onOpenModal('none');
    this.showToast('Đã đăng xuất về chế độ Khách.');
    this.pushHud();
  }

  public createPlayerGuild(name: string, emblem: number, slogan: string): { ok: true } | { ok: false; error: string } {
    if (this.save.spiritStones < 300) {
      return { ok: false, error: 'Cần 300 Linh Thạch để lập Bang Hội.' };
    }
    this.save.spiritStones -= 300;
    const realm = getRealm(this.save.realmIndex);
    const g = guildService.createGuild({
      name,
      emblem,
      slogan,
      leaderUid: this.authUser?.uid ?? 'guest',
      leaderName: this.save.playerName,
      leaderSect: this.save.sectPath ?? 'chinh_dao',
      leaderRealm: realm.name,
    });
    this.save.guildId = g.id;
    this.save.guildName = g.name;
    this.audio.playAchievement();
    this.showToast(`Thành lập bang hội [${g.name}] thành công! Mã mời: ${g.code}`);
    this.persistCurrentState();
    this.pushHud();
    return { ok: true };
  }

  public joinPlayerGuild(codeOrId: string): { ok: true } | { ok: false; error: string } {
    const realm = getRealm(this.save.realmIndex);
    const res = guildService.joinGuildByCodeOrId({
      codeOrId,
      uid: this.authUser?.uid ?? 'guest',
      name: this.save.playerName,
      sectPath: this.save.sectPath ?? 'chinh_dao',
      realmLabel: realm.name,
    });
    if (!res.ok) return res;
    this.save.guildId = res.guild.id;
    this.save.guildName = res.guild.name;
    this.audio.playChime(true);
    this.showToast(`Đã gia nhập bang hội [${res.guild.name}]!`);
    this.persistCurrentState();
    this.pushHud();
    return { ok: true };
  }

  public leavePlayerGuild() {
    this.save.guildId = null;
    this.save.guildName = null;
    this.showToast('Đã rời khỏi Bang Hội.');
    this.persistCurrentState();
    this.pushHud();
  }

  public donateToGuild(kind: 'stones' | 'herbs'): { ok: true } | { ok: false; error: string } {
    if (!this.save.guildId) return { ok: false, error: 'Bạn chưa vào Bang Hội.' };
    const today = getTodayKey();
    if (this.save.guildDonateDateKey !== today) {
      this.save.guildDonateDateKey = today;
      this.save.guildDonateCountToday = 0;
    }
    if ((this.save.guildDonateCountToday ?? 0) >= 3) {
      return { ok: false, error: 'Hôm nay đã cống hiến tối đa 3/3 lượt!' };
    }
    if (kind === 'stones') {
      if (this.save.spiritStones < 100) return { ok: false, error: 'Cần 100 Linh Thạch.' };
      this.save.spiritStones -= 100;
    } else {
      if (this.save.bloodHerbs < 2) return { ok: false, error: 'Cần ít nhất 2 Huyết Linh Thảo.' };
      this.save.bloodHerbs -= 2;
    }
    this.save.guildDonateCountToday = (this.save.guildDonateCountToday ?? 0) + 1;
    this.save.guildContribution = (this.save.guildContribution ?? 0) + 80;
    guildService.recordDonation(this.save.guildId, this.authUser?.uid ?? 'guest', 100, 80);
    this.audio.playCoinFlip();
    this.showToast('Cống hiến thành công! +80 Điểm Cống Hiến Bang.');
    this.persistCurrentState();
    this.pushHud();
    return { ok: true };
  }

  public buyGuildShopItem(itemId: 'guard_pill' | 'pet_egg' | 'tay_dao_lenh' | 'gem'): { ok: true } | { ok: false; error: string } {
    const costMap = { guard_pill: 120, pet_egg: 260, tay_dao_lenh: 320, gem: 100 };
    const cost = costMap[itemId];
    if ((this.save.guildContribution ?? 0) < cost) {
      return { ok: false, error: `Cần ${cost} điểm cống hiến Bang.` };
    }
    this.save.guildContribution = (this.save.guildContribution ?? 0) - cost;
    if (itemId === 'guard_pill') this.save.guardPills += 1;
    else if (itemId === 'pet_egg') this.save.petEggs = (this.save.petEggs ?? 0) + 1;
    else if (itemId === 'tay_dao_lenh') this.save.tayDaoLenh = (this.save.tayDaoLenh ?? 0) + 1;
    else {
      this.save.gems = this.save.gems ?? { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
      this.save.gems.hoa = (this.save.gems.hoa ?? 0) + 1;
    }
    this.audio.playCoinFlip();
    this.showToast('Đổi vật phẩm Tiệm Bang thành công!');
    this.persistCurrentState();
    this.pushHud();
    return { ok: true };
  }

  public enterGuildBoss(): { ok: true } | { ok: false; error: string } {
    const g = guildService.getGuildById(this.save.guildId);
    if (!g) return { ok: false, error: 'Bạn chưa gia nhập Bang Hội!' };
    if (g.bossDefeated) return { ok: false, error: 'Huyền Vũ Cổ Ma Tôn hôm nay đã bị tiêu diệt!' };
    const today = getTodayKey();
    if (this.save.guildBossDateKey !== today) {
      this.save.guildBossDateKey = today;
      this.save.guildBossAttemptsLeft = 2;
      this.save.guildBossChestClaimed = false;
    }
    if ((this.save.guildBossAttemptsLeft ?? 2) <= 0) {
      return { ok: false, error: 'Hôm nay đã dùng hết 2/2 lượt đánh Boss Bang!' };
    }
    this.save.guildBossAttemptsLeft = Math.max(0, (this.save.guildBossAttemptsLeft ?? 2) - 1);
    this.switchToMap('arena');
    this.px = ARENA_CENTER.x - 120;
    this.py = ARENA_CENTER.y + 40;
    this.camX = this.px;
    this.camY = this.py;
    const stats = this.getEffectiveStats();
    this.hp = stats.maxHp;
    this.hpGhost = stats.maxHp;
    this.mp = stats.maxMp;
    const bossEnemy: EnemyEntity = {
      id: 'guild_boss_huyen_vu',
      archetype: 'turtle_beast',
      name: 'Huyền Vũ Cổ Ma Tôn',
      realmLabel: 'Hóa Thần Ma Tôn',
      level: 9,
      x: ARENA_CENTER.x + 80,
      y: ARENA_CENTER.y,
      spawnX: ARENA_CENTER.x + 80,
      spawnY: ARENA_CENTER.y,
      vx: 0,
      vy: 0,
      hp: Math.max(100, g.bossHp),
      maxHp: g.bossMaxHp || GUILD_BOSS_MAX_HP,
      atk: Math.max(18, Math.round(stats.atk * 0.45)),
      speed: 52,
      radius: 42,
      tuViReward: 0,
      stoneReward: 0,
      patrolAngle: Math.PI,
      patrolTimer: 1,
      state: 'chase',
      stateTimer: 0,
      attackCooldown: 1.5,
      hitFlash: 0,
      slowTimer: 0,
      targetX: this.px,
      targetY: this.py,
      facing: -1,
      koTimer: 0,
      respawnDelay: 9999,
      dead: false,
      bossPhase: 1,
    };
    this.enemies = [bossEnemy];
    this.guildBossState = {
      active: true,
      enemyId: bossEnemy.id,
      timeLeft: 60,
      damageDealtThisRun: 0,
      bossHp: g.bossHp,
      bossMaxHp: g.bossMaxHp || GUILD_BOSS_MAX_HP,
      result: 'fighting',
    };
    this.audio.playBattleHorn();
    this.callbacks.onOpenModal('none');
    this.showToast('Huyền Vũ Cổ Ma Tôn xuất thế! Bạn có 60 giây gây sát thương tối đa!');
    this.persistCurrentState();
    this.pushHud();
    return { ok: true };
  }

  public exitGuildBoss() {
    this.guildBossState = null;
    this.teleportTo('tong_mon');
    this.pushHud();
  }

  public claimGuildBossChest(): { ok: true } | { ok: false; error: string } {
    const g = guildService.getGuildById(this.save.guildId);
    if (!g || !g.bossDefeated) return { ok: false, error: 'Boss Bang chưa bị hạ gục hôm nay.' };
    if (this.save.guildBossChestClaimed) return { ok: false, error: 'Đã nhận Rương Hạ Boss Bang hôm nay!' };
    this.save.guildBossChestClaimed = true;
    this.save.spiritStones += 400;
    this.save.gems = this.save.gems ?? { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
    this.save.gems.thuy = (this.save.gems.thuy ?? 0) + 1;
    this.save.gems.hoa = (this.save.gems.hoa ?? 0) + 1;
    this.save.petEggs = (this.save.petEggs ?? 0) + 1;
    this.save.bossPityPct = Math.min(100, (this.save.bossPityPct ?? 0) + 25);
    this.audio.playAchievement();
    this.showToast('Nhận Rương Hạ Boss Bang: +400 Thạch, +2 Ngọc, +1 Trứng, +25% Pity Boss!');
    this.persistCurrentState();
    this.pushHud();
    return { ok: true };
  }

  public createCoopRoom(): string {
    const realm = getRealm(this.save.realmIndex);
    const stats = this.getEffectiveStats();
    const code = coopService.createRoom({
      uid: this.authUser?.uid ?? 'guest',
      name: this.save.playerName,
      sectPath: this.save.sectPath ?? 'chinh_dao',
      realmLabel: realm.name,
      weapon: this.save.primaryWeapon ?? this.save.weapon,
      mapId: this.activeZoneMap,
      x: this.px,
      y: this.py,
      dir: this.pFacing,
      hp: Math.round(this.hp),
      maxHp: stats.maxHp,
      isFlying: this.isFlying,
      mount: this.save.activeMount,
      isLeader: true,
      guildTag: this.save.guildName ?? undefined,
      lastUpdate: Date.now(),
    });
    this.audio.playChime(true);
    this.showToast(`Đã lập Tổ Đội Co-op! Mã phòng: ${code}`);
    this.pushHud();
    return code;
  }

  public joinCoopRoom(code: string): { ok: true; code: string } | { ok: false; error: string } {
    const realm = getRealm(this.save.realmIndex);
    const stats = this.getEffectiveStats();
    const res = coopService.joinRoom(code, {
      uid: this.authUser?.uid ?? 'guest',
      name: this.save.playerName,
      sectPath: this.save.sectPath ?? 'chinh_dao',
      realmLabel: realm.name,
      weapon: this.save.primaryWeapon ?? this.save.weapon,
      mapId: this.activeZoneMap,
      x: this.px,
      y: this.py,
      dir: this.pFacing,
      hp: Math.round(this.hp),
      maxHp: stats.maxHp,
      isFlying: this.isFlying,
      mount: this.save.activeMount,
      isLeader: false,
      guildTag: this.save.guildName ?? undefined,
      lastUpdate: Date.now(),
    });
    if (res.ok) {
      this.audio.playChime(true);
      this.showToast(`Đã vào phòng Tổ Đội ${res.code}!`);
      this.pushHud();
    }
    return res;
  }

  public leaveCoopRoom() {
    coopService.leaveRoom();
    this.coopMembers = [];
    this.showToast('Đã rời phòng Tổ Đội.');
    this.pushHud();
  }

  public teleportToCoopMember(uid: string) {
    const mem = this.coopMembers.find((m) => m.uid === uid);
    if (!mem) return;
    if (mem.mapId && mem.mapId !== this.activeZoneMap) {
      this.switchToMap(mem.mapId as ZoneMapKey);
    }
    this.px = mem.x + 28;
    this.py = mem.y + 12;
    this.camX = this.px;
    this.camY = this.py;
    this.audio.playTeleport();
    this.showToast(`Đã dịch chuyển đến cạnh ${mem.name}!`);
    this.pushHud();
  }

  public sendCoopGift(
    toUid: string,
    payload: { kind: CoopGiftOffer['kind']; label: string; qty: number; equipItem?: EquipItem; gemKind?: GemKind }
  ): { ok: true } | { ok: false; error: string } {
    const target = this.coopMembers.find((m) => m.uid === toUid);
    if (!target) return { ok: false, error: 'Đồng đội không còn trong tổ đội.' };
    if (payload.kind === 'stones') {
      if (this.save.spiritStones < payload.qty) return { ok: false, error: 'Không đủ Linh Thạch.' };
      this.save.spiritStones -= payload.qty;
    } else if (payload.kind === 'pet_egg') {
      if ((this.save.petEggs ?? 0) < 1) return { ok: false, error: 'Không có Trứng Linh Thú.' };
      this.save.petEggs = (this.save.petEggs ?? 0) - 1;
    } else if (payload.kind === 'heal_pill') {
      if (this.save.healPills < 1) return { ok: false, error: 'Không đủ Hồi Nguyên Đan.' };
      this.save.healPills -= 1;
    } else if (payload.kind === 'guard_pill') {
      if (this.save.guardPills < 1) return { ok: false, error: 'Không đủ Hộ Kiếp Kim Đan.' };
      this.save.guardPills -= 1;
    } else if (payload.kind === 'gem' && payload.gemKind) {
      this.save.gems = this.save.gems ?? { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
      if ((this.save.gems[payload.gemKind] ?? 0) < 1) return { ok: false, error: 'Không đủ Ngọc Ngũ Hành.' };
      this.save.gems[payload.gemKind] = (this.save.gems[payload.gemKind] ?? 0) - 1;
    } else if (payload.kind === 'equip' && payload.equipItem) {
      this.save.bagGear = (this.save.bagGear ?? []).filter((e) => e.uid !== payload.equipItem!.uid);
    }

    coopService.sendGiftOffer({
      id: `gift_${Date.now().toString(36)}`,
      fromUid: this.authUser?.uid ?? 'guest',
      fromName: this.save.playerName,
      toUid: target.uid,
      toName: target.name,
      kind: payload.kind,
      label: payload.label,
      amount: payload.qty,
      equip: payload.equipItem,
      gemKind: payload.gemKind,
      createdAt: Date.now(),
      expiresAt: Date.now() + 30000,
    });
    this.audio.playCoinFlip();
    this.showToast(`Đã gửi quà [${payload.label}] tới ${target.name}!`);
    this.persistCurrentState();
    this.pushHud();
    return { ok: true };
  }

  public acceptPendingGift() {
    const g = this.pendingGift;
    if (!g) return;
    if (g.kind === 'stones') this.save.spiritStones += g.amount;
    else if (g.kind === 'pet_egg') this.save.petEggs = (this.save.petEggs ?? 0) + g.amount;
    else if (g.kind === 'heal_pill') this.save.healPills += g.amount;
    else if (g.kind === 'guard_pill') this.save.guardPills += g.amount;
    else if (g.kind === 'gem' && g.gemKind) {
      this.save.gems = this.save.gems ?? { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };
      this.save.gems[g.gemKind] = (this.save.gems[g.gemKind] ?? 0) + g.amount;
    } else if (g.kind === 'equip' && g.equip) {
      this.save.bagGear = [g.equip, ...(this.save.bagGear ?? [])];
    }
    coopService.clearGiftOffer(g.id);
    this.pendingGift = null;
    this.audio.playAchievement();
    this.showToast(`Đã nhận quà [${g.label}] từ ${g.fromName}!`);
    this.persistCurrentState();
    this.pushHud();
  }

  public declinePendingGift() {
    if (this.pendingGift) {
      coopService.clearGiftOffer(this.pendingGift.id);
      this.pendingGift = null;
      this.showToast('Đã từ chối món quà.');
      this.pushHud();
    }
  }

  public challengeCoopDuel(targetUid: string) {
    const target = this.coopMembers.find((m) => m.uid === targetUid);
    if (!target) return;
    this.pvpOppName = target.name;
    this.pvpOppUid = target.uid;
    this.pvpOppSect = target.sectPath;
    this.pvpOppWeapon = target.weapon;
    this.pvpOppIsAi = Boolean(target.isAi);
    if (!target.isAi && coopService.isOnline()) {
      coopService.sendDuelInvite({
        id: `duel_${Date.now().toString(36)}`,
        fromUid: this.authUser?.uid ?? 'guest',
        fromName: this.save.playerName,
        fromWeapon: this.save.primaryWeapon ?? this.save.weapon,
        fromSect: this.save.sectPath ?? 'chinh_dao',
        toUid: target.uid,
        toName: target.name,
        status: 'pending',
        createdAt: Date.now(),
      });
    }
    this.startPvpDuelOnArena(target.name, target.maxHp || 650);
  }

  public respondDuelInvite(accept: boolean) {
    const inv = this.pendingDuelInvite;
    this.pendingDuelInvite = null;
    if (accept && inv) {
      this.pvpOppUid = inv.fromUid;
      this.pvpOppName = inv.fromName;
      this.pvpOppSect = inv.fromSect;
      this.pvpOppWeapon = inv.fromWeapon;
      this.pvpOppIsAi = false;
      this.startPvpDuelOnArena(inv.fromName, this.getEffectiveStats().maxHp);
    } else {
      this.showToast('Đã từ chối lời khiêu chiến tỷ thí.');
    }
    this.pushHud();
  }

  private startPvpDuelOnArena(opponentName: string, oppMaxHpRaw: number) {
    this.save.activeMount = 'none';
    this.isFlying = false;
    this.switchToMap('arena');
    this.px = ARENA_CENTER.x - 130;
    this.py = ARENA_CENTER.y;
    this.camX = ARENA_CENTER.x;
    this.camY = ARENA_CENTER.y;
    const stats = this.getEffectiveStats();
    this.hp = stats.maxHp;
    this.hpGhost = stats.maxHp;
    this.mp = stats.maxMp;
    const oppMaxHp = Math.max(stats.maxHp, oppMaxHpRaw);
    const oppEnemy: EnemyEntity & { fighter: TournamentFighter } = {
      id: 'pvp_duel_opponent',
      archetype: 'wolf',
      name: opponentName,
      realmLabel: 'Tỷ Thí Đạo Hữu',
      level: this.save.realmIndex + 1,
      x: ARENA_CENTER.x + 130,
      y: ARENA_CENTER.y,
      spawnX: ARENA_CENTER.x + 130,
      spawnY: ARENA_CENTER.y,
      vx: 0,
      vy: 0,
      hp: oppMaxHp,
      maxHp: oppMaxHp,
      atk: Math.max(12, Math.round(stats.atk * 0.48)),
      speed: 132,
      radius: 18,
      tuViReward: 0,
      stoneReward: 0,
      patrolAngle: Math.PI,
      patrolTimer: 1,
      state: 'chase',
      stateTimer: 0,
      attackCooldown: 1.0,
      hitFlash: 0,
      slowTimer: 0,
      targetX: this.px,
      targetY: this.py,
      facing: -1,
      koTimer: 0,
      respawnDelay: 9999,
      dead: false,
      fighter: {
        id: this.pvpOppUid || 'pvp_opp',
        name: opponentName,
        realmLabel: 'Tỷ Thí',
        weapon: this.pvpOppWeapon,
        powerRating: Math.round(stats.atk * 10 + stats.maxHp * 0.5),
        isPlayer: false,
        accent: '#f87171',
      },
    };
    this.enemies = [oppEnemy];
    this.arenaOpponent = oppEnemy;
    this.pvpDuelState = {
      active: true,
      phase: 'countdown',
      countdown: 3.0,
      timer: 90,
      opponentUid: this.pvpOppUid || 'pvp_opp',
      opponentName,
      opponentSect: this.pvpOppSect,
      opponentWeapon: this.pvpOppWeapon,
      opponentHp: oppMaxHp,
      opponentMaxHp: oppMaxHp,
      playerScore: this.pvpPlayerScore,
      opponentScore: this.pvpOppScore,
      winnerName: null,
      isAi: this.pvpOppIsAi,
    };
    this.callbacks.onOpenModal('none');
    this.showToast(`Tỷ thí 1vs1 với ${opponentName} tại Võ Đài Thái Cực!`);
    this.pushHud();
  }

  public rematchPvpDuel() {
    this.startPvpDuelOnArena(this.pvpOppName || this.pvpDuelState?.opponentName || 'Đối Thủ', this.pvpDuelState?.opponentMaxHp || 650);
  }

  public exitPvpDuel() {
    this.pvpDuelState = null;
    this.arenaOpponent = null;
    this.teleportTo('tong_mon');
    this.pushHud();
  }

  private handleResize = () => {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.vw = window.innerWidth;
    this.vh = window.innerHeight;
    this.canvas.width = Math.floor(this.vw * this.dpr);
    this.canvas.height = Math.floor(this.vh * this.dpr);
    this.canvas.style.width = `${this.vw}px`;
    this.canvas.style.height = `${this.vh}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const tag = (document.activeElement?.tagName ?? '').toUpperCase();
    if (this.inputFocused || tag === 'INPUT' || tag === 'TEXTAREA') {
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'F1'].includes(e.code)) {
      e.preventDefault();
    }
    this.audio.unlock();
    if (this.phase === 'title') {
      if ((e.code === 'Enter' || e.code === 'Space') && canGuestContinue(this.authUser)) {
        this.continueAsGuest();
      }
      return;
    }
    if (e.code === 'Escape') {
      if (this.photoMode) {
        this.togglePhotoMode();
        return;
      }
      if (this.modalOpen) {
        this.callbacks.onOpenModal('none');
        return;
      }
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.togglePause();
      }
      return;
    }
    if (e.code === 'KeyP') {
      if (this.phase === 'playing' && !this.modalOpen && !this.activeDialogue) {
        this.togglePhotoMode();
      }
      return;
    }
    if (e.code === 'F1') {
      if (this.phase === 'playing') this.callbacks.onOpenModal('guide');
      return;
    }
    // Strict input lock when any modal or NPC dialogue is open, or in Photo Mode
    if (this.phase !== 'playing' || this.modalOpen || this.activeDialogue || this.photoMode) return;

    this.keys.add(e.code);
    if (e.repeat) return;

    if (e.code === 'Space') this.handleSpaceAction();
    else if (e.code === 'KeyO') this.callbacks.onOpenModal('coop_party');
    else if (e.code === 'KeyX') this.activateSectSkill();
    else if (e.code === 'KeyZ') this.toggleAutoBattle();
    else if (e.code === 'KeyN') this.activateFormation();
    else if (e.code === 'KeyY') this.activateBattleTalisman();
    else if (e.code === 'KeyR') this.usePill('heal_pill');
    else if (e.code === 'KeyF') this.toggleFlight();
    else if (e.code === 'KeyG') this.toggleMount();
    else if (e.code === 'KeyB') this.startBreakthroughOrMeditate();
    else if (e.code === 'KeyE') this.tryInteract();
    else if (e.code === 'KeyH') this.toggleCompanion();
    else if (e.code === 'KeyV') this.triggerComboSkill();
    else if (e.code === 'KeyT') this.openTournamentModal();
    else if (e.code === 'KeyM') this.callbacks.onOpenModal('world_map');
    else if (e.code === 'KeyI') this.callbacks.onOpenModal('inventory');
    else if (e.code === 'KeyC') this.callbacks.onOpenModal('character');
    else if (e.code === 'KeyK') this.callbacks.onOpenModal('codex');
    else if (e.code === 'Digit1') this.triggerSkill(0);
    else if (e.code === 'Digit2') this.triggerSkill(1);
    else if (e.code === 'Digit3') this.triggerSkill(2);
    else if (e.code === 'Digit4') this.triggerSkill(3);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handleWindowBlur = () => {
    this.keys.clear();
    this.mouseDown = false;
  };

  private handleMouseMove = (e: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseScreenX = e.clientX - rect.left;
    this.mouseScreenY = e.clientY - rect.top;
  };

  private handleMouseDown = (e: MouseEvent) => {
    if (e.button !== 0) return;
    this.audio.unlock();
    this.mouseDown = true;
    this.performBasicAttack(true);
  };

  private handleMouseUp = () => {
    this.mouseDown = false;
  };
}
