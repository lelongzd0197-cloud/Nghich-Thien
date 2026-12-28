export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type ZoneId =
  | 'dong_phu'
  | 'tong_mon'
  | 'rung_yeu_thu'
  | 'bang_nguyen'
  | 'vo_dai'
  | 'tien_khu'
  | 'thien_ma_dien'
  | 'thap_tran_yeu'
  | 'sa_mac'
  | 'co_chien_truong'
  | 'dong_hai';

export type WeaponId = 'kiem' | 'truong' | 'cung' | 'dao' | 'quyen' | 'quat';

export type SectPathId = 'chinh_dao' | 'ma_dao' | 'luyen_the' | 'di_toc' | 'tan_tu';

export type SectRankId = 'ngoai_mon' | 'noi_mon' | 'duong_chu' | 'truong_lao' | 'chi_ton';

export type MeridianBranchId = 'phat_thien' | 'huyen_linh' | 'bat_diet';

export type FormationId = 'tu_linh' | 'cuu_cung' | 'chu_tuoc';

export type BattleTalismanId =
  | 'thunder_talisman'
  | 'blink_talisman'
  | 'shield_talisman'
  | 'sword_swarm_talisman';

export type DivinationId = 'dai_cat' | 'tai_loc' | 'chien_than' | 'dan_than';

export type RandomEncounterKind = 'hermit' | 'meteor' | 'merchant' | 'demon_stele';

export type MountId = 'none' | 'fox' | 'crane' | 'golden_gourd';

export type HerbSeedKind = 'blood_herb' | 'heaven_herb';

export type PillKind = 'heal_pill' | 'tuvi_pill' | 'guard_pill';

export type NpcId =
  | 'thanh_hu'
  | 'mac_phong'
  | 'bach_lien'
  | 'giam_khao'
  | 'chuong_quy'
  | 'thiet_chuy'
  | 'thien_co';

export type RarityId = 'pham' | 'linh' | 'huyen' | 'dia' | 'thien' | 'than';

export type EquipSlot = 'weapon' | 'robe' | 'jade' | 'artifact';

export type GemKind = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho';

export type CompanionId = 'tieu_linh_nhi' | 'thiet_nguu' | 'lanh_nguyet';

export type PetKind = 'fire_dragon' | 'ice_cat' | 'thunder_bird';

export type FishKind = 'silver_carp' | 'jade_fish' | 'golden_dragon_fish' | 'hai_long_fish';

export type WeatherKind =
  | 'Quang đãng'
  | 'Mưa hoa đào'
  | 'Hoa đào Phi Vũ'
  | 'Mưa Linh Vũ'
  | 'Linh vụ'
  | 'Tuyết rơi'
  | 'Tuyết Bay'
  | 'Bão Cát Sa Mạc'
  | 'Hải Phong Thanh Mát';

export type TileType =
  | 'grass'
  | 'grass_dark'
  | 'grass_autumn'
  | 'grass_mist'
  | 'stone_path'
  | 'plaza_stone'
  | 'plaza_border'
  | 'water'
  | 'water_edge'
  | 'bridge'
  | 'dirt'
  | 'altar_stone'
  | 'cliff'
  | 'snow'
  | 'snow_deep'
  | 'ice'
  | 'snow_path'
  | 'ruin_stone'
  | 'ruin_dark'
  | 'demon_floor'
  | 'lava_crack'
  | 'tower_floor'
  | 'sand'
  | 'sand_dune'
  | 'oasis_water'
  | 'oasis_grass'
  | 'deep_sea'
  | 'shallow_sea'
  | 'coral_sand'
  | 'battle_ground'
  | 'charred_ground';

export type PropKind =
  | 'sect_hall'
  | 'side_pavilion'
  | 'sect_gate'
  | 'market_stall'
  | 'notice_board'
  | 'well'
  | 'lantern'
  | 'stone_lantern'
  | 'banner'
  | 'peach_tree'
  | 'bamboo'
  | 'maple_tree'
  | 'pine_tree'
  | 'boulder'
  | 'flower_wild'
  | 'alchemy_furnace'
  | 'stele'
  | 'brazier'
  | 'crystal_purple'
  | 'blood_altar'
  | 'snow_pine'
  | 'ice_pillar_prop'
  | 'ice_lotus'
  | 'dragon_pillar'
  | 'arena_spectator'
  | 'xianxu_portal'
  | 'ancient_chest'
  | 'extract_circle'
  | 'demon_pillar'
  | 'demon_throne'
  | 'tran_yeu_tower'
  | 'forge_anvil'
  | 'fishing_dock'
  | 'sect_stele'
  | 'pet_nest'
  | 'oasis_palm'
  | 'cactus'
  | 'skeleton_prop'
  | 'dead_tree'
  | 'desert_ruin_gate'
  | 'siege_tower'
  | 'talisman_desk'
  | 'shared_vault'
  | 'capture_flag'
  | 'broken_sword'
  | 'coral'
  | 'thuy_dinh'
  | 'divination_table';

