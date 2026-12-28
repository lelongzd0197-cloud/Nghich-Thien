import { useState } from 'react';
import {
  BOSS_DROP_TABLES,
  FORGE_RECIPES,
  MythicForgeRecipe,
  RARITIES,
} from '../game/LootSystem';
import {
  ACHIEVEMENTS,
  CODEX_COLLECTIBLES,
  CODEX_MILESTONES,
  CODEX_MONSTERS,
  SECT_BUILDINGS,
  TANG_KINH_CAC_PASSIVES,
} from '../game/WorldEventsData';
import { WEAPONS, WEAPON_ORDER } from '../game/data';
import { HudSnapshot, ModalType, WeaponId } from '../game/types';
import { Award, BookMarked, Crown, Flame, Gavel, Hammer, Sparkles, Timer, Trophy, X } from 'lucide-react';
import { WeaponIcon } from './Icons';

interface ActivityModalsProps {
  hud: HudSnapshot;
  modal: ModalType;
  onClose: () => void;
  onInputFocusChange: (focused: boolean) => void;
  onLearnPassive: (id: string) => void;
  onStartAuction: () => void;
  onPlaceBid: (increment: 10 | 30) => void;
  onClaimAchievement: (id: string) => void;
  onEquipTitle: (title: string) => void;
  onForgeMythic: (recipeId: string) => void;
  onRenameSect: (name: string) => void;
  onUpgradeBuilding: (key: 'spiritArray' | 'herbGarden' | 'swordPavilion') => void;
  onCollectOffline: () => void;
  onAscend: () => void;
  onClaimCodexMilestone: (pct: number) => void;
  onStartBossRush: () => void;
  onExportCard: () => void;
  onRerollGear: (uid: string, lockedIndex: number | null) => void;
  onFuseGear: (uids: [string, string, string]) => void;
  onChangePrimaryWeapon?: (newWeapon: WeaponId) => void;
}

function canAffordForge(rec: MythicForgeRecipe, inv: HudSnapshot['inventory']): boolean {
  const c = rec.costs;
  if (c.stones && inv.spiritStones < c.stones) return false;
  if (c.dragonPearls && inv.dragonPearls < c.dragonPearls) return false;
  if (c.dragonScales && inv.dragonScales < c.dragonScales) return false;
  if (c.iceCrystals && inv.iceCrystals < c.iceCrystals) return false;
  if (c.fireDemonHearts && inv.fireDemonHearts < c.fireDemonHearts) return false;
  if (c.yellowSandGems && inv.yellowSandGems < c.yellowSandGems) return false;
  if (c.scorpionVenomPearls && inv.scorpionVenomPearls < c.scorpionVenomPearls) return false;
  if (c.maDeSouls && inv.maDeSouls < c.maDeSouls) return false;
  if (c.eastSeaPearls && inv.eastSeaPearls < c.eastSeaPearls) return false;
  return true;
}

function formatForgeCosts(rec: MythicForgeRecipe): string {
  const c = rec.costs;
  const parts: string[] = [];
  if (c.stones) parts.push(`${c.stones} Linh Thạch`);
  if (c.dragonPearls) parts.push(`${c.dragonPearls} Long Châu`);
  if (c.dragonScales) parts.push(`${c.dragonScales} Vảy Rồng`);
  if (c.iceCrystals) parts.push(`${c.iceCrystals} Hàn Băng Tinh`);
  if (c.fireDemonHearts) parts.push(`${c.fireDemonHearts} Trái Tim Hỏa Ma`);
  if (c.yellowSandGems) parts.push(`${c.yellowSandGems} Hoàng Sa Kim Tinh`);
  if (c.scorpionVenomPearls) parts.push(`${c.scorpionVenomPearls} Sa Vương Độc Châu`);
  if (c.maDeSouls) parts.push(`${c.maDeSouls} Ma Đế Thần Hồn`);
  if (c.eastSeaPearls) parts.push(`${c.eastSeaPearls} Đông Hải Minh Châu`);
  return parts.join(' · ');
}

