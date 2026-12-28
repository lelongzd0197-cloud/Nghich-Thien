import { createEquipItem, RARITIES } from './LootSystem';
import {
  AuctionItemPayload,
  CompanionId,
  FishKind,
  GemKind,
  PetKind,
  RarityId,
  SaveData,
  TowerBuffDef,
} from './types';

export interface CompanionDef {
  id: CompanionId;
  name: string;
  roleLabel: string;
  desc: string;
  accent: string;
  comboName: string;
  comboDesc: string;
  unlockCostStones?: number;
  unlockMinRealmIndex?: number;
  unlockDesc: string;
}

export const COMPANIONS: Record<CompanionId, CompanionDef> = {
  tieu_linh_nhi: {
    id: 'tieu_linh_nhi',
    name: 'Tiểu Linh Nhi',
    roleLabel: 'Y Tiên · Trị Liệu',
    desc: 'Hồi 15% Máu khi máu bạn dưới 50%, thỉnh thoảng giải trừ làm chậm.',
    accent: '#4ade80',
    comboName: 'Thanh Liên Tịnh Thế',
    comboDesc: 'Phóng bông sen xanh khổng lồ hồi 45% HP + nổ sát thương AoE quanh người!',
    unlockCostStones: 0,
    unlockDesc: 'Mở khóa miễn phí qua lời mời của Dược Sư Bạch Liên.',
  },
  thiet_nguu: {
    id: 'thiet_nguu',
    name: 'Thiết Ngưu',
    roleLabel: 'Hộ Vệ · Khống Chế',
    desc: 'Thu hút quái xung quanh, giậm đất gây choáng 1.5 giây.',
    accent: '#fb923c',
    comboName: 'Bàn Cổ Trấn Sơn',
    comboDesc: 'Gọi ấn đá khổng lồ giáng xuống gây sát thương lớn & làm choáng 2.5s!',
    unlockCostStones: 160,
    unlockDesc: 'Chiêu mộ bằng 160 Linh Thạch.',
  },
  lanh_nguyet: {
    id: 'lanh_nguyet',
    name: 'Lãnh Nguyệt',
    roleLabel: 'Kiếm Tu · Sát Thương',
    desc: 'Phóng kiếm khí tầm xa liên tục, tỉ lệ chí mạng cao.',
    accent: '#38bdf8',
    comboName: 'Song Kiếm Hợp Bích',
    comboDesc: 'Phóng 12 đạo kiếm khí ngũ sắc xuyên thấu toàn bộ mục tiêu phía trước!',
    unlockCostStones: 280,
    unlockMinRealmIndex: 3,
    unlockDesc: 'Đạt Trúc Cơ Sơ Kỳ + 280 Linh Thạch.',
  },
};

export interface PassiveSkillDef {
  id: string;
  name: string;
  desc: string;
  costStones: number;
  color: string;
}

export const TANG_KINH_CAC_PASSIVES: PassiveSkillDef[] = [
  { id: 'hap_tinh', name: 'Hấp Tinh Quyết', desc: '+5% Hút Máu từ mọi đòn đánh & kỹ năng.', costStones: 180, color: '#fb7185' },
  { id: 'thanh_phong', name: 'Thanh Phong Bộ Pháp', desc: '+15% Tốc độ di chuyển vĩnh viễn.', costStones: 150, color: '#5eead4' },
  { id: 'kim_cuong', name: 'Kim Cương Bất Hoại', desc: '+25% Máu tối đa cơ bản.', costStones: 240, color: '#facc15' },
  { id: 'loi_dinh', name: 'Lôi Đình Kiếm Ý', desc: '+40% Sát thương Chí mạng.', costStones: 260, color: '#a78bfa' },
];

