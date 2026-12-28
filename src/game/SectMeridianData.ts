import {
  BattleTalismanId,
  DailyQuestItem,
  DailyQuestsState,
  DivinationId,
  EquipItem,
  EquipSlot,
  FormationId,
  MeridianBranchId,
  SaveData,
  SectPathId,
  SectRankId,
  WeaponId,
} from './types';

export interface SectDef {
  id: SectPathId;
  name: string;
  shortName: string;
  title: string;
  primaryColor: string;
  secondaryColor: string;
  badgeText: string;
  passiveSummary: string;
  ultimateName: string;
  ultimateDesc: string;
  setName: string;
  set2BonusDesc: string;
  set4BonusDesc: string;
  // Stat modifiers
  atkMult?: number;
  maxHpMult?: number;
  mpRegenMult?: number;
  critBonusPct?: number;
  lifestealBonusPct?: number;
  damageTakenMult?: number;
  tribulationDmgMult?: number;
  pillDiscountPct?: number;
  petPowerMult?: number;
  stoneBonusPct?: number;
  pityBuildMult?: number;
  moveSpeedPct?: number;
  knockbackImmune?: boolean;
  weatherSlowImmune?: boolean;
  recommendedWeapon: WeaponId;
}

export const SECTS: Record<SectPathId, SectDef> = {
  chinh_dao: {
    id: 'chinh_dao',
    name: 'Thanh Vân Kiếm Tông',
    shortName: 'Chính Đạo',
    title: 'Chính Đạo Kiếm Tu',
    primaryColor: '#2dd4bf',
    secondaryColor: '#fde047',
    badgeText: 'CHÍNH',
    passiveSummary: '+15% hồi MP · -20% sát thương sét Độ Kiếp · -15% giá Đan Dược',
    ultimateName: 'Hạo Nhiên Chính Khí',
    ultimateDesc: 'Vòng kiếm khí thanh tẩy xung quanh, +30% sát thương Ma/Yêu & hồi 15% HP.',
    setName: 'Bộ Thanh Vân Chính Khí',
    set2BonusDesc: '+15% Công kích & Hồi MP',
    set4BonusDesc: 'Tung kỹ năng phóng thêm 2 đạo kiếm khí thanh tẩy tầm xa!',
    mpRegenMult: 1.15,
    tribulationDmgMult: 0.8,
    pillDiscountPct: 15,
    recommendedWeapon: 'kiem',
  },
  ma_dao: {
    id: 'ma_dao',
    name: 'Huyết Sát Ma Giáo',
    shortName: 'Ma Đạo',
    title: 'Ma Đạo Huyết Tôn',
    primaryColor: '#ef4444',
    secondaryColor: '#a855f7',
    badgeText: 'MA',
    passiveSummary: '+20% Công kích cơ bản · +6% Hút Máu · +10% sát thương sét Độ Kiếp',
    ultimateName: 'Huyết Hải Thôn Phệ',
    ultimateDesc: 'Hút sinh lực toàn bộ yêu thú lân cận chuyển thành Máu & Tu Vi nhỏ.',
    setName: 'Bộ Huyết Sát Ma Tôn',
    set2BonusDesc: '+15% Công kích & +5% Hút Máu',
    set4BonusDesc: 'Tiêu diệt kẻ địch kích nổ Huyết Ba AoE gây sát thương xung quanh!',
    atkMult: 1.2,
    lifestealBonusPct: 6,
    tribulationDmgMult: 1.1,
    recommendedWeapon: 'dao',
  },
  luyen_the: {
    id: 'luyen_the',
    name: 'Bàn Cổ Thể Tông',
    shortName: 'Luyện Thể',
    title: 'Luyện Thể Kim Cang',
    primaryColor: '#d97706',
    secondaryColor: '#fef3c7',
    badgeText: 'THỂ',
    passiveSummary: '+35% Máu tối đa · -20% sát thương nhận vào · Miễn nhiễm đẩy lùi',
    ultimateName: 'Kim Cương Pháp Thân',
    ultimateDesc: 'Hóa thân đồng cổ khổng lồ 6 giây, -50% sát thương nhận & đòn đánh gây choáng.',
    setName: 'Bộ Bàn Cổ Bất Diệt',
    set2BonusDesc: '+15% Máu tối đa & Phòng thủ',
    set4BonusDesc: 'Phản lại 20% sát thương cận chiến & chấn động quanh thân!',
    maxHpMult: 1.35,
    damageTakenMult: 0.8,
    knockbackImmune: true,
    recommendedWeapon: 'quyen',
  },
  di_toc: {
    id: 'di_toc',
    name: 'Yêu Hoàng Huyết Mạch',
    shortName: 'Dị Tộc',
    title: 'Cổ Thần Dị Tộc',
    primaryColor: '#10b981',
    secondaryColor: '#c084fc',
    badgeText: 'YÊU',
    passiveSummary: '+25% uy lực Linh Thú · +10% Chí Mạng · Miễn chậm Băng/Bão Cát',
    ultimateName: 'Huyết Mạch Thức Tỉnh',
    ultimateDesc: 'Triệu hồi Hư Ảnh Cổ Thần sau lưng 7 giây: +35% tốc đánh & đòn thường nổ Ngũ Hành.',
    setName: 'Bộ Cổ Thần Yêu Hoàng',
    set2BonusDesc: '+15% Chí mạng & uy lực Linh Thú',
    set4BonusDesc: '-30% hồi chiêu Linh Thú & đòn đánh kèm sóng nguyên tố mạnh!',
    petPowerMult: 1.25,
    critBonusPct: 10,
    weatherSlowImmune: true,
    recommendedWeapon: 'cung',
  },
  tan_tu: {
    id: 'tan_tu',
    name: 'Tự Do Hành Hiệp',
    shortName: 'Tán Tu',
    title: 'Tiêu Dao Tán Tu',
    primaryColor: '#e2e8f0',
    secondaryColor: '#38bdf8',
    badgeText: 'TÁN',
    passiveSummary: '+25% Linh Thạch rơi · Tích Pity Boss nhanh +15% · +15% Tốc chạy',
    ultimateName: 'Tâm Pháp Biến Hóa',
    ultimateDesc: 'Giảm một nửa hồi chiêu hiện tại kỹ năng 1–4 & bật vòng né tránh 4 giây.',
    setName: 'Bộ Tiêu Dao Hành Giả',
    set2BonusDesc: '+15% Tốc độ & +15% Linh Thạch',
    set4BonusDesc: '+20% Tốc độ di chuyển & +20% may mắn rơi Địa/Thiên/Thần phẩm!',
    stoneBonusPct: 25,
    pityBuildMult: 1.15,
    moveSpeedPct: 15,
    recommendedWeapon: 'quat',
  },
};

