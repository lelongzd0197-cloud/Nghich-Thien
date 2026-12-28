import { CompanionId, NpcId, PetKind, PropKind, TileType } from './types';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

export interface SpriteAtlas {
  tiles: Record<TileType, HTMLCanvasElement[]>;
  props: Record<PropKind, HTMLCanvasElement>;
  taiji: HTMLCanvasElement;
  playerIdle: HTMLCanvasElement;
  playerWalk1: HTMLCanvasElement;
  playerWalk2: HTMLCanvasElement;
  playerMeditate: HTMLCanvasElement;
  npcThanhHu: HTMLCanvasElement;
  npcMacPhong: HTMLCanvasElement;
  npcBachLien: HTMLCanvasElement;
  npcGiamKhao: HTMLCanvasElement;
  npcChuongQuy: HTMLCanvasElement;
  npcThietChuy: HTMLCanvasElement;
  npcThienCo: HTMLCanvasElement;
  npcPortraits: Record<NpcId, string>;
  flyingSword: HTMLCanvasElement;
  mountFox: HTMLCanvasElement;
  mountFoxStep: HTMLCanvasElement;
  mountCrane: HTMLCanvasElement;
  mountCraneFlap: HTMLCanvasElement;
  mountGourd: HTMLCanvasElement;
  companions: Record<CompanionId, HTMLCanvasElement>;
  pets: Record<PetKind, [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement]>;
}

function buildTile(type: TileType, variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 32);

  if (type === 'grass') {
    px(ctx, 0, 0, 32, 32, '#4c7a49');
    px(ctx, 2 + variant * 5, 4, 3, 2, '#5a8e53');
    px(ctx, 18 - variant * 3, 14, 4, 2, '#5a8e53');
    px(ctx, 8, 24, 3, 2, '#3f683e');
    px(ctx, 24, 6 + variant * 3, 2, 3, '#63985b');
    px(ctx, 12, 10, 2, 2, '#3f683e');
    if (variant === 1) {
      px(ctx, 20, 22, 2, 2, '#82b56e');
      px(ctx, 5, 16, 2, 1, '#3f683e');
    }
  } else if (type === 'grass_dark') {
    px(ctx, 0, 0, 32, 32, '#456f44');
    px(ctx, 4, 6 + variant * 4, 4, 2, '#51804e');
    px(ctx, 18, 20, 5, 2, '#51804e');
    px(ctx, 12, 26, 3, 2, '#3a5f3b');
    px(ctx, 25, 9, 2, 2, '#3a5f3b');
  } else if (type === 'grass_mist') {
    px(ctx, 0, 0, 32, 32, '#457661');
    px(ctx, 3 + variant * 6, 7, 4, 2, '#548c73');
    px(ctx, 16, 18, 5, 2, '#548c73');
    px(ctx, 24, 4, 3, 2, '#69a68b');
    px(ctx, 9, 25, 4, 2, '#396250');
  } else if (type === 'grass_autumn') {
    px(ctx, 0, 0, 32, 32, '#5c6638');
    px(ctx, 3, 5, 4, 2, '#71763d');
    px(ctx, 18, 12 + variant * 4, 4, 2, '#71763d');
    px(ctx, 6 + variant * 7, 22, 3, 2, '#b9482e');
    px(ctx, 22, 8, 2, 2, '#d47c2a');
    if (variant === 1) px(ctx, 11, 14, 2, 2, '#c85a32');
  } else if (type === 'stone_path') {
    px(ctx, 0, 0, 32, 32, '#8b8373');
    px(ctx, 1, 1, 14, 14, '#a89f8d');
    px(ctx, 17, 1, 14, 14, '#9e9584');
    px(ctx, 1, 17, 19, 14, '#a29987');
    px(ctx, 22, 17, 9, 14, '#aba290');
    px(ctx, 2, 2, 12, 2, '#beb5a4');
    px(ctx, 18, 2, 12, 2, '#b6ad9c');
    px(ctx, 2, 18, 17, 2, '#bab1a0');
    px(ctx, 15, 14, 2, 3, '#5d7c4f');
    if (variant === 1) px(ctx, 6, 28, 3, 2, '#69895a');
  } else if (type === 'plaza_stone') {
    px(ctx, 0, 0, 32, 32, '#7d7a6e');
    px(ctx, 1, 1, 30, 30, '#bab3a2');
    px(ctx, 2, 2, 28, 28, '#c5beae');
    px(ctx, 2, 2, 28, 2, '#dad3c4');
    px(ctx, 2, 2, 2, 28, '#d4cdbe');
    px(ctx, 15, 0, 1, 32, '#a79f8e');
    px(ctx, 0, 15, 32, 1, '#a79f8e');
    px(ctx, 4, 4, 2, 2, '#b5ad9c');
  } else if (type === 'plaza_border') {
    px(ctx, 0, 0, 32, 32, '#5c584e');
    px(ctx, 2, 2, 28, 28, '#8a8272');
    px(ctx, 4, 4, 24, 24, '#a69c88');
    px(ctx, 4, 4, 24, 2, '#c8be9f');
    px(ctx, 14, 14, 4, 4, '#c9a65d');
  } else if (type === 'water' || type === 'oasis_water') {
    const base = type === 'oasis_water' ? (variant === 0 ? '#1ea7c4' : '#1995b0') : variant === 0 ? '#2b6f8f' : '#266684';
    px(ctx, 0, 0, 32, 32, base);
    px(ctx, 4 + variant * 6, 7, 10, 2, '#64cde0');
    px(ctx, 16 - variant * 5, 19, 12, 2, '#64cde0');
    px(ctx, 6, 26, 6, 1, '#a5f3fc');
    px(ctx, 22, 11, 5, 1, '#a5f3fc');
  } else if (type === 'water_edge') {
    px(ctx, 0, 0, 32, 32, '#59744d');
    px(ctx, 3, 4, 26, 24, '#7d785e');
    px(ctx, 5, 6, 22, 20, '#8f886d');
    px(ctx, 8, 12, 4, 3, '#6b6451');
    px(ctx, 20, 20, 3, 2, '#a39c7f');
  } else if (type === 'bridge') {
    px(ctx, 0, 0, 32, 32, '#7d7263');
    for (let i = 0; i < 4; i++) {
      px(ctx, i * 8, 0, 7, 32, i % 2 === 0 ? '#beb4a0' : '#b2a894');
      px(ctx, i * 8, 3, 7, 2, '#dcd2c0');
      px(ctx, i * 8, 27, 7, 2, '#8b816f');
    }
    px(ctx, 0, 0, 32, 4, '#8d8473');
    px(ctx, 0, 0, 32, 2, '#d8d0c0');
    px(ctx, 2, 0, 4, 5, '#dfd7c7');
    px(ctx, 18, 0, 4, 5, '#dfd7c7');
    px(ctx, 0, 28, 32, 4, '#787061');
    px(ctx, 2, 27, 4, 5, '#cfc7b7');
    px(ctx, 18, 27, 4, 5, '#cfc7b7');
  } else if (type === 'dirt') {
    px(ctx, 0, 0, 32, 32, '#735b43');
    px(ctx, 4, 8, 6, 3, '#84694f');
    px(ctx, 18, 20, 7, 3, '#84694f');
    px(ctx, 22, 6, 4, 2, '#5f4935');
    px(ctx, 8, 24, 3, 2, '#5f4935');
  } else if (type === 'altar_stone') {
    px(ctx, 0, 0, 32, 32, '#3b2b33');
    px(ctx, 1, 1, 30, 30, '#4f3641');
    px(ctx, 2, 2, 28, 28, '#5a3d49');
    px(ctx, 4, 4, 24, 24, '#4c323d');
    px(ctx, 14, 14, 4, 4, '#9e353d');
    if (variant === 1) {
      px(ctx, 6, 20, 6, 1, '#a93a42');
      px(ctx, 18, 8, 8, 1, '#a93a42');
    }
  } else if (type === 'cliff') {
    px(ctx, 0, 0, 32, 32, '#2d3733');
    px(ctx, 0, 0, 32, 10, '#3e4d46');
    px(ctx, 2, 2, 14, 6, '#4b5d54');
    px(ctx, 18, 3, 12, 5, '#46574f');
    px(ctx, 0, 10, 32, 4, '#242c29');
    px(ctx, 4, 16, 10, 14, '#34403b');
    px(ctx, 18, 16, 12, 14, '#2f3a35');
    px(ctx, 0, 0, 32, 2, '#546b5e');
  } else if (type === 'snow') {
    px(ctx, 0, 0, 32, 32, '#dbeafe');
    px(ctx, 3 + variant * 5, 6, 8, 3, '#eff6ff');
    px(ctx, 16, 18 + variant * 2, 9, 3, '#bfdbfe');
    px(ctx, 8, 25, 4, 2, '#ffffff');
    px(ctx, 23, 9, 3, 2, '#ffffff');
  } else if (type === 'snow_deep') {
    px(ctx, 0, 0, 32, 32, '#c8def6');
    px(ctx, 2, 5 + variant * 3, 10, 4, '#e2effc');
    px(ctx, 15, 16, 12, 4, '#b3d0ef');
    px(ctx, 6, 24, 6, 2, '#9ec0e6');
  } else if (type === 'ice') {
    px(ctx, 0, 0, 32, 32, variant === 0 ? '#57b8e0' : '#4aa9d4');
    px(ctx, 3, 4, 14, 2, '#a7e4f9');
    px(ctx, 12, 14, 14, 2, '#bae6fd');
    px(ctx, 6, 24, 9, 2, '#e0f2fe');
    px(ctx, 19, 8, 2, 10, '#3693bd');
  } else if (type === 'snow_path') {
    px(ctx, 0, 0, 32, 32, '#8da4be');
    px(ctx, 1, 1, 14, 14, '#c7d6e6');
    px(ctx, 17, 1, 14, 14, '#b8cae0');
    px(ctx, 1, 17, 18, 14, '#bfd0e2');
    px(ctx, 21, 17, 10, 14, '#d1dfee');
    px(ctx, 2, 2, 12, 2, '#f1f5f9');
  } else if (type === 'ruin_stone') {
    px(ctx, 0, 0, 32, 32, '#2d2638');
    px(ctx, 1, 1, 14, 14, '#413752');
    px(ctx, 17, 1, 14, 14, '#3a314a');
    px(ctx, 1, 17, 19, 14, '#3e344f');
    px(ctx, 22, 17, 9, 14, '#473c59');
    px(ctx, 3, 3, 4, 2, '#7e22ce');
    if (variant === 1) px(ctx, 20, 21, 3, 2, '#a855f7');
  } else if (type === 'ruin_dark') {
    px(ctx, 0, 0, 32, 32, '#1a1523');
    px(ctx, 4, 5 + variant * 4, 8, 3, '#261e33');
    px(ctx, 18, 19, 7, 3, '#2c223b');
    px(ctx, 11, 24, 3, 2, '#581c87');
  } else if (type === 'demon_floor') {
    px(ctx, 0, 0, 32, 32, '#221218');
    px(ctx, 1, 1, 30, 30, '#361922');
    px(ctx, 3, 3, 26, 26, '#421e29');
    px(ctx, 14, 0, 2, 32, '#1c0e13');
    px(ctx, 0, 14, 32, 2, '#1c0e13');
    if (variant === 1) px(ctx, 6, 8, 4, 2, '#7f1d1d');
  } else if (type === 'lava_crack') {
    px(ctx, 0, 0, 32, 32, '#261116');
    px(ctx, 4, 8, 22, 3, '#991b1b');
    px(ctx, 10, 10, 4, 14, '#dc2626');
    px(ctx, 12, 14, 10, 3, '#f97316');
    px(ctx, 14, 15, 4, 1, '#fef08a');
  } else if (type === 'tower_floor') {
    px(ctx, 0, 0, 32, 32, '#2a2630');
    px(ctx, 2, 2, 28, 28, '#3f3848');
    px(ctx, 4, 4, 24, 24, '#4a4256');
    px(ctx, 2, 2, 28, 2, '#645973');
    if (variant === 1) px(ctx, 13, 13, 6, 6, '#a78bfa');
  } else if (type === 'sand') {
    px(ctx, 0, 0, 32, 32, '#deb66d');
    px(ctx, 4 + variant * 5, 7, 8, 2, '#ebd08f');
    px(ctx, 15, 20, 10, 2, '#c99c4e');
    px(ctx, 22, 10, 4, 2, '#f3dfa7');
  } else if (type === 'sand_dune') {
    px(ctx, 0, 0, 32, 32, '#cf9e4e');
    px(ctx, 2, 8 + variant * 3, 24, 5, '#e8c47a');
    px(ctx, 6, 15, 20, 4, '#b88537');
  } else if (type === 'oasis_grass') {
    px(ctx, 0, 0, 32, 32, '#5a9c54');
    px(ctx, 5, 6, 4, 2, '#7bc46a');
    px(ctx, 18, 20, 5, 2, '#7bc46a');
    px(ctx, 10, 25, 3, 2, '#437c3f');
  } else if (type === 'deep_sea') {
    px(ctx, 0, 0, 32, 32, variant === 0 ? '#0f4c75' : '#0c3f63');
    px(ctx, 4 + variant * 5, 8, 11, 2, '#3282b8');
    px(ctx, 14 - variant * 4, 22, 12, 2, '#3282b8');
    px(ctx, 20, 12, 6, 1, '#bbe1fa');
  } else if (type === 'shallow_sea') {
    px(ctx, 0, 0, 32, 32, variant === 0 ? '#2389b8' : '#1f7ba6');
    px(ctx, 5, 6 + variant * 3, 12, 2, '#7dd3fc');
    px(ctx, 16, 19, 10, 2, '#bae6fd');
  } else if (type === 'coral_sand') {
    px(ctx, 0, 0, 32, 32, '#f5d79b');
    px(ctx, 4 + variant * 4, 7, 7, 2, '#fde7b8');
    px(ctx, 18, 21, 5, 2, '#e3be76');
    if (variant === 1) px(ctx, 11, 14, 3, 2, '#fb7185');
  } else if (type === 'battle_ground') {
    px(ctx, 0, 0, 32, 32, '#4c463d');
    px(ctx, 3 + variant * 5, 6, 8, 3, '#5c5449');
    px(ctx, 18, 20, 7, 3, '#3d3730');
    px(ctx, 10, 25, 3, 2, '#6d6456');
  } else if (type === 'charred_ground') {
    px(ctx, 0, 0, 32, 32, '#2b2422');
    px(ctx, 5, 9, 9, 2, '#472822');
    px(ctx, 16, 18, 8, 2, '#7c2d12');
    px(ctx, 12, 13, 3, 2, '#ea580c');
  }

  return c;
}