export const AUCTION_NPCS = [
  { name: 'Thiếu Gia Diệp Trần', quotes: ['Bổn thiếu gia không thiếu linh thạch!', 'Thêm chút nữa xem ai dám tranh!'] },
  { name: 'Hắc Đạo Tán Tu', quotes: ['Vật này hợp với lão phu.', 'Hừ, giá đó chưa dọa được ta!'] },
  { name: 'Băng Tâm Tiên Tử', quotes: ['Băng Cung muốn thu món này.', 'Tăng giá thêm một bậc.'] },
];

export function createAuctionLot(rng = Math.random): AuctionItemPayload {
  const roll = rng();
  if (roll < 0.45) {
    const rarity: RarityId = rng() < 0.35 ? 'thien' : 'dia';
    const eq = createEquipItem({ rarity, rng });
    return {
      title: `${eq.name} [${RARITIES[rarity].name}]`,
      subtitle: `${eq.affixes.map((a) => a.label).join(' · ') || 'Trang bị tinh luyện'}`,
      rarity,
      rewardKind: 'equip',
      equip: eq,
      startPrice: rarity === 'thien' ? 180 : 100,
    };
  }
  if (roll < 0.65) {
    const gemPool: GemKind[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
    const gk = gemPool[Math.floor(rng() * gemPool.length)];
    return {
      title: `Bảo Ngọc Ngũ Hành (${gk.toUpperCase()})`,
      subtitle: 'Khảm trực tiếp vào trang bị Huyền Phẩm trở lên',
      rarity: 'huyen',
      rewardKind: 'gem',
      gemKind: gk,
      startPrice: 75,
    };
  }
  if (roll < 0.85) {
    return {
      title: 'Hộ Kiếp Kim Đan Thượng Phẩm',
      subtitle: 'Giảm mạnh sát thương sét Thiên Kiếp lần độ kiếp kế tiếp',
      rarity: 'dia',
      rewardKind: 'guard_pill',
      startPrice: 80,
    };
  }
  return {
    title: 'Trứng Linh Thú Cổ Đại',
    subtitle: 'Mang về Ổ Ấp Động Phủ ấp nở Linh Thú đồng hành nhặt đồ',
    rarity: 'thien',
    rewardKind: 'pet_egg',
    startPrice: 140,
  };
}

export const TOWER_BUFF_POOL: TowerBuffDef[] = [
  { id: 'tb_atk_20', name: 'Cuồng Chiến Kiếm Ý', desc: '+20% Công kích trong Tháp', atkPct: 20 },
  { id: 'tb_atk_30', name: 'Sát Phạt Ma Tâm', desc: '+30% Công kích trong Tháp', atkPct: 30 },
  { id: 'tb_hp_heal', name: 'Thanh Liên Hồi Xuân', desc: 'Hồi ngay 50% Sinh lực & +15% Máu tối đa', healPct: 50, hpPct: 15 },
  { id: 'tb_cdr_20', name: 'Vô Cực Tốc Thi', desc: '-20% Hồi chiêu kỹ năng trong Tháp', cdrPct: 20 },
  { id: 'tb_lifesteal', name: 'Huyết Ma Hấp Tinh', desc: '+10% Hút Máu từ mọi đòn đánh', lifestealPct: 10 },
  { id: 'tb_lightning', name: 'Thiên Lôi Trợ Trận', desc: 'Mỗi 4 giây tự động giáng 1 tia sét vào quái gần nhất', autoLightning: true },
  { id: 'tb_iron', name: 'Bất Động Minh Vương', desc: '+30% Sinh lực tối đa trong Tháp', hpPct: 30 },
  { id: 'tb_full_heal', name: 'Tiên Lộ Cam Lâm', desc: 'Hồi phục đầy 100% Sinh lực & Linh lực', healPct: 100 },
];

export function pickThreeTowerBuffs(rng = Math.random): TowerBuffDef[] {
  const pool = [...TOWER_BUFF_POOL];
  const res: TowerBuffDef[] = [];
  while (res.length < 3 && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    res.push(pool.splice(idx, 1)[0]);
  }
  return res;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  titleReward: string;
  target: number;
  getValue: (save: SaveData) => number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_tribulation',
    name: 'Sơ Độ Thiên Kiếp',
    desc: 'Vượt qua Thiên Kiếp đạt Luyện Khí tầng 2 trở lên.',
    titleReward: 'Ngộ Đạo Sơ Thành',
    target: 1,
    getValue: (s) => (s.bestRealmIndex >= 1 ? 1 : 0),
  },
  {
    id: 'ach_slay_100',
    name: 'Bách Trảm Yêu Tướng',
    desc: 'Tiêu diệt tổng cộng 100 yêu thú.',
    titleReward: 'Trảm Yêu Tiên Phong',
    target: 100,
    getValue: (s) => s.totalKills,
  },
  {
    id: 'ach_dragon',
    name: 'Đồ Long Dũng Sĩ',
    desc: 'Đánh bại Thanh Long Yêu Tôn tại Long Đàm.',
    titleReward: 'Đồ Long Giả',
    target: 1,
    getValue: (s) => s.bossKills,
  },
  {
    id: 'ach_alchemy_5',
    name: 'Dược Vương Tái Thế',
    desc: 'Luyện thành công 5 lò Đan Cực Phẩm.',
    titleReward: 'Đan Đạo Tông Sư',
    target: 5,
    getValue: (s) => s.alchemySupremeCount ?? 0,
  },
  {
    id: 'ach_champion',
    name: 'Thiên Hạ Đệ Nhất',
    desc: 'Giành Quán Quân giải đấu Võ Đài Quân Anh Bảng.',
    titleReward: 'Quân Anh Đệ Nhất',
    target: 1,
    getValue: (s) => (s.arenaChampion ? 1 : 0),
  },
  {
    id: 'ach_xianxu',
    name: 'Đạo Mộ Chi Vương',
    desc: 'Thoát ly an toàn với ít nhất 4 Rương Cổ Bảo tại Bí Cảnh Tiên Khư.',
    titleReward: 'Tiên Khư Hành Giả',
    target: 4,
    getValue: (s) => s.xianxuBestChests ?? 0,
  },
  {
    id: 'ach_siege',
    name: 'Hộ Tông Anh Hùng',
    desc: 'Hoàn thành phòng thủ Yêu Thú Công Thành (đủ 5 đợt).',
    titleReward: 'Thanh Vân Hộ Pháp',
    target: 5,
    getValue: (s) => s.siegeBestWave ?? 0,
  },
  {
    id: 'ach_ending',
    name: 'Nghịch Thiên Thành Tiên',
    desc: 'Đánh bại Thiên Ma Đế tại Thiên Ma Điện.',
    titleReward: 'Nghịch Thiên Tiên Đế',
    target: 1,
    getValue: (s) => (s.demonEmperorDefeated ? 1 : 0),
  },
];

