import { Award, Shield, Swords, Trophy, X } from 'lucide-react';
import { WEAPONS } from '../game/data';
import { CHAMPION_REWARDS, getPlayerNextMatch, getRoundLabel, TOURNAMENT_TIERS } from '../game/tournament';
import { TournamentFighter, TournamentMatch, TournamentState, TournamentTierId } from '../game/types';

interface TournamentModalProps {
  tournament: TournamentState;
  arenaChampion: boolean;
  onSelectTier: (tier: TournamentTierId) => void;
  onStartMatch: () => void;
  onRegisterNew: () => void;
  onClose: () => void;
}

function weaponBadge(weapon: TournamentFighter['weapon']): string {
  if (weapon === 'kiem') return 'Kiếm';
  if (weapon === 'truong') return 'Trượng';
  if (weapon === 'cung') return 'Cung';
  if (weapon === 'dao') return 'Đao';
  if (weapon === 'quyen') return 'Quyền';
  return 'Quạt';
}

function FighterRow({
  fighter,
  isWinner,
  isLoser,
}: {
  fighter: TournamentFighter | null;
  isWinner: boolean;
  isLoser: boolean;
}) {
  if (!fighter) {
    return (
      <div className="px-2 py-1.5 bg-[#12100d]/70 border border-dashed border-[#5c4829] text-[10.5px] text-[#7a6b52] italic">
        Chờ kết quả...
      </div>
    );
  }
  return (
    <div
      className={`px-2 py-1.5 border flex items-center justify-between gap-2 text-[11px] transition-colors ${
        isWinner
          ? 'bg-[#2a2410] border-[#fde047] text-[#fef08a]'
          : isLoser
            ? 'bg-[#161311] border-[#423828] text-[#7d7362] line-through'
            : fighter.isPlayer
              ? 'bg-[#182e28] border-[#6be0c2] text-[#e8fff9]'
              : 'bg-[#1a1510] border-[#6b522c] text-[#f3ead2]'
      }`}
    >
      <div className="min-w-0">
        <div className="font-semibold truncate flex items-center gap-1">
          <span style={{ color: isLoser ? undefined : fighter.accent }}>{fighter.name}</span>
          {fighter.id === 'npc_diep_thanh_phong' && (
            <span className="text-[9px] px-1 bg-[#422c0c] border border-[#fde047] text-[#fde047] not-italic">
              Thiên Tài
            </span>
          )}
        </div>
        <div className="text-[9.5px] text-[#b8a98e] truncate">{fighter.realmLabel}</div>
      </div>
      <span className="text-[9.5px] font-mono px-1.5 py-0.5 bg-[#0f0c09] border border-[#6e5732] text-[#fde68a] shrink-0">
        {weaponBadge(fighter.weapon)}
      </span>
    </div>
  );
}

