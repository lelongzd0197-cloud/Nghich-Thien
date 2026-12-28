import { NpcEntity, NpcId, StoryQuestState, ZoneId } from './types';

export interface StoryQuestDef {
  id: string;
  chapter: number;
  title: string;
  npcId: NpcId;
  description: string;
  dialogueIntro: string;
  dialogueProgress: string;
  dialogueComplete: string;
  targetType:
    | 'talk_npc'
    | 'kill_any'
    | 'harvest_herb'
    | 'reach_realm'
    | 'extract_xianxu'
    | 'defeat_scorpion'
    | 'defeat_ma_de';
  targetCount: number;
  targetRealmIndex?: number;
  targetZoneHint: ZoneId;
  rewardStones?: number;
  rewardTuVi?: number;
  rewardHealPills?: number;
  rewardGuardPills?: number;
  rewardLabel: string;
}

export const STORY_QUESTS: StoryQuestDef[] = [
  {
    id: 'story_1',
    chapter: 1,
    title: 'Chương 1: Sơ Nhập Tiên Đồ',
    npcId: 'thanh_hu',
    description: 'Nói chuyện với Chưởng Môn Thanh Hư cạnh Trận Pháp Thái Cực.',
    dialogueIntro:
      'Đệ tử mới đến, tông môn Thanh Vân từng rực rỡ nay linh mạch suy tàn. Cầm lấy 100 Linh Thạch và 2 Hồi Nguyên Đan này, hãy vững bước tiên đồ!',
    dialogueProgress: 'Hãy lắng nghe ta dặn dò trước khi rời sơn môn.',
    dialogueComplete: 'Tốt lắm! Tiếp theo hãy ra lối Đông tìm Chấp Sự Mạc Phong.',
    targetType: 'talk_npc',
    targetCount: 1,
    targetZoneHint: 'tong_mon',
    rewardStones: 100,
    rewardHealPills: 2,
    rewardLabel: '+100 Linh Thạch · +2 Hồi Nguyên Đan',
  },
  {
    id: 'story_2',
    chapter: 2,
    title: 'Chương 2: Thử Kiếm Rừng Yêu',
    npcId: 'mac_phong',
    description: 'Hạ 5 yêu thú trong Rừng Yêu Thú (thử đổi 3 binh khí bằng phím Q).',
    dialogueIntro:
      'Yêu thú phía Đông đang quấy phá biên ải. Hãy thử đủ 3 binh khí (phím Q) và trảm 5 yêu thú rồi về báo cáo ta!',
    dialogueProgress: 'Đánh xong 5 yêu thú ở Rừng Yêu Thú phía Đông hãy quay lại gặp ta.',
    dialogueComplete: 'Khí phách phi phàm! Nhận +150 Tu Vi tinh thuần này đi.',
    targetType: 'kill_any',
    targetCount: 5,
    targetZoneHint: 'rung_yeu_thu',
    rewardTuVi: 150,
    rewardLabel: '+150 Tu Vi',
  },
  {
    id: 'story_3',
    chapter: 3,
    title: 'Chương 3: Linh Thảo Động Phủ',
    npcId: 'bach_lien',
    description: 'Hái 4 Linh Thảo phát sáng trong rừng hoặc thu hoạch từ Linh Điền.',
    dialogueIntro:
      'Lò đan đang thiếu dược liệu gấp. Mang về cho ta 4 gốc Linh Thảo, ta tặng ngươi 2 Hộ Kiếp Đan chống sét Thiên Kiếp!',
    dialogueProgress: 'Linh thảo phát sáng mọc khắp Rừng Yêu Thú và 6 ô Linh Điền Động Phủ.',
    dialogueComplete: 'Dược tính rất thuần! Nhận lấy 2 Hộ Kiếp Đan phòng thân độ kiếp.',
    targetType: 'harvest_herb',
    targetCount: 4,
    targetZoneHint: 'dong_phu',
    rewardGuardPills: 2,
    rewardLabel: '+2 Hộ Kiếp Đan',
  },
  {
    id: 'story_4',
    chapter: 4,
    title: 'Chương 4: Nghịch Thiên Cải Mệnh',
    npcId: 'thanh_hu',
    description: 'Tích 100% Tu Vi, đứng tại Trận Pháp Thái Cực bấm phím B đột phá Luyện Khí tầng 2.',
    dialogueIntro:
      'Tu vi đã gần viên mãn! Hãy đứng vào Trận Pháp Thái Cực giữa quảng trường và bấm phím B để độ Thiên Kiếp lên Luyện Khí tầng 2.',
    dialogueProgress: 'Đứng vào Trận Pháp Thái Cực khi Tu Vi đạt 100% rồi bấm B độ kiếp.',
    dialogueComplete: 'Ngươi đã vượt qua đạo kiếp đầu tiên! Thật đáng mừng.',
    targetType: 'reach_realm',
    targetCount: 1,
    targetRealmIndex: 1,
    targetZoneHint: 'tong_mon',
    rewardStones: 80,
    rewardTuVi: 90,
    rewardLabel: '+80 Linh Thạch · +90 Tu Vi',
  },
  {
    id: 'story_5',
    chapter: 5,
    title: 'Chương 5: Trúc Cơ Khai Đạo',
    npcId: 'thanh_hu',
    description: 'Đột phá lên cảnh giới Trúc Cơ Sơ Kỳ, về báo Chưởng Môn Thanh Hư hoàn thành Hồi 1.',
    dialogueIntro:
      'Cửa ải tiếp theo là Trúc Cơ Sơ Kỳ. Hãy khám phá Long Đàm, luyện đan và mở khóa Băng Nguyên để tích tụ linh lực!',
    dialogueProgress: 'Đạt Trúc Cơ Sơ Kỳ rồi trở lại gặp ta tại quảng trường Thanh Vân.',
    dialogueComplete: 'Hồi 1 hoàn mãn! Tiếp theo là Hồi 2: Diệt Ma Bảo Vệ Tông Môn!',
    targetType: 'reach_realm',
    targetCount: 1,
    targetRealmIndex: 3,
    targetZoneHint: 'tong_mon',
    rewardStones: 260,
    rewardGuardPills: 2,
    rewardLabel: '+260 Linh Thạch · +2 Hộ Kiếp Đan',
  },
  // Hồi 2 (Prompt Lượt 14)
  {
    id: 'story_6',
    chapter: 6,
    title: 'Chương 6: Thám Hiểm Tiên Khư',
    npcId: 'mac_phong',
    description: 'Tiến vào Bí Cảnh Tiên Khư, thu thập Cổ Bảo và thoát ly an toàn 1 lần.',
    dialogueIntro:
      'Hồi 2 bắt đầu! Cổng xoáy Tiên Khư phía Tây Bắc đã mở. Hãy vào đó đoạt cổ bảo rồi đứng vào Trận Pháp Thoát Ly màu xanh lục trở về!',
    dialogueProgress: 'Vào Bí Cảnh Tiên Khư (phím M hoặc cổng tím) và thoát ly an toàn.',
    dialogueComplete: 'Cổ bảo Tiên Khư quả nhiên bất phàm! Nhận phần thưởng tu luyện.',
    targetType: 'extract_xianxu',
    targetCount: 1,
    targetZoneHint: 'tien_khu',
    rewardStones: 180,
    rewardTuVi: 180,
    rewardLabel: '+180 Linh Thạch · +180 Tu Vi',
  },
  {
    id: 'story_7',
    chapter: 7,
    title: 'Chương 7: Sa Mạc & Kim Đan',
    npcId: 'thanh_hu',
    description: 'Chinh phục Sa Mạc Cổ Mộ đánh bại Boss Sa Vương Bọ Cạp hoặc đột phá Kim Đan.',
    dialogueIntro:
      'Sa Mạc Cổ Mộ xuất hiện Sa Vương Bọ Cạp Khổng Lồ nắm giữ Hoàng Sa Kim Tinh. Hãy tiến vào Sa Mạc (phím M) tiêu diệt nó!',
    dialogueProgress: 'Dùng Bản Đồ [M] tới Sa Mạc Cổ Mộ đánh bại Boss Sa Vương Bọ Cạp.',
    dialogueComplete: 'Thật oai phong! Ngươi đã đủ thực lực đối đầu Thiên Ma Đế.',
    targetType: 'defeat_scorpion',
    targetCount: 1,
    targetZoneHint: 'sa_mac',
    rewardStones: 280,
    rewardTuVi: 260,
    rewardLabel: '+280 Linh Thạch · +260 Tu Vi',
  },
  {
    id: 'story_8',
    chapter: 8,
    title: 'Chương 8: Phá Cảnh Kim Đan',
    npcId: 'thanh_hu',
    description: 'Đột phá cảnh giới Kim Đan để chuẩn bị tiến vào Thiên Ma Điện.',
    dialogueIntro:
      'Thiên Ma Đế đã tỉnh giấc tại Thiên Ma Điện! Hãy đột phá Kim Đan tại Trận Pháp Thái Cực trước khi quyết chiến.',
    dialogueProgress: 'Tích Tu Vi và độ kiếp lên Kim Đan.',
    dialogueComplete: 'Kim Đan đại thành! Giờ là lúc quyết chiến Thiên Ma Điện!',
    targetType: 'reach_realm',
    targetCount: 1,
    targetRealmIndex: 6,
    targetZoneHint: 'tong_mon',
    rewardStones: 350,
    rewardGuardPills: 2,
    rewardLabel: '+350 Linh Thạch · +2 Hộ Kiếp Đan',
  },
  {
    id: 'story_9',
    chapter: 9,
    title: 'Chương 9: Quyết Chiến Thiên Ma Đế',
    npcId: 'thanh_hu',
    description: 'Tiến vào Thiên Ma Điện [M], đánh bại Boss cuối Thiên Ma Đế.',
    dialogueIntro:
      'Trận chiến cuối cùng đã điểm! Hãy bước qua Bản Đồ [M] tiến vào Thiên Ma Điện, hạ gục Thiên Ma Đế - Ma Tôn Diệt Thế để nghịch thiên thành tiên!',
    dialogueProgress: 'Mở Bản Đồ [M] chọn Thiên Ma Điện và đánh bại Thiên Ma Đế.',
    dialogueComplete: 'NGHỊCH THIÊN THÀNH CÔNG! Toàn thể Thanh Vân Tông bái kiến Tân Tiên Đế!',
    targetType: 'defeat_ma_de',
    targetCount: 1,
    targetZoneHint: 'thien_ma_dien',
    rewardStones: 800,
    rewardTuVi: 600,
    rewardLabel: 'Danh hiệu [Nghịch Thiên Tiên Đế] · +800 Linh Thạch',
  },
];

