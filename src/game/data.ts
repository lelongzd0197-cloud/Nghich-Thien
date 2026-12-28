import { AlchemyRecipeDef, MountDef, QuestDef, RealmDef, WeaponDef, WeaponId, ZoneId } from './types';

export const GAME_TITLE = 'Nghịch Thiên';
export const GAME_SUBTITLE = 'TU TIÊN 2D PIXEL';

export const TILE_SIZE = 32;
export const MAP_COLS = 72;
export const MAP_ROWS = 44;
export const WORLD_WIDTH = MAP_COLS * TILE_SIZE;
export const WORLD_HEIGHT = MAP_ROWS * TILE_SIZE;

// Băng Nguyên Tuyết Cảnh
export const SNOW_COLS = 48;
export const SNOW_ROWS = 34;
export const SNOW_WORLD_WIDTH = SNOW_COLS * TILE_SIZE;
export const SNOW_WORLD_HEIGHT = SNOW_ROWS * TILE_SIZE;

// Võ Đài Thái Cực
export const ARENA_COLS = 36;
export const ARENA_ROWS = 26;
export const ARENA_WORLD_WIDTH = ARENA_COLS * TILE_SIZE;
export const ARENA_WORLD_HEIGHT = ARENA_ROWS * TILE_SIZE;
export const ARENA_CENTER = {
  x: (ARENA_COLS / 2) * TILE_SIZE,
  y: (ARENA_ROWS / 2) * TILE_SIZE,
};
export const ARENA_HALF_W = 10 * TILE_SIZE;
export const ARENA_HALF_H = 6.5 * TILE_SIZE;

// Bí Cảnh Tiên Khư (Extraction map)
export const TIEN_KHU_COLS = 54;
export const TIEN_KHU_ROWS = 40;
export const TIEN_KHU_WIDTH = TIEN_KHU_COLS * TILE_SIZE;
export const TIEN_KHU_HEIGHT = TIEN_KHU_ROWS * TILE_SIZE;

// Thiên Ma Điện (Final Boss Arena)
export const THIEN_MA_COLS = 42;
export const THIEN_MA_ROWS = 32;
export const THIEN_MA_WIDTH = THIEN_MA_COLS * TILE_SIZE;
export const THIEN_MA_HEIGHT = THIEN_MA_ROWS * TILE_SIZE;
export const THIEN_MA_CENTER = {
  x: (THIEN_MA_COLS / 2) * TILE_SIZE,
  y: (THIEN_MA_ROWS / 2 - 2) * TILE_SIZE,
};

// Tháp Trấn Yêu (Endless Roguelike Arena)
export const TOWER_COLS = 32;
export const TOWER_ROWS = 26;
export const TOWER_WIDTH = TOWER_COLS * TILE_SIZE;
export const TOWER_HEIGHT = TOWER_ROWS * TILE_SIZE;
export const TOWER_CENTER = {
  x: (TOWER_COLS / 2) * TILE_SIZE,
  y: (TOWER_ROWS / 2) * TILE_SIZE,
};

// Sa Mạc Cổ Mộ (Oasis + Sandstorm + Scorpion Boss)
export const SA_MAC_COLS = 52;
export const SA_MAC_ROWS = 36;
export const SA_MAC_WIDTH = SA_MAC_COLS * TILE_SIZE;
export const SA_MAC_HEIGHT = SA_MAC_ROWS * TILE_SIZE;
export const SA_MAC_OASIS_CENTER = { x: 11 * TILE_SIZE, y: 18 * TILE_SIZE };
export const SA_MAC_BOSS_CENTER = { x: 41 * TILE_SIZE, y: 18 * TILE_SIZE };

// Cổ Chiến Trường Vạn Tiên 5v5 (Lượt 27)
export const BATTLEFIELD_COLS = 54;
export const BATTLEFIELD_ROWS = 38;
export const BATTLEFIELD_WIDTH = BATTLEFIELD_COLS * TILE_SIZE;
export const BATTLEFIELD_HEIGHT = BATTLEFIELD_ROWS * TILE_SIZE;

