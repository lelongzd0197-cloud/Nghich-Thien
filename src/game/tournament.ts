import { TournamentFighter, TournamentMatch, TournamentState, TournamentTierId, WeaponId } from './types';

export interface TournamentTierDef {
  id: TournamentTierId;
  name: string;
  subtitle: string;
  recommendedRealm: string;
  hpBase: number;
  atkBase: number;
  speedBase: number;
  skillCdBase: number;
}

export const TOURNAMENT_TIERS: TournamentTierDef[] = [
  {
    id: 'luyen_khi',
    name: 'Bảng Luyện Khí',
    subtitle: 'Tân đệ tử tranh phong · Dễ tiếp cận',
    recommendedRealm: 'Luyện Khí 1–3',
    hpBase: 260,
    atkBase: 14,
    speedBase: 108,
    skillCdBase: 3.1,
  },
  {
    id: 'truc_co',
    name: 'Bảng Trúc Cơ',
    subtitle: 'Nội môn tinh anh · Cạnh tranh khốc liệt',
    recommendedRealm: 'Trúc Cơ Sơ–Viên Mãn',
    hpBase: 540,
    atkBase: 27,
    speedBase: 124,
    skillCdBase: 2.5,
  },
  {
    id: 'kim_dan',
    name: 'Bảng Kim Đan',
    subtitle: 'Đỉnh cao thiên kiêu · Thử thách cực hạn',
    recommendedRealm: 'Kim Đan trở lên',
    hpBase: 1050,
    atkBase: 46,
    speedBase: 138,
    skillCdBase: 2.0,
  },
];

export const CHAMPION_REWARDS = {
  title: 'Quán Quân Võ Đài',
  spiritStones: 500,
  tuVi: 250,
  guardPills: 1,
};

export function getTierDef(tier: TournamentTierId): TournamentTierDef {
  return TOURNAMENT_TIERS.find((t) => t.id === tier) ?? TOURNAMENT_TIERS[0];
}

export function getRoundLabel(round: 0 | 1 | 2): string {
  if (round === 0) return 'Tứ Kết';
  if (round === 1) return 'Bán Kết';
  return 'Chung Kết';
}

function tierRealmLabel(tier: TournamentTierId, slotRank: 'low' | 'mid' | 'ace'): string {
  if (tier === 'luyen_khi') {
    return slotRank === 'ace' ? 'Luyện Khí tầng 3' : slotRank === 'mid' ? 'Luyện Khí tầng 2' : 'Luyện Khí tầng 1';
  }
  if (tier === 'truc_co') {
    return slotRank === 'ace' ? 'Trúc Cơ Viên Mãn' : slotRank === 'mid' ? 'Trúc Cơ Trung Kỳ' : 'Trúc Cơ Sơ Kỳ';
  }
  return slotRank === 'ace' ? 'Kim Đan Hậu Kỳ' : slotRank === 'mid' ? 'Kim Đan Trung Kỳ' : 'Kim Đan Sơ Kỳ';
}

export function buildNpcPool(tier: TournamentTierId): TournamentFighter[] {
  return [
    {
      id: 'npc_lang_van_hac',
      name: 'Lăng Vân Hạc',
      realmLabel: tierRealmLabel(tier, 'mid'),
      weapon: 'kiem',
      powerRating: 72,
      isPlayer: false,
      accent: '#5eead4',
      title: 'Kiếm Tu',
    },
    {
      id: 'npc_han_bang_nhi',
      name: 'Hàn Băng Nhi',
      realmLabel: tierRealmLabel(tier, 'mid'),
      weapon: 'truong',
      powerRating: 78,
      isPlayer: false,
      accent: '#7dd3fc',
      title: 'Băng Pháp',
    },
    {
      id: 'npc_xich_viem_tu',
      name: 'Xích Viêm Tử',
      realmLabel: tierRealmLabel(tier, 'mid'),
      weapon: 'cung',
      powerRating: 76,
      isPlayer: false,
      accent: '#fb923c',
      title: 'Hỏa Tiễn',
    },
    {
      id: 'npc_mac_vo_tran',
      name: 'Mạc Vô Trần',
      realmLabel: tierRealmLabel(tier, 'low'),
      weapon: 'truong',
      powerRating: 66,
      isPlayer: false,
      accent: '#c4b5fd',
      title: 'Lôi Tu',
    },
    {
      id: 'npc_luc_thanh_y',
      name: 'Lục Thanh Y',
      realmLabel: tierRealmLabel(tier, 'low'),
      weapon: 'cung',
      powerRating: 64,
      isPlayer: false,
      accent: '#4ade80',
      title: 'Mộc Cung',
    },
    {
      id: 'npc_to_minh_nguyet',
      name: 'Tô Minh Nguyệt',
      realmLabel: tierRealmLabel(tier, 'mid'),
      weapon: 'kiem',
      powerRating: 74,
      isPlayer: false,
      accent: '#f9a8d4',
      title: 'Kiếm Ý',
    },
    {
      id: 'npc_diep_thanh_phong',
      name: 'Diệp Thanh Phong',
      realmLabel: tierRealmLabel(tier, 'ace'),
      weapon: 'kiem',
      powerRating: 96,
      isPlayer: false,
      accent: '#fde047',
      title: 'Kiếm Đạo Thiên Tài',
    },
  ];
}