export type PropInteractableKind =
  | 'notice_board'
  | 'alchemy_furnace'
  | 'stele'
  | 'xianxu_portal'
  | 'ancient_chest'
  | 'tran_yeu_tower'
  | 'forge_anvil'
  | 'fishing_dock'
  | 'sect_stele'
  | 'pet_nest'
  | 'marriage_tree'
  | 'siege_tower_left'
  | 'siege_tower_right'
  | 'talisman_desk'
  | 'shared_vault';

export interface WorldProp {
  id: string;
  kind: PropKind;
  x: number;
  y: number;
  collidable: boolean;
  colW: number;
  colH: number;
  colOffsetY?: number;
  glowColor?: string;
  glowRadius?: number;
  interactable?: PropInteractableKind;
  label?: string;
  chestOpened?: boolean;
}

export interface RealmDef {
  id: number;
  name: string;
  stage: 'luyen_khi' | 'truc_co' | 'kim_dan' | 'nguyen_anh' | 'hoa_than' | 'tien_nhan';
  requiredTuVi: number;
  maxHp: number;
  maxMp: number;
  baseAtk: number;
  baseDef: number;
  speedBonus: number;
  isMajorBreakthrough: boolean;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  element: string;
  accent: string;
  atkMult: number;
  critChance: number;
  range: number;
  attackCooldown: number;
  description: string;
  skills: [SkillDef, SkillDef, SkillDef, SkillDef];
}

export type SkillIconKind =
  | 'wave'
  | 'orbit_swords'
  | 'giant_sword'
  | 'sword_rain'
  | 'frost_bolt'
  | 'triple_lightning'
  | 'ice_pillar'
  | 'wuxing_array'
  | 'fan_arrows'
  | 'phoenix_arrow'
  | 'dash_shadow'
  | 'fire_rain'
  | 'flame_slash'
  | 'crimson_cleave'
  | 'blood_dash'
  | 'hell_blade'
  | 'earth_punch'
  | 'iron_guard'
  | 'quake_slam'
  | 'thunder_fist'
  | 'wind_blade'
  | 'spirit_whirl'
  | 'heal_breeze'
  | 'sky_hurricane';

export interface SkillDef {
  slot: 1 | 2 | 3 | 4;
  name: string;
  shortDesc: string;
  mpCost: number;
  cooldown: number;
  color: string;
  kind: SkillIconKind;
  isUltimate?: boolean;
}

export type EnemyArchetype =
  | 'wolf'
  | 'fox'
  | 'bear'
  | 'dragon_boss'
  | 'snow_ape'
  | 'ice_golem'
  | 'ruin_guardian'
  | 'fire_demon_boss'
  | 'ma_de_boss'
  | 'ma_de_clone'
  | 'sand_mummy'
  | 'sand_lizard'
  | 'scorpion_boss'
  | 'sea_serpent'
  | 'turtle_beast'
  | 'dong_hai_giao_vuong'
  | 'battlefield_boss';

export interface DragonSegment {
  x: number;
  y: number;
}

export interface EnemyEntity {
  id: string;
  archetype: EnemyArchetype;
  name: string;
  realmLabel: string;
  level: number;
  x: number;
  y: number;
  spawnX: number;
  spawnY: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  tuViReward: number;
  stoneReward: number;
  patrolAngle: number;
  patrolTimer: number;
  state: 'patrol' | 'chase' | 'windup' | 'attack' | 'recover' | 'ko';
  stateTimer: number;
  attackCooldown: number;
  hitFlash: number;
  slowTimer: number;
  burnTimer?: number;
  burnDps?: number;
  burrowTimer?: number;
  burrowTargetX?: number;
  burrowTargetY?: number;
  targetX: number;
  targetY: number;
  facing: number;
  koTimer: number;
  respawnDelay: number;
  dead: boolean;
  isTowerElite?: boolean;
  isSiegeUnit?: boolean;
  bossAttackPattern?: 0 | 1 | 2;
  bossChargeAngle?: number;
  bossPhase?: 1 | 2;
  phaseCutsceneTimer?: number;
  dragonSegments?: DragonSegment[];
}

export interface HerbNode {
  id: string;
  x: number;
  y: number;
  name: string;
  harvested: boolean;
  respawnTimer: number;
}

export type FarmPlotStatus = 'empty' | 'growing' | 'ready';