// Đông Hải Tiên Đảo (Lượt 33)
export const DONG_HAI_COLS = 54;
export const DONG_HAI_ROWS = 38;
export const DONG_HAI_WIDTH = DONG_HAI_COLS * TILE_SIZE;
export const DONG_HAI_HEIGHT = DONG_HAI_ROWS * TILE_SIZE;
export const DONG_HAI_BOSS_CENTER = { x: 43 * TILE_SIZE, y: 19 * TILE_SIZE };

// Formation center in Tông Môn Thanh Vân circular plaza
export const FORMATION_CENTER_TILE = { col: 33, row: 23 };
export const FORMATION_CENTER = {
  x: FORMATION_CENTER_TILE.col * TILE_SIZE + TILE_SIZE / 2,
  y: FORMATION_CENTER_TILE.row * TILE_SIZE + TILE_SIZE / 2,
};
export const FORMATION_RADIUS = 108;

// Long Đàm (Thanh Long Yêu Tôn arena) center
export const DRAGON_LAIR_TILE = { col: 62, row: 23 };
export const DRAGON_LAIR_CENTER = {
  x: DRAGON_LAIR_TILE.col * TILE_SIZE + TILE_SIZE / 2,
  y: DRAGON_LAIR_TILE.row * TILE_SIZE + TILE_SIZE / 2,
};
export const DRAGON_LAIR_RADIUS = 290;

export const ZONE_NAMES: Record<ZoneId, string> = {
  dong_phu: 'Động Phủ Linh Điền',
  tong_mon: 'Tông Môn Thanh Vân',
  rung_yeu_thu: 'Rừng Yêu Thú & Long Đàm',
  bang_nguyen: 'Băng Nguyên Tuyết Cảnh',
  vo_dai: 'Võ Đài Thái Cực',
  tien_khu: 'Bí Cảnh Tiên Khư',
  thien_ma_dien: 'Thiên Ma Điện',
  thap_tran_yeu: 'Tháp Trấn Yêu',
  sa_mac: 'Sa Mạc Cổ Mộ',
  co_chien_truong: 'Cổ Chiến Trường 5v5',
  dong_hai: 'Đông Hải Tiên Đảo',
};

export const TELEPORT_POINTS: Array<{
  zone: ZoneId;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  minRealmIndex?: number;
}> = [
  {
    zone: 'tong_mon',
    name: 'Tông Môn Thanh Vân',
    subtitle: 'Trận pháp Thái Cực · Chưởng Quỹ · Lò Rèn · Khu an toàn',
    x: FORMATION_CENTER.x,
    y: FORMATION_CENTER.y + 42,
  },
  {
    zone: 'dong_phu',
    name: 'Động Phủ Linh Điền',
    subtitle: '6 ô Linh Điền · Lò Luyện Đan · Bàn Vẽ Phù · Ổ Ấp Trứng',
    x: 12 * TILE_SIZE + 16,
    y: 23 * TILE_SIZE + 16,
  },
  {
    zone: 'rung_yeu_thu',
    name: 'Rừng Yêu Thú & Long Đàm',
    subtitle: 'Yêu thú tuần tra · Boss Thanh Long Yêu Tôn',
    x: 50.5 * TILE_SIZE + 16,
    y: 23 * TILE_SIZE + 16,
  },
  {
    zone: 'bang_nguyen',
    name: 'Băng Nguyên Tuyết Cảnh',
    subtitle: 'Đài sen băng · Tuyết Viên · Băng Phách Cự Nhân',
    x: 24 * TILE_SIZE + 16,
    y: 23 * TILE_SIZE + 16,
    minRealmIndex: 1, // Luyện Khí tầng 2
  },
  {
    zone: 'tien_khu',
    name: 'Bí Cảnh Tiên Khư',
    subtitle: 'Đếm ngược 3 phút · Vào Nhặt Thoát · Rương Cổ Bảo',
    x: 7 * TILE_SIZE + 16,
    y: 20 * TILE_SIZE + 16,
    minRealmIndex: 1, // Luyện Khí tầng 2
  },
  {
    zone: 'sa_mac',
    name: 'Sa Mạc Cổ Mộ',
    subtitle: 'Ốc đảo hồi phục · Bão cát · Boss Sa Vương Bọ Cạp',
    x: 9 * TILE_SIZE + 16,
    y: 18 * TILE_SIZE + 16,
    minRealmIndex: 3, // Trúc Cơ Sơ Kỳ
  },
  {
    zone: 'co_chien_truong',
    name: 'Cổ Chiến Trường 5v5',
    subtitle: 'Đoạt 3 Cờ Chiến · Đấu 5v5 Môn Phái · Đổi Bộ Trang Bị Công Huân',
    x: 7 * TILE_SIZE + 16,
    y: 19 * TILE_SIZE + 16,
    minRealmIndex: 1,
  },
  {
    zone: 'dong_hai',
    name: 'Đông Hải Tiên Đảo',
    subtitle: 'Hải Long Vương Ngư · Giao Xà · Boss Đông Hải Giao Vương',
    x: 11 * TILE_SIZE + 16,
    y: 19 * TILE_SIZE + 16,
    minRealmIndex: 6, // Kim Đan
  },
  {
    zone: 'thap_tran_yeu',
    name: 'Tháp Trấn Yêu',
    subtitle: 'Vô tận Roguelike · Chọn Thẻ Thiên Phú · Nguyên Liệu Phi Thăng',
    x: TOWER_CENTER.x,
    y: TOWER_CENTER.y + 110,
    minRealmIndex: 1,
  },
  {
    zone: 'thien_ma_dien',
    name: 'Thiên Ma Điện',
    subtitle: 'Cấm địa Ma Tôn · Boss Cuối Thiên Ma Đế (2 Giai Đoạn)',
    x: (THIEN_MA_COLS / 2) * TILE_SIZE,
    y: (THIEN_MA_ROWS - 5) * TILE_SIZE,
    minRealmIndex: 5, // Trúc Cơ Viên Mãn+
  },
];