function buildTaijiFormation(): HTMLCanvasElement {
  const size = 216;
  const [c, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.strokeStyle = 'rgba(229, 193, 106, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(107, 224, 194, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 84, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#d4af59';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const x = cx + Math.cos(a) * 76;
    const y = cy + Math.sin(a) * 76;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  const trigrams = [
    [1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1],
    [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0],
  ];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = '#f2d384';
    trigrams[i].forEach((solid, row) => {
      const y = -5 + row * 5;
      if (solid) {
        ctx.fillRect(-10, y, 20, 3);
      } else {
        ctx.fillRect(-10, y, 8, 3);
        ctx.fillRect(2, y, 8, 3);
      }
    });
    ctx.restore();
  }

  const r = 46;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#192629';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#efe5cb';
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.fillStyle = '#efe5cb';
  ctx.beginPath();
  ctx.arc(cx, cy - r / 2, r / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#192629';
  ctx.beginPath();
  ctx.arc(cx, cy + r / 2, r / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#192629';
  ctx.beginPath();
  ctx.arc(cx, cy - r / 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#efe5cb';
  ctx.beginPath();
  ctx.arc(cx, cy + r / 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#e5c16a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  return c;
}

function buildSectHall(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(210, 148);
  px(ctx, 18, 128, 174, 18, 'rgba(0,0,0,0.32)');
  px(ctx, 14, 108, 182, 26, '#8f8778');
  px(ctx, 16, 108, 178, 6, '#c4baa6');
  px(ctx, 76, 114, 58, 22, '#b0a692');
  for (let i = 0; i < 4; i++) {
    px(ctx, 78, 116 + i * 5, 54, 2, '#d9d0be');
  }
  px(ctx, 26, 66, 158, 44, '#5e2c24');
  px(ctx, 32, 70, 146, 38, '#773b2f');
  px(ctx, 42, 76, 26, 22, '#e3be74');
  px(ctx, 44, 78, 22, 18, '#f5d895');
  px(ctx, 54, 76, 2, 22, '#5e2c24');
  px(ctx, 42, 86, 26, 2, '#5e2c24');
  px(ctx, 142, 76, 26, 22, '#e3be74');
  px(ctx, 144, 78, 22, 18, '#f5d895');
  px(ctx, 154, 76, 2, 22, '#5e2c24');
  px(ctx, 142, 86, 26, 2, '#5e2c24');
  px(ctx, 84, 72, 42, 36, '#361a16');
  px(ctx, 88, 76, 34, 32, '#4a241d');
  px(ctx, 104, 76, 2, 32, '#24100d');
  px(ctx, 97, 92, 4, 4, '#e5c16a');
  px(ctx, 109, 92, 4, 4, '#e5c16a');
  for (const pxX of [28, 74, 130, 174]) {
    px(ctx, pxX, 64, 8, 46, '#a93026');
    px(ctx, pxX + 2, 64, 2, 46, '#d44c3c');
    px(ctx, pxX - 1, 106, 10, 4, '#b8ae99');
  }
  px(ctx, 82, 58, 46, 14, '#241c16');
  px(ctx, 84, 60, 42, 10, '#c89e46');
  px(ctx, 86, 62, 38, 6, '#3d2219');
  px(ctx, 93, 64, 24, 2, '#f5da88');

  px(ctx, 4, 52, 202, 14, '#1b4744');
  px(ctx, 12, 42, 186, 12, '#225954');
  px(ctx, 24, 34, 162, 10, '#2a6b64');
  px(ctx, 0, 44, 14, 10, '#163b38');
  px(ctx, 0, 40, 8, 6, '#e5c16a');
  px(ctx, 196, 44, 14, 10, '#163b38');
  px(ctx, 202, 40, 8, 6, '#e5c16a');
  for (let x = 22; x < 188; x += 8) {
    px(ctx, x, 36, 2, 28, '#173e3b');
    px(ctx, x + 2, 36, 2, 24, '#348077');
  }
  px(ctx, 44, 24, 122, 12, '#1d4c48');
  px(ctx, 54, 14, 102, 12, '#27645e');
  px(ctx, 64, 8, 82, 8, '#307770');
  px(ctx, 58, 6, 94, 5, '#d4af59');
  px(ctx, 52, 0, 8, 9, '#f2d384');
  px(ctx, 150, 0, 8, 9, '#f2d384');
  px(ctx, 100, 0, 10, 7, '#f2d384');
  for (const lx of [34, 68, 134, 168]) {
    px(ctx, lx, 66, 2, 6, '#1a1412');
    px(ctx, lx - 3, 72, 8, 10, '#d93829');
    px(ctx, lx - 1, 74, 4, 6, '#ff8e52');
    px(ctx, lx - 2, 71, 6, 2, '#e5c16a');
    px(ctx, lx - 2, 82, 6, 2, '#e5c16a');
  }
  return c;
}

function buildSidePavilion(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(122, 112);
  px(ctx, 12, 94, 98, 14, 'rgba(0,0,0,0.28)');
  px(ctx, 14, 84, 94, 18, '#8d8575');
  px(ctx, 16, 84, 90, 4, '#c7bda8');
  px(ctx, 24, 52, 74, 34, '#6e372c');
  px(ctx, 32, 58, 22, 18, '#e3be74');
  px(ctx, 34, 60, 18, 14, '#f8dc99');
  px(ctx, 68, 58, 22, 18, '#e3be74');
  px(ctx, 70, 60, 18, 14, '#f8dc99');
  px(ctx, 24, 50, 6, 36, '#a93026');
  px(ctx, 92, 50, 6, 36, '#a93026');
  px(ctx, 4, 40, 114, 12, '#1d4c48');
  px(ctx, 14, 28, 94, 13, '#25605b');
  px(ctx, 28, 18, 66, 12, '#2f766f');
  px(ctx, 0, 34, 10, 8, '#163b38');
  px(ctx, 0, 31, 6, 5, '#e5c16a');
  px(ctx, 112, 34, 10, 8, '#163b38');
  px(ctx, 116, 31, 6, 5, '#e5c16a');
  for (let x = 20; x < 104; x += 8) {
    px(ctx, x, 22, 2, 28, '#153a37');
  }
  px(ctx, 26, 14, 70, 5, '#d4af59');
  px(ctx, 56, 4, 10, 10, '#f2d384');
  px(ctx, 18, 52, 7, 9, '#d93829');
  px(ctx, 20, 54, 3, 5, '#ff985a');
  px(ctx, 97, 52, 7, 9, '#d93829');
  px(ctx, 99, 54, 3, 5, '#ff985a');
  return c;
}

function buildSectGate(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(164, 108);
  px(ctx, 12, 48, 20, 56, '#7b2a22');
  px(ctx, 16, 48, 6, 56, '#b83f32');
  px(ctx, 10, 96, 24, 10, '#a39985');
  px(ctx, 132, 48, 20, 56, '#7b2a22');
  px(ctx, 136, 48, 6, 56, '#b83f32');
  px(ctx, 130, 96, 24, 10, '#a39985');
  px(ctx, 10, 38, 144, 12, '#69241d');
  px(ctx, 54, 32, 56, 16, '#231b14');
  px(ctx, 56, 34, 52, 12, '#c89e46');
  px(ctx, 58, 36, 48, 8, '#3b2017');
  px(ctx, 64, 39, 36, 2, '#f5d982');
  px(ctx, 2, 22, 160, 12, '#1b4744');
  px(ctx, 14, 12, 136, 12, '#27645e');
  px(ctx, 0, 16, 10, 8, '#e5c16a');
  px(ctx, 154, 16, 10, 8, '#e5c16a');
  px(ctx, 22, 8, 120, 5, '#d4af59');
  px(ctx, 34, 48, 8, 12, '#d93829');
  px(ctx, 36, 51, 4, 6, '#ff9f5e');
  px(ctx, 122, 48, 8, 12, '#d93829');
  px(ctx, 124, 51, 4, 6, '#ff9f5e');
  return c;
}

function buildMarketStall(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(76, 62);
  px(ctx, 6, 48, 64, 12, 'rgba(0,0,0,0.25)');
  px(ctx, 8, 34, 60, 20, '#6e492e');
  px(ctx, 10, 32, 56, 6, '#9c6e46');
  px(ctx, 16, 26, 7, 8, '#469c8a');
  px(ctx, 26, 28, 6, 6, '#d9a441');
  px(ctx, 36, 27, 10, 6, '#e8dcc0');
  px(ctx, 50, 25, 8, 9, '#b83c32');
  px(ctx, 10, 12, 4, 22, '#5c3c24');
  px(ctx, 62, 12, 4, 22, '#5c3c24');
  for (let i = 0; i < 6; i++) {
    px(ctx, 4 + i * 11.5, 4, 11.5, 12, i % 2 === 0 ? '#b8362a' : '#e8dec5');
  }
  px(ctx, 4, 14, 68, 3, '#7a221b');
  return c;
}

function buildNoticeBoard(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(52, 56);
  px(ctx, 8, 46, 36, 8, 'rgba(0,0,0,0.25)');
  px(ctx, 8, 16, 5, 34, '#5a3a24');
  px(ctx, 39, 16, 5, 34, '#5a3a24');
  px(ctx, 6, 14, 40, 24, '#4c311f');
  px(ctx, 9, 17, 34, 18, '#875c3a');
  px(ctx, 12, 20, 10, 12, '#efe3c6');
  px(ctx, 14, 23, 6, 1, '#7a5230');
  px(ctx, 14, 26, 6, 1, '#7a5230');
  px(ctx, 26, 19, 12, 13, '#f5ecd4');
  px(ctx, 28, 22, 8, 2, '#b93729');
  px(ctx, 28, 26, 8, 1, '#6e4e34');
  px(ctx, 28, 29, 6, 1, '#6e4e34');
  px(ctx, 2, 8, 48, 7, '#1d4c48');
  px(ctx, 6, 4, 40, 5, '#2b6b64');
  px(ctx, 10, 2, 32, 3, '#d4af59');
  return c;
}

function buildWell(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(46, 52);
  px(ctx, 6, 40, 34, 10, 'rgba(0,0,0,0.25)');
  px(ctx, 8, 26, 30, 18, '#8d8576');
  px(ctx, 10, 24, 26, 8, '#b5ac9a');
  px(ctx, 12, 26, 22, 6, '#276787');
  px(ctx, 15, 28, 8, 2, '#62b3d1');
  px(ctx, 10, 10, 3, 18, '#5c3c24');
  px(ctx, 33, 10, 3, 18, '#5c3c24');
  px(ctx, 4, 6, 38, 6, '#1f4f4b');
  px(ctx, 8, 2, 30, 5, '#2c6e68');
  px(ctx, 22, 12, 2, 14, '#d9cfa8');
  px(ctx, 20, 21, 6, 5, '#7c5332');
  return c;
}

function buildLantern(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(24, 48);
  px(ctx, 6, 40, 12, 6, 'rgba(0,0,0,0.26)');
  px(ctx, 10, 14, 4, 29, '#4c3222');
  px(ctx, 8, 40, 8, 4, '#8d8576');
  px(ctx, 10, 10, 10, 3, '#4c3222');
  px(ctx, 14, 13, 2, 3, '#2b1b14');
  px(ctx, 11, 16, 8, 12, '#cf3223');
  px(ctx, 13, 18, 4, 8, '#ff9a52');
  px(ctx, 14, 19, 2, 6, '#ffe59c');
  px(ctx, 12, 15, 6, 2, '#e5c16a');
  px(ctx, 12, 27, 6, 2, '#e5c16a');
  px(ctx, 14, 29, 2, 4, '#c93b2b');
  return c;
}

function buildStoneLantern(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(26, 44);
  px(ctx, 6, 36, 14, 6, 'rgba(0,0,0,0.26)');
  px(ctx, 8, 34, 10, 6, '#848078');
  px(ctx, 10, 22, 6, 12, '#99948b');
  px(ctx, 7, 14, 12, 8, '#66635c');
  px(ctx, 9, 15, 8, 6, '#ffd27a');
  px(ctx, 11, 16, 4, 4, '#fff4cf');
  px(ctx, 4, 9, 18, 5, '#827e76');
  px(ctx, 8, 6, 10, 3, '#a8a298');
  px(ctx, 11, 3, 4, 3, '#c8c2b6');
  return c;
}

function buildBanner(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 58);
  px(ctx, 9, 50, 10, 5, 'rgba(0,0,0,0.24)');
  px(ctx, 12, 6, 4, 48, '#543825');
  px(ctx, 10, 2, 8, 5, '#e5c16a');
  px(ctx, 14, 10, 12, 28, '#a62f26');
  px(ctx, 16, 12, 8, 22, '#c84232');
  px(ctx, 18, 16, 4, 12, '#f2d384');
  px(ctx, 14, 38, 4, 6, '#a62f26');
  px(ctx, 22, 38, 4, 6, '#a62f26');
  return c;
}

function buildPeachTree(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(76, 86);
  px(ctx, 18, 72, 40, 12, 'rgba(0,0,0,0.26)');
  px(ctx, 32, 44, 12, 34, '#593a28');
  px(ctx, 28, 66, 6, 10, '#4c3020');
  px(ctx, 42, 66, 6, 10, '#4c3020');
  px(ctx, 35, 44, 4, 32, '#734d36');
  const blobs = [
    [38, 30, 22, '#d16b87'], [22, 34, 15, '#c45b78'], [54, 34, 15, '#c45b78'],
    [38, 22, 18, '#eb92aa'], [26, 26, 14, '#e6849f'], [50, 26, 14, '#e6849f'],
    [34, 16, 12, '#f8bed0'], [45, 19, 10, '#f8bed0'],
  ] as const;
  for (const [bx, by, br, col] of blobs) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  px(ctx, 28, 18, 3, 3, '#ffe4ec');
  px(ctx, 44, 24, 3, 3, '#ffe4ec');
  px(ctx, 36, 32, 3, 3, '#ffd2e0');
  return c;
}

function buildBamboo(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 84);
  px(ctx, 8, 72, 28, 8, 'rgba(0,0,0,0.22)');
  const stalks = [
    [10, 18, 5, '#427d4a'], [20, 8, 6, '#396f41'], [30, 22, 5, '#4b8a53'],
  ] as const;
  for (const [sx, sy, sw, col] of stalks) {
    px(ctx, sx, sy, sw, 78 - sy, col);
    px(ctx, sx + 1, sy, 2, 78 - sy, '#69b06d');
    for (let ny = sy + 10; ny < 76; ny += 11) {
      px(ctx, sx - 1, ny, sw + 2, 2, '#2d5733');
    }
  }
  px(ctx, 4, 14, 16, 7, '#58a35d');
  px(ctx, 16, 2, 18, 9, '#69ba6b');
  px(ctx, 24, 18, 16, 7, '#4d9152');
  px(ctx, 10, 28, 14, 6, '#71c473');
  return c;
}

function buildMapleTree(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(78, 86);
  px(ctx, 18, 72, 42, 12, 'rgba(0,0,0,0.26)');
  px(ctx, 32, 44, 13, 34, '#4c3226');
  px(ctx, 35, 44, 4, 32, '#694737');
  const blobs = [
    [38, 30, 23, '#9c2d23'], [21, 35, 16, '#87251c'], [55, 35, 16, '#87251c'],
    [38, 22, 18, '#c94328'], [25, 25, 14, '#bf3b24'], [51, 25, 14, '#d95b2b'],
    [36, 15, 12, '#eb8634'], [46, 20, 9, '#f2a444'],
  ] as const;
  for (const [bx, by, br, col] of blobs) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

function buildPineTree(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 88);
  px(ctx, 16, 74, 32, 10, 'rgba(0,0,0,0.26)');
  px(ctx, 27, 56, 10, 24, '#4e3526');
  const tiers = [
    [32, 56, 28, 22, '#224737'], [32, 40, 24, 22, '#295743'],
    [32, 24, 18, 20, '#326950'], [32, 12, 12, 16, '#3d7d60'],
  ] as const;
  for (const [tx, ty, hw, h, col] of tiers) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(tx, ty - h);
    ctx.lineTo(tx - hw, ty);
    ctx.lineTo(tx + hw, ty);
    ctx.closePath();
    ctx.fill();
  }
  return c;
}

function buildBoulder(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 34);
  px(ctx, 4, 24, 36, 8, 'rgba(0,0,0,0.26)');
  px(ctx, 6, 12, 32, 16, '#656c69');
  px(ctx, 10, 6, 24, 10, '#7c8480');
  px(ctx, 12, 8, 12, 6, '#969e9a');
  px(ctx, 22, 18, 12, 8, '#535956');
  px(ctx, 10, 6, 10, 4, '#547a4b');
  return c;
}