export interface CosmeticOption {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  unlockCostStones?: number;
  unlockHint: string;
}

export const OUTFITS: CosmeticOption[] = [
  { id: 'thanh_van', name: 'Thanh Vân Đạo Bào', primaryColor: '#e8eff7', secondaryColor: '#48b8a4', unlockHint: 'Mặc định' },
  { id: 'huyen_vu', name: 'Huyền Vũ Hắc Y', primaryColor: '#1e293b', secondaryColor: '#f59e0b', unlockCostStones: 180, unlockHint: '180 Linh Thạch' },
  { id: 'xich_hoa', name: 'Xích Hỏa Chiến Bào', primaryColor: '#7f1d1d', secondaryColor: '#fbbf24', unlockCostStones: 240, unlockHint: '240 Linh Thạch' },
  { id: 'tien_de', name: 'Tiên Đế Kim Bào', primaryColor: '#fef3c7', secondaryColor: '#d97706', unlockCostStones: 450, unlockHint: 'Đạt Hóa Thần / 450 Linh Thạch' },
];

export const BACK_ACCESSORIES: CosmeticOption[] = [
  { id: 'none', name: 'Không đeo', primaryColor: 'transparent', secondaryColor: 'transparent', unlockHint: 'Mặc định' },
  { id: 'sword_sheath', name: 'Vỏ Kiếm Sau Lưng', primaryColor: '#334155', secondaryColor: '#6be0c2', unlockCostStones: 120, unlockHint: '120 Linh Thạch' },
  { id: 'golden_halo', name: 'Vòng Thánh Quang', primaryColor: '#fde047', secondaryColor: '#f59e0b', unlockCostStones: 300, unlockHint: '300 Linh Thạch' },
  { id: 'demon_wings', name: 'Cánh Hỏa Phượng', primaryColor: '#ef4444', secondaryColor: '#fbbf24', unlockCostStones: 420, unlockHint: '420 Linh Thạch' },
];