// Requested cultivation chain:
// Luyện Khí (1-3) -> Trúc Cơ (Sơ, Trung, Viên mãn) -> Kim Đan -> Nguyên Anh -> Hóa Thần
// + Lượt 16 Tiên Giới Ascension: Địa Tiên -> Thiên Tiên -> Kim Tiên
export const REALMS: RealmDef[] = [
  { id: 0, name: 'Luyện Khí tầng 1', stage: 'luyen_khi', requiredTuVi: 60, maxHp: 130, maxMp: 100, baseAtk: 20, baseDef: 4, speedBonus: 0, isMajorBreakthrough: false },
  { id: 1, name: 'Luyện Khí tầng 2', stage: 'luyen_khi', requiredTuVi: 110, maxHp: 170, maxMp: 125, baseAtk: 27, baseDef: 7, speedBonus: 6, isMajorBreakthrough: false },
  { id: 2, name: 'Luyện Khí tầng 3', stage: 'luyen_khi', requiredTuVi: 180, maxHp: 215, maxMp: 155, baseAtk: 35, baseDef: 10, speedBonus: 12, isMajorBreakthrough: true },
  { id: 3, name: 'Trúc Cơ Sơ Kỳ', stage: 'truc_co', requiredTuVi: 280, maxHp: 310, maxMp: 220, baseAtk: 52, baseDef: 18, speedBonus: 20, isMajorBreakthrough: false },
  { id: 4, name: 'Trúc Cơ Trung Kỳ', stage: 'truc_co', requiredTuVi: 420, maxHp: 390, maxMp: 280, baseAtk: 68, baseDef: 24, speedBonus: 26, isMajorBreakthrough: false },
  { id: 5, name: 'Trúc Cơ Viên Mãn', stage: 'truc_co', requiredTuVi: 600, maxHp: 490, maxMp: 350, baseAtk: 88, baseDef: 32, speedBonus: 34, isMajorBreakthrough: true },
  { id: 6, name: 'Kim Đan', stage: 'kim_dan', requiredTuVi: 850, maxHp: 690, maxMp: 480, baseAtk: 126, baseDef: 46, speedBonus: 44, isMajorBreakthrough: true },
  { id: 7, name: 'Nguyên Anh', stage: 'nguyen_anh', requiredTuVi: 1200, maxHp: 940, maxMp: 640, baseAtk: 175, baseDef: 64, speedBonus: 54, isMajorBreakthrough: true },
  { id: 8, name: 'Hóa Thần', stage: 'hoa_than', requiredTuVi: 1650, maxHp: 1280, maxMp: 860, baseAtk: 240, baseDef: 88, speedBonus: 66, isMajorBreakthrough: true },
  // Tiên Giới realms (unlocked after Phi Thăng)
  { id: 9, name: 'Địa Tiên', stage: 'tien_nhan', requiredTuVi: 2300, maxHp: 1780, maxMp: 1180, baseAtk: 340, baseDef: 125, speedBonus: 78, isMajorBreakthrough: true },
  { id: 10, name: 'Thiên Tiên', stage: 'tien_nhan', requiredTuVi: 3100, maxHp: 2450, maxMp: 1600, baseAtk: 470, baseDef: 175, speedBonus: 90, isMajorBreakthrough: true },
  { id: 11, name: 'Kim Tiên', stage: 'tien_nhan', requiredTuVi: 4200, maxHp: 3400, maxMp: 2200, baseAtk: 650, baseDef: 245, speedBonus: 104, isMajorBreakthrough: true },
];

