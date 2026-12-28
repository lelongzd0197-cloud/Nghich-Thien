import { REALMS } from './data';
import {
  computeMeridianBonuses,
  computeSectSetBonuses,
  DAILY_FORTUNES,
  getDaoTamTier,
  getSectRankForMerit,
  MERIT_SET_SLOTS,
  SECTS,
} from './SectMeridianData';
import {
  AffixKind,
  AffixStat,
  ArtifactVisualKind,
  BossRushHudState,
  EnemyArchetype,
  EquipItem,
  EquipSlot,
  GemKind,
  GroundLootDrop,
  MythicWeaponEffect,
  RarityId,
  SaveData,
  SectPathId,
  WeaponId,
} from './types';

export interface RarityDef {
  id: RarityId;
  name: string;
  color: string;
  bgTint: string;
  border: string;
  statMult: number;
  affixCount: number;
  salvageStones: number;
  beamTier: 0 | 1 | 2 | 3; // 0 none, 1 purple low, 2 gold spin, 3 crimson mythic
}

export const RARITIES: Record<RarityId, RarityDef> = {
  pham: {
    id: 'pham',
    name: 'Phàm Phẩm',
    color: '#e2e8f0',
    bgTint: 'rgba(148,163,184,0.12)',
    border: '#64748b',
    statMult: 1.0,
    affixCount: 0,
    salvageStones: 8,
    beamTier: 0,
  },
  linh: {
    id: 'linh',
    name: 'Linh Phẩm',
    color: '#4ade80',
    bgTint: 'rgba(74,222,128,0.12)',
    border: '#22c55e',
    statMult: 1.35,
    affixCount: 1,
    salvageStones: 20,
    beamTier: 0,
  },
  huyen: {
    id: 'huyen',
    name: 'Huyền Phẩm',
    color: '#38bdf8',
    bgTint: 'rgba(56,189,248,0.14)',
    border: '#0284c7',
    statMult: 1.75,
    affixCount: 2,
    salvageStones: 48,
    beamTier: 0,
  },
  dia: {
    id: 'dia',
    name: 'Địa Phẩm',
    color: '#c084fc',
    bgTint: 'rgba(192,132,252,0.16)',
    border: '#9333ea',
    statMult: 2.25,
    affixCount: 2,
    salvageStones: 95,
    beamTier: 1,
  },
  thien: {
    id: 'thien',
    name: 'Thiên Phẩm',
    color: '#facc15',
    bgTint: 'rgba(250,204,21,0.18)',
    border: '#eab308',
    statMult: 2.9,
    affixCount: 3,
    salvageStones: 180,
    beamTier: 2,
  },
  than: {
    id: 'than',
    name: 'Thần Phẩm',
    color: '#fb7185',
    bgTint: 'rgba(244,63,94,0.22)',
    border: '#f59e0b',
    statMult: 3.7,
    affixCount: 4,
    salvageStones: 350,
    beamTier: 3,
  },
};

export const RARITY_ORDER: RarityId[] = ['pham', 'linh', 'huyen', 'dia', 'thien', 'than'];

export interface GemDef {
  id: GemKind;
  name: string;
  element: string;
  color: string;
  atkBonus: number;
  hpBonus: number;
  mpBonus: number;
  critBonusPct: number;
  defBonus: number;
  desc: string;
}

export const GEMS: Record<GemKind, GemDef> = {
  kim: {
    id: 'kim',
    name: 'Kim Linh Ngọc',
    element: 'Kim',
    color: '#facc15',
    atkBonus: 18,
    hpBonus: 0,
    mpBonus: 0,
    critBonusPct: 4,
    defBonus: 0,
    desc: '+18 Công kích · +4% Chí mạng',
  },
  moc: {
    id: 'moc',
    name: 'Mộc Linh Ngọc',
    element: 'Mộc',
    color: '#4ade80',
    atkBonus: 6,
    hpBonus: 110,
    mpBonus: 40,
    critBonusPct: 0,
    defBonus: 4,
    desc: '+110 Sinh lực · +40 Linh lực · +4 Thủ',
  },
  thuy: {
    id: 'thuy',
    name: 'Thủy Linh Ngọc',
    element: 'Thủy',
    color: '#38bdf8',
    atkBonus: 8,
    hpBonus: 45,
    mpBonus: 95,
    critBonusPct: 0,
    defBonus: 5,
    desc: '+95 Linh lực · +45 Máu · +5 Phòng thủ',
  },
  hoa: {
    id: 'hoa',
    name: 'Hỏa Linh Ngọc',
    element: 'Hỏa',
    color: '#fb7185',
    atkBonus: 24,
    hpBonus: 0,
    mpBonus: 0,
    critBonusPct: 6,
    defBonus: 0,
    desc: '+24 Công kích · +6% Chí mạng',
  },
  tho: {
    id: 'tho',
    name: 'Thổ Linh Ngọc',
    element: 'Thổ',
    color: '#d97706',
    atkBonus: 4,
    hpBonus: 130,
    mpBonus: 0,
    critBonusPct: 0,
    defBonus: 16,
    desc: '+130 Sinh lực · +16 Phòng thủ',
  },
};