export interface FarmPlot {
  index: number;
  x: number;
  y: number;
  status: FarmPlotStatus;
  seedKind: HerbSeedKind;
  progress: number;
  growDuration: number;
}

export interface NpcEntity {
  id: NpcId;
  name: string;
  title: string;
  role: 'story' | 'combat' | 'alchemy';
  x: number;
  y: number;
  facing: number;
  greeting: string;
  accent: string;
}

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  targetType: 'kill_any' | 'harvest_herb' | 'craft_pill' | 'breakthrough' | 'kill_boss';
  targetCount: number;
  rewardTuVi: number;
  rewardStones: number;
  rewardPills: number;
}

export interface QuestState {
  id: string;
  progress: number;
  accepted: boolean;
  completed: boolean;
  claimed: boolean;
}

export interface StoryQuestState {
  id: string;
  progress: number;
  accepted: boolean;
  completed: boolean;
  claimed: boolean;
}

export interface MountDef {
  id: Exclude<MountId, 'none'>;
  name: string;
  description: string;
  speedBonusPct: number;
  canCrossWater: boolean;
  costStones?: number;
  costIceCrystals?: number;
  costDragonPearls?: number;
  costYellowSand?: number;
  costScorpionPearls?: number;
  accent: string;
}

export interface AlchemyRecipeDef {
  id: PillKind;
  name: string;
  description: string;
  bloodHerbCost: number;
  heavenHerbCost: number;
  dragonPearlCost: number;
  stoneCost: number;
}

export type AffixKind =
  | 'crit_chance'
  | 'crit_dmg'
  | 'lifesteal'
  | 'cdr'
  | 'boss_dmg'
  | 'move_speed'
  | 'stone_bonus';

export interface AffixStat {
  kind: AffixKind;
  value: number;
  label: string;
}

export type ArtifactVisualKind = 'taiji' | 'lotus_lamp' | 'ice_orb' | 'sand_gourd' | 'demon_seal' | 'sea_pearl';

export type MythicWeaponEffect =
  | 'sword_beam'
  | 'frost_aoe'
  | 'tri_fire_arrow'
  | 'dragon_scale'
  | 'phoenix_staff'
  | 'fire_wave_dao'
  | 'thunder_aoe_quyen'
  | 'jade_whirl_quat';

export interface EquipItem {
  uid: string;
  templateId: string;
  name: string;
  slot: EquipSlot;
  rarity: RarityId;
  enhanceLevel: number; // 0..5 (+15% stats per level)
  primaryValue: number; // ATK / MaxHP / MaxMP / Artifact Power
  secondaryValue: number; // Crit% / DEF% / MP Regen / Cooldown bonus
  artifactKind?: ArtifactVisualKind;
  mythicEffect?: MythicWeaponEffect;
  weaponType?: WeaponId;
  setId?: SectPathId;
  affixes: AffixStat[];
  sockets: Array<GemKind | null>;
  slotCount: number;
}

export interface CompanionSaveState {
  unlocked: boolean;
  level: number; // 1..5
  affinity: number; // 0..100
  bonded: boolean;
}

export interface PetSaveState {
  unlocked: boolean;
  stage: 1 | 2 | 3;
  xp: number;
}

export interface AuctionBidEntry {
  bidder: string;
  amount: number;
  quote: string;
  isPlayer: boolean;
}

export interface AuctionItemPayload {
  title: string;
  subtitle: string;
  rarity: RarityId;
  rewardKind: 'equip' | 'guard_pill' | 'heaven_seeds' | 'gem' | 'pet_egg';
  equip?: EquipItem;
  gemKind?: GemKind;
  startPrice: number;
}

export interface AuctionHudState {
  active: boolean;
  item: AuctionItemPayload;
  currentBid: number;
  highestBidder: string;
  playerIsHighest: boolean;
  timeRemaining: number;
  logs: AuctionBidEntry[];
  settled: boolean;
  wonByPlayer: boolean;
}

export interface GroundLootDrop {
  id: string;
  x: number;
  y: number;
  rarity: RarityId;
  label: string;
  age: number;
  kind:
    | 'equip'
    | 'gem'
    | 'pet_egg'
    | 'rage_talisman'
    | 'tuvi_talisman'
    | 'marrow_pill'
    | 'tribulation_talisman'
    | 'dragon_pearl'
    | 'dragon_scale'
    | 'ice_crystal'
    | 'yellow_sand'
    | 'scorpion_pearl'
    | 'fire_heart'
    | 'ma_de_soul'
    | 'east_sea_pearl'
    | 'heaven_seed'
    | 'stones';
  equip?: EquipItem;
  gemKind?: GemKind;
  amount: number;
}