export const MORTAL_MAX_REALM_INDEX = 8; // Hóa Thần

export const WEAPON_ORDER: WeaponId[] = ['kiem', 'truong', 'cung', 'dao', 'quyen', 'quat'];

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  kiem: {
    id: 'kiem',
    name: 'Thanh Phong Kiếm',
    element: 'Kim · Phong',
    accent: '#6be0c2',
    atkMult: 1.0,
    critChance: 0.2,
    range: 78,
    attackCooldown: 0.26,
    description: 'Tốc đánh nhanh, tầm trung, kiếm trận hộ thân và mưa kiếm áp đảo.',
    skills: [
      { slot: 1, name: 'Thanh Phong Trảm', shortDesc: 'Kiếm khí bán nguyệt xuyên thấu', mpCost: 12, cooldown: 2.0, color: '#5eead4', kind: 'wave' },
      { slot: 2, name: 'Bát Quái Kiếm Trận', shortDesc: '6 thanh kiếm xoay quanh 5 giây', mpCost: 24, cooldown: 7.5, color: '#f2d06b', kind: 'orbit_swords' },
      { slot: 3, name: 'Lôi Kiếm Giáng Thế', shortDesc: 'Cự kiếm ánh vàng giáng nổ AoE', mpCost: 32, cooldown: 8.5, color: '#fde047', kind: 'giant_sword' },
      { slot: 4, name: 'Vạn Kiếm Quy Tông', shortDesc: 'Chiêu cuối · Mưa kiếm phủ khu vực', mpCost: 44, cooldown: 13.0, color: '#7dd3fc', kind: 'sword_rain', isUltimate: true },
    ],
  },
  truong: {
    id: 'truong',
    name: 'Huyền Lôi Trượng',
    element: 'Băng · Lôi',
    accent: '#93c5fd',
    atkMult: 1.15,
    critChance: 0.16,
    range: 235,
    attackCooldown: 0.42,
    description: 'Sát thương diện rộng, làm chậm yêu thú 40% bằng Băng và Lôi.',
    skills: [
      { slot: 1, name: 'Hàn Băng Tiễn', shortDesc: 'Cầu băng làm chậm 40% trong 2s', mpCost: 13, cooldown: 2.2, color: '#7dd3fc', kind: 'frost_bolt' },
      { slot: 2, name: 'Cửu Thiên Lôi Đình', shortDesc: 'Gọi 3 tia sét trắng-tím từ trời', mpCost: 26, cooldown: 6.5, color: '#c4b5fd', kind: 'triple_lightning' },
      { slot: 3, name: 'Huyền Băng Trụ', shortDesc: 'Cột băng khổng lồ trồi lên nổ tinh thể', mpCost: 30, cooldown: 8.0, color: '#38bdf8', kind: 'ice_pillar' },
      { slot: 4, name: 'Ngũ Hành Đại Trận', shortDesc: 'Chiêu cuối · Đại trận 5 ấn ký xoay', mpCost: 48, cooldown: 14.0, color: '#f5d376', kind: 'wuxing_array', isUltimate: true },
    ],
  },
  cung: {
    id: 'cung',
    name: 'Lạc Nhạn Cung',
    element: 'Mộc · Hỏa',
    accent: '#fb923c',
    atkMult: 0.96,
    critChance: 0.36,
    range: 315,
    attackCooldown: 0.24,
    description: 'Tầm xa, tỉ lệ chí mạng cao, tự ngắm theo hướng con trỏ chuột.',
    skills: [
      { slot: 1, name: 'Liên Châu Tiễn', shortDesc: 'Bắn 3 mũi tên xanh hình quạt', mpCost: 12, cooldown: 2.0, color: '#4ade80', kind: 'fan_arrows' },
      { slot: 2, name: 'Hỏa Phượng Tiễn', shortDesc: 'Tên lửa để lại tàn lửa, nổ lan', mpCost: 24, cooldown: 5.5, color: '#fb923c', kind: 'phoenix_arrow' },
      { slot: 3, name: 'Đạp Ảnh Bộ', shortDesc: 'Lướt nhanh để lại bóng mờ · +tốc bắn 3s', mpCost: 18, cooldown: 6.0, color: '#a7f3d0', kind: 'dash_shadow' },
      { slot: 4, name: 'Thiên Hỏa Mưa Tên', shortDesc: 'Chiêu cuối · Mưa tên lửa dày đặc', mpCost: 46, cooldown: 13.5, color: '#f87171', kind: 'fire_rain', isUltimate: true },
    ],
  },
  dao: {
    id: 'dao',
    name: 'Xích Diễm Bá Đao',
    element: 'Hỏa · Bá Đạo',
    accent: '#ef4444',
    atkMult: 1.28,
    critChance: 0.22,
    range: 92,
    attackCooldown: 0.34,
    description: 'Đại đao bá đạo chém vòng cung rộng 160°, gây thiêu đốt và sát thương bạo liệt.',
    skills: [
      { slot: 1, name: 'Liệt Diễm Trảm', shortDesc: 'Phóng sóng đao lửa xuyên thấu & thiêu đốt', mpCost: 14, cooldown: 2.3, color: '#f97316', kind: 'flame_slash' },
      { slot: 2, name: 'Bá Đao Hoành Tảo', shortDesc: 'Xoay đao chém huyết sắc 360° cực mạnh', mpCost: 25, cooldown: 6.8, color: '#ef4444', kind: 'crimson_cleave' },
      { slot: 3, name: 'Huyết Sát Cuồng Đao', shortDesc: 'Lao thẳng tới trước kèm bùng nổ hỏa sát', mpCost: 22, cooldown: 7.0, color: '#fb7185', kind: 'blood_dash' },
      { slot: 4, name: 'Phần Thiên Diệt Địa', shortDesc: 'Chiêu cuối · Giáng Cự Đao Hỏa Ngục AoE', mpCost: 48, cooldown: 13.5, color: '#fde047', kind: 'hell_blade', isUltimate: true },
    ],
  },
  quyen: {
    id: 'quyen',
    name: 'Cửu Thiên Lôi Quyền Sáo',
    element: 'Thổ · Lôi',
    accent: '#facc15',
    atkMult: 0.88,
    critChance: 0.26,
    range: 64,
    attackCooldown: 0.19,
    description: 'Cận chiến tốc độ siêu nhanh, tung liên hoàn quyền và hộ thể Bất Động Minh Vương.',
    skills: [
      { slot: 1, name: 'Phá Thạch Quyền', shortDesc: 'Tung 3 quyền khí vàng liên tiếp cự ly ngắn', mpCost: 11, cooldown: 1.9, color: '#facc15', kind: 'earth_punch' },
      { slot: 2, name: 'Bất Động Minh Vương', shortDesc: 'Tạo hộ thuẫn -35% sát thương 4s & phản chấn', mpCost: 24, cooldown: 8.5, color: '#d97706', kind: 'iron_guard' },
      { slot: 3, name: 'Chấn Địa Liệt Cước', shortDesc: 'Giậm đất gây sóng xung kích choáng 1.8s', mpCost: 28, cooldown: 7.5, color: '#a78bfa', kind: 'quake_slam' },
      { slot: 4, name: 'Cửu Thiên Lôi Quyền', shortDesc: 'Chiêu cuối · Oanh tạc 7 tia lôi quyền liên hoàn', mpCost: 44, cooldown: 12.5, color: '#fde047', kind: 'thunder_fist', isUltimate: true },
    ],
  },
  quat: {
    id: 'quat',
    name: 'Tiêu Dao Thần Phiến',
    element: 'Phong · Thủy',
    accent: '#2dd4bf',
    atkMult: 0.94,
    critChance: 0.24,
    range: 245,
    attackCooldown: 0.30,
    description: 'Phiến pháp thanh tao đẩy lùi địch, vừa khống chế lốc xoáy vừa trị liệu nhẹ.',
    skills: [
      { slot: 1, name: 'Thanh Phong Đao', shortDesc: 'Phóng 2 cánh quạt gió đẩy lùi mục tiêu', mpCost: 12, cooldown: 2.1, color: '#5eead4', kind: 'wind_blade' },
      { slot: 2, name: 'Linh Tuyền Toàn Qua', shortDesc: 'Tạo lốc xoáy nước hút & làm chậm yêu thú 3s', mpCost: 25, cooldown: 7.2, color: '#38bdf8', kind: 'spirit_whirl' },
      { slot: 3, name: 'Xuân Phong Hóa Vũ', shortDesc: 'Hồi 18% HP + tăng 25% tốc độ 4s', mpCost: 22, cooldown: 9.0, color: '#4ade80', kind: 'heal_breeze' },
      { slot: 4, name: 'Phong Quyển Tàn Vân', shortDesc: 'Chiêu cuối · Triệu hồi bão lốc ngọc bích khổng lồ', mpCost: 45, cooldown: 13.0, color: '#2dd4bf', kind: 'sky_hurricane', isUltimate: true },
    ],
  },
};