export function createTournament(
  tier: TournamentTierId,
  playerName: string,
  playerRealmLabel: string,
  playerWeapon: WeaponId
): TournamentState {
  const player: TournamentFighter = {
    id: 'player',
    name: playerName,
    realmLabel: playerRealmLabel,
    weapon: playerWeapon,
    powerRating: 82,
    isPlayer: true,
    accent: '#fde68a',
  };

  const npcs = buildNpcPool(tier);
  // Seeded placement so:
  // Match 0 (Player QF): Player vs Lăng Vân Hạc (Kiếm Tu)
  // Match 1 (Other left QF): Hàn Băng Nhi vs Mạc Vô Trần
  // Match 2 (Right QF 1): Xích Viêm Tử vs Lục Thanh Y
  // Match 3 (Right QF 2): Tô Minh Nguyệt vs Diệp Thanh Phong (Kiếm Đạo Thiên Tài -> poised for Final!)
  const [lang, han, xich, mac, luc, to, diep] = npcs;

  const matches: TournamentMatch[] = [
    { id: 'qf_0', round: 0, slot: 0, a: player, b: lang, winnerId: null },
    { id: 'qf_1', round: 0, slot: 1, a: han, b: mac, winnerId: null },
    { id: 'qf_2', round: 0, slot: 2, a: xich, b: luc, winnerId: null },
    { id: 'qf_3', round: 0, slot: 3, a: to, b: diep, winnerId: null },
    { id: 'sf_0', round: 1, slot: 0, a: null, b: null, winnerId: null },
    { id: 'sf_1', round: 1, slot: 1, a: null, b: null, winnerId: null },
    { id: 'fn_0', round: 2, slot: 0, a: null, b: null, winnerId: null },
  ];

  return {
    tier,
    currentRound: 0,
    matches,
    status: 'bracket',
    championRewardClaimed: false,
  };
}

export function getPlayerNextMatch(state: TournamentState): TournamentMatch | null {
  if (state.status !== 'bracket') return null;
  return (
    state.matches.find(
      (m) => m.winnerId === null && (m.a?.isPlayer || m.b?.isPlayer)
    ) ?? null
  );
}

export function getMatchOpponent(match: TournamentMatch): TournamentFighter | null {
  if (match.a?.isPlayer) return match.b;
  if (match.b?.isPlayer) return match.a;
  return match.b;
}

function getMatchWinner(match: TournamentMatch): TournamentFighter | null {
  if (!match.winnerId) return null;
  if (match.a?.id === match.winnerId) return match.a;
  if (match.b?.id === match.winnerId) return match.b;
  return null;
}

function pickSimulatedWinner(a: TournamentFighter, b: TournamentFighter, rng: () => number): TournamentFighter {
  // Strongly favor Diệp Thanh Phong so players often face the sword prodigy in the Final
  const total = Math.max(1, a.powerRating + b.powerRating);
  const aBias = a.id === 'npc_diep_thanh_phong' ? 0.85 : b.id === 'npc_diep_thanh_phong' ? 0.15 : a.powerRating / total;
  return rng() < aBias ? a : b;
}

export function advanceTournamentAfterPlayerResult(
  state: TournamentState,
  playerWon: boolean,
  rng: () => number = Math.random
): TournamentState {
  const nextMatches: TournamentMatch[] = state.matches.map((m) => ({ ...m }));
  const round = state.currentRound;
  const playerMatch = nextMatches.find(
    (m) => m.round === round && m.winnerId === null && (m.a?.isPlayer || m.b?.isPlayer)
  );
  if (!playerMatch || !playerMatch.a || !playerMatch.b) return state;

  const playerFighter = playerMatch.a.isPlayer ? playerMatch.a : playerMatch.b;
  const npcFighter = playerMatch.a.isPlayer ? playerMatch.b : playerMatch.a;
  playerMatch.winnerId = playerWon ? playerFighter.id : npcFighter.id;

  // Simulate every other unfinished match in the current round
  for (const m of nextMatches) {
    if (m.round === round && m.winnerId === null && m.a && m.b) {
      m.winnerId = pickSimulatedWinner(m.a, m.b, rng).id;
    }
  }

  // Feed winners into next round bracket slots
  if (round === 0) {
    const sf0 = nextMatches.find((m) => m.id === 'sf_0')!;
    const sf1 = nextMatches.find((m) => m.id === 'sf_1')!;
    sf0.a = getMatchWinner(nextMatches[0]);
    sf0.b = getMatchWinner(nextMatches[1]);
    sf1.a = getMatchWinner(nextMatches[2]);
    sf1.b = getMatchWinner(nextMatches[3]);
  } else if (round === 1) {
    const fn0 = nextMatches.find((m) => m.id === 'fn_0')!;
    fn0.a = getMatchWinner(nextMatches[4]);
    fn0.b = getMatchWinner(nextMatches[5]);
  }

  if (!playerWon) {
    return {
      ...state,
      matches: nextMatches,
      status: 'eliminated',
    };
  }

  if (round === 2) {
    return {
      ...state,
      matches: nextMatches,
      status: 'champion',
    };
  }

  return {
    ...state,
    matches: nextMatches,
    currentRound: (round + 1) as 0 | 1 | 2,
    status: 'bracket',
  };
}

export function computeArenaOpponentStats(
  tier: TournamentTierId,
  round: 0 | 1 | 2,
  fighter: TournamentFighter
): { maxHp: number; atk: number; speed: number; skillCooldown: number } {
  const def = getTierDef(tier);
  const roundHpMult = round === 0 ? 1.0 : round === 1 ? 1.24 : 1.5;
  const roundAtkMult = round === 0 ? 0.92 : round === 1 ? 1.08 : 1.28;
  const aceBonus = fighter.id === 'npc_diep_thanh_phong' ? 1.12 : 1.0;

  return {
    maxHp: Math.round(def.hpBase * roundHpMult * aceBonus),
    atk: Math.round(def.atkBase * roundAtkMult * aceBonus),
    speed: Math.round(def.speedBase * (round === 2 ? 1.12 : round === 1 ? 1.06 : 1.0)),
    skillCooldown: Math.max(1.35, def.skillCdBase - round * 0.35),
  };
}