export interface TowerBuffDef {
  id: string;
  name: string;
  desc: string;
  atkPct?: number;
  hpPct?: number;
  healPct?: number;
  cdrPct?: number;
  lifestealPct?: number;
  autoLightning?: boolean;
}

export interface ExtractionStateHud {
  active: boolean;
  timeLeft: number; // 180s
  chestsOpened: number;
  totalChests: number;
  extractProgress: number; // 0..3s
  lootStones: number;
  lootItemsCount: number;
  lootSummary: string[];
  channelLabel: string | null;
  channelProgress: number; // 0..1.5s
}

export interface SiegeHudState {
  active: boolean;
  wave: number;
  maxWaves: number;
  gateHp: number;
  gateMaxHp: number;
  leftTowerActive: boolean;
  rightTowerActive: boolean;
  enemiesLeft: number;
  result: 'fighting' | 'victory' | 'defeat';
}

export interface TowerHudState {
  active: boolean;
  floor: number;
  enemiesLeft: number;
  accumulatedStones: number;
  accumulatedTuVi: number;
  accumulatedEssence: number;
  choosingBuff: boolean;
  buffChoices: TowerBuffDef[];
  activeBuffIds: string[];
  result: 'fighting' | 'defeat';
}

export interface BossRushHudState {
  active: boolean;
  stage: 1 | 2 | 3; // 1 Dragon, 2 Fire Demon, 3 Thiên Ma Đế
  elapsedSec: number;
  result: 'fighting' | 'victory' | 'defeat';
  grade?: 'S' | 'A' | 'B';
}

export interface FishingHudState {
  active: boolean;
  phase: 'casting' | 'bite' | 'reeling';
  cursor: number; // 0..1
  zoneMin: number;
  zoneMax: number;
  lastCatch?: { name: string; rarity: RarityId; desc: string } | null;
}

export interface MeridianState {
  unlockedNodes: string[];
  spentPoints: number;
}

export interface DailyQuestItem {
  id: string;
  title: string;
  desc: string;
  type: 'kill_any' | 'craft_or_farm' | 'boss_or_tower';
  target: number;
  progress: number;
  done: boolean;
}

export interface DailyQuestsState {
  dateKey: string;
  items: DailyQuestItem[];
  chestClaimed: boolean;
}

export interface BattlefieldHudState {
  active: boolean;
  timeLeft: number;
  allyScore: number;
  enemyScore: number;
  flags: Array<{
    id: 'top' | 'mid' | 'bot';
    label: string;
    owner: 'ally' | 'enemy' | 'neutral';
    progress: number; // -1..1
  }>;
  respawnTimer: number;
  bossActive: boolean;
  kuangZhanTimer: number;
  result: 'fighting' | 'victory' | 'defeat';
  meritEarned: number;
}

export interface RandomEncounterHudState {
  active: boolean;
  kind: RandomEncounterKind;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  timeLeft: number;
  opened: boolean;
}

export interface SharedStashItem {
  id: string;
  kind: 'equip' | 'gem' | 'guard_pill' | 'pet_egg' | 'material';
  label: string;
  rarity: RarityId;
  amount: number;
  equip?: EquipItem;
  gemKind?: GemKind;
  materialKey?:
    | 'dragonPearls'
    | 'dragonScales'
    | 'iceCrystals'
    | 'yellowSandGems'
    | 'scorpionVenomPearls'
    | 'fireDemonHearts'
    | 'maDeSouls'
    | 'eastSeaPearls';
}

export interface AccountSaveStore {
  version: '1.0';
  activeSlot: 0 | 1 | 2;
  slots: [SaveData | null, SaveData | null, SaveData | null];
  sharedStash: SharedStashItem[];
}

export interface SaveSlotSummary {
  slotIndex: 0 | 1 | 2;
  empty: boolean;
  playerName: string;
  sectPath: SectPathId;
  realmName: string;
  realmIndex: number;
  hasStarted?: boolean;
  updatedAt: number;
  totalKills: number;
  spiritStones: number;
}

export type ModalType =
  | 'none'
  | 'world_map'
  | 'inventory'
  | 'manual'
  | 'character'
  | 'notice_board'
  | 'alchemy'
  | 'dialogue'
  | 'story_complete'
  | 'tournament'
  | 'bao_cac'
  | 'achievements'
  | 'tower'
  | 'forge'
  | 'sect_manage'
  | 'codex'
  | 'boss_rush'
  | 'ending'
  | 'sect_select'
  | 'daily_quests'
  | 'shared_stash'
  | 'divination'
  | 'talisman_craft'
  | 'merit_shop'
  | 'guide'
  | 'encounter'
  | 'auth'
  | 'leaderboard'
  | 'coop_party'
  | 'gift_picker'
  | 'guild'
  | 'mail'
  | 'checkin';