export const HAIRSTYLES: CosmeticOption[] = [
  { id: 'topknot', name: 'Búi Tóc Đạo Sĩ', primaryColor: '#1e2436', secondaryColor: '#f0cc69', unlockHint: 'Mặc định' },
  { id: 'silver_long', name: 'Bạch Phát Phiêu Diêu', primaryColor: '#e2e8f0', secondaryColor: '#38bdf8', unlockCostStones: 140, unlockHint: '140 Linh Thạch' },
  { id: 'crimson_crown', name: 'Mũ Vương Giả Đỏ', primaryColor: '#27272a', secondaryColor: '#f43f5e', unlockCostStones: 200, unlockHint: '200 Linh Thạch' },
  { id: 'celestial_crown', name: 'Kim Quan Tiên Tôn', primaryColor: '#18181b', secondaryColor: '#facc15', unlockCostStones: 320, unlockHint: '320 Linh Thạch' },
];

export interface PetDef {
  id: PetKind;
  name: string;
  forms: [string, string, string];
  desc: string;
  color: string;
  accent: string;
}

export const PETS: Record<PetKind, PetDef> = {
  fire_dragon: {
    id: 'fire_dragon',
    name: 'Tiểu Hỏa Long',
    forms: ['Ấu Long Đỏ', 'Hỏa Long Thiếu Niên', 'Xích Viêm Thần Long'],
    desc: 'Tự động nhặt chiến lợi phẩm & thổi tia lửa nhỏ hỗ trợ.',
    color: '#ef4444',
    accent: '#fbbf24',
  },
  ice_cat: {
    id: 'ice_cat',
    name: 'Băng Linh Miêu',
    forms: ['Tiểu Miêu Tuyết', 'Nguyệt Ảnh Miêu', 'Băng Phách Yêu Miêu'],
    desc: 'Tự động nhặt chiến lợi phẩm & tăng nhẹ tốc độ hồi Linh lực.',
    color: '#38bdf8',
    accent: '#e0f2fe',
  },
  thunder_bird: {
    id: 'thunder_bird',
    name: 'Lôi Điểu',
    forms: ['Thanh Tước Nhỏ', 'Tử Lôi Điểu', 'Cửu Thiên Lôi Phượng'],
    desc: 'Tự động nhặt chiến lợi phẩm ở bán kính rộng & tia sét phụ.',
    color: '#a78bfa',
    accent: '#fde047',
  },
};

export interface FishDef {
  id: FishKind;
  name: string;
  rarity: RarityId;
  desc: string;
  healMpPct: number;
  tuViValue: number;
}

export const FISH_DEFS: Record<FishKind, FishDef> = {
  silver_carp: { id: 'silver_carp', name: 'Cá Chép Bạc', rarity: 'pham', desc: 'Tẩm bổ phục hồi +12 Tu Vi hoặc cho Linh Thú ăn.', healMpPct: 20, tuViValue: 12 },
  jade_fish: { id: 'jade_fish', name: 'Thanh Ngọc Linh Ngư', rarity: 'huyen', desc: 'Linh ngư quý hiếm (+35 Tu Vi hoặc tăng XP Linh Thú).', healMpPct: 45, tuViValue: 35 },
  golden_dragon_fish: { id: 'golden_dragon_fish', name: 'Kim Long Lý Ngư', rarity: 'thien', desc: 'Cực phẩm hóa long (+90 Tu Vi & 55 Linh Thạch).', healMpPct: 100, tuViValue: 90 },
  hai_long_fish: { id: 'hai_long_fish', name: 'Hải Long Vương Ngư', rarity: 'than', desc: 'Thần ngư Đông Hải (+180 Tu Vi & 120 Linh Thạch).', healMpPct: 100, tuViValue: 180 },
};