function buildFlowerWild(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(16, 16);
  px(ctx, 5, 8, 2, 5, '#3b6b3a');
  px(ctx, 10, 7, 2, 6, '#3b6b3a');
  px(ctx, 4, 5, 4, 4, '#f5d969');
  px(ctx, 5, 6, 2, 2, '#fff5cc');
  px(ctx, 9, 4, 4, 4, '#f29cb5');
  px(ctx, 10, 5, 2, 2, '#ffe6ee');
  return c;
}

function buildAlchemyFurnace(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(62, 68);
  px(ctx, 10, 54, 42, 10, 'rgba(0,0,0,0.32)');
  px(ctx, 8, 48, 46, 12, '#696259');
  px(ctx, 12, 46, 38, 6, '#968d80');
  px(ctx, 16, 38, 6, 14, '#5c3c22');
  px(ctx, 40, 38, 6, 14, '#5c3c22');
  px(ctx, 28, 40, 6, 12, '#4a2f1a');
  px(ctx, 12, 20, 38, 22, '#7d4d27');
  px(ctx, 16, 18, 30, 24, '#a66d36');
  px(ctx, 18, 22, 26, 4, '#e5c16a');
  px(ctx, 24, 30, 14, 8, '#c93b2b');
  px(ctx, 26, 32, 10, 5, '#ff9838');
  px(ctx, 28, 33, 6, 3, '#fff0a3');
  px(ctx, 14, 12, 34, 8, '#6e4320');
  px(ctx, 22, 6, 18, 6, '#915c2d');
  px(ctx, 28, 2, 6, 5, '#e5c16a');
  px(ctx, 6, 14, 6, 12, '#c89b49');
  px(ctx, 50, 14, 6, 12, '#c89b49');
  return c;
}