export const SECT_ORDER: SectPathId[] = ['chinh_dao', 'ma_dao', 'luyen_the', 'di_toc', 'tan_tu'];

export interface SectRankDef {
  id: SectRankId;
  name: string;
  minMerit: number;
  bonusPct: number; // +4% per rank above Ngoại Môn
}

export const SECT_RANKS: SectRankDef[] = [
  { id: 'ngoai_mon', name: 'Ngoại Môn', minMerit: 0, bonusPct: 0 },
  { id: 'noi_mon', name: 'Nội Môn', minMerit: 200, bonusPct: 4 },
  { id: 'duong_chu', name: 'Đường Chủ', minMerit: 550, bonusPct: 8 },
  { id: 'truong_lao', name: 'Trưởng Lão', minMerit: 1100, bonusPct: 12 },
  { id: 'chi_ton', name: 'Chí Tôn Thế Lực', minMerit: 2000, bonusPct: 16 },
];

export function getSectRankForMerit(merit: number): SectRankDef {
  let current = SECT_RANKS[0];
  for (const r of SECT_RANKS) {
    if (merit >= r.minMerit) current = r;
  }
  return current;
}

export interface MeritShopPieceDef {
  id: string;
  slot: EquipSlot;
  name: string;
  rarity: 'dia' | 'thien';
  costMerit: number;
  primaryValue: number;
  secondaryValue: number;
}