export type TournamentTierId = 'luyen_khi' | 'truc_co' | 'kim_dan';

export interface TournamentFighter {
  id: string;
  name: string;
  realmLabel: string;
  weapon: WeaponId;
  powerRating: number;
  isPlayer: boolean;
  accent: string;
  title?: string;
}

export interface TournamentMatch {
  id: string;
  round: 0 | 1 | 2;
  slot: number;
  a: TournamentFighter | null;
  b: TournamentFighter | null;
  winnerId: string | null;
}

export interface TournamentState {
  tier: TournamentTierId;
  currentRound: 0 | 1 | 2;
  matches: TournamentMatch[];
  status: 'bracket' | 'fighting' | 'eliminated' | 'champion';
  championRewardClaimed: boolean;
}

export interface ArenaHudState {
  active: boolean;
  phase: 'countdown' | 'fighting' | 'victory_round' | 'victory_champion' | 'defeat';
  countdownValue: number;
  matchTimer: number;
  roundLabel: string;
  opponentName: string;
  opponentRealm: string;
  opponentWeapon: WeaponId;
  opponentHp: number;
  opponentMaxHp: number;
  tierLabel: string;
}

export interface InventorySnapshot {
  spiritStones: number;
  bloodHerbs: number;
  heavenHerbs: number;
  bloodSeeds: number;
  heavenSeeds: number;
  dragonPearls: number;
  iceCrystals: number;
  healPills: number;
  tuViPills: number;
  guardPills: number;
  rageTalismans: number;
  tuViTalismans: number;
  marrowPills: number;
  tribulationTalismans: number;
  peachTokens: number;
  petEggs: number;
  ascensionEssence: number;
  yellowSandGems: number;
  scorpionVenomPearls: number;
  fireDemonHearts: number;
  maDeSouls: number;
  eastSeaPearls: number;
  dragonScales: number;
  tayDaoLenh: number;
  fishCount: number;
  gems: Record<GemKind, number>;
}

export interface DialoguePayload {
  npcId: NpcId;
  npcName: string;
  npcTitle: string;
  text: string;
  portraitDataUrl: string;
  mode: 'chat' | 'shop';
  canAcceptStory: boolean;
  canClaimStory: boolean;
  storyActionLabel?: string;
  storyQuestTitle?: string;
}

export interface SaveData {
  version?: string;
  updatedAt?: number;
  playerName: string;
  sectPath?: SectPathId;
  realmIndex: number;
  realm?: string;
  hasStarted?: boolean;
  tuVi: number;
  spiritStones: number;
  bloodHerbs: number;
  heavenHerbs: number;
  bloodSeeds: number;
  heavenSeeds: number;
  dragonPearls: number;
  iceCrystals: number;
  healPills: number;
  tuViPills: number;
  guardPills: number;
  guardPillBuffPct: number;
  unlockedMounts: Array<Exclude<MountId, 'none'>>;
  activeMount: MountId;
  currentZone: ZoneId;
  weapon: WeaponId;
  totalKills: number;
  bossKills: number;
  bestRealmIndex: number;
  quests: QuestState[];
  storyQuests: StoryQuestState[];
  storyActOneComplete: boolean;
  storyActTwoComplete?: boolean;
  farmPlots: Array<{ status: FarmPlotStatus; seedKind: HerbSeedKind; progress: number }>;
  timeOfDay: number;
  muted: boolean;
  volume: number;
  arenaChampion?: boolean;
  arenaBestTier?: TournamentTierId;

  // Lượt 10: Gear & Artifacts
  equippedGear?: Partial<Record<EquipSlot, EquipItem | null>>;
  bagGear?: EquipItem[];

  // Lượt 11: Companions & Tàng Kinh Các Passives
  companions?: Record<CompanionId, CompanionSaveState>;
  activeCompanion?: CompanionId | null;
  learnedPassives?: string[];

  // Lượt 12 & 15: Settings / Mobile / Graphics
  mobileMode?: 'auto' | 'on' | 'off';
  graphicsQuality?: 'high' | 'smooth';
  showFps?: boolean;

  // Lượt 13: Achievements & Titles & Siege
  achievementsUnlocked?: string[];
  achievementsClaimed?: string[];
  unlockedTitles?: string[];
  equippedTitle?: string;
  siegeBestWave?: number;
  alchemySupremeCount?: number;
  xianxuBestChests?: number;

  // Lượt 14 & 16: Ending, Tower & Ascension
  demonEmperorDefeated?: boolean;
  towerBestFloor?: number;
  ascensionLevel?: number;
  ascensionEssence?: number;