function buildStele(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(36, 58);
  px(ctx, 6, 48, 24, 8, 'rgba(0,0,0,0.28)');
  px(ctx, 6, 44, 24, 8, '#687373');
  px(ctx, 8, 10, 20, 36, '#7a8a88');
  px(ctx, 10, 6, 16, 6, '#93a6a3');
  px(ctx, 16, 14, 4, 4, '#7dd3fc');
  px(ctx, 17, 20, 2, 5, '#7dd3fc');
  px(ctx, 15, 27, 6, 2, '#7dd3fc');
  px(ctx, 17, 31, 2, 8, '#7dd3fc');
  return c;
}

function buildBrazier(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(30, 44);
  px(ctx, 5, 36, 20, 6, 'rgba(0,0,0,0.3)');
  px(ctx, 10, 24, 10, 15, '#473c3c');
  px(ctx, 6, 18, 18, 8, '#5c4b46');
  px(ctx, 8, 10, 14, 10, '#d93d29');
  px(ctx, 10, 6, 10, 12, '#ff8d38');
  px(ctx, 12, 10, 6, 8, '#ffe694');
  return c;
}

function buildCrystalPurple(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 46);
  px(ctx, 6, 38, 20, 6, 'rgba(0,0,0,0.3)');
  px(ctx, 12, 8, 8, 32, '#7e22ce');
  px(ctx, 14, 6, 4, 30, '#c084fc');
  px(ctx, 6, 20, 7, 18, '#6b21a8');
  px(ctx, 8, 22, 3, 14, '#a855f7');
  px(ctx, 20, 18, 7, 20, '#581c87');
  px(ctx, 22, 20, 3, 15, '#9333ea');
  return c;
}

function buildBloodAltar(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(168, 168);
  const cx = 84;
  const cy = 84;
  ctx.strokeStyle = 'rgba(220, 56, 68, 0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const b = ((i + 2) * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
    ctx.lineTo(cx + Math.cos(b) * 62, cy + Math.sin(b) * 62);
    ctx.stroke();
  }
  return c;
}

