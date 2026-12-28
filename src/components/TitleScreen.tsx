import { useEffect, useMemo, useState } from 'react';
import { Moon, Plus, Trash2, UserCircle2, Volume2, VolumeX } from 'lucide-react';
import { Sun } from 'lucide-react';
import { GAME_SUBTITLE, GAME_TITLE, TITLE_BG_DAY, TITLE_BG_NIGHT_CLEAN, TITLE_BG_NIGHT_LOGO } from '../game/data';
import { SECTS } from '../game/SectMeridianData';
import { isCurrentUserGuest } from '../game/saveSlots';
import { AuthUser, SaveSlotSummary, SectPathId } from '../game/types';

interface TitleScreenProps {
  slots: SaveSlotSummary[];
  activeSlot: 0 | 1 | 2;
  onContinueSlot: (slotIndex: 0 | 1 | 2) => void;
  onContinueGuest: () => void;
  hasValidGuestSave: boolean;
  onBeginCreateInSlot: (slotIndex: 0 | 1 | 2, playerName: string) => void;
  onDeleteSlot: (slotIndex: 0 | 1 | 2) => void;
  muted: boolean;
  onToggleMute: () => void;
  onInputFocusChange: (focused: boolean) => void;
  authUser?: AuthUser | null;
  onOpenAuth?: () => void;
  // Optional callback to show sect-select modal
  pendingSectForSlot?: { slotIndex: 0 | 1 | 2; playerName: string; sectPath: SectPathId } | null;
}

