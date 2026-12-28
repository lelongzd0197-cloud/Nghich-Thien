import { RARITIES } from './LootSystem';
import { SECTS } from './SectMeridianData';
import { BACK_ACCESSORIES, COMPANIONS, HAIRSTYLES, OUTFITS } from './WorldEventsData';
import { SpriteAtlas } from './sprites';
import {
  ArtifactVisualKind,
  CompanionId,
  EnemyEntity,
  EquipSlot,
  GroundLootDrop,
  HudSnapshot,
  MountId,
  MythicWeaponEffect,
  PetKind,
  WeaponId,
} from './types';

export interface CompanionRuntimeState {
  id: CompanionId;
  x: number;
  y: number;
  facing: number;
  hp: number;
  maxHp: number;
  restingTimer: number;
  actionCd: number;
  bubbleText: string | null;
  bubbleTimer: number;
}

export interface PetRuntimeState {
  kind: PetKind;
  stage: 1 | 2 | 3;
  x: number;
  y: number;
  facing: number;
  skillCd: number;
}

export interface GuardNpcRuntime {
  id: string;
  x: number;
  y: number;
  facing: number;
  atkCd: number;
}

export function drawCustomEnemy(ctx: CanvasRenderingContext2D, animTime: number, e: EnemyEntity): boolean {
  if (e.archetype === 'ruin_guardian') {
    const w = 32;
    const h = 36;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 4, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#312e81';
    ctx.fillRect(e.x - w / 2, e.y - h, w, h);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(e.x - w / 2 + 3, e.y - h + 3, w - 6, h - 8);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(e.x - 14, e.y - h + 6, 6, 8);
      ctx.fillRect(e.x + 8, e.y - h + 6, 6, 8);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(e.x - 7, e.y - h + 12, 4, 4);
      ctx.fillRect(e.x + 3, e.y - h + 12, 4, 4);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(e.x - 4, e.y - h + 21, 8, 6);
    }
    return true;
  }

  if (e.archetype === 'sand_mummy') {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 4, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#d6b67c';
    ctx.fillRect(e.x - 11, e.y - 30, 22, 30);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#a1834b';
      for (let yOff = 4; yOff < 26; yOff += 5) {
        ctx.fillRect(e.x - 11, e.y - 30 + yOff, 22, 2);
      }
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(e.x - 6, e.y - 23, 3, 3);
      ctx.fillRect(e.x + 3, e.y - 23, 3, 3);
    }
    return true;
  }

  if (e.archetype === 'sand_lizard') {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 4, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#c2410c';
    ctx.fillRect(e.x - 15, e.y - 20, 30, 18);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(e.x - 12, e.y - 24, 6, 4);
      ctx.fillRect(e.x - 2, e.y - 25, 6, 5);
      ctx.fillRect(e.x + 7, e.y - 23, 5, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(e.x + (e.facing >= 0 ? 7 : -11), e.y - 16, 4, 3);
    }
    return true;
  }

  if (e.archetype === 'scorpion_boss') {
    if ((e.burrowTimer ?? 0) > 0) {
      // Burrowed sand mound tracking player
      const pulse = Math.sin(animTime * 12) * 3;
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, 26 + pulse, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.stroke();
      return true;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 6, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Carapace
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#92400e';
    ctx.fillRect(e.x - 22, e.y - 26, 44, 24);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(e.x - 18, e.y - 23, 36, 16);
      // Giant twin pincers
      const clench = Math.sin(animTime * 6) * 3;
      ctx.fillStyle = '#b45309';
      ctx.fillRect(e.x - 32, e.y - 18 + clench, 12, 12);
      ctx.fillRect(e.x + 20, e.y - 18 - clench, 12, 12);
      // Segmented scorpion tail curving up with toxic purple stinger
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(animTime * 5 + i * 0.5) * 3;
        ctx.fillStyle = i % 2 === 0 ? '#78350f' : '#b45309';
        ctx.fillRect(e.x - 5 + sway, e.y - 34 - i * 8, 10, 8);
      }
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(e.x - 4, e.y - 66, 8, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(e.x - 8, e.y - 16, 4, 4);
      ctx.fillRect(e.x + 4, e.y - 16, 4, 4);
    }
    return true;
  }

  if (e.archetype === 'fire_demon_boss') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 6, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#450a0a';
    ctx.fillRect(e.x - 20, e.y - 48, 40, 46);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(e.x - 16, e.y - 44, 32, 36);
      // Magma core + horns
      ctx.fillStyle = '#f97316';
      ctx.fillRect(e.x - 8, e.y - 26, 16, 12);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(e.x - 22, e.y - 58, 7, 14);
      ctx.fillRect(e.x + 15, e.y - 58, 7, 14);
      ctx.fillRect(e.x - 9, e.y - 38, 5, 4);
      ctx.fillRect(e.x + 4, e.y - 38, 5, 4);
      // Blazing greatsword
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(e.x + (e.facing >= 0 ? 18 : -24), e.y - 52, 6, 38);
    }
    return true;
  }

  if (e.archetype === 'ma_de_boss' || e.archetype === 'ma_de_clone') {
    const isPhase2 = e.bossPhase === 2;
    const isCutscene = (e.phaseCutsceneTimer ?? 0) > 0;
    const hover = Math.sin(animTime * 4) * 3;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 6, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(e.x, e.y + hover);
    if (e.archetype === 'ma_de_clone') ctx.globalAlpha = 0.72;

    // Phase 2 demonic wings
    if (isPhase2) {
      const wingSpread = 28 + Math.sin(animTime * 6) * 4;
      ctx.fillStyle = '#4c0519';
      ctx.fillRect(-wingSpread - 12, -46, wingSpread, 22);
      ctx.fillRect(12, -46, wingSpread, 22);
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(-wingSpread - 10, -44, wingSpread - 4, 4);
      ctx.fillRect(14, -44, wingSpread - 4, 4);
    }

    // Body
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#1e1b4b';
    ctx.fillRect(-16, -46, 32, 42);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = isPhase2 ? '#9f1239' : '#581c87';
      ctx.fillRect(-12, -40, 24, 32);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-9, -56, 18, 14);
      // Demon Emperor Crown
      ctx.fillStyle = isPhase2 ? '#fb7185' : '#c084fc';
      ctx.fillRect(-12, -64, 5, 10);
      ctx.fillRect(7, -64, 5, 10);
      ctx.fillRect(-3, -66, 6, 10);
      // Glowing eyes
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(-6, -51, 4, 3);
      ctx.fillRect(2, -51, 4, 3);
    }

    if (isCutscene) {
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -26, 46 + Math.sin(animTime * 14) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  if (e.archetype === 'sea_serpent') {
    const sway = Math.sin(animTime * 6 + e.x * 0.05) * 4;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 4, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#0284c7';
    ctx.fillRect(e.x - 14 + sway, e.y - 16, 28, 12);
    ctx.fillRect(e.x - 8, e.y - 28, 14, 14);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(e.x - 10 + sway, e.y - 14, 20, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(e.x + (e.facing >= 0 ? 1 : -5), e.y - 25, 4, 3);
    }
    return true;
  }

  if (e.id === 'guild_boss_huyen_vu') {
    const hover = Math.sin(animTime * 3.5) * 2.5;
    const sway = Math.sin(animTime * 5) * 6;
    // Shadow & dark aura ring
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 10, 48, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(239,68,68,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 8, 52, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Legs
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#0f172a';
    ctx.fillRect(e.x - 36, e.y - 4, 14, 14);
    ctx.fillRect(e.x + 22, e.y - 4, 14, 14);
    // Giant obsidian-jade shell
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#0f172a';
    ctx.fillRect(e.x - 38, e.y - 42 + hover, 76, 40);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#115e59';
      ctx.fillRect(e.x - 32, e.y - 38 + hover, 64, 30);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(e.x - 16, e.y - 32 + hover, 14, 10);
      ctx.fillRect(e.x + 4, e.y - 32 + hover, 14, 10);
      ctx.fillRect(e.x - 6, e.y - 20 + hover, 12, 8);
      // Shell spikes
      ctx.fillStyle = '#334155';
      ctx.fillRect(e.x - 22, e.y - 46 + hover, 8, 6);
      ctx.fillRect(e.x - 4, e.y - 48 + hover, 8, 8);
      ctx.fillRect(e.x + 14, e.y - 46 + hover, 8, 6);
      // Tortoise head
      const hx = e.facing >= 0 ? e.x + 34 : e.x - 54;
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(hx, e.y - 24 + hover, 20, 16);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(e.facing >= 0 ? hx + 14 : hx + 3, e.y - 20 + hover, 4, 4);
      // Coiling Fire Serpent on back
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(e.x - 14 + sway * 0.5, e.y - 60 + hover, 10, 22);
      ctx.fillRect(e.x - 6 + sway, e.y - 74 + hover, 16, 16);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(e.x - 2 + sway, e.y - 70 + hover, 8, 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(e.x + 4 + sway, e.y - 69 + hover, 4, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(e.x + 10 + sway, e.y - 65 + hover, 8, 3);
    }
    return true;
  }

  if (e.archetype === 'turtle_beast') {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 5, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#115e59';
    ctx.fillRect(e.x - 18, e.y - 24, 36, 22);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(e.x - 14, e.y - 21, 28, 14);
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(e.x + (e.facing >= 0 ? 16 : -24), e.y - 16, 10, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(e.x + (e.facing >= 0 ? 22 : -22), e.y - 13, 3, 3);
    }
    return true;
  }

  if (e.archetype === 'dong_hai_giao_vuong') {
    const hover = Math.sin(animTime * 4) * 3;
    ctx.fillStyle = 'rgba(14,165,233,0.35)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 6, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(e.x, e.y + hover);
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#0369a1';
    ctx.fillRect(-18, -50, 36, 46);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-14, -44, 28, 34);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-14, -62, 5, 14);
      ctx.fillRect(9, -62, 5, 14);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-7, -42, 4, 4);
      ctx.fillRect(3, -42, 4, 4);
      // Trident
      ctx.fillStyle = '#facc15';
      ctx.fillRect(20, -64, 4, 58);
      ctx.fillRect(15, -66, 14, 4);
      ctx.fillRect(15, -72, 3, 7);
      ctx.fillRect(26, -72, 3, 7);
    }
    ctx.restore();
    return true;
  }

  if (e.archetype === 'battlefield_boss') {
    ctx.fillStyle = 'rgba(234,179,8,0.28)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 6, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#7f1d1d';
    ctx.fillRect(e.x - 18, e.y - 48, 36, 46);
    if (e.hitFlash <= 0) {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(e.x - 14, e.y - 44, 28, 34);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(e.x - 10, e.y - 58, 20, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(e.x - 3, e.y - 66, 6, 9);
      ctx.fillRect(e.x - 24, e.y - 46, 5, 36);
    }
    return true;
  }

  return false;
}