export function createInitialStoryQuests(): StoryQuestState[] {
  return STORY_QUESTS.map((def, idx) => ({
    id: def.id,
    progress: 0,
    accepted: idx === 0,
    completed: false,
    claimed: false,
  }));
}

export function getActiveStoryIndex(storyQuests: StoryQuestState[]): number {
  return storyQuests.findIndex((q) => !q.claimed);
}

export function advanceStoryEvent(
  storyQuests: StoryQuestState[],
  eventType:
    | 'talk_npc'
    | 'kill_any'
    | 'harvest_herb'
    | 'reach_realm'
    | 'extract_xianxu'
    | 'defeat_scorpion'
    | 'defeat_ma_de',
  opts?: { npcId?: NpcId; realmIndex?: number; amount?: number }
): StoryQuestState[] {
  const activeIdx = getActiveStoryIndex(storyQuests);
  if (activeIdx === -1) return storyQuests;
  const qs = storyQuests[activeIdx];
  const def = STORY_QUESTS[activeIdx];
  if (!def || !qs.accepted || qs.completed || qs.claimed) return storyQuests;

  if (def.targetType === 'talk_npc' && eventType === 'talk_npc' && opts?.npcId === def.npcId) {
    return storyQuests.map((item, i) =>
      i === activeIdx ? { ...item, progress: def.targetCount, completed: true } : item
    );
  }
  if (def.targetType === 'kill_any' && eventType === 'kill_any') {
    const next = Math.min(def.targetCount, qs.progress + (opts?.amount ?? 1));
    return storyQuests.map((item, i) =>
      i === activeIdx ? { ...item, progress: next, completed: next >= def.targetCount } : item
    );
  }
  if (def.targetType === 'harvest_herb' && eventType === 'harvest_herb') {
    const next = Math.min(def.targetCount, qs.progress + (opts?.amount ?? 1));
    return storyQuests.map((item, i) =>
      i === activeIdx ? { ...item, progress: next, completed: next >= def.targetCount } : item
    );
  }
  if (
    def.targetType === 'reach_realm' &&
    eventType === 'reach_realm' &&
    (opts?.realmIndex ?? 0) >= (def.targetRealmIndex ?? 99)
  ) {
    return storyQuests.map((item, i) =>
      i === activeIdx ? { ...item, progress: 1, completed: true } : item
    );
  }
  if (
    (def.targetType === 'extract_xianxu' && eventType === 'extract_xianxu') ||
    (def.targetType === 'defeat_scorpion' && eventType === 'defeat_scorpion') ||
    (def.targetType === 'defeat_ma_de' && eventType === 'defeat_ma_de')
  ) {
    return storyQuests.map((item, i) =>
      i === activeIdx ? { ...item, progress: def.targetCount, completed: true } : item
    );
  }
  return storyQuests;
}