  // Lượt 17: Socket Gems & Rare Materials
  gems?: Record<GemKind, number>;
  dragonScales?: number;
  yellowSandGems?: number;
  scorpionVenomPearls?: number;
  fireDemonHearts?: number;
  maDeSouls?: number;
  eastSeaPearls?: number;

  // Lượt 18: Fishing
  fishCaughtTotal?: number;
  fishBag?: Record<FishKind, number>;

  // Lượt 19: Sect Management & Codex
  sectName?: string;
  sectBuildings?: { spiritArray: number; herbGarden: number; swordPavilion: number };
  lastOfflineCollectTs?: number;
  codexKills?: Record<string, number>;
  codexItems?: string[];
  codexCollectibles?: Record<string, number>;
  codexMilestonesClaimed?: number[];

  // Lượt 20: Marriage & Gifts
  peachTokens?: number;

  // Lượt 21: Cosmetics & Boss Rush
  outfitId?: string;
  backAccId?: string;
  hairId?: string;
  unlockedOutfits?: string[];
  unlockedBackAccs?: string[];
  unlockedHairs?: string[];
  bossRushTop5?: Array<{ timeSec: number; grade: 'S' | 'A' | 'B'; date: string }>;

  // Lượt 22: Pet System
  petEggs?: number;
  eggIncubator?: { remaining: number } | null;
  pets?: Record<PetKind, PetSaveState>;
  activePet?: PetKind | null;

  // Lượt 25: Consumables & Boss Pity
  rageTalismans?: number;
  tuViTalismans?: number;
  marrowPills?: number;
  tribulationTalismans?: number;
  permanentHpBonus?: number;
  bossPityPct?: number;

  // Lượt 26-35: Sects, Battlefield, Dao Tam, Daily, Meridians, Formations, Divination, Talismans
  meritPoints?: number;
  tayDaoLenh?: number;
  daoTam?: number; // -100..100
  dailyQuests?: DailyQuestsState;
  meridians?: MeridianState;
  unlockedFormations?: FormationId[];
  equippedFormation?: FormationId;
  talismans?: Record<BattleTalismanId, { normal: number; gold: number }>;
  equippedTalisman?: BattleTalismanId;
  divinationDateKey?: string;
  divinationBuff?: DivinationId | null;

  // Chuyên Tu 1 Vũ Khí Bản Mệnh
  primaryWeapon?: WeaponId;

  // Lượt 40: Bang Hội
  guildId?: string | null;
  guildName?: string | null;
  guildEmblem?: number;
  guildContribution?: number;
  guildDonateDateKey?: string;
  guildDonateCountToday?: number;
  guildBossDateKey?: string;
  guildBossAttemptsLeft?: number;
  guildBossChestClaimed?: boolean;

  // Lượt 41: Hộp Thư, Giftcode, Điểm Danh 7 Ngày
  mails?: MailItem[];
  redeemedGiftcodes?: string[];
  checkIn?: CheckInState;
  welcomeMailSent?: boolean;

  // Lượt 36: Quà liên kết Google/Facebook lần đầu
  linkRewardClaimed?: boolean;
}

export interface MailAttachment {
  spiritStones?: number;
  healPills?: number;
  guardPills?: number;
  tuViTalismans?: number;
  rageTalismans?: number;
  marrowPills?: number;
  petEggs?: number;
  tayDaoLenh?: number;
  meritPoints?: number;
  bossPityPct?: number;
  gems?: Partial<Record<GemKind, number>>;
  equip?: EquipItem;
  unlockTitle?: string;
}

export interface MailItem {
  id: string;
  title: string;
  body: string;
  sender: string;
  createdAt: number;
  claimed: boolean;
  read: boolean;
  attachments: MailAttachment;
}

export interface CheckInState {
  claimedDays: number; // 0..7
  lastClaimDateKey: string;
}

export interface AuthUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  provider: 'guest' | 'email' | 'google' | 'facebook';
  isGuest?: boolean;
  linkedEmail?: boolean;
  linkedGoogle?: boolean;
  linkedFacebook?: boolean;
  linkRewardClaimed?: boolean;
}

export type ChatChannelId = 'world' | 'party' | 'guild';

export interface ChatMessage {
  id: string;
  channel: ChatChannelId;
  uid: string;
  senderName: string;
  sectPath: SectPathId;
  realmLabel: string;
  guildTag?: string;
  text: string;
  ts: number;
  isHighlight?: boolean;
}