export interface MythicForgeRecipe {
  id: string;
  name: string;
  slot: EquipSlot;
  desc: string;
  mythicEffect?: MythicWeaponEffect;
  artifactKind?: ArtifactVisualKind;
  primaryValue: number;
  secondaryValue: number;
  rarity: RarityId;
    costs: {
      stones?: number;
      dragonPearls?: number;
      dragonScales?: number;
      iceCrystals?: number;
      fireDemonHearts?: number;
      yellowSandGems?: number;
      scorpionVenomPearls?: number;
      maDeSouls?: number;
      eastSeaPearls?: number;
    };
  }

export const FORGE_RECIPES: MythicForgeRecipe[] = [
  {
    id: 'mythic_nghich_thien_kiem',
    name: 'Nghịch Thiên Kiếm',
    slot: 'weapon',
    rarity: 'than',
    mythicEffect: 'sword_beam',
    primaryValue: 68,
    secondaryValue: 12,
    desc: 'Thần Binh Kiếm · Đòn đánh thường phóng kiếm khí tầm xa cực mạnh.',
    costs: { stones: 300, dragonPearls: 2, dragonScales: 3, fireDemonHearts: 1 },
  },
  {
    id: 'mythic_huyen_bang_truong',
    name: 'Huyền Băng Cửu Tiêu Trượng',
    slot: 'weapon',
    rarity: 'than',
    mythicEffect: 'frost_aoe',
    primaryValue: 74,
    secondaryValue: 10,
    desc: 'Thần Binh Trượng · Tụ băng lôi nổ lan + làm chậm mục tiêu.',
    costs: { stones: 300, iceCrystals: 8, dragonScales: 2, maDeSouls: 1 },
  },
  {
    id: 'mythic_phuong_hoang_cung',
    name: 'Phượng Hoàng Phần Thiên Cung',
    slot: 'weapon',
    rarity: 'than',
    mythicEffect: 'tri_fire_arrow',
    primaryValue: 64,
    secondaryValue: 18,
    desc: 'Thần Binh Cung · Đánh thường bắn 3 mũi tên hỏa phượng thiêu đốt.',
    costs: { stones: 300, fireDemonHearts: 2, dragonPearls: 1, yellowSandGems: 4 },
  },
  {
    id: 'mythic_xich_diem_dao',
    name: 'Xích Diễm Phá Thiên Đao',
    slot: 'weapon',
    rarity: 'than',
    mythicEffect: 'fire_wave_dao',
    primaryValue: 76,
    secondaryValue: 14,
    desc: 'Thần Binh Đao · Mỗi nhát chém phóng sóng lửa Xích Diễm xuyên giáp.',
    costs: { stones: 320, fireDemonHearts: 2, dragonScales: 2, eastSeaPearls: 1 },
  },
  {
    id: 'mythic_cuu_thien_quyen',
    name: 'Cửu Thiên Lôi Đình Quyền',
    slot: 'weapon',
    rarity: 'than',
    mythicEffect: 'thunder_aoe_quyen',
    primaryValue: 70,
    secondaryValue: 16,
    desc: 'Thần Binh Quyền · Mỗi cú đấm thứ 3 giáng Lôi Đình AoE làm choáng.',
    costs: { stones: 320, iceCrystals: 6, scorpionVenomPearls: 1, eastSeaPearls: 1 },
  },
  {
    id: 'mythic_tieu_dao_quat',
    name: 'Tiêu Dao Phong Linh Quạt',
    slot: 'weapon',
    rarity: 'than',
    mythicEffect: 'jade_whirl_quat',
    primaryValue: 66,
    secondaryValue: 15,
    desc: 'Thần Binh Quạt · Đánh thường triệu hồi gió lốc ngọc bích hút địch.',
    costs: { stones: 320, dragonPearls: 1, yellowSandGems: 4, eastSeaPearls: 2 },
  },
  {
    id: 'artifact_ho_lo_hoang_sa',
    name: 'Hồ Lô Hoàng Sa',
    slot: 'artifact',
    rarity: 'thien',
    artifactKind: 'sand_gourd',
    primaryValue: 48,
    secondaryValue: 10,
    desc: 'Pháp Bảo Sa Mạc · Hút và xoay lốc cát vàng gây sát thương liên tục.',
    costs: { stones: 180, yellowSandGems: 4, scorpionVenomPearls: 1 },
  },
];

export interface ConsumableDef {
  id: 'rage_talisman' | 'tuvi_talisman' | 'marrow_pill' | 'tribulation_talisman';
  name: string;
  rarity: RarityId;
  desc: string;
  color: string;
}

export const CONSUMABLE_DEFS: ConsumableDef[] = [
  {
    id: 'rage_talisman',
    name: 'Bạo Lực Phù',
    rarity: 'linh',
    desc: 'Kích hoạt tăng +30% Công kích trong 60 giây.',
    color: '#f87171',
  },
  {
    id: 'tuvi_talisman',
    name: 'Tụ Linh Phù',
    rarity: 'linh',
    desc: 'Nhận x2 Tu Vi khi tiêu diệt yêu thú trong 120 giây.',
    color: '#38bdf8',
  },
  {
    id: 'marrow_pill',
    name: 'Tẩy Tủy Đan',
    rarity: 'dia',
    desc: 'Hấp thụ vĩnh viễn +50 Sinh lực tối đa.',
    color: '#c084fc',
  },
  {
    id: 'tribulation_talisman',
    name: 'Thiên Kiếp Hộ Thân Phù',
    rarity: 'thien',
    desc: 'Tạo lá chắn giảm 55% sát thương sét Độ Kiếp lần kế tiếp.',
    color: '#facc15',
  },
];