export function ActivityModals({
  hud,
  modal,
  onClose,
  onInputFocusChange,
  onLearnPassive,
  onStartAuction,
  onPlaceBid,
  onClaimAchievement,
  onEquipTitle,
  onForgeMythic,
  onRenameSect,
  onUpgradeBuilding,
  onCollectOffline,
  onAscend,
  onClaimCodexMilestone,
  onStartBossRush,
  onExportCard,
  onRerollGear,
  onFuseGear,
  onChangePrimaryWeapon,
}: ActivityModalsProps) {
  const [baoCacTab, setBaoCacTab] = useState<'passives' | 'auction'>('passives');
  const [sectDraft, setSectDraft] = useState(hud.sect.name);
  const [codexTab, setCodexTab] = useState<'monsters' | 'items'>('monsters');
  const [forgeTab, setForgeTab] = useState<'craft' | 'drops' | 'reforge' | 'swap_weapon'>('craft');
  const [selectedRerollUid, setSelectedRerollUid] = useState<string>('');
  const [lockedAffixIdx, setLockedAffixIdx] = useState<number | null>(null);
  const [fusionUids, setFusionUids] = useState<string[]>([]);

  const handledModals: ModalType[] = ['bao_cac', 'achievements', 'forge', 'sect_manage', 'codex', 'boss_rush', 'ending'];
  if (!handledModals.includes(modal)) return null;

  if (modal === 'ending') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-label="Nghịch Thiên Thành Công">
        <div className="xianxia-panel w-full max-w-lg p-6 text-center border-2 border-[#fde047] shadow-[0_0_50px_rgba(253,224,71,0.3)] space-y-4">
          <Crown className="w-12 h-12 text-[#fde047] mx-auto" />
          <div className="text-xs font-mono tracking-widest text-[#6be0c2] uppercase">Chính Tuyến Đại Kết Cục</div>
          <h2 className="text-3xl font-black text-[#fde047]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            NGHỊCH THIÊN THÀNH CÔNG
          </h2>
          <p className="text-xs sm:text-sm text-[#f3ead2] leading-relaxed">
            Đạo hữu <strong className="text-[#6be0c2]">{hud.playerName}</strong> đã trảm diệt <strong>Thiên Ma Đế</strong> tại Thiên Ma Điện, bình định Ma Vực và bước lên đỉnh cao tu chân giới với danh hiệu <strong className="text-[#fb7185]">[Nghịch Thiên Tiên Đế]</strong>!
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs font-mono">
            <div className="p-2 bg-[#111815] border border-[#5e4d2c]">
              <div className="text-[10px] text-[#b8964e] font-sans">Cảnh giới</div>
              <div className="font-bold text-[#6be0c2] font-sans mt-0.5">{hud.realmName}</div>
            </div>
            <div className="p-2 bg-[#111815] border border-[#5e4d2c]">
              <div className="text-[10px] text-[#b8964e] font-sans">Tổng trảm yêu</div>
              <div className="font-bold text-[#fde68a] mt-0.5">{hud.totalKills}</div>
            </div>
            <div className="p-2 bg-[#111815] border border-[#5e4d2c]">
              <div className="text-[10px] text-[#b8964e] font-sans">Đồ giám</div>
              <div className="font-bold text-[#7dd3fc] mt-0.5">{hud.codex.completionPct}%</div>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onExportCard}
              className="px-4 py-2 text-xs font-bold bg-[#1d443d] hover:bg-[#275a50] border border-[#6be0c2] text-[#e8fff9] cursor-pointer"
            >
              Xuất Thẻ Tu Sĩ PNG
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-bold bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border border-white cursor-pointer"
            >
              Tiếp Tục Tự Do &amp; Phi Thăng Tiên Giới
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-3 sm:p-4" role="dialog">
      <div className="xianxia-panel w-full max-w-3xl max-h-[88vh] overflow-y-auto p-4 sm:p-5">
        <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-[#caa962]/30">
          <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            {modal === 'bao_cac' && (
              <>
                <Gavel className="w-5 h-5 text-[#e5c16a]" />
                <span>Bảo Các &amp; Phiên Đấu Giá Tu Tiên</span>
              </>
            )}
            {modal === 'achievements' && (
              <>
                <Trophy className="w-5 h-5 text-[#fde047]" />
                <span>Thành Tựu &amp; Danh Hiệu Tiên Giới</span>
              </>
            )}
            {modal === 'forge' && (
              <>
                <Hammer className="w-5 h-5 text-[#fb923c]" />
                <span>Lò Rèn Thần Binh &amp; Tỉ Lệ Rơi Boss</span>
              </>
            )}
            {modal === 'sect_manage' && (
              <>
                <Crown className="w-5 h-5 text-[#6be0c2]" />
                <span>Khai Tông Lập Phái &amp; Phi Thăng</span>
              </>
            )}
            {modal === 'codex' && (
              <>
                <BookMarked className="w-5 h-5 text-[#7dd3fc]" />
                <span>Sổ Tay Bách Khoa Tu Tiên ({hud.codex.completionPct}%)</span>
              </>
            )}
            {modal === 'boss_rush' && (
              <>
                <Timer className="w-5 h-5 text-[#f87171]" />
                <span>Thí Luyện Boss Rush · Đua Top Kỷ Lục</span>
              </>
            )}
          </h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={() => {
              onInputFocusChange(false);
              onClose();
            }}
            className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* BẢO CÁC: TÀNG KINH CÁC + ĐẤU GIÁ */}
        {modal === 'bao_cac' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#caa962]/25 pb-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setBaoCacTab('passives')}
                  className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                    baoCacTab === 'passives' ? 'bg-[#253b35] border-[#e5c16a] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
                  }`}
                >
                  Tàng Kinh Các (Bí Tịch Bị Động)
                </button>
                <button
                  type="button"
                  onClick={() => setBaoCacTab('auction')}
                  className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                    baoCacTab === 'auction' ? 'bg-[#253b35] border-[#e5c16a] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
                  }`}
                >
                  Phiên Đấu Giá Tu Tiên
                </button>
              </div>
              <span className="text-xs font-mono text-[#7dd3fc]">{hud.inventory.spiritStones} Linh Thạch</span>
            </div>

            {baoCacTab === 'passives' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TANG_KINH_CAC_PASSIVES.map((p) => {
                  const learned = hud.learnedPassives.includes(p.id);
                  const canLearn = !learned && hud.inventory.spiritStones >= p.costStones;
                  return (
                    <div key={p.id} className="p-3 bg-[#111815] border border-[#5e4d2c] flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold" style={{ color: p.color }}>{p.name}</div>
                        <div className="text-xs text-[#d6cbb3] mt-1">{p.desc}</div>
                      </div>
                      <button
                        type="button"
                        disabled={learned || !canLearn}
                        onClick={() => onLearnPassive(p.id)}
                        className={`py-1.5 text-xs font-bold border ${
                          learned
                            ? 'bg-[#1d443d] border-[#6be0c2] text-[#e8fff9] cursor-default'
                            : canLearn
                              ? 'bg-[#b53425] hover:bg-[#cc3e2d] border-[#e5c16a] text-white cursor-pointer'
                              : 'bg-[#1a221f] border-[#3d4542] text-[#7a827f] cursor-not-allowed'
                        }`}
                      >
                        {learned ? 'Đã Lĩnh Ngộ Vĩnh Viễn' : `Lĩnh Ngộ (${p.costStones} Linh Thạch)`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {baoCacTab === 'auction' && (
              <div className="space-y-3">
                {!hud.auction ? (
                  <div className="p-5 bg-[#111815] border border-[#c8a252] text-center space-y-3">
                    <div className="text-sm font-bold text-[#fde68a]">Phiên Đấu Giá Kỳ Trân Dị Bảo</div>
                    <p className="text-xs text-[#d6cbb3] max-w-md mx-auto">
                      Mỗi phiên kéo dài 20 giây, tranh giá trực tiếp với 3 đại biểu Tông Môn khác. Trả giá trong 5 giây cuối sẽ tự gia hạn thêm +5s!
                    </p>
                    <button
                      type="button"
                      onClick={onStartAuction}
                      className="px-5 py-2 text-xs font-bold bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border border-white cursor-pointer"
                    >
                      Khai Mạc Phiên Đấu Giá Mới
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div
                      className="p-3.5 bg-[#141814] border-2 flex flex-wrap items-center justify-between gap-3"
                      style={{ borderColor: RARITIES[hud.auction.item.rarity].border }}
                    >
                      <div>
                        <div className="text-base font-bold" style={{ color: RARITIES[hud.auction.item.rarity].color }}>
                          {hud.auction.item.title}
                        </div>
                        <div className="text-xs text-[#d6cbb3]">{hud.auction.item.subtitle}</div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-xs text-[#b8964e]">Giá hiện tại</div>
                        <div className="text-lg font-bold text-[#fde047]">{hud.auction.currentBid} Thạch</div>
                        <div className="text-[11px] text-[#6be0c2]">
                          {hud.auction.settled
                            ? hud.auction.wonByPlayer
                              ? 'CHÚC MỪNG! ĐÃ TRÚNG THẦU'
                              : `Thuộc về ${hud.auction.highestBidder}`
                            : `Dẫn đầu: ${hud.auction.highestBidder} · ${Math.ceil(hud.auction.timeRemaining)}s`}
                        </div>
                      </div>
                    </div>

                    {!hud.auction.settled ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={hud.auction.playerIsHighest || hud.inventory.spiritStones < hud.auction.currentBid + 10}
                          onClick={() => onPlaceBid(10)}
                          className="flex-1 py-2 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#e5c16a] text-white disabled:opacity-40 cursor-pointer"
                        >
                          {hud.auction.playerIsHighest ? 'Bạn đang giữ giá cao nhất' : `Trả giá +10 (${hud.auction.currentBid + 10})`}
                        </button>
                        <button
                          type="button"
                          disabled={hud.auction.playerIsHighest || hud.inventory.spiritStones < hud.auction.currentBid + 30}
                          onClick={() => onPlaceBid(30)}
                          className="flex-1 py-2 text-xs font-bold bg-[#92400e] hover:bg-[#b45309] border border-[#fde047] text-white disabled:opacity-40 cursor-pointer"
                        >
                          Ép giá +30 ({hud.auction.currentBid + 30})
                        </button>
                      </div>
                    ) : (
                      <div className="text-center">
                        <button
                          type="button"
                          onClick={onStartAuction}
                          className="px-5 py-2 text-xs font-bold bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border border-white cursor-pointer"
                        >
                          Mở Lô Vật Phẩm Tiếp Theo
                        </button>
                      </div>
                    )}

                    <div className="p-2.5 bg-[#0e1311] border border-[#423b2c] max-h-[150px] overflow-y-auto space-y-1 text-xs">
                      {hud.auction.logs.map((entry, idx) => (
                        <div key={idx} className={`flex justify-between gap-2 ${entry.isPlayer ? 'text-[#fde047]' : 'text-[#d6cbb3]'}`}>
                          <span>
                            <strong>{entry.bidder}:</strong> “{entry.quote}”
                          </span>
                          <span className="font-mono shrink-0">{entry.amount} Thạch</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ACHIEVEMENTS & TITLES */}
        {modal === 'achievements' && (
          <div className="space-y-4">
            <div className="p-3 bg-[#111815] border border-[#c8a252] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#fde68a]">
                <span>Danh Hiệu Đã Sở Hữu ({hud.unlockedTitles.length})</span>
                <span className="font-mono text-[#6be0c2]">
                  Thưởng vĩnh viễn: +{hud.achievements.claimed.length * 3}% DMG · +{hud.achievements.claimed.length * 5}% HP
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {hud.unlockedTitles.length === 0 ? (
                  <span className="text-xs text-[#9ca3af] italic">Hoàn thành &amp; nhận thành tựu hoặc Vô địch Võ Đài để mở khóa danh hiệu.</span>
                ) : (
                  hud.unlockedTitles.map((t) => {
                    const active = hud.equippedTitle === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => onEquipTitle(active ? '' : t)}
                        className={`px-2.5 py-1 text-xs font-bold border cursor-pointer ${
                          active ? 'bg-[#f2cb67] text-[#14110b] border-white' : 'bg-[#16201c] text-[#fde047] border-[#8e743c]'
                        }`}
                      >
                        [{t}] {active ? '✓' : ''}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = hud.achievements.unlocked.includes(ach.id);
                const claimed = hud.achievements.claimed.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3 border bg-[#111815] flex items-center justify-between gap-2 ${
                      claimed ? 'border-[#6be0c2]/60' : unlocked ? 'border-[#fde047]' : 'border-[#423b2c]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#f7eed6] flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-[#fde047] shrink-0" />
                        <span className="truncate">{ach.name}</span>
                      </div>
                      <div className="text-xs text-[#b8b09c] mt-0.5">{ach.desc}</div>
                      <div className="text-[10.5px] font-mono text-[#7dd3fc] mt-1">
                        Danh hiệu: [{ach.titleReward}] · +3% DMG / +5% HP
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!unlocked || claimed}
                      onClick={() => onClaimAchievement(ach.id)}
                      className={`px-3 py-1.5 text-xs font-bold border shrink-0 ${
                        claimed
                          ? 'bg-[#1d443d] border-[#6be0c2] text-[#e8fff9] cursor-default'
                          : unlocked
                            ? 'bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] border-white cursor-pointer'
                            : 'bg-[#1a221f] border-[#3d4542] text-[#7a827f] cursor-not-allowed'
                      }`}
                    >
                      {claimed ? 'Đã nhận' : unlocked ? 'Nhận' : 'Chưa đạt'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MYTHIC FORGE, BOSS DROPS & REFORGE/FUSION */}
        {modal === 'forge' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5 border-b border-[#caa962]/25 pb-2">
              {(
                [
                  ['craft', 'Đúc Thần Binh'],
                  ['drops', 'Tỉ Lệ Rơi Boss'],
                  ['reforge', 'Tẩy Luyện & Dung Hợp'],
                  ['swap_weapon', 'Đổi Bản Mệnh'],
                ] as const
              ).map(([tid, lbl]) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => setForgeTab(tid)}
                  className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                    forgeTab === tid ? 'bg-[#253b35] border-[#fde047] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="p-2.5 bg-[#111815] border border-[#5e4d2c] flex flex-wrap justify-between gap-2 text-[11px] font-mono text-[#d6cbb3]">
              <span>Thạch: <strong className="text-[#7dd3fc]">{hud.inventory.spiritStones}</strong></span>
              <span>Long Châu: <strong className="text-[#fb923c]">{hud.inventory.dragonPearls}</strong></span>
              <span>Vảy: <strong className="text-[#4ade80]">{hud.inventory.dragonScales}</strong></span>
              <span>Hàn Băng: <strong className="text-[#bae6fd]">{hud.inventory.iceCrystals}</strong></span>
              <span>Hoàng Sa: <strong className="text-[#facc15]">{hud.inventory.yellowSandGems}</strong></span>
              <span>Hỏa Tâm: <strong className="text-[#f87171]">{hud.inventory.fireDemonHearts}</strong></span>
              <span>Minh Châu: <strong className="text-[#2dd4bf]">{hud.inventory.eastSeaPearls}</strong></span>
              <span>Ma Hồn: <strong className="text-[#c084fc]">{hud.inventory.maDeSouls}</strong></span>
            </div>

            {forgeTab === 'craft' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FORGE_RECIPES.map((rec) => {
                  const ok = canAffordForge(rec, hud.inventory);
                  const rar = RARITIES[rec.rarity];
                  return (
                    <div key={rec.id} className="p-3 bg-[#111815] border flex flex-col justify-between gap-2" style={{ borderColor: rar.border }}>
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold" style={{ color: rar.color }}>{rec.name}</span>
                          <span className="text-[10px] font-mono" style={{ color: rar.color }}>{rar.name}</span>
                        </div>
                        <div className="text-xs text-[#e8dcc0] mt-1">{rec.desc}</div>
                        <div className="text-[10.5px] font-mono text-[#fde68a] mt-1.5">
                          Nguyên liệu: {formatForgeCosts(rec)}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!ok}
                        onClick={() => onForgeMythic(rec.id)}
                        className={`py-1.5 text-xs font-bold border ${
                          ok ? 'bg-[#b53425] hover:bg-[#cc3e2d] border-[#fde047] text-white cursor-pointer' : 'bg-[#1a221f] border-[#3d4542] text-[#7a827f] cursor-not-allowed'
                        }`}
                      >
                        Đúc Thần Binh
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {forgeTab === 'drops' && (
              <div className="p-3 bg-[#101614] border border-[#5e4d2c] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#fde68a]">
                  <span>Bảng Tỉ Lệ Rơi Boss (Pity Bảo Hiểm hiện tại: +{hud.codex.bossPityPct}%)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  {Object.entries(BOSS_DROP_TABLES).map(([k, info]) => (
                    <div key={k} className="p-2 bg-[#161e1b] border border-[#423b2c]">
                      <div className="font-bold text-[#fb923c]">{info.title}</div>
                      <div className="text-[#bbf7d0]">Chắc chắn: {info.guaranteed.join(', ')}</div>
                      <div className="text-[#fde68a]">
                        Xác suất: {info.chanceDrops.map((d) => `${d.label} (${d.chancePct}%)`).join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {forgeTab === 'reforge' && (
              <div className="space-y-4">
                {/* Reroll Affixes */}
                {(() => {
                  const equippedList = Object.values(hud.equippedGear).filter((x): x is NonNullable<typeof x> => Boolean(x));
                  const allItems = [...equippedList, ...hud.bagGear];
                  const activeItem = allItems.find((i) => i.uid === selectedRerollUid) ?? allItems[0] ?? null;
                  const rerollCost = lockedAffixIdx !== null ? 130 : 80;
                  return (
                    <div className="p-3 bg-[#101614] border border-[#caa962]/60 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-bold text-[#fde68a]">
                        <span>Tẩy Luyện Dòng Thuộc Tính</span>
                        <span className="font-mono text-[#7dd3fc]">80 Thạch (+50 khóa 1 dòng)</span>
                      </div>
                      {allItems.length === 0 ? (
                        <div className="text-xs text-[#9ca3af] italic">Chưa có trang bị để tẩy luyện.</div>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-1.5 max-h-[84px] overflow-y-auto">
                            {allItems.map((it) => {
                              const sel = activeItem?.uid === it.uid;
                              return (
                                <button
                                  key={it.uid}
                                  type="button"
                                  onClick={() => {
                                    setSelectedRerollUid(it.uid);
                                    setLockedAffixIdx(null);
                                  }}
                                  className={`px-2 py-1 text-[10.5px] font-semibold border cursor-pointer ${
                                    sel ? 'bg-[#253b35] border-[#fde047]' : 'bg-[#121916] border-[#423b2c]'
                                  }`}
                                  style={{ color: RARITIES[it.rarity].color }}
                                >
                                  {it.name}
                                </button>
                              );
                            })}
                          </div>
                          {activeItem && (
                            <div className="p-2.5 bg-[#121916] border border-[#5e4d2c] space-y-2">
                              <div className="text-xs font-bold" style={{ color: RARITIES[activeItem.rarity].color }}>
                                {activeItem.name} ({activeItem.affixes.length} dòng phụ)
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {activeItem.affixes.map((af, idx) => {
                                  const locked = lockedAffixIdx === idx;
                                  return (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => setLockedAffixIdx(locked ? null : idx)}
                                      className={`px-2 py-1 text-[10.5px] border cursor-pointer ${
                                        locked ? 'bg-[#3b2c0d] border-[#fde047] text-[#fde047]' : 'bg-[#161e1b] border-[#423b2c] text-[#7dd3fc]'
                                      }`}
                                    >
                                      {locked ? '🔒 ' : ''}{af.label}
                                    </button>
                                  );
                                })}
                              </div>
                              <button
                                type="button"
                                disabled={activeItem.affixes.length === 0 || hud.inventory.spiritStones < rerollCost}
                                onClick={() => onRerollGear(activeItem.uid, lockedAffixIdx)}
                                className="px-4 py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white disabled:opacity-40 cursor-pointer"
                              >
                                Tẩy Luyện ({rerollCost} Linh Thạch)
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })()}

                {/* 3-for-1 Gear Fusion */}
                <div className="p-3 bg-[#101614] border border-[#c084fc]/60 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#e9d5ff]">
                    <span>Dung Hợp 3-Đổi-1 (Cùng Độ Hiếm → Lên +1 Bậc!)</span>
                    <span className="font-mono text-[#fde047]">Đã chọn: {fusionUids.length}/3</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[150px] overflow-y-auto">
                    {hud.bagGear.filter((i) => i.rarity !== 'than').map((it) => {
                      const picked = fusionUids.includes(it.uid);
                      const firstItem = hud.bagGear.find((b) => b.uid === fusionUids[0]);
                      const mismatch = Boolean(firstItem && firstItem.rarity !== it.rarity && !picked);
                      return (
                        <button
                          key={it.uid}
                          type="button"
                          disabled={mismatch || (!picked && fusionUids.length >= 3)}
                          onClick={() => {
                            setFusionUids((prev) =>
                              prev.includes(it.uid) ? prev.filter((x) => x !== it.uid) : [...prev, it.uid].slice(0, 3)
                            );
                          }}
                          className={`p-2 text-left border text-[10.5px] cursor-pointer disabled:opacity-35 ${
                            picked ? 'bg-[#2a1d3d] border-[#fde047]' : 'bg-[#121916] border-[#423b2c]'
                          }`}
                        >
                          <div className="font-bold truncate" style={{ color: RARITIES[it.rarity].color }}>{it.name}</div>
                          <div className="text-[9.5px] text-[#b8b09c]">{RARITIES[it.rarity].name}</div>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={fusionUids.length !== 3}
                    onClick={() => {
                      if (fusionUids.length === 3) {
                        onFuseGear([fusionUids[0], fusionUids[1], fusionUids[2]]);
                        setFusionUids([]);
                      }
                    }}
                    className="px-4 py-1.5 text-xs font-bold bg-[#6d28d9] hover:bg-[#7c3aed] border border-[#fde047] text-white disabled:opacity-40 cursor-pointer"
                  >
                    Dung Hợp 3 Món Thành Bậc Cao Hơn
                  </button>
                </div>
              </div>
            )}

            {forgeTab === 'swap_weapon' && (
              <div className="p-3.5 bg-[#101614] border border-[#fde047] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#fde68a]">Chuyển Đổi Binh Khí Bản Mệnh</div>
                    <div className="text-xs text-[#d6cbb3]">
                      Hiện tại: <strong className="text-[#6be0c2]">{WEAPONS[hud.primaryWeapon ?? hud.weapon].name}</strong> · Phí đổi: <strong>1 Tẩy Đạo Lệnh</strong> (Đang có: <span className="text-[#fde047]">{hud.inventory.tayDaoLenh}</span>).
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {WEAPON_ORDER.map((wId) => {
                    const w = WEAPONS[wId];
                    const isCurrent = (hud.primaryWeapon ?? hud.weapon) === wId;
                    const disabled = isCurrent || hud.inventory.tayDaoLenh <= 0;
                    return (
                      <div key={wId} className={`p-2.5 border flex flex-col gap-2 ${isCurrent ? 'bg-[#1a2b25] border-[#4ade80]' : 'bg-[#121916] border-[#423b2c]'}`}>
                        <div className="flex items-center gap-2">
                          <WeaponIcon weapon={wId} className="w-5 h-5" />
                          <div>
                            <div className="text-xs font-bold text-[#fef3c7]">{w.name}</div>
                            <div className="text-[10px] font-mono" style={{ color: w.accent }}>{w.element}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onChangePrimaryWeapon?.(wId)}
                          className="w-full py-1.5 text-[11px] font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {isCurrent ? 'Đang Chuyên Tu' : 'Đổi (-1 Lệnh)'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECT MANAGEMENT & PHI THĂNG TIÊN GIỚI */}
        {modal === 'sect_manage' && (
          <div className="space-y-4">
            {/* Rename + Offline Collection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onRenameSect(sectDraft);
                }}
                className="p-3 bg-[#111815] border border-[#5e4d2c] space-y-2"
              >
                <div className="text-xs font-bold text-[#fde68a]">Tên Tông Môn Của Bạn</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sectDraft}
                    maxLength={24}
                    onFocus={() => onInputFocusChange(true)}
                    onBlur={() => onInputFocusChange(false)}
                    onChange={(e) => setSectDraft(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs bg-[#0d1311] border border-[#8e743c] text-[#f7eed6] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-bold bg-[#1d443d] border border-[#6be0c2] text-[#e8fff9] cursor-pointer"
                  >
                    Đổi Tên
                  </button>
                </div>
              </form>

              <div className="p-3 bg-[#111815] border border-[#5e4d2c] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[#fde68a]">Tài Nguyên Tích Tụ (Tụ Linh Trận)</div>
                  <div className="text-xs font-mono text-[#7dd3fc] mt-1">
                    +{hud.sect.pendingStones} Linh Thạch · +{hud.sect.pendingTuVi} Tu Vi
                  </div>
                </div>
                <button
                  type="button"
                  disabled={hud.sect.pendingStones <= 0 && hud.sect.pendingTuVi <= 0}
                  onClick={onCollectOffline}
                  className="px-3.5 py-2 text-xs font-bold bg-[#f2cb67] text-[#14110b] border border-white disabled:opacity-40 cursor-pointer shrink-0"
                >
                  Thu Hoạch
                </button>
              </div>
            </div>

            {/* 3 Sect Buildings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SECT_BUILDINGS.map((b) => {
                const lvl = hud.sect.buildings[b.key] ?? 1;
                const cost = b.baseCost * lvl;
                const isMax = lvl >= b.maxLevel;
                return (
                  <div key={b.key} className="p-3 bg-[#111815] border border-[#5e4d2c] flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#6be0c2]">{b.name}</span>
                        <span className="text-xs font-mono text-[#fde68a]">Lv.{lvl}/{b.maxLevel}</span>
                      </div>
                      <p className="text-xs text-[#d6cbb3] mt-1">{b.desc}</p>
                    </div>
                    <button
                      type="button"
                      disabled={isMax || hud.inventory.spiritStones < cost}
                      onClick={() => onUpgradeBuilding(b.key)}
                      className="py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#e5c16a] text-white disabled:opacity-40 cursor-pointer"
                    >
                      {isMax ? 'Đã Tối Đa' : `Nâng Cấp (${cost} Thạch)`}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Phi Thăng Tiên Giới */}
            <div className="p-4 bg-[#1c1610] border-2 border-[#fde047] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#fde047] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Phi Thăng Tiên Giới (Lần hiện tại: {hud.ascensionLevel})
                </div>
                <div className="text-xs text-[#f3ead2] mt-1">
                  Đạt Hóa Thần + đánh bại Thiên Ma Đế (hoặc đạt Tầng 15 Tháp Trấn Yêu) để Phi Thăng: mở cảnh giới Địa Tiên → Thiên Tiên → Kim Tiên &amp; +20% toàn chỉ số mỗi lần!
                </div>
                <div className="text-[11px] font-mono text-[#c084fc] mt-1">
                  Tiên Nguyên Tinh Hoa hiện có: {hud.inventory.ascensionEssence}
                </div>
              </div>
              <button
                type="button"
                disabled={!hud.canAscend}
                onClick={onAscend}
                className="px-5 py-2.5 text-xs font-black bg-[#fde047] hover:bg-[#fef08a] text-[#14110b] border border-white disabled:opacity-35 cursor-pointer shrink-0"
              >
                Phi Thăng Tiên Giới
              </button>
            </div>
          </div>
        )}

        {/* CODEX */}
        {modal === 'codex' && (
          <div className="space-y-4">
            <div className="p-3 bg-[#111815] border border-[#5e4d2c] space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#fde68a]">
                <span>Tiến độ Sổ Tay Bách Khoa</span>
                <span className="font-mono">{hud.codex.completionPct}%</span>
              </div>
              <div className="h-3 bg-[#0c1210] border border-[#7c6638] overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#0ea5e9] to-[#fde047]" style={{ width: `${hud.codex.completionPct}%` }} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {CODEX_MILESTONES.map((ms) => {
                  const claimed = hud.codex.milestonesClaimed.includes(ms.pct);
                  const reached = hud.codex.completionPct >= ms.pct;
                  return (
                    <div key={ms.pct} className="flex items-center justify-between gap-2 p-2 bg-[#161e1b] border border-[#423b2c] text-[11px]">
                      <span className="text-[#f3ead2]">{ms.label}</span>
                      <button
                        type="button"
                        disabled={!reached || claimed}
                        onClick={() => onClaimCodexMilestone(ms.pct)}
                        className={`px-2.5 py-1 font-bold border shrink-0 ${
                          claimed
                            ? 'bg-[#1d443d] border-[#6be0c2] text-white'
                            : reached
                              ? 'bg-[#f2cb67] text-[#14110b] border-white cursor-pointer'
                              : 'bg-[#1a221f] border-[#3d4542] text-[#7a827f]'
                        }`}
                      >
                        {claimed ? 'Đã nhận' : reached ? 'Nhận' : `${ms.pct}%`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCodexTab('monsters')}
                className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                  codexTab === 'monsters' ? 'bg-[#253b35] border-[#e5c16a] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
                }`}
              >
                Yêu Thú &amp; Ma Đầu ({CODEX_MONSTERS.filter((m) => (hud.codex.kills[m.id] ?? 0) > 0).length}/{CODEX_MONSTERS.length})
              </button>
              <button
                type="button"
                onClick={() => setCodexTab('items')}
                className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                  codexTab === 'items' ? 'bg-[#253b35] border-[#e5c16a] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
                }`}
              >
                Kỳ Trân &amp; Linh Thú ({CODEX_COLLECTIBLES.filter((c) => (hud.codex.collectibles[c.id] ?? 0) > 0).length}/{CODEX_COLLECTIBLES.length})
              </button>
            </div>

            {codexTab === 'monsters' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
                {CODEX_MONSTERS.map((m) => {
                  const count = hud.codex.kills[m.id] ?? 0;
                  return (
                    <div key={m.id} className={`p-2.5 border bg-[#111815] ${count > 0 ? 'border-[#6be0c2]/60' : 'border-[#3a362b] opacity-65'}`}>
                      <div className="flex justify-between text-xs font-bold text-[#f7eed6]">
                        <span>{m.name}</span>
                        <span className="font-mono text-[#fde047]">Đã trảm: {count}</span>
                      </div>
                      <div className="text-[10.5px] text-[#7dd3fc]">{m.zone}</div>
                      <div className="text-[10.5px] text-[#b8b09c]">Rơi: {m.drop}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CODEX_COLLECTIBLES.map((c) => {
                  const count = hud.codex.collectibles[c.id] ?? 0;
                  return (
                    <div key={c.id} className={`p-2.5 border bg-[#111815] ${count > 0 ? 'border-[#fde047]/65' : 'border-[#3a362b] opacity-65'}`}>
                      <div className="text-xs font-bold text-[#f7eed6]">{c.name}</div>
                      <div className="text-[10.5px] font-mono text-[#6be0c2] mt-0.5">Đã thu thập: {count}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* BOSS RUSH */}
        {modal === 'boss_rush' && (
          <div className="space-y-4">
            <div className="p-4 bg-[#191213] border border-[#f87171] space-y-2">
              <div className="text-sm font-bold text-[#fca5a5] flex items-center gap-2">
                <Flame className="w-4 h-4" />
                Khiêu Chiến Liên Hoàn 3 Đại Ma Tôn
              </div>
              <p className="text-xs text-[#e8dcc0] leading-relaxed">
                Đấu trường tốc độ: liên tiếp hạ gục <strong>1. Thanh Long Yêu Tôn</strong> → <strong>2. Hỏa Ma Vương Tướng</strong> → <strong>3. Thiên Ma Đế</strong>.
                Xếp hạng <strong className="text-[#fde047]">S</strong> (≤ 75s) · <strong className="text-[#6be0c2]">A</strong> (≤ 135s) · <strong>B</strong> (&gt; 135s).
              </p>
              <button
                type="button"
                onClick={() => {
                  onStartBossRush();
                  onClose();
                }}
                className="mt-2 px-5 py-2 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white cursor-pointer"
              >
                Bắt Đầu Boss Rush Ngay
              </button>
            </div>

            <div className="p-3 bg-[#111815] border border-[#5e4d2c] space-y-2">
              <div className="text-xs font-bold text-[#fde68a]">Bảng Vàng Top 5 Kỷ Lục Thời Gian</div>
              {hud.bossRushTop5.length === 0 ? (
                <div className="text-xs text-[#9ca3af] italic">Chưa có kỷ lục Boss Rush nào. Hãy là người đầu tiên chinh phục!</div>
              ) : (
                <div className="space-y-1.5">
                  {hud.bossRushTop5.map((rec, idx) => (
                    <div key={idx} className="flex items-center justify-between px-3 py-1.5 bg-[#161e1b] border border-[#423b2c] text-xs font-mono">
                      <span className="text-[#e8dcc0]">#{idx + 1} · {rec.date}</span>
                      <span className="text-[#7dd3fc]">{rec.timeSec.toFixed(2)}s</span>
                      <span className={`font-black ${rec.grade === 'S' ? 'text-[#fde047]' : rec.grade === 'A' ? 'text-[#6be0c2]' : 'text-[#e8dcc0]'}`}>
                        Hạng {rec.grade}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
