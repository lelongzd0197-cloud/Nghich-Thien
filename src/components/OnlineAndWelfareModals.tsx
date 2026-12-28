import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Gift,
  LogOut,
  Mail,
  MessageSquare,
  Send,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { CHECKIN_REWARDS, GIFTCODES } from '../data/giftcodes';
import { isFirebaseConfigured } from '../config/firebaseConfig';
import {
  loginWithEmail,
  loginWithProvider,
  makeGuestUser,
  registerWithEmail,
} from '../game/authService';
import {
  getGuildLevelBuffPct,
  GUILD_EMBLEMS,
  guildService,
} from '../game/guildService';
import { GEMS, RARITIES } from '../game/LootSystem';
import { SECTS } from '../game/SectMeridianData';
import { socialService } from '../game/socialService';
import {
  AuthUser,
  ChatChannelId,
  ChatMessage,
  CoopGiftOffer,
  CoopMember,
  EquipItem,
  GemKind,
  HudSnapshot,
  LeaderboardEntry,
  MailItem,
  PillKind,
} from '../game/types';

function GoogleGIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.82-.07-1.64-.22-2.43H12v4.61h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.8Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.87-3c-1.07.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.25v3.12A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.25 14.26a7.2 7.2 0 0 1 0-4.52V6.62H1.25a12 12 0 0 0 0 10.76l4-3.12Z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.25 6.62l4 3.12C6.2 6.89 8.86 4.77 12 4.77Z" />
    </svg>
  );
}