function MatchCard({ match, label }: { match: TournamentMatch; label: string }) {
  const aWin = match.winnerId !== null && match.winnerId === match.a?.id;
  const bWin = match.winnerId !== null && match.winnerId === match.b?.id;
  const isPlayerNext = match.winnerId === null && Boolean(match.a?.isPlayer || match.b?.isPlayer);
  return (
    <div
      className={`p-1.5 bg-[#120e0a]/90 border space-y-1 ${
        isPlayerNext ? 'border-[#fde047] shadow-[0_0_12px_rgba(253,224,71,0.3)]' : 'border-[#634b29]'
      }`}
    >
      <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-[#c5ad7e] px-0.5">
        <span>{label}</span>
        {isPlayerNext && <span className="text-[#fde047] font-bold">Trận kế</span>}
      </div>
      <FighterRow fighter={match.a} isWinner={aWin} isLoser={bWin} />
      <FighterRow fighter={match.b} isWinner={bWin} isLoser={aWin} />
    </div>
  );
}

export function TournamentModal({
  tournament,
  arenaChampion,
  onSelectTier,
  onStartMatch,
  onRegisterNew,
  onClose,
}: TournamentModalProps) {
  const nextMatch = getPlayerNextMatch(tournament);
  const qf = tournament.matches.filter((m) => m.round === 0);
  const sf = tournament.matches.filter((m) => m.round === 1);
  const fn = tournament.matches.find((m) => m.round === 2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5" role="dialog" aria-label="Quân Anh Bảng">
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto p-4 sm:p-5 border-2 border-[#c8a252] shadow-[0_14px_48px_rgba(0,0,0,0.85)]"
        style={{
          background: 'linear-gradient(180deg, #241a12 0%, #1a130e 100%)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[#c8a252]/40">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-[#fde047]" />
            <div>
              <h2
                className="text-xl sm:text-2xl font-bold text-[#fde68a] leading-tight"
                style={{ fontFamily: "'Cormorant Garamond', 'Cinzel', serif" }}
              >
                Quân Anh Bảng · Võ Đài Thái Cực
              </h2>
              <p className="text-[11px] text-[#cbb894]">
                Giải đấu loại trực tiếp 8 người · Tứ Kết → Bán Kết → Chung Kết
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {arenaChampion && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-[10.5px] font-bold bg-[#3b2e0e] border border-[#fde047] text-[#fde047]">
                <Award className="w-3.5 h-3.5" />
                Quán Quân Võ Đài
              </span>
            )}
            <button
              type="button"
              aria-label="Đóng Quân Anh Bảng"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center border border-[#8f6e38] text-[#f3ead2] hover:border-[#fde047] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Tier Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
          {TOURNAMENT_TIERS.map((tier) => {
            const active = tournament.tier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onSelectTier(tier.id)}
                className={`p-2.5 text-left border cursor-pointer transition-all ${
                  active
                    ? 'bg-[#362615] border-[#fde047] shadow-[inset_0_0_12px_rgba(253,224,71,0.16)]'
                    : 'bg-[#17110c] border-[#614a29] hover:border-[#c8a252]'
                }`}
              >
                <div className={`text-sm font-bold ${active ? 'text-[#fde047]' : 'text-[#e8dcc0]'}`}>
                  {tier.name}
                </div>
                <div className="text-[10px] text-[#baa885] mt-0.5">{tier.recommendedRealm}</div>
              </button>
            );
          })}
        </div>

        {/* 8-Fighter Knockout Bracket Tree */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.9fr_1fr] gap-3 items-center mb-4">
          {/* Quarterfinals */}
          <div className="space-y-2">
            <div className="text-center text-xs font-bold tracking-wider uppercase text-[#e5c16a] mb-1">
              Tứ Kết (4 cặp)
            </div>
            {qf.map((m, idx) => (
              <MatchCard key={m.id} match={m} label={`Tứ Kết ${idx + 1}`} />
            ))}
          </div>

          {/* Semifinals */}
          <div className="space-y-6">
            <div className="text-center text-xs font-bold tracking-wider uppercase text-[#e5c16a] mb-1">
              Bán Kết (2 cặp)
            </div>
            {sf.map((m, idx) => (
              <MatchCard key={m.id} match={m} label={`Bán Kết ${idx + 1}`} />
            ))}
          </div>

          {/* Final & Champion Reward Box */}
          <div className="space-y-3">
            <div>
              <div className="text-center text-xs font-bold tracking-wider uppercase text-[#fde047] mb-1">
                Chung Kết · Tranh Ngôi Quán Quân
              </div>
              {fn && <MatchCard match={fn} label="Chung Kết" />}
            </div>

            <div className="p-3 bg-[#241b0c] border border-[#fde047]/80 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#fde047]">
                <Trophy className="w-4 h-4" />
                Phần Thưởng Quán Quân
              </div>
              <div className="text-[11px] text-[#fef3c7] space-y-0.5 font-mono">
                <div className="font-sans font-semibold text-[#fde047]">
                  Danh hiệu: [{CHAMPION_REWARDS.title}]
                </div>
                <div>+{CHAMPION_REWARDS.spiritStones} Linh Thạch</div>
                <div>+{CHAMPION_REWARDS.tuVi} Tu Vi</div>
                <div>+{CHAMPION_REWARDS.guardPills} Hộ Kiếp Kim Đan</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#c8a252]/35">
          <div className="text-xs text-[#d6c5a3] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#6be0c2]" />
            {tournament.status === 'champion' ? (
              <span className="text-[#fde047] font-semibold">Bạn đã vô địch giải đấu này!</span>
            ) : tournament.status === 'eliminated' ? (
              <span>Đã dừng bước — không mất Tu Vi hay vật phẩm. Hãy đăng ký giải mới!</span>
            ) : nextMatch ? (
              <span>
                Vòng kế tiếp: <strong className="text-[#fde68a]">{getRoundLabel(tournament.currentRound)}</strong> ·{' '}
                Binh khí đang cầm: <strong className="text-[#6be0c2]">{WEAPONS[nextMatch.a?.isPlayer ? nextMatch.a.weapon : nextMatch.b?.weapon ?? 'kiem'].name}</strong>
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {(tournament.status === 'eliminated' || tournament.status === 'champion') && (
              <button
                type="button"
                onClick={onRegisterNew}
                className="px-4 py-2 text-xs font-semibold bg-[#282015] hover:bg-[#382d1d] border border-[#c8a252] text-[#f3ead2] cursor-pointer"
              >
                Đăng Ký Giải Mới
              </button>
            )}
            {tournament.status === 'bracket' && nextMatch && (
              <button
                type="button"
                data-start-arena="true"
                onClick={onStartMatch}
                className="px-5 py-2 text-xs sm:text-sm font-bold bg-[#b53425] hover:bg-[#cc3e2d] border border-[#fde047] text-[#fff8e1] shadow-[0_0_16px_rgba(245,211,118,0.3)] flex items-center gap-1.5 cursor-pointer"
              >
                <Swords className="w-4 h-4" />
                Bắt Đầu Thi Đấu
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
