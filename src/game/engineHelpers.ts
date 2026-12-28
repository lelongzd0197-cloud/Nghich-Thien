import {
  ARENA_COLS,
  ARENA_ROWS,
  ARENA_WORLD_HEIGHT,
  ARENA_WORLD_WIDTH,
  BATTLEFIELD_COLS,
  BATTLEFIELD_HEIGHT,
  BATTLEFIELD_ROWS,
  BATTLEFIELD_WIDTH,
  DONG_HAI_COLS,
  DONG_HAI_HEIGHT,
  DONG_HAI_ROWS,
  DONG_HAI_WIDTH,
  MAP_COLS,
  MAP_ROWS,
  SA_MAC_COLS,
  SA_MAC_ROWS,
  SA_MAC_HEIGHT,
  SA_MAC_WIDTH,
  SNOW_COLS,
  SNOW_ROWS,
  SNOW_WORLD_HEIGHT,
  SNOW_WORLD_WIDTH,
  THIEN_MA_CENTER,
  THIEN_MA_COLS,
  THIEN_MA_HEIGHT,
  THIEN_MA_ROWS,
  THIEN_MA_WIDTH,
  TIEN_KHU_COLS,
  TIEN_KHU_ROWS,
  TIEN_KHU_HEIGHT,
  TIEN_KHU_WIDTH,
  TILE_SIZE,
  TOWER_CENTER,
  TOWER_COLS,
  TOWER_ROWS,
  TOWER_HEIGHT,
  TOWER_WIDTH,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './data';
import { CONSUMABLE_DEFS, GEMS, RARITIES } from './LootSystem';
import { ACHIEVEMENTS } from './WorldEventsData';
import { EnemyArchetype, EnemyEntity, GroundLootDrop, SaveData, ZoneId } from './types';
import { WorldMapData } from './worldMap';

export type ZoneMapKey =
  | 'main'
  | 'snow'
  | 'arena'
  | 'tien_khu'
  | 'thien_ma_dien'
  | 'thap_tran_yeu'
  | 'sa_mac'
  | 'co_chien_truong'
  | 'dong_hai';

export function zoneIdToMapKey(zone: ZoneId): ZoneMapKey {
  if (zone === 'bang_nguyen') return 'snow';
  if (zone === 'vo_dai') return 'arena';
  if (zone === 'tien_khu') return 'tien_khu';
  if (zone === 'thien_ma_dien') return 'thien_ma_dien';
  if (zone === 'thap_tran_yeu') return 'thap_tran_yeu';
  if (zone === 'sa_mac') return 'sa_mac';
  if (zone === 'co_chien_truong') return 'co_chien_truong';
  if (zone === 'dong_hai') return 'dong_hai';
  return 'main';
}

export function getMapDimensions(key: ZoneMapKey): {
  cols: number;
  rows: number;
  width: number;
  height: number;
} {
  switch (key) {
    case 'snow':
      return { cols: SNOW_COLS, rows: SNOW_ROWS, width: SNOW_WORLD_WIDTH, height: SNOW_WORLD_HEIGHT };
    case 'arena':
      return { cols: ARENA_COLS, rows: ARENA_ROWS, width: ARENA_WORLD_WIDTH, height: ARENA_WORLD_HEIGHT };
    case 'tien_khu':
      return { cols: TIEN_KHU_COLS, rows: TIEN_KHU_ROWS, width: TIEN_KHU_WIDTH, height: TIEN_KHU_HEIGHT };
    case 'thien_ma_dien':
      return { cols: THIEN_MA_COLS, rows: THIEN_MA_ROWS, width: THIEN_MA_WIDTH, height: THIEN_MA_HEIGHT };
    case 'thap_tran_yeu':
      return { cols: TOWER_COLS, rows: TOWER_ROWS, width: TOWER_WIDTH, height: TOWER_HEIGHT };
    case 'sa_mac':
      return { cols: SA_MAC_COLS, rows: SA_MAC_ROWS, width: SA_MAC_WIDTH, height: SA_MAC_HEIGHT };
    case 'co_chien_truong':
      return { cols: BATTLEFIELD_COLS, rows: BATTLEFIELD_ROWS, width: BATTLEFIELD_WIDTH, height: BATTLEFIELD_HEIGHT };
    case 'dong_hai':
      return { cols: DONG_HAI_COLS, rows: DONG_HAI_ROWS, width: DONG_HAI_WIDTH, height: DONG_HAI_HEIGHT };
    default:
      return { cols: MAP_COLS, rows: MAP_ROWS, width: WORLD_WIDTH, height: WORLD_HEIGHT };
  }
}

export function bakeZoneMinimapBg(map: WorldMapData, cols: number, rows: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 108;
  c.height = 108;
  const ctx = c.getContext('2d')!;
  const sx = 108 / cols;
  const sy = 108 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const t = map.tiles[r][col];
      ctx.fillStyle =
        t === 'water' || t === 'ice' || t === 'oasis_water' || t === 'shallow_sea'
          ? '#38bdf8'
          : t === 'deep_sea'
            ? '#0c4a6e'
            : t === 'coral_sand'
              ? '#f5d79b'
              : t === 'snow' || t === 'snow_deep'
                ? '#e2e8f0'
                : t === 'sand' || t === 'sand_dune'
                  ? '#d4a359'
                  : t === 'ruin_dark' || t === 'demon_floor'
                    ? '#271738'
                    : t === 'lava_crack' || t === 'charred_ground'
                      ? '#991b1b'
                      : t === 'stone_path' || t === 'plaza_stone' || t === 'snow_path' || t === 'ruin_stone' || t === 'tower_floor' || t === 'bridge'
                        ? '#a89f8d'
                        : t === 'battle_ground'
                          ? '#4c463d'
                          : t === 'cliff'
                            ? '#1f2937'
                            : t === 'altar_stone'
                              ? '#7f1d1d'
                              : '#456f44';
      ctx.fillRect(col * sx, r * sy, Math.ceil(sx), Math.ceil(sy));
    }
  }
  return c;
}

