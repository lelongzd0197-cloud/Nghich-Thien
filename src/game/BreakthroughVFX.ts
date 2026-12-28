import { RealmDef } from './types';

export type TribulationStage = RealmDef['stage'];

export interface TribulationVfxConfig {
  stage: TribulationStage;
  stageLabel: string;
  skyColor: string;
  ringColor: string;
  boltOuterColor: string;
  boltCoreColor: string;
  particleColors: string[];
  boltCount: number;
  durationSec: number;
  hasMeteorOrCracks: boolean;
  hasSpiritClone: boolean;
  hasNineSkyRing: boolean;
}

export const TRIBULATION_VFX_CONFIGS: Record<TribulationStage, TribulationVfxConfig> = {
  luyen_khi: {
    stage: 'luyen_khi',
    stageLabel: 'Luyện Khí · Thanh Khí Tụ Đỉnh',
    skyColor: 'rgba(14, 28, 42, 0.56)',
    ringColor: '#6be0c2',
    boltOuterColor: '#93c5fd',
    boltCoreColor: '#f8fafc',
    particleColors: ['#6be0c2', '#a7f3d0', '#bae6fd'],
    boltCount: 4,
    durationSec: 5.0,
    hasMeteorOrCracks: false,
    hasSpiritClone: false,
    hasNineSkyRing: false,
  },
  truc_co: {
    stage: 'truc_co',
    stageLabel: 'Trúc Cơ · Bát Quái Lôi Kiếp',
    skyColor: 'rgba(20, 18, 44, 0.65)',
    ringColor: '#facc15',
    boltOuterColor: '#a855f7',
    boltCoreColor: '#fef08a',
    particleColors: ['#facc15', '#c084fc', '#e2e8f0'],
    boltCount: 5,
    durationSec: 5.8,
    hasMeteorOrCracks: true,
    hasSpiritClone: false,
    hasNineSkyRing: false,
  },
  kim_dan: {
    stage: 'kim_dan',
    stageLabel: 'Kim Đan · Ngũ Hành Kim Lôi',
    skyColor: 'rgba(38, 22, 10, 0.68)',
    ringColor: '#fbbf24',
    boltOuterColor: '#f59e0b',
    boltCoreColor: '#fffbeb',
    particleColors: ['#fde047', '#4ade80', '#38bdf8', '#fb7185', '#d97706'],
    boltCount: 6,
    durationSec: 6.2,
    hasMeteorOrCracks: true,
    hasSpiritClone: false,
    hasNineSkyRing: false,
  },
  nguyen_anh: {
    stage: 'nguyen_anh',
    stageLabel: 'Nguyên Anh · Tử Tiêu Huyền Lôi',
    skyColor: 'rgba(28, 12, 46, 0.72)',
    ringColor: '#c084fc',
    boltOuterColor: '#9333ea',
    boltCoreColor: '#fdf4ff',
    particleColors: ['#c084fc', '#e879f9', '#7dd3fc'],
    boltCount: 7,
    durationSec: 6.8,
    hasMeteorOrCracks: true,
    hasSpiritClone: true,
    hasNineSkyRing: false,
  },
  hoa_than: {
    stage: 'hoa_than',
    stageLabel: 'Hóa Thần · Cửu Thiên Thần Kiếp',
    skyColor: 'rgba(18, 8, 28, 0.76)',
    ringColor: '#fb7185',
    boltOuterColor: '#ef4444',
    boltCoreColor: '#fef9c3',
    particleColors: ['#fb7185', '#facc15', '#c084fc', '#ffffff'],
    boltCount: 8,
    durationSec: 7.4,
    hasMeteorOrCracks: true,
    hasSpiritClone: true,
    hasNineSkyRing: true,
  },
  tien_nhan: {
    stage: 'tien_nhan',
    stageLabel: 'Tiên Giới · Kim Quang Tiên Kiếp',
    skyColor: 'rgba(30, 20, 6, 0.7)',
    ringColor: '#fde047',
    boltOuterColor: '#f59e0b',
    boltCoreColor: '#ffffff',
    particleColors: ['#fde047', '#fef08a', '#6be0c2'],
    boltCount: 8,
    durationSec: 7.5,
    hasMeteorOrCracks: true,
    hasSpiritClone: true,
    hasNineSkyRing: true,
  },
};

export function getTribulationConfig(stage: TribulationStage): TribulationVfxConfig {
  return TRIBULATION_VFX_CONFIGS[stage] ?? TRIBULATION_VFX_CONFIGS.luyen_khi;
}

export function renderBreakthroughOverlay(params: {
  ctx: CanvasRenderingContext2D;
  px: number;
  py: number;
  vw: number;
  vh: number;
  camX: number;
  camY: number;
  stage: TribulationStage;
  elapsed: number;
  ringProgress: number; // 0..1 parry ring
  parryOpen: boolean;
  flashAlpha: number;
}) {
  const { ctx, px, py, vw, vh, camX, camY, stage, elapsed, ringProgress, parryOpen, flashAlpha } = params;
  const cfg = getTribulationConfig(stage);

  // Dark storm clouds above screen (no expensive blur)
  ctx.save();
  ctx.fillStyle = cfg.skyColor;
  ctx.fillRect(0, 0, vw, vh);

  const sx = px - camX + vw / 2;
  const sy = py - camY + vh / 2;

  // Stage-specific floor rune circles
  ctx.save();
  ctx.translate(sx, sy + 6);
  ctx.rotate(elapsed * 0.9);
  ctx.strokeStyle = cfg.ringColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();

  if (cfg.hasMeteorOrCracks) {
    // Cracked radiant ground lines
    ctx.strokeStyle = cfg.boltOuterColor;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
      ctx.lineTo(Math.cos(a + 0.14) * 76, Math.sin(a + 0.14) * 76);
      ctx.stroke();
    }
  }

  if (stage === 'kim_dan') {
    // 5 orbiting Ngũ Hành element orbs
    for (let i = 0; i < 5; i++) {
      const a = elapsed * 2.2 + (i * Math.PI * 2) / 5;
      ctx.fillStyle = cfg.particleColors[i % cfg.particleColors.length];
      ctx.fillRect(Math.cos(a) * 66 - 4, Math.sin(a) * 66 - 4, 8, 8);
    }
  }

  if (cfg.hasNineSkyRing) {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 92 + Math.sin(elapsed * 6) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Nguyên Anh miniature floating golden spirit clone above head
  if (cfg.hasSpiritClone) {
    const bob = Math.sin(elapsed * 4) * 4;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - 5, sy - 46 + bob, 10, 12);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(sx - 3, sy - 54 + bob, 6, 7);
    ctx.restore();
  }

  // Timing Parry Ring (HÓA GIẢI!)
  const ringR = Math.max(18, 94 * (1 - ringProgress));
  ctx.strokeStyle = parryOpen ? '#4ade80' : 'rgba(250, 204, 21, 0.85)';
  ctx.lineWidth = parryOpen ? 4 : 2.5;
  ctx.beginPath();
  ctx.arc(sx, sy, ringR, 0, Math.PI * 2);
  ctx.stroke();

  if (parryOpen) {
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE · HÓA GIẢI!', sx, sy - 70);
  }

  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 252, 240, ${Math.min(0.6, flashAlpha)})`;
    ctx.fillRect(0, 0, vw, vh);
  }
  ctx.restore();
}
