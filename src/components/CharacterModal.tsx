import { useState } from 'react';
import {
  CONSUMABLE_DEFS,
  GEMS,
  RARITIES,
  compareEquipDelta,
  getEffectivePrimary,
  getEffectiveSecondary,
  getEnhanceCostStones,
  salvageRarityStones,
} from '../game/LootSystem';
import {
  BACK_ACCESSORIES,
  COMPANIONS,
  HAIRSTYLES,
  OUTFITS,
  PETS,
} from '../game/WorldEventsData';
import {
  FORMATIONS,
  MERIDIAN_BRANCHES,
  MERIDIAN_NODES,
  SECTS,
  getDaoTamTier,
} from '../game/SectMeridianData';
import {
  CompanionId,
  EquipSlot,
  FishKind,
  FormationId,
  GemKind,
  HudSnapshot,
  PetKind,
  RarityId,
} from '../game/types';
import { Activity, ArrowDown, ArrowUp, Download, Gem, Heart, Shield, Sparkles, Swords, Trash2, Users, X } from 'lucide-react';

interface CharacterModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onEquipGear: (uid: string) => void;
  onUnequipGear: (slot: EquipSlot) => void;
  onEnhanceGear: (uid: string) => void;
  onSalvageGear: (uid: string) => void;
  onQuickSalvage: (rarities: RarityId[]) => void;
  onSocketGem: (uid: string, socketIdx: number, gemKind: GemKind) => void;
  onUseConsumable: (id: 'rage_talisman' | 'tuvi_talisman' | 'marrow_pill' | 'tribulation_talisman') => void;
  onSelectCompanion: (id: CompanionId) => void;
  onToggleCompanion: () => void;
  onUpgradeCompanion: (id: CompanionId) => void;
  onGiftCompanion: (id: CompanionId) => void;
  onMarryCompanion: (id: CompanionId) => void;
  onSongTu: () => void;
  onStartEggIncubator: () => void;
  onSelectPet: (kind: PetKind) => void;
  onFeedPet: (kind: PetKind, food: 'blood_herb' | 'fish') => void;
  onSelectCosmetic: (kind: 'outfit' | 'back' | 'hair', id: string) => void;
  onUnlockMeridian: (nodeId: string) => void;
  onResetMeridians: () => void;
  onUnlockFormation: (id: FormationId) => void;
  onEquipFormation: (id: FormationId) => void;
  onOpenSectSwap: () => void;
  onExportCard: () => void;
}

const SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: 'Binh Khí',
  robe: 'Đạo Bào',
  jade: 'Ngọc Bội',
  artifact: 'Pháp Bảo',
};

const SLOT_STAT_NAMES: Record<EquipSlot, [string, string]> = {
  weapon: ['Công', 'Chí Mạng%'],
  robe: ['Sinh Lực', 'Phòng Thủ'],
  jade: ['Linh Lực', 'Hồi MP/s'],
  artifact: ['Uy Lực PB', 'Giảm CD%'],
};

