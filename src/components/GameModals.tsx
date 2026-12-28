import { ChangeEvent, useState } from 'react';
import { ALCHEMY_RECIPES, MOUNTS, QUESTS, TELEPORT_POINTS, WEAPONS, WEAPON_ORDER } from '../game/data';
import { GEMS, RARITIES } from '../game/LootSystem';
import { canCraftRecipe, canTeleportToZone, canUnlockMount, getRealm } from '../game/rules';
import { FISH_DEFS } from '../game/WorldEventsData';
import { AuthUser, FishKind, GemKind, HudSnapshot, ModalType, MountId, PillKind, WeaponId, ZoneId } from '../game/types';
import { Copy, Download, Flame, Lock, Maximize, RotateCcw, Shield, Smartphone, Sparkles, Upload, X } from 'lucide-react';
import { WeaponIcon } from './Icons';

interface GameModalsProps {
  hud: HudSnapshot;
  modal: ModalType;
  pwa?: { canInstall: boolean; isInstalled: boolean; isIos: boolean; onInstall: () => void };
  onClose: () => void;
  onOpenModal: (modal: ModalType) => void;
  onInputFocusChange: (focused: boolean) => void;
  onTeleport: (zone: ZoneId) => void;
  onEnterBattlefield: () => void;
  onSelectWeapon: (w: WeaponId) => void;
  onUsePill: (kind: PillKind) => void;
  onEatFish: (kind: FishKind) => void;
  onStartAlchemy: (recipeId: PillKind) => void;
  onStrikeAlchemy: () => void;
  onSelectMount: (mountId: Exclude<MountId, 'none'>) => void;
  onAcceptOrClaimQuest: (questId: string) => void;
  onStartBreakthroughOrMeditate: () => void;
  onEnterTower: () => void;
  onPickTowerBuff: (buffId: string) => void;
  onRetreatTower: (fullReward: boolean) => void;
  onSetGraphicsQuality: (q: 'high' | 'smooth') => void;
  onSetMobileMode: (m: 'auto' | 'on' | 'off') => void;
  onToggleShowFps: () => void;
  onPreviewTribulation: (stage: 'luyen_khi' | 'truc_co' | 'kim_dan' | 'nguyen_anh' | 'hoa_than') => void;
  onExportSaveBase64: () => string;
  onExportSaveJson: () => string;
  onExportAccountBase64: () => string;
  onExportAccountJson: () => string;
  onImportAnyPayload: (rawStr: string) => { ok: boolean; error?: string };
  onResume: () => void;
  onRespawn: () => void;
  onResetSave: () => void;
  onReturnTitle: () => void;
  authUser?: AuthUser | null;
  onOpenAuth?: () => void;
  onLinkProvider?: (provider: 'google' | 'facebook') => void;
  onLogout?: () => void;
  onRedeemGiftcode?: (code: string) => { ok: boolean; error?: string; title?: string };
}