// 1) AUTH MODAL (Login / Register / Google / Facebook / Guest)
export function AuthModal({
  authUser,
  onSuccess,
  onLogout,
  onInputFocusChange,
  onClose,
}: {
  authUser: AuthUser | null;
  onSuccess: (user: AuthUser, firstTimeLinkReward?: boolean) => void;
  onLogout: () => void;
  onInputFocusChange: (focused: boolean) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => onInputFocusChange(false), [onInputFocusChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (tab === 'login') {
        const res = await loginWithEmail(email, password);
        if (!res.ok) setError(res.error);
        else {
          onInputFocusChange(false);
          onSuccess(res.user);
        }
      } else {
        const res = await registerWithEmail(name, email, password);
        if (!res.ok) setError(res.error);
        else {
          onInputFocusChange(false);
          onSuccess(res.user);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleProvider = async (prov: 'google' | 'facebook') => {
    setError(null);
    setBusy(true);
    try {
      const res = await loginWithProvider(prov, email || undefined);
      if (!res.ok) setError(res.error);
      else {
        onInputFocusChange(false);
        onSuccess(res.user, !authUser?.linkRewardClaimed);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 sm:p-5" role="dialog" aria-label="Tài Khoản Tu Tiên">
      <div className="xianxia-panel w-full max-w-md p-5 space-y-4 border-2 border-[#e5c16a]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <div>
            <h2 className="text-xl font-bold text-[#fde68a]" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
              Tài Khoản Nghịch Thiên
            </h2>
            <p className="text-[11px] text-[#cbd5e1]">
              {isFirebaseConfigured()
                ? 'Đã kết nối máy chủ Firebase (đồng bộ đám mây)'
                : 'Chế độ Demo Cục Bộ (mã hóa SHA-256 trên máy)'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {authUser && authUser.provider !== 'guest' && (
          <div className="p-2.5 bg-[#122621] border border-[#6be0c2] flex items-center justify-between text-xs">
            <div>
              <div className="font-bold text-[#6be0c2]">{authUser.displayName}</div>
              <div className="text-[10.5px] text-[#cbd5e1]">{authUser.email || authUser.provider}</div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="px-2.5 py-1 bg-[#2a1517] border border-[#f87171] text-[#fecaca] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đăng Xuất
            </button>
          </div>
        )}

        <div className="flex gap-2">
          {(['login', 'register'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t);
                setError(null);
              }}
              className={`flex-1 py-1.5 text-xs font-bold border cursor-pointer ${
                tab === t ? 'bg-[#253b35] border-[#fde047] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
              }`}
            >
              {t === 'login' ? 'Đăng Nhập' : 'Đăng Ký'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5">
          {tab === 'register' && (
            <input
              type="text"
              value={name}
              onFocus={() => onInputFocusChange(true)}
              onBlur={() => onInputFocusChange(false)}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tên hiển thị (VD: Tiêu Viêm)"
              className="w-full px-3 py-2 text-xs bg-[#0f1614] border border-[#caa962] text-[#f7eed6] focus:outline-none focus:border-[#fde047]"
            />
          )}
          <input
            type="text"
            value={email}
            onFocus={() => onInputFocusChange(true)}
            onBlur={() => onInputFocusChange(false)}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email hoặc tên đăng nhập"
            className="w-full px-3 py-2 text-xs bg-[#0f1614] border border-[#caa962] text-[#f7eed6] focus:outline-none focus:border-[#fde047]"
          />
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              value={password}
              onFocus={() => onInputFocusChange(true)}
              onBlur={() => onInputFocusChange(false)}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu (tối thiểu 6 ký tự)"
              className="w-full px-3 py-2 pr-9 text-xs bg-[#0f1614] border border-[#caa962] text-[#f7eed6] focus:outline-none focus:border-[#fde047]"
            />
            <button
              type="button"
              onClick={() => setShowPw((p) => !p)}
              aria-label="Hiện/ẩn mật khẩu"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#cbd5e1] cursor-pointer"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && <div className="text-[11px] text-[#fca5a5] bg-[#2a1517] border border-[#7f1d1d] px-2.5 py-1.5">{error}</div>}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2 text-xs font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-white cursor-pointer disabled:opacity-50"
          >
            {tab === 'login' ? 'Đăng Nhập' : 'Tạo Tài Khoản'}
          </button>
        </form>

        <div className="space-y-2 pt-1 border-t border-[#caa962]/25">
          <div className="text-center text-[10.5px] text-[#fde68a]">
            Liên kết Google / Facebook lần đầu nhận <strong>+300 Linh Thạch &amp; +1 Hộ Kiếp Kim Đan</strong>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleProvider('google')}
            className="w-full py-2 px-3 bg-white hover:bg-gray-100 text-[#1f2937] text-xs font-bold border border-[#d1d5db] flex items-center justify-center gap-2 cursor-pointer"
          >
            <GoogleGIcon />
            <span>Tiếp tục với Google</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleProvider('facebook')}
            className="w-full py-2 px-3 bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-bold border border-[#60a5fa] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="font-black text-sm leading-none">f</span>
            <span>Tiếp tục với Facebook</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onInputFocusChange(false);
              onSuccess(makeGuestUser());
            }}
            className="w-full py-1.5 text-[11px] font-semibold bg-[#121916] hover:bg-[#1d2823] border border-[#5e4d2c] text-[#e8dcc0] cursor-pointer"
          >
            Chơi Ngay Với Tư Cách Khách
          </button>
        </div>
      </div>
    </div>
  );
}

// 2) WORLD CHAT DOCK (Bottom-Left Collapsible Panel: Thế Giới / Tổ Đội / Bang Hội)
export function WorldChatDock({
  hud,
  onInputFocusChange,
  onSendShowOff,
}: {
  hud: HudSnapshot;
  onInputFocusChange: (focused: boolean) => void;
  onSendShowOff: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<ChatChannelId>('world');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => socialService.onMessages(setMessages), []);
  useEffect(() => {
    if (!open) onInputFocusChange(false);
  }, [open, onInputFocusChange]);

  const filtered = useMemo(
    () => messages.filter((m) => m.channel === channel).slice(-25),
    [messages, channel]
  );

  const handleSend = async () => {
    setErr(null);
    const res = await socialService.sendMessage({
      channel,
      uid: hud.authUser?.uid ?? 'guest',
      senderName: hud.playerName,
      sectPath: hud.sectPath,
      realmLabel: hud.realmName,
      guildTag: hud.guildName ?? undefined,
      text: draft,
    });
    if (!res.ok) setErr(res.error);
    else setDraft('');
  };

  if (hud.phase !== 'playing' || hud.photoMode) return null;

  return (
    <div className="fixed bottom-16 sm:bottom-3 left-3 z-25 pointer-events-auto">
      {!open ? (
        <button
          type="button"
          data-open-chat="true"
          onClick={() => setOpen(true)}
          className="px-2.5 py-1.5 xianxia-panel border-[#caa962] hover:border-[#fde047] text-[11px] font-bold text-[#fde68a] flex items-center gap-1.5 cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#6be0c2]" />
          <span>Trò Chuyện</span>
        </button>
      ) : (
        <div className="w-[min(340px,92vw)] xianxia-panel border border-[#caa962] flex flex-col">
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-[#caa962]/30">
            <div className="flex gap-1">
              {(
                [
                  ['world', 'Thế Giới'],
                  ['party', 'Tổ Đội'],
                  ['guild', 'Bang Hội'],
                ] as const
              ).map(([cid, lbl]) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setChannel(cid)}
                  className={`px-2 py-0.5 text-[10px] font-bold border cursor-pointer ${
                    channel === cid
                      ? cid === 'guild'
                        ? 'bg-[#3b2f0e] border-[#fde047] text-[#fde047]'
                        : 'bg-[#1d443d] border-[#6be0c2] text-[#e8fff9]'
                      : 'bg-[#111815] border-[#423b2c] text-[#9ca3af]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setOpen(false)} className="text-[#cbd5e1] hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-36 overflow-y-auto p-2 space-y-1.5 text-[11px] bg-[#0b100e]/90">
            {filtered.length === 0 ? (
              <div className="text-[#6b7280] italic text-center py-6">Chưa có tin nhắn ở kênh này.</div>
            ) : (
              filtered.map((m) => (
                <div key={m.id} className={`leading-snug ${m.isHighlight ? 'text-[#fde047]' : 'text-[#e8dcc0]'}`}>
                  <span
                    className="font-bold mr-1"
                    style={{ color: channel === 'guild' ? '#fde047' : SECTS[m.sectPath]?.primaryColor || '#6be0c2' }}
                  >
                    {m.guildTag ? `[${m.guildTag}] ` : ''}
                    {m.senderName}:
                  </span>
                  <span>{m.text}</span>
                </div>
              ))
            )}
          </div>

          {err && <div className="px-2 py-0.5 text-[10px] text-[#fca5a5] bg-[#2a1517]">{err}</div>}

          <div className="p-1.5 flex items-center gap-1 border-t border-[#caa962]/25">
            <input
              type="text"
              data-chat-input="true"
              value={draft}
              onFocus={() => onInputFocusChange(true)}
              onBlur={() => onInputFocusChange(false)}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleSend();
                if (e.key === 'Escape') {
                  onInputFocusChange(false);
                  setOpen(false);
                }
              }}
              placeholder="Nhập tin nhắn..."
              className="flex-1 min-w-0 px-2 py-1 text-[11px] bg-[#0c110f] border border-[#5e4d2c] text-[#fef3c7] focus:outline-none focus:border-[#fde047]"
            />
            <button
              type="button"
              onClick={onSendShowOff}
              title="Khoe Chiến Tích"
              className="px-1.5 py-1 bg-[#292114] border border-[#fde047] text-[#fde047] text-[10px] font-bold cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-chat-send="true"
              onClick={() => void handleSend()}
              className="px-2 py-1 bg-[#1d443d] border border-[#6be0c2] text-white cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 3) TOP 20 LEADERBOARD MODAL (3 tabs: Cảnh Giới / Tháp Trấn Yêu / Boss Rush)
export function LeaderboardModal({
  selfEntry,
  onClose,
}: {
  selfEntry: LeaderboardEntry;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'realm' | 'tower' | 'boss_rush'>('realm');
  const { entries: sorted, selfRank } = useMemo(
    () => socialService.getLeaderboard(tab, selfEntry),
    [tab, selfEntry]
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5" role="dialog" aria-label="Bảng Xếp Hạng Top 20">
      <div className="xianxia-panel w-full max-w-2xl max-h-[88vh] flex flex-col p-4 sm:p-5 space-y-3 border-2 border-[#fde047]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            <Trophy className="w-5 h-5 text-[#facc15]" />
            Thiên Kiêu Bảng · Top 20
          </h2>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2">
          {(
            [
              ['realm', 'Cảnh Giới'],
              ['tower', 'Tháp Trấn Yêu'],
              ['boss_rush', 'Boss Rush'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                tab === id ? 'bg-[#253b35] border-[#fde047] text-[#fde68a]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {sorted.map((e, i) => {
            const rank = i + 1;
            const border =
              rank === 1 ? 'border-[#fde047] bg-[#2a220d]' : rank === 2 ? 'border-[#e2e8f0] bg-[#1e242c]' : rank === 3 ? 'border-[#d97706] bg-[#24180d]' : 'border-[#423b2c] bg-[#111815]';
            const isSelf = e.uid === selfEntry.uid && e.name === selfEntry.name;
            return (
              <div key={`${e.uid}_${i}`} className={`p-2 border flex items-center justify-between gap-2 text-xs ${border} ${isSelf ? 'ring-1 ring-[#6be0c2]' : ''}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 text-center font-mono font-black text-[#fde047]">#{rank}</span>
                  <div className="min-w-0">
                    <div className="font-bold text-[#fef3c7] truncate">
                      {e.guildTag ? <span className="text-[#fbbf24] mr-1">[{e.guildTag}]</span> : null}
                      {e.name} {isSelf && <span className="text-[#6be0c2] text-[10px]">(Bạn)</span>}
                    </div>
                    <div className="text-[10px] text-[#b8b09c]">
                      {SECTS[e.sectPath]?.shortName} · {e.realmName}
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono text-[11px] text-[#6be0c2] shrink-0">
                  {tab === 'realm' && `LC ${e.powerScore}`}
                  {tab === 'tower' && `Tầng ${e.towerBestFloor}`}
                  {tab === 'boss_rush' && (e.bossRushBestSec > 0 ? `${e.bossRushBestSec}s` : '—')}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-2.5 bg-[#122621] border border-[#6be0c2] flex items-center justify-between text-xs">
          <span className="font-bold text-[#e8fff9]">Hạng của bạn: {selfRank > 0 ? `#${selfRank}` : 'Ngoài Top 20'}</span>
          <span className="font-mono text-[#fde68a]">LC {selfEntry.powerScore} · Tháp {selfEntry.towerBestFloor}</span>
        </div>
      </div>
    </div>
  );
}

// 4) CO-OP PARTY MODAL (4-player room NT-XXXX, invite link, join)
export function CoopPartyModal({
  hud,
  initialJoinCode,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onInputFocusChange,
  onClose,
}: {
  hud: HudSnapshot;
  initialJoinCode?: string;
  onCreateRoom: () => string;
  onJoinRoom: (code: string) => { ok: boolean; error?: string };
  onLeaveRoom: () => void;
  onInputFocusChange: (focused: boolean) => void;
  onClose: () => void;
}) {
  const [joinCode, setJoinCode] = useState(initialJoinCode || '');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => () => onInputFocusChange(false), [onInputFocusChange]);

  const inviteUrl = hud.coopRoomCode
    ? `${window.location.origin}${window.location.pathname}?room=${hud.coopRoomCode}`
    : '';

  const copyText = (txt: string, label: string) => {
    void navigator.clipboard?.writeText(txt);
    setMsg(`Đã sao chép ${label}!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-label="Tổ Đội Co-op">
      <div className="xianxia-panel w-full max-w-lg p-5 space-y-4 border-2 border-[#6be0c2]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <h2 className="text-xl font-bold text-[#6be0c2] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            <Users className="w-5 h-5" />
            Tổ Đội Co-op (Tối đa 4 người)
          </h2>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {hud.coopRoomCode ? (
          <div className="space-y-3">
            <div className="p-3 bg-[#102420] border border-[#6be0c2] flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10.5px] text-[#cbd5e1]">Mã Phòng Hiện Tại</div>
                <div className="text-xl font-mono font-black text-[#fde047]">{hud.coopRoomCode}</div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => copyText(hud.coopRoomCode!, 'mã phòng')}
                  className="px-2.5 py-1.5 text-[11px] font-bold bg-[#1d443d] border border-[#6be0c2] text-white flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Mã
                </button>
                <button
                  type="button"
                  onClick={() => copyText(inviteUrl, 'link mời')}
                  className="px-2.5 py-1.5 text-[11px] font-bold bg-[#292114] border border-[#fde047] text-[#fde68a] flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Link ?room=
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {hud.coopMembers.map((m) => (
                <div key={m.uid} className="p-2 bg-[#111815] border border-[#423b2c] flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-[#fef3c7]">{m.name}</span>
                    {m.isLeader && <span className="ml-1.5 text-[10px] text-[#fde047]">[Đội Trưởng]</span>}
                    {m.isAi && <span className="ml-1.5 text-[10px] text-[#7dd3fc]">[Đạo Hữu AI]</span>}
                  </div>
                  <span className="text-[11px] text-[#6be0c2]">{m.realmLabel}</span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-[#d6cbb3]">
              Mẹo: Nhấn vào tên đồng đội trong khung Tổ Đội bên trái HUD để <strong>Đến chỗ người này</strong>, <strong>Tặng Vật Phẩm</strong> hoặc <strong>Khiêu Chiến Tỷ Thí 1vs1</strong>!
            </div>

            <button
              type="button"
              onClick={onLeaveRoom}
              className="w-full py-2 text-xs font-bold bg-[#2a1517] border border-[#f87171] text-[#fecaca] cursor-pointer"
            >
              Rời Phòng Tổ Đội
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              data-create-coop="true"
              onClick={() => {
                const code = onCreateRoom();
                setMsg(`Đã tạo phòng ${code}!`);
              }}
              className="w-full py-2.5 text-sm font-bold bg-[#1d443d] hover:bg-[#275c52] border-2 border-[#6be0c2] text-[#e8fff9] cursor-pointer"
            >
              Lập Phòng Tổ Đội Mới (Mã NT-XXXX)
            </button>

            <div className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onFocus={() => onInputFocusChange(true)}
                onBlur={() => onInputFocusChange(false)}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Nhập mã phòng (VD: NT-4821)..."
                className="flex-1 px-3 py-2 text-xs font-mono bg-[#0c110f] border border-[#caa962] text-[#fef3c7] focus:outline-none focus:border-[#fde047]"
              />
              <button
                type="button"
                onClick={() => {
                  const res = onJoinRoom(joinCode);
                  if (!res.ok) setMsg(res.error || 'Không vào được phòng.');
                }}
                className="px-4 py-2 text-xs font-bold bg-[#b53425] border border-[#fde047] text-white cursor-pointer"
              >
                Vào Phòng
              </button>
            </div>
          </div>
        )}

        {msg && <div className="text-[11px] text-[#fde047] text-center">{msg}</div>}
      </div>
    </div>
  );
}

// 5) GIFT PICKER MODAL (Send stones, pet egg, pills, gems, or gear to party member)
export function GiftPickerModal({
  hud,
  target,
  onSendGift,
  onClose,
}: {
  hud: HudSnapshot;
  target: CoopMember;
  onSendGift: (payload: {
    kind: CoopGiftOffer['kind'];
    label: string;
    qty: number;
    equipItem?: EquipItem;
    gemKind?: GemKind;
    pillKind?: PillKind;
  }) => { ok: boolean; error?: string };
  onClose: () => void;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const send = (p: Parameters<typeof onSendGift>[0]) => {
    const res = onSendGift(p);
    if (!res.ok) setMsg(res.error || 'Không thể gửi quà.');
    else onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-label="Tặng Vật Phẩm">
      <div className="xianxia-panel w-full max-w-md p-5 space-y-3 border-2 border-[#fde047]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <h2 className="text-lg font-bold text-[#fde68a]">Tặng Quà Cho {target.name}</h2>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            disabled={hud.inventory.spiritStones < 100}
            onClick={() => send({ kind: 'stones', label: '100 Linh Thạch', qty: 100 })}
            className="p-2.5 bg-[#121916] border border-[#7dd3fc] text-[#e0f2fe] font-bold cursor-pointer disabled:opacity-40"
          >
            100 Linh Thạch ({hud.inventory.spiritStones})
          </button>
          <button
            type="button"
            disabled={hud.inventory.healPills < 1}
            onClick={() => send({ kind: 'heal_pill', label: '1 Hồi Nguyên Đan', qty: 1 })}
            className="p-2.5 bg-[#121916] border border-[#4ade80] text-[#dcfce7] font-bold cursor-pointer disabled:opacity-40"
          >
            1 Hồi Nguyên Đan ({hud.inventory.healPills})
          </button>
          <button
            type="button"
            disabled={hud.inventory.petEggs < 1}
            onClick={() => send({ kind: 'pet_egg', label: '1 Trứng Linh Thú', qty: 1 })}
            className="p-2.5 bg-[#121916] border border-[#fbbf24] text-[#fef3c7] font-bold cursor-pointer disabled:opacity-40"
          >
            1 Trứng Linh Thú ({hud.inventory.petEggs})
          </button>
          <button
            type="button"
            disabled={(hud.inventory.gems.hoa ?? 0) < 1}
            onClick={() => send({ kind: 'gem', gemKind: 'hoa', label: `1 Ngọc ${GEMS.hoa.name}`, qty: 1 })}
            className="p-2.5 bg-[#121916] border border-[#f87171] text-[#fee2e2] font-bold cursor-pointer disabled:opacity-40"
          >
            1 Ngọc Hỏa ({hud.inventory.gems.hoa ?? 0})
          </button>
        </div>

        {hud.bagGear.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-[#fde68a]">Hoặc tặng trang bị trong Túi:</div>
            <div className="max-h-36 overflow-y-auto space-y-1">
              {hud.bagGear.slice(0, 8).map((eq) => (
                <button
                  key={eq.uid}
                  type="button"
                  onClick={() => send({ kind: 'equip', equipItem: eq, label: eq.name, qty: 1 })}
                  className="w-full p-2 bg-[#111815] hover:bg-[#1e2c26] border border-[#423b2c] text-left flex justify-between text-xs cursor-pointer"
                >
                  <span style={{ color: RARITIES[eq.rarity].color }} className="font-bold truncate">{eq.name}</span>
                  <span className="text-[10px] text-[#6be0c2] shrink-0">Tặng →</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {msg && <div className="text-[11px] text-[#fca5a5]">{msg}</div>}
      </div>
    </div>
  );
}

// 6) GUILD MODAL (Create 300 Thạch / Join / Donate / Shop / Boss Huyền Vũ)
export function GuildModal({
  hud,
  onCreateGuild,
  onJoinGuild,
  onLeaveGuild,
  onDonate,
  onBuyShopItem,
  onEnterBoss,
  onClaimBossChest,
  onInputFocusChange,
  onClose,
}: {
  hud: HudSnapshot;
  onCreateGuild: (name: string, emblem: number, slogan: string) => { ok: boolean; error?: string };
  onJoinGuild: (codeOrId: string) => { ok: boolean; error?: string };
  onLeaveGuild: () => void;
  onDonate: (kind: 'stones' | 'herbs') => { ok: boolean; error?: string };
  onBuyShopItem: (itemId: 'guard_pill' | 'pet_egg' | 'tay_dao_lenh' | 'gem') => { ok: boolean; error?: string };
  onEnterBoss: () => { ok: boolean; error?: string };
  onClaimBossChest: () => { ok: boolean; error?: string };
  onInputFocusChange: (focused: boolean) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'info' | 'boss' | 'shop'>('info');
  const [gName, setGName] = useState('');
  const [gSlogan, setGSlogan] = useState('');
  const [gEmblem, setGEmblem] = useState(0);
  const [joinCode, setJoinCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => () => onInputFocusChange(false), [onInputFocusChange]);

  const guild = guildService.getGuildById(hud.guildId);
  const openGuilds = guildService.listOpenGuilds();
  const buffPct = guild ? getGuildLevelBuffPct(guild.level) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 sm:p-5" role="dialog" aria-label="Bang Hội">
      <div className="xianxia-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-5 space-y-4 border-2 border-[#facc15]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            <Shield className="w-5 h-5 text-[#facc15]" />
            {guild ? `Bang Hội [${guild.name}] · Cấp ${guild.level}` : 'Bang Hội Giang Hồ'}
          </h2>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {!guild ? (
          <div className="space-y-4">
            <div className="p-3.5 bg-[#101714] border border-[#fde047] space-y-2.5">
              <div className="text-sm font-bold text-[#fde68a]">Thành Lập Bang Hội Mới (300 Linh Thạch)</div>
              <input
                type="text"
                value={gName}
                onFocus={() => onInputFocusChange(true)}
                onBlur={() => onInputFocusChange(false)}
                onChange={(e) => setGName(e.target.value)}
                placeholder="Tên Bang Hội (VD: Tiêu Dao Minh)"
                className="w-full px-3 py-1.5 text-xs bg-[#0c110f] border border-[#5e4d2c] text-[#fef3c7]"
              />
              <input
                type="text"
                value={gSlogan}
                onFocus={() => onInputFocusChange(true)}
                onBlur={() => onInputFocusChange(false)}
                onChange={(e) => setGSlogan(e.target.value)}
                placeholder="Khẩu hiệu bang..."
                className="w-full px-3 py-1.5 text-xs bg-[#0c110f] border border-[#5e4d2c] text-[#fef3c7]"
              />
              <div className="flex flex-wrap gap-1.5">
                {GUILD_EMBLEMS.map((em, idx) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setGEmblem(idx)}
                    className={`px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
                      gEmblem === idx ? 'bg-[#3b2f0e] border-[#fde047] text-[#fde047]' : 'bg-[#121916] border-[#423b2c] text-[#cbd5e1]'
                    }`}
                  >
                    Ấn {em}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = onCreateGuild(gName || 'Tiêu Dao Minh', gEmblem, gSlogan);
                  setMsg(res.ok ? 'Thành lập bang hội thành công!' : res.error || 'Lỗi lập bang.');
                  setTick((x) => x + 1);
                }}
                className="w-full py-2 text-xs font-bold bg-[#b53425] border border-[#fde047] text-white cursor-pointer"
              >
                Lập Bang (-300 Thạch · Có {hud.inventory.spiritStones})
              </button>
            </div>

            <div className="p-3 bg-[#101714] border border-[#5e4d2c] space-y-2">
              <div className="text-xs font-bold text-[#6be0c2]">Gia Nhập Bang Hội Có Sẵn</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onFocus={() => onInputFocusChange(true)}
                  onBlur={() => onInputFocusChange(false)}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Nhập mã Bang (VD: TV8899)..."
                  className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-[#0c110f] border border-[#5e4d2c] text-[#fef3c7]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = onJoinGuild(joinCode);
                    setMsg(res.ok ? 'Gia nhập thành công!' : res.error || 'Không tìm thấy Bang.');
                    setTick((x) => x + 1);
                  }}
                  className="px-3 py-1.5 text-xs font-bold bg-[#1d443d] border border-[#6be0c2] text-white cursor-pointer"
                >
                  Gia Nhập
                </button>
              </div>
              <div className="space-y-1.5 pt-1">
                {openGuilds.map((og) => (
                  <div key={og.id} className="p-2 bg-[#121916] border border-[#423b2c] flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-[#fde68a]">[{GUILD_EMBLEMS[og.emblem]}] {og.name} · Mã: <span className="font-mono text-[#6be0c2]">{og.code}</span></div>
                      <div className="text-[10.5px] text-[#b8b09c]">{og.slogan} · Cấp {og.level} · {og.members.length}/20 TV</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onJoinGuild(og.id);
                        setTick((x) => x + 1);
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold bg-[#1d443d] border border-[#6be0c2] text-white cursor-pointer shrink-0"
                    >
                      Vào Bang
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-2">
              {(
                [
                  ['info', 'Tổng Quan & Cống Hiến'],
                  ['boss', 'Boss Huyền Vũ'],
                  ['shop', 'Tiệm Bang'],
                ] as const
              ).map(([tid, lbl]) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => setTab(tid)}
                  className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                    tab === tid ? 'bg-[#3b2f0e] border-[#fde047] text-[#fde047]' : 'bg-[#121916] border-[#423b2c] text-[#a7a08f]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {tab === 'info' && (
              <div className="space-y-3">
                <div className="p-3 bg-[#101714] border border-[#5e4d2c] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#fde68a]">Mã Mời Bang: <span className="font-mono text-[#6be0c2]">{guild.code}</span> · {guild.members.length}/20 TV</div>
                    <div className="text-[11px] text-[#cbd5e1]">{guild.slogan}</div>
                    <div className="text-[11px] text-[#4ade80] mt-0.5">Buff Cấp {guild.level}: +{buffPct}% Tu Vi · +{buffPct}% Công · +{buffPct}% HP tối đa</div>
                  </div>
                  <div className="font-mono text-right text-[11px]">
                    <div className="text-[#fde047]">EXP: {guild.xp}/{guild.maxXp}</div>
                    <div className="text-[#7dd3fc]">Cống Hiến: {hud.guildContribution}</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const res = onDonate('stones');
                      setMsg(res.ok ? 'Cống hiến 100 Linh Thạch thành công!' : res.error || 'Lỗi.');
                      setTick((x) => x + 1);
                    }}
                    className="px-3 py-1.5 text-xs font-bold bg-[#1d443d] border border-[#6be0c2] text-white cursor-pointer"
                  >
                    Cống Hiến 100 Thạch ({hud.guildDonateCount}/3)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onDonate('herbs');
                      setMsg(res.ok ? 'Cống hiến 2 Huyết Linh Thảo thành công!' : res.error || 'Lỗi.');
                      setTick((x) => x + 1);
                    }}
                    className="px-3 py-1.5 text-xs font-bold bg-[#292114] border border-[#fde047] text-[#fde68a] cursor-pointer"
                  >
                    Cống Hiến 2 Huyết Linh ({hud.guildDonateCount}/3)
                  </button>
                  <button
                    type="button"
                    onClick={onLeaveGuild}
                    className="ml-auto px-3 py-1.5 text-xs font-bold bg-[#2a1517] border border-[#f87171] text-[#fecaca] cursor-pointer"
                  >
                    Rời Bang
                  </button>
                </div>

                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {guild.members.map((m) => (
                    <div key={m.uid} className="p-2 bg-[#111815] border border-[#423b2c] flex justify-between text-xs">
                      <span className="font-bold text-[#fef3c7]">{m.name} <span className="text-[10px] text-[#6be0c2]">{m.realmLabel}</span></span>
                      <span className="font-mono text-[#fde047]">CH: {m.contribution}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'boss' && (
              <div className="space-y-3">
                <div className="p-3.5 bg-[#1b0e10] border-2 border-[#ef4444] space-y-2">
                  <div className="flex items-center justify-between text-sm font-bold text-[#fecaca]">
                    <span className="flex items-center gap-1.5"><Swords className="w-4 h-4 text-[#f87171]" /> Huyền Vũ Cổ Ma Tôn</span>
                    <span className="font-mono text-xs text-[#fde047]">{guild.bossHp}/{guild.bossMaxHp} HP</span>
                  </div>
                  <div className="h-3.5 bg-[#0f0606] border border-[#ef4444] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#991b1b] via-[#ef4444] to-[#f97316]"
                      style={{ width: `${Math.max(0, Math.min(100, (guild.bossHp / Math.max(1, guild.bossMaxHp)) * 100))}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-[#fca5a5]">
                      Lượt hôm nay: {hud.guildBossRunsToday}/2 (60s/lượt)
                    </span>
                    <div className="flex gap-2">
                      {guild.bossDefeated ? (
                        <button
                          type="button"
                          disabled={hud.guildBossChestClaimed}
                          onClick={() => {
                            const res = onClaimBossChest();
                            setMsg(res.ok ? 'Đã nhận Rương Hạ Boss Bang!' : res.error || 'Lỗi.');
                          }}
                          className="px-3 py-1.5 text-xs font-bold bg-[#f2cb67] text-[#14110b] cursor-pointer disabled:opacity-40"
                        >
                          {hud.guildBossChestClaimed ? 'Đã Nhận Rương ✓' : 'Nhận Rương Hạ Boss Bang'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-enter-guild-boss="true"
                          onClick={() => {
                            const res = onEnterBoss();
                            if (!res.ok) setMsg(res.error || 'Không thể khiêu chiến.');
                          }}
                          className="px-4 py-1.5 text-xs font-bold bg-[#b53425] border border-[#fde047] text-white cursor-pointer"
                        >
                          Khiêu Chiến (60s)
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#fde68a]">Top 5 Sát Thương Bang Hôm Nay:</div>
                  {guildService.getTop5Damage(guild.id).map((m, idx) => (
                    <div key={m.uid} className="p-2 bg-[#111815] border border-[#423b2c] flex justify-between text-xs">
                      <span className="text-[#fef3c7]"><strong className="text-[#fde047] mr-1.5">#{idx + 1}</strong>{m.name}</span>
                      <span className="font-mono text-[#fca5a5]">{m.bossDamage} ST</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'shop' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {(
                  [
                    ['guard_pill', 'Hộ Kiếp Kim Đan', 120],
                    ['gem', 'Ngọc Hỏa Cấp 1', 100],
                    ['pet_egg', 'Trứng Linh Thú', 260],
                    ['tay_dao_lenh', 'Tẩy Đạo Lệnh', 320],
                  ] as const
                ).map(([id, label, cost]) => (
                  <div key={id} className="p-3 bg-[#111815] border border-[#5e4d2c] flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#fef3c7]">{label}</div>
                      <div className="text-[10.5px] font-mono text-[#7dd3fc]">{cost} Cống Hiến</div>
                    </div>
                    <button
                      type="button"
                      disabled={hud.guildContribution < cost}
                      onClick={() => {
                        const res = onBuyShopItem(id);
                        setMsg(res.ok ? `Đã đổi ${label}!` : res.error || 'Lỗi.');
                      }}
                      className="px-2.5 py-1 bg-[#1d443d] border border-[#6be0c2] text-white font-bold cursor-pointer disabled:opacity-40"
                    >
                      Đổi
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {msg && <div className="text-xs text-[#6be0c2] text-center">{msg}</div>}
      </div>
    </div>
  );
}

// 7) MAIL & GIFTCODE MODAL
export function MailModal({
  mails,
  onClaimMail,
  onClaimAll,
  onDeleteClaimed,
  onRedeemGiftcode,
  onInputFocusChange,
  onClose,
}: {
  mails: MailItem[];
  onClaimMail: (id: string) => void;
  onClaimAll: () => void;
  onDeleteClaimed: () => void;
  onRedeemGiftcode: (code: string) => { ok: boolean; error?: string; title?: string };
  onInputFocusChange: (focused: boolean) => void;
  onClose: () => void;
}) {
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => () => onInputFocusChange(false), [onInputFocusChange]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5" role="dialog" aria-label="Hộp Thư & Giftcode">
      <div className="xianxia-panel w-full max-w-2xl max-h-[88vh] flex flex-col p-4 sm:p-5 space-y-3 border-2 border-[#fde047]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            <Mail className="w-5 h-5 text-[#fde047]" />
            Hộp Thư Tông Môn &amp; Giftcode
          </h2>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Giftcode Input */}
        <div className="p-2.5 bg-[#111815] border border-[#caa962] space-y-1.5">
          <div className="flex gap-2">
            <input
              type="text"
              data-giftcode-input="true"
              value={code}
              onFocus={() => onInputFocusChange(true)}
              onBlur={() => onInputFocusChange(false)}
              onChange={(e) => setCode(e.target.value)}
              placeholder={`Nhập Giftcode (VD: ${GIFTCODES.map((g) => g.code).join(', ')})`}
              className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-[#0c110f] border border-[#5e4d2c] text-[#fef3c7] focus:outline-none focus:border-[#fde047]"
            />
            <button
              type="button"
              data-giftcode-submit="true"
              onClick={() => {
                const res = onRedeemGiftcode(code);
                setMsg(res.ok ? `Đã gửi quà [${res.title}] vào Hộp Thư bên dưới!` : res.error || 'Mã lỗi.');
                if (res.ok) setCode('');
              }}
              className="px-3.5 py-1.5 text-xs font-bold bg-[#b53425] border border-[#fde047] text-white cursor-pointer"
            >
              Đổi Mã
            </button>
          </div>
          {msg && <div className="text-[11px] text-[#6be0c2]">{msg}</div>}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-claim-all-mail="true"
            onClick={onClaimAll}
            className="px-3 py-1.5 text-xs font-bold bg-[#166534] border border-[#4ade80] text-white cursor-pointer"
          >
            Nhận Tất Cả
          </button>
          <button
            type="button"
            onClick={onDeleteClaimed}
            className="px-3 py-1.5 text-xs font-bold bg-[#2a1517] border border-[#f87171] text-[#fecaca] flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Xóa Thư Đã Nhận
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {mails.length === 0 ? (
            <div className="text-center text-xs text-[#9ca3af] py-8">Hộp thư đang trống.</div>
          ) : (
            mails.map((m) => (
              <div key={m.id} className={`p-3 border space-y-1.5 ${m.claimed ? 'bg-[#0f1412] border-[#374151] opacity-75' : 'bg-[#131d19] border-[#fde047]'}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#fde68a]">{m.title}</div>
                  <span className="text-[10px] font-mono text-[#6be0c2]">{m.sender}</span>
                </div>
                <p className="text-[11px] text-[#e8dcc0]">{m.body}</p>
                <div className="flex justify-end">
                  {m.claimed ? (
                    <span className="text-[10.5px] font-bold text-[#4ade80] flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Đã Nhận</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onClaimMail(m.id)}
                      className="px-3 py-1 text-xs font-bold bg-[#f2cb67] text-[#14110b] cursor-pointer"
                    >
                      Nhận Đính Kèm
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// 8) 7-DAY CHECK-IN MODAL
export function CheckInModal({
  hud,
  onClaimToday,
  onClose,
}: {
  hud: HudSnapshot;
  onClaimToday: () => { ok: boolean; error?: string; day?: number; desc?: string };
  onClose: () => void;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const claimedCount = hud.checkIn?.claimedDays ?? 0;
  const nextDay = claimedCount >= 7 ? 1 : claimedCount + 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5" role="dialog" aria-label="Điểm Danh 7 Ngày">
      <div className="xianxia-panel w-full max-w-2xl p-4 sm:p-5 space-y-4 border-2 border-[#fbbf24]">
        <div className="flex items-center justify-between border-b border-[#caa962]/30 pb-2">
          <h2 className="text-xl font-bold text-[#fde68a] flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}>
            <Gift className="w-5 h-5 text-[#fbbf24]" />
            Phúc Lợi Điểm Danh 7 Ngày
          </h2>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center border border-[#7c6638] text-[#e8dcc0] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CHECKIN_REWARDS.map((r) => {
            const isDone = r.day <= claimedCount;
            const isToday = hud.canCheckInToday && r.day === nextDay;
            return (
              <div
                key={r.day}
                className={`p-3 border flex flex-col justify-between gap-2 ${
                  r.day === 7 ? 'sm:col-span-2 bg-[#2b1a0c] border-[#fde047]' : 'bg-[#111815] border-[#5e4d2c]'
                } ${isToday ? 'ring-2 ring-[#4ade80]' : ''} ${isDone ? 'opacity-70' : ''}`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className={r.day === 7 ? 'text-[#fde047]' : 'text-[#6be0c2]'}>{r.label}</span>
                  {isDone && <Check className="w-3.5 h-3.5 text-[#4ade80]" />}
                </div>
                <div className="text-[11px] text-[#e8dcc0] leading-snug">{r.desc}</div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#6be0c2]">{msg || (hud.canCheckInToday ? `Sẵn sàng nhận quà Ngày ${nextDay}!` : 'Đã điểm danh hôm nay. Quay lại vào ngày mai!')}</span>
          <button
            type="button"
            data-claim-checkin="true"
            disabled={!hud.canCheckInToday}
            onClick={() => {
              const res = onClaimToday();
              setMsg(res.ok ? `Đã nhận quà Ngày ${res.day}: ${res.desc}!` : res.error || 'Lỗi điểm danh.');
            }}
            className="px-5 py-2 text-xs font-bold bg-[#b53425] border-2 border-[#fde047] text-white cursor-pointer disabled:opacity-40"
          >
            {hud.canCheckInToday ? 'Điểm Danh Nhận Quà' : 'Đã Nhận Hôm Nay ✓'}
          </button>
        </div>
      </div>
    </div>
  );
}