export function TitleScreen({
  slots,
  activeSlot,
  onContinueSlot,
  onContinueGuest,
  hasValidGuestSave,
  onBeginCreateInSlot,
  onDeleteSlot,
  muted,
  onToggleMute,
  onInputFocusChange,
  authUser,
  onOpenAuth,
}: TitleScreenProps) {
  const [isNight, setIsNight] = useState<boolean>(() => {
    const h = new Date().getHours();
    return h < 6 || h >= 18;
  });
  const [creatingSlot, setCreatingSlot] = useState<0 | 1 | 2 | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<0 | 1 | 2 | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [showSlotPanel, setShowSlotPanel] = useState(false);

  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        top: `${10 + ((i * 29) % 78)}%`,
        size: i % 3 === 0 ? 4 : 3,
        delay: `${(i * 0.43) % 4}s`,
        dur: `${3.8 + (i % 5) * 0.8}s`,
      })),
    []
  );

  useEffect(() => {
    return () => onInputFocusChange(false);
  }, [onInputFocusChange]);

  const useBakedNightLogo = isNight && GAME_TITLE === 'Nghịch Thiên';
  const nightSrc = GAME_TITLE === 'Nghịch Thiên' ? TITLE_BG_NIGHT_LOGO : TITLE_BG_NIGHT_CLEAN;
  const isGuest = isCurrentUserGuest(authUser);
  const populatedCount = slots.filter((s) => !s.empty && s.hasStarted === true).length;
  const guestContinueSlot =
    isGuest && hasValidGuestSave
      ? (slots[activeSlot] && !slots[activeSlot].empty && slots[activeSlot].hasStarted === true
          ? slots[activeSlot]
          : slots.find((s) => !s.empty && s.hasStarted === true) ?? null)
      : null;
  const canClickGuestContinue = isGuest && hasValidGuestSave;

  const handleConfirmName = () => {
    if (creatingSlot === null) return;
    const cleaned = nameInput.trim().slice(0, 20) || 'Lâm Phong';
    onInputFocusChange(false);
    const target = creatingSlot;
    setCreatingSlot(null);
    onBeginCreateInSlot(target, cleaned);
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-between overflow-hidden bg-[#0b1318]">
      <img
        src={TITLE_BG_DAY}
        alt="Hoàng Hôn Tiên Sơn"
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[800ms] ease-in-out select-none pointer-events-none"
        style={{ opacity: isNight ? 0 : 1, imageRendering: 'pixelated' }}
      />
      <img
        src={nightSrc}
        alt="Đêm Trăng Tiên Sơn"
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[800ms] ease-in-out select-none pointer-events-none"
        style={{ opacity: isNight ? 1 : 0, imageRendering: 'pixelated' }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,10,16,0.28) 0%, rgba(6,10,16,0.06) 38%, rgba(6,10,16,0.22) 72%, rgba(5,9,13,0.82) 100%)',
        }}
      />

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full animate-pulse"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: isNight ? '#bae6fd' : '#fde68a',
              boxShadow: isNight ? '0 0 10px #7dd3fc' : '0 0 10px #f5d376',
              opacity: 0.65,
              animationDelay: p.delay,
              animationDuration: p.dur,
            }}
          />
        ))}
      </div>

      {/* Top Bar */}
      <div className="relative z-20 w-full flex items-center justify-between gap-2 p-4 sm:p-5">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-2.5 py-1 xianxia-panel text-[10.5px] font-mono text-[#fde68a]">
            Nghịch Thiên • v1.0
          </div>
          {onOpenAuth && (
            <button
              type="button"
              data-open-auth="true"
              onClick={onOpenAuth}
              className="px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-bold xianxia-panel border-[#caa962] hover:border-[#fde047] text-[#fef3c7] cursor-pointer transition-colors"
            >
              <UserCircle2 className="w-3.5 h-3.5 text-[#6be0c2]" />
              <span>
                {!isGuest && authUser
                  ? authUser.displayName
                  : 'Đăng Nhập / Đăng Ký'}
              </span>
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsNight((prev) => !prev)}
          className="px-3.5 py-2 flex items-center gap-2 text-xs font-semibold tracking-wide xianxia-panel hover:border-[#fde047] text-[#f7eed6] cursor-pointer transition-colors"
        >
          {isNight ? <Moon className="w-3.5 h-3.5 text-[#7dd3fc]" /> : <Sun className="w-3.5 h-3.5 text-[#fde047]" />}
          <span>{isNight ? 'Đêm Trăng' : 'Hoàng Hôn'}</span>
        </button>
      </div>

      {/* Center Sky Title */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 -mt-20 sm:-mt-28 pointer-events-none">
        {!useBakedNightLogo ? (
          <div className="flex flex-col items-center -translate-x-5 sm:-translate-x-10">
            <div className="relative inline-flex items-center gap-3">
              <h1
                className="text-5xl sm:text-7xl font-bold tracking-wider text-[#fde68a] drop-shadow-[0_6px_22px_rgba(0,0,0,0.92)]"
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', Georgia, serif",
                  textShadow:
                    '0 2px 0 #4d2c07, 0 5px 18px rgba(0,0,0,0.9), 0 0 26px rgba(245,211,118,0.45)',
                }}
              >
                {GAME_TITLE}
              </h1>
              <div className="w-7 h-7 sm:w-9 sm:h-9 border-2 border-[#f8d7b0] bg-[#a8231a] text-[#fff2dc] text-[9px] sm:text-[10px] font-bold flex items-center justify-center leading-none shadow-[0_3px_10px_rgba(0,0,0,0.7)] rotate-3">
                仙道
              </div>
            </div>
            <div
              className="mt-2 px-4 py-0.5 text-[11px] sm:text-xs font-bold tracking-[0.38em] text-[#fff6dc] uppercase"
              style={{
                textShadow:
                  '0 1px 2px rgba(0,0,0,0.95), 0 0 8px rgba(15,10,4,0.88), 0 2px 12px rgba(0,0,0,0.85)',
              }}
            >
              {GAME_SUBTITLE}
            </div>
          </div>
        ) : (
          <div
            className="mt-52 sm:mt-64 px-4 py-1 text-[11px] sm:text-xs font-bold tracking-[0.38em] text-[#e0f2fe] uppercase"
            style={{
              textShadow:
                '0 1px 2px rgba(0,0,0,0.95), 0 0 8px rgba(6,12,24,0.9), 0 2px 12px rgba(0,0,0,0.85)',
            }}
          >
            {GAME_SUBTITLE}
          </div>
        )}
      </div>

      {/* Bottom Action Area */}
      <div className="relative z-20 w-full flex flex-col items-center pb-6 sm:pb-8 px-4">
        {creatingSlot !== null ? (
          <div className="xianxia-panel w-full max-w-sm p-5 text-center space-y-3 border border-[#e5c16a]">
            <h2
              className="text-xl font-bold text-[#fde68a]"
              style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}
            >
              Đặt Đạo Hiệu · Ô Lưu #{creatingSlot + 1}
            </h2>
            {!slots[creatingSlot]?.empty && (
              <p className="text-[11px] text-[#fca5a5] bg-[#2c1518]/90 border border-[#7f1d1d] px-2.5 py-1.5">
                Cảnh báo: Sẽ ghi đè nhân vật <strong>{slots[creatingSlot].playerName}</strong> ({slots[creatingSlot].realmName}).
              </p>
            )}
            <input
              type="text"
              autoFocus
              maxLength={20}
              value={nameInput}
              onFocus={() => onInputFocusChange(true)}
              onBlur={() => onInputFocusChange(false)}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleConfirmName();
                if (e.key === 'Escape') {
                  onInputFocusChange(false);
                  setCreatingSlot(null);
                }
              }}
              placeholder="Ví dụ: Diệp Thanh Phong..."
              className="w-full px-3 py-2 bg-[#0f1614] border border-[#caa962] text-sm text-[#f7eed6] focus:outline-none focus:border-[#fde047]"
            />
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onInputFocusChange(false);
                  setCreatingSlot(null);
                }}
                className="flex-1 py-2 text-xs font-semibold border border-[#7c6638] text-[#e8dcc0] hover:border-[#e5c16a] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                data-confirm-new="true"
                onClick={handleConfirmName}
                className="flex-1 py-2 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-[#fff7e2] cursor-pointer"
              >
                Chọn Môn Phái →
              </button>
            </div>
          </div>
        ) : showSlotPanel ? (
          <div className="xianxia-panel w-full max-w-3xl p-4 space-y-3 border border-[#e5c16a]">
            <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
              <span className="text-sm font-bold text-[#fde68a]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
                3 Đạo Lộ Lưu Trữ (Dùng chung Rương Bảo Khố)
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteSlot(null);
                  setShowSlotPanel(false);
                }}
                className="px-2.5 py-1 text-[11px] border border-[#7c6638] text-[#e8dcc0] hover:border-[#fde047] cursor-pointer"
              >
                Thu Gọn
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {slots.map((slot) => {
                const sect = SECTS[slot.sectPath];
                const confirmingDel = confirmDeleteSlot === slot.slotIndex;
                return (
                  <div
                    key={slot.slotIndex}
                    className={`p-3 border bg-[#101714] flex flex-col justify-between gap-2.5 ${
                      !slot.empty && slot.slotIndex === activeSlot ? 'border-[#fde047]' : 'border-[#5e4d2c]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#b8964e]">
                        <span>Ô #{slot.slotIndex + 1}</span>
                        {!slot.empty && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold border" style={{ color: sect.primaryColor, borderColor: sect.primaryColor }}>
                            {sect.shortName}
                          </span>
                        )}
                      </div>
                      {slot.empty ? (
                        <div className="py-3 text-center text-xs text-[#9ca3af] italic">Chưa có tu sĩ</div>
                      ) : (
                        <>
                          <div className="text-sm font-bold text-[#f7eed6] truncate">{slot.playerName}</div>
                          <div className="text-[11px] text-[#6be0c2]">{slot.realmName}</div>
                          <div className="text-[10px] font-mono text-[#d6cbb3]">
                            {slot.spiritStones} Thạch · {slot.totalKills} Trảm
                          </div>
                        </>
                      )}
                    </div>

                    {confirmingDel ? (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlot(null)}
                          className="flex-1 py-1 text-[10.5px] border border-[#7c6638] text-[#e8dcc0] cursor-pointer"
                        >
                          Giữ
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSlot(slot.slotIndex);
                            setConfirmDeleteSlot(null);
                          }}
                          className="flex-1 py-1 text-[10.5px] font-bold bg-[#991b1b] border border-[#f87171] text-white cursor-pointer"
                        >
                          Xác Nhận Xóa
                        </button>
                      </div>
                    ) : slot.empty ? (
                      <button
                        type="button"
                        onClick={() => {
                          setNameInput('');
                          setCreatingSlot(slot.slotIndex);
                        }}
                        className="w-full py-1.5 text-xs font-bold bg-[#1d443d] hover:bg-[#275c52] border border-[#6be0c2] text-[#e8fff9] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tạo Nhân Vật
                      </button>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => onContinueSlot(slot.slotIndex)}
                          className="flex-1 py-1.5 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white cursor-pointer"
                        >
                          Tiếp Tục
                        </button>
                        <button
                          type="button"
                          aria-label={`Xóa ô ${slot.slotIndex + 1}`}
                          onClick={() => setConfirmDeleteSlot(slot.slotIndex)}
                          className="px-2 py-1.5 border border-[#7f1d1d] bg-[#2a1517] text-[#fca5a5] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
            {isGuest ? (
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  data-start={canClickGuestContinue ? 'true' : undefined}
                  data-testid="continue-guest-btn"
                  disabled={!canClickGuestContinue}
                  aria-disabled={!canClickGuestContinue}
                  onClick={() => {
                    if (!canClickGuestContinue) return;
                    onContinueGuest();
                  }}
                  className={`min-w-[235px] px-7 py-3 text-center border transition-all ${
                    canClickGuestContinue
                      ? 'bg-[#b53425] hover:bg-[#cc3e2d] active:scale-[0.98] border-[#f5d376] shadow-[0_8px_26px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,240,185,0.38)] cursor-pointer text-[#fff7e2]'
                      : 'bg-[#1a1f1e]/85 border-[#5a5446] text-[#d6d3cb] opacity-45 cursor-not-allowed pointer-events-none'
                  }`}
                >
                  <div className="text-sm sm:text-base font-bold tracking-wide">
                    Tiếp Tục Chơi
                  </div>
                  <div className="text-[10.5px] font-mono text-[#fde68a] mt-0.5">
                    {canClickGuestContinue && guestContinueSlot
                      ? `${guestContinueSlot.playerName} · ${guestContinueSlot.realmName} · ${SECTS[guestContinueSlot.sectPath].shortName}`
                      : 'Tài Khoản Khách'}
                  </div>
                </button>
                {!canClickGuestContinue && (
                  <p
                    data-testid="continue-disabled-hint"
                    className="mt-1 text-[10.5px] text-neutral-400 text-center max-w-[250px] leading-snug"
                  >
                    (Chưa có dữ liệu — Chỉ dành cho Tài Khoản Khách đã chơi)
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                data-start="true"
                data-testid="account-enter-btn"
                onClick={() => setShowSlotPanel(true)}
                className="min-w-[255px] px-7 py-3 text-center bg-[#1d443d] hover:bg-[#275c52] active:scale-[0.98] border border-[#6be0c2] shadow-[0_8px_26px_rgba(0,0,0,0.7)] transition-all cursor-pointer"
              >
                <div className="text-sm sm:text-base font-bold tracking-wide text-[#e8fff9]">
                  Vào Game (Chọn Ô Lưu Tài Khoản)
                </div>
                <div className="text-[10.5px] font-mono text-[#a7f3d0] mt-0.5">
                  {authUser?.displayName} · {populatedCount}/3 Ô Lưu
                </div>
              </button>
            )}
            <button
              type="button"
              data-start={isGuest && !canClickGuestContinue ? 'true' : undefined}
              onClick={() => {
                const emptyIdx = slots.findIndex((s) => s.empty);
                setNameInput('');
                setCreatingSlot((emptyIdx >= 0 ? emptyIdx : activeSlot) as 0 | 1 | 2);
              }}
              className={`min-w-[235px] px-7 py-3 text-center border transition-all active:scale-[0.98] cursor-pointer ${
                isGuest && !canClickGuestContinue
                  ? 'bg-[#b53425] hover:bg-[#cc3e2d] border-[#f5d376] text-[#fff7e2] shadow-[0_8px_26px_rgba(0,0,0,0.7)]'
                  : 'bg-[#15201d]/92 hover:bg-[#1f302b] border-[#caa962] text-[#f5ebd6]'
              }`}
            >
              <div className="text-sm sm:text-base font-bold tracking-wide">Khởi Đầu Hành Trình</div>
              <div className="text-[10.5px] text-[#e5d8b8]/85 mt-0.5">
                {canClickGuestContinue || !isGuest
                  ? 'Tạo đạo hiệu & chọn 1 trong 5 Môn Phái'
                  : 'Đặt tên & nhập môn tu tiên'}
              </div>
            </button>
            <button
              type="button"
              data-open-slots="true"
              onClick={() => setShowSlotPanel(true)}
              className="px-5 py-3 bg-[#121916]/92 hover:bg-[#1d2b26] border border-[#caa962] text-[#fde68a] text-xs font-bold cursor-pointer"
            >
              3 Ô Lưu ({populatedCount}/3)
            </button>
          </div>
        )}

        <p className="mt-3.5 text-[10.5px] sm:text-xs tracking-wide text-[#e8dcc0] xianxia-stroke-text text-center max-w-4xl">
          WASD Di chuyển · 1–4 Kỹ năng · X Môn Phái · O Tổ Đội · N Trận Pháp · Y Phù Lục · Z Auto · P Chụp Ảnh · Esc Tạm Dừng · F1 Hướng Dẫn
        </p>
        <div className="mt-1 text-[10px] font-mono text-[#cbb894]/90 xianxia-stroke-text">
          Nghịch Thiên • v1.0
        </div>

        <button
          type="button"
          aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          onClick={onToggleMute}
          className="fixed bottom-4 right-4 w-9 h-9 xianxia-panel flex items-center justify-center text-[#f3ead2] hover:text-[#fde047] cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