export interface SectBuildingDef {
  key: 'spiritArray' | 'herbGarden' | 'swordPavilion';
  name: string;
  desc: string;
  maxLevel: number;
  baseCost: number;
}

export const SECT_BUILDINGS: SectBuildingDef[] = [
  {
    key: 'spiritArray',
    name: 'Tụ Linh Trận',
    desc: 'Tự động tích tụ Linh Thạch & Tu Vi offline (tối đa 8 tiếng).',
    maxLevel: 5,
    baseCost: 120,
  },
  {
    key: 'herbGarden',
    name: 'Dược Viên Đường',
    desc: '+15% tốc độ trồng Linh Điền mỗi cấp · Cấp 3 tự thu hoạch khi chín!',
    maxLevel: 5,
    baseCost: 140,
  },
  {
    key: 'swordPavilion',
    name: 'Kiếm Đạo Các',
    desc: '+5% Công kích nhân vật & Đồng hành mỗi cấp.',
    maxLevel: 5,
    baseCost: 160,
  },
];

export const CODEX_MONSTERS = [
  { id: 'wolf', name: 'Hắc Lang Yêu', zone: 'Rừng Yêu Thú', drop: 'Linh Thạch, Hạt Huyết Thảo' },
  { id: 'fox', name: 'Hồ Ly Tinh', zone: 'Rừng Yêu Thú', drop: 'Linh Thạch, Trang Bị Phàm-Linh' },
  { id: 'bear', name: 'Thiết Giáp Hùng', zone: 'Rừng Yêu Thú', drop: 'Linh Thạch, Linh Ngọc' },
  { id: 'dragon_boss', name: 'Thanh Long Yêu Tôn', zone: 'Long Đàm', drop: 'Long Châu, Vảy Rồng, Thiên Phẩm' },
  { id: 'snow_ape', name: 'Tuyết Viên', zone: 'Băng Nguyên', drop: 'Băng Tinh Thạch, Trang Bị' },
  { id: 'ice_golem', name: 'Băng Phách Cự Nhân', zone: 'Băng Nguyên', drop: 'Băng Tinh Thạch, Thủy Ngọc' },
  { id: 'ruin_guardian', name: 'Tinh Anh Thủ Hộ', zone: 'Bí Cảnh Tiên Khư', drop: 'Cổ Bảo Huyền-Thiên' },
  { id: 'sand_mummy', name: 'Kim Sa Thi Vương', zone: 'Sa Mạc Cổ Mộ', drop: 'Hoàng Sa Kim Tinh' },
  { id: 'sand_lizard', name: 'Hỏa Giáp Tích Dịch', zone: 'Sa Mạc Cổ Mộ', drop: 'Hỏa Ngọc, Hoàng Sa' },
  { id: 'scorpion_boss', name: 'Sa Vương Bọ Cạp', zone: 'Sa Mạc Cổ Mộ', drop: 'Sa Vương Độc Châu, Hồ Lô' },
  { id: 'sea_serpent', name: 'Giao Xà Đông Hải', zone: 'Đông Hải Tiên Đảo', drop: 'Thủy Ngọc, Linh Thạch' },
  { id: 'turtle_beast', name: 'Quy Thần Hộ Hải', zone: 'Đông Hải Tiên Đảo', drop: 'Thổ Ngọc, Trang Bị Huyền' },
  { id: 'dong_hai_giao_vuong', name: 'Đông Hải Giao Vương', zone: 'Đông Hải Tiên Đảo', drop: 'Đông Hải Minh Châu, Định Hải Châu' },
  { id: 'battlefield_boss', name: 'Chiến Kỳ Cổ Tướng', zone: 'Cổ Chiến Trường 5v5', drop: '+250 Điểm Chiến Trường & Cuồng Chiến' },
  { id: 'fire_demon_boss', name: 'Hỏa Ma Vương Tướng', zone: 'Công Thành / Boss Rush', drop: 'Trái Tim Hỏa Ma, Thần Binh' },
  { id: 'ma_de_boss', name: 'Thiên Ma Đế', zone: 'Thiên Ma Điện', drop: 'Ma Đế Thần Hồn, Thần Phẩm' },
];