export const ALCHEMY_RECIPES: AlchemyRecipeDef[] = [
  {
    id: 'heal_pill',
    name: 'Hồi Nguyên Đan',
    description: 'Hồi ngay 50% Máu tối đa & 30% Linh Lực (phím R).',
    bloodHerbCost: 2,
    heavenHerbCost: 0,
    dragonPearlCost: 0,
    stoneCost: 0,
  },
  {
    id: 'tuvi_pill',
    name: 'Tụ Khí Đan',
    description: 'Cộng ngay +35% thanh Tu Vi cảnh giới hiện tại.',
    bloodHerbCost: 2,
    heavenHerbCost: 1,
    dragonPearlCost: 0,
    stoneCost: 0,
  },
  {
    id: 'guard_pill',
    name: 'Hộ Kiếp Kim Đan',
    description: 'Giảm 50% sát thương sét Thiên Kiếp lần tới & tăng tỉ lệ thành công.',
    bloodHerbCost: 0,
    heavenHerbCost: 1,
    dragonPearlCost: 1,
    stoneCost: 0,
  },
];

export const SHOP_ITEMS = [
  { id: 'heal_pill', name: 'Hồi Nguyên Đan', desc: 'Hồi 50% HP (phím R)', costStones: 25 },
  { id: 'guard_pill', name: 'Hộ Kiếp Đan', desc: 'Giảm 40% sát thương sét Thiên Kiếp', costStones: 60 },
  { id: 'blood_seed', name: 'Hạt Huyết Linh Thảo', desc: 'Gieo trồng ở 6 ô Linh Điền', costStones: 15 },
  { id: 'peach_token', name: 'Hoa Đào Tín Vật', desc: 'Tặng đồng hành +15 Thân Mật · Cần để Kết Duyên Đạo Lữ', costStones: 150 },
  { id: 'mount_fox', name: 'Bạch Vĩ Hồ Ly', desc: 'Thú cưỡi tăng +45% tốc độ di chuyển', costStones: 300 },
  { id: 'tay_dao_lenh', name: 'Tẩy Đạo Lệnh', desc: 'Dùng tại Bia Đá Tông Môn để đổi Môn Phái Tu Luyện', costStones: 500 },
] as const;