function makeDynamicEnemy(
  id: string,
  archetype: EnemyArchetype,
  x: number,
  y: number,
  name: string,
  realmLabel: string,
  level: number,
  maxHp: number,
  atk: number,
  speed: number,
  radius: number,
  tuViReward: number,
  stoneReward: number,
  extra?: Partial<EnemyEntity>
): EnemyEntity {
  const isBoss =
    archetype === 'dragon_boss' ||
    archetype === 'scorpion_boss' ||
    archetype === 'fire_demon_boss' ||
    archetype === 'ma_de_boss';
  return {
    id,
    archetype,
    name,
    realmLabel,
    level,
    x,
    y,
    spawnX: x,
    spawnY: y,
    vx: 0,
    vy: 0,
    radius,
    hp: maxHp,
    maxHp,
    atk,
    speed,
    tuViReward,
    stoneReward,
    patrolAngle: Math.random() * Math.PI * 2,
    patrolTimer: 1,
    state: 'chase',
    stateTimer: 0,
    attackCooldown: 0.9,
    hitFlash: 0,
    slowTimer: 0,
    targetX: x,
    targetY: y,
    facing: -1,
    koTimer: 0,
    respawnDelay: 99999,
    dead: false,
    bossAttackPattern: isBoss ? 0 : undefined,
    bossChargeAngle: isBoss ? 0 : undefined,
    bossPhase: archetype === 'ma_de_boss' ? 1 : undefined,
    dragonSegments:
      archetype === 'dragon_boss' ? Array.from({ length: 13 }, (_, idx) => ({ x: x + idx * 14, y })) : undefined,
    ...extra,
  };
}

export function spawnTowerFloorEnemies(floor: number): EnemyEntity[] {
  const scale = 1 + (floor - 1) * 0.24;
  if (floor % 5 === 0) {
    const bossPick: EnemyArchetype =
      floor % 15 === 0 ? 'fire_demon_boss' : floor % 10 === 0 ? 'scorpion_boss' : 'dragon_boss';
    const title =
      bossPick === 'dragon_boss'
        ? 'Tháp Tầng Boss · Thanh Long'
        : bossPick === 'scorpion_boss'
          ? 'Tháp Tầng Boss · Sa Vương'
          : 'Tháp Tầng Boss · Hỏa Ma Vương';
    return [
      makeDynamicEnemy(
        `tw_boss_${floor}`,
        bossPick,
        TOWER_CENTER.x,
        TOWER_CENTER.y - 95,
        title,
        `Tầng ${floor} · Thủ Lĩnh`,
        floor + 4,
        Math.round(520 * scale),
        Math.round(28 * (1 + floor * 0.1)),
        80,
        28,
        Math.round(95 * scale),
        Math.round(70 * scale),
        { isTowerElite: true }
      ),
    ];
  }

  const count = Math.min(6, 3 + Math.floor(floor / 2));
  const pool: Array<{ arch: EnemyArchetype; name: string; hp: number; atk: number; spd: number; r: number }> = [
    { arch: 'wolf', name: 'Tháp Yêu Lang', hp: 90, atk: 12, spd: 86, r: 15 },
    { arch: 'snow_ape', name: 'Băng Ma Viên', hp: 130, atk: 18, spd: 96, r: 17 },
    { arch: 'sand_lizard', name: 'Viêm Giáp Tích', hp: 155, atk: 22, spd: 82, r: 18 },
    { arch: 'ruin_guardian', name: 'Cổ Tháp Hộ Vệ', hp: 185, atk: 24, spd: 76, r: 20 },
  ];
  const res: EnemyEntity[] = [];
  for (let i = 0; i < count; i++) {
    const pick = pool[(floor + i) % pool.length];
    const ang = (i / count) * Math.PI * 2;
    const x = TOWER_CENTER.x + Math.cos(ang) * 145;
    const y = TOWER_CENTER.y - 40 + Math.sin(ang) * 95;
    res.push(
      makeDynamicEnemy(
        `tw_${floor}_${i}`,
        pick.arch,
        x,
        y,
        pick.name,
        `Tầng ${floor}`,
        floor + 1,
        Math.round(pick.hp * scale),
        Math.round(pick.atk * (1 + floor * 0.08)),
        pick.spd,
        pick.r,
        Math.round(28 * scale),
        Math.round(22 * scale),
        { isTowerElite: true }
      )
    );
  }
  return res;
}