export function GameModals({
  hud,
  modal,
  pwa,
  onClose,
  onOpenModal,
  onInputFocusChange,
  onTeleport,
  onEnterBattlefield,
  onSelectWeapon,
  onUsePill,
  onEatFish,
  onStartAlchemy,
  onStrikeAlchemy,
  onSelectMount,
  onAcceptOrClaimQuest,
  onStartBreakthroughOrMeditate,
  onEnterTower,
  onPickTowerBuff,
  onRetreatTower,
  onSetGraphicsQuality,
  onSetMobileMode,
  onToggleShowFps,
  onPreviewTribulation,
  onExportSaveBase64,
  onExportSaveJson,
  onExportAccountBase64,
  onExportAccountJson,
  onImportAnyPayload,
  onResume,
  onRespawn,
  onResetSave,
  onReturnTitle,
  authUser,
  onOpenAuth,
  onLinkProvider,
  onLogout,
  onRedeemGiftcode,
}: GameModalsProps) {
  const [invTab, setInvTab] = useState<'items' | 'mounts' | 'weapons'>('items');
  const [saveCode, setSaveCode] = useState('');
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [giftInput, setGiftInput] = useState('');
  const [giftMsg, setGiftMsg] = useState<string | null>(null);

  if (hud.phase === 'paused') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4" role="dialog" aria-label="Tạm dừng">
        <div className="xianxia-panel w-full max-w-sm p-6 text-center">
          <h2 className="text-2xl font-bold text-[#f7eed6] mb-4" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            Tạm Dừng &amp; Cài Đặt
          </h2>
          <div className="grid grid-cols-2 gap-3 mb-5 text-xs font-mono tabular-nums text-[#dfd3b8]">
            <div className="bg-[#111815] border border-[#5e4d2c] p-2.5">
              <div className="text-[10px] text-[#b8964e] font-sans mb-1">Cảnh giới</div>
              <div className="text-sm font-semibold text-[#6be0c2] font-sans">{hud.realmName}</div>
            </div>
            <div className="bg-[#111815] border border-[#5e4d2c] p-2.5">
              <div className="text-[10px] text-[#b8964e] font-sans mb-1">Yêu thú đã trảm</div>
              <div className="text-base font-bold text-[#f5d376]">{hud.totalKills}</div>
            </div>
          </div>
          <div className="text-[11px] text-[#b8b09c] mb-4">Nhạc nền hiện tại: <span className="text-[#fde68a]">{hud.bgmLabel}</span></div>
          <div className="flex flex-col gap-2.5">
            <button type="button" onClick={onResume} className="w-full py-2.5 bg-[#b53425] hover:bg-[#cc3e2d] border border-[#e5c16a] text-sm font-semibold text-white cursor-pointer">
              Tiếp Tục
            </button>
            <button type="button" onClick={onRespawn} className="w-full py-2.5 bg-[#1b2722] hover:bg-[#24352f] border border-[#7c6638] text-sm font-semibold text-[#f3ead2] cursor-pointer">
              Về Tông Môn Thanh Vân
            </button>
            {confirmReset ? (
              <div className="p-2.5 bg-[#2c1518] border border-[#f87171] space-y-2">
                <div className="text-[11px] text-[#fecaca]">Xác nhận tạo lại nhân vật tại Ô #{hud.activeSlot + 1}?</div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setConfirmReset(false)} className="flex-1 py-1.5 text-xs border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetSave();
                    }}
                    className="flex-1 py-1.5 text-xs font-bold bg-[#991b1b] border border-[#f87171] text-white cursor-pointer"
                  >
                    Xác Nhận
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full py-2 bg-[#2a1517] hover:bg-[#3a1d20] border border-[#7f1d1d] text-xs font-semibold text-[#fca5a5] cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Tạo Lại / Chơi Mới
              </button>
            )}
            <button type="button" onClick={onReturnTitle} className="w-full py-1.5 bg-transparent hover:bg-white/5 text-xs font-medium text-[#c5b99e] cursor-pointer">
              Quay về màn hình chính (3 Ô Lưu)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (hud.phase === 'gameover') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/68 p-4" role="dialog" aria-label="Khí huyết cạn kiệt">
        <div className="xianxia-panel w-full max-w-sm p-6 text-center">
          <h2 className="text-2xl font-bold text-[#f87171] mb-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            Khí Huyết Cạn Kiệt
          </h2>
          <p className="text-xs text-[#d6cbb3] mb-5">Nguyên thần tạm rút về Tông Môn Thanh Vân điều dưỡng.</p>
          <div className="grid grid-cols-3 gap-2 mb-5 text-xs font-mono tabular-nums">
            <div className="bg-[#111815] border border-[#5e4d2c] p-2">
              <div className="text-[10px] text-[#b8964e] font-sans">Cảnh giới</div>
              <div className="text-[11px] font-semibold text-[#6be0c2] font-sans mt-0.5">{hud.realmName}</div>
            </div>
            <div className="bg-[#111815] border border-[#5e4d2c] p-2">
              <div className="text-[10px] text-[#b8964e] font-sans">Đã hạ</div>
              <div className="text-sm font-bold text-[#f5d376] mt-0.5">{hud.runKills}</div>
            </div>
            <div className="bg-[#111815] border border-[#5e4d2c] p-2">
              <div className="text-[10px] text-[#b8964e] font-sans">Linh thạch</div>
              <div className="text-sm font-bold text-[#7dd3fc] mt-0.5">{hud.inventory.spiritStones}</div>
            </div>
          </div>
          <button type="button" data-start="true" onClick={onRespawn} className="w-full py-2.5 bg-[#b53425] hover:bg-[#cc3e2d] border border-[#e5c16a] text-sm font-semibold text-white cursor-pointer">
            Hồi Phục Tại Tông Môn
          </button>
        </div>
      </div>
    );
  }

  const ownModals: ModalType[] = ['world_map', 'inventory', 'manual', 'notice_board', 'alchemy', 'story_complete', 'tower'];
  if (!ownModals.includes(modal)) return null;

  if (modal === 'story_complete') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-label="Hoàn thành Hồi 1">
        <div className="xianxia-panel w-full max-w-md p-6 text-center border-2 border-[#fde047]">
          <div className="text-xs font-mono tracking-widest text-[#6be0c2] uppercase mb-1">Chúc Mừng</div>
          <h2 className="text-3xl font-bold text-[#fde047] mb-3" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            Trúc Cơ Khai Đạo · Hồi 1 Hoàn Mãn
          </h2>
          <p className="text-xs text-[#e8dcc0] leading-relaxed mb-5">
            {hud.playerName} đã vượt qua Thiên Kiếp, bước vào Trúc Cơ Sơ Kỳ và mở khóa Hồi 2 cùng Sa Mạc Cổ Mộ, Bí Cảnh Tiên Khư, Thiên Ma Điện!
          </p>
          <button type="button" onClick={onClose} className="px-6 py-2.5 bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] font-bold text-sm border border-white cursor-pointer">
            Tiếp Tục Hành Tẩu Tu Tiên
          </button>
        </div>
      </div>
    );
  }

  const handleDownloadJson = (isAccount = false) => {
    const json = isAccount ? onExportAccountJson() : onExportSaveJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isAccount ? 'nghich-thien-account-v1.json' : 'nghich-thien-save-v1.json';
    a.click();
    URL.revokeObjectURL(url);
    setSaveMsg(isAccount ? 'Đã tải xuống trọn bộ 3 Ô Lưu + Bảo Khố!' : 'Đã tải xuống file Save hiện tại!');
  };

  const handleCopyBase64 = (isAccount = false) => {
    const code = isAccount ? onExportAccountBase64() : onExportSaveBase64();
    setSaveCode(code);
    navigator.clipboard?.writeText(code).catch(() => {});
    setSaveMsg(isAccount ? 'Đã sao chép mã Base64 Tài Khoản (3 ô + Rương)!' : 'Đã sao chép mã Base64 nhân vật hiện tại!');
  };

  const handleImportCode = () => {
    const res = onImportAnyPayload(saveCode);
    setSaveMsg(res.ok ? 'Khôi phục dữ liệu thành công!' : res.error || 'Dữ liệu không hợp lệ.');
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const res = onImportAnyPayload(content);
      setSaveMsg(res.ok ? 'Đã khôi phục từ tệp JSON!' : res.error || 'Tệp không hợp lệ.');
    };
    reader.readAsText(file);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-4" role="dialog">
      <div className="xianxia-panel w-full max-w-2xl max-h-[88vh] overflow-y-auto p-4 sm:p-5">
        <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-[#caa962]/30">
          <h2 className="text-xl font-bold text-[#f7eed6]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            {modal === 'world_map' && 'Bản Đồ Thế Giới · Truyền Tống'}
            {modal === 'inventory' && 'Túi Đồ, Cá Linh & Thú Cưỡi'}
            {modal === 'manual' && 'Công Pháp, Cài Đặt & Sao Lưu'}
            {modal === 'notice_board' && 'Bảng Cáo Thị Tông Môn'}
            {modal === 'alchemy' && 'Lò Luyện Đan Động Phủ'}
            {modal === 'tower' && 'Tháp Trấn Yêu · Vô Tận Thí Luyện'}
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

        {/* WORLD MAP */}
        {modal === 'world_map' && (
          <div className="space-y-2.5">
            {TELEPORT_POINTS.map((tp) => {
              const isCurrent = hud.zone === tp.zone;
              const unlocked = canTeleportToZone(tp.zone, hud.realmIndex);
              const reqName = tp.minRealmIndex ? getRealm(tp.minRealmIndex).name : '';
              return (
                <div key={tp.zone} className="flex items-center justify-between gap-3 p-3 bg-[#111815] border border-[#5e4d2c]">
                  <div>
                    <div className="text-sm font-semibold text-[#f7eed6] flex items-center gap-1.5">
                      {tp.name}
                      {!unlocked && <Lock className="w-3.5 h-3.5 text-[#f59e0b]" />}
                    </div>
                    <div className="text-xs text-[#b8b09c]">{tp.subtitle}</div>
                    {!unlocked && reqName && (
                      <div className="text-[10.5px] text-[#f59e0b] mt-0.5">Yêu cầu cảnh giới {reqName}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent || !unlocked}
                    onClick={() => (tp.zone === 'co_chien_truong' ? onEnterBattlefield() : onTeleport(tp.zone))}
                    className={`px-3.5 py-1.5 text-xs font-semibold border whitespace-nowrap ${
                      isCurrent
                        ? 'bg-[#1a2420] border-[#42524c] text-[#7f8c87] cursor-default'
                        : unlocked
                          ? 'bg-[#b53425] hover:bg-[#cc3e2d] border-[#e5c16a] text-white cursor-pointer'
                          : 'bg-[#1d1c19] border-[#524631] text-[#857b66] cursor-not-allowed'
                    }`}
                  >
                    {isCurrent ? 'Đang ở đây' : unlocked ? (tp.zone === 'co_chien_truong' ? 'Vào 5v5' : 'Truyền tống') : 'Chưa mở'}
                  </button>
                </div>
              );
            })}

            <div className="pt-2 border-t border-[#caa962]/25 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenModal('boss_rush')}
                className="flex-1 py-2 px-3 text-xs font-bold bg-[#291315] hover:bg-[#3b1b1e] border border-[#f87171] text-[#fecaca] cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Flame className="w-4 h-4" />
                Đấu Trường Boss Rush (3 Đại Boss)
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('sect_manage')}
                className="flex-1 py-2 px-3 text-xs font-bold bg-[#162823] hover:bg-[#1f3831] border border-[#6be0c2] text-[#e8fff9] cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                Quản Lý Tông Môn &amp; Phi Thăng
              </button>
            </div>
          </div>
        )}

        {/* INVENTORY / MOUNTS / WEAPONS */}
        {modal === 'inventory' && (
          <div className="space-y-4">
            <div className="flex gap-1.5 border-b border-[#caa962]/25 pb-2">
              {(
                [
                  ['items', 'Vật phẩm, Ngọc & Cá'],
                  ['mounts', 'Thú Cưỡi'],
                  ['weapons', 'Binh khí'],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setInvTab(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                    invTab === tab ? 'bg-[#253b35] border-[#e5c16a] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {invTab === 'items' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono tabular-nums text-[11px]">
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Linh thạch</div><div className="text-sm font-bold text-[#7dd3fc]">{hud.inventory.spiritStones}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Huyết/Thiên Thảo</div><div className="text-sm font-bold text-[#7ee081]">{hud.inventory.bloodHerbs}/{hud.inventory.heavenHerbs}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Long Châu / Vảy</div><div className="text-sm font-bold text-[#fb923c]">{hud.inventory.dragonPearls}/{hud.inventory.dragonScales}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Hàn Băng Tinh</div><div className="text-sm font-bold text-[#bae6fd]">{hud.inventory.iceCrystals}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Hoàng Sa / Độc Châu</div><div className="text-sm font-bold text-[#facc15]">{hud.inventory.yellowSandGems}/{hud.inventory.scorpionVenomPearls}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Hỏa Tâm / Ma Hồn</div><div className="text-sm font-bold text-[#f87171]">{hud.inventory.fireDemonHearts}/{hud.inventory.maDeSouls}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Tiên Nguyên Tinh Hoa</div><div className="text-sm font-bold text-[#c084fc]">{hud.inventory.ascensionEssence}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Trứng / Hoa Đào</div><div className="text-sm font-bold text-[#fda4af]">{hud.inventory.petEggs}/{hud.inventory.peachTokens}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Đông Hải Minh Châu</div><div className="text-sm font-bold text-[#2dd4bf]">{hud.inventory.eastSeaPearls}</div></div>
                  <div className="p-2 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[#b8964e]">Tẩy Đạo Lệnh</div><div className="text-sm font-bold text-[#fde047]">{hud.inventory.tayDaoLenh}</div></div>
                </div>

                {/* Ngũ Hành Gem Bag */}
                <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]">
                  <div className="text-xs font-bold text-[#fde68a] mb-1.5">Ngọc Khảm Ngũ Hành</div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                    {(Object.keys(GEMS) as GemKind[]).map((gk) => (
                      <span key={gk} className="px-2 py-0.5 bg-[#161e1b] border border-[#423b2c]" style={{ color: GEMS[gk].color }}>
                        {GEMS[gk].name}: {hud.inventory.gems[gk] ?? 0}
                      </span>
                    ))}
                  </div>
                </div>

                {(
                  [
                    { id: 'heal_pill' as PillKind, name: 'Hồi Nguyên Đan', desc: 'Hồi 50% HP & 30% MP [R]', count: hud.inventory.healPills },
                    { id: 'tuvi_pill' as PillKind, name: 'Tụ Khí Đan', desc: 'Cộng ngay +35% thanh Tu Vi', count: hud.inventory.tuViPills },
                    { id: 'guard_pill' as PillKind, name: 'Hộ Kiếp Đan', desc: 'Giảm 45% sát thương sét lần Độ Kiếp tới', count: hud.inventory.guardPills },
                  ]
                ).map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 bg-[#111815] border border-[#5e4d2c]">
                    <div>
                      <div className="text-sm font-semibold text-[#f7eed6]">
                        {p.name} <span className="font-mono text-xs text-[#fde047]">x{p.count}</span>
                      </div>
                      <div className="text-xs text-[#b8b09c]">{p.desc}</div>
                    </div>
                    <button
                      type="button"
                      disabled={p.count <= 0}
                      onClick={() => onUsePill(p.id)}
                      className={`px-3 py-1.5 text-xs font-semibold border whitespace-nowrap ${
                        p.count > 0 ? 'bg-[#2a6b48] hover:bg-[#358259] border-[#7ee081] text-white cursor-pointer' : 'bg-[#1a221f] border-[#3d4542] text-[#7a827f] cursor-not-allowed'
                      }`}
                    >
                      Dùng
                    </button>
                  </div>
                ))}

                {/* Caught Fish Section */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#6be0c2]">Cá Linh Câu Được</div>
                  {(Object.keys(FISH_DEFS) as FishKind[]).map((fk) => {
                    const def = FISH_DEFS[fk];
                    const count = hud.fishBag[fk] ?? 0;
                    return (
                      <div key={fk} className="flex items-center justify-between p-2 bg-[#111815] border border-[#423b2c]">
                        <div>
                          <div className="text-xs font-bold" style={{ color: RARITIES[def.rarity].color }}>
                            {def.name} <span className="font-mono text-[#e8dcc0]">x{count}</span>
                          </div>
                          <div className="text-[10.5px] text-[#b8b09c]">{def.desc}</div>
                        </div>
                        <button
                          type="button"
                          disabled={count <= 0}
                          onClick={() => onEatFish(fk)}
                          className="px-2.5 py-1 text-[11px] font-bold bg-[#164e63] hover:bg-[#0e7490] border border-[#38bdf8] text-white disabled:opacity-35 cursor-pointer"
                        >
                          Ăn (+{def.tuViValue} Tu Vi)
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {invTab === 'mounts' && (
              <div className="space-y-2.5">
                {MOUNTS.map((m) => {
                  const unlocked = hud.unlockedMounts.includes(m.id);
                  const active = hud.activeMount === m.id;
                  const canBuy = canUnlockMount(m.id, {
                    spiritStones: hud.inventory.spiritStones,
                    iceCrystals: hud.inventory.iceCrystals,
                    dragonPearls: hud.inventory.dragonPearls,
                    yellowSandGems: hud.inventory.yellowSandGems,
                    scorpionVenomPearls: hud.inventory.scorpionVenomPearls,
                    unlockedMounts: hud.unlockedMounts,
                  });
                  const costLabel = m.costStones
                    ? `${m.costStones} Linh Thạch`
                    : m.costYellowSand
                      ? `${m.costYellowSand} Hoàng Sa Kim Tinh + ${m.costScorpionPearls} Sa Vương Độc Châu`
                      : `${m.costIceCrystals} Hàn Băng Tinh + ${m.costDragonPearls} Long Châu`;
                  return (
                    <div key={m.id} className="flex items-center justify-between gap-3 p-3 bg-[#111815] border border-[#5e4d2c]">
                      <div>
                        <div className="text-sm font-semibold text-[#f7eed6]">
                          {m.name} <span className="text-xs font-mono text-[#7dd3fc]">+{m.speedBonusPct}% tốc độ</span>
                        </div>
                        <div className="text-xs text-[#b8b09c]">{m.description}</div>
                        {!unlocked && (
                          <div className="text-[11px] font-mono text-[#f5d376] mt-1">Mở khóa: {costLabel}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!unlocked && !canBuy}
                        onClick={() => onSelectMount(m.id)}
                        className={`px-3 py-1.5 text-xs font-semibold border whitespace-nowrap ${
                          active
                            ? 'bg-[#1f3952] border-[#7dd3fc] text-white cursor-pointer'
                            : unlocked || canBuy
                              ? 'bg-[#b53425] hover:bg-[#cc3e2d] border-[#e5c16a] text-white cursor-pointer'
                              : 'bg-[#1a221f] border-[#3d4542] text-[#7a827f] cursor-not-allowed'
                        }`}
                      >
                        {active ? 'Đang cưỡi' : unlocked ? 'Chọn cưỡi' : 'Mở khóa'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {invTab === 'weapons' && (
              <div className="space-y-2">
                {WEAPON_ORDER.map((wId) => {
                  const w = WEAPONS[wId];
                  const active = hud.weapon === wId;
                  return (
                    <div key={wId} className="flex items-center justify-between gap-3 p-2.5 bg-[#111815] border border-[#5e4d2c]">
                      <div className="flex items-center gap-2.5">
                        <WeaponIcon weapon={wId} className="w-6 h-6 shrink-0" />
                        <div>
                          <div className="text-sm font-semibold text-[#f7eed6]">
                            {w.name} <span className="text-xs font-normal text-[#b8964e]">· {w.element}</span>
                          </div>
                          <div className="text-xs text-[#b8b09c]">{w.description}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectWeapon(wId)}
                        className={`px-3 py-1.5 text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                          active ? 'bg-[#1d443d] border-[#6be0c2] text-[#e8fff9]' : 'bg-[#1b221f] border-[#7c6638] text-[#e8dcc0] hover:border-[#e5c16a]'
                        }`}
                      >
                        {active ? 'Đang dùng' : 'Trang bị'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ALCHEMY */}
        {modal === 'alchemy' && (
          <div className="space-y-3">
            {hud.alchemyMinigame?.active ? (
              <div className="p-4 bg-[#1a1310] border-2 border-[#fb923c] text-center space-y-3">
                <div className="text-sm font-bold text-[#fde68a]">Khống Hỏa Luyện Đan ({hud.alchemyMinigame.remaining.toFixed(1)}s)</div>
                <p className="text-xs text-[#e8dcc0]">Bấm <strong className="text-[#4ade80]">[SPACE]</strong> khi thanh nhiệt đi vào vùng xanh giữa để ra <strong>Đan Thượng Phẩm (x2)</strong>!</p>
                <div className="relative h-6 bg-[#111815] border border-[#7c6638] overflow-hidden">
                  <div
                    className="absolute inset-y-0 bg-[#16a34a]/50 border-x border-[#4ade80]"
                    style={{ left: `${hud.alchemyMinigame.sweetMin * 100}%`, width: `${(hud.alchemyMinigame.sweetMax - hud.alchemyMinigame.sweetMin) * 100}%` }}
                  />
                  <div
                    className="absolute inset-y-0 w-2 bg-[#fde047] shadow-[0_0_8px_#fde047]"
                    style={{ left: `${hud.alchemyMinigame.heat * 100}%` }}
                  />
                </div>
                <button type="button" onClick={onStrikeAlchemy} className="px-6 py-2 bg-[#f2cb67] hover:bg-[#ffe082] text-[#14110b] font-bold text-xs cursor-pointer">
                  Thu Đan [SPACE]
                </button>
              </div>
            ) : (
              <>
                <div className="text-xs font-mono text-[#d8ccb0] bg-[#111815] border border-[#5e4d2c] p-2.5 flex flex-wrap justify-between gap-2">
                  <span>Huyết Thảo: <strong className="text-[#7ee081]">{hud.inventory.bloodHerbs}</strong></span>
                  <span>Thiên Thảo: <strong className="text-[#fde047]">{hud.inventory.heavenHerbs}</strong></span>
                  <span>Long Châu: <strong className="text-[#fb923c]">{hud.inventory.dragonPearls}</strong></span>
                </div>
                {ALCHEMY_RECIPES.map((r) => {
                  const ok = canCraftRecipe(r.id, hud.inventory);
                  return (
                    <div key={r.id} className="flex items-center justify-between gap-3 p-3 bg-[#111815] border border-[#5e4d2c]">
                      <div>
                        <div className="text-sm font-semibold text-[#f7eed6]">{r.name}</div>
                        <div className="text-xs text-[#b8b09c]">{r.description}</div>
                        <div className="text-[11px] font-mono text-[#fde68a] mt-0.5">
                          Cần: {r.bloodHerbCost ? `${r.bloodHerbCost} Huyết Thảo ` : ''}
                          {r.heavenHerbCost ? `${r.heavenHerbCost} Thiên Thảo ` : ''}
                          {r.dragonPearlCost ? `${r.dragonPearlCost} Long Châu` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!ok}
                        onClick={() => onStartAlchemy(r.id)}
                        className={`px-3.5 py-1.5 text-xs font-bold border whitespace-nowrap ${
                          ok ? 'bg-[#b53425] hover:bg-[#cc3e2d] border-[#e5c16a] text-white cursor-pointer' : 'bg-[#1a221f] border-[#424946] text-[#7c8582] cursor-not-allowed'
                        }`}
                      >
                        Khởi Lò
                      </button>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* CULTIVATION MANUAL, SETTINGS, TRIBULATION PREVIEW & SAVE BACKUP */}
        {modal === 'manual' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono tabular-nums text-xs">
              <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[10px] text-[#b8964e]">Cảnh giới</div><div className="font-sans text-xs font-bold text-[#6be0c2] mt-0.5">{hud.realmName}</div></div>
              <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[10px] text-[#b8964e]">Công kích</div><div className="text-base font-bold text-[#f5d376]">{hud.atk}</div></div>
              <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[10px] text-[#b8964e]">Phòng ngự</div><div className="text-base font-bold text-[#e8dcc0]">{hud.def}</div></div>
              <div className="p-2.5 bg-[#111815] border border-[#5e4d2c]"><div className="font-sans text-[10px] text-[#b8964e]">Hạ yêu</div><div className="text-base font-bold text-[#f87171]">{hud.totalKills}</div></div>
            </div>

            <div className="p-3 bg-[#111815] border border-[#5e4d2c] text-xs text-[#d6cbb3] leading-relaxed flex flex-wrap items-center justify-between gap-2">
              <div className="flex-1 min-w-[200px]">
                <strong className="text-[#fde68a]">Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Tiên Giới</strong>.
                Đứng tại Trận Pháp Thái Cực khi Tu Vi đạt 100%, bấm <strong className="text-[#6be0c2]">[B]</strong> độ kiếp và canh <strong className="text-[#6be0c2]">[SPACE]</strong>!
              </div>
              <button type="button" onClick={onStartBreakthroughOrMeditate} className="px-4 py-2 bg-[#b53425] hover:bg-[#cc3e2d] border border-[#e5c16a] text-xs font-bold text-white cursor-pointer shrink-0">
                {hud.canBreakthrough ? 'Độ Thiên Kiếp [B]' : hud.isMeditating ? 'Dừng Ngồi Thiền' : 'Ngồi Thiền Tụ Khí'}
              </button>
            </div>

            {/* Settings: Graphics, Mobile Controls, FPS */}
            <div className="p-3 bg-[#111815] border border-[#5e4d2c] space-y-2.5">
              <div className="text-xs font-bold text-[#fde68a]">Tối Ưu Đồ Họa 60FPS &amp; Điều Khiển</div>
              <div className="flex flex-wrap gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#b8b09c]">Chất lượng:</span>
                  {(['high', 'smooth'] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onSetGraphicsQuality(q)}
                      className={`px-2.5 py-1 border cursor-pointer ${
                        hud.graphicsQuality === q ? 'bg-[#253b35] border-[#6be0c2] text-white font-bold' : 'bg-[#161e1b] border-[#423b2c] text-[#a7a08f]'
                      }`}
                    >
                      {q === 'high' ? 'Cao Đẹp' : 'Mượt Nhẹ'}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#b8b09c]">Cảm ứng Mobile:</span>
                  {(['auto', 'on', 'off'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onSetMobileMode(m)}
                      className={`px-2 py-1 border cursor-pointer ${
                        hud.mobileMode === m ? 'bg-[#253b35] border-[#fde047] text-[#fde68a] font-bold' : 'bg-[#161e1b] border-[#423b2c] text-[#a7a08f]'
                      }`}
                    >
                      {m === 'auto' ? 'Tự động' : m === 'on' ? 'Luôn bật' : 'Tắt'}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onToggleShowFps}
                  className={`px-2.5 py-1 border cursor-pointer ${
                    hud.showFps ? 'bg-[#1d443d] border-[#6be0c2] text-white font-bold' : 'bg-[#161e1b] border-[#423b2c] text-[#a7a08f]'
                  }`}
                >
                  Hiện FPS: {hud.showFps ? 'BẬT' : 'TẮT'}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="px-2.5 py-1 bg-[#161e1b] border border-[#caa962] text-[#fde68a] flex items-center gap-1 cursor-pointer"
                >
                  <Maximize className="w-3.5 h-3.5" />
                  Toàn Màn Hình
                </button>
                {pwa && pwa.canInstall && (
                  <button
                    type="button"
                    onClick={pwa.onInstall}
                    className="px-2.5 py-1 bg-[#166534] border border-[#4ade80] text-white font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Cài App Về Máy
                  </button>
                )}
              </div>
              {pwa && !pwa.isInstalled && pwa.isIos && !pwa.canInstall && (
                <div className="text-[10.5px] text-[#7dd3fc]">
                  Trên iPhone/iPad: bấm nút Chia Sẻ → “Thêm vào Màn hình chính” để cài ứng dụng.
                </div>
              )}
            </div>

            {/* Tribulation Visual Preview */}
            <div className="p-3 bg-[#111815] border border-[#5e4d2c] space-y-2">
              <div className="text-xs font-bold text-[#d8b4fe]">Xem Trước Hiệu Ứng Thiên Kiếp (Không Tốn Máu)</div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['luyen_khi', 'Luyện Khí'],
                    ['truc_co', 'Trúc Cơ (Lam Đạo)'],
                    ['kim_dan', 'Kim Đan (Cửu Long)'],
                    ['nguyen_anh', 'Nguyên Anh (Ngũ Sắc)'],
                    ['hoa_than', 'Hóa Thần (Thiên Môn)'],
                  ] as const
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onClose();
                      onPreviewTribulation(st);
                    }}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-[#22162e] hover:bg-[#311f42] border border-[#c084fc] text-[#f3e8ff] cursor-pointer"
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Save Backup & Restore (Single + Account 3 Slots & Vault) */}
            <div className="p-3 bg-[#111815] border border-[#5e4d2c] space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-[#7dd3fc]">Sao Lưu &amp; Khôi Phục (v1.0 · Ô #{hud.activeSlot + 1})</div>
                <span className="text-[10px] font-mono text-[#fde68a]">Bảo Khố: {hud.sharedStashCount}/16</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyBase64(false)}
                  className="px-2.5 py-1.5 text-[11px] font-semibold bg-[#1d443d] border border-[#6be0c2] text-[#e8fff9] cursor-pointer flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Mã Ô #{hud.activeSlot + 1}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyBase64(true)}
                  className="px-2.5 py-1.5 text-[11px] font-semibold bg-[#272038] border border-[#c084fc] text-[#e9d5ff] cursor-pointer flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Mã Tài Khoản (3 Ô)
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadJson(false)}
                  className="px-2.5 py-1.5 text-[11px] font-semibold bg-[#1b2b3d] border border-[#38bdf8] text-[#e0f2fe] cursor-pointer flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  .JSON Ô
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadJson(true)}
                  className="px-2.5 py-1.5 text-[11px] font-semibold bg-[#261e36] border border-[#c084fc] text-[#e9d5ff] cursor-pointer flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  .JSON Tài Khoản
                </button>
                <label className="px-2.5 py-1.5 text-[11px] font-semibold bg-[#292114] border border-[#e5c16a] text-[#fde68a] cursor-pointer flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Nạp .JSON</span>
                  <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              <textarea
                rows={2}
                value={saveCode}
                onFocus={() => onInputFocusChange(true)}
                onBlur={() => onInputFocusChange(false)}
                onChange={(e) => setSaveCode(e.target.value)}
                placeholder="Dán mã Base64 hoặc JSON (Save đơn hoặc cả Tài Khoản 3 ô)..."
                className="w-full p-2 text-[11px] font-mono bg-[#0c110f] border border-[#5e4d2c] text-[#e8dcc0] focus:outline-none focus:border-[#fde047]"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#6be0c2]">{saveMsg ?? ''}</span>
                <button
                  type="button"
                  disabled={!saveCode.trim()}
                  onClick={handleImportCode}
                  className="px-3.5 py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white disabled:opacity-40 cursor-pointer"
                >
                  Khôi Phục Từ Mã
                </button>
              </div>
            </div>

            {/* Tài Khoản & Liên Kết */}
            <div className="p-3 bg-[#111815] border border-[#6be0c2]/60 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#6be0c2]">
                <span>Tài Khoản &amp; Bảo Vệ Save</span>
                <span className="font-mono text-[#fde68a]">
                  {authUser && authUser.provider !== 'guest' ? authUser.displayName : 'Chế Độ Khách'}
                </span>
              </div>
              <div className="text-[11px] text-[#cbd5e1]">
                Liên kết Google hoặc Facebook lần đầu nhận <strong className="text-[#fde047]">+300 Linh Thạch &amp; +1 Hộ Kiếp Kim Đan</strong>.
              </div>
              <div className="flex flex-wrap gap-2">
                {(!authUser || authUser.provider === 'guest') && onOpenAuth && (
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="px-3 py-1.5 text-[11px] font-bold bg-[#1d443d] border border-[#6be0c2] text-[#e8fff9] cursor-pointer"
                  >
                    Đăng Nhập / Đăng Ký
                  </button>
                )}
                {onLinkProvider && (
                  <>
                    <button
                      type="button"
                      onClick={() => onLinkProvider('google')}
                      className="px-3 py-1.5 text-[11px] font-bold bg-white text-[#1f2937] border border-[#d1d5db] cursor-pointer"
                    >
                      {authUser?.linkedGoogle ? 'Đã Liên Kết Google ✓' : 'Liên Kết Google'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onLinkProvider('facebook')}
                      className="px-3 py-1.5 text-[11px] font-bold bg-[#1877F2] text-white border border-[#60a5fa] cursor-pointer"
                    >
                      {authUser?.linkedFacebook ? 'Đã Liên Kết FB ✓' : 'Liên Kết Facebook'}
                    </button>
                  </>
                )}
                {authUser && authUser.provider !== 'guest' && onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-3 py-1.5 text-[11px] font-bold bg-[#2a1517] border border-[#f87171] text-[#fecaca] cursor-pointer"
                  >
                    Đăng Xuất
                  </button>
                )}
              </div>
            </div>

            {/* Nhập Giftcode */}
            {onRedeemGiftcode && (
              <div className="p-3 bg-[#111815] border border-[#fde047]/60 space-y-2">
                <div className="text-xs font-bold text-[#fde68a]">Nhập Giftcode Phúc Lợi</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={giftInput}
                    onFocus={() => onInputFocusChange(true)}
                    onBlur={() => onInputFocusChange(false)}
                    onChange={(e) => setGiftInput(e.target.value)}
                    placeholder="VD: NGHICHTHIEN, TANTHU2026..."
                    className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-[#0c110f] border border-[#5e4d2c] text-[#fef3c7] focus:outline-none focus:border-[#fde047]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const res = onRedeemGiftcode(giftInput);
                      setGiftMsg(res.ok ? `Đã gửi quà [${res.title}] vào Hộp Thư!` : res.error || 'Lỗi Giftcode');
                      if (res.ok) setGiftInput('');
                    }}
                    className="px-3 py-1.5 text-xs font-bold bg-[#b53425] border border-[#fde047] text-white cursor-pointer"
                  >
                    Nhận Quà
                  </button>
                </div>
                {giftMsg && <div className="text-[11px] text-[#6be0c2]">{giftMsg}</div>}
              </div>
            )}

            {/* Confirmed Reset */}
            <div className="p-3 bg-[#1a1112] border border-[#7f1d1d] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#fca5a5]">Tạo lại nhân vật mới cho Ô #{hud.activeSlot + 1} (giữ nguyên Rương Bảo Khố)</span>
              {confirmReset ? (
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setConfirmReset(false)} className="px-2.5 py-1 text-xs border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetSave();
                      onClose();
                    }}
                    className="px-3 py-1 text-xs font-bold bg-[#991b1b] border border-[#f87171] text-white cursor-pointer"
                  >
                    Xác Nhận Tạo Lại
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="px-3 py-1 text-xs font-bold bg-[#2a1517] border border-[#7f1d1d] text-[#fca5a5] cursor-pointer"
                >
                  Tạo Lại / Chơi Mới
                </button>
              )}
            </div>
          </div>
        )}

        {/* NOTICE BOARD */}
        {modal === 'notice_board' && (
          <div className="space-y-2.5">
            {QUESTS.map((def) => {
              const qs = hud.quests.find((q) => q.id === def.id);
              if (!qs) return null;
              return (
                <div key={def.id} className="p-3 bg-[#111815] border border-[#5e4d2c] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#f7eed6]">
                      {def.title} <span className="ml-2 text-xs font-mono text-[#e5c16a]">{qs.progress}/{def.targetCount}</span>
                    </div>
                    <div className="text-xs text-[#b8b09c] mt-0.5">{def.description}</div>
                    <div className="text-[11px] font-mono text-[#7dd3fc] mt-1">
                      +{def.rewardTuVi} Tu Vi · +{def.rewardStones} Linh thạch · +{def.rewardPills} Đan
                    </div>
                  </div>
                  <div className="shrink-0">
                    {qs.completed ? (
                      <button type="button" onClick={() => onAcceptOrClaimQuest(def.id)} className="px-3 py-1.5 text-xs font-bold bg-[#f2cb67] text-[#14110b] cursor-pointer">
                        Nhận thưởng
                      </button>
                    ) : qs.accepted ? (
                      <span className="text-xs text-[#d6cbb3]">Đang làm</span>
                    ) : (
                      <button type="button" onClick={() => onAcceptOrClaimQuest(def.id)} className="px-3 py-1.5 text-xs font-semibold bg-[#1d443d] border border-[#6be0c2] text-[#e8fff9] cursor-pointer">
                        Nhận
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* THÁP TRẤN YÊU MODAL (Roguelike Talent Card Picker or Entrance) */}
        {modal === 'tower' && (
          <div className="space-y-4">
            {hud.tower?.active && hud.tower.choosingBuff ? (
              <div className="space-y-3">
                <div className="p-3 bg-[#18141f] border border-[#c084fc] text-center">
                  <div className="text-sm font-bold text-[#fde047]">Vượt Tầng {hud.tower.floor} Thành Công! Chọn 1 Thẻ Thiên Phú</div>
                  <div className="text-xs font-mono text-[#7dd3fc] mt-1">
                    Tích lũy hiện tại: {hud.tower.accumulatedStones} Thạch · {hud.tower.accumulatedTuVi} Tu Vi · {hud.tower.accumulatedEssence} Tiên Nguyên
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {hud.tower.buffChoices.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onPickTowerBuff(b.id)}
                      className="p-3 text-left bg-[#131a18] hover:bg-[#1e2c27] border-2 border-[#c8a252] hover:border-[#fde047] cursor-pointer space-y-1.5"
                    >
                      <div className="text-sm font-bold text-[#fde047] flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-[#6be0c2]" />
                        <span>{b.name}</span>
                      </div>
                      <p className="text-xs text-[#e8dcc0]">{b.desc}</p>
                    </button>
                  ))}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onRetreatTower(true)}
                    className="px-4 py-2 text-xs font-bold bg-[#1d443d] hover:bg-[#285c52] border border-[#6be0c2] text-[#e8fff9] cursor-pointer"
                  >
                    Rút Lui Bảo Toàn 100% Thưởng
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-[#111815] border border-[#c8a252] space-y-3 text-center">
                <div className="text-base font-bold text-[#fde68a]">Tháp Trấn Yêu Cổ Đại (Kỷ Lục: Tầng {hud.towerBestFloor})</div>
                <p className="text-xs text-[#d6cbb3] max-w-md mx-auto">
                  Mỗi tầng hoàn thành chọn 1 trong 3 Thẻ Thiên Phú. Mỗi 5 tầng gặp Boss Trấn Tháp! Rút lui an toàn nhận 100% thưởng, tử trận giữ 50%.
                </p>
                <button
                  type="button"
                  onClick={onEnterTower}
                  className="px-6 py-2 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white cursor-pointer"
                >
                  Bước Vào Tháp Trấn Yêu
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