export const ACCOUNT_SAVE_KEY = 'nghich_thien_account_v3';

export const MOUNTS: MountDef[] = [
  {
    id: 'fox',
    name: 'Bạch Vĩ Hồ Ly',
    description: 'Cáo trắng nhiều đuôi linh động, tăng +45% tốc độ và để lại vệt cánh hoa/tuyết.',
    speedBonusPct: 45,
    canCrossWater: false,
    costStones: 300,
    accent: '#f8fafc',
  },
  {
    id: 'crane',
    name: 'Cửu Tiêu Tiên Hạc',
    description: 'Tiên hạc vỗ cánh bay lướt qua sông suối, hồ băng và vật cản nhỏ (+65% tốc độ).',
    speedBonusPct: 65,
    canCrossWater: true,
    costIceCrystals: 5,
    costDragonPearls: 1,
    accent: '#7dd3fc',
  },
  {
    id: 'golden_gourd',
    name: 'Kim Hồ Lô Phi Hành',
    description: 'Tiên bảo Sa Mạc bay lơ lửng vượt sông nước & miễn nhiễm bão cát/gió tuyết (+55% tốc độ).',
    speedBonusPct: 55,
    canCrossWater: true,
    costYellowSand: 5,
    costScorpionPearls: 1,
    accent: '#f59e0b',
  },
];