export function CharacterModal({
  hud,
  onClose,
  onEquipGear,
  onUnequipGear,
  onEnhanceGear,
  onSalvageGear,
  onQuickSalvage,
  onSocketGem,
  onUseConsumable,
  onSelectCompanion,
  onToggleCompanion,
  onUpgradeCompanion,
  onGiftCompanion,
  onMarryCompanion,
  onSongTu,
  onStartEggIncubator,
  onSelectPet,
  onFeedPet,
  onSelectCosmetic,
  onUnlockMeridian,
  onResetMeridians,
  onUnlockFormation,
  onEquipFormation,
  onOpenSectSwap,
  onExportCard,
}: CharacterModalProps) {
  const [tab, setTab] = useState<'gear' | 'meridian' | 'companion' | 'pet' | 'cosmetic'>('gear');
  const [rarityFilter, setRarityFilter] = useState<RarityId | 'all'>('all');
  const [socketTarget, setSocketTarget] = useState<{ uid: string; idx: number } | null>(null);
  const sectDef = SECTS[hud.sectPath ?? 'chinh_dao'];
  const daoTamTier = getDaoTamTier(hud.daoTam ?? 0);

  const filteredBag = hud.bagGear.filter((item) => rarityFilter === 'all' || item.rarity === rarityFilter);
  const consumableCountMap: Record<'rage_talisman' | 'tuvi_talisman' | 'marrow_pill' | 'tribulation_talisman', number> = {
    rage_talisman: hud.inventory.rageTalismans,
    tuvi_talisman: hud.inventory.tuViTalismans,
    marrow_pill: hud.inventory.marrowPills,
    tribulation_talisman: hud.inventory.tribulationTalismans,
  };
  const totalFish = (Object.keys(hud.fishBag) as FishKind[]).reduce((acc, k) => acc + (hud.fishBag[k] ?? 0), 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-3 sm:p-4" role="dialog" aria-label="Nhân Vật & Pháp Bảo">
      <div className="xianxia-panel w-full max-w-4xl max-h-[88vh] overflow-y-auto p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-[#caa962]/30">
          <div>
            <h2 className="text-xl font-bold text-[#fde68a]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              {hud.playerName} · {hud.realmName}
              {hud.ascensionLevel > 0 && (
                <span className="ml-2 text-xs font-mono text-[#fbbf24]">[Phi Thăng +{hud.ascensionLevel}]</span>
              )}
            </h2>
            <div className="text-[11px] font-mono text-[#7dd3fc] flex flex-wrap gap-3 mt-0.5">
              <span>{hud.inventory.spiritStones} Linh Thạch</span>
              <span>Công: {hud.atk}</span>
              <span>Thủ: {hud.def}</span>
              <span>Chí Mạng: {hud.critChancePct}% ({hud.critDmgPct}%)</span>
              <span>Hút Máu: {hud.lifestealPct}%</span>
              <span>Giảm CD: {hud.cdrPct}%</span>
            </div>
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

        {/* Tab Strip */}
        <div className="flex flex-wrap gap-1.5 mb-4 border-b border-[#caa962]/25 pb-2">
          {(
            [
              ['gear', 'Trang Bị & Pháp Bảo', Swords],
              ['meridian', 'Kinh Mạch & Đạo Tâm', Activity],
              ['companion', 'Đồng Hành & Đạo Lữ', Users],
              ['pet', 'Linh Thú & Ấp Trứng', Sparkles],
              ['cosmetic', 'Ngoại Trang & Thẻ', Shield],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                tab === id
                  ? 'bg-[#253b35] border-[#e5c16a] text-[#fde68a]'
                  : 'bg-[#121916] border-[#423b2c] text-[#a7a08f] hover:text-[#e8dcc0]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* TAB 2: KINH MẠCH, ĐẠO TÂM, TRẬN PHÁP & MÔN PHÁI */}
        {tab === 'meridian' && (
          <div className="space-y-4">
            {/* Sect & Dao Tam row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-[#101714] border space-y-1.5" style={{ borderColor: sectDef.primaryColor }}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold" style={{ color: sectDef.primaryColor }}>
                    {sectDef.name} ({sectDef.shortName})
                  </span>
                  <button
                    type="button"
                    onClick={onOpenSectSwap}
                    className="px-2 py-1 text-[10px] font-bold bg-[#1b2722] border border-[#caa962] text-[#fde68a] cursor-pointer"
                  >
                    Đổi Phái ({hud.inventory.tayDaoLenh} Lệnh)
                  </button>
                </div>
                <div className="text-[11px] text-[#e8dcc0]">{sectDef.passiveSummary}</div>
                <div className="text-[10.5px] font-mono text-[#7dd3fc]">
                  Cấp bậc: {hud.sectRankName} (+{hud.sectRankBonusPct}% HP/ATK) · {hud.meritPoints} Công Huân
                </div>
                {hud.setBonusSummary && (
                  <div className="text-[10.5px] text-[#fde68a]">{hud.setBonusSummary}</div>
                )}
              </div>

              <div className="p-3 bg-[#101714] border border-[#5e4d2c] space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span style={{ color: daoTamTier.color }}>Đạo Tâm: {daoTamTier.label} ({hud.daoTam})</span>
                  <span className="text-[10px] font-mono text-[#9ca3af]">-100 .. +100</span>
                </div>
                <div className="relative h-3 bg-[#1c1315] border border-white/15 overflow-hidden">
                  <div
                    className="absolute inset-y-0 w-2 bg-[#fde047]"
                    style={{ left: `${((hud.daoTam + 100) / 200) * 100}%` }}
                  />
                  <div className="absolute inset-y-0 left-1/2 w-px bg-white/30" />
                </div>
                <div className="text-[11px] text-[#d6cbb3]">{daoTamTier.buffText}</div>
              </div>
            </div>

            {/* Interactive SVG Meridian Diagram (3 branches × 4 nodes) */}
            <div className="p-3 bg-[#0d1412] border border-[#caa962]/60 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#fde68a]">Đả Thông Kinh Mạch (12 Đại Huyệt)</div>
                  <div className="text-[11px] font-mono text-[#6be0c2]">
                    Điểm khả dụng: <strong>{hud.meridians.availablePoints}</strong> / {hud.meridians.totalPoints} (đã dùng {hud.meridians.spentPoints})
                  </div>
                </div>
                <button
                  type="button"
                  disabled={hud.meridians.spentPoints <= 0 || hud.inventory.spiritStones < 100}
                  onClick={onResetMeridians}
                  className="px-3 py-1.5 text-[11px] font-bold bg-[#2a1517] hover:bg-[#3b1e21] border border-[#f87171] text-[#fecaca] disabled:opacity-40 cursor-pointer"
                >
                  Tẩy Kinh Mạch (100 Thạch)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {MERIDIAN_BRANCHES.map((branch) => {
                  const nodes = MERIDIAN_NODES.filter((n) => n.branch === branch.id);
                  return (
                    <div key={branch.id} className="p-2.5 bg-[#121916] border space-y-2" style={{ borderColor: branch.color }}>
                      <div className="text-center">
                        <div className="text-xs font-bold" style={{ color: branch.color }}>{branch.name}</div>
                        <div className="text-[9.5px] text-[#b8b09c]">{branch.subtitle}</div>
                      </div>
                      <svg viewBox="0 0 120 34" className="w-full h-7" aria-hidden="true">
                        <line x1="16" y1="17" x2="104" y2="17" stroke={branch.color} strokeWidth="2" opacity="0.35" />
                        {nodes.map((n, i) => {
                          const cx = 16 + i * 29.3;
                          const unlocked = hud.meridians.unlockedNodes.includes(n.id);
                          return (
                            <circle
                              key={n.id}
                              cx={cx}
                              cy={17}
                              r={unlocked ? 7 : 5}
                              fill={unlocked ? branch.color : '#1b2421'}
                              stroke={unlocked ? '#ffffff' : branch.color}
                              strokeWidth="1.5"
                            />
                          );
                        })}
                      </svg>
                      <div className="space-y-1.5">
                        {nodes.map((n) => {
                          const unlocked = hud.meridians.unlockedNodes.includes(n.id);
                          const reqMet = !n.requires || hud.meridians.unlockedNodes.includes(n.requires);
                          const canUnlock = !unlocked && reqMet && hud.meridians.availablePoints >= n.cost;
                          return (
                            <button
                              key={n.id}
                              type="button"
                              disabled={!canUnlock}
                              onClick={() => onUnlockMeridian(n.id)}
                              className={`w-full p-2 text-left border text-[10.5px] transition-colors ${
                                unlocked
                                  ? 'bg-[#192b26] border-[#4ade80] text-[#e8fff9] cursor-default'
                                  : canUnlock
                                    ? 'bg-[#1b221e] hover:bg-[#27332d] border-[#fde047] text-[#fef3c7] cursor-pointer'
                                    : 'bg-[#101614] border-[#333b38] text-[#7a827f] cursor-not-allowed'
                              }`}
                            >
                              <div className="flex justify-between font-bold">
                                <span>{n.tier}. {n.name}</span>
                                <span className="font-mono">{unlocked ? 'Đã mở' : `${n.cost}đ`}</span>
                              </div>
                              <div className="text-[9.5px] opacity-90 mt-0.5">{n.desc}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3 Chiến Trận Pháp (Phím N) */}
            <div className="p-3 bg-[#101714] border border-[#38bdf8]/60 space-y-2">
              <div className="text-xs font-bold text-[#7dd3fc]">Chiến Trận Pháp [N] (Hiệu lực 12s · Hồi 35s)</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(['tu_linh', 'cuu_cung', 'chu_tuoc'] as FormationId[]).map((fid) => {
                  const f = FORMATIONS[fid];
                  const unlocked = hud.formation.unlocked.includes(fid);
                  const equipped = hud.formation.equipped === fid;
                  return (
                    <div key={fid} className="p-2.5 bg-[#121916] border flex flex-col justify-between gap-2" style={{ borderColor: equipped ? '#fde047' : f.color }}>
                      <div>
                        <div className="text-xs font-bold" style={{ color: f.color }}>{f.name}</div>
                        <div className="text-[10px] text-[#d6cbb3] mt-0.5">{f.desc}</div>
                      </div>
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => onEquipFormation(fid)}
                          className={`py-1 text-[10.5px] font-bold border cursor-pointer ${
                            equipped ? 'bg-[#1d443d] border-[#6be0c2] text-white' : 'bg-[#1a221f] border-[#7c6638] text-[#e8dcc0]'
                          }`}
                        >
                          {equipped ? 'Đang gắn [N]' : 'Gắn [N]'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={hud.inventory.spiritStones < f.costStones}
                          onClick={() => onUnlockFormation(fid)}
                          className="py-1 text-[10.5px] font-bold bg-[#b53425] border border-[#fde047] text-white disabled:opacity-40 cursor-pointer"
                        >
                          Mở khóa ({f.costStones} Thạch)
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: GEAR & ARTIFACTS */}
        {tab === 'gear' && (
          <div className="space-y-4">
            {/* Equipped 4 Slots */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(['weapon', 'robe', 'jade', 'artifact'] as EquipSlot[]).map((slot) => {
                const eq = hud.equippedGear[slot];
                const rar = eq ? RARITIES[eq.rarity] : null;
                const [pName, sName] = SLOT_STAT_NAMES[slot];
                return (
                  <div
                    key={slot}
                    className="p-2.5 border bg-[#101714] flex flex-col justify-between gap-2"
                    style={{ borderColor: rar ? rar.border : '#423b2c' }}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#b8964e] mb-1">
                        <span>{SLOT_LABELS[slot]}</span>
                        {eq && (
                          <span style={{ color: rar!.color }}>
                            {rar!.name} {eq.enhanceLevel > 0 ? `+${eq.enhanceLevel}` : ''}
                          </span>
                        )}
                      </div>
                      {eq ? (
                        <>
                          <div className="text-xs font-bold truncate" style={{ color: rar!.color }}>
                            {eq.name}
                          </div>
                          <div className="text-[10.5px] font-mono text-[#e8dcc0] mt-0.5">
                            +{getEffectivePrimary(eq)} {pName} · +{getEffectiveSecondary(eq)} {sName}
                          </div>
                          {eq.affixes.map((af, idx) => (
                            <div key={idx} className="text-[10px] text-[#7dd3fc] truncate">
                              {af.label}
                            </div>
                          ))}
                          {eq.slotCount > 0 && (
                            <div className="flex items-center gap-1 mt-1.5">
                              {Array.from({ length: eq.slotCount }).map((_, idx) => {
                                const gk = eq.sockets[idx];
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setSocketTarget({ uid: eq.uid, idx })}
                                    className="px-1.5 py-0.5 text-[9.5px] font-mono border border-[#5e4d2c] bg-[#161f1b] hover:border-[#fde047] cursor-pointer flex items-center gap-1"
                                    style={{ color: gk ? GEMS[gk].color : '#9ca3af' }}
                                  >
                                    <Gem className="w-2.5 h-2.5" />
                                    <span>{gk ? GEMS[gk].element : 'Khảm'}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-xs text-[#6e7773] italic py-4 text-center">Chưa trang bị</div>
                      )}
                    </div>
                    {eq && (
                      <div className="flex gap-1.5 pt-1 border-t border-white/10">
                        <button
                          type="button"
                          disabled={eq.enhanceLevel >= 5 || hud.inventory.spiritStones < getEnhanceCostStones(eq.enhanceLevel)}
                          onClick={() => onEnhanceGear(eq.uid)}
                          className="flex-1 py-1 text-[10px] font-bold bg-[#1d443d] hover:bg-[#275c52] border border-[#6be0c2] text-[#e8fff9] cursor-pointer disabled:opacity-45"
                        >
                          {eq.enhanceLevel >= 5 ? 'Tối đa +5' : `+${eq.enhanceLevel + 1} (${getEnhanceCostStones(eq.enhanceLevel)})`}
                        </button>
                        <button
                          type="button"
                          onClick={() => onUnequipGear(slot)}
                          className="px-2 py-1 text-[10px] border border-[#7c6638] text-[#e8dcc0] hover:text-white cursor-pointer"
                        >
                          Gỡ
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Gem Picker Popover if socketTarget active */}
            {socketTarget && (
              <div className="p-3 bg-[#151e1a] border border-[#fde047] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#fde68a]">
                  <span>Chọn Ngọc Khảm Ngũ Hành (Ô #{socketTarget.idx + 1})</span>
                  <button type="button" onClick={() => setSocketTarget(null)} className="text-[#c9b996] cursor-pointer">
                    Đóng
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(Object.keys(GEMS) as GemKind[]).map((gk) => {
                    const gem = GEMS[gk];
                    const count = hud.inventory.gems[gk] ?? 0;
                    return (
                      <button
                        key={gk}
                        type="button"
                        disabled={count <= 0}
                        onClick={() => {
                          onSocketGem(socketTarget.uid, socketTarget.idx, gk);
                          setSocketTarget(null);
                        }}
                        className="p-2 text-left bg-[#101614] border border-[#5e4d2c] hover:border-[#fde047] disabled:opacity-40 cursor-pointer"
                      >
                        <div className="text-[11px] font-bold" style={{ color: gem.color }}>
                          {gem.name} ({count})
                        </div>
                        <div className="text-[9.5px] text-[#d6cbb3]">{gem.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Consumables & Talismans Strip */}
            <div className="p-3 bg-[#111815] border border-[#5e4d2c]">
              <div className="text-xs font-bold text-[#fde68a] mb-2">Phù Chú & Đan Dược Bổ Trợ</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {CONSUMABLE_DEFS.map((c) => {
                  const qty = consumableCountMap[c.id];
                  return (
                    <div key={c.id} className="p-2 bg-[#161f1b] border border-[#423b2c] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate" style={{ color: c.color }}>
                          {c.name} <span className="font-mono text-[#e8dcc0]">x{qty}</span>
                        </div>
                        <div className="text-[10px] text-[#b8b09c] leading-tight">{c.desc}</div>
                      </div>
                      <button
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => onUseConsumable(c.id)}
                        className="px-2.5 py-1 text-[10.5px] font-bold bg-[#2a6b48] hover:bg-[#348358] border border-[#7ee081] text-white disabled:opacity-35 cursor-pointer shrink-0"
                      >
                        Dùng
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bag Filter & Quick Salvage */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {(['all', 'pham', 'linh', 'huyen', 'dia', 'thien', 'than'] as const).map((rf) => (
                  <button
                    key={rf}
                    type="button"
                    onClick={() => setRarityFilter(rf)}
                    className={`px-2 py-1 text-[10.5px] font-semibold border cursor-pointer ${
                      rarityFilter === rf ? 'bg-[#253b35] border-[#e5c16a] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
                    }`}
                  >
                    {rf === 'all' ? `Tất cả (${hud.bagGear.length})` : RARITIES[rf].name}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onQuickSalvage(['pham', 'linh'])}
                className="px-2.5 py-1 text-[10.5px] font-semibold bg-[#2a1618] hover:bg-[#3b1e21] border border-[#ef4444]/60 text-[#fca5a5] cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                Phân giải nhanh Phàm & Linh
              </button>
            </div>

            {/* Bag List */}
            {filteredBag.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#9ca3af] bg-[#111815] border border-[#423b2c]">
                Túi trang bị trống. Hãy săn Yêu Thú, mở Rương Tiên Khư hoặc Rèn Thần Binh!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[280px] overflow-y-auto pr-1">
                {filteredBag.map((item) => {
                  const rar = RARITIES[item.rarity];
                  const delta = compareEquipDelta(item, hud.equippedGear[item.slot]);
                  const [pName] = SLOT_STAT_NAMES[item.slot];
                  const salvageGain = salvageRarityStones(item.rarity, item.enhanceLevel);
                  return (
                    <div
                      key={item.uid}
                      className="p-2.5 border bg-[#111815] flex flex-col justify-between gap-2"
                      style={{ borderColor: rar.border }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold truncate" style={{ color: rar.color }}>
                            {item.name} {item.enhanceLevel > 0 ? `+${item.enhanceLevel}` : ''}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-black/40 border border-white/10" style={{ color: rar.color }}>
                            {SLOT_LABELS[item.slot]} · {rar.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-mono text-[#f3ead2] mt-0.5">
                          <span>+{getEffectivePrimary(item)} {pName}</span>
                          {delta.primaryDiff !== 0 && (
                            <span className={`inline-flex items-center text-[10px] font-bold ${delta.primaryDiff > 0 ? 'text-[#4ade80]' : 'text-[#f87171]'}`}>
                              {delta.primaryDiff > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                              {delta.primaryDiff > 0 ? `+${delta.primaryDiff}` : delta.primaryDiff}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-x-2 text-[10px] text-[#7dd3fc] mt-0.5">
                          {item.affixes.map((af, i) => (
                            <span key={i}>{af.label}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEquipGear(item.uid)}
                          className="flex-1 py-1 text-[10.5px] font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#e5c16a] text-white cursor-pointer"
                        >
                          Trang bị
                        </button>
                        <button
                          type="button"
                          disabled={item.enhanceLevel >= 5 || hud.inventory.spiritStones < getEnhanceCostStones(item.enhanceLevel)}
                          onClick={() => onEnhanceGear(item.uid)}
                          className="px-2 py-1 text-[10.5px] font-semibold bg-[#1d443d] border border-[#6be0c2] text-[#e8fff9] disabled:opacity-40 cursor-pointer"
                        >
                          +1 ({getEnhanceCostStones(item.enhanceLevel)})
                        </button>
                        <button
                          type="button"
                          onClick={() => onSalvageGear(item.uid)}
                          className="px-2 py-1 text-[10.5px] border border-[#7f1d1d] bg-[#2a1517] text-[#fca5a5] cursor-pointer"
                          title={`Nhận +${salvageGain} Linh Thạch`}
                        >
                          +{salvageGain}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: COMPANIONS & MARRIAGE */}
        {tab === 'companion' && (
          <div className="space-y-3">
            <div className="p-2.5 bg-[#111815] border border-[#5e4d2c] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="text-[#e8dcc0]">
                Đồng hành đang xuất chiến:{' '}
                <strong className="text-[#6be0c2]">
                  {hud.companion.activeId ? COMPANIONS[hud.companion.activeId].name : 'Chưa triệu hồi'}
                </strong>
                {hud.companion.activeId && hud.companion.restingTimer > 0 && (
                  <span className="ml-2 text-[#fca5a5]">(Tĩnh dưỡng {Math.ceil(hud.companion.restingTimer)}s)</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[#fda4af]">Hoa Đào Tín Vật: {hud.inventory.peachTokens}</span>
                {hud.companion.activeId && (
                  <button
                    type="button"
                    onClick={onToggleCompanion}
                    className="px-3 py-1 text-[11px] font-semibold bg-[#1d2b26] border border-[#6be0c2] text-[#e8fff9] cursor-pointer"
                  >
                    Thu Hồi [H]
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(Object.keys(COMPANIONS) as CompanionId[]).map((cid) => {
                const def = COMPANIONS[cid];
                const st = hud.companion.states[cid] ?? { unlocked: false, level: 1, affinity: 0, bonded: false };
                const isActive = hud.companion.activeId === cid;
                const upgradeCost = 80 + st.level * 70;
                return (
                  <div
                    key={cid}
                    className={`p-3 border bg-[#111815] flex flex-col justify-between gap-2.5 ${
                      isActive ? 'border-[#6be0c2]' : 'border-[#5e4d2c]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold" style={{ color: def.accent }}>
                          {def.name}
                        </span>
                        <span className="text-[10.5px] font-mono text-[#fde68a]">
                          {st.unlocked ? `Lv.${st.level}` : 'Chưa mở'}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-[#7dd3fc]">{def.roleLabel}</div>
                      {st.bonded && (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-[#3d1626] border border-[#f472b6] text-[#fbcfe8]">
                          <Heart className="w-3 h-3 fill-current" /> Đạo Lữ Đồng Tâm
                        </div>
                      )}
                      <p className="text-[11px] text-[#d6cbb3] leading-snug">{def.desc}</p>
                      <div className="p-1.5 bg-[#161f1b] border border-[#423b2c] text-[10px] text-[#fde68a]">
                        <strong>Hợp Kích [V]:</strong> {def.comboName} — {def.comboDesc}
                      </div>
                      {st.unlocked && (
                        <div>
                          <div className="flex justify-between text-[10px] font-mono text-[#fda4af] mb-0.5">
                            <span>Thân mật</span>
                            <span>{st.affinity}/100</span>
                          </div>
                          <div className="h-2 bg-[#1c1317] border border-[#831843] overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-[#ec4899] to-[#fb7185]" style={{ width: `${Math.min(100, st.affinity)}%` }} />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5 pt-1 border-t border-white/10">
                      {!st.unlocked ? (
                        <button
                          type="button"
                          onClick={() => onSelectCompanion(cid)}
                          className="w-full py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#e5c16a] text-white cursor-pointer"
                        >
                          Chiêu Mộ ({def.unlockDesc})
                        </button>
                      ) : (
                        <>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => (isActive ? onToggleCompanion() : onSelectCompanion(cid))}
                              className={`flex-1 py-1.5 text-[11px] font-bold border cursor-pointer ${
                                isActive ? 'bg-[#1d443d] border-[#6be0c2] text-white' : 'bg-[#b53425] border-[#e5c16a] text-white'
                              }`}
                            >
                              {isActive ? 'Đang Xuất Chiến' : 'Xuất Chiến [H]'}
                            </button>
                            <button
                              type="button"
                              disabled={st.level >= 5 || hud.inventory.spiritStones < upgradeCost}
                              onClick={() => onUpgradeCompanion(cid)}
                              className="px-2 py-1.5 text-[10.5px] font-semibold bg-[#1b2722] border border-[#8e743c] text-[#fde68a] disabled:opacity-40 cursor-pointer"
                            >
                              {st.level >= 5 ? 'Max' : `Nâng (${upgradeCost})`}
                            </button>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              disabled={hud.inventory.peachTokens <= 0}
                              onClick={() => onGiftCompanion(cid)}
                              className="flex-1 py-1 text-[10.5px] font-semibold bg-[#2e1624] border border-[#f472b6]/60 text-[#fbcfe8] disabled:opacity-40 cursor-pointer"
                            >
                              Tặng Hoa Đào (+15)
                            </button>
                            {!st.bonded ? (
                              <button
                                type="button"
                                disabled={st.affinity < 80 || hud.inventory.peachTokens <= 0}
                                onClick={() => onMarryCompanion(cid)}
                                className="flex-1 py-1 text-[10.5px] font-bold bg-[#9d174d] border border-[#fbcfe8] text-white disabled:opacity-40 cursor-pointer"
                              >
                                Kết Duyên (80+)
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={onSongTu}
                                className="flex-1 py-1 text-[10.5px] font-bold bg-[#be185d] border border-[#fde047] text-white cursor-pointer"
                              >
                                Song Tu (+Tu Vi)
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: PETS & EGG INCUBATOR */}
        {tab === 'pet' && (
          <div className="space-y-4">
            <div className="p-3 bg-[#111815] border border-[#c8a252] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#fde68a]">Ổ Ấp Trứng Linh Thú Động Phủ</div>
                <div className="text-xs text-[#d6cbb3]">
                  Trứng Linh Thú hiện có: <strong className="text-[#7dd3fc]">{hud.inventory.petEggs}</strong> · Cá hiện có: <strong className="text-[#6be0c2]">{totalFish}</strong>
                </div>
              </div>
              {hud.pets.incubator ? (
                <div className="px-3 py-1.5 bg-[#1d2d27] border border-[#6be0c2] text-xs font-mono text-[#e8fff9]">
                  Đang ấp nở... Còn {Math.ceil(hud.pets.incubator.remaining)}s
                </div>
              ) : (
                <button
                  type="button"
                  disabled={hud.inventory.petEggs <= 0}
                  onClick={onStartEggIncubator}
                  className="px-4 py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#e5c16a] text-white disabled:opacity-40 cursor-pointer"
                >
                  Đưa Trứng Vào Ấp (30s)
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(Object.keys(PETS) as PetKind[]).map((pk) => {
                const def = PETS[pk];
                const st = hud.pets.states[pk] ?? { unlocked: false, stage: 1, xp: 0 };
                const active = hud.pets.activeId === pk;
                return (
                  <div key={pk} className={`p-3 border bg-[#111815] space-y-2 ${active ? 'border-[#fde047]' : 'border-[#5e4d2c]'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: def.color }}>{def.name}</span>
                      <span className="text-[10.5px] font-mono text-[#fde68a]">
                        {st.unlocked ? `Bậc ${st.stage}/3` : 'Chưa nở'}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#e8fff9]">{def.forms[st.stage - 1]}</div>
                    <p className="text-[11px] text-[#b8b09c]">{def.desc}</p>
                    {st.unlocked && (
                      <>
                        <div className="text-[10px] font-mono text-[#7dd3fc]">XP Tiến Hóa: {st.xp}/100</div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectPet(pk)}
                            className={`flex-1 py-1.5 text-[11px] font-bold border cursor-pointer ${
                              active ? 'bg-[#1d443d] border-[#6be0c2] text-white' : 'bg-[#b53425] border-[#e5c16a] text-white'
                            }`}
                          >
                            {active ? 'Đang Theo (Thu Hồi)' : 'Triệu Hồi'}
                          </button>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            disabled={hud.inventory.bloodHerbs <= 0}
                            onClick={() => onFeedPet(pk, 'blood_herb')}
                            className="flex-1 py-1 text-[10px] font-semibold bg-[#182920] border border-[#4ade80]/60 text-[#bbf7d0] disabled:opacity-40 cursor-pointer"
                          >
                            Cho ăn Thảo ({hud.inventory.bloodHerbs})
                          </button>
                          <button
                            type="button"
                            disabled={totalFish <= 0}
                            onClick={() => onFeedPet(pk, 'fish')}
                            className="flex-1 py-1 text-[10px] font-semibold bg-[#162430] border border-[#38bdf8]/60 text-[#bae6fd] disabled:opacity-40 cursor-pointer"
                          >
                            Cho ăn Cá ({totalFish})
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: COSMETICS & CULTIVATOR CARD */}
        {tab === 'cosmetic' && (
          <div className="space-y-4">
            <div className="p-3 bg-[#111815] border border-[#fde047]/60 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-[#fde68a]">Thẻ Tu Sĩ & Ngoại Trang Tiên Giới</div>
                <div className="text-xs text-[#d6cbb3]">Tùy biến y phục, phi phong và xuất thẻ ảnh 16:9 lưu giữ thành tựu.</div>
              </div>
              <button
                type="button"
                onClick={onExportCard}
                className="px-4 py-2 text-xs font-bold bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border border-white flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Xuất Thẻ Tu Sĩ (PNG)
              </button>
            </div>

            {[
              { title: 'Y Phục', kind: 'outfit' as const, list: OUTFITS, current: hud.cosmetics.outfitId, unlocked: hud.cosmetics.unlockedOutfits },
              { title: 'Bối Sức (Sau Lưng)', kind: 'back' as const, list: BACK_ACCESSORIES, current: hud.cosmetics.backAccId, unlocked: hud.cosmetics.unlockedBackAccs },
              { title: 'Kiểu Tóc & Mũ Quan', kind: 'hair' as const, list: HAIRSTYLES, current: hud.cosmetics.hairId, unlocked: hud.cosmetics.unlockedHairs },
            ].map((group) => (
              <div key={group.kind} className="space-y-1.5">
                <div className="text-xs font-bold text-[#e5c16a]">{group.title}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {group.list.map((opt) => {
                    const isOwned = group.unlocked.includes(opt.id);
                    const isEquipped = group.current === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectCosmetic(group.kind, opt.id)}
                        className={`p-2.5 text-left border cursor-pointer ${
                          isEquipped
                            ? 'bg-[#253b35] border-[#fde047]'
                            : isOwned
                              ? 'bg-[#111815] border-[#6be0c2]/60 hover:border-[#fde047]'
                              : 'bg-[#111815] border-[#423b2c] hover:border-[#e5c16a]'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="w-4 h-4 rounded-sm border border-white/40 shrink-0"
                            style={{ background: opt.primaryColor === 'transparent' ? '#222' : opt.primaryColor }}
                          />
                          <span className="text-xs font-bold text-[#f7eed6] truncate">{opt.name}</span>
                        </div>
                        <div className="text-[10px] font-mono text-[#7dd3fc]">
                          {isEquipped ? 'Đang mặc' : isOwned ? 'Đã mở · Bấm để mặc' : opt.unlockHint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