export function spawnSiegeWaveEnemies(wave: number): EnemyEntity[] {
  const gateX = 44 * TILE_SIZE;
  const gateY = 23 * TILE_SIZE;
  if (wave >= 5) {
    return [
      makeDynamicEnemy(
        `siege_boss_${wave}`,
        'fire_demon_boss',
        56 * TILE_SIZE,
        gateY,
        'Hỏa Ma Vương Tướng',
        'Thủ Lĩnh Công Thành',
        12,
        1250,
        36,
        72,
        28,
        260,
        220,
        { isSiegeUnit: true, targetX: gateX, targetY: gateY }
      ),
      makeDynamicEnemy(
        `siege_escort_1_${wave}`,
        'sand_lizard',
        54 * TILE_SIZE,
        gateY - 70,
        'Hỏa Ma Tiên Phong',
        'Tinh Anh',
        9,
        240,
        22,
        88,
        18,
        45,
        30,
        { isSiegeUnit: true, targetX: gateX, targetY: gateY }
      ),
      makeDynamicEnemy(
        `siege_escort_2_${wave}`,
        'sand_lizard',
        54 * TILE_SIZE,
        gateY + 70,
        'Hỏa Ma Tiên Phong',
        'Tinh Anh',
        9,
        240,
        22,
        88,
        18,
        45,
        30,
        { isSiegeUnit: true, targetX: gateX, targetY: gateY }
      ),
    ];
  }
  const count = 3 + wave;
  const res: EnemyEntity[] = [];
  for (let i = 0; i < count; i++) {
    const laneY = gateY + (i - count / 2) * 46;
    const x = (52 + (i % 3) * 2.5) * TILE_SIZE;
    const arch: EnemyArchetype = i % 3 === 0 ? 'bear' : i % 2 === 0 ? 'fox' : 'wolf';
    res.push(
      makeDynamicEnemy(
        `siege_${wave}_${i}`,
        arch,
        x,
        laneY,
        arch === 'bear' ? 'Yêu Hùng Công Thành' : 'Yêu Thú Đột Kích',
        `Đợt ${wave}`,
        wave + 2,
        105 + wave * 35,
        13 + wave * 3,
        arch === 'bear' ? 62 : 84,
        arch === 'bear' ? 20 : 15,
        24 + wave * 5,
        16 + wave * 4,
        { isSiegeUnit: true, targetX: gateX, targetY: gateY }
      )
    );
  }
  return res;
}

export function spawnBossRushBoss(stage: 1 | 2 | 3): EnemyEntity {
  const x = THIEN_MA_CENTER.x;
  const y = THIEN_MA_CENTER.y - 40;
  if (stage === 1) {
    return makeDynamicEnemy(
      'br_dragon',
      'dragon_boss',
      x,
      y,
      'Thanh Long Yêu Tôn',
      'Boss Rush 1/3',
      10,
      780,
      34,
      82,
      28,
      180,
      150
    );
  }
  if (stage === 2) {
    return makeDynamicEnemy(
      'br_fire_demon',
      'fire_demon_boss',
      x,
      y,
      'Hỏa Ma Vương Tướng',
      'Boss Rush 2/3',
      13,
      1120,
      40,
      86,
      28,
      260,
      220
    );
  }
  return makeDynamicEnemy(
    'br_ma_de',
    'ma_de_boss',
    x,
    y,
    'Thiên Ma Đế - Ma Tôn Diệt Thế',
    'Boss Rush 3/3',
    15,
    1550,
    46,
    90,
    30,
    420,
    350,
    { bossPhase: 1 }
  );
}