// New Lượt 10–23 Props
function buildXianxuPortal(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 68);
  px(ctx, 10, 56, 44, 9, 'rgba(0,0,0,0.34)');
  px(ctx, 12, 48, 40, 10, '#4c1d95');
  ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
  ctx.beginPath();
  ctx.ellipse(32, 30, 22, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(32, 30, 18, 21, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e9d5ff';
  ctx.beginPath();
  ctx.ellipse(32, 30, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function buildAncientChest(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(38, 34);
  px(ctx, 4, 26, 30, 6, 'rgba(0,0,0,0.32)');
  px(ctx, 5, 13, 28, 16, '#5c3419');
  px(ctx, 7, 8, 24, 7, '#7c4823');
  px(ctx, 5, 12, 28, 3, '#eab308');
  px(ctx, 5, 25, 28, 3, '#ca8a04');
  px(ctx, 16, 13, 6, 6, '#fde047');
  px(ctx, 18, 15, 2, 2, '#991b1b');
  return c;
}

function buildExtractCircle(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
  ctx.beginPath();
  ctx.arc(64, 64, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#bbf7d0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(64, 64, 34, 0, Math.PI * 2);
  ctx.stroke();
  return c;
}

function buildDemonPillar(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(40, 88);
  px(ctx, 6, 78, 28, 8, 'rgba(0,0,0,0.4)');
  px(ctx, 8, 68, 24, 14, '#3b151e');
  px(ctx, 12, 18, 16, 52, '#4c1924');
  px(ctx, 14, 24, 12, 4, '#dc2626');
  px(ctx, 14, 42, 12, 4, '#dc2626');
  px(ctx, 11, 10, 18, 10, '#7f1d1d');
  px(ctx, 15, 3, 10, 9, '#f97316');
  px(ctx, 17, 5, 6, 5, '#fef08a');
  return c;
}

function buildDemonThrone(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 84);
  px(ctx, 8, 68, 80, 12, 'rgba(0,0,0,0.45)');
  px(ctx, 12, 54, 72, 20, '#3f151f');
  px(ctx, 22, 16, 52, 44, '#5e1624');
  px(ctx, 30, 8, 36, 12, '#7f1d1d');
  px(ctx, 42, 4, 12, 8, '#f59e0b');
  px(ctx, 28, 42, 40, 14, '#991b1b');
  return c;
}

function buildTranYeuTower(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 132);
  px(ctx, 10, 118, 76, 12, 'rgba(0,0,0,0.34)');
  px(ctx, 16, 104, 64, 18, '#6e6a64');
  // 3 pagoda tiers
  px(ctx, 22, 74, 52, 30, '#4c2620');
  px(ctx, 10, 68, 76, 10, '#1e3a3a');
  px(ctx, 28, 44, 40, 24, '#5a2c24');
  px(ctx, 16, 38, 64, 9, '#234a48');
  px(ctx, 34, 18, 28, 20, '#6a332a');
  px(ctx, 22, 14, 52, 8, '#2b5c58');
  px(ctx, 45, 2, 6, 13, '#facc15');
  px(ctx, 40, 82, 16, 22, '#22100d');
  px(ctx, 43, 86, 10, 14, '#a855f7');
  return c;
}

function buildForgeAnvil(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 60);
  px(ctx, 6, 48, 52, 10, 'rgba(0,0,0,0.3)');
  // Stone forge hearth
  px(ctx, 6, 18, 26, 34, '#4b5563');
  px(ctx, 10, 28, 18, 14, '#991b1b');
  px(ctx, 12, 30, 14, 10, '#f97316');
  px(ctx, 15, 33, 8, 5, '#fef08a');
  // Iron anvil next to hearth
  px(ctx, 36, 36, 20, 14, '#374151');
  px(ctx, 32, 30, 28, 7, '#6b7280');
  px(ctx, 34, 30, 22, 2, '#9ca3af');
  return c;
}

function buildFishingDock(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(68, 44);
  px(ctx, 6, 32, 56, 8, 'rgba(0,0,0,0.22)');
  for (let i = 0; i < 6; i++) {
    px(ctx, 4 + i * 10, 16, 9, 20, i % 2 === 0 ? '#855836' : '#72492a');
    px(ctx, 4 + i * 10, 16, 9, 3, '#a47047');
  }
  px(ctx, 6, 12, 5, 26, '#4c301c');
  px(ctx, 56, 12, 5, 26, '#4c301c');
  px(ctx, 26, 8, 24, 3, '#d97706');
  return c;
}

function buildSectStele(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(46, 68);
  px(ctx, 6, 56, 34, 10, 'rgba(0,0,0,0.3)');
  px(ctx, 8, 50, 30, 10, '#78716c');
  px(ctx, 12, 12, 22, 40, '#a8a29e');
  px(ctx, 15, 16, 16, 32, '#44403c');
  px(ctx, 21, 20, 4, 22, '#facc15');
  px(ctx, 17, 25, 12, 3, '#facc15');
  return c;
}

function buildPetNest(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(46, 38);
  px(ctx, 4, 26, 38, 9, 'rgba(0,0,0,0.24)');
  px(ctx, 6, 16, 34, 16, '#92400e');
  px(ctx, 10, 18, 26, 12, '#b45309');
  px(ctx, 13, 20, 20, 8, '#fde68a');
  px(ctx, 18, 12, 10, 12, '#38bdf8');
  px(ctx, 20, 14, 4, 6, '#e0f2fe');
  return c;
}

function buildOasisPalm(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 84);
  px(ctx, 18, 72, 28, 9, 'rgba(0,0,0,0.24)');
  px(ctx, 28, 30, 8, 46, '#785134');
  px(ctx, 30, 30, 4, 46, '#916341');
  px(ctx, 8, 22, 24, 9, '#22c55e');
  px(ctx, 32, 22, 24, 9, '#16a34a');
  px(ctx, 14, 12, 18, 10, '#4ade80');
  px(ctx, 32, 12, 18, 10, '#4ade80');
  px(ctx, 26, 6, 12, 12, '#22c55e');
  return c;
}

function buildCactus(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 46);
  px(ctx, 8, 38, 16, 6, 'rgba(0,0,0,0.22)');
  px(ctx, 12, 10, 8, 30, '#15803d');
  px(ctx, 14, 12, 3, 26, '#22c55e');
  px(ctx, 5, 18, 7, 5, '#15803d');
  px(ctx, 5, 12, 5, 8, '#16a34a');
  px(ctx, 20, 22, 7, 5, '#15803d');
  px(ctx, 22, 15, 5, 9, '#16a34a');
  return c;
}

function buildSkeletonProp(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(34, 24);
  px(ctx, 4, 14, 10, 7, '#e2e8f0');
  px(ctx, 6, 16, 2, 2, '#1e293b');
  px(ctx, 10, 16, 2, 2, '#1e293b');
  px(ctx, 16, 17, 14, 3, '#cbd5e1');
  px(ctx, 18, 13, 3, 8, '#e2e8f0');
  px(ctx, 24, 13, 3, 8, '#e2e8f0');
  return c;
}

function buildDeadTree(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(48, 66);
  px(ctx, 12, 56, 24, 7, 'rgba(0,0,0,0.24)');
  px(ctx, 20, 24, 8, 36, '#574233');
  px(ctx, 10, 14, 12, 4, '#574233');
  px(ctx, 26, 16, 14, 4, '#574233');
  px(ctx, 8, 8, 4, 8, '#6b513e');
  px(ctx, 36, 10, 4, 8, '#6b513e');
  return c;
}

function buildDesertRuinGate(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(110, 88);
  px(ctx, 8, 22, 20, 62, '#a8844c');
  px(ctx, 82, 22, 20, 62, '#a8844c');
  px(ctx, 6, 12, 98, 14, '#c29b59');
  px(ctx, 42, 8, 26, 10, '#f59e0b');
  return c;
}

function buildSiegeTower(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 76);
  px(ctx, 6, 66, 32, 8, 'rgba(0,0,0,0.34)');
  px(ctx, 10, 24, 24, 46, '#475569');
  px(ctx, 12, 26, 20, 42, '#64748b');
  px(ctx, 8, 18, 28, 8, '#334155');
  px(ctx, 18, 4, 8, 14, '#38bdf8');
  px(ctx, 20, 6, 4, 10, '#e0f2fe');
  return c;
}

function buildTalismanDesk(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(46, 42);
  px(ctx, 5, 32, 36, 7, 'rgba(0,0,0,0.28)');
  px(ctx, 8, 20, 30, 14, '#5c3a21');
  px(ctx, 6, 14, 34, 8, '#855836');
  px(ctx, 14, 15, 14, 5, '#fef08a');
  px(ctx, 18, 16, 6, 3, '#dc2626');
  px(ctx, 30, 11, 4, 5, '#a78bfa');
  return c;
}

function buildSharedVault(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(46, 40);
  px(ctx, 5, 30, 36, 7, 'rgba(0,0,0,0.34)');
  px(ctx, 6, 14, 34, 18, '#78350f');
  px(ctx, 8, 8, 30, 8, '#b45309');
  px(ctx, 6, 13, 34, 4, '#facc15');
  px(ctx, 6, 28, 34, 4, '#eab308');
  px(ctx, 19, 13, 8, 8, '#fef08a');
  px(ctx, 21, 15, 4, 4, '#22d3ee');
  return c;
}

function buildCaptureFlag(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(36, 68);
  px(ctx, 8, 56, 20, 8, 'rgba(0,0,0,0.32)');
  px(ctx, 12, 48, 12, 10, '#64748b');
  px(ctx, 16, 6, 4, 46, '#e2e8f0');
  px(ctx, 20, 10, 14, 16, '#eab308');
  px(ctx, 22, 13, 10, 10, '#fef08a');
  return c;
}

function buildBrokenSword(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 34);
  px(ctx, 6, 26, 16, 5, 'rgba(0,0,0,0.24)');
  px(ctx, 12, 8, 4, 20, '#94a3b8');
  px(ctx, 8, 10, 12, 3, '#b45309');
  px(ctx, 13, 3, 2, 7, '#78350f');
  return c;
}