interface EquipTemplate {
  templateId: string;
  name: string;
  slot: EquipSlot;
  basePrimary: number;
  baseSecondary: number;
  artifactKind?: ArtifactVisualKind;
  weaponType?: WeaponId;
}

const EQUIP_TEMPLATES: EquipTemplate[] = [
  // Weapons (6 lines for Chuyên Tu 1 Vũ Khí)
  { templateId: 'wp_thanh_phong', name: 'Thanh Phong Linh Kiếm', slot: 'weapon', basePrimary: 16, baseSecondary: 4, weaponType: 'kiem' },
  { templateId: 'wp_tu_tieu', name: 'Tử Tiêu Trảm Yêu Kiếm', slot: 'weapon', basePrimary: 21, baseSecondary: 6, weaponType: 'kiem' },
  { templateId: 'wp_huyen_loi', name: 'Huyền Lôi Pháp Trượng', slot: 'weapon', basePrimary: 18, baseSecondary: 5, weaponType: 'truong' },
  { templateId: 'wp_lac_nhan', name: 'Lạc Nhạn Hỏa Cung', slot: 'weapon', basePrimary: 15, baseSecondary: 8, weaponType: 'cung' },
  { templateId: 'wp_xich_diem_dao', name: 'Xích Diễm Trọng Đao', slot: 'weapon', basePrimary: 22, baseSecondary: 5, weaponType: 'dao' },
  { templateId: 'wp_cuu_thien_quyen', name: 'Lôi Minh Quyền Sáo', slot: 'weapon', basePrimary: 17, baseSecondary: 7, weaponType: 'quyen' },
  { templateId: 'wp_tieu_dao_quat', name: 'Ngọc Phong Thần Phiến', slot: 'weapon', basePrimary: 16, baseSecondary: 6, weaponType: 'quat' },
  // Robes
  { templateId: 'rb_thanh_van', name: 'Thanh Vân Đạo Bào', slot: 'robe', basePrimary: 65, baseSecondary: 6 },
  { templateId: 'rb_bang_tam', name: 'Băng Tằm Pháp Y', slot: 'robe', basePrimary: 82, baseSecondary: 9 },
  { templateId: 'rb_kim_ti', name: 'Kim Ti Hộ Tâm Giáp', slot: 'robe', basePrimary: 96, baseSecondary: 12 },
  // Jade
  { templateId: 'jd_ngoc_boi', name: 'Thanh Ngọc Linh Bội', slot: 'jade', basePrimary: 40, baseSecondary: 4 },
  { templateId: 'jd_thuy_ngoc', name: 'Hàn Thủy Tụ Linh Bội', slot: 'jade', basePrimary: 58, baseSecondary: 6 },
  { templateId: 'jd_thai_co', name: 'Thái Cổ Long Văn Bội', slot: 'jade', basePrimary: 74, baseSecondary: 8 },
  // Artifacts (Pháp Bảo bay quanh & tự công)
  { templateId: 'art_thai_cuc', name: 'Thái Cực Đồ', slot: 'artifact', basePrimary: 22, baseSecondary: 6, artifactKind: 'taiji' },
  { templateId: 'art_hoa_lien', name: 'Hỏa Liên Đăng', slot: 'artifact', basePrimary: 26, baseSecondary: 5, artifactKind: 'lotus_lamp' },
  { templateId: 'art_bang_phach', name: 'Băng Phách Châu', slot: 'artifact', basePrimary: 24, baseSecondary: 7, artifactKind: 'ice_orb' },
];

const AFFIX_POOL: Array<{ kind: AffixKind; min: number; max: number; format: (v: number) => string }> = [
  { kind: 'crit_chance', min: 3, max: 11, format: (v) => `+${v}% Tỉ lệ Chí mạng` },
  { kind: 'crit_dmg', min: 10, max: 32, format: (v) => `+${v}% Sát thương Chí mạng` },
  { kind: 'lifesteal', min: 2, max: 6, format: (v) => `+${v}% Hút Máu` },
  { kind: 'cdr', min: 4, max: 14, format: (v) => `-${v}% Hồi chiêu kỹ năng` },
  { kind: 'boss_dmg', min: 6, max: 20, format: (v) => `+${v}% Sát thương Boss` },
  { kind: 'move_speed', min: 4, max: 12, format: (v) => `+${v}% Tốc độ di chuyển` },
  { kind: 'stone_bonus', min: 8, max: 25, format: (v) => `+${v}% Linh Thạch rơi` },
];