export function checkAchievementUnlocks(save: SaveData): string[] {
  const unlocked = new Set(save.achievementsUnlocked ?? []);
  const newlyUnlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (!unlocked.has(ach.id) && ach.getValue(save) >= ach.target) {
      unlocked.add(ach.id);
      newlyUnlocked.push(ach.name);
    }
  }
  save.achievementsUnlocked = Array.from(unlocked);
  return newlyUnlocked;
}

export function applyDropToSave(save: SaveData, drop: GroundLootDrop): string {
  if (!save.codexCollectibles) save.codexCollectibles = {};
  if (!save.codexItems) save.codexItems = [];
  if (!save.gems) save.gems = { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0 };

  if (drop.kind === 'equip' && drop.equip) {
    if (!save.bagGear) save.bagGear = [];
    save.bagGear.push(drop.equip);
    if (!save.codexItems.includes(drop.equip.templateId)) save.codexItems.push(drop.equip.templateId);
    return `+${drop.equip.name} [${RARITIES[drop.equip.rarity].name}]`;
  }
  if (drop.kind === 'gem' && drop.gemKind) {
    save.gems[drop.gemKind] = (save.gems[drop.gemKind] ?? 0) + drop.amount;
    return `+${drop.amount} ${GEMS[drop.gemKind].name}`;
  }
  if (drop.kind === 'pet_egg') {
    save.petEggs = (save.petEggs ?? 0) + drop.amount;
    return `+${drop.amount} Trứng Linh Thú`;
  }
  if (drop.kind === 'rage_talisman') {
    save.rageTalismans = (save.rageTalismans ?? 0) + drop.amount;
    return `+${drop.amount} ${CONSUMABLE_DEFS[0].name}`;
  }
  if (drop.kind === 'tuvi_talisman') {
    save.tuViTalismans = (save.tuViTalismans ?? 0) + drop.amount;
    return `+${drop.amount} ${CONSUMABLE_DEFS[1].name}`;
  }
  if (drop.kind === 'marrow_pill') {
    save.marrowPills = (save.marrowPills ?? 0) + drop.amount;
    return `+${drop.amount} ${CONSUMABLE_DEFS[2].name}`;
  }
  if (drop.kind === 'tribulation_talisman') {
    save.tribulationTalismans = (save.tribulationTalismans ?? 0) + drop.amount;
    return `+${drop.amount} ${CONSUMABLE_DEFS[3].name}`;
  }
  if (drop.kind === 'dragon_pearl') {
    save.dragonPearls += drop.amount;
    save.codexCollectibles.dragon_pearl = (save.codexCollectibles.dragon_pearl ?? 0) + drop.amount;
    return `+${drop.amount} Long Châu`;
  }
  if (drop.kind === 'dragon_scale') {
    save.dragonScales = (save.dragonScales ?? 0) + drop.amount;
    return `+${drop.amount} Vảy Rồng`;
  }
  if (drop.kind === 'ice_crystal') {
    save.iceCrystals += drop.amount;
    save.codexCollectibles.ice_crystal = (save.codexCollectibles.ice_crystal ?? 0) + drop.amount;
    return `+${drop.amount} Hàn Băng Tinh`;
  }
  if (drop.kind === 'yellow_sand') {
    save.yellowSandGems = (save.yellowSandGems ?? 0) + drop.amount;
    save.codexCollectibles.yellow_sand = (save.codexCollectibles.yellow_sand ?? 0) + drop.amount;
    return `+${drop.amount} Hoàng Sa Kim Tinh`;
  }
  if (drop.kind === 'scorpion_pearl') {
    save.scorpionVenomPearls = (save.scorpionVenomPearls ?? 0) + drop.amount;
    return `+${drop.amount} Sa Vương Độc Châu`;
  }
  if (drop.kind === 'fire_heart') {
    save.fireDemonHearts = (save.fireDemonHearts ?? 0) + drop.amount;
    return `+${drop.amount} Trái Tim Hỏa Ma`;
  }
  if (drop.kind === 'ma_de_soul') {
    save.maDeSouls = (save.maDeSouls ?? 0) + drop.amount;
    return `+${drop.amount} Ma Đế Thần Hồn`;
  }
  if (drop.kind === 'east_sea_pearl') {
    save.eastSeaPearls = (save.eastSeaPearls ?? 0) + drop.amount;
    save.codexCollectibles.east_sea_pearl = (save.codexCollectibles.east_sea_pearl ?? 0) + drop.amount;
    return `+${drop.amount} Đông Hải Minh Châu`;
  }
  if (drop.kind === 'heaven_seed') {
    save.heavenSeeds += drop.amount;
    return `+${drop.amount} Hạt Thiên Linh Thảo`;
  }
  save.spiritStones += drop.amount;
  return `+${drop.amount} Linh Thạch`;
}
