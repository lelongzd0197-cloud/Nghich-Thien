import { useEffect, useRef, useState } from 'react';
import { WEAPONS } from '../game/data';
import { BATTLE_TALISMANS, DAILY_FORTUNES, FORMATIONS, SECTS } from '../game/SectMeridianData';
import { COMPANIONS } from '../game/WorldEventsData';
import { formatClock } from '../game/rules';
import { CoopMember, HudSnapshot, ModalType } from '../game/types';
import {
  Backpack,
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  CalendarCheck,
  Camera,
  Compass,
  Crown,
  Fish,
  Gift,
  HelpCircle,
  Mail,
  Navigation,
  Pause,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { FlightSwordIcon, PillIcon, SkillIcon, SunMoonIcon, WeaponIcon } from './Icons';

interface GameHudProps {
  hud: HudSnapshot;
  hideBottomBar?: boolean;
  onAttachMinimap: (canvas: HTMLCanvasElement | null) => void;
  onUseSkill: (slot: 0 | 1 | 2 | 3) => void;
  onUsePill: () => void;
  onToggleFlight: () => void;
  onToggleMount: () => void;
  onToggleCompanion: () => void;
  onComboSkill: () => void;
  onSectSkill: () => void;
  onToggleAutoBattle: () => void;
  onActivateFormation: () => void;
  onActivateTalisman: () => void;
  onTogglePhotoMode: () => void;
  onExitBattlefield: () => void;
  onOpenModal: (modal: ModalType) => void;
  onOpenTournament: () => void;
  onExitArena: () => void;
  onRegisterNewTournament: () => void;
  onActivateSiegeTower: (side: 'left' | 'right') => void;
  onRetreatTower: () => void;
  onReelFish: () => void;
  onToggleMute: () => void;
  onSetVolume: (v: number) => void;
  onTogglePause: () => void;
  onAdvanceTime: () => void;
  onBreakthrough: () => void;
  onTeleportToCoopMember?: (uid: string) => void;
  onOpenGiftForMember?: (member: CoopMember) => void;
  onChallengeDuelMember?: (uid: string) => void;
  onAcceptGift?: () => void;
  onDeclineGift?: () => void;
  onRespondDuel?: (accept: boolean) => void;
  onRematchDuel?: () => void;
  onExitDuel?: () => void;
  onExitGuildBoss?: () => void;
}

function formatMMSS(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function GameHud({
  hud,
  hideBottomBar = false,
  onAttachMinimap,
  onUseSkill,
  onUsePill,
  onToggleFlight,
  onToggleMount,
  onToggleCompanion,
  onComboSkill,
  onSectSkill,
  onToggleAutoBattle,
  onActivateFormation,
  onActivateTalisman,
  onTogglePhotoMode,
  onExitBattlefield,
  onOpenModal,
  onOpenTournament,
  onExitArena,
  onRegisterNewTournament,
  onActivateSiegeTower,
  onRetreatTower,
  onReelFish,
  onToggleMute,
  onSetVolume,
  onTogglePause,
  onAdvanceTime,
  onBreakthrough,
  onTeleportToCoopMember,
  onOpenGiftForMember,
  onChallengeDuelMember,
  onAcceptGift,
  onDeclineGift,
  onRespondDuel,
  onRematchDuel,
  onExitDuel,
  onExitGuildBoss,
}: GameHudProps) {
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const [activeCoopMenuUid, setActiveCoopMenuUid] = useState<string | null>(null);

  useEffect(() => {
    onAttachMinimap(minimapRef.current);
    return () => onAttachMinimap(null);
  }, [onAttachMinimap]);

  const weaponDef = WEAPONS[hud.weapon];
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const hpGhostPct = Math.max(0, Math.min(100, (hud.hpGhost / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));
  const tuViPct = Math.max(0, Math.min(100, (hud.tuVi / Math.max(1, hud.requiredTuVi)) * 100));

  const displayTitle = hud.equippedTitle
    ? `[${hud.equippedTitle}]`
    : hud.arenaChampion
      ? '[Quán Quân Võ Đài]'
      : null;

  const arrowStyle = hud.guideArrow
    ? {
        left: `${50 + Math.cos(hud.guideArrow.angle) * 40}%`,
        top: `${50 + Math.sin(hud.guideArrow.angle) * 36}%`,
      }
    : null;

  const compDef = hud.companion.activeId ? COMPANIONS[hud.companion.activeId] : null;
  const sectDef = SECTS[hud.sectPath ?? 'chinh_dao'];
  const activeFortune = hud.divination?.activeBuff ? DAILY_FORTUNES[hud.divination.activeBuff] : null;
  const activeFormDef = FORMATIONS[hud.formation.equipped];
  const equippedTalDef = BATTLE_TALISMANS[hud.talismans.equipped];
  const talCounts = hud.talismans.counts[hud.talismans.equipped] ?? { normal: 0, gold: 0 };
  const totalTalCount = talCounts.normal + talCounts.gold;
  const dailyDoneCount = hud.dailyQuests.items.filter((i) => i.done).length;
  const hasDailyRewardReady = dailyDoneCount === hud.dailyQuests.items.length && !hud.dailyQuests.chestClaimed;
  const bf = hud.battlefield;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      {/* CỔ CHIẾN TRƯỜNG 5V5 — SCOREBOARD & 3 FLAGS */}
      {bf?.active && (
        <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-30 w-[min(520px,90vw)] xianxia-panel px-3 py-2 border-[#fde047] space-y-1.5 pointer-events-auto">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="font-sans font-bold text-[#6be0c2]">Phe Ta</span>
              <span className="text-base font-black text-[#4ade80] tabular-nums">{bf.allyScore}</span>
            </div>
            <div className="px-2 py-0.5 bg-[#1f190c] border border-[#fde047] font-bold text-[#fde68a] tabular-nums">
              {formatMMSS(bf.timeLeft)}
            </div>
            <div className="flex items-center justify-end gap-1.5">
              <span className="text-base font-black text-[#f87171] tabular-nums">{bf.enemyScore}</span>
              <span className="font-sans font-bold text-[#fca5a5]">Phe Địch</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
            {bf.flags.map((f) => {
              const color =
                f.owner === 'ally' ? 'bg-[#12332c] border-[#4ade80] text-[#bbf7d0]' :
                f.owner === 'enemy' ? 'bg-[#361619] border-[#f87171] text-[#fecaca]' :
                'bg-[#171815] border-[#7c6638] text-[#e8dcc0]';
              return (
                <div key={f.id} className={`px-2 py-0.5 border text-center truncate ${color}`}>
                  {f.label}: {f.owner === 'ally' ? 'Ta' : f.owner === 'enemy' ? 'Địch' : 'Trống'}
                </div>
              );
            })}
          </div>
          {bf.bossActive && (
            <div className="text-[10px] font-bold text-center text-[#fde047] animate-pulse">
              Boss Chiến Trường đã xuất hiện ở trung tâm! (+250đ &amp; Cuồng Chiến 15s)
            </div>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onExitBattlefield}
              className="px-2 py-0.5 text-[9.5px] border border-[#7c6638] text-[#d6cbb3] hover:text-white cursor-pointer"
            >
              Rời Chiến Trường
            </button>
          </div>
        </div>
      )}

      {bf?.active && bf.respawnTimer > 0 && bf.result === 'fighting' && (
        <div className="fixed inset-0 z-35 flex items-center justify-center bg-black/35 pointer-events-none">
          <div className="xianxia-panel px-6 py-4 text-center border border-[#fde047]">
            <div className="text-sm font-bold text-[#fca5a5]">Đang Hồi Sinh Tại Căn Cứ</div>
            <div className="text-2xl font-mono font-black text-[#fde047] mt-1">{Math.ceil(bf.respawnTimer)}s</div>
            <div className="text-[10.5px] text-[#d6cbb3] mt-1">Không tổn thất Tu Vi hay vật phẩm</div>
          </div>
        </div>
      )}

      {bf?.active && (bf.result === 'victory' || bf.result === 'defeat') && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 pointer-events-auto">
          <div className="xianxia-panel max-w-sm w-full p-6 text-center border-2 border-[#fde047] space-y-3">
            <Trophy className={`w-10 h-10 mx-auto ${bf.result === 'victory' ? 'text-[#fde047]' : 'text-[#fca5a5]'}`} />
            <h2 className="text-3xl font-bold text-[#fde047]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              {bf.result === 'victory' ? 'CHIẾN THẮNG!' : 'KẾT THÚC TRẬN'}
            </h2>
            <div className="text-sm font-mono text-[#e8dcc0]">
              Tỉ số: <span className="text-[#4ade80]">{bf.allyScore}</span> — <span className="text-[#f87171]">{bf.enemyScore}</span>
            </div>
            <div className="text-xs text-[#7dd3fc]">Nhận +{bf.meritEarned} điểm Công Huân Môn Phái!</div>
            <button
              type="button"
              onClick={onExitBattlefield}
              className="w-full py-2 text-xs font-bold bg-[#f2cb67] text-[#14110b] border border-white cursor-pointer"
            >
              Về Tông Môn
            </button>
          </div>
        </div>
      )}

      {/* VÕ ĐÀI THÁI CỰC — VS DUAL HP BAR & COUNTDOWN */}
      {hud.arena && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-30 w-[min(640px,90vw)] xianxia-panel px-3 sm:px-4 py-2 border-[#f5d376]">
          <div className="flex items-center justify-between gap-2 mb-1 text-[10px] font-mono text-[#fde68a]">
            <span>{hud.arena.tierLabel} · {hud.arena.roundLabel}</span>
            <span className="px-2 py-0.5 bg-[#2d1e0c] border border-[#fde047] font-bold text-xs tabular-nums">
              {Math.ceil(hud.arena.matchTimer)}s
            </span>
            <span className="text-[#6be0c2]">
              {WEAPONS[hud.arena.opponentWeapon]?.name ?? hud.arena.opponentWeapon}
            </span>
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div>
              <div className="flex justify-between text-[10.5px] font-bold text-[#e8fff9] mb-0.5">
                <span className="truncate">{hud.playerName}</span>
                <span className="font-mono tabular-nums">{hud.hp}/{hud.maxHp}</span>
              </div>
              <div className="h-3 bg-[#101c1a] border border-[#6be0c2] overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#0d9488] to-[#5eead4] transition-all duration-75" style={{ width: `${hpPct}%` }} />
              </div>
            </div>
            <span className="text-lg font-black text-[#fde047] xianxia-stroke-text px-1" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              VS
            </span>
            <div>
              <div className="flex justify-between text-[10.5px] font-bold text-[#fecaca] mb-0.5">
                <span className="font-mono tabular-nums">{hud.arena.opponentHp}/{hud.arena.opponentMaxHp}</span>
                <span className="truncate">{hud.arena.opponentName}</span>
              </div>
              <div className="h-3 bg-[#241114] border border-[#f87171] overflow-hidden flex justify-end">
                <div
                  className="h-full bg-gradient-to-l from-[#991b1b] to-[#fb923c] transition-all duration-75"
                  style={{ width: `${Math.max(0, Math.min(100, (hud.arena.opponentHp / Math.max(1, hud.arena.opponentMaxHp)) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BÍ CẢNH TIÊN KHƯ — EXTRACTION TIMER & BAG */}
      {hud.extraction?.active && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-30 w-[min(420px,84vw)] xianxia-panel px-3 py-2 border-[#c084fc] space-y-1 pointer-events-auto">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#e9d5ff]">Tiên Khư · Rương {hud.extraction.chestsOpened}/{hud.extraction.totalChests}</span>
            <span className={`font-black px-2 py-0.5 border ${hud.extraction.timeLeft <= 30 ? 'bg-[#7f1d1d] border-[#f87171] text-white animate-pulse' : 'bg-[#221433] border-[#c084fc] text-[#fde047]'}`}>
              {formatMMSS(hud.extraction.timeLeft)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-[#6be0c2]">
            <span>Chiến lợi phẩm: +{hud.extraction.lootStones} Thạch · {hud.extraction.lootItemsCount} vật phẩm</span>
          </div>
          {hud.extraction.extractProgress > 0 && (
            <div className="space-y-0.5">
              <div className="text-[10px] font-bold text-[#4ade80] text-center">Đang Thoát Ly Về Tông Môn... ({hud.extraction.extractProgress.toFixed(1)}/3.0s)</div>
              <div className="h-2 bg-[#0f1f14] border border-[#4ade80] overflow-hidden">
                <div className="h-full bg-[#22c55e]" style={{ width: `${Math.min(100, (hud.extraction.extractProgress / 3) * 100)}%` }} />
              </div>
            </div>
          )}
          {hud.extraction.channelLabel && hud.extraction.channelProgress > 0 && (
            <div className="space-y-0.5">
              <div className="text-[10px] font-bold text-[#fde047] text-center">{hud.extraction.channelLabel}</div>
              <div className="h-2 bg-[#1c180c] border border-[#fde047] overflow-hidden">
                <div className="h-full bg-[#facc15]" style={{ width: `${Math.min(100, (hud.extraction.channelProgress / 1.5) * 100)}%` }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* YÊU THÚ CÔNG THÀNH — WAVE & GATE HP & LIGHTNING TOWERS */}
      {hud.siege?.active && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-30 w-[min(460px,86vw)] xianxia-panel px-3 py-2 border-[#fb923c] space-y-1.5 pointer-events-auto">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#fde047]">Hộ Sơn Công Thành · Đợt {hud.siege.wave}/{hud.siege.maxWaves}</span>
            <span className="text-[#fca5a5]">Còn {hud.siege.enemiesLeft} yêu thú</span>
          </div>
          <div className="relative h-3 bg-[#241313] border border-[#f59e0b] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#ea580c] to-[#facc15]"
              style={{ width: `${Math.max(0, Math.min(100, (hud.siege.gateHp / Math.max(1, hud.siege.gateMaxHp)) * 100))}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[9.5px] font-mono font-bold text-white xianxia-stroke-text">
              Cổng Sơn Môn: {hud.siege.gateHp}/{hud.siege.gateMaxHp}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!hud.siege.leftTowerActive || hud.inventory.spiritStones < 100}
              onClick={() => onActivateSiegeTower('left')}
              className="flex-1 py-1 text-[10px] font-bold bg-[#1d2b3a] border border-[#38bdf8] text-[#e0f2fe] disabled:opacity-40 cursor-pointer"
            >
              Lôi Trụ Bắc (100 Thạch) {hud.siege.leftTowerActive ? '⚡' : 'Hồi'}
            </button>
            <button
              type="button"
              disabled={!hud.siege.rightTowerActive || hud.inventory.spiritStones < 100}
              onClick={() => onActivateSiegeTower('right')}
              className="flex-1 py-1 text-[10px] font-bold bg-[#1d2b3a] border border-[#38bdf8] text-[#e0f2fe] disabled:opacity-40 cursor-pointer"
            >
              Lôi Trụ Nam (100 Thạch) {hud.siege.rightTowerActive ? '⚡' : 'Hồi'}
            </button>
          </div>
        </div>
      )}

      {/* THÁP TRẤN YÊU — FLOOR & RETREAT */}
      {hud.tower?.active && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-30 w-[min(420px,84vw)] xianxia-panel px-3 py-2 border-[#fde047] flex items-center justify-between gap-2 pointer-events-auto">
          <div className="text-xs">
            <div className="font-bold text-[#fde047]">Tháp Trấn Yêu · Tầng {hud.tower.floor} ({hud.tower.enemiesLeft} quái)</div>
            <div className="text-[10.5px] font-mono text-[#7dd3fc]">
              +{hud.tower.accumulatedStones} Thạch · +{hud.tower.accumulatedTuVi} Tu Vi · +{hud.tower.accumulatedEssence} Tinh Hoa
            </div>
          </div>
          <button
            type="button"
            onClick={onRetreatTower}
            className="px-2.5 py-1 text-[10.5px] font-bold bg-[#1d443d] hover:bg-[#275c52] border border-[#6be0c2] text-white cursor-pointer shrink-0"
          >
            Rút Lui 100%
          </button>
        </div>
      )}

      {/* BOSS RUSH TIMER */}
      {hud.bossRush?.active && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 xianxia-panel border-[#f87171] flex items-center gap-3">
          <span className="text-xs font-bold text-[#fecaca]">Boss Rush · Ải {hud.bossRush.stage}/3</span>
          <span className="text-sm font-mono font-black text-[#fde047] tabular-nums">{hud.bossRush.elapsedSec.toFixed(2)}s</span>
        </div>
      )}

      {/* FISHING MINIGAME PANEL */}
      {hud.fishing?.active && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-35 w-[min(340px,88vw)] xianxia-panel p-3 border-[#38bdf8] text-center space-y-2 pointer-events-auto">
          <div className="text-xs font-bold text-[#7dd3fc] flex items-center justify-center gap-1.5">
            <Fish className="w-4 h-4" />
            <span>
              {hud.fishing.phase === 'casting'
                ? 'Đang thả câu tĩnh tâm...'
                : hud.fishing.phase === 'bite'
                  ? 'Cá Đang Cắn Câu! Bấm [SPACE] / Kéo!'
                  : 'Đang Giằng Cá! Canh vạch vàng vào ô xanh!'}
            </span>
          </div>
          {hud.fishing.phase === 'reeling' && (
            <div className="relative h-5 bg-[#0c1620] border border-[#38bdf8] overflow-hidden">
              <div
                className="absolute inset-y-0 bg-[#16a34a]/55 border-x border-[#4ade80]"
                style={{ left: `${hud.fishing.zoneMin * 100}%`, width: `${(hud.fishing.zoneMax - hud.fishing.zoneMin) * 100}%` }}
              />
              <div className="absolute inset-y-0 w-2 bg-[#fde047]" style={{ left: `${hud.fishing.cursor * 100}%` }} />
            </div>
          )}
          <button
            type="button"
            onClick={onReelFish}
            className="px-4 py-1.5 text-xs font-bold bg-[#0284c7] hover:bg-[#0ea5e9] border border-white text-white cursor-pointer"
          >
            {hud.fishing.phase === 'casting' ? 'Thu Cần' : 'Kéo Cần [SPACE]'}
          </button>
        </div>
      )}

      {/* Arena Countdown & Results */}
      {hud.arena?.phase === 'countdown' && hud.arena.countdownValue > 0 && (
        <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
          <div className="text-8xl font-black text-[#fde047] animate-ping" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif", animationDuration: '0.95s' }}>
            {hud.arena.countdownValue}
          </div>
        </div>
      )}
      {hud.arena?.phase === 'victory_round' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
          <div className="px-10 py-5 bg-[#261c0b]/92 border-2 border-[#fde047] text-center shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
            <div className="text-4xl sm:text-5xl font-black text-[#fde047] tracking-widest" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              TOÀN THẮNG
            </div>
            <div className="text-xs text-[#fef3c7] mt-1">Đang mở lại Quân Anh Bảng...</div>
          </div>
        </div>
      )}
      {hud.arena?.phase === 'victory_champion' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/35 p-4 pointer-events-auto">
          <div className="xianxia-panel max-w-md w-full p-6 text-center border-2 border-[#fde047]">
            <Trophy className="w-10 h-10 text-[#fde047] mx-auto mb-2" />
            <h2 className="text-3xl font-bold text-[#fde047]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>Quán Quân Võ Đài!</h2>
            <p className="text-xs text-[#fef3c7] mt-2 leading-relaxed">
              {hud.playerName} đã đăng đỉnh {hud.arena.tierLabel}, nhận danh hiệu <strong>[Quán Quân Võ Đài]</strong>, +500 Linh Thạch, +250 Tu Vi và +1 Hộ Kiếp Kim Đan!
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button type="button" onClick={onExitArena} className="px-5 py-2 text-xs font-bold bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border border-white cursor-pointer">
                Về Tông Môn
              </button>
              <button type="button" onClick={onRegisterNewTournament} className="px-4 py-2 text-xs font-semibold bg-[#1d2b26] hover:bg-[#293d36] border border-[#caa962] text-[#f3ead2] cursor-pointer">
                Đăng Ký Giải Mới
              </button>
            </div>
          </div>
        </div>
      )}
      {hud.arena?.phase === 'defeat' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4 pointer-events-auto">
          <div className="xianxia-panel max-w-sm w-full p-6 text-center border border-[#caa962]">
            <h2 className="text-3xl font-bold text-[#fca5a5]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>BẠI TRẬN</h2>
            <p className="text-xs text-[#e8dcc0] mt-2">Luận võ có thắng có thua — không tổn hao Tu Vi hay vật phẩm.</p>
            <div className="mt-5 flex justify-center gap-2.5">
              <button type="button" onClick={onExitArena} className="px-4 py-2 text-xs font-semibold bg-[#1d2723] border border-[#8e743c] text-[#f3ead2] cursor-pointer">
                Về Tông Môn
              </button>
              <button type="button" onClick={onRegisterNewTournament} className="px-4 py-2 text-xs font-bold bg-[#b53425] border border-[#fde047] text-white cursor-pointer">
                Đăng Ký Giải Mới
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOSS HP BAR (with Phase indicator for Thiên Ma Đế) */}
      {hud.bossBar && !hud.arena && (
        <div
          className={`fixed ${hud.siege?.active || hud.bossRush?.active ? 'top-20' : 'top-4'} left-1/2 -translate-x-1/2 z-30 w-[min(460px,82vw)] xianxia-panel px-4 py-2`}
        >
          <div className="flex items-baseline justify-between gap-2 mb-1">
            <span className="text-sm sm:text-base font-bold text-[#fde047] tracking-wide" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              {hud.bossBar.name} {hud.bossBar.phase === 2 ? '· Ma Hóa' : ''}
            </span>
            <span className="text-[10.5px] font-mono text-[#fecaca] tabular-nums">
              {hud.bossBar.hp}/{hud.bossBar.maxHp}
            </span>
          </div>
          <div className="relative h-3.5 bg-[#1b1012] border border-[#f5d376] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#991b1b] via-[#dc2626] to-[#f97316] transition-all duration-100"
              style={{ width: `${Math.max(0, Math.min(100, (hud.bossBar.hp / Math.max(1, hud.bossBar.maxHp)) * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Tribulation / Thiên Địa Dị Tượng Banner */}
      {hud.tribulationBanner && (
        <div
          key={hud.tribulationBanner}
          className={`fixed ${hud.bossBar ? 'top-24' : 'top-14'} left-1/2 -translate-x-1/2 z-40 px-6 py-2.5 border shadow-[0_8px_28px_rgba(0,0,0,0.75)] text-center max-w-[92vw] ${
            hud.phenomenonActive ? 'bg-[#2a210c]/95 border-[#fde047]' : 'bg-[#1d1424]/95 border-[#d8b4fe]'
          }`}
        >
          <span
            className={`text-sm sm:text-lg font-bold tracking-wide xianxia-stroke-text ${hud.phenomenonActive ? 'text-[#fde047]' : 'text-[#f3e8ff]'}`}
            style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}
          >
            {hud.tribulationBanner}
          </span>
        </div>
      )}

      {/* Tribulation Space Parry Ring */}
      {hud.isTribulation && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center">
          <div
            className={`rounded-full border-4 transition-none flex items-center justify-center ${
              hud.tribulationParryOpen ? 'border-[#6be0c2] shadow-[0_0_24px_#6be0c2]' : 'border-[#d8b4fe]/80'
            }`}
            style={{
              width: `${Math.max(64, Math.round(170 - hud.tribulationRingProgress * 106))}px`,
              height: `${Math.max(64, Math.round(170 - hud.tribulationRingProgress * 106))}px`,
            }}
          />
          <div className="mt-24 px-3 py-1 bg-[#140e1a]/90 border border-[#d8b4fe] text-[11px] font-mono text-[#f3e8ff] whitespace-nowrap">
            {hud.tribulationStageLabel} · Sét {hud.tribulationHits}/{hud.tribulationTotal} · [SPACE] chống sét
          </div>
        </div>
      )}

      {/* Transient toast */}
      {hud.toastMessage && !hud.tribulationBanner && !hud.bossBar && !hud.extraction?.active && !hud.siege?.active && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 xianxia-panel text-xs font-medium text-[#f5ebd6] whitespace-nowrap max-w-[90vw] truncate">
          {hud.toastMessage}
        </div>
      )}

      {/* Guide Arrow */}
      {hud.guideArrow && arrowStyle && !hud.isTribulation && (
        <div className="fixed z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center opacity-85" style={arrowStyle}>
          <Navigation
            className="w-5 h-5 text-[#fde047] fill-[#fde047]/40 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
            style={{ transform: `rotate(${(hud.guideArrow.angle * 180) / Math.PI + 90}deg)` }}
          />
          <span className="mt-0.5 text-[10px] font-semibold text-[#fde68a] xianxia-stroke-text whitespace-nowrap">
            {hud.guideArrow.label} ({hud.guideArrow.distance}m)
          </span>
        </div>
      )}

      {/* TOP-LEFT: Character plaque, HP/MP/Tu Vi, Breakthrough/Ascend, Quest Tracker */}
      <div className="fixed top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1.5 w-[168px] sm:w-[264px]">
        <div className="xianxia-panel p-2 sm:p-2.5 pointer-events-auto">
          <div className="flex items-baseline justify-between gap-1.5 mb-1">
            <div className="min-w-0">
              {displayTitle && (
                <div className="text-[9px] font-bold text-[#fde047] leading-none mb-0.5 truncate">{displayTitle}</div>
              )}
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="px-1 py-0.5 text-[8px] font-black border leading-none shrink-0"
                  style={{ color: sectDef.primaryColor, borderColor: sectDef.primaryColor, backgroundColor: '#0c1210' }}
                  title={`${sectDef.name} (${hud.sectRankName})`}
                >
                  {sectDef.badgeText}
                </span>
                <span className="text-sm sm:text-base font-bold text-[#f7eed6] leading-none truncate block" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
                  {hud.playerName}
                </span>
              </div>
            </div>
            <span className="text-[10.5px] font-semibold text-[#6be0c2] whitespace-nowrap shrink-0">
              {hud.realmName}
            </span>
          </div>

          {/* HP Bar */}
          <div className="mb-1">
            <div className="relative h-3.5 bg-[#1b1212] border border-[#6e342c] overflow-hidden">
              <div className="absolute inset-y-0 left-0 bg-[#f59e0b]/70 transition-all duration-150" style={{ width: `${hpGhostPct}%` }} />
              <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#a8241d] to-[#dc4637] transition-all duration-75" style={{ width: `${hpPct}%` }} />
              <div className="relative z-10 flex items-center justify-between px-1.5 text-[9.5px] font-mono font-bold text-white leading-[14px] tabular-nums xianxia-stroke-text">
                <span>HP</span>
                <span>{hud.hp}/{hud.maxHp}</span>
              </div>
            </div>
          </div>

          {/* MP Bar */}
          <div className="mb-1">
            <div className="relative h-3 bg-[#101824] border border-[#2c527a] overflow-hidden">
              <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#2161a6] to-[#4fa4f0] transition-all duration-75" style={{ width: `${mpPct}%` }} />
              <div className="relative z-10 flex items-center justify-between px-1.5 text-[9px] font-mono font-bold text-white leading-[12px] tabular-nums xianxia-stroke-text">
                <span>MP ↻</span>
                <span>{hud.mp}/{hud.maxMp}</span>
              </div>
            </div>
          </div>

          {/* Tu Vi Bar + Breakthrough / Ascend */}
          <div className="mb-1.5 flex items-center gap-1">
            <div className="relative flex-1 h-3 bg-[#1d190e] border border-[#8c7032] overflow-hidden">
              <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#b88628] to-[#f2d06b] transition-all duration-150" style={{ width: `${tuViPct}%` }} />
              <div className="relative z-10 flex items-center justify-between px-1.5 text-[9px] font-mono font-bold text-[#fff8e1] leading-[12px] tabular-nums xianxia-stroke-text">
                <span>Tu Vi</span>
                <span>{hud.tuVi}/{hud.requiredTuVi}</span>
              </div>
            </div>
            {hud.canBreakthrough && (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onBreakthrough();
                }}
                className="px-1.5 py-0.5 text-[9.5px] font-bold bg-[#fde047] hover:bg-[#fef08a] text-[#14110b] border border-white animate-pulse cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-0.5"
              >
                <Zap className="w-2.5 h-2.5" />
                [B]
              </button>
            )}
            {hud.canAscend && !hud.canBreakthrough && (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenModal('sect_manage');
                }}
                className="px-1.5 py-0.5 text-[9.5px] font-bold bg-[#c084fc] text-[#14110b] border border-white animate-pulse cursor-pointer whitespace-nowrap shrink-0"
              >
                Phi Thăng
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-[#e8dcc0] mb-1.5">
            <span>{hud.inventory.spiritStones} Thạch</span>
            <span aria-hidden="true" className="text-[#caa962]/60">·</span>
            <span>{hud.inventory.bloodHerbs + hud.inventory.heavenHerbs} Thảo</span>
            <span aria-hidden="true" className="text-[#caa962]/60">·</span>
            <span>{hud.inventory.healPills} Đan</span>
          </div>

          {/* 5 Quick Character / Codex / Achievements / Sect / Daily Quests Buttons */}
          <div className="grid grid-cols-5 gap-1">
            <button
              type="button"
              tabIndex={-1}
              title="Nhân vật, Kinh Mạch & Pháp Bảo [C]"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('character');
              }}
              className="py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#fde047] text-[9.5px] text-[#fde68a] flex items-center justify-center cursor-pointer"
            >
              <User className="w-3 h-3" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              title="Sổ Tay Bách Khoa [K]"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('codex');
              }}
              className="py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#7dd3fc] text-[9.5px] text-[#7dd3fc] flex items-center justify-center cursor-pointer"
            >
              <BookMarked className="w-3 h-3" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              title="Thành Tựu & Danh Hiệu"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('achievements');
              }}
              className="py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#facc15] text-[9.5px] text-[#facc15] flex items-center justify-center cursor-pointer"
            >
              <Trophy className="w-3 h-3" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              title={`Quản Lý ${hud.sect.name}`}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('sect_manage');
              }}
              className="py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#6be0c2] text-[9.5px] text-[#6be0c2] flex items-center justify-center cursor-pointer"
            >
              <Crown className="w-3 h-3" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              title="Nhiệm Vụ Cơ Duyên Hàng Ngày"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('daily_quests');
              }}
              className={`relative py-1 border text-[9.5px] flex items-center justify-center cursor-pointer ${
                hasDailyRewardReady
                  ? 'bg-[#3b2f0e] border-[#fde047] text-[#fde047] animate-pulse'
                  : 'bg-[#161f1c] hover:bg-[#21302b] border-[#6b5a34] hover:border-[#4ade80] text-[#4ade80]'
              }`}
            >
              <CalendarCheck className="w-3 h-3" />
            </button>
          </div>

          {/* 5 Online & Welfare Buttons: Mail, Check-In, Guild, Co-op Party, Leaderboard */}
          <div className="mt-1 grid grid-cols-5 gap-1">
            <button
              type="button"
              tabIndex={-1}
              data-open-mail="true"
              title="Hộp Thư & Giftcode"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('mail');
              }}
              className="relative py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#fde047] text-[9.5px] text-[#fef3c7] flex items-center justify-center cursor-pointer"
            >
              <Mail className="w-3 h-3" />
              {hud.unreadMailCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#ef4444] border border-white" />
              )}
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-open-checkin="true"
              title="Điểm Danh 7 Ngày"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('checkin');
              }}
              className="relative py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#fbbf24] text-[9.5px] text-[#fbbf24] flex items-center justify-center cursor-pointer"
            >
              <Gift className="w-3 h-3" />
              {hud.canCheckInToday && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#ef4444] border border-white" />
              )}
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-open-guild="true"
              title="Bang Hội & Boss Huyền Vũ"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('guild');
              }}
              className="py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#facc15] text-[9.5px] text-[#fde047] flex items-center justify-center cursor-pointer"
            >
              <Shield className="w-3 h-3" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-open-coop="true"
              title="Tổ Đội Co-op [O]"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('coop_party');
              }}
              className="relative py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#6be0c2] text-[9.5px] text-[#6be0c2] flex items-center justify-center cursor-pointer"
            >
              <Users className="w-3 h-3" />
              {hud.coopRoomCode && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#4ade80]" />
              )}
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-open-leaderboard="true"
              title="Bảng Xếp Hạng Top 20"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('leaderboard');
              }}
              className="py-1 bg-[#161f1c] hover:bg-[#21302b] border border-[#6b5a34] hover:border-[#38bdf8] text-[9.5px] text-[#7dd3fc] flex items-center justify-center cursor-pointer"
            >
              <BarChart3 className="w-3 h-3" />
            </button>
          </div>

          {/* Co-op Party Member List (clickable menu) */}
          {hud.coopMembers.length > 1 && (
            <div className="mt-1.5 p-1.5 bg-[#0f1613]/92 border border-[#6be0c2]/60 space-y-1">
              <div className="flex items-center justify-between text-[9px] font-mono text-[#6be0c2]">
                <span>TỔ ĐỘI {hud.coopRoomCode}</span>
                <span>{hud.coopMembers.length}/4</span>
              </div>
              {hud.coopMembers.filter((m) => m.name !== hud.playerName).map((m) => (
                <div key={m.uid} className="relative">
                  <button
                    type="button"
                    onClick={() => setActiveCoopMenuUid((prev) => (prev === m.uid ? null : m.uid))}
                    className="w-full px-1.5 py-1 bg-[#16231e] hover:bg-[#20332c] border border-[#3d6b5e] text-left flex items-center justify-between gap-1 text-[10px] text-[#e8fff9] cursor-pointer"
                  >
                    <span className="truncate font-bold">{m.name}</span>
                    <span className="text-[9px] font-mono text-[#fde68a] shrink-0">{m.isAi ? 'AI' : m.realmLabel}</span>
                  </button>
                  {activeCoopMenuUid === m.uid && (
                    <div className="mt-1 p-1 bg-[#0b100e] border border-[#fde047] flex flex-col gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => {
                          onTeleportToCoopMember?.(m.uid);
                          setActiveCoopMenuUid(null);
                        }}
                        className="px-2 py-1 text-left bg-[#16231e] hover:bg-[#243b32] text-[#6be0c2] cursor-pointer"
                      >
                        Đến chỗ người này
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenGiftForMember?.(m);
                          setActiveCoopMenuUid(null);
                        }}
                        className="px-2 py-1 text-left bg-[#1f2014] hover:bg-[#33341d] text-[#fde68a] cursor-pointer"
                      >
                        Tặng Vật Phẩm
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onChallengeDuelMember?.(m.uid);
                          setActiveCoopMenuUid(null);
                        }}
                        className="px-2 py-1 text-left bg-[#2b1416] hover:bg-[#421f22] text-[#fca5a5] cursor-pointer"
                      >
                        Khiêu Chiến Tỷ Thí 1vs1
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Active Buffs (Divination, Encounter, Talisman Shield, KuangZhan) */}
          {(activeFortune || hud.encounterBuffRemaining > 0 || hud.talismans.shieldHp > 0 || (bf?.kuangZhanTimer ?? 0) > 0 || hud.rageBuffRemaining > 0 || hud.tuViBuffRemaining > 0 || hud.guardPillBuffPct > 0 || hud.restCooldown > 0) && (
            <div className="mt-1.5 flex flex-wrap gap-1 text-[9px] font-mono">
              {activeFortune && (
                <span className="px-1.5 py-0.5 bg-[#1b1a10] border" style={{ borderColor: activeFortune.color, color: activeFortune.color }}>
                  {activeFortune.name}
                </span>
              )}
              {hud.talismans.shieldHp > 0 && (
                <span className="px-1.5 py-0.5 bg-[#29200d] border border-[#fde047] text-[#fde68a]">Giáp {hud.talismans.shieldHp}</span>
              )}
              {(bf?.kuangZhanTimer ?? 0) > 0 && (
                <span className="px-1.5 py-0.5 bg-[#3b1515] border border-[#ef4444] text-[#fecaca]">Cuồng Chiến {Math.ceil(bf!.kuangZhanTimer)}s</span>
              )}
              {hud.encounterBuffRemaining > 0 && (
                <span className="px-1.5 py-0.5 bg-[#1c1a2e] border border-[#c084fc] text-[#e9d5ff]">
                  {hud.encounterBuffLabel || 'Kỳ Ngộ'} {Math.ceil(hud.encounterBuffRemaining)}s
                </span>
              )}
              {hud.rageBuffRemaining > 0 && <span className="px-1.5 py-0.5 bg-[#3b1515] border border-[#f87171] text-[#fecaca]">+30% ATK {Math.ceil(hud.rageBuffRemaining)}s</span>}
              {hud.tuViBuffRemaining > 0 && <span className="px-1.5 py-0.5 bg-[#122a3a] border border-[#38bdf8] text-[#bae6fd]">x2 Tu Vi {Math.ceil(hud.tuViBuffRemaining)}s</span>}
              {hud.guardPillBuffPct > 0 && <span className="px-1.5 py-0.5 bg-[#29200d] border border-[#fde047] text-[#fde68a]">Hộ Kiếp -{hud.guardPillBuffPct}%</span>}
              {hud.restCooldown > 0 && <span className="px-1.5 py-0.5 bg-[#2a1215] border border-[#7f1d1d] text-[#fca5a5]">Tĩnh Dưỡng {Math.ceil(hud.restCooldown)}s</span>}
            </div>
          )}

          {compDef && (
            <div className="mt-1.5 pt-1 border-t border-white/10 flex items-center justify-between text-[9.5px] text-[#d6cbb3]">
              <span className="truncate font-semibold" style={{ color: compDef.accent }}>{compDef.name}</span>
              <span className="font-mono text-[#6be0c2]">
                {hud.companion.restingTimer > 0 ? `Nghỉ ${Math.ceil(hud.companion.restingTimer)}s` : `${hud.companion.hp}/${hud.companion.maxHp}`}
              </span>
            </div>
          )}
        </div>

        {/* Quest Tracker */}
        {hud.activeQuest && (
          <div className="xianxia-panel px-2.5 py-1.5 pointer-events-auto hidden sm:block">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-[11px] font-semibold text-[#e5c16a] truncate">{hud.activeQuest.title}</span>
              <span className="text-[10.5px] font-mono tabular-nums text-[#f3ead2] shrink-0">
                {hud.activeQuest.progress}/{hud.activeQuest.targetCount}
              </span>
            </div>
            <p className="text-[10.5px] leading-snug text-[#d4cbb4]">{hud.activeQuest.description}</p>
          </div>
        )}
      </div>

      {/* TOP-RIGHT: Minimap, Buttons & Weather/FPS */}
      <div className="fixed top-2 right-2 sm:top-3 sm:right-3 flex flex-col items-end gap-1.5">
        <div className="flex flex-col-reverse sm:flex-row items-end sm:items-start gap-1.5 sm:gap-2">
          <div className="flex flex-col gap-1 pointer-events-auto items-end">
            <div className="flex items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Mở Quân Anh Bảng"
                title="Quân Anh Bảng · Võ Đài [T]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenTournament();
                }}
                className="w-7 h-7 sm:w-auto sm:h-8 sm:px-2 xianxia-panel flex items-center justify-center gap-1 text-[10.5px] font-bold text-[#fde047] hover:border-[#fde047] cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Võ Đài [T]</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Công Huân & Chiến Trường"
                title="Công Huân Môn Phái & Bộ Trang Bị"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenModal('merit_shop');
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 xianxia-panel flex items-center justify-center text-[#fb923c] hover:text-[#fde047] cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Chế độ chụp ảnh"
                title="Chụp Ảnh Tiên Cảnh [P]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTogglePhotoMode();
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 xianxia-panel flex items-center justify-center text-[#f3ead2] hover:text-[#fde047] cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Hướng dẫn tân thủ"
                title="Hướng dẫn [F1]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenModal('guide');
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 xianxia-panel flex items-center justify-center text-[#6be0c2] hover:text-[#fde047] cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Mở bản đồ thế giới"
                title="Bản đồ thế giới [M]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenModal('world_map');
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 xianxia-panel flex items-center justify-center text-[#f3ead2] hover:text-[#e5c16a] cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Công Pháp & Cài Đặt"
                title="Công Pháp & Cài Đặt"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenModal('manual');
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 xianxia-panel flex items-center justify-center text-[#f3ead2] hover:text-[#e5c16a] cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label={hud.muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                title="Âm thanh"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMute();
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 xianxia-panel flex items-center justify-center text-[#f3ead2] hover:text-[#e5c16a] cursor-pointer"
              >
                {hud.muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Tạm dừng trò chơi"
                title="Tạm dừng [Esc]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTogglePause();
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 xianxia-panel flex items-center justify-center text-[#f3ead2] hover:text-[#e5c16a] cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
            <div className="xianxia-panel px-2 py-1 hidden sm:flex items-center gap-1.5">
              <input
                type="range"
                aria-label="Âm lượng"
                min={0}
                max={1}
                step={0.05}
                value={hud.muted ? 0 : hud.volume}
                onChange={(e) => onSetVolume(Number(e.target.value))}
                className="w-20 h-1 accent-[#e5c16a] cursor-pointer"
              />
            </div>
          </div>

          <div className="relative flex flex-col items-end pointer-events-auto">
            {hud.randomEncounter?.active && !hud.randomEncounter.opened && (
              <div className="absolute -top-1 -left-2 z-10 px-1.5 py-0.5 bg-[#3b2c0a] border border-[#fde047] text-[9px] font-bold text-[#fde047] animate-pulse whitespace-nowrap">
                ★ Kỳ Ngộ
              </div>
            )}
            <button
              type="button"
              tabIndex={-1}
              aria-label="Mở Bản Đồ Thế Giới từ bản đồ nhỏ"
              title="Bấm mở Bản Đồ Thế Giới [M]"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModal('world_map');
              }}
              className="w-[68px] h-[68px] sm:w-[112px] sm:h-[112px] rounded-full p-1 bg-[#141c19] border-2 border-[#c8a252] hover:border-[#fde047] shadow-[0_6px_20px_rgba(0,0,0,0.65)] cursor-pointer transition-colors"
            >
              <canvas ref={minimapRef} width={108} height={108} className="w-full h-full rounded-full block" />
            </button>

            <div className="mt-1 xianxia-panel px-2 py-0.5 sm:py-1 text-right">
              <div className="text-[10px] sm:text-[10.5px] font-semibold text-[#f5ebd6] whitespace-nowrap leading-tight">
                {hud.zoneName}
              </div>
              <div className="flex items-center justify-end gap-1 mt-0.5 text-[9px] sm:text-[9.5px] font-mono tabular-nums text-[#d8ccb0]">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onAdvanceTime();
                  }}
                  title="Chuyển nhanh Ngày / Đêm (+6 giờ)"
                  className="flex items-center gap-1 hover:text-[#fde68a] cursor-pointer"
                >
                  <SunMoonIcon isNight={hud.isNight} className="w-3 h-3" />
                  <span>{formatClock(hud.timeOfDay)}</span>
                </button>
                <span aria-hidden="true">·</span>
                <span className="font-sans text-[9px] sm:text-[9.5px]">{hud.weather}</span>
                {hud.showFps && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#4ade80] font-bold">{hud.fps} FPS</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Broadcast Banner */}
      {hud.activeAnnouncement && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-40 pointer-events-none max-w-[92vw]">
          <div className="px-4 py-1.5 bg-[#2a1d0b]/95 border-2 border-[#fde047] text-[11px] sm:text-xs font-bold text-[#fef08a] shadow-lg text-center">
            {hud.activeAnnouncement.text}
          </div>
        </div>
      )}

      {/* Guild Boss Huyền Vũ HUD Bar */}
      {hud.guildBossHud?.active && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-30 pointer-events-auto w-[min(480px,92vw)] xianxia-panel p-2.5 border-2 border-[#ef4444]">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#fecaca] mb-1">
            <span>Huyền Vũ Cổ Ma Tôn</span>
            <span className="font-mono text-[#fde047]">
              {formatMMSS(hud.guildBossHud.timeLeft)} · ST: {hud.guildBossHud.damageDealtThisRun}
            </span>
          </div>
          <div className="h-3 bg-[#140a0a] border border-[#ef4444] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#991b1b] via-[#ef4444] to-[#f97316]"
              style={{ width: `${Math.max(0, Math.min(100, (hud.guildBossHud.bossHp / Math.max(1, hud.guildBossHud.bossMaxHp)) * 100))}%` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-[#fca5a5]">
            <span>HP Bang: {hud.guildBossHud.bossHp}/{hud.guildBossHud.bossMaxHp}</span>
            <button type="button" onClick={onExitGuildBoss} className="underline text-[#fde68a] cursor-pointer">
              Rút Lui
            </button>
          </div>
        </div>
      )}

      {/* PvP 1v1 Duel VS HUD */}
      {hud.pvpDuel?.active && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-30 pointer-events-auto w-[min(520px,94vw)] xianxia-panel p-2.5 border-2 border-[#fde047]">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div>
              <div className="text-[10.5px] font-bold text-[#6be0c2] truncate">{hud.playerName}</div>
              <div className="h-2.5 bg-[#0f1714] border border-[#6be0c2] overflow-hidden">
                <div className="h-full bg-[#10b981]" style={{ width: `${hpPct}%` }} />
              </div>
            </div>
            <div className="text-center px-2">
              <div className="text-xs font-black text-[#fde047]">VS</div>
              <div className="text-[10px] font-mono text-white">
                {hud.pvpDuel.phase === 'countdown'
                  ? `Đếm: ${Math.max(1, Math.ceil(hud.pvpDuel.countdown))}`
                  : formatMMSS(hud.pvpDuel.timer)}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] font-bold text-[#fca5a5] truncate text-right">{hud.pvpDuel.opponentName}</div>
              <div className="h-2.5 bg-[#1b0f0f] border border-[#ef4444] overflow-hidden">
                <div
                  className="h-full bg-[#ef4444] ml-auto"
                  style={{ width: `${Math.max(0, Math.min(100, (hud.pvpDuel.opponentHp / Math.max(1, hud.pvpDuel.opponentMaxHp)) * 100))}%` }}
                />
              </div>
            </div>
          </div>
          {hud.pvpDuel.phase === 'countdown' && (
            <div className="mt-2 text-center text-2xl font-black text-[#fde047] animate-pulse">
              {Math.max(1, Math.ceil(hud.pvpDuel.countdown))}
            </div>
          )}
          {hud.pvpDuel.phase === 'result' && (
            <div className="mt-2 pt-2 border-t border-[#caa962]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#fde68a]">
                Chiến Thắng: {hud.pvpDuel.winnerName} ({hud.pvpDuel.playerScore} - {hud.pvpDuel.opponentScore})
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={onRematchDuel}
                  className="px-2.5 py-1 bg-[#1d443d] border border-[#6be0c2] text-[#e8fff9] font-bold cursor-pointer"
                >
                  Đấu Lại
                </button>
                <button
                  type="button"
                  onClick={onExitDuel}
                  className="px-2.5 py-1 bg-[#2c1518] border border-[#f87171] text-[#fee2e2] font-bold cursor-pointer"
                >
                  Rời Võ Đài
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pending Gift Offer Card */}
      {hud.pendingGift && (
        <div className="fixed bottom-24 right-4 z-40 pointer-events-auto xianxia-panel p-3 border-2 border-[#fde047] w-64 space-y-2">
          <div className="text-xs font-bold text-[#fde68a]">Quà Từ Đồng Đội</div>
          <div className="text-[11px] text-[#f7eed6]">
            <strong>{hud.pendingGift.fromName}</strong> gửi tặng bạn: <span className="text-[#6be0c2]">{hud.pendingGift.label}</span>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onAcceptGift} className="flex-1 py-1 text-xs font-bold bg-[#166534] border border-[#4ade80] text-white cursor-pointer">
              Nhận Ngay
            </button>
            <button type="button" onClick={onDeclineGift} className="flex-1 py-1 text-xs font-bold bg-[#2c1518] border border-[#f87171] text-[#fecaca] cursor-pointer">
              Từ Chối
            </button>
          </div>
        </div>
      )}

      {/* Pending Duel Invite Card */}
      {hud.pendingDuelInvite && (
        <div className="fixed bottom-24 right-4 z-40 pointer-events-auto xianxia-panel p-3 border-2 border-[#ef4444] w-64 space-y-2">
          <div className="text-xs font-bold text-[#fca5a5]">Lời Khiêu Chiến Tỷ Thí 1vs1</div>
          <div className="text-[11px] text-[#f7eed6]">
            <strong>{hud.pendingDuelInvite.fromName}</strong> mời bạn lên Võ Đài Thái Cực!
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => onRespondDuel?.(true)} className="flex-1 py-1 text-xs font-bold bg-[#b53425] border border-[#fde047] text-white cursor-pointer">
              Nghênh Chiến
            </button>
            <button type="button" onClick={() => onRespondDuel?.(false)} className="flex-1 py-1 text-xs font-bold bg-[#1f2937] border border-[#6b7280] text-white cursor-pointer">
              Từ Chối
            </button>
          </div>
        </div>
      )}

      {/* Interact Prompt */}
      {hud.interactHint && !hud.dialogue && !hideBottomBar && (
        <div className="fixed bottom-[92px] left-1/2 -translate-x-1/2 px-3.5 py-1.5 xianxia-panel text-xs font-semibold text-[#f7eed6] whitespace-nowrap flex items-center gap-2">
          <span className="px-1.5 py-0.5 bg-[#e5c16a] text-[#14110b] font-mono font-bold text-[10px]">E</span>
          <span>{hud.interactHint}</span>
        </div>
      )}

      {/* BOTTOM CENTER BAR (Desktop) */}
      {!hideBottomBar && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 max-w-[98vw] pointer-events-auto">
          <div className="xianxia-panel px-2 py-1.5 flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
            {/* Fixed Primary Weapon Badge (Chuyên Tu 1 Vũ Khí) */}
            <div className="flex items-center gap-1 pr-1.5 border-r border-[#caa962]/30">
              <div
                data-testid="primary-weapon-badge"
                title={`Binh khí bản mệnh: ${weaponDef.name} (Đổi tại Luyện Khí Sư Thiết Chùy bằng 1 Tẩy Đạo Lệnh)`}
                className="h-11 px-2.5 flex flex-col items-center justify-center bg-[#182521] border border-[#caa962] text-[#fde68a] shrink-0"
              >
                <WeaponIcon weapon={hud.primaryWeapon ?? hud.weapon} className="w-4.5 h-4.5" />
                <span className="text-[8.5px] font-mono leading-tight">
                  {({ kiem: 'Kiếm', truong: 'Trượng', cung: 'Cung', dao: 'Đao', quyen: 'Quyền', quat: 'Quạt' } as const)[hud.primaryWeapon ?? hud.weapon]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {weaponDef.skills.map((skill, idx) => {
                const cd = hud.cooldowns[idx];
                const maxCd = Math.max(0.1, hud.maxCooldowns[idx]);
                const cdRatio = Math.min(1, cd / maxCd);
                return (
                  <button
                    key={skill.slot}
                    type="button"
                    tabIndex={-1}
                    aria-label={`Kỹ năng ${skill.slot}: ${skill.name}`}
                    title={`${skill.name} — ${skill.shortDesc} (${skill.mpCost} MP)`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onUseSkill(idx as 0 | 1 | 2 | 3);
                    }}
                    className={`relative w-11 h-11 sm:w-12 sm:h-12 bg-[#121916] border flex items-center justify-center overflow-hidden cursor-pointer shrink-0 ${
                      skill.isUltimate ? 'border-[#f5d376] shadow-[inset_0_0_8px_rgba(245,211,118,0.28)]' : 'border-[#8e743c] hover:border-[#f2d06b]'
                    }`}
                  >
                    <SkillIcon kind={skill.kind} color={skill.color} className="w-7 h-7" />
                    <span className="absolute top-0.5 left-1 text-[9px] font-mono font-bold text-[#f3ead2] xianxia-stroke-text">{skill.slot}</span>
                    <span className="absolute bottom-0.5 right-1 text-[8px] font-mono text-[#7dd3fc] xianxia-stroke-text">{skill.mpCost}</span>
                    {cd > 0 && <div className="absolute inset-0 bg-black/72" style={{ clipPath: `inset(${(1 - cdRatio) * 100}% 0 0 0)` }} />}
                    {cd > 0 && (
                      <span className="absolute inset-0 flex items-center justify-center text-xs font-mono font-bold text-[#fde68a] xianxia-stroke-text tabular-nums">
                        {cd.toFixed(1)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 pl-1.5 border-l border-[#caa962]/30">
              {/* Sect Ultimate [X] */}
              <button
                type="button"
                tabIndex={-1}
                aria-label={`Tuyệt kỹ môn phái ${sectDef.ultimateName}`}
                title={`[X] ${sectDef.ultimateName} — ${sectDef.ultimateDesc}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSectSkill();
                }}
                className="relative h-11 px-1.5 flex flex-col items-center justify-center bg-[#121916] border text-[9px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                style={{ borderColor: sectDef.primaryColor, color: sectDef.primaryColor }}
              >
                <span className="text-[8.5px] font-black">{sectDef.badgeText}</span>
                <span>[X]</span>
                {hud.sectSkillCooldown > 0 && (
                  <span className="absolute inset-0 bg-black/75 flex items-center justify-center font-mono text-xs font-bold text-[#fde047]">
                    {Math.ceil(hud.sectSkillCooldown)}
                  </span>
                )}
              </button>

              {/* Formation [N] */}
              <button
                type="button"
                tabIndex={-1}
                aria-label={`Khai triển ${activeFormDef.name}`}
                title={`[N] ${activeFormDef.name} — ${activeFormDef.desc}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onActivateFormation();
                }}
                className="relative h-11 px-1.5 flex flex-col items-center justify-center bg-[#111c22] border border-[#38bdf8] text-[#bae6fd] text-[9px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Trận [N]</span>
                {hud.formation.cooldown > 0 && (
                  <span className="absolute inset-0 bg-black/75 flex items-center justify-center font-mono text-xs font-bold text-[#fde047]">
                    {Math.ceil(hud.formation.cooldown)}
                  </span>
                )}
              </button>

              {/* Talisman [Y] */}
              <button
                type="button"
                tabIndex={-1}
                aria-label={`Kích hoạt ${equippedTalDef.name}`}
                title={`[Y] ${equippedTalDef.name} — ${equippedTalDef.desc}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onActivateTalisman();
                }}
                className="relative h-11 px-1.5 flex flex-col items-center justify-center bg-[#211a0e] border border-[#fde047] text-[#fde68a] text-[9px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <ScrollText className="w-3.5 h-3.5" />
                <span>Phù {totalTalCount}</span>
                {hud.talismans.cooldown > 0 && (
                  <span className="absolute inset-0 bg-black/75 flex items-center justify-center font-mono text-xs font-bold text-[#fde047]">
                    {Math.ceil(hud.talismans.cooldown)}
                  </span>
                )}
              </button>

              {/* Auto-Battle [Z] */}
              <button
                type="button"
                tabIndex={-1}
                aria-label="Bật tắt Tự Động Chiến Đấu"
                title="[Z] Tự động chiến đấu (dã ngoại)"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleAutoBattle();
                }}
                className={`h-11 px-1.5 flex flex-col items-center justify-center border text-[9px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                  hud.autoBattle ? 'bg-[#166534] border-[#4ade80] text-white' : 'bg-[#121916] border-[#6b5a34] text-[#d6cbb3]'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>AUTO</span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Uống Hồi Nguyên Đan nhanh"
                title="Uống Hồi Nguyên Đan [R]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onUsePill();
                }}
                className="h-11 px-1.5 flex flex-col items-center justify-center bg-[#121916] border border-[#8e743c] hover:border-[#f2d06b] text-[#f5d376] text-[9px] font-semibold cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              >
                <PillIcon className="w-3.5 h-3.5 mb-0.5" />
                <span>Đan {hud.inventory.healPills}</span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Bật tắt Ngự Kiếm Phi Hành"
                title="Ngự Kiếm Phi Hành [F]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleFlight();
                }}
                className={`h-11 sm:h-12 px-2 flex flex-col items-center justify-center border text-[10px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  hud.isFlying ? 'bg-[#1c4640] border-[#6be0c2] text-[#e8fff9]' : 'bg-[#121916] border-[#6b5a34] text-[#e8dcc0] hover:border-[#e5c16a]'
                }`}
              >
                <FlightSwordIcon className="w-4 h-4" />
                <span>Kiếm [F]</span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Triệu hồi hoặc thu hồi Thú Cưỡi"
                title="Thú Cưỡi [G]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMount();
                }}
                className={`h-11 sm:h-12 px-2 flex flex-col items-center justify-center border text-[10px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  hud.activeMount !== 'none' ? 'bg-[#1f3952] border-[#7dd3fc] text-[#e0f2fe]' : 'bg-[#121916] border-[#6b5a34] text-[#e8dcc0] hover:border-[#e5c16a]'
                }`}
              >
                <Sparkles className="w-4 h-4 mb-0.5" />
                <span>Thú [G]</span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Triệu hồi Đồng Hành"
                title="Đồng Hành [H]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleCompanion();
                }}
                className={`h-11 sm:h-12 px-2 flex flex-col items-center justify-center border text-[10px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                  hud.companion.activeId ? 'bg-[#1c3d35] border-[#6be0c2] text-[#e8fff9]' : 'bg-[#121916] border-[#6b5a34] text-[#e8dcc0] hover:border-[#e5c16a]'
                }`}
              >
                <Users className="w-4 h-4 mb-0.5" />
                <span>Bạn [H]</span>
              </button>

              {hud.companion.activeId && (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Kỹ Năng Hợp Kích"
                  title="Chiêu Hợp Kích [V] (25s CD)"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onComboSkill();
                  }}
                  className="relative h-11 sm:h-12 px-2 flex flex-col items-center justify-center bg-[#23152a] border border-[#d8b4fe] text-[#f3e8ff] text-[10px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Shield className="w-4 h-4 mb-0.5" />
                  <span>Hợp [V]</span>
                  {hud.comboCooldown > 0 && (
                    <span className="absolute inset-0 bg-black/75 flex items-center justify-center font-mono text-xs font-bold text-[#fde047]">
                      {Math.ceil(hud.comboCooldown)}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                tabIndex={-1}
                aria-label="Mở túi đồ"
                title="Túi đồ [I]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenModal('inventory');
                }}
                className="h-11 sm:h-12 px-2 flex flex-col items-center justify-center bg-[#121916] border border-[#6b5a34] hover:border-[#e5c16a] text-[#e8dcc0] text-[10px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Backpack className="w-4 h-4 mb-0.5" />
                <span>Túi [I]</span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Mở Nhân Vật & Trang Bị"
                title="Nhân Vật & Pháp Bảo [C]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenModal('character');
                }}
                className="h-11 sm:h-12 px-2 flex flex-col items-center justify-center bg-[#121916] border border-[#6b5a34] hover:border-[#e5c16a] text-[#fde68a] text-[10px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-4 h-4 mb-0.5" />
                <span>Trang [C]</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