function buildCoral(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 32);
  px(ctx, 6, 24, 20, 6, 'rgba(0,0,0,0.2)');
  px(ctx, 10, 14, 4, 12, '#f43f5e');
  px(ctx, 18, 12, 4, 14, '#fb7185');
  px(ctx, 14, 8, 4, 18, '#fda4af');
  px(ctx, 7, 10, 4, 6, '#fb7185');
  px(ctx, 21, 9, 4, 6, '#f43f5e');
  return c;
}

function buildThuyDinh(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(104, 96);
  px(ctx, 10, 82, 84, 12, 'rgba(0,0,0,0.28)');
  px(ctx, 14, 70, 76, 14, '#cbd5e1');
  px(ctx, 20, 42, 6, 30, '#0f766e');
  px(ctx, 78, 42, 6, 30, '#0f766e');
  px(ctx, 48, 44, 8, 28, '#115e59');
  px(ctx, 6, 32, 92, 12, '#0ea5e9');
  px(ctx, 16, 20, 72, 13, '#0284c7');
  px(ctx, 30, 10, 44, 11, '#38bdf8');
  px(ctx, 48, 2, 8, 9, '#fde047');
  return c;
}

function buildDivinationTable(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(40, 38);
  px(ctx, 5, 29, 30, 6, 'rgba(0,0,0,0.25)');
  px(ctx, 7, 18, 26, 13, '#1e293b');
  px(ctx, 5, 13, 30, 7, '#334155');
  px(ctx, 14, 14, 12, 4, '#38bdf8');
  px(ctx, 18, 15, 4, 2, '#fde047');
  return c;
}

function buildPlayerFrame(step: number, meditate: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 40);
  px(ctx, 8, 34, 16, 5, 'rgba(0,0,0,0.34)');

  if (meditate) {
    px(ctx, 6, 25, 20, 10, '#e8e2d0');
    px(ctx, 8, 27, 16, 6, '#398f82');
    px(ctx, 10, 15, 12, 13, '#f3eedf');
    px(ctx, 12, 16, 8, 10, '#44a899');
    px(ctx, 10, 21, 12, 2, '#d4af59');
    px(ctx, 11, 6, 10, 10, '#f2cfb0');
    px(ctx, 10, 4, 12, 5, '#1c1d24');
    px(ctx, 13, 1, 6, 4, '#1c1d24');
    px(ctx, 12, 4, 8, 2, '#e5c16a');
    return c;
  }

  const legOffset = step === 1 ? -1 : step === 2 ? 1 : 0;
  px(ctx, 11 + legOffset, 30, 4, 6, '#1e282b');
  px(ctx, 17 - legOffset, 30, 4, 6, '#1e282b');
  px(ctx, 9, 22, 14, 10, '#e8e1ce');
  px(ctx, 11, 22, 10, 9, '#398f82');
  px(ctx, 14, 22, 4, 10, '#f3eedf');
  px(ctx, 9, 13, 14, 10, '#f3eedf');
  px(ctx, 11, 14, 10, 8, '#46a899');
  px(ctx, 9, 21, 14, 2, '#d4af59');
  px(ctx, 14, 21, 4, 4, '#e5c16a');
  px(ctx, 6, 15 + legOffset, 4, 8, '#e8e1ce');
  px(ctx, 22, 15 - legOffset, 4, 8, '#e8e1ce');
  px(ctx, 20, 4, 3, 20, '#85d6c5');
  px(ctx, 22, 2, 3, 5, '#e5c16a');
  px(ctx, 11, 5, 10, 9, '#f2cfb0');
  px(ctx, 13, 9, 2, 2, '#22242a');
  px(ctx, 17, 9, 2, 2, '#22242a');
  px(ctx, 10, 3, 12, 4, '#1b1d24');
  px(ctx, 13, 0, 6, 4, '#1b1d24');
  px(ctx, 12, 3, 8, 2, '#e5c16a');
  px(ctx, 9, 5, 2, 10, '#1b1d24');
  return c;
}

function buildNpcElder(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 42);
  px(ctx, 8, 36, 16, 5, 'rgba(0,0,0,0.34)');
  px(ctx, 8, 22, 16, 15, '#2b3a63');
  px(ctx, 11, 22, 10, 14, '#e6ddca');
  px(ctx, 14, 22, 4, 15, '#d4af59');
  px(ctx, 8, 13, 16, 11, '#314475');
  px(ctx, 6, 15, 4, 9, '#314475');
  px(ctx, 22, 15, 4, 9, '#314475');
  px(ctx, 25, 6, 2, 31, '#6e492b');
  px(ctx, 23, 4, 6, 4, '#6be0c2');
  px(ctx, 11, 5, 10, 9, '#f0cbb0');
  px(ctx, 12, 12, 8, 8, '#ebeef2');
  px(ctx, 13, 20, 6, 4, '#dfe4ea');
  px(ctx, 10, 3, 12, 4, '#dfe4ea');
  px(ctx, 12, 0, 8, 4, '#243154');
  px(ctx, 14, 1, 4, 2, '#e5c16a');
  return c;
}

function buildFlyingSword(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(52, 18);
  px(ctx, 4, 7, 36, 4, '#6be0c2');
  px(ctx, 6, 8, 32, 2, '#e8fff9');
  px(ctx, 0, 8, 5, 2, '#e8fff9');
  px(ctx, 38, 4, 4, 10, '#e5c16a');
  px(ctx, 42, 7, 9, 4, '#b8862e');
  px(ctx, 49, 6, 3, 6, '#e5c16a');
  return c;
}

function buildSnowPine(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 64);
  px(ctx, 14, 54, 16, 7, 'rgba(30,58,100,0.28)');
  px(ctx, 19, 44, 6, 14, '#4e3b2f');
  px(ctx, 6, 36, 32, 12, '#234a54');
  px(ctx, 8, 34, 28, 6, '#e2f1ff');
  px(ctx, 10, 22, 24, 14, '#2c5c68');
  px(ctx, 12, 20, 20, 6, '#eff6ff');
  px(ctx, 14, 10, 16, 12, '#356d7a');
  px(ctx, 16, 8, 12, 5, '#ffffff');
  px(ctx, 19, 3, 6, 6, '#ffffff');
  return c;
}

function buildIcePillarProp(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(38, 62);
  px(ctx, 8, 52, 22, 7, 'rgba(56,189,248,0.32)');
  px(ctx, 11, 16, 16, 40, '#0284c7');
  px(ctx, 13, 12, 12, 42, '#38bdf8');
  px(ctx, 16, 8, 6, 44, '#bae6fd');
  px(ctx, 17, 6, 3, 38, '#ffffff');
  px(ctx, 6, 32, 6, 22, '#0ea5e9');
  px(ctx, 26, 28, 6, 26, '#0ea5e9');
  return c;
}

function buildIceLotus(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(168, 168);
  const cx = 84;
  const cy = 84;
  ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 70, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#bae6fd' : '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#f0f9ff';
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function buildNpcMacPhong(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 42);
  px(ctx, 8, 36, 16, 5, 'rgba(0,0,0,0.34)');
  px(ctx, 9, 22, 14, 14, '#241c24');
  px(ctx, 11, 22, 10, 13, '#7f1d1d');
  px(ctx, 9, 13, 14, 10, '#31232b');
  px(ctx, 11, 14, 10, 8, '#991b1b');
  px(ctx, 9, 21, 14, 2, '#f5d376');
  px(ctx, 6, 15, 4, 8, '#2a1d24');
  px(ctx, 22, 15, 4, 8, '#2a1d24');
  px(ctx, 21, 2, 4, 22, '#cbd5e1');
  px(ctx, 20, 4, 6, 3, '#f5d376');
  px(ctx, 11, 5, 10, 9, '#f0c7a8');
  px(ctx, 13, 9, 2, 2, '#1f1f26');
  px(ctx, 17, 9, 2, 2, '#1f1f26');
  px(ctx, 10, 3, 12, 4, '#1b1d24');
  px(ctx, 13, 0, 6, 4, '#1b1d24');
  px(ctx, 12, 3, 8, 2, '#ef4444');
  return c;
}

function buildNpcBachLien(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 42);
  px(ctx, 8, 36, 16, 5, 'rgba(0,0,0,0.34)');
  px(ctx, 8, 22, 16, 15, '#ecfdf5');
  px(ctx, 10, 22, 12, 14, '#34d399');
  px(ctx, 14, 22, 4, 14, '#fef3c7');
  px(ctx, 9, 13, 14, 10, '#a7f3d0');
  px(ctx, 11, 14, 10, 8, '#f0fdf4');
  px(ctx, 9, 21, 14, 2, '#f472b6');
  px(ctx, 6, 15, 4, 8, '#a7f3d0');
  px(ctx, 22, 15, 4, 8, '#a7f3d0');
  px(ctx, 21, 22, 5, 7, '#f59e0b');
  px(ctx, 22, 20, 3, 2, '#dc2626');
  px(ctx, 11, 5, 10, 9, '#f6d5be');
  px(ctx, 13, 9, 2, 2, '#22242a');
  px(ctx, 17, 9, 2, 2, '#22242a');
  px(ctx, 10, 3, 12, 4, '#241b2b');
  px(ctx, 9, 5, 2, 10, '#241b2b');
  px(ctx, 21, 5, 2, 10, '#241b2b');
  px(ctx, 13, 1, 6, 3, '#f472b6');
  return c;
}