export const MERIT_SET_SLOTS: MeritShopPieceDef[] = [
  { id: 'set_weapon', slot: 'weapon', name: 'Thần Binh Chiến Trường', rarity: 'thien', costMerit: 260, primaryValue: 48, secondaryValue: 10 },
  { id: 'set_robe', slot: 'robe', name: 'Chiến Bào Thế Lực', rarity: 'dia', costMerit: 180, primaryValue: 195, secondaryValue: 20 },
  { id: 'set_jade', slot: 'jade', name: 'Ngọc Bội Công Huân', rarity: 'dia', costMerit: 170, primaryValue: 140, secondaryValue: 14 },
  { id: 'set_artifact', slot: 'artifact', name: 'Lệnh Bài Chiến Trường', rarity: 'thien', costMerit: 280, primaryValue: 52, secondaryValue: 12 },
];

export function computeSectSetBonuses(
  equippedGear: Partial<Record<EquipSlot, EquipItem | null>> | undefined,
  sectPath: SectPathId
): { pieces: number; has2pc: boolean; has4pc: boolean; setId: SectPathId | null } {
  if (!equippedGear) return { pieces: 0, has2pc: false, has4pc: false, setId: null };
  const counts: Partial<Record<SectPathId, number>> = {};
  for (const eq of Object.values(equippedGear)) {
    if (eq?.setId) {
      counts[eq.setId] = (counts[eq.setId] ?? 0) + 1;
    }
  }
  const activeCount = counts[sectPath] ?? 0;
  return {
    pieces: activeCount,
    has2pc: activeCount >= 2,
    has4pc: activeCount >= 4,
    setId: activeCount > 0 ? sectPath : null,
  };
}

// Lượt 29: Đả Thông Kinh Mạch (3 branches × 4 nodes = 12 nodes)
export interface MeridianNodeDef {
  id: string;
  branch: MeridianBranchId;
  tier: 1 | 2 | 3 | 4;
  name: string;
  desc: string;
  cost: number;
  requires?: string;
}

export const MERIDIAN_BRANCHES: Array<{
  id: MeridianBranchId;
  name: string;
  color: string;
  subtitle: string;
}> = [
  { id: 'phat_thien', name: 'Mạch Phạt Thiên', color: '#f87171', subtitle: 'Tấn công · Chí mạng · Sát phạt' },
  { id: 'huyen_linh', name: 'Mạch Huyền Linh', color: '#38bdf8', subtitle: 'Linh lực · Hồi chiêu · Phản thi' },
  { id: 'bat_diet', name: 'Mạch Bất Diệt', color: '#4ade80', subtitle: 'Sinh lực · Hồi phục · Niết Bàn' },
];