export interface LeaderboardEntry {
  uid: string;
  name: string;
  sectPath: SectPathId;
  guildTag?: string;
  title?: string;
  realmIndex: number;
  realmName: string;
  ascensionLevel: number;
  powerScore: number;
  towerBestFloor: number;
  bossRushBestSec: number;
  isSelf?: boolean;
}

export interface GlobalAnnouncement {
  id: string;
  text: string;
  color?: string;
  ts: number;
}

export interface CoopMember {
  uid: string;
  name: string;
  sectPath: SectPathId;
  realmLabel: string;
  weapon: WeaponId;
  mapId: string;
  x: number;
  y: number;
  renderX?: number;
  renderY?: number;
  dir: number;
  hp: number;
  maxHp: number;
  isFlying: boolean;
  mount: MountId;
  isLeader: boolean;
  isAi?: boolean;
  guildTag?: string;
  lastUpdate: number;
}

export interface CoopGiftOffer {
  id: string;
  fromUid: string;
  fromName: string;
  toUid: string;
  toName: string;
  label: string;
  kind: 'equip' | 'gem' | 'heal_pill' | 'guard_pill' | 'pet_egg' | 'stones';
  amount: number;
  equip?: EquipItem;
  gemKind?: GemKind;
  createdAt: number;
  expiresAt: number;
}

export interface CoopDuelInvite {
  id: string;
  fromUid: string;
  fromName: string;
  fromWeapon: WeaponId;
  fromSect: SectPathId;
  toUid: string;
  toName: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: number;
}

export interface PvpDuelHudState {
  active: boolean;
  phase: 'countdown' | 'fighting' | 'result';
  countdown: number;
  timer: number;
  opponentUid: string;
  opponentName: string;
  opponentSect: SectPathId;
  opponentWeapon: WeaponId;
  opponentHp: number;
  opponentMaxHp: number;
  winnerName: string | null;
  playerScore: number;
  opponentScore: number;
  isAi: boolean;
}

export interface GuildMemberEntry {
  uid: string;
  name: string;
  sectPath: SectPathId;
  realmLabel: string;
  role: 'leader' | 'elder' | 'member';
  contribution: number;
  bossDamage: number;
  isAi?: boolean;
}

export interface GuildInfo {
  id: string;
  code: string;
  name: string;
  emblem: number; // 0..4
  slogan: string;
  level: number; // 1..5
  xp: number;
  maxXp: number;
  members: GuildMemberEntry[];
  bossDateKey: string;
  bossHp: number;
  bossMaxHp: number;
  bossDefeated: boolean;
}

export interface GuildBossHudState {
  active: boolean;
  timeLeft: number;
  damageDealtThisRun: number;
  bossHp: number;
  bossMaxHp: number;
  result: 'fighting' | 'ended' | 'defeated';
}

export interface HudSnapshot {
  phase: GamePhase;
  playerName: string;
  sectPath: SectPathId;
  sectTitle: string;
  sectRankName: string;
  sectRankBonusPct: number;
  meritPoints: number;
  sectSkillCooldown: number;
  setBonusSummary: string | null;
  realmName: string;
  realmIndex: number;
  realmMax: number;
  canBreakthrough: boolean;
  canAscend: boolean;
  ascensionLevel: number;
  isMeditating: boolean;
  isFlying: boolean;
  activeMount: MountId;
  unlockedMounts: Array<Exclude<MountId, 'none'>>;
  isTribulation: boolean;
  isPreviewTribulation: boolean;
  tribulationStageLabel: string;
  tribulationTimer: number;
  tribulationHits: number;
  tribulationTotal: number;
  tribulationRingProgress: number;
  tribulationParryOpen: boolean;
  tribulationBanner: string | null;
  phenomenonActive: boolean;
  restCooldown: number;
  guardPillBuffPct: number;
  rageBuffRemaining: number;
  tuViBuffRemaining: number;
  hp: number;
  maxHp: number;
  hpGhost: number;
  mp: number;
  maxMp: number;
  tuVi: number;
  requiredTuVi: number;
  inventory: InventorySnapshot;
  atk: number;
  def: number;
  critChancePct: number;
  critDmgPct: number;
  lifestealPct: number;
  cdrPct: number;
  speedBonusPct: number;
  weapon: WeaponId;
  zone: ZoneId;
  zoneName: string;
  timeOfDay: number;
  isNight: boolean;
  weather: WeatherKind;
  bgmLabel: string;
  cooldowns: [number, number, number, number];
  maxCooldowns: [number, number, number, number];
  comboCooldown: number;
  interactHint: string | null;
  activeFarmPlotIndex: number | null;
  activeQuest: {
    id: string;
    title: string;
    description: string;
    progress: number;
    targetCount: number;
    completed: boolean;
    claimed: boolean;
    isStory: boolean;
  } | null;
  guideArrow: {
    angle: number;
    label: string;
    distance: number;
  } | null;
  bossBar: {
    name: string;
    title: string;
    hp: number;
    maxHp: number;
    phase?: 1 | 2;
  } | null;
  alchemyMinigame: {
    active: boolean;
    recipeId: PillKind;
    heat: number;
    remaining: number;
    sweetMin: number;
    sweetMax: number;
  } | null;
  dialogue: DialoguePayload | null;
  storyQuests: StoryQuestState[];
  storyActOneComplete: boolean;
  storyActTwoComplete: boolean;
  quests: QuestState[];
  farmReadyCount: number;
  farmGrowingCount: number;
  totalKills: number;
  bossKills: number;
  muted: boolean;
  volume: number;
  playerX: number;
  playerY: number;
  elapsedTime: number;
  runKills: number;
  toastMessage: string | null;
  arenaChampion: boolean;
  equippedTitle: string;
  unlockedTitles: string[];
  arena: ArenaHudState | null;
  tournament: TournamentState | null;