function buildNpcGiamKhao(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 42);
  px(ctx, 7, 36, 18, 5, 'rgba(0,0,0,0.34)');
  px(ctx, 8, 17, 16, 20, '#7f1d1d');
  px(ctx, 10, 18, 12, 17, '#991b1b');
  px(ctx, 13, 18, 6, 17, '#f5d376');
  px(ctx, 14, 21, 4, 14, '#fef3c7');
  px(ctx, 6, 16, 5, 5, '#eab308');
  px(ctx, 21, 16, 5, 5, '#eab308');
  px(ctx, 7, 25, 18, 3, '#fde047');
  px(ctx, 24, 18, 5, 10, '#10b981');
  px(ctx, 25, 19, 3, 2, '#fde047');
  px(ctx, 10, 6, 12, 11, '#f0cda8');
  px(ctx, 9, 4, 14, 4, '#1e293b');
  px(ctx, 12, 0, 8, 5, '#eab308');
  px(ctx, 13, 10, 2, 2, '#0f172a');
  px(ctx, 18, 10, 2, 2, '#0f172a');
  px(ctx, 12, 14, 8, 2, '#334155');
  return c;
}

function buildNpcChuongQuy(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 42);
  px(ctx, 8, 36, 16, 5, 'rgba(0,0,0,0.34)');
  px(ctx, 8, 18, 16, 19, '#1f2937');
  px(ctx, 10, 19, 12, 16, '#b45309');
  px(ctx, 14, 20, 4, 15, '#fde047');
  px(ctx, 9, 13, 14, 8, '#92400e');
  px(ctx, 22, 18, 6, 8, '#eab308');
  px(ctx, 11, 5, 10, 9, '#f0cda8');
  px(ctx, 10, 2, 12, 4, '#d97706');
  px(ctx, 12, 0, 8, 3, '#fde047');
  px(ctx, 13, 9, 2, 2, '#111827');
  px(ctx, 17, 9, 2, 2, '#111827');
  px(ctx, 14, 13, 4, 3, '#475569');
  return c;
}

function buildNpcThietChuy(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(34, 42);
  px(ctx, 7, 36, 20, 5, 'rgba(0,0,0,0.36)');
  px(ctx, 7, 17, 20, 20, '#374151');
  px(ctx, 9, 18, 16, 17, '#7c2d12');
  px(ctx, 11, 21, 12, 12, '#9a3412');
  px(ctx, 4, 15, 5, 10, '#d97706');
  px(ctx, 25, 14, 6, 11, '#78350f');
  // Giant smithing hammer
  px(ctx, 27, 4, 3, 22, '#92400e');
  px(ctx, 24, 2, 9, 6, '#94a3b8');
  px(ctx, 11, 5, 12, 10, '#eab68f');
  px(ctx, 12, 12, 10, 6, '#334155');
  px(ctx, 10, 3, 14, 4, '#7f1d1d');
  return c;
}

function buildNpcThienCo(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 42);
  px(ctx, 8, 36, 16, 5, 'rgba(0,0,0,0.34)');
  px(ctx, 8, 18, 16, 19, '#0f172a');
  px(ctx, 10, 19, 12, 16, '#0284c7');
  px(ctx, 14, 20, 4, 15, '#fde047');
  px(ctx, 23, 8, 2, 28, '#cbd5e1');
  px(ctx, 21, 5, 6, 5, '#38bdf8');
  px(ctx, 11, 5, 10, 9, '#f2cfb0');
  px(ctx, 12, 12, 8, 8, '#f8fafc');
  px(ctx, 10, 2, 12, 4, '#38bdf8');
  return c;
}

function buildPortraitDataUrl(src: HTMLCanvasElement, bgHex: string, borderHex: string): string {
  const [c, ctx] = makeCanvas(56, 56);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 56, 56);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 53, 53);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 4, 0, 24, 26, 4, 4, 48, 52);
  return c.toDataURL('image/png');
}

function buildMountFox(step: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(46, 30);
  const bob = step ? -1 : 0;
  px(ctx, 6, 25, 32, 4, 'rgba(0,0,0,0.28)');
  px(ctx, 0, 8 + bob, 14, 7, '#e2e8f0');
  px(ctx, 2, 5 + bob, 10, 6, '#f8fafc');
  px(ctx, 0, 14 - bob, 12, 6, '#f1f5f9');
  px(ctx, 2, 10 + bob, 3, 3, '#fbcfe8');
  px(ctx, 12, 13 + bob, 20, 10, '#f8fafc');
  px(ctx, 14, 15 + bob, 16, 6, '#ffffff');
  px(ctx, 13 + (step ? 2 : 0), 22, 4, 6, '#cbd5e1');
  px(ctx, 25 - (step ? 2 : 0), 22, 4, 6, '#cbd5e1');
  px(ctx, 28, 6 + bob, 13, 10, '#f8fafc');
  px(ctx, 30, 1 + bob, 4, 6, '#f8fafc');
  px(ctx, 36, 1 + bob, 4, 6, '#f8fafc');
  px(ctx, 31, 3 + bob, 2, 3, '#f472b6');
  px(ctx, 37, 3 + bob, 2, 3, '#f472b6');
  px(ctx, 36, 10 + bob, 2, 2, '#0ea5e9');
  px(ctx, 41, 12 + bob, 4, 3, '#e2e8f0');
  return c;
}

function buildMountCrane(flap: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(56, 36);
  px(ctx, 10, 31, 34, 4, 'rgba(0,0,0,0.22)');
  px(ctx, 16, 16, 22, 9, '#f8fafc');
  px(ctx, 18, 17, 18, 6, '#ffffff');
  px(ctx, 4, 18, 14, 6, '#e2e8f0');
  px(ctx, 0, 20, 7, 3, '#7dd3fc');
  if (flap) {
    px(ctx, 14, 3, 20, 13, '#e0f2fe');
    px(ctx, 16, 5, 16, 9, '#ffffff');
    px(ctx, 12, 2, 6, 4, '#38bdf8');
  } else {
    px(ctx, 14, 21, 22, 10, '#e0f2fe');
    px(ctx, 16, 22, 18, 6, '#ffffff');
    px(ctx, 12, 26, 6, 3, '#38bdf8');
  }
  px(ctx, 36, 10, 5, 9, '#ffffff');
  px(ctx, 39, 6, 9, 6, '#f8fafc');
  px(ctx, 41, 5, 5, 2, '#ef4444');
  px(ctx, 45, 8, 2, 2, '#0f172a');
  px(ctx, 48, 8, 7, 3, '#f59e0b');
  return c;
}

function buildMountGourd(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(52, 28);
  px(ctx, 8, 22, 36, 4, 'rgba(0,0,0,0.28)');
  px(ctx, 6, 10, 22, 12, '#d97706');
  px(ctx, 8, 12, 18, 8, '#fbbf24');
  px(ctx, 26, 13, 6, 6, '#b45309');
  px(ctx, 31, 10, 14, 11, '#d97706');
  px(ctx, 33, 12, 10, 7, '#fde047');
  px(ctx, 45, 14, 5, 3, '#991b1b');
  return c;
}

function buildCompanionSprite(id: CompanionId): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 36);
  px(ctx, 6, 30, 16, 4, 'rgba(0,0,0,0.28)');
  if (id === 'tieu_linh_nhi') {
    px(ctx, 7, 15, 14, 16, '#86efac');
    px(ctx, 9, 16, 10, 14, '#ecfdf5');
    px(ctx, 8, 21, 12, 2, '#f472b6');
    px(ctx, 9, 6, 10, 9, '#f6d5be');
    px(ctx, 8, 3, 12, 4, '#1e293b');
    px(ctx, 11, 1, 6, 3, '#4ade80');
  } else if (id === 'thiet_nguu') {
    px(ctx, 5, 13, 18, 18, '#7c2d12');
    px(ctx, 7, 15, 14, 14, '#c2410c');
    px(ctx, 4, 14, 4, 9, '#f59e0b');
    px(ctx, 20, 14, 4, 9, '#f59e0b');
    px(ctx, 9, 5, 10, 8, '#e2b28a');
    px(ctx, 8, 2, 12, 4, '#1f2937');
  } else {
    px(ctx, 7, 15, 14, 16, '#0284c7');
    px(ctx, 9, 16, 10, 14, '#e0f2fe');
    px(ctx, 20, 4, 3, 18, '#7dd3fc');
    px(ctx, 9, 6, 10, 9, '#f6d5be');
    px(ctx, 8, 3, 12, 5, '#0f172a');
    px(ctx, 12, 1, 4, 3, '#38bdf8');
  }
  return c;
}