export const MERIDIAN_NODES: MeridianNodeDef[] = [
  // Phạt Thiên
  { id: 'pt_1', branch: 'phat_thien', tier: 1, name: 'Huyệt Thái Dương', desc: '+10% Công kích cơ bản', cost: 1 },
  { id: 'pt_2', branch: 'phat_thien', tier: 2, name: 'Huyệt Phá Quân', desc: '+6% Tỉ lệ Chí Mạng', cost: 1, requires: 'pt_1' },
  { id: 'pt_3', branch: 'phat_thien', tier: 3, name: 'Huyệt Sát Phá', desc: '+25% Sát thương Chí Mạng', cost: 2, requires: 'pt_2' },
  { id: 'pt_4', branch: 'phat_thien', tier: 4, name: 'Nghịch Thiên Nhất Kích', desc: '15% đòn chí mạng bùng nổ x2 sát thương kèm chớp sáng!', cost: 2, requires: 'pt_3' },
  // Huyền Linh
  { id: 'hl_1', branch: 'huyen_linh', tier: 1, name: 'Huyệt Đan Điền', desc: '+20% Linh Lực tối đa', cost: 1 },
  { id: 'hl_2', branch: 'huyen_linh', tier: 2, name: 'Huyệt Linh Hải', desc: '+25% tốc độ hồi MP', cost: 1, requires: 'hl_1' },
  { id: 'hl_3', branch: 'huyen_linh', tier: 3, name: 'Huyệt Lưu Tinh', desc: '-12% Hồi chiêu kỹ năng', cost: 2, requires: 'hl_2' },
  { id: 'hl_4', branch: 'huyen_linh', tier: 4, name: 'Vô Tận Linh Hải', desc: '20% tung kỹ năng 1–4 không tốn MP & giảm 2s hồi chiêu!', cost: 2, requires: 'hl_3' },
  // Bất Diệt
  { id: 'bd_1', branch: 'bat_diet', tier: 1, name: 'Huyệt Mệnh Môn', desc: '+20% Máu tối đa', cost: 1 },
  { id: 'bd_2', branch: 'bat_diet', tier: 2, name: 'Huyệt Huyền Vũ', desc: '+15 Phòng thủ cơ bản', cost: 1, requires: 'bd_1' },
  { id: 'bd_3', branch: 'bat_diet', tier: 3, name: 'Huyệt Trường Sinh', desc: 'Khi đứng yên hoặc Ngự Kiếm hồi 1% HP mỗi 2 giây', cost: 2, requires: 'bd_2' },
  { id: 'bd_4', branch: 'bat_diet', tier: 4, name: 'Niết Bàn Trọng Sinh', desc: 'Khi HP chạm 0: tự hồi 40% HP & bất tử 2 giây (Hồi 120s)!', cost: 2, requires: 'bd_3' },
];

export function computeTotalMeridianPoints(save: Pick<SaveData, 'bestRealmIndex' | 'realmIndex' | 'towerBestFloor' | 'achievementsClaimed'>): number {
  const realms = Math.max(save.bestRealmIndex ?? 0, save.realmIndex ?? 0);
  const fromRealms = realms * 2;
  const fromTower = Math.floor((save.towerBestFloor ?? 0) / 5);
  const fromAchievements = (save.achievementsClaimed ?? []).length;
  return fromRealms + fromTower + fromAchievements;
}

export function computeMeridianBonuses(unlockedNodes: string[]) {
  const has = (id: string) => unlockedNodes.includes(id);
  return {
    atkPct: has('pt_1') ? 10 : 0,
    critPct: has('pt_2') ? 6 : 0,
    critDmgBonusPct: has('pt_3') ? 25 : 0,
    nghichThienOneHit: has('pt_4'),
    mpPct: has('hl_1') ? 20 : 0,
    mpRegenPct: has('hl_2') ? 25 : 0,
    cdrPct: has('hl_3') ? 12 : 0,
    infiniteSpiritSea: has('hl_4'),
    hpPct: has('bd_1') ? 20 : 0,
    defFlat: has('bd_2') ? 15 : 0,
    idleRegen: has('bd_3'),
    nirvanaRevive: has('bd_4'),
  };
}

// Lượt 28: Đạo Tâm & Daily Quests & Random Encounters
export function getDaoTamTier(daoTam: number): {
  label: string;
  color: string;
  buffText: string;
  mpRegenBonusPct: number;
  pillHealBonusPct: number;
  stoneTuViBonusPct: number;
  critDmgBonusPct: number;
  atkSpeedBonusPct: number;
} {
  if (daoTam >= 35) {
    return {
      label: 'Thanh Tịnh',
      color: '#38bdf8',
      buffText: '+10% hồi MP & +10% hiệu quả Đan Dược',
      mpRegenBonusPct: 10,
      pillHealBonusPct: 10,
      stoneTuViBonusPct: 0,
      critDmgBonusPct: 0,
      atkSpeedBonusPct: 0,
    };
  }
  if (daoTam <= -35) {
    return {
      label: 'Cuồng Ngạo',
      color: '#f87171',
      buffText: '+10% Sát thương Chí mạng & +5% Tốc đánh',
      mpRegenBonusPct: 0,
      pillHealBonusPct: 0,
      stoneTuViBonusPct: 0,
      critDmgBonusPct: 10,
      atkSpeedBonusPct: 5,
    };
  }
  return {
    label: 'Tự Tại',
    color: '#4ade80',
    buffText: '+10% Linh Thạch & Tu Vi nhận được',
    mpRegenBonusPct: 0,
    pillHealBonusPct: 0,
    stoneTuViBonusPct: 10,
    critDmgBonusPct: 0,
    atkSpeedBonusPct: 0,
  };
}

