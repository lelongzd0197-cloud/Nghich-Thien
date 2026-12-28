import { useEffect, useRef, useState } from 'react';
import { WEAPONS } from '../game/data';
import { SECTS } from '../game/SectMeridianData';
import { HudSnapshot } from '../game/types';
import { Bot, Hand, RotateCw, ScrollText, Sparkles, Swords, Users, X, Zap } from 'lucide-react';
import { PillIcon, SkillIcon } from './Icons';

interface MobileControlsProps {
  hud: HudSnapshot;
  modalOpen: boolean;
  onVirtualMove: (vx: number, vy: number) => void;
  onBasicAttack: () => void;
  onUseSkill: (slot: 0 | 1 | 2 | 3) => void;
  onInteract: () => void;
  onUsePill: () => void;
  onToggleCompanion: () => void;
  onComboSkill: () => void;
  onSpaceAction: () => void;
  onSectSkill: () => void;
  onToggleAutoBattle: () => void;
  onActivateFormation: () => void;
  onActivateTalisman: () => void;
}

export function MobileControls({
  hud,
  modalOpen,
  onVirtualMove,
  onBasicAttack,
  onUseSkill,
  onInteract,
  onUsePill,
  onToggleCompanion,
  onComboSkill,
  onSpaceAction,
  onSectSkill,
  onToggleAutoBattle,
  onActivateFormation,
  onActivateTalisman,
}: MobileControlsProps) {
  const [autoTouch, setAutoTouch] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [portraitDismissed, setPortraitDismissed] = useState(false);

  const stickRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [thumbOffset, setThumbOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const checkViewport = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
      const small = window.innerWidth < 900;
      setAutoTouch(coarse || small);
      setIsPortrait(window.innerHeight > window.innerWidth && window.innerWidth < 760);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  const enabled =
    hud.phase === 'playing' &&
    !modalOpen &&
    !hud.dialogue &&
    !hud.photoMode &&
    (hud.mobileMode === 'on' || (hud.mobileMode === 'auto' && autoTouch));

  useEffect(() => {
    if (!enabled) {
      activePointerId.current = null;
      setThumbOffset({ x: 0, y: 0 });
      onVirtualMove(0, 0);
    }
  }, [enabled, onVirtualMove]);

  if (!enabled) return null;

  const weaponDef = WEAPONS[hud.weapon];
  const sectDef = SECTS[hud.sectPath ?? 'chinh_dao'];
  const maxStickRadius = 42;

  const updateStick = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxStickRadius) {
      dx = (dx / dist) * maxStickRadius;
      dy = (dy / dist) * maxStickRadius;
    }
    setThumbOffset({ x: dx, y: dy });
    onVirtualMove(dx / maxStickRadius, dy / maxStickRadius);
  };

  return (
    <div
      className="fixed inset-0 z-25 pointer-events-none select-none"
      style={{ touchAction: 'none', userSelect: 'none' }}
      data-testid="mobile-controls"
    >
      {/* Portrait Orientation Suggestion Banner */}
      {isPortrait && !portraitDismissed && (
        <div className="fixed top-[182px] left-1/2 -translate-x-1/2 z-40 pointer-events-auto flex items-center gap-2 px-3 py-1.5 bg-[#1a1510]/95 border border-[#e5c16a] text-[11px] text-[#fde68a] shadow-lg max-w-[92vw]">
          <RotateCw className="w-3.5 h-3.5 shrink-0" />
          <span>Xoay ngang màn hình để trải nghiệm Tu Tiên trọn vẹn hơn</span>
          <button
            type="button"
            aria-label="Ẩn gợi ý xoay ngang"
            onClick={() => setPortraitDismissed(true)}
            className="text-[#c9b996] hover:text-white cursor-pointer ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* LEFT VIRTUAL JOYSTICK */}
      <div
        ref={stickRef}
        data-testid="mobile-joystick"
        onPointerDown={(e) => {
          e.preventDefault();
          activePointerId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          activePointerId.current = null;
          setThumbOffset({ x: 0, y: 0 });
          onVirtualMove(0, 0);
        }}
        onPointerCancel={() => {
          activePointerId.current = null;
          setThumbOffset({ x: 0, y: 0 });
          onVirtualMove(0, 0);
        }}
        className="fixed bottom-6 left-3 sm:bottom-16 sm:left-5 w-[100px] h-[100px] sm:w-[112px] sm:h-[112px] rounded-full bg-[#0e1512]/60 border-2 border-[#c8a252]/65 pointer-events-auto flex items-center justify-center"
        style={{ touchAction: 'none' }}
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#c8a252]/30 pointer-events-none" />
        <div
          className="absolute w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#e5c16a]/85 border-2 border-[#fff3bf] shadow-md pointer-events-none"
          style={{
            transform: `translate(${thumbOffset.x}px, ${thumbOffset.y}px)`,
          }}
        />
      </div>

      {/* RIGHT COMBAT CLUSTER */}
      <div className="fixed bottom-6 right-2.5 sm:bottom-16 sm:right-4 max-w-[calc(100vw-124px)] pointer-events-auto flex flex-col items-end gap-1.5 sm:gap-2" style={{ touchAction: 'none' }}>
        {/* Contextual Action Strip */}
        <div className="flex flex-wrap justify-end items-center gap-1 sm:gap-1.5">
          {(hud.isTribulation || hud.fishing?.phase === 'reeling') && (
            <button
              type="button"
              onClick={onSpaceAction}
              className="px-3 py-2 rounded-full bg-[#facc15] text-[#14110b] font-bold text-xs border-2 border-white shadow-lg animate-pulse cursor-pointer"
            >
              {hud.isTribulation ? 'Chống Sét!' : 'Kéo Cần!'}
            </button>
          )}
          {hud.interactHint && (
            <button
              type="button"
              aria-label="Tương tác"
              onClick={onInteract}
              className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-full bg-[#1d443d] border-2 border-[#6be0c2] text-[#e8fff9] text-xs font-bold flex items-center gap-1 shadow-lg cursor-pointer"
            >
              <Hand className="w-3.5 h-3.5" />
              <span>E</span>
            </button>
          )}
          <button
            type="button"
            aria-label="Uống Đan Dược"
            onClick={onUsePill}
            className="w-9 h-9 rounded-full bg-[#141c19]/90 border border-[#caa962] flex flex-col items-center justify-center text-[#fde68a] cursor-pointer"
          >
            <PillIcon className="w-3.5 h-3.5" />
            <span className="text-[8px] font-mono leading-none">{hud.inventory.healPills}</span>
          </button>
          <button
            type="button"
            aria-label="Tự động chiến đấu"
            onClick={onToggleAutoBattle}
            className={`h-9 px-2 rounded-full border text-[9px] font-bold flex items-center gap-0.5 cursor-pointer ${
              hud.autoBattle ? 'bg-[#166534] border-[#4ade80] text-white' : 'bg-[#141c19]/90 border-[#7c6638] text-[#d8ccb0]'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AUTO</span>
          </button>
          <button
            type="button"
            aria-label="Triệu hồi Đồng Hành"
            onClick={onToggleCompanion}
            className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer ${
              hud.companion.activeId ? 'bg-[#1b3a34] border-[#6be0c2] text-[#e8fff9]' : 'bg-[#141c19]/90 border-[#7c6638] text-[#d8ccb0]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* v1.0 Quick Strip: Sect [X], Formation [N], Talisman [Y], Combo [V] */}
        <div className="flex flex-wrap justify-end items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            aria-label="Tuyệt kỹ Môn Phái"
            onClick={onSectSkill}
            disabled={hud.sectSkillCooldown > 0}
            className="relative h-8 sm:h-9 px-2 sm:px-2.5 rounded-full border text-[9px] sm:text-[9.5px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-55"
            style={{ backgroundColor: '#141c19', borderColor: sectDef.primaryColor, color: sectDef.primaryColor }}
          >
            <span>Môn Phái</span>
            {hud.sectSkillCooldown > 0 && (
              <span className="font-mono text-white">{Math.ceil(hud.sectSkillCooldown)}</span>
            )}
          </button>
          <button
            type="button"
            aria-label="Khai triển Chiến Trận Pháp"
            onClick={onActivateFormation}
            disabled={hud.formation.cooldown > 0}
            className="relative h-9 px-2 rounded-full bg-[#111e24]/90 border border-[#38bdf8] text-[#bae6fd] text-[9.5px] font-bold flex items-center gap-0.5 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3 h-3" />
            <span>Trận</span>
            {hud.formation.cooldown > 0 && <span className="font-mono text-white">{Math.ceil(hud.formation.cooldown)}</span>}
          </button>
          <button
            type="button"
            aria-label="Dùng Phù Lục"
            onClick={onActivateTalisman}
            disabled={hud.talismans.cooldown > 0}
            className="relative h-9 px-2 rounded-full bg-[#241d11]/90 border border-[#fde047] text-[#fde68a] text-[9.5px] font-bold flex items-center gap-0.5 cursor-pointer disabled:opacity-50"
          >
            <ScrollText className="w-3 h-3" />
            <span>Phù</span>
            {hud.talismans.cooldown > 0 && <span className="font-mono text-white">{Math.ceil(hud.talismans.cooldown)}</span>}
          </button>
          {hud.companion.activeId && (
            <button
              type="button"
              aria-label="Chiêu Hợp Kích Đồng Hành"
              onClick={onComboSkill}
              disabled={hud.comboCooldown > 0}
              className="w-9 h-9 rounded-full bg-[#24162c]/90 border border-[#d8b4fe] flex items-center justify-center text-[#f3e8ff] cursor-pointer disabled:opacity-50 relative"
            >
              <Zap className="w-3.5 h-3.5" />
              {hud.comboCooldown > 0 && (
                <span className="absolute text-[9px] font-mono font-bold text-white bg-black/70 px-1 rounded">
                  {Math.ceil(hud.comboCooldown)}
                </span>
              )}
            </button>
          )}
        </div>

        {/* 4 Skills Row + Big Attack Button */}
        <div className="flex items-end gap-2">
          <div className="grid grid-cols-2 gap-1.5">
            {weaponDef.skills.map((skill, idx) => {
              const cd = hud.cooldowns[idx];
              return (
                <button
                  key={skill.slot}
                  type="button"
                  aria-label={`Kỹ năng ${skill.slot}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onUseSkill(idx as 0 | 1 | 2 | 3);
                  }}
                  className="relative w-11 h-11 rounded-full bg-[#121916]/90 border border-[#e5c16a] flex items-center justify-center overflow-hidden cursor-pointer"
                >
                  <SkillIcon kind={skill.kind} color={skill.color} className="w-6 h-6" />
                  {cd > 0 && (
                    <span className="absolute inset-0 bg-black/70 flex items-center justify-center text-[10px] font-mono font-bold text-[#fde68a]">
                      {cd.toFixed(0)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="mobile-attack-btn"
            aria-label="Tấn công thường"
            onPointerDown={(e) => {
              e.preventDefault();
              onBasicAttack();
            }}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-[#c93b2b] to-[#8f1f14] border-2 border-[#fde047] shadow-[0_4px_16px_rgba(0,0,0,0.65)] flex flex-col items-center justify-center text-white active:scale-95 cursor-pointer"
          >
            <Swords className="w-6 h-6" />
            <span className="text-[9px] font-bold tracking-wide">ĐÁNH</span>
          </button>
        </div>
      </div>
    </div>
  );
}