function buildPetStage(kind: PetKind, stage: 1 | 2 | 3): HTMLCanvasElement {
  const size = stage === 1 ? 20 : stage === 2 ? 24 : 28;
  const [c, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  if (kind === 'fire_dragon') {
    px(ctx, cx - 6, size - 11, 12, 8, '#dc2626');
    px(ctx, cx - 4, size - 15, 8, 6, '#ef4444');
    px(ctx, cx - 2, size - 13, 4, 3, '#fde047');
    if (stage >= 2) {
      px(ctx, cx - 9, size - 14, 4, 6, '#f97316');
      px(ctx, cx + 5, size - 14, 4, 6, '#f97316');
    }
    if (stage === 3) {
      px(ctx, cx - 4, 2, 8, 4, '#facc15');
    }
  } else if (kind === 'ice_cat') {
    px(ctx, cx - 5, size - 10, 10, 7, '#bae6fd');
    px(ctx, cx - 4, size - 15, 8, 6, '#e0f2fe');
    px(ctx, cx - 4, size - 18, 3, 3, '#38bdf8');
    px(ctx, cx + 1, size - 18, 3, 3, '#38bdf8');
    if (stage >= 2) px(ctx, cx + 4, size - 10, 5, 4, '#7dd3fc');
    if (stage === 3) px(ctx, cx - 3, 2, 6, 3, '#f0f9ff');
  } else {
    px(ctx, cx - 5, size - 12, 10, 7, '#7c3aed');
    px(ctx, cx - 8, size - 14, 5, 5, '#a78bfa');
    px(ctx, cx + 3, size - 14, 5, 5, '#a78bfa');
    px(ctx, cx - 3, size - 17, 6, 5, '#fde047');
    if (stage >= 2) px(ctx, cx - 10, size - 16, 4, 6, '#fde047');
    if (stage === 3) px(ctx, cx - 4, 1, 8, 4, '#fef08a');
  }
  return c;
}

function buildDragonPillar(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(44, 104);
  px(ctx, 6, 94, 32, 8, 'rgba(0,0,0,0.34)');
  px(ctx, 8, 82, 28, 16, '#5f6468');
  px(ctx, 10, 84, 24, 10, '#787f85');
  px(ctx, 6, 78, 32, 6, '#9ba2a8');
  px(ctx, 13, 22, 18, 56, '#6e7378');
  px(ctx, 15, 22, 6, 56, '#8b9298');
  px(ctx, 25, 22, 4, 56, '#4c5054');
  px(ctx, 11, 30, 22, 5, '#d4af37');
  px(ctx, 12, 42, 20, 5, '#0d9488');
  px(ctx, 11, 54, 22, 5, '#d4af37');
  px(ctx, 13, 66, 18, 5, '#0d9488');
  px(ctx, 17, 25, 10, 7, '#fde047');
  px(ctx, 8, 18, 28, 6, '#8a9196');
  px(ctx, 12, 12, 20, 6, '#473322');
  px(ctx, 14, 10, 16, 4, '#d97706');
  px(ctx, 15, 4, 14, 8, '#f97316');
  px(ctx, 18, 1, 8, 9, '#fde047');
  px(ctx, 20, 4, 4, 5, '#fffbeb');
  return c;
}

function buildArenaSpectator(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 38);
  px(ctx, 6, 32, 16, 4, 'rgba(0,0,0,0.28)');
  px(ctx, 7, 17, 14, 16, '#334155');
  px(ctx, 9, 18, 10, 13, '#475569');
  px(ctx, 11, 18, 6, 2, '#e5c16a');
  px(ctx, 9, 7, 10, 10, '#f3d2b3');
  px(ctx, 8, 4, 12, 5, '#1f2937');
  px(ctx, 11, 2, 6, 3, '#1f2937');
  px(ctx, 11, 12, 2, 2, '#111827');
  px(ctx, 15, 12, 2, 2, '#111827');
  return c;
}

export function createSpriteAtlas(): SpriteAtlas {
  const tileTypes: TileType[] = [
    'grass', 'grass_dark', 'grass_mist', 'grass_autumn',
    'stone_path', 'plaza_stone', 'plaza_border',
    'water', 'water_edge', 'bridge', 'dirt', 'altar_stone', 'cliff',
    'snow', 'snow_deep', 'ice', 'snow_path',
    'ruin_stone', 'ruin_dark', 'demon_floor', 'lava_crack', 'tower_floor',
    'sand', 'sand_dune', 'oasis_water', 'oasis_grass',
    'deep_sea', 'shallow_sea', 'coral_sand', 'battle_ground', 'charred_ground',
  ];
  const tiles = {} as Record<TileType, HTMLCanvasElement[]>;
  for (const t of tileTypes) {
    tiles[t] = [buildTile(t, 0), buildTile(t, 1)];
  }

  const props: Record<PropKind, HTMLCanvasElement> = {
    sect_hall: buildSectHall(),
    side_pavilion: buildSidePavilion(),
    sect_gate: buildSectGate(),
    market_stall: buildMarketStall(),
    notice_board: buildNoticeBoard(),
    well: buildWell(),
    lantern: buildLantern(),
    stone_lantern: buildStoneLantern(),
    banner: buildBanner(),
    peach_tree: buildPeachTree(),
    bamboo: buildBamboo(),
    maple_tree: buildMapleTree(),
    pine_tree: buildPineTree(),
    boulder: buildBoulder(),
    flower_wild: buildFlowerWild(),
    alchemy_furnace: buildAlchemyFurnace(),
    stele: buildStele(),
    brazier: buildBrazier(),
    crystal_purple: buildCrystalPurple(),
    blood_altar: buildBloodAltar(),
    snow_pine: buildSnowPine(),
    ice_pillar_prop: buildIcePillarProp(),
    ice_lotus: buildIceLotus(),
    dragon_pillar: buildDragonPillar(),
    arena_spectator: buildArenaSpectator(),
    xianxu_portal: buildXianxuPortal(),
    ancient_chest: buildAncientChest(),
    extract_circle: buildExtractCircle(),
    demon_pillar: buildDemonPillar(),
    demon_throne: buildDemonThrone(),
    tran_yeu_tower: buildTranYeuTower(),
    forge_anvil: buildForgeAnvil(),
    fishing_dock: buildFishingDock(),
    sect_stele: buildSectStele(),
    pet_nest: buildPetNest(),
    oasis_palm: buildOasisPalm(),
    cactus: buildCactus(),
    skeleton_prop: buildSkeletonProp(),
    dead_tree: buildDeadTree(),
    desert_ruin_gate: buildDesertRuinGate(),
    siege_tower: buildSiegeTower(),
    talisman_desk: buildTalismanDesk(),
    shared_vault: buildSharedVault(),
    capture_flag: buildCaptureFlag(),
    broken_sword: buildBrokenSword(),
    coral: buildCoral(),
    thuy_dinh: buildThuyDinh(),
    divination_table: buildDivinationTable(),
  };

  const npcThanhHu = buildNpcElder();
  const npcMacPhong = buildNpcMacPhong();
  const npcBachLien = buildNpcBachLien();
  const npcGiamKhao = buildNpcGiamKhao();
  const npcChuongQuy = buildNpcChuongQuy();
  const npcThietChuy = buildNpcThietChuy();
  const npcThienCo = buildNpcThienCo();

  return {
    tiles,
    props,
    taiji: buildTaijiFormation(),
    playerIdle: buildPlayerFrame(0, false),
    playerWalk1: buildPlayerFrame(1, false),
    playerWalk2: buildPlayerFrame(2, false),
    playerMeditate: buildPlayerFrame(0, true),
    npcThanhHu,
    npcMacPhong,
    npcBachLien,
    npcGiamKhao,
    npcChuongQuy,
    npcThietChuy,
    npcThienCo,
    npcPortraits: {
      thanh_hu: buildPortraitDataUrl(npcThanhHu, '#1a2538', '#e5c16a'),
      mac_phong: buildPortraitDataUrl(npcMacPhong, '#2b191d', '#f59e0b'),
      bach_lien: buildPortraitDataUrl(npcBachLien, '#142a22', '#6be0c2'),
      giam_khao: buildPortraitDataUrl(npcGiamKhao, '#2d1414', '#fde047'),
      chuong_quy: buildPortraitDataUrl(npcChuongQuy, '#2a1f10', '#facc15'),
      thiet_chuy: buildPortraitDataUrl(npcThietChuy, '#2a1612', '#fb923c'),
      thien_co: buildPortraitDataUrl(npcThienCo, '#0f1c2e', '#38bdf8'),
    },
    flyingSword: buildFlyingSword(),
    mountFox: buildMountFox(false),
    mountFoxStep: buildMountFox(true),
    mountCrane: buildMountCrane(false),
    mountCraneFlap: buildMountCrane(true),
    mountGourd: buildMountGourd(),
    companions: {
      tieu_linh_nhi: buildCompanionSprite('tieu_linh_nhi'),
      thiet_nguu: buildCompanionSprite('thiet_nguu'),
      lanh_nguyet: buildCompanionSprite('lanh_nguyet'),
    },
    pets: {
      fire_dragon: [buildPetStage('fire_dragon', 1), buildPetStage('fire_dragon', 2), buildPetStage('fire_dragon', 3)],
      ice_cat: [buildPetStage('ice_cat', 1), buildPetStage('ice_cat', 2), buildPetStage('ice_cat', 3)],
      thunder_bird: [buildPetStage('thunder_bird', 1), buildPetStage('thunder_bird', 2), buildPetStage('thunder_bird', 3)],
    },
  };
}
