import { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  Coins,
  HelpCircle,
  Package,
  ScrollText,
  Sparkles,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { WEAPONS, WEAPON_ORDER } from '../game/data';
import { GEMS, RARITIES } from '../game/LootSystem';
import { SHARED_STASH_CAPACITY } from '../game/saveSlots';
import {
  BATTLE_TALISMANS,
  DAILY_FORTUNES,
  MERIT_SET_SLOTS,
  SECTS,
  SECT_ORDER,
  SECT_RANKS,
  TALISMAN_ORDER,
} from '../game/SectMeridianData';
import {
  AccountSaveStore,
  BattleTalismanId,
  EquipSlot,
  GemKind,
  HudSnapshot,
  SectPathId,
  SharedStashItem,
  WeaponId,
} from '../game/types';
import { WeaponIcon } from './Icons';

// 1) 5 Đại Môn Phái Selection Modal (New game & Bia Đá Tông Môn token swap)
export function SectSelectModal({
  mode,
  currentSect,
  playerName,
  tokenCount,
  onSelectSect,
  onClose,
}: {
  mode: 'new_game' | 'swap';
  currentSect: SectPathId;
  playerName?: string;
  tokenCount?: number;
  onSelectSect: (sect: SectPathId, primaryWeapon?: WeaponId) => void;
  onClose: () => void;
}) {
  const [selectedSect, setSelectedSect] = useState<SectPathId>(currentSect);
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponId>(SECTS[currentSect].recommendedWeapon);

  const recommended = SECTS[selectedSect].recommendedWeapon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5" role="dialog" aria-label="Chọn Đại Môn Phái">
      <div className="xianxia-panel w-full max-w-5xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-4 border-2 border-[#e5c16a]">
        <div className="flex items-center justify-between gap-3 border-b border-[#caa962]/30 pb-3">
          <div>
            <h2 className="text-2xl font-bold text-[#fde68a]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              {mode === 'new_game'
                ? `Nhập Môn Tu Luyện · ${playerName || 'Đạo Hữu'}`
                : 'Bia Đá Tông Môn · Cải Nhập Môn Phái'}
            </h2>
            <p className="text-xs text-[#d6cbb3]">
              {mode === 'new_game'
                ? 'Chọn 1 trong 5 Đại Con Đường và 1 Binh Khí Bản Mệnh duy nhất (chuyên tu suốt hành trình).'
                : `Cần 1 Tẩy Đạo Lệnh (đang có: ${tokenCount ?? 0}). Mua tại Chưởng Quỹ (500 Linh Thạch).`}
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {SECT_ORDER.map((id) => {
            const s = SECTS[id];
            const isCurrent = mode === 'swap' && currentSect === id;
            const isSelected = mode === 'new_game' && selectedSect === id;
            const disabled = isCurrent || (mode === 'swap' && (tokenCount ?? 0) <= 0);
            return (
              <div
                key={id}
                onClick={() => {
                  if (mode === 'new_game') {
                    setSelectedSect(id);
                    setSelectedWeapon(s.recommendedWeapon);
                  }
                }}
                className={`p-3.5 bg-[#101714] border-2 flex flex-col justify-between gap-3 transition-all ${
                  mode === 'new_game' ? 'cursor-pointer' : ''
                } ${isSelected ? 'ring-2 ring-[#fde047] bg-[#16231e]' : ''}`}
                style={{ borderColor: isSelected ? '#fde047' : s.primaryColor }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 text-[10px] font-black border"
                      style={{ color: s.primaryColor, borderColor: s.primaryColor, backgroundColor: '#0a0f0d' }}
                    >
                      {s.badgeText}
                    </span>
                    <span className="text-[10.5px] font-semibold" style={{ color: s.secondaryColor }}>
                      {s.shortName}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#f7eed6]">{s.name}</div>
                  <div className="p-2 bg-[#161e1b] border border-white/10 text-[10.5px] text-[#e8dcc0] leading-snug">
                    <div className="font-bold text-[#fde68a] mb-0.5">Nội Tại:</div>
                    {s.passiveSummary}
                  </div>
                  <div className="p-2 bg-[#161e1b] border border-white/10 text-[10.5px] text-[#d6cbb3] leading-snug">
                    <div className="font-bold mb-0.5" style={{ color: s.primaryColor }}>
                      [X] {s.ultimateName}
                    </div>
                    {s.ultimateDesc}
                  </div>
                </div>

                {mode === 'new_game' ? (
                  <div className="text-center py-1 text-[10.5px] font-bold border" style={{ borderColor: isSelected ? '#fde047' : s.primaryColor, color: isSelected ? '#fde047' : s.secondaryColor }}>
                    {isSelected ? 'Đang Chọn ✓' : 'Chọn Môn Phái'}
                  </div>
                ) : (
                  <button
                    type="button"
                    data-select-sect={id}
                    disabled={disabled}
                    onClick={() => onSelectSect(id)}
                    className="w-full py-2 text-xs font-bold border text-[#0b100e] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: isCurrent ? '#334155' : s.primaryColor,
                      borderColor: s.secondaryColor,
                      color: isCurrent ? '#e2e8f0' : '#08100e',
                    }}
                  >
                    {isCurrent ? 'Đang Gia Nhập' : 'Đổi Môn Phái'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {mode === 'new_game' && (
          <div className="p-3.5 bg-[#0f1613] border border-[#caa962] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-[#fde68a]">Chọn 1 Binh Khí Bản Mệnh (Chuyên Tu Duy Nhất)</div>
                <div className="text-[11px] text-[#cbd5e1]">
                  80% trang bị vũ khí rơi ra sẽ theo hệ bạn chọn. Đổi vũ khí sau này tại <strong className="text-[#fde047]">Luyện Khí Sư Thiết Chùy</strong> bằng 1 Tẩy Đạo Lệnh.
                </div>
              </div>
              <span className="text-[10.5px] font-mono text-[#6be0c2]">
                Hợp phái {SECTS[selectedSect].shortName}: {WEAPONS[recommended].name}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {WEAPON_ORDER.map((wId) => {
                const w = WEAPONS[wId];
                const active = selectedWeapon === wId;
                const isRec = recommended === wId;
                return (
                  <button
                    key={wId}
                    type="button"
                    data-select-weapon={wId}
                    onClick={() => setSelectedWeapon(wId)}
                    className={`relative p-2.5 border text-left flex flex-col gap-1 cursor-pointer transition-all ${
                      active
                        ? 'bg-[#1f332c] border-[#fde047] ring-1 ring-[#fde047]'
                        : 'bg-[#121a17] border-[#423b2c] hover:border-[#caa962]'
                    }`}
                  >
                    {isRec && (
                      <span className="absolute top-1 right-1 px-1 text-[8.5px] font-bold bg-[#b45309] text-[#fef3c7]">
                        Gợi ý
                      </span>
                    )}
                    <div className="flex items-center gap-1.5">
                      <WeaponIcon weapon={wId} className="w-5 h-5" />
                      <span className="text-xs font-bold text-[#fef3c7]">{w.name}</span>
                    </div>
                    <span className="text-[10px] font-mono" style={{ color: w.accent }}>
                      {w.element}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                data-select-sect={selectedSect}
                onClick={() => onSelectSect(selectedSect, selectedWeapon)}
                className="px-6 py-2.5 text-sm font-bold bg-[#b53425] hover:bg-[#cc3e2d] border-2 border-[#fde047] text-[#fff7e2] cursor-pointer shadow-lg"
              >
                Nhập Môn {SECTS[selectedSect].shortName} · Cầm {WEAPONS[selectedWeapon].name} →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 2) Random Encounter (Kỳ Ngộ) Modal
export function EncounterModal({
  hud,
  onChoose,
  onClose,
}: {
  hud: HudSnapshot;
  onChoose: (idx: 0 | 1) => void;
  onClose: () => void;
}) {
  const enc = hud.randomEncounter;
  if (!enc || !enc.active) return null;

  const choices: Record<typeof enc.kind, [string, string]> = {
    hermit: [
      'Hành lễ thụ giáo (+120 Tu Vi · Đạo Tâm +15 Thanh Tịnh)',
      'Đoạt cơ duyên (+140 Linh Thạch · Đạo Tâm -15 Cuồng Ngạo)',
    ],
    meteor: [
      'Thu thập ôn hòa (+90 Thạch & +2 Hàn Băng · Đạo Tâm +8)',
      'Cường luyện Vẫn Thạch (1 Trang bị Địa Phẩm · Đạo Tâm -10)',
    ],
    merchant: [
      'Mua Hộp Bảo Vật (-80 Thạch → +1 Hộ Kiếp Đan & +1 Tẩy Tủy Đan)',
      'Từ chối thanh tĩnh (+5 Đạo Tâm)',
    ],
    demon_stele: [
      'Phá giải Tâm Ma (+15% Công kích 90s · Đạo Tâm +20)',
      'Thôn phệ Ma Khí (+25% Chí mạng 90s · Đạo Tâm -20)',
    ],
  };

  const pair = choices[enc.kind];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-label="Kỳ Ngộ">
      <div className="xianxia-panel w-full max-w-lg p-5 space-y-4 border-2 border-[#fde047]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <div>
            <div className="text-[10.5px] font-mono text-[#fde047] uppercase">Kỳ Ngộ Ngẫu Nhiên</div>
            <h2 className="text-xl font-bold text-[#fef3c7]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              {enc.title}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs sm:text-sm text-[#e8dcc0] leading-relaxed">{enc.subtitle}</p>
        <div className="text-[11px] font-mono text-[#7dd3fc]">
          Đạo Tâm hiện tại: <strong>{hud.daoTam}</strong> ({hud.daoTamBuffText || 'Tự Tại'})
        </div>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onChoose(0)}
            className="w-full p-3 text-left text-xs font-semibold bg-[#132924] hover:bg-[#1b3d35] border border-[#38bdf8] text-[#e0f2fe] cursor-pointer"
          >
            1. {pair[0]}
          </button>
          <button
            type="button"
            onClick={() => onChoose(1)}
            className="w-full p-3 text-left text-xs font-semibold bg-[#291518] hover:bg-[#3d1e22] border border-[#f87171] text-[#fee2e2] cursor-pointer"
          >
            2. {pair[1]}
          </button>
        </div>
      </div>
    </div>
  );
}

// 3) Daily Quests Modal (Rương Cơ Duyên Hàng Ngày)
export function DailyQuestsModal({
  hud,
  onClaimChest,
  onClose,
}: {
  hud: HudSnapshot;
  onClaimChest: () => void;
  onClose: () => void;
}) {
  const dq = hud.dailyQuests;
  const allDone = dq.items.every((i) => i.done);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" role="dialog" aria-label="Nhiệm Vụ Hàng Ngày">
      <div className="xianxia-panel w-full max-w-lg p-5 space-y-4 border border-[#fde047]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <div>
            <h2 className="text-xl font-bold text-[#fde68a]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              Cơ Duyên Hàng Ngày
            </h2>
            <div className="text-[11px] font-mono text-[#7dd3fc]">{dq.dateKey}</div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {dq.items.map((item) => {
            const pct = Math.min(100, Math.round((item.progress / Math.max(1, item.target)) * 100));
            return (
              <div key={item.id} className={`p-3 border bg-[#111815] space-y-1.5 ${item.done ? 'border-[#4ade80]' : 'border-[#5e4d2c]'}`}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className={item.done ? 'text-[#4ade80]' : 'text-[#f7eed6]'}>{item.title}</span>
                  <span className="font-mono text-[#fde047]">
                    {item.done ? 'Hoàn thành ✓' : `${item.progress}/${item.target}`}
                  </span>
                </div>
                <div className="text-[11px] text-[#b8b09c]">{item.desc}</div>
                <div className="h-2 bg-[#0c110f] border border-white/10 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#0ea5e9] to-[#4ade80]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-[#1d170c] border border-[#fde047] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#fef3c7]">
            <div className="font-bold text-[#fde047]">Rương Cơ Duyên Hàng Ngày</div>
            <div className="text-[11px] text-[#d6cbb3]">+250 Linh Thạch · +1 Tụ Linh Phù · +15% Pity Boss</div>
          </div>
          <button
            type="button"
            disabled={!allDone || dq.chestClaimed}
            onClick={onClaimChest}
            className="px-4 py-2 text-xs font-bold bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border border-white disabled:opacity-40 cursor-pointer"
          >
            {dq.chestClaimed ? 'Đã Nhận Hôm Nay' : allDone ? 'Mở Rương!' : 'Chưa Hoàn Thành'}
          </button>
        </div>
      </div>
    </div>
  );
}

// 4) Shared Account Vault (Rương Bảo Khố Chung — 16 slots)
export function SharedStashModal({
  hud,
  accountStore,
  onDepositGear,
  onDepositResource,
  onWithdraw,
  onClose,
}: {
  hud: HudSnapshot;
  accountStore: AccountSaveStore;
  onDepositGear: (uid: string) => void;
  onDepositResource: (kind: 'gem' | 'guard_pill' | 'pet_egg' | 'material', amount: number, gemKind?: GemKind, materialKey?: SharedStashItem['materialKey']) => void;
  onWithdraw: (stashId: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5" role="dialog" aria-label="Rương Bảo Khố Chung">
      <div className="xianxia-panel w-full max-w-4xl max-h-[88vh] overflow-y-auto p-4 sm:p-5 space-y-4 border-2 border-[#fde047]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <div>
            <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              <Package className="w-5 h-5 text-[#fde047]" />
              Rương Bảo Khố Chung ({accountStore.sharedStash.length}/{SHARED_STASH_CAPACITY})
            </h2>
            <p className="text-[11px] text-[#d6cbb3]">
              Chuyển trang bị, Ngọc Khảm, Hộ Kiếp Đan, Trứng Linh Thú và nguyên liệu Boss giữa 3 ô lưu nhân vật.
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Vault Slots */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[#fde68a]">Trong Rương Chung</div>
          {accountStore.sharedStash.length === 0 ? (
            <div className="p-4 text-center text-xs text-[#9ca3af] bg-[#101714] border border-[#423b2c]">
              Rương Bảo Khố Chung hiện đang trống.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {accountStore.sharedStash.map((item) => {
                const rar = RARITIES[item.rarity ?? 'linh'];
                return (
                  <div key={item.id} className="p-2 bg-[#111815] border flex flex-col justify-between gap-1.5" style={{ borderColor: rar.border }}>
                    <div>
                      <div className="text-[11px] font-bold truncate" style={{ color: rar.color }}>
                        {item.label}
                      </div>
                      <div className="text-[10px] font-mono text-[#d6cbb3]">
                        {item.kind === 'equip' ? 'Trang bị' : `Số lượng: x${item.amount}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onWithdraw(item.id)}
                      className="w-full py-1 text-[10px] font-bold bg-[#1d443d] hover:bg-[#275c52] border border-[#6be0c2] text-white cursor-pointer"
                    >
                      Rút Về Ô #{hud.activeSlot + 1}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Deposit Rare Mats */}
        <div className="p-3 bg-[#101714] border border-[#5e4d2c] space-y-2">
          <div className="text-xs font-bold text-[#6be0c2]">Gửi Nhanh Tài Nguyên Hiếm</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              disabled={hud.inventory.guardPills <= 0}
              onClick={() => onDepositResource('guard_pill', 1)}
              className="px-2.5 py-1 text-[10.5px] font-semibold bg-[#182420] border border-[#caa962] text-[#fde68a] disabled:opacity-35 cursor-pointer"
            >
              Gửi 1 Hộ Kiếp Đan ({hud.inventory.guardPills})
            </button>
            <button
              type="button"
              disabled={hud.inventory.petEggs <= 0}
              onClick={() => onDepositResource('pet_egg', 1)}
              className="px-2.5 py-1 text-[10.5px] font-semibold bg-[#182420] border border-[#caa962] text-[#fda4af] disabled:opacity-35 cursor-pointer"
            >
              Gửi 1 Trứng Linh Thú ({hud.inventory.petEggs})
            </button>
            {(Object.keys(GEMS) as GemKind[]).map((gk) => {
              const cnt = hud.inventory.gems[gk] ?? 0;
              return (
                <button
                  key={gk}
                  type="button"
                  disabled={cnt <= 0}
                  onClick={() => onDepositResource('gem', 1, gk)}
                  className="px-2 py-1 text-[10.5px] font-semibold bg-[#182420] border border-[#423b2c] disabled:opacity-35 cursor-pointer"
                  style={{ color: GEMS[gk].color }}
                >
                  +{GEMS[gk].name} ({cnt})
                </button>
              );
            })}
            {(
              [
                ['dragonPearls', 'Long Châu', hud.inventory.dragonPearls],
                ['iceCrystals', 'Hàn Băng', hud.inventory.iceCrystals],
                ['eastSeaPearls', 'Đông Hải Minh Châu', hud.inventory.eastSeaPearls],
              ] as const
            ).map(([k, lbl, cnt]) => (
              <button
                key={k}
                type="button"
                disabled={cnt <= 0}
                onClick={() => onDepositResource('material', 1, undefined, k)}
                className="px-2 py-1 text-[10.5px] font-semibold bg-[#162026] border border-[#38bdf8]/60 text-[#bae6fd] disabled:opacity-35 cursor-pointer"
              >
                Gửi 1 {lbl} ({cnt})
              </button>
            ))}
          </div>
        </div>

        {/* Deposit Gear from Bag */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[#fde68a]">Gửi Trang Bị Từ Túi ({hud.bagGear.length})</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 max-h-[200px] overflow-y-auto pr-1">
            {hud.bagGear.map((eq) => {
              const rar = RARITIES[eq.rarity];
              return (
                <div key={eq.uid} className="p-2 bg-[#111815] border flex items-center justify-between gap-2" style={{ borderColor: rar.border }}>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold truncate" style={{ color: rar.color }}>{eq.name}</div>
                    <div className="text-[9.5px] font-mono text-[#b8b09c]">{rar.name}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDepositGear(eq.uid)}
                    className="px-2 py-1 text-[10px] font-bold bg-[#92400e] border border-[#fde047] text-white cursor-pointer shrink-0"
                  >
                    Gửi
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// 5) Merit Shop (Công Huân & 4 Bộ Trang Bị Thế Lực)
export function MeritShopModal({
  hud,
  onBuyPiece,
  onEnterBattlefield,
  onClose,
}: {
  hud: HudSnapshot;
  onBuyPiece: (slot: EquipSlot) => void;
  onEnterBattlefield: () => void;
  onClose: () => void;
}) {
  const sect = SECTS[hud.sectPath ?? 'chinh_dao'];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5" role="dialog" aria-label="Cửa Hàng Công Huân">
      <div className="xianxia-panel w-full max-w-3xl max-h-[88vh] overflow-y-auto p-4 sm:p-5 space-y-4 border-2 border-[#c8a252]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <div>
            <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              <Trophy className="w-5 h-5 text-[#fde047]" />
              Công Huân Môn Phái · {sect.shortName}
            </h2>
            <div className="text-xs font-mono text-[#7dd3fc]">
              Điểm Công Huân: <strong>{hud.meritPoints}</strong> · Cấp bậc: <strong style={{ color: sect.primaryColor }}>{hud.sectRankName}</strong> (+{hud.sectRankBonusPct}% HP &amp; ATK)
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Sect Ranks */}
        <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
          {SECT_RANKS.map((r) => {
            const reached = hud.meritPoints >= r.minMerit;
            return (
              <div
                key={r.id}
                className={`p-1.5 border ${reached ? 'bg-[#1a2e28] border-[#6be0c2] text-[#e8fff9]' : 'bg-[#101614] border-[#423b2c] text-[#7a827f]'}`}
              >
                <div className="font-bold truncate">{r.name}</div>
                <div className="font-mono">{r.minMerit}đ · +{r.bonusPct}%</div>
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-[#101714] border border-[#5e4d2c] text-xs space-y-1">
          <div className="font-bold" style={{ color: sect.primaryColor }}>{sect.setName}</div>
          <div className="text-[#bbf7d0]">• 2 Món: {sect.set2BonusDesc}</div>
          <div className="text-[#fde68a]">• 4 Món: {sect.set4BonusDesc}</div>
          {hud.setBonusSummary && <div className="font-mono text-[#7dd3fc] pt-1">Hiện tại: {hud.setBonusSummary}</div>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {MERIT_SET_SLOTS.map((p) => {
            const rar = RARITIES[p.rarity];
            const canBuy = hud.meritPoints >= p.costMerit;
            return (
              <div key={p.id} className="p-3 bg-[#111815] border flex flex-col justify-between gap-2" style={{ borderColor: rar.border }}>
                <div>
                  <div className="flex justify-between text-xs font-bold">
                    <span style={{ color: rar.color }}>{p.name}</span>
                    <span className="font-mono text-[#fde047]">{p.costMerit} Công Huân</span>
                  </div>
                  <div className="text-[11px] text-[#d6cbb3] mt-0.5">Phẩm {rar.name} · Thuộc {sect.setName}</div>
                </div>
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onBuyPiece(p.slot)}
                  className="py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white disabled:opacity-40 cursor-pointer"
                >
                  Đổi Trang Bị
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onEnterBattlefield}
            className="px-5 py-2 text-xs font-bold bg-[#1d443d] hover:bg-[#275c52] border border-[#6be0c2] text-[#e8fff9] flex items-center gap-1.5 cursor-pointer"
          >
            <Swords className="w-4 h-4" />
            Tiến Vào Cổ Chiến Trường 5v5
          </button>
        </div>
      </div>
    </div>
  );
}

// 6) Thiên Cơ Lão Nhân Daily Divination Modal (3-coin flip)
export function DivinationModal({
  hud,
  onPerform,
  onClose,
}: {
  hud: HudSnapshot;
  onPerform: () => void;
  onClose: () => void;
}) {
  const [flipping, setFlipping] = useState(false);
  const activeDef = hud.divination.activeBuff ? DAILY_FORTUNES[hud.divination.activeBuff] : null;

  const handleFlip = () => {
    if (hud.divination.usedToday || flipping) return;
    setFlipping(true);
    window.setTimeout(() => {
      onPerform();
      setFlipping(false);
    }, 850);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-label="Gieo Quẻ Thiên Cơ">
      <div className="xianxia-panel w-full max-w-md p-5 text-center space-y-4 border-2 border-[#fde047]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <h2 className="text-xl font-bold text-[#fde68a]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            Thiên Cơ Lão Nhân · Gieo Quẻ
          </h2>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#d6cbb3]">
          Mỗi ngày được gieo miễn phí 1 quẻ 3 đồng xu cổ, nhận phước lành suốt cả ngày hôm nay!
        </p>

        <div className="flex items-center justify-center gap-4 py-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className={`w-12 h-12 rounded-full border-2 border-[#fde047] bg-[#2a200e] flex items-center justify-center text-[#fde047] font-bold ${
                flipping ? 'animate-spin' : ''
              }`}
            >
              <Coins className="w-6 h-6" />
            </div>
          ))}
        </div>

        {activeDef ? (
          <div className="p-3 bg-[#131d19] border-2 space-y-1" style={{ borderColor: activeDef.color }}>
            <div className="text-base font-bold" style={{ color: activeDef.color }}>
              {activeDef.name}
            </div>
            <div className="text-xs text-[#f3ead2]">{activeDef.desc}</div>
            <div className="text-[10px] font-mono text-[#9ca3af] pt-1">Đã nhận quẻ hôm nay · Quay lại vào ngày mai</div>
          </div>
        ) : (
          <button
            type="button"
            disabled={flipping}
            onClick={handleFlip}
            className="px-6 py-2.5 text-sm font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white cursor-pointer disabled:opacity-50"
          >
            {flipping ? 'Đang bấm quẻ Thiên Cơ...' : 'Gieo Quẻ Miễn Phí'}
          </button>
        )}
      </div>
    </div>
  );
}

// 7) Talisman Crafting Desk Modal (2.5s 4-node trace minigame -> Kim Phù x1.5)
export function TalismanCraftModal({
  hud,
  onCraft,
  onEquip,
  onClose,
}: {
  hud: HudSnapshot;
  onCraft: (id: BattleTalismanId, isPerfect: boolean) => void;
  onEquip: (id: BattleTalismanId) => void;
  onClose: () => void;
}) {
  const [craftingId, setCraftingId] = useState<BattleTalismanId | null>(null);
  const [hitNodes, setHitNodes] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!craftingId) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          window.clearInterval(timer);
          onCraft(craftingId, false);
          setCraftingId(null);
          setHitNodes([]);
          return 0;
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [craftingId, onCraft]);

  const startDraw = (id: BattleTalismanId) => {
    setCraftingId(id);
    setHitNodes([]);
    setTimeLeft(2.5);
  };

  const clickNode = (n: number) => {
    if (!craftingId || hitNodes.includes(n)) return;
    const next = [...hitNodes, n];
    setHitNodes(next);
    if (next.length >= 4) {
      const targetId = craftingId;
      setCraftingId(null);
      setHitNodes([]);
      setTimeLeft(0);
      onCraft(targetId, true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5" role="dialog" aria-label="Bàn Vẽ Phù Lục">
      <div className="xianxia-panel w-full max-w-2xl max-h-[88vh] overflow-y-auto p-4 sm:p-5 space-y-4 border-2 border-[#fde047]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <div>
            <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              <ScrollText className="w-5 h-5 text-[#fde047]" />
              Bàn Vẽ Phù Lục Chiến Đấu [Y]
            </h2>
            <div className="text-[11px] font-mono text-[#7dd3fc]">
              Linh Thạch: {hud.inventory.spiritStones} · Huyết Thảo: {hud.inventory.bloodHerbs}
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {craftingId ? (
          <div className="p-4 bg-[#1c160c] border-2 border-[#fde047] text-center space-y-3">
            <div className="text-sm font-bold text-[#fde047]">
              Vẽ Ấn {BATTLE_TALISMANS[craftingId].name} — Còn {timeLeft.toFixed(1)}s
            </div>
            <p className="text-xs text-[#e8dcc0]">
              Chạm đủ 4 điểm linh văn trước khi hết giờ để luyện thành <strong>Kim Phù (x1.5 uy lực)</strong>!
            </p>
            <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto py-3">
              {[0, 1, 2, 3].map((n) => {
                const done = hitNodes.includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => clickNode(n)}
                    className={`h-16 border-2 font-bold text-sm cursor-pointer flex items-center justify-center gap-1 ${
                      done ? 'bg-[#166534] border-[#4ade80] text-white' : 'bg-[#2a1f0f] border-[#fde047] text-[#fde68a] hover:bg-[#3d2d15]'
                    }`}
                  >
                    {done ? <Check className="w-5 h-5" /> : <Sparkles className="w-4 h-4" />}
                    <span>Ấn {n + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TALISMAN_ORDER.map((tid) => {
              const def = BATTLE_TALISMANS[tid];
              const counts = hud.talismans.counts[tid] ?? { normal: 0, gold: 0 };
              const equipped = hud.talismans.equipped === tid;
              const canCraft = hud.inventory.spiritStones >= def.stoneCost && hud.inventory.bloodHerbs >= def.herbCost;
              return (
                <div key={tid} className="p-3 bg-[#111815] border space-y-2" style={{ borderColor: equipped ? '#fde047' : '#5e4d2c' }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold" style={{ color: def.color }}>{def.name}</span>
                    <span className="text-[10.5px] font-mono text-[#e8dcc0]">
                      Thường: {counts.normal} · <span className="text-[#fde047]">Kim: {counts.gold}</span>
                    </span>
                  </div>
                  <div className="text-[11px] text-[#d6cbb3]">{def.desc}</div>
                  <div className="text-[10px] font-mono text-[#fde68a]">
                    Cần: {def.stoneCost} Thạch · {def.herbCost} Huyết Thảo
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={!canCraft}
                      onClick={() => startDraw(tid)}
                      className="flex-1 py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white disabled:opacity-40 cursor-pointer"
                    >
                      Vẽ Phù
                    </button>
                    <button
                      type="button"
                      onClick={() => onEquip(tid)}
                      className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                        equipped ? 'bg-[#1d443d] border-[#6be0c2] text-[#e8fff9]' : 'bg-[#161f1b] border-[#7c6638] text-[#e8dcc0]'
                      }`}
                    >
                      {equipped ? 'Đang gắn [Y]' : 'Gắn [Y]'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// 8) Newbie Guide Modal (? / F1 — 2 tabs)
export function GuideModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<'controls' | 'roadmap'>('controls');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5" role="dialog" aria-label="Hướng Dẫn Tân Thủ">
      <div className="xianxia-panel w-full max-w-2xl max-h-[88vh] overflow-y-auto p-4 sm:p-5 space-y-4 border-2 border-[#6be0c2]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            <HelpCircle className="w-5 h-5 text-[#6be0c2]" />
            Cẩm Nang Tân Thủ · Nghịch Thiên v1.0
          </h2>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('controls')}
            className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
              tab === 'controls' ? 'bg-[#253b35] border-[#fde047] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
            }`}
          >
            Điều Khiển &amp; Phím Tắt
          </button>
          <button
            type="button"
            onClick={() => setTab('roadmap')}
            className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
              tab === 'roadmap' ? 'bg-[#253b35] border-[#fde047] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
            }`}
          >
            Lộ Trình Tu Tiên
          </button>
        </div>

        {tab === 'controls' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#e8dcc0]">
            {[
              ['WASD / Joystick', 'Di chuyển nhân vật'],
              ['Click / ĐÁNH', 'Tấn công thường theo binh khí bản mệnh'],
              ['1 · 2 · 3 · 4', '4 kỹ năng Ngũ Hành của binh khí bản mệnh'],
              ['X', 'Tuyệt kỹ độc quyền Môn Phái (20s CD)'],
              ['O', 'Mở Tổ Đội Co-op (4 người, tặng quà & Tỷ Thí 1v1)'],
              ['N', 'Khai triển Chiến Trận Pháp (12s)'],
              ['Y', 'Kích hoạt Phù Lục chiến đấu'],
              ['Z', 'Bật/Tắt Tự Động Chiến Đấu (bản đồ dã ngoại)'],
              ['R', 'Uống nhanh Hồi Nguyên Đan'],
              ['E', 'Tương tác NPC, Rương, Linh Điền, Kỳ Ngộ'],
              ['F / G', 'Ngự Kiếm Phi Hành / Thú Cưỡi'],
              ['B / SPACE', 'Độ Thiên Kiếp / Chống Sét & Kéo Cần Câu'],
              ['C / I / K', 'Nhân Vật & Kinh Mạch / Túi Đồ / Sổ Tay'],
              ['M / T', 'Bản Đồ 10 Vùng / Võ Đài Quân Anh Bảng'],
              ['P / Esc / F1', 'Chụp Ảnh Lưu Máy / Tạm Dừng / Hướng Dẫn'],
            ].map(([k, v]) => (
              <div key={k} className="p-2 bg-[#111815] border border-[#423b2c] flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#fde047] shrink-0">{k}</span>
                <span className="text-right text-[#d6cbb3]">{v}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2 text-xs text-[#e8dcc0] leading-relaxed">
            <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]">
              <strong className="text-[#6be0c2]">1. Luyện Khí (Tầng 1–3):</strong> Chọn 1 trong 5 Môn Phái, nhận nhiệm vụ Cáo Thị, gieo quẻ Thiên Cơ mỗi ngày và vào Rừng Yêu Thú săn quái.
            </div>
            <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]">
              <strong className="text-[#38bdf8]">2. Trúc Cơ (Sơ → Viên Mãn):</strong> Mở Băng Nguyên, Bí Cảnh Tiên Khư, Sa Mạc Cổ Mộ, Cổ Chiến Trường 5v5 (đổi Bộ Công Huân) và Tháp Trấn Yêu.
            </div>
            <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]">
              <strong className="text-[#fde047]">3. Kim Đan → Hóa Thần:</strong> Khám phá Đông Hải Tiên Đảo săn Hải Long Vương Ngư &amp; Boss Đông Hải Giao Vương, vẽ Kim Phù, đúc Thần Binh và tẩy luyện dòng thuộc tính.
            </div>
            <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]">
              <strong className="text-[#c084fc]">4. Phi Thăng Tiên Giới:</strong> Đạt Hóa Thần &amp; trảm Thiên Ma Đế (hoặc vượt Tầng 15 Tháp) để Phi Thăng lên Địa Tiên, Thiên Tiên, Kim Tiên.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 9) Photo Mode Bottom Bar (HUD hidden while world keeps animating)
export function PhotoModeBar({
  onCapture,
  onExit,
}: {
  onCapture: () => void;
  onExit: () => void;
}) {
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 xianxia-panel px-4 py-2.5 border-2 border-[#fde047] flex items-center gap-3">
      <Camera className="w-4 h-4 text-[#fde047]" />
      <span className="text-xs font-bold text-[#fde68a]">Chế Độ Chụp Ảnh Tiên Cảnh</span>
      <button
        type="button"
        onClick={onCapture}
        className="px-3.5 py-1.5 text-xs font-bold bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border border-white cursor-pointer"
      >
        Chụp Ảnh Lưu Máy (PNG)
      </button>
      <button
        type="button"
        onClick={onExit}
        className="px-3 py-1.5 text-xs font-semibold bg-[#1a221f] hover:bg-[#2a3833] border border-[#7c6638] text-[#e8dcc0] cursor-pointer"
      >
        Thoát (P)
      </button>
    </div>
  );
}