export function drawCosmeticPlayer(
  ctx: CanvasRenderingContext2D,
  animTime: number,
  atlas: SpriteAtlas,
  params: {
    px: number;
    py: number;
    hoverY: number;
    facing: number;
    hitFlash: number;
    isMeditating: boolean;
    isTribulation: boolean;
    isFlying: boolean;
    activeMount: MountId;
    walkDist: number;
    isMoving: boolean;
    weapon: WeaponId;
    realmIndex: number;
    phenomenonActive: boolean;
    outfitId: string;
    backAccId: string;
    hairId: string;
    artifactKind?: ArtifactVisualKind;
    mythicEffect?: MythicWeaponEffect;
    kimCuongActive?: boolean;
    huyetMachActive?: boolean;
  }
) {
  const {
    px,
    py,
    hoverY,
    facing,
    hitFlash,
    isMeditating,
    isTribulation,
    isFlying,
    activeMount,
    walkDist,
    isMoving,
    weapon,
    realmIndex,
    phenomenonActive,
    outfitId,
    backAccId,
    hairId,
    artifactKind,
    mythicEffect,
    kimCuongActive,
    huyetMachActive,
  } = params;

  // Huyết Mạch Thức Tỉnh (Ancient God Silhouette behind player)
  if (huyetMachActive) {
    ctx.save();
    ctx.translate(px, py - 24 + hoverY);
    ctx.globalAlpha = 0.42 + Math.sin(animTime * 8) * 0.1;
    ctx.fillStyle = '#10b981';
    ctx.fillRect(-24, -42, 48, 56);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(-14, -58, 28, 18);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-8, -51, 4, 4);
    ctx.fillRect(4, -51, 4, 4);
    ctx.restore();
  }

  // Aura ring at feet for Realm 2+
  if (realmIndex >= 1 || phenomenonActive) {
    ctx.save();
    ctx.translate(px, py + 2);
    ctx.rotate(animTime * 1.4);
    ctx.strokeStyle = realmIndex >= 9 ? 'rgba(253,224,71,0.88)' : realmIndex >= 3 ? 'rgba(253,224,71,0.7)' : 'rgba(107,224,194,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (kimCuongActive) {
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py - 18 + hoverY, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (isTribulation || isMeditating) {
    ctx.save();
    ctx.translate(px, py + 2);
    ctx.rotate(-animTime * (isTribulation ? 2.6 : 0.8));
    ctx.strokeStyle = isTribulation ? '#c084fc' : '#6be0c2';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, isTribulation ? 46 : 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Mount or Flying Sword underneath player
  if (isFlying) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(px, py + 2, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(atlas.flyingSword, Math.floor(px - 26), Math.floor(py - 8 + hoverY));
  } else if (activeMount === 'fox') {
    const moving = Math.floor(walkDist / 14) % 2 === 1;
    const spr = moving ? atlas.mountFoxStep : atlas.mountFox;
    ctx.save();
    ctx.translate(Math.floor(px), Math.floor(py));
    ctx.scale(facing, 1);
    ctx.drawImage(spr, -23, -24);
    ctx.restore();
  } else if (activeMount === 'crane') {
    const flap = Math.floor(animTime * 6) % 2 === 0;
    const spr = flap ? atlas.mountCraneFlap : atlas.mountCrane;
    ctx.save();
    ctx.translate(Math.floor(px), Math.floor(py - 6));
    ctx.scale(facing, 1);
    ctx.drawImage(spr, -28, -22);
    ctx.restore();
  } else if (activeMount === 'golden_gourd') {
    ctx.save();
    ctx.translate(Math.floor(px), Math.floor(py - 2 + Math.sin(animTime * 5) * 2));
    ctx.scale(facing, 1);
    ctx.drawImage(atlas.mountGourd, -22, -20);
    ctx.restore();
  }

  const step = isFlying ? 0 : (Math.floor(walkDist / 16) % 2) + (isMoving ? 1 : 0);
  const sprite =
    isMeditating || isTribulation
      ? atlas.playerMeditate
      : step === 1
        ? atlas.playerWalk1
        : step === 2
          ? atlas.playerWalk2
          : atlas.playerIdle;

  const outfit = OUTFITS.find((o) => o.id === outfitId) ?? OUTFITS[0];
  const backAcc = BACK_ACCESSORIES.find((b) => b.id === backAccId) ?? BACK_ACCESSORIES[0];
  const hair = HAIRSTYLES.find((h) => h.id === hairId) ?? HAIRSTYLES[0];

  ctx.save();
  ctx.translate(Math.floor(px), Math.floor(py + hoverY));
  const scaleFactor = kimCuongActive ? 1.28 : 1;
  ctx.scale(facing * scaleFactor, scaleFactor);
  if (hitFlash > 0) ctx.globalAlpha = 0.72;

  // Back accessory behind player sprite
  if (backAcc.id === 'sword_sheath') {
    ctx.fillStyle = backAcc.primaryColor;
    ctx.fillRect(-13, -34, 4, 24);
    ctx.fillStyle = backAcc.secondaryColor;
    ctx.fillRect(-14, -37, 6, 4);
  } else if (backAcc.id === 'golden_halo') {
    ctx.strokeStyle = backAcc.primaryColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -24, 17, 0, Math.PI * 2);
    ctx.stroke();
  } else if (backAcc.id === 'demon_wings') {
    const flap = Math.sin(animTime * 7) * 3;
    ctx.fillStyle = backAcc.primaryColor;
    ctx.fillRect(-20, -30 + flap, 12, 13);
    ctx.fillRect(-24, -27 + flap, 5, 8);
    ctx.fillStyle = backAcc.secondaryColor;
    ctx.fillRect(-18, -28 + flap, 8, 3);
  }

  ctx.drawImage(sprite, -16, -38);

  if (kimCuongActive) {
    ctx.fillStyle = 'rgba(217, 119, 6, 0.35)';
    ctx.fillRect(-10, -34, 20, 32);
  }

  // Outfit robe recolor overlay
  if (outfit.id !== 'thanh_van') {
    ctx.fillStyle = outfit.primaryColor;
    ctx.fillRect(-7, -23, 14, 16);
    ctx.fillStyle = outfit.secondaryColor;
    ctx.fillRect(-7, -14, 14, 3);
    ctx.fillRect(-2, -23, 4, 12);
  }

  // Hairstyle overlay
  if (hair.id !== 'topknot') {
    ctx.fillStyle = hair.primaryColor;
    ctx.fillRect(-6, -37, 12, 5);
    ctx.fillRect(-7, -33, 3, 11);
    ctx.fillStyle = hair.secondaryColor;
    ctx.fillRect(-3, -40, 6, 4);
  }

  // Weapon sprite + Mythic weapon aura
  if (!isMeditating && !isTribulation) {
    if (mythicEffect) {
      ctx.fillStyle =
        mythicEffect === 'sword_beam' || mythicEffect === 'thunder_aoe_quyen'
          ? 'rgba(250,204,21,0.42)'
          : mythicEffect === 'frost_aoe' || mythicEffect === 'jade_whirl_quat'
            ? 'rgba(56,189,248,0.42)'
            : 'rgba(251,146,60,0.42)';
      ctx.fillRect(6, -40, 11, 28);
    }
    if (weapon === 'kiem') {
      ctx.fillStyle = '#b8862e';
      ctx.fillRect(10, -16, 3, 6);
      ctx.fillStyle = '#e5c16a';
      ctx.fillRect(7, -18, 9, 2);
      ctx.fillStyle = mythicEffect === 'sword_beam' ? '#fde047' : '#6be0c2';
      ctx.fillRect(10, -34, 3, 16);
      ctx.fillStyle = '#e8fff9';
      ctx.fillRect(11, -33, 1, 14);
    } else if (weapon === 'truong') {
      ctx.fillStyle = '#6f4320';
      ctx.fillRect(9, -32, 3, 28);
      ctx.fillStyle = mythicEffect === 'frost_aoe' ? '#38bdf8' : '#a78bfa';
      ctx.fillRect(6, -38, 9, 8);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(9, -36, 3, 3);
    } else if (weapon === 'cung') {
      ctx.fillStyle = mythicEffect === 'tri_fire_arrow' ? '#ef4444' : '#d99a3c';
      ctx.fillRect(10, -28, 3, 18);
      ctx.fillRect(8, -26, 2, 3);
      ctx.fillRect(8, -13, 2, 3);
      ctx.fillStyle = '#f3ead2';
      ctx.fillRect(7, -26, 1, 16);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(6, -19, 8, 2);
    } else if (weapon === 'dao') {
      ctx.fillStyle = '#b8862e';
      ctx.fillRect(10, -16, 3, 7);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(9, -34, 5, 16);
      ctx.fillRect(12, -37, 4, 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(8, -18, 8, 2);
    } else if (weapon === 'quyen') {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(8, -19, 7, 7);
      ctx.fillRect(-13, -18, 5, 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(9, -18, 4, 3);
    } else if (weapon === 'quat') {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(10, -20, 3, 6);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(6, -28, 12, 8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(8, -26, 8, 2);
    }
  }
  ctx.restore();

  // Orbiting equipped Artifact (Pháp Bảo)
  if (artifactKind) {
    const a = animTime * 2.5;
    const ax = px + Math.cos(a) * 28;
    const ay = py - 24 + hoverY + Math.sin(a * 1.4) * 7;
    if (artifactKind === 'taiji') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(ax, ay, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ax, ay, 6, 0, Math.PI);
      ctx.fill();
    } else if (artifactKind === 'lotus_lamp') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(ax - 5, ay - 5, 10, 8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(ax - 2, ay - 8, 4, 4);
    } else if (artifactKind === 'ice_orb' || artifactKind === 'sea_pearl') {
      ctx.fillStyle = artifactKind === 'sea_pearl' ? '#0ea5e9' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(ax, ay, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = artifactKind === 'sea_pearl' ? '#fde047' : '#e0f2fe';
      ctx.fillRect(ax - 2, ay - 2, 3, 3);
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(ax - 4, ay - 6, 8, 12);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(ax - 2, ay - 9, 4, 3);
    }
  }
}

export function drawCompanionSprite(
  ctx: CanvasRenderingContext2D,
  animTime: number,
  atlas: SpriteAtlas,
  comp: CompanionRuntimeState
) {
  const def = COMPANIONS[comp.id];
  const bob = Math.sin(animTime * 3.5) * 2;
  ctx.save();
  ctx.translate(Math.floor(comp.x), Math.floor(comp.y + bob));
  if (comp.restingTimer > 0) ctx.globalAlpha = 0.45;
  ctx.scale(comp.facing, 1);
  ctx.drawImage(atlas.companions[comp.id], -14, -34);
  ctx.restore();

  // Name & HP bar
  const barW = 32;
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(comp.x - barW / 2, comp.y - 40, barW, 3);
  ctx.fillStyle = comp.restingTimer > 0 ? '#94a3b8' : def.accent;
  ctx.fillRect(comp.x - barW / 2, comp.y - 40, Math.round(barW * Math.max(0, comp.hp / Math.max(1, comp.maxHp))), 3);

  ctx.textAlign = 'center';
  ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.lineWidth = 2.5;
  const label = comp.restingTimer > 0 ? `${def.name} (Tĩnh Dưỡng ${Math.ceil(comp.restingTimer)}s)` : def.name;
  ctx.strokeText(label, comp.x, comp.y - 44);
  ctx.fillStyle = def.accent;
  ctx.fillText(label, comp.x, comp.y - 44);

  if (comp.bubbleText && comp.bubbleTimer > 0) {
    ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
    const tw = Math.min(180, ctx.measureText(comp.bubbleText).width + 12);
    ctx.fillStyle = 'rgba(16, 22, 20, 0.9)';
    ctx.fillRect(comp.x - tw / 2, comp.y - 68, tw, 16);
    ctx.strokeStyle = def.accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(comp.x - tw / 2, comp.y - 68, tw, 16);
    ctx.fillStyle = '#f7eed6';
    ctx.fillText(comp.bubbleText, comp.x, comp.y - 57);
  }
}

export function drawPetSprite(ctx: CanvasRenderingContext2D, animTime: number, atlas: SpriteAtlas, pet: PetRuntimeState) {
  const spr = atlas.pets[pet.kind][pet.stage - 1];
  const bob = Math.sin(animTime * 5.2) * 3;
  ctx.save();
  ctx.translate(Math.floor(pet.x), Math.floor(pet.y - 8 + bob));
  ctx.scale(pet.facing, 1);
  ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
  ctx.restore();
}

export function drawGroundLootDrop(ctx: CanvasRenderingContext2D, animTime: number, drop: GroundLootDrop) {
  const rar = RARITIES[drop.rarity];
  const bob = Math.sin(animTime * 4 + drop.x * 0.1) * 2.5;

  // Rarity loot beam (zero shadowBlur!)
  if (rar.beamTier >= 1) {
    const beamH = rar.beamTier === 3 ? 84 : rar.beamTier === 2 ? 64 : 42;
    const beamW = rar.beamTier === 3 ? 12 : rar.beamTier === 2 ? 9 : 6;
    ctx.save();
    ctx.globalAlpha = rar.beamTier === 3 ? 0.52 + Math.sin(animTime * 8) * 0.15 : 0.42;
    ctx.fillStyle = rar.color;
    ctx.fillRect(drop.x - beamW / 2, drop.y - beamH, beamW, beamH);
    if (rar.beamTier >= 2) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(drop.x - 1, drop.y - beamH, 2, beamH);
    }
    ctx.restore();
  }

  // Ground chest/orb pixel icon
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(drop.x, drop.y + 3, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rar.border;
  ctx.fillRect(drop.x - 7, drop.y - 10 + bob, 14, 11);
  ctx.fillStyle = rar.color;
  ctx.fillRect(drop.x - 5, drop.y - 8 + bob, 10, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(drop.x - 2, drop.y - 6 + bob, 4, 3);
}

export function exportCultivatorCardPngCanvas(hud: HudSnapshot) {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 720;
  const ctx = c.getContext('2d');
  if (!ctx) return;

  // Deep Jade Ink & Gold Xianxia backdrop
  const grad = ctx.createLinearGradient(0, 0, 1280, 720);
  grad.addColorStop(0, '#0d1714');
  grad.addColorStop(0.5, '#13221d');
  grad.addColorStop(1, '#1a150c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Decorative gold frame
  ctx.strokeStyle = '#caa962';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 1232, 672);
  ctx.strokeStyle = 'rgba(202, 169, 98, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, 1208, 648);

  // Header
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('NGHỊCH THIÊN · ĐẠO BẢNG TU TIÊN', 64, 96);

  const sectInfo = SECTS[hud.sectPath ?? 'chinh_dao'];
  ctx.fillStyle = sectInfo.primaryColor;
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText(`MÔN PHÁI: ${sectInfo.name.toUpperCase()} (${hud.sectRankName})`, 64, 134);

  // Character block
  ctx.fillStyle = '#111916';
  ctx.fillRect(64, 168, 560, 260);
  ctx.strokeStyle = sectInfo.primaryColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 168, 560, 260);

  // Sect Emblem Badge top-right of Character Card
  ctx.fillStyle = sectInfo.primaryColor;
  ctx.fillRect(516, 186, 86, 32);
  ctx.fillStyle = '#090d0b';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(sectInfo.badgeText, 534, 208);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(hud.equippedTitle ? `[${hud.equippedTitle}]` : hud.arenaChampion ? '[Quán Quân Võ Đài]' : `[${sectInfo.title}]`, 92, 208);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(hud.playerName, 92, 256);

  ctx.fillStyle = '#6be0c2';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`${hud.realmName}${hud.ascensionLevel > 0 ? ` · Tiên Ấn +${hud.ascensionLevel}` : ''}`, 92, 298);

  ctx.fillStyle = '#e8dcc0';
  ctx.font = '18px monospace';
  ctx.fillText(`HP: ${hud.maxHp}   MP: ${hud.maxMp}   ATK: ${hud.atk}   DEF: ${hud.def}`, 92, 346);
  ctx.fillText(`Chí mạng: ${hud.critChancePct}%   Sát thương CM: ${hud.critDmgPct}%   Hút máu: ${hud.lifestealPct}%`, 92, 380);
  ctx.fillText(`Hạ yêu: ${hud.totalKills}   Thành tựu: ${hud.achievements.claimed.length}/8   Tháp cao nhất: Tầng ${hud.towerBestFloor}`, 92, 412);

  // Equipped Gear Panel
  ctx.fillStyle = '#111916';
  ctx.fillRect(656, 168, 560, 260);
  ctx.strokeStyle = '#caa962';
  ctx.strokeRect(656, 168, 560, 260);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('TRANG BỊ & PHÁP BẢO', 684, 210);

  const slots: Array<[EquipSlot, string]> = [
    ['weapon', 'Binh Khí'],
    ['robe', 'Đạo Bào'],
    ['jade', 'Ngọc Bội'],
    ['artifact', 'Pháp Bảo'],
  ];
  slots.forEach(([slot, label], i) => {
    const item = hud.equippedGear[slot];
    const y = 252 + i * 42;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px sans-serif';
    ctx.fillText(`${label}:`, 684, y);
    ctx.fillStyle = item ? RARITIES[item.rarity].color : '#64748b';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(item ? `${item.name} (+${item.enhanceLevel}) [${RARITIES[item.rarity].name}]` : 'Chưa trang bị', 790, y);
  });

  // Companion, Pet, Footer Stamp
  ctx.fillStyle = '#111916';
  ctx.fillRect(64, 456, 1152, 180);
  ctx.strokeStyle = '#5e4d2c';
  ctx.strokeRect(64, 456, 1152, 180);

  const compName = hud.companion.activeId ? COMPANIONS[hud.companion.activeId].name : 'Chưa xuất chiến';
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '20px sans-serif';
  ctx.fillText(`Đồng hành xuất chiến: ${compName}`, 92, 504);
  ctx.fillText(`Đồ giám hoàn thành: ${hud.codex.completionPct}%   ·   Linh Thạch: ${hud.inventory.spiritStones}`, 92, 544);
  ctx.fillText(`Chiến tích Boss Rush Top 1: ${hud.bossRushTop5[0] ? `${hud.bossRushTop5[0].timeSec.toFixed(2)}s (${hud.bossRushTop5[0].grade})` : 'Chưa có'}`, 92, 584);

  // Red seal stamp
  ctx.fillStyle = '#a8231a';
  ctx.fillRect(1080, 494, 92, 92);
  ctx.strokeStyle = '#f8d7b0';
  ctx.lineWidth = 3;
  ctx.strokeRect(1080, 494, 92, 92);
  ctx.fillStyle = '#fff2dc';
  ctx.font = 'bold 28px serif';
  ctx.fillText('仙道', 1096, 534);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('NGHỊCH', 1090, 560);
  ctx.fillText('THIÊN', 1096, 580);

  try {
    const url = c.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nghich-thien-card.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    // ignore download errors in restricted headless contexts
  }
}