// Repeatable Notice Board quests (Bảng Cáo Thị)
export const QUESTS: QuestDef[] = [
  {
    id: 'b_slay_3',
    title: 'Tuần tra trừ yêu',
    description: 'Vào Rừng Yêu Thú tiêu diệt 3 yêu thú để giữ yên sơn môn.',
    targetType: 'kill_any',
    targetCount: 3,
    rewardTuVi: 55,
    rewardStones: 45,
    rewardPills: 1,
  },
  {
    id: 'b_harvest_2',
    title: 'Thu hái linh dược',
    description: 'Hái 2 gốc Linh Thảo trong rừng hoặc thu hoạch từ Linh Điền.',
    targetType: 'harvest_herb',
    targetCount: 2,
    rewardTuVi: 45,
    rewardStones: 35,
    rewardPills: 1,
  },
  {
    id: 'b_slay_dragon',
    title: 'Trảm Thanh Long Yêu Tôn',
    description: 'Tiến vào Long Đàm phía Đông, đánh bại Boss Rồng lấy Long Châu.',
    targetType: 'kill_boss',
    targetCount: 1,
    rewardTuVi: 240,
    rewardStones: 180,
    rewardPills: 2,
  },
];

export const INITIAL_SAVE_KEY = 'van_son_dao_lo_save_v2';
export const LEGACY_SAVE_KEY = 'van_son_dao_lo_save_v1';

// 3 Exclusive Music Tracks (Prompt Lượt 9)
export const BGM_CALM_MP3_PATH = '/assets/aistudio/Beyond_the_Jade_Clouds_fe8c1df4.mp3';
export const BGM_BOSS_MP3_PATH = '/assets/aistudio/Thunder_on_the_Dragon_Ridge_be93a7be.mp3';
export const BGM_SNOW_MP3_PATH = '/assets/aistudio/Where_the_River_Freezes_1e4ae8f0.mp3';

// High-res Day/Night Title Screen Pixel Art Backgrounds
export const TITLE_BG_DAY = '/assets/aistudio/Gemini_Generated_Image_0ecf87dc864a0986_990be6cc.png';
export const TITLE_BG_NIGHT_CLEAN = '/assets/aistudio/Gemini_Generated_Image_f11ed32e7e4596e3_9e386dad.png';
export const TITLE_BG_NIGHT_LOGO = '/assets/aistudio/Gemini_Generated_Image_6817e0b281abf180_653efaa8.png';