export const CODEX_COLLECTIBLES = [
  { id: 'blood_herb', name: 'Huyết Linh Thảo' },
  { id: 'heaven_herb', name: 'Thiên Sơn Tuyết Liên' },
  { id: 'dragon_pearl', name: 'Long Châu' },
  { id: 'ice_crystal', name: 'Băng Tinh Thạch' },
  { id: 'yellow_sand', name: 'Hoàng Sa Kim Tinh' },
  { id: 'east_sea_pearl', name: 'Đông Hải Minh Châu' },
  { id: 'silver_carp', name: 'Cá Chép Bạc' },
  { id: 'jade_fish', name: 'Thanh Ngọc Linh Ngư' },
  { id: 'golden_dragon_fish', name: 'Kim Long Lý Ngư' },
  { id: 'hai_long_fish', name: 'Hải Long Vương Ngư' },
  { id: 'fire_dragon', name: 'Tiểu Hỏa Long' },
  { id: 'ice_cat', name: 'Băng Linh Miêu' },
  { id: 'thunder_bird', name: 'Lôi Điểu' },
];

export const CODEX_MILESTONES = [
  { pct: 25, rewardStones: 120, label: '25% Đồ Giám: +120 Linh Thạch' },
  { pct: 50, rewardStones: 280, label: '50% Đồ Giám: +280 Linh Thạch + 1 Tẩy Tủy Đan' },
  { pct: 75, rewardStones: 450, label: '75% Đồ Giám: +450 Linh Thạch + 1 Trứng Linh Thú' },
  { pct: 100, rewardStones: 900, label: '100% Đồ Giám: +900 Linh Thạch + Danh hiệu [Bách Khoa Tiên Tôn]' },
];

export function computeCodexCompletionPct(save: SaveData): number {
  const total = CODEX_MONSTERS.length + CODEX_COLLECTIBLES.length;
  let unlocked = 0;
  for (const m of CODEX_MONSTERS) {
    if ((save.codexKills?.[m.id] ?? 0) > 0) unlocked += 1;
  }
  for (const c of CODEX_COLLECTIBLES) {
    if ((save.codexCollectibles?.[c.id] ?? 0) > 0) unlocked += 1;
  }
  return Math.min(100, Math.round((unlocked / total) * 100));
}

export function encodeSaveBase64(save: SaveData): string {
  const json = JSON.stringify(save);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeAndValidateSave(
  input: string
): { ok: true; kind: 'single' | 'account'; data: Record<string, unknown> } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: 'Chuỗi lưu trữ trống.' };
  try {
    let jsonStr = trimmed;
    if (!trimmed.startsWith('{')) {
      const binary = atob(trimmed);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonStr = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(jsonStr) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Dữ liệu không đúng định dạng đối tượng JSON.' };
    }
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.slots) && obj.slots.length === 3) {
      return { ok: true, kind: 'account', data: obj };
    }
    if (typeof obj.playerName !== 'string' || typeof obj.realmIndex !== 'number') {
      return { ok: false, error: 'Thiếu trường playerName hoặc realmIndex hợp lệ.' };
    }
    return { ok: true, kind: 'single', data: obj };
  } catch {
    return { ok: false, error: 'Mã Base64 hoặc JSON không hợp lệ / bị hỏng.' };
  }
}