  // Extended Lượt 10-25 HUD state
  equippedGear: Partial<Record<EquipSlot, EquipItem | null>>;
  bagGear: EquipItem[];
  extraction: ExtractionStateHud | null;
  siege: SiegeHudState | null;
  tower: TowerHudState | null;
  towerBestFloor: number;
  bossRush: BossRushHudState | null;
  bossRushTop5: Array<{ timeSec: number; grade: 'S' | 'A' | 'B'; date: string }>;
  fishing: FishingHudState | null;
  auction: AuctionHudState | null;
  companion: {
    activeId: CompanionId | null;
    hp: number;
    maxHp: number;
    restingTimer: number;
    bondedActive: boolean;
    states: Record<CompanionId, CompanionSaveState>;
  };
  learnedPassives: string[];
  pets: {
    activeId: PetKind | null;
    states: Record<PetKind, PetSaveState>;
    incubator: { remaining: number } | null;
  };
  achievements: {
    unlocked: string[];
    claimed: string[];
  };
  sect: {
    name: string;
    buildings: { spiritArray: number; herbGarden: number; swordPavilion: number };
    pendingStones: number;
    pendingTuVi: number;
  };
  codex: {
    kills: Record<string, number>;
    items: string[];
    collectibles: Record<string, number>;
    milestonesClaimed: number[];
    completionPct: number;
    bossPityPct: number;
  };
  cosmetics: {
    outfitId: string;
    backAccId: string;
    hairId: string;
    unlockedOutfits: string[];
    unlockedBackAccs: string[];
    unlockedHairs: string[];
  };
  fishBag: Record<FishKind, number>;
  fishCaughtTotal: number;
  mobileMode: 'auto' | 'on' | 'off';
  graphicsQuality: 'high' | 'smooth';
  showFps: boolean;
  fps: number;
  demonEmperorDefeated: boolean;

  // Lượt 26-35 HUD Extensions
  daoTam: number;
  daoTamBuffText: string | null;
  dailyQuests: DailyQuestsState;
  meridians: {
    unlockedNodes: string[];
    totalPoints: number;
    spentPoints: number;
    availablePoints: number;
  };
  photoMode: boolean;
  autoBattle: boolean;
  formation: {
    unlocked: FormationId[];
    equipped: FormationId;
    activeRemaining: number;
    cooldown: number;
  };
  talismans: {
    counts: Record<BattleTalismanId, { normal: number; gold: number }>;
    equipped: BattleTalismanId;
    cooldown: number;
    shieldHp: number;
  };
  divination: {
    usedToday: boolean;
    activeBuff: DivinationId | null;
  };
  battlefield: BattlefieldHudState | null;
  randomEncounter: RandomEncounterHudState | null;
  encounterBuffRemaining: number;
  encounterBuffLabel: string | null;
  activeSlot: 0 | 1 | 2;
  sharedStashCount: number;
  primaryWeapon: WeaponId;
  unreadMailCount: number;
  mails: MailItem[];
  checkIn: CheckInState;
  canCheckInToday: boolean;
  guildId: string | null;
  guildName: string | null;
  guildLevel: number;
  guildContribution: number;
  guildDonateCount: number;
  guildBossRunsToday: number;
  guildBossChestClaimed: boolean;
  guildBossHud: GuildBossHudState | null;
  pvpDuel: PvpDuelHudState | null;
  authUser: AuthUser | null;
  coopRoomCode: string | null;
  coopMembers: CoopMember[];
  pendingGift: CoopGiftOffer | null;
  pendingDuelInvite: CoopDuelInvite | null;
  activeAnnouncement: GlobalAnnouncement | null;
}