let uidCounter = 1;
export function generateLootUid(prefix = 'eq'): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}_${Math.floor(Math.random() * 999)}`;
}

export function generateAffixes(count: number, rarity: RarityId, rng = Math.random): AffixStat[] {
  if (count <= 0) return [];
  const mult = rarity === 'than' ? 1.35 : rarity === 'thien' ? 1.2 : rarity === 'dia' ? 1.05 : 0.85;
  const pool = [...AFFIX_POOL];
  const result: AffixStat[] = [];
  while (result.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    const chosen = pool.splice(idx, 1)[0];
    const raw = chosen.min + rng() * (chosen.max - chosen.min);
    const val = Math.max(1, Math.round(raw * mult));
    result.push({ kind: chosen.kind, value: val, label: chosen.format(val) });
  }
  return result;
}

export function createEquipItem(opts: {
  slot?: EquipSlot;
  rarity: RarityId;
  templateId?: string;
  enhanceLevel?: number;
  preferredWeapon?: WeaponId;
  rng?: () => number;
}): EquipItem {
  const rng = opts.rng ?? Math.random;
  let tpl = opts.templateId
    ? EQUIP_TEMPLATES.find((t) => t.templateId === opts.templateId)
    : undefined;
  if (!tpl) {
    let candidates = opts.slot ? EQUIP_TEMPLATES.filter((t) => t.slot === opts.slot) : EQUIP_TEMPLATES;
    // 80% weapon drop bias toward primaryWeapon (20% other weapon types for Shared Vault!)
    if (opts.preferredWeapon && (!opts.slot || opts.slot === 'weapon')) {
      const weaponCandidates = candidates.filter((t) => t.slot === 'weapon');
      const preferThisDrop = opts.slot === 'weapon' || weaponCandidates.length > 0;
      if (preferThisDrop) {
        const chosenIsWeapon = opts.slot === 'weapon' || rng() < 0.35;
        if (chosenIsWeapon) {
          const matching = weaponCandidates.filter((t) => t.weaponType === opts.preferredWeapon);
          const others = weaponCandidates.filter((t) => t.weaponType !== opts.preferredWeapon);
          if (matching.length > 0 && (rng() < 0.8 || others.length === 0)) {
            candidates = matching;
          } else if (others.length > 0) {
            candidates = others;
          }
        } else {
          const nonWeapons = candidates.filter((t) => t.slot !== 'weapon');
          if (nonWeapons.length > 0) candidates = nonWeapons;
        }
      }
    }
    tpl = candidates[Math.floor(rng() * candidates.length)] ?? EQUIP_TEMPLATES[0];
  }
  const rar = RARITIES[opts.rarity];
  const primaryValue = Math.round(tpl.basePrimary * rar.statMult * (0.94 + rng() * 0.14));
  const secondaryValue = Math.max(1, Math.round(tpl.baseSecondary * rar.statMult * 0.78));
  const slotCount = opts.rarity === 'than' || opts.rarity === 'thien' || opts.rarity === 'dia' || opts.rarity === 'huyen' ? 2 : 0;

  return {
    uid: generateLootUid(),
    templateId: tpl.templateId,
    name: `${tpl.name}`,
    slot: tpl.slot,
    rarity: opts.rarity,
    enhanceLevel: opts.enhanceLevel ?? 0,
    primaryValue,
    secondaryValue,
    artifactKind: tpl.artifactKind,
    weaponType: tpl.weaponType,
    affixes: generateAffixes(rar.affixCount, opts.rarity, rng),
    sockets: Array.from({ length: slotCount }, () => null),
    slotCount,
  };
}

export function createForgedMythicItem(recipeId: string): EquipItem | null {
  const rec = FORGE_RECIPES.find((r) => r.id === recipeId);
  if (!rec) return null;
  const rar = RARITIES[rec.rarity];
  const effectToWeapon: Partial<Record<MythicWeaponEffect, WeaponId>> = {
    sword_beam: 'kiem',
    frost_aoe: 'truong',
    tri_fire_arrow: 'cung',
    fire_wave_dao: 'dao',
    thunder_aoe_quyen: 'quyen',
    jade_whirl_quat: 'quat',
  };
  return {
    uid: generateLootUid('mythic'),
    templateId: rec.id,
    name: rec.name,
    slot: rec.slot,
    rarity: rec.rarity,
    enhanceLevel: 0,
    primaryValue: rec.primaryValue,
    secondaryValue: rec.secondaryValue,
    artifactKind: rec.artifactKind,
    mythicEffect: rec.mythicEffect,
    weaponType: rec.mythicEffect ? effectToWeapon[rec.mythicEffect] : undefined,
    affixes: generateAffixes(rar.affixCount, rec.rarity),
    sockets: [null, null],
    slotCount: 2,
  };
}

export function getEffectivePrimary(item: EquipItem): number {
  return Math.round(item.primaryValue * (1 + item.enhanceLevel * 0.15));
}

export function getEffectiveSecondary(item: EquipItem): number {
  return Math.round(item.secondaryValue * (1 + item.enhanceLevel * 0.15));
}

export function getEnhanceCostStones(currentLevel: number): number {
  return 35 + currentLevel * 45;
}

export function salvageRarityStones(rarity: RarityId, enhanceLevel = 0): number {
  return RARITIES[rarity].salvageStones + enhanceLevel * 18;
}

export function rollRarityForContext(context: 'normal' | 'elite' | 'chest' | 'boss', pityBonusPct = 0, rng = Math.random): RarityId {
  const roll = rng() * 100;
  const pityBoost = Math.min(40, pityBonusPct);
  if (context === 'boss') {
    if (roll < 10 + pityBoost * 0.5) return 'than';
    if (roll < 42 + pityBoost) return 'thien';
    if (roll < 82) return 'dia';
    return 'huyen';
  }
  if (context === 'chest') {
    if (roll < 8) return 'thien';
    if (roll < 36) return 'dia';
    if (roll < 74) return 'huyen';
    return 'linh';
  }
  if (context === 'elite') {
    if (roll < 6) return 'dia';
    if (roll < 30) return 'huyen';
    if (roll < 72) return 'linh';
    return 'pham';
  }
  if (roll < 2) return 'dia';
  if (roll < 12) return 'huyen';
  if (roll < 42) return 'linh';
  return 'pham';
}

export interface BossDropInfo {
  title: string;
  guaranteed: string[];
  chanceDrops: Array<{ label: string; chancePct: number; rarity: RarityId }>;
}

export const BOSS_DROP_TABLES: Record<
  'dragon_boss' | 'scorpion_boss' | 'fire_demon_boss' | 'ma_de_boss' | 'dong_hai_giao_vuong',
  BossDropInfo
> = {
  dragon_boss: {
    title: 'Thanh Long Yêu Tôn',
    guaranteed: ['Long Châu x1', 'Vảy Rồng x2', 'Linh Thạch 120–160'],
    chanceDrops: [
      { label: 'Trang bị Địa / Thiên Phẩm', chancePct: 65, rarity: 'thien' },
      { label: 'Linh Ngọc Ngũ Hành', chancePct: 75, rarity: 'huyen' },
      { label: 'Trứng Linh Thú / Pháp Bảo', chancePct: 32, rarity: 'thien' },
    ],
  },
  scorpion_boss: {
    title: 'Sa Vương Bọ Cạp Khổng Lồ',
    guaranteed: ['Hoàng Sa Kim Tinh x2', 'Sa Vương Độc Châu x1'],
    chanceDrops: [
      { label: 'Pháp Bảo / Trang bị Thiên Phẩm', chancePct: 70, rarity: 'thien' },
      { label: 'Thổ / Hỏa Linh Ngọc', chancePct: 80, rarity: 'huyen' },
    ],
  },
  fire_demon_boss: {
    title: 'Hỏa Ma Vương Tướng',
    guaranteed: ['Trái Tim Hỏa Ma x1', 'Linh Thạch 220'],
    chanceDrops: [
      { label: 'Thần Binh / Thiên Phẩm Trang Bị', chancePct: 75, rarity: 'than' },
      { label: 'Tẩy Tủy Đan', chancePct: 50, rarity: 'dia' },
    ],
  },
  ma_de_boss: {
    title: 'Thiên Ma Đế - Ma Tôn Diệt Thế',
    guaranteed: ['Ma Đế Thần Hồn x1', 'Trang Bị Thiên/Thần Phẩm x1'],
    chanceDrops: [
      { label: 'Trang bị Thần Phẩm Cực Hiếm', chancePct: 55, rarity: 'than' },
      { label: 'Trứng Linh Thú Huyền Thoại', chancePct: 45, rarity: 'thien' },
    ],
  },
  dong_hai_giao_vuong: {
    title: 'Đông Hải Giao Vương',
    guaranteed: ['Đông Hải Minh Châu x1', 'Trang Bị Địa/Thiên Phẩm x1'],
    chanceDrops: [
      { label: 'Pháp Bảo Đông Hải Định Hải Châu', chancePct: 42, rarity: 'thien' },
      { label: 'Thủy Linh Ngọc', chancePct: 75, rarity: 'huyen' },
    ],
  },
};

export function rollBossDropPackage(params: {
  archetype: EnemyArchetype;
  x: number;
  y: number;
  bossPityPct: number;
  preferredWeapon?: WeaponId;
  rng?: () => number;
}): { drops: GroundLootDrop[]; newPityPct: number } {
  const rng = params.rng ?? Math.random;
  const drops: GroundLootDrop[] = [];
  let dropIdx = 0;
  const pushDrop = (partial: Omit<GroundLootDrop, 'id' | 'x' | 'y' | 'age'>) => {
    const angle = (dropIdx / 6) * Math.PI * 2 + rng() * 0.4;
    const dist = 26 + (dropIdx % 3) * 18;
    dropIdx += 1;
    drops.push({
      ...partial,
      id: generateLootUid('drop'),
      x: params.x + Math.cos(angle) * dist,
      y: params.y + Math.sin(angle) * dist,
      age: 0,
    });
  };

  if (params.archetype === 'dragon_boss') {
    pushDrop({ kind: 'dragon_pearl', rarity: 'dia', label: 'Long Châu', amount: 1 });
    pushDrop({ kind: 'dragon_scale', rarity: 'huyen', label: 'Vảy Rồng x2', amount: 2 });
  } else if (params.archetype === 'scorpion_boss') {
    pushDrop({ kind: 'yellow_sand', rarity: 'huyen', label: 'Hoàng Sa Kim Tinh x2', amount: 2 });
    pushDrop({ kind: 'scorpion_pearl', rarity: 'dia', label: 'Sa Vương Độc Châu', amount: 1 });
  } else if (params.archetype === 'fire_demon_boss') {
    pushDrop({ kind: 'fire_heart', rarity: 'thien', label: 'Trái Tim Hỏa Ma', amount: 1 });
  } else if (params.archetype === 'ma_de_boss') {
    pushDrop({ kind: 'ma_de_soul', rarity: 'than', label: 'Ma Đế Thần Hồn', amount: 1 });
  } else if (params.archetype === 'dong_hai_giao_vuong') {
    pushDrop({ kind: 'east_sea_pearl', rarity: 'thien', label: 'Đông Hải Minh Châu', amount: 1 });
    if (rng() < 0.42) {
      const seaOrb: EquipItem = {
        uid: generateLootUid('sea_pearl'),
        templateId: 'art_dinh_hai_chau',
        name: 'Đông Hải Định Hải Châu',
        slot: 'artifact',
        rarity: 'thien',
        enhanceLevel: 0,
        primaryValue: 56,
        secondaryValue: 12,
        artifactKind: 'sea_pearl',
        affixes: generateAffixes(3, 'thien', rng),
        sockets: [null, null],
        slotCount: 2,
      };
      pushDrop({
        kind: 'equip',
        rarity: 'thien',
        label: 'Đông Hải Định Hải Châu [Thiên Phẩm]',
        equip: seaOrb,
        amount: 1,
      });
    }
  }

  const rarity = rollRarityForContext('boss', params.bossPityPct, rng);
  const eq = createEquipItem({ rarity, preferredWeapon: params.preferredWeapon, rng });
  pushDrop({
    kind: 'equip',
    rarity: eq.rarity,
    label: `${eq.name} [${RARITIES[eq.rarity].name}]`,
    equip: eq,
    amount: 1,
  });

  if (rng() < 0.78) {
    const gemPool: GemKind[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
    const gk = gemPool[Math.floor(rng() * gemPool.length)];
    pushDrop({ kind: 'gem', gemKind: gk, rarity: 'huyen', label: GEMS[gk].name, amount: 1 });
  }

  if (rng() < 0.35) {
    pushDrop({ kind: 'pet_egg', rarity: 'thien', label: 'Trứng Linh Thú', amount: 1 });
  }

  if (rng() < 0.5) {
    pushDrop({ kind: 'marrow_pill', rarity: 'dia', label: 'Tẩy Tủy Đan', amount: 1 });
  }

  const hitHigh = rarity === 'thien' || rarity === 'than';
  const newPityPct = hitHigh ? 0 : Math.min(100, params.bossPityPct + 20);
  return { drops, newPityPct };
}

export interface ComputedPlayerStats {
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
  critChance: number;
  critDmgMult: number;
  lifestealPct: number;
  cdrPct: number;
  bossDmgPct: number;
  speedBonusPct: number;
  stoneBonusPct: number;
  artifactPower: number;
  mpRegenBonus: number;
  mpRegenMult: number;
  damageTakenMult: number;
  setHas2pc: boolean;
  setHas4pc: boolean;
}

export function createSectSetItem(
  sectPath: SectPathId,
  slot: EquipSlot,
  preferredWeapon: WeaponId = 'kiem',
  rng = Math.random
): EquipItem {
  const def = MERIT_SET_SLOTS.find((m) => m.slot === slot) ?? MERIT_SET_SLOTS[0];
  const sect = SECTS[sectPath];
  const rar = RARITIES[def.rarity];
  return {
    uid: generateLootUid('set'),
    templateId: `set_${sectPath}_${slot}`,
    name: `${def.name} (${sect.shortName})`,
    slot,
    rarity: def.rarity,
    enhanceLevel: 0,
    primaryValue: def.primaryValue,
    secondaryValue: def.secondaryValue,
    artifactKind: slot === 'artifact' ? 'taiji' : undefined,
    weaponType: slot === 'weapon' ? preferredWeapon : undefined,
    setId: sectPath,
    affixes: generateAffixes(rar.affixCount, def.rarity, rng),
    sockets: [null, null],
    slotCount: 2,
  };
}

export function rerollEquipAffixes(
  item: EquipItem,
  lockedIndex: number | null = null,
  rng = Math.random
): EquipItem {
  const count = Math.max(1, item.affixes.length || RARITIES[item.rarity].affixCount || 1);
  const generated = generateAffixes(count + 2, item.rarity, rng);
  const kept = lockedIndex !== null && item.affixes[lockedIndex] ? item.affixes[lockedIndex] : null;
  const freshPool = generated.filter((af) => !kept || af.kind !== kept.kind);
  const nextAffixes: AffixStat[] = [];
  for (let i = 0; i < count; i++) {
    if (i === lockedIndex && kept) {
      nextAffixes.push({ ...kept });
    } else {
      const pick = freshPool.shift() ?? generated[i % generated.length];
      nextAffixes.push({ ...pick });
    }
  }
  return {
    ...item,
    affixes: nextAffixes,
  };
}

export function fuseThreeEquipItems(
  items: [EquipItem, EquipItem, EquipItem],
  rng = Math.random
): { ok: true; item: EquipItem } | { ok: false; error: string } {
  const [a, b, c] = items;
  if (a.rarity !== b.rarity || b.rarity !== c.rarity) {
    return { ok: false, error: 'Cần chọn đúng 3 trang bị cùng bậc phẩm cấp!' };
  }
  const idx = RARITY_ORDER.indexOf(a.rarity);
  if (idx < 0 || idx >= RARITY_ORDER.length - 1) {
    return { ok: false, error: 'Không thể dung hợp 3 trang bị Thần Phẩm!' };
  }
  const nextRarity = RARITY_ORDER[idx + 1];
  const fused = createEquipItem({ slot: a.slot, rarity: nextRarity, rng });
  return { ok: true, item: fused };
}

export function computePlayerTotalStats(
  save: SaveData,
  activeTowerBuffs?: { atkPct?: number; hpPct?: number; cdrPct?: number; lifestealPct?: number },
  extraBuffs?: { kuangZhan?: boolean; encounterAtkPct?: number }
): ComputedPlayerStats {
  const realm = REALMS[Math.max(0, Math.min(REALMS.length - 1, save.realmIndex))];
  const ascLvl = save.ascensionLevel ?? 0;
  const ascMult = 1 + ascLvl * 0.2;
  const sectSwordLvl = save.sectBuildings?.swordPavilion ?? 0;
  const swordMult = 1 + sectSwordLvl * 0.05;

  const unlockedAchCount = (save.achievementsClaimed ?? []).length;
  const achDmgMult = 1 + unlockedAchCount * 0.03;
  const achHpMult = 1 + unlockedAchCount * 0.05;

  const sectPath: SectPathId = save.sectPath ?? 'chinh_dao';
  const sect = SECTS[sectPath];
  const sectRank = getSectRankForMerit(save.meritPoints ?? 0);
  const rankMult = 1 + sectRank.bonusPct / 100;
  const setBonus = computeSectSetBonuses(save.equippedGear, sectPath);
  const meridians = computeMeridianBonuses(save.meridians?.unlockedNodes ?? []);
  const daoTamTier = getDaoTamTier(save.daoTam ?? 0);
  const divination = save.divinationBuff ? DAILY_FORTUNES[save.divinationBuff] : null;

  let gearAtk = 0;
  let gearHp = save.permanentHpBonus ?? 0;
  let gearMp = 0;
  let gearDef = meridians.defFlat;
  let critChancePct =
    (sect.critBonusPct ?? 0) +
    meridians.critPct +
    (divination?.critBonusPct ?? 0) +
    (setBonus.has2pc && sectPath === 'di_toc' ? 15 : 0);
  let critDmgBonus = meridians.critDmgBonusPct + daoTamTier.critDmgBonusPct;
  let lifestealPct =
    (sect.lifestealBonusPct ?? 0) + (setBonus.has2pc && sectPath === 'ma_dao' ? 5 : 0);
  let cdrPct = meridians.cdrPct;
  let bossDmgPct = 0;
  let moveSpeedAffix =
    (sect.moveSpeedPct ?? 0) +
    (setBonus.has2pc && sectPath === 'tan_tu' ? 15 : 0) +
    (setBonus.has4pc && sectPath === 'tan_tu' ? 20 : 0);
  let stoneBonusPct =
    (sect.stoneBonusPct ?? 0) +
    daoTamTier.stoneTuViBonusPct +
    (divination?.stoneBonusPct ?? 0) +
    (setBonus.has2pc && sectPath === 'tan_tu' ? 15 : 0);
  let artifactPower = 0;
  let mpRegenBonus = 0;

  const gearMap = save.equippedGear ?? {};
  const items = Object.values(gearMap).filter((x): x is EquipItem => Boolean(x));
  for (const item of items) {
    const prim = getEffectivePrimary(item);
    const sec = getEffectiveSecondary(item);
    if (item.slot === 'weapon') {
      gearAtk += prim;
      critChancePct += sec;
    } else if (item.slot === 'robe') {
      gearHp += prim;
      gearDef += sec;
    } else if (item.slot === 'jade') {
      gearMp += prim;
      mpRegenBonus += sec;
    } else if (item.slot === 'artifact') {
      artifactPower += prim;
      cdrPct += sec;
    }
    for (const af of item.affixes) {
      if (af.kind === 'crit_chance') critChancePct += af.value;
      else if (af.kind === 'crit_dmg') critDmgBonus += af.value;
      else if (af.kind === 'lifesteal') lifestealPct += af.value;
      else if (af.kind === 'cdr') cdrPct += af.value;
      else if (af.kind === 'boss_dmg') bossDmgPct += af.value;
      else if (af.kind === 'move_speed') moveSpeedAffix += af.value;
      else if (af.kind === 'stone_bonus') stoneBonusPct += af.value;
    }
    for (const gemKind of item.sockets) {
      if (!gemKind) continue;
      const g = GEMS[gemKind];
      gearAtk += g.atkBonus;
      gearHp += g.hpBonus;
      gearMp += g.mpBonus;
      gearDef += g.defBonus;
      critChancePct += g.critBonusPct;
    }
  }

  // Passives from Tàng Kinh Các
  const passives = save.learnedPassives ?? [];
  if (passives.includes('hap_tinh')) lifestealPct += 5;
  if (passives.includes('thanh_phong')) moveSpeedAffix += 15;
  if (passives.includes('kim_cuong')) gearHp += Math.round(realm.maxHp * 0.25);
  if (passives.includes('loi_dinh')) critDmgBonus += 40;

  if (activeTowerBuffs?.lifestealPct) lifestealPct += activeTowerBuffs.lifestealPct;
  if (activeTowerBuffs?.cdrPct) cdrPct += activeTowerBuffs.cdrPct;

  const setAtkMult = setBonus.has2pc && (sectPath === 'chinh_dao' || sectPath === 'ma_dao') ? 1.15 : 1;
  const setHpMult = setBonus.has2pc && sectPath === 'luyen_the' ? 1.15 : 1;
  const sectAtkMult = sect.atkMult ?? 1;
  const sectHpMult = sect.maxHpMult ?? 1;
  const meridianAtkMult = 1 + meridians.atkPct / 100;
  const meridianHpMult = 1 + meridians.hpPct / 100;
  const meridianMpMult = 1 + meridians.mpPct / 100;
  const divAtkMult = 1 + (divination?.atkBonusPct ?? 0) / 100;
  const extraAtkMult =
    (extraBuffs?.kuangZhan ? 1.25 : 1) * (1 + (extraBuffs?.encounterAtkPct ?? 0) / 100);

  const towerAtkMult = 1 + (activeTowerBuffs?.atkPct ?? 0) / 100;
  const towerHpMult = 1 + (activeTowerBuffs?.hpPct ?? 0) / 100;
  const mpRegenMult =
    (sect.mpRegenMult ?? 1) *
    (1 + meridians.mpRegenPct / 100) *
    (1 + daoTamTier.mpRegenBonusPct / 100) *
    (setBonus.has2pc && sectPath === 'chinh_dao' ? 1.15 : 1);
  const damageTakenMult = sect.damageTakenMult ?? 1;

  return {
    maxHp: Math.round((realm.maxHp + gearHp) * ascMult * achHpMult * towerHpMult * sectHpMult * setHpMult * rankMult * meridianHpMult),
    maxMp: Math.round((realm.maxMp + gearMp) * ascMult * meridianMpMult),
    atk: Math.round((realm.baseAtk + gearAtk) * ascMult * swordMult * achDmgMult * towerAtkMult * sectAtkMult * setAtkMult * rankMult * meridianAtkMult * divAtkMult * extraAtkMult),
    def: Math.round((realm.baseDef + gearDef) * ascMult * (setBonus.has2pc && sectPath === 'luyen_the' ? 1.15 : 1)),
    critChance: Math.min(0.85, critChancePct / 100),
    critDmgMult: 1.65 + critDmgBonus / 100,
    lifestealPct: Math.min(35, lifestealPct),
    cdrPct: Math.min(45, cdrPct),
    bossDmgPct,
    speedBonusPct: realm.speedBonus + moveSpeedAffix,
    stoneBonusPct,
    artifactPower,
    mpRegenBonus,
    mpRegenMult,
    damageTakenMult,
    setHas2pc: setBonus.has2pc,
    setHas4pc: setBonus.has4pc,
  };
}

export function compareEquipDelta(candidate: EquipItem, equipped: EquipItem | null | undefined): {
  primaryDiff: number;
  secondaryDiff: number;
  scoreDiff: number;
} {
  const candP = getEffectivePrimary(candidate);
  const candS = getEffectiveSecondary(candidate);
  if (!equipped) {
    return { primaryDiff: candP, secondaryDiff: candS, scoreDiff: candP + candS * 2 };
  }
  const eqP = getEffectivePrimary(equipped);
  const eqS = getEffectiveSecondary(equipped);
  const candScore = candP + candS * 2 + candidate.affixes.length * 10;
  const eqScore = eqP + eqS * 2 + equipped.affixes.length * 10;
  return {
    primaryDiff: candP - eqP,
    secondaryDiff: candS - eqS,
    scoreDiff: candScore - eqScore,
  };
}

export function quickSalvageBag(bag: EquipItem[], raritiesToSalvage: RarityId[] = ['pham', 'linh']): {
  remainingBag: EquipItem[];
  salvagedCount: number;
  gainedStones: number;
} {
  let salvagedCount = 0;
  let gainedStones = 0;
  const remainingBag: EquipItem[] = [];
  for (const item of bag) {
    if (raritiesToSalvage.includes(item.rarity)) {
      salvagedCount += 1;
      gainedStones += salvageRarityStones(item.rarity, item.enhanceLevel);
    } else {
      remainingBag.push(item);
    }
  }
  return { remainingBag, salvagedCount, gainedStones };
}

export function evaluateBossRushGrade(elapsedSec: number): NonNullable<BossRushHudState['grade']> {
  if (elapsedSec <= 75) return 'S';
  if (elapsedSec <= 135) return 'A';
  return 'B';
}