export function getTodayKey(date = new Date()): string {
  return date.toDateString();
}

export function createDailyQuestsForDate(dateKey: string): DailyQuestsState {
  const items: DailyQuestItem[] = [
    { id: 'dq_kill_10', title: 'Trảm Yêu Hàng Ngày', desc: 'Tiêu diệt 10 yêu thú hoặc địch thủ bất kỳ.', type: 'kill_any', target: 10, progress: 0, done: false },
    { id: 'dq_farm_craft', title: 'Dược Viên & Câu Linh', desc: 'Thu hoạch Linh Điền, Luyện Đan hoặc Câu Cá 2 lần.', type: 'craft_or_farm', target: 2, progress: 0, done: false },
    { id: 'dq_boss_tower', title: 'Thí Luyện Đỉnh Cao', desc: 'Hạ 1 Boss, vượt 1 tầng Tháp hoặc tham gia 1 trận Chiến Trường.', type: 'boss_or_tower', target: 1, progress: 0, done: false },
  ];
  return { dateKey, items, chestClaimed: false };
}

export function getOrRefreshDailyQuests(existing: DailyQuestsState | undefined, dateKey = getTodayKey()): DailyQuestsState {
  if (!existing || existing.dateKey !== dateKey || !Array.isArray(existing.items) || existing.items.length === 0) {
    return createDailyQuestsForDate(dateKey);
  }
  return existing;
}

export function advanceDailyQuests(
  state: DailyQuestsState,
  eventType: DailyQuestItem['type'],
  amount = 1
): DailyQuestsState {
  return {
    ...state,
    items: state.items.map((item) => {
      if (item.type !== eventType || item.done) return item;
      const next = Math.min(item.target, item.progress + amount);
      return { ...item, progress: next, done: next >= item.target };
    }),
  };
}

// Lượt 32: 3 Chiến Trận Pháp (Phím N)
export interface FormationDef {
  id: FormationId;
  name: string;
  desc: string;
  color: string;
  costStones: number;
  durationSec: number;
  cooldownSec: number;
}

export const FORMATIONS: Record<FormationId, FormationDef> = {
  tu_linh: {
    id: 'tu_linh',
    name: 'Tụ Linh Trận',
    desc: 'Vòng trận ngọc bích: hồi 8% HP & 15% MP mỗi giây trong 12 giây.',
    color: '#4ade80',
    costStones: 0, // Mở sẵn cơ bản
    durationSec: 12,
    cooldownSec: 35,
  },
  cuu_cung: {
    id: 'cuu_cung',
    name: 'Cửu Cung Khốn Trận',
    desc: 'Vòng trận lam-tím: làm chậm yêu thú -50% & tăng +25% sát thương chúng nhận.',
    color: '#38bdf8',
    costStones: 260,
    durationSec: 12,
    cooldownSec: 35,
  },
  chu_tuoc: {
    id: 'chu_tuoc',
    name: 'Chu Tước Phần Thiên Trận',
    desc: 'Vòng trận hỏa diễm: thiêu đốt mỗi 0.5s & kết thúc nổ sát thương cực lớn.',
    color: '#f97316',
    costStones: 340,
    durationSec: 12,
    cooldownSec: 35,
  },
};