export function getNpcQuestMarker(
  npcId: NpcId,
  storyQuests: StoryQuestState[]
): '!' | '?gray' | '?green' | null {
  const activeIdx = getActiveStoryIndex(storyQuests);
  if (activeIdx === -1) return null;
  const qs = storyQuests[activeIdx];
  const def = STORY_QUESTS[activeIdx];
  if (!def || def.npcId !== npcId) return null;
  if (qs.completed && !qs.claimed) return '?green';
  if (!qs.accepted || def.targetType === 'talk_npc') return '!';
  return '?gray';
}

export function getStoryGuideTarget(
  storyQuests: StoryQuestState[],
  npcs: NpcEntity[],
  currentZone: ZoneId,
  formationCenter: { x: number; y: number }
): { x: number; y: number; label: string } | null {
  const activeIdx = getActiveStoryIndex(storyQuests);
  if (activeIdx === -1) return null;
  const qs = storyQuests[activeIdx];
  const def = STORY_QUESTS[activeIdx];
  if (!def) return null;
  if (currentZone === 'bang_nguyen' || currentZone === 'vo_dai' || currentZone === 'thap_tran_yeu') {
    return null;
  }

  const npc = npcs.find((n) => n.id === def.npcId);
  if (!qs.accepted || qs.completed) {
    return npc ? { x: npc.x, y: npc.y, label: npc.name } : null;
  }
  if (def.targetType === 'kill_any') {
    return { x: 54 * 32, y: 23 * 32, label: 'Rừng Yêu Thú' };
  }
  if (def.targetType === 'harvest_herb') {
    return { x: 51 * 32, y: 17 * 32, label: 'Linh Thảo' };
  }
  if (def.targetType === 'reach_realm' && (def.id === 'story_4' || def.id === 'story_8')) {
    return { x: formationCenter.x, y: formationCenter.y, label: 'Trận Pháp Thái Cực' };
  }
  if (def.targetType === 'extract_xianxu') {
    if (currentZone === 'tien_khu') return null;
    return { x: 25 * 32, y: 14 * 32, label: 'Cổng Tiên Khư' };
  }
  if (def.targetType === 'defeat_scorpion') {
    return currentZone === 'sa_mac' ? { x: 41 * 32, y: 18 * 32, label: 'Sa Vương Bọ Cạp' } : null;
  }
  if (def.targetType === 'defeat_ma_de') {
    return currentZone === 'thien_ma_dien' ? { x: 21 * 32, y: 12 * 32, label: 'Thiên Ma Đế' } : null;
  }
  return npc ? { x: npc.x, y: npc.y, label: npc.name } : null;
}
