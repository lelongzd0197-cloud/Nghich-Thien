import { GemKind, RarityId } from '../game/types';

export interface GiftcodeRewardItem {
  spiritStones?: number;
  healPills?: number;
  guardPills?: number;
  tuViTalismans?: number;
  rageTalismans?: number;
  marrowPills?: number;
  petEggs?: number;
  tayDaoLenh?: number;
  meritPoints?: number;
  randomGems?: number;
  specificGem?: GemKind;
  randomEquipRarity?: RarityId;
  unlockTitle?: string;
}

export interface GiftcodeDef {
  code: string;
  title: string;
  desc: string;
  rewards: GiftcodeRewardItem;
}

/**
 * Danh sách Giftcode mặc định (không phân biệt chữ hoa/thường).
 * Bạn có thể dễ dàng thêm hoặc chỉnh sửa mã mới tại đây để gửi bạn bè!
 */
export const GIFTCODES: GiftcodeDef[] = [
  {
    code: 'NGHICHTHIEN',
    title: 'Quà Tri Ân Nghịch Thiên',
    desc: '+500 Linh Thạch · 3 Hồi Nguyên Đan · 1 Tụ Linh Phù',
    rewards: {
      spiritStones: 500,
      healPills: 3,
      tuViTalismans: 1,
    },
  },
  {
    code: 'TANTHU2026',
    title: 'Lễ Bao Tân Thủ 2026',
    desc: '1 Trang Bị Địa Phẩm ngẫu nhiên · 2 Hộ Kiếp Kim Đan',
    rewards: {
      randomEquipRarity: 'dia',
      guardPills: 2,
    },
  },
  {
    code: 'VIPTUCHAN',
    title: 'Phúc Lợi VIP Tu Chân',
    desc: '1 Trứng Linh Thú · 2 Ngọc Ngũ Hành ngẫu nhiên',
    rewards: {
      petEggs: 1,
      randomGems: 2,
    },
  },
  {
    code: 'DOCQUYEN',
    title: 'Mật Lệnh Độc Quyền',
    desc: '1 Tẩy Đạo Lệnh · +300 Điểm Công Huân Thế Lực',
    rewards: {
      tayDaoLenh: 1,
      meritPoints: 300,
    },
  },
];

export function findGiftcode(rawInput: string): GiftcodeDef | null {
  const normalized = rawInput.trim().toUpperCase();
  if (!normalized) return null;
  return GIFTCODES.find((g) => g.code.toUpperCase() === normalized) ?? null;
}

export const CHECKIN_REWARDS: Array<{
  day: number;
  label: string;
  desc: string;
  rewards: GiftcodeRewardItem;
}> = [
  {
    day: 1,
    label: 'Ngày 1',
    desc: '+200 Linh Thạch & 3 Hồi Nguyên Đan',
    rewards: { spiritStones: 200, healPills: 3 },
  },
  {
    day: 2,
    label: 'Ngày 2',
    desc: '1 Trang Bị Huyền Phẩm & 2 Bạo Lực Phù',
    rewards: { randomEquipRarity: 'huyen', rageTalismans: 2 },
  },
  {
    day: 3,
    label: 'Ngày 3',
    desc: '1 Trứng Linh Thú',
    rewards: { petEggs: 1 },
  },
  {
    day: 4,
    label: 'Ngày 4',
    desc: '2 Ngọc Ngũ Hành & +300 Linh Thạch',
    rewards: { randomGems: 2, spiritStones: 300 },
  },
  {
    day: 5,
    label: 'Ngày 5',
    desc: '2 Hộ Kiếp Kim Đan & 1 Tẩy Tủy Đan',
    rewards: { guardPills: 2, marrowPills: 1 },
  },
  {
    day: 6,
    label: 'Ngày 6',
    desc: '1 Trang Bị Thiên Phẩm ngẫu nhiên',
    rewards: { randomEquipRarity: 'thien' },
  },
  {
    day: 7,
    label: 'Ngày 7 · Đại Lễ',
    desc: '1 Thần Phẩm ngẫu nhiên & Danh hiệu [Hữu Duyên Nghịch Thiên]',
    rewards: { randomEquipRarity: 'than', unlockTitle: '[Hữu Duyên Nghịch Thiên]' },
  },
];