// Lượt 33: 4 Daily Fortunes (Thiên Cơ Lão Nhân)
export interface DivinationDef {
  id: DivinationId;
  name: string;
  desc: string;
  color: string;
  tuViBonusPct: number;
  stoneBonusPct: number;
  atkBonusPct: number;
  critBonusPct: number;
  alchemyFreeDoubleChancePct: number;
}

export const DAILY_FORTUNES: Record<DivinationId, DivinationDef> = {
  dai_cat: {
    id: 'dai_cat',
    name: 'Quẻ Đại Cát',
    desc: '+20% Tu Vi & +20% Linh Thạch cả ngày hôm nay!',
    color: '#fde047',
    tuViBonusPct: 20,
    stoneBonusPct: 20,
    atkBonusPct: 0,
    critBonusPct: 0,
    alchemyFreeDoubleChancePct: 0,
  },
  tai_loc: {
    id: 'tai_loc',
    name: 'Quẻ Tài Lộc',
    desc: '+35% Linh Thạch rơi từ mọi nguồn cả ngày!',
    color: '#38bdf8',
    tuViBonusPct: 0,
    stoneBonusPct: 35,
    atkBonusPct: 0,
    critBonusPct: 0,
    alchemyFreeDoubleChancePct: 0,
  },
  chien_than: {
    id: 'chien_than',
    name: 'Quẻ Chiến Thần',
    desc: '+15% Công kích & +10% Tỉ lệ Chí mạng cả ngày!',
    color: '#f87171',
    tuViBonusPct: 0,
    stoneBonusPct: 0,
    atkBonusPct: 15,
    critBonusPct: 10,
    alchemyFreeDoubleChancePct: 0,
  },
  dan_than: {
    id: 'dan_than',
    name: 'Quẻ Đan Thần',
    desc: '+35% tỉ lệ nhận thêm Đan Thượng Phẩm khi Luyện Đan!',
    color: '#4ade80',
    tuViBonusPct: 0,
    stoneBonusPct: 0,
    atkBonusPct: 0,
    critBonusPct: 0,
    alchemyFreeDoubleChancePct: 35,
  },
};

export const DIVINATION_ORDER: DivinationId[] = ['dai_cat', 'tai_loc', 'chien_than', 'dan_than'];

// Lượt 35: 4 Battle Talismans (Phím Y)
export interface BattleTalismanDef {
  id: BattleTalismanId;
  name: string;
  desc: string;
  color: string;
  stoneCost: number;
  herbCost: number;
}

export const BATTLE_TALISMANS: Record<BattleTalismanId, BattleTalismanDef> = {
  thunder_talisman: {
    id: 'thunder_talisman',
    name: 'Lôi Kích Phù',
    desc: 'Giáng tia sét tập trung sát thương lớn + làm choáng mục tiêu gần nhất.',
    color: '#c4b5fd',
    stoneCost: 25,
    herbCost: 1,
  },
  blink_talisman: {
    id: 'blink_talisman',
    name: 'Tức Thời Độn Phù',
    desc: 'Dịch chuyển tức thời theo hướng nhìn & bất tử 1 giây.',
    color: '#38bdf8',
    stoneCost: 25,
    herbCost: 1,
  },
  shield_talisman: {
    id: 'shield_talisman',
    name: 'Kim Cang Hộ Phù',
    desc: 'Tạo giáp hấp thụ 30% MaxHP (dùng được ngay cả khi Độ Kiếp!).',
    color: '#fde047',
    stoneCost: 30,
    herbCost: 1,
  },
  sword_swarm_talisman: {
    id: 'sword_swarm_talisman',
    name: 'Vạn Kiếm Phù',
    desc: 'Triệu hồi 8 phi kiếm truy đuổi mục tiêu lân cận.',
    color: '#4ade80',
    stoneCost: 35,
    herbCost: 2,
  },
};

export const TALISMAN_ORDER: BattleTalismanId[] = [
  'thunder_talisman',
  'blink_talisman',
  'shield_talisman',
  'sword_swarm_talisman',
];
