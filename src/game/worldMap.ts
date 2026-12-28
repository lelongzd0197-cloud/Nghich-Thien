import {
  ARENA_CENTER,
  ARENA_COLS,
  ARENA_ROWS,
  BATTLEFIELD_COLS,
  BATTLEFIELD_ROWS,
  DONG_HAI_BOSS_CENTER,
  DONG_HAI_COLS,
  DONG_HAI_ROWS,
  FORMATION_CENTER_TILE,
  MAP_COLS,
  MAP_ROWS,
  SA_MAC_BOSS_CENTER,
  SA_MAC_COLS,
  SA_MAC_OASIS_CENTER,
  SA_MAC_ROWS,
  SNOW_COLS,
  SNOW_ROWS,
  THIEN_MA_CENTER,
  THIEN_MA_COLS,
  THIEN_MA_ROWS,
  TIEN_KHU_COLS,
  TIEN_KHU_ROWS,
  TILE_SIZE,
  TOWER_CENTER,
  TOWER_COLS,
  TOWER_ROWS,
} from './data';
import {
  EnemyEntity,
  FarmPlot,
  HerbNode,
  NpcEntity,
  SaveData,
  TileType,
  WorldProp,
} from './types';

export interface WorldMapData {
  tiles: TileType[][];
  props: WorldProp[];
  farmPlots: FarmPlot[];
  herbs: HerbNode[];
  npcs: NpcEntity[];
  initialEnemies: EnemyEntity[];
  lightSources: Array<{ x: number; y: number; color: string; radius: number }>;
  playerSpawn: { x: number; y: number };
  extractPos?: { x: number; y: number };
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function isTileWalkable(tile: TileType): boolean {
  return (
    tile !== 'water' &&
    tile !== 'oasis_water' &&
    tile !== 'cliff' &&
    tile !== 'deep_sea' &&
    tile !== 'shallow_sea'
  );
}

function makeEnemy(
  id: string,
  archetype: EnemyEntity['archetype'],
  col: number,
  row: number,
  name: string,
  realmLabel: string,
  level: number,
  maxHp: number,
  atk: number,
  speed: number,
  radius: number,
  tuViReward: number,
  stoneReward: number,
  rand: () => number
): EnemyEntity {
  const x = col * TILE_SIZE + 16;
  const y = row * TILE_SIZE + 16;
  const isBoss =
    archetype === 'dragon_boss' ||
    archetype === 'scorpion_boss' ||
    archetype === 'fire_demon_boss' ||
    archetype === 'ma_de_boss' ||
    archetype === 'dong_hai_giao_vuong' ||
    archetype === 'battlefield_boss';
  return {
    id,
    archetype,
    name,
    realmLabel,
    level,
    x,
    y,
    spawnX: x,
    spawnY: y,
    vx: 0,
    vy: 0,
    radius,
    hp: maxHp,
    maxHp,
    atk,
    speed,
    tuViReward,
    stoneReward,
    patrolAngle: rand() * Math.PI * 2,
    patrolTimer: 1 + rand() * 2,
    state: 'patrol',
    stateTimer: 0,
    attackCooldown: 0.6 + rand() * 0.6,
    hitFlash: 0,
    slowTimer: 0,
    targetX: x,
    targetY: y,
    facing: -1,
    koTimer: 0,
    respawnDelay: 0,
    dead: false,
    bossAttackPattern: isBoss ? 0 : undefined,
    bossChargeAngle: isBoss ? 0 : undefined,
    bossPhase: archetype === 'ma_de_boss' ? 1 : undefined,
    dragonSegments: archetype === 'dragon_boss'
      ? Array.from({ length: 13 }, (_, idx) => ({ x: x + idx * 14, y }))
      : undefined,
  };
}

export function buildWorldMap(save?: SaveData): WorldMapData {
  const rand = seededRand(20261226);
  const tiles: TileType[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => 'grass' as TileType)
  );

  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      if (r <= 1 || r >= MAP_ROWS - 2 || c <= 1 || c >= MAP_COLS - 2) {
        tiles[r][c] = 'cliff';
        continue;
      }
      const patch = Math.sin(c * 0.45) * Math.cos(r * 0.42);
      if (c < 20) {
        tiles[r][c] = patch > 0.25 ? 'grass_mist' : 'grass';
      } else if (c >= 47) {
        const distAltar = Math.hypot(c - 62, r - 23);
        if (distAltar < 6.2) tiles[r][c] = 'altar_stone';
        else if (distAltar < 8.5) tiles[r][c] = 'dirt';
        else if (c < 58 && r < 20) tiles[r][c] = patch > 0.1 ? 'grass_dark' : 'grass';
        else tiles[r][c] = patch > -0.15 ? 'grass_autumn' : 'grass_dark';
      } else {
        tiles[r][c] = patch > 0.45 ? 'grass_dark' : 'grass';
      }
    }
  }

  for (let r = 2; r < MAP_ROWS - 2; r++) {
    const wave = Math.round(Math.sin(r * 0.28) * 0.8);
    const wc = 20 + wave;
    tiles[r][wc] = 'water';
    if (wc - 1 >= 2 && tiles[r][wc - 1] !== 'cliff') tiles[r][wc - 1] = 'water_edge';
    if (wc + 1 < MAP_COLS - 2 && tiles[r][wc + 1] !== 'cliff') tiles[r][wc + 1] = 'water_edge';
  }

  for (let r = 2; r < MAP_ROWS - 2; r++) {
    const wave = Math.round(Math.cos(r * 0.22) * 0.9);
    const rc = 45 + wave;
    tiles[r][rc] = 'water';
    if (rc + 1 < MAP_COLS - 2) tiles[r][rc + 1] = 'water';
    if (rc - 1 >= 2 && tiles[r][rc - 1] !== 'cliff') tiles[r][rc - 1] = 'water_edge';
    if (rc + 2 < MAP_COLS - 2 && tiles[r][rc + 2] !== 'cliff') tiles[r][rc + 2] = 'water_edge';
  }

  const pc = FORMATION_CENTER_TILE.col;
  const pr = FORMATION_CENTER_TILE.row;
  for (let r = pr - 6; r <= pr + 6; r++) {
    for (let c = pc - 6; c <= pc + 6; c++) {
      const dist = Math.hypot(c - pc, r - pr);
      if (dist <= 4.8) tiles[r][c] = 'plaza_stone';
      else if (dist <= 5.6) tiles[r][c] = 'plaza_border';
    }
  }

  for (let c = 8; c <= 56; c++) {
    for (let r = 22; r <= 24; r++) {
      if (tiles[r][c] === 'water' || tiles[r][c] === 'water_edge') tiles[r][c] = 'bridge';
      else if (tiles[r][c] !== 'plaza_stone' && tiles[r][c] !== 'plaza_border') tiles[r][c] = 'stone_path';
    }
  }
  for (let c = 42; c <= 50; c++) {
    for (let r = 31; r <= 33; r++) {
      tiles[r][c] = tiles[r][c] === 'water' || tiles[r][c] === 'water_edge' ? 'bridge' : 'stone_path';
    }
  }
  for (let r = 13; r <= 36; r++) {
    for (let c = pc - 1; c <= pc + 1; c++) {
      if (tiles[r][c] !== 'plaza_stone' && tiles[r][c] !== 'plaza_border') tiles[r][c] = 'stone_path';
    }
  }
  for (let r = 15; r <= 28; r++) {
    for (let c = 6; c <= 17; c++) {
      if (tiles[r][c] !== 'water' && tiles[r][c] !== 'cliff') {
        tiles[r][c] = r >= 17 && r <= 27 && c >= 7 && c <= 16 ? 'stone_path' : 'dirt';
      }
    }
  }
  for (let r = 14; r <= 18; r++) {
    for (let c = 25; c <= 41; c++) {
      tiles[r][c] = 'stone_path';
    }
  }

  const props: WorldProp[] = [];
  let propSeq = 0;
  const addProp = (kind: WorldProp['kind'], col: number, row: number, opts?: Partial<WorldProp>) => {
    props.push({
      id: `prop_${++propSeq}`,
      kind,
      x: col * TILE_SIZE + TILE_SIZE / 2,
      y: row * TILE_SIZE + TILE_SIZE,
      collidable: opts?.collidable ?? true,
      colW: opts?.colW ?? 26,
      colH: opts?.colH ?? 16,
      colOffsetY: opts?.colOffsetY ?? 0,
      glowColor: opts?.glowColor,
      glowRadius: opts?.glowRadius,
      interactable: opts?.interactable,
      label: opts?.label,
    });
  };

  // --- Tông Môn Architecture ---
  addProp('sect_hall', 33, 13.4, { colW: 164, colH: 52, colOffsetY: -6, glowColor: '#ffb74d', glowRadius: 150 });
  addProp('side_pavilion', 25.5, 14.5, { colW: 90, colH: 38, colOffsetY: -4, glowColor: '#ff9e44', glowRadius: 105 });
  addProp('side_pavilion', 40.5, 14.5, { colW: 90, colH: 38, colOffsetY: -4, glowColor: '#ff9e44', glowRadius: 105 });
  addProp('sect_gate', 33, 33.4, { collidable: false, colW: 0, colH: 0, glowColor: '#ff8a4c', glowRadius: 120 });

  // Tháp Trấn Yêu entrance at North edge of Tông Môn
  addProp('tran_yeu_tower', 33, 7.6, {
    colW: 72,
    colH: 30,
    interactable: 'tran_yeu_tower',
    label: 'Tháp Trấn Yêu',
    glowColor: '#a855f7',
    glowRadius: 135,
  });

  // Bí Cảnh Tiên Khư purple vortex portal at NW Tông Môn
  addProp('xianxu_portal', 24.4, 20.6, {
    colW: 26,
    colH: 18,
    interactable: 'xianxu_portal',
    label: 'Cổng Tiên Khư',
    glowColor: '#c084fc',
    glowRadius: 130,
  });

  // Lò Rèn Thần Binh East Tông Môn
  addProp('forge_anvil', 41.2, 26.8, {
    colW: 48,
    colH: 22,
    interactable: 'forge_anvil',
    label: 'Lò Rèn Thần Binh',
    glowColor: '#fb923c',
    glowRadius: 115,
  });

  // Bia Đá Tông Môn (Khai Tông Lập Phái & Đổi Môn Phái)
  addProp('sect_stele', 36.8, 17.6, {
    colW: 28,
    colH: 16,
    interactable: 'sect_stele',
    label: 'Bia Đá Tông Môn',
    glowColor: '#facc15',
    glowRadius: 85,
  });

  // Rương Bảo Khố Chung (Tông Môn)
  addProp('shared_vault', 28.6, 21.6, {
    colW: 32,
    colH: 18,
    interactable: 'shared_vault',
    label: 'Rương Bảo Khố Chung',
    glowColor: '#fde047',
    glowRadius: 90,
  });

  // Bàn Bói Thiên Cơ (Tông Môn)
  addProp('divination_table', 36.2, 24.8, {
    colW: 26,
    colH: 14,
    glowColor: '#38bdf8',
    glowRadius: 75,
  });

  // 2 Siege Defense Lightning Towers flanking eastern bridge
  addProp('siege_tower', 43.2, 19.6, {
    colW: 26,
    colH: 16,
    interactable: 'siege_tower_left',
    label: 'Lôi Trụ Bắc',
    glowColor: '#38bdf8',
    glowRadius: 100,
  });
  addProp('siege_tower', 43.2, 26.8, {
    colW: 26,
    colH: 16,
    interactable: 'siege_tower_right',
    label: 'Lôi Trụ Nam',
    glowColor: '#38bdf8',
    glowRadius: 100,
  });

  // 2 Fishing docks along the rivers
  addProp('fishing_dock', 19.2, 27.2, {
    collidable: false,
    colW: 0,
    colH: 0,
    interactable: 'fishing_dock',
    label: 'Bến Câu Cá',
    glowColor: '#67e8f9',
    glowRadius: 72,
  });
  addProp('fishing_dock', 44.0, 16.5, {
    collidable: false,
    colW: 0,
    colH: 0,
    interactable: 'fishing_dock',
    label: 'Bến Câu Cá Đông',
    glowColor: '#67e8f9',
    glowRadius: 72,
  });

  addProp('notice_board', 38.2, 20.6, {
    colW: 42,
    colH: 18,
    interactable: 'notice_board',
    label: 'Bảng Cáo Thị',
    glowColor: '#ffe082',
    glowRadius: 65,
  });
  addProp('market_stall', 26.8, 27.6, { colW: 64, colH: 26, glowColor: '#ffad5a', glowRadius: 85 });
  addProp('well', 27.5, 19.6, { colW: 34, colH: 20 });

  addProp('banner', 30.2, 16.5, { colW: 12, colH: 12 });
  addProp('banner', 35.8, 16.5, { colW: 12, colH: 12 });
  addProp('banner', 30.2, 34.4, { colW: 12, colH: 12 });
  addProp('banner', 35.8, 34.4, { colW: 12, colH: 12 });

  const lanternCoords: Array<[number, number]> = [
    [29.5, 18.6], [36.5, 18.6], [29.5, 27.4], [36.5, 27.4],
    [22.4, 21.6], [22.4, 25.0], [43.4, 21.6], [43.4, 25.0],
    [48.2, 21.6], [48.2, 25.0], [43.4, 30.6], [48.2, 30.6],
    [31.0, 30.4], [35.0, 30.4], [17.4, 21.6], [17.4, 25.0],
  ];
  for (const [lc, lr] of lanternCoords) {
    addProp('lantern', lc, lr, { colW: 12, colH: 10, glowColor: '#ff6f3d', glowRadius: 112 });
  }

  addProp('stone_lantern', 7.2, 17.5, { colW: 16, colH: 12, glowColor: '#ffca7a', glowRadius: 96 });
  addProp('stone_lantern', 16.4, 17.5, { colW: 16, colH: 12, glowColor: '#ffca7a', glowRadius: 96 });
  addProp('stone_lantern', 7.2, 27.2, { colW: 16, colH: 12, glowColor: '#ffca7a', glowRadius: 96 });
  addProp('stone_lantern', 16.4, 27.2, { colW: 16, colH: 12, glowColor: '#ffca7a', glowRadius: 96 });

  // Marriage Peach Tree (Cây Hoa Đào Kết Duyên)
  addProp('peach_tree', 24.2, 28.5, {
    colW: 22,
    colH: 16,
    interactable: 'marriage_tree',
    label: 'Cây Đào Kết Duyên',
    glowColor: '#f472b6',
    glowRadius: 90,
  });

  const peachCoords: Array<[number, number]> = [
    [23.5, 18.8], [27.0, 34.0], [39.5, 29.0], [41.5, 19.2],
    [38.5, 35.2], [29.0, 9.2], [37.5, 9.2], [24.5, 9.5], [42.0, 9.5],
    [5.5, 14.0], [15.5, 11.5], [5.2, 29.5], [14.5, 32.0], [9.5, 10.5],
    [11.5, 34.5], [4.5, 20.5], [5.0, 24.5],
  ];
  for (const [tc, tr] of peachCoords) {
    addProp('peach_tree', tc, tr, { colW: 22, colH: 16 });
  }

  // Động Phủ Linh Điền Signature Props
  addProp('alchemy_furnace', 12, 15.8, {
    colW: 40,
    colH: 22,
    interactable: 'alchemy_furnace',
    label: 'Lò Luyện Đan',
    glowColor: '#ff7043',
    glowRadius: 115,
  });
  addProp('stele', 8.5, 15.8, {
    colW: 24,
    colH: 16,
    interactable: 'stele',
    label: 'Bia Đá Cổ Pháp',
    glowColor: '#7dd3fc',
    glowRadius: 72,
  });
  addProp('pet_nest', 16.0, 29.0, {
    colW: 28,
    colH: 16,
    interactable: 'pet_nest',
    label: 'Ổ Ấp Trứng Linh Thú',
    glowColor: '#38bdf8',
    glowRadius: 80,
  });
  addProp('talisman_desk', 9.2, 29.0, {
    colW: 34,
    colH: 18,
    interactable: 'talisman_desk',
    label: 'Bàn Vẽ Phù Lục',
    glowColor: '#a78bfa',
    glowRadius: 85,
  });
  addProp('shared_vault', 15.8, 15.8, {
    colW: 32,
    colH: 18,
    interactable: 'shared_vault',
    label: 'Rương Bảo Khố Chung',
    glowColor: '#fde047',
    glowRadius: 90,
  });

  const plotCoords: Array<[number, number]> = [
    [9, 19.8], [12, 19.8], [15, 19.8],
    [9, 25.4], [12, 25.4], [15, 25.4],
  ];
  const farmPlots: FarmPlot[] = plotCoords.map(([pcx, pcy], idx) => {
    const saved = save?.farmPlots?.[idx];
    return {
      index: idx,
      x: pcx * TILE_SIZE + TILE_SIZE / 2,
      y: pcy * TILE_SIZE + TILE_SIZE / 2,
      status: saved?.status ?? (idx === 0 ? 'ready' : idx === 1 ? 'growing' : 'empty'),
      seedKind: saved?.seedKind ?? 'blood_herb',
      progress: saved?.progress ?? (idx === 0 ? 1 : idx === 1 ? 0.55 : 0),
      growDuration: 25,
    };
  });

  const bambooCoords: Array<[number, number]> = [
    [49.5, 7.5], [51.8, 6.2], [54.2, 7.8], [56.5, 6.8],
    [50.2, 11.2], [53.2, 10.6], [55.8, 12.0], [58.0, 9.8],
    [49.8, 15.2], [53.0, 14.8], [56.2, 15.8], [51.2, 18.6],
    [55.0, 18.8], [59.5, 12.5], [61.2, 8.2],
  ];
  for (const [bc, br] of bambooCoords) addProp('bamboo', bc, br, { colW: 16, colH: 12 });

  const mapleCoords: Array<[number, number]> = [
    [50.2, 28.0], [53.8, 29.0], [57.2, 27.6], [51.5, 36.2],
    [55.4, 35.8], [59.8, 34.0], [64.2, 33.8], [66.8, 30.2],
    [67.2, 16.5], [65.4, 11.4], [62.2, 14.0], [58.6, 38.2],
    [67.0, 36.8], [49.8, 38.6],
  ];
  for (const [mc, mr] of mapleCoords) addProp('maple_tree', mc, mr, { colW: 24, colH: 16 });

  const pineCoords: Array<[number, number]> = [
    [22.5, 5.2], [31.5, 4.8], [39.0, 5.4], [43.0, 5.2],
    [22.8, 38.0], [31.2, 39.2], [39.2, 38.8], [43.2, 38.2],
    [4.6, 7.2], [11.2, 5.5], [17.4, 6.8], [4.5, 37.5],
    [13.5, 38.5], [18.0, 37.2], [67.8, 7.2], [68.2, 22.8],
  ];
  for (const [pcx, pcy] of pineCoords) addProp('pine_tree', pcx, pcy, { colW: 20, colH: 14 });

  const boulderCoords: Array<[number, number]> = [
    [52.5, 20.6], [56.8, 20.2], [54.2, 26.2], [58.2, 30.4],
    [60.8, 17.6], [64.5, 28.8], [16.8, 13.5], [7.2, 31.4],
  ];
  for (const [rc, rr] of boulderCoords) addProp('boulder', rc, rr, { colW: 28, colH: 18 });

  addProp('blood_altar', 62, 22.8, { collidable: false, colW: 0, colH: 0, glowColor: '#ef4444', glowRadius: 155 });
  addProp('brazier', 58.6, 20.2, { colW: 18, colH: 14, glowColor: '#ff5722', glowRadius: 118 });
  addProp('brazier', 65.4, 20.2, { colW: 18, colH: 14, glowColor: '#ff5722', glowRadius: 118 });
  addProp('brazier', 58.6, 25.8, { colW: 18, colH: 14, glowColor: '#ff5722', glowRadius: 118 });
  addProp('brazier', 65.4, 25.8, { colW: 18, colH: 14, glowColor: '#ff5722', glowRadius: 118 });
  addProp('crystal_purple', 60.2, 18.2, { colW: 18, colH: 14, glowColor: '#a855f7', glowRadius: 92 });
  addProp('crystal_purple', 63.8, 18.2, { colW: 18, colH: 14, glowColor: '#a855f7', glowRadius: 92 });

  for (let i = 0; i < 42; i++) {
    const fc = 4 + rand() * 63;
    const fr = 5 + rand() * 33;
    const tile = tiles[Math.floor(fr)][Math.floor(fc)];
    if (tile === 'grass' || tile === 'grass_dark' || tile === 'grass_mist' || tile === 'grass_autumn') {
      if (Math.hypot(fc - pc, fr - pr) > 7.5 && Math.hypot(fc - 62, fr - 23) > 7.2) {
        addProp('flower_wild', fc, fr, { collidable: false, colW: 0, colH: 0 });
      }
    }
  }

  const herbCoords: Array<[number, number, string]> = [
    [51.4, 17.0, 'Thanh Linh Thảo'],
    [54.8, 13.4, 'Tử Vụ Chi'],
    [55.6, 26.8, 'Xích Diễm Hoa'],
    [51.8, 30.8, 'Huyền Băng Thảo'],
    [58.0, 15.8, 'Ngọc Lộ Lan'],
    [59.5, 31.2, 'Hỏa Vân Sâm'],
  ];
  const herbs: HerbNode[] = herbCoords.map(([hc, hr, name], idx) => ({
    id: `herb_${idx}`,
    x: hc * TILE_SIZE + 16,
    y: hr * TILE_SIZE + 16,
    name,
    harvested: false,
    respawnTimer: 0,
  }));

  const npcs: NpcEntity[] = [
    {
      id: 'thanh_hu',
      name: 'Chưởng Môn Thanh Hư',
      title: 'Chưởng Môn Thanh Vân',
      role: 'story',
      x: 33 * TILE_SIZE + 16,
      y: 17.6 * TILE_SIZE,
      facing: 1,
      greeting: 'Thiên đạo vô thường, tu luyện cốt ở bền tâm. Có điều gì muốn hỏi vi sư chăng?',
      accent: '#e5c16a',
    },
    {
      id: 'mac_phong',
      name: 'Chấp Sự Mạc Phong',
      title: 'Hộ Sơn Chấp Sự',
      role: 'combat',
      x: 42.4 * TILE_SIZE + 16,
      y: 21.4 * TILE_SIZE,
      facing: -1,
      greeting: 'Rừng Yêu Thú phía Đông hung hiểm! Có thể báo danh Yêu Thú Công Thành bảo vệ cổng Đông tại chỗ ta!',
      accent: '#f87171',
    },
    {
      id: 'bach_lien',
      name: 'Dược Sư Bạch Liên',
      title: 'Chủ Quản Đan Dược',
      role: 'alchemy',
      x: 14.0 * TILE_SIZE + 16,
      y: 16.0 * TILE_SIZE,
      facing: 1,
      greeting: 'Động phủ có 6 ô Linh Điền, Lò Luyện Đan và Ổ Ấp Trứng. Cần đan dược, Tín Vật hay Hồ Ly cứ nói với ta!',
      accent: '#6be0c2',
    },
    {
      id: 'giam_khao',
      name: 'Giám Khảo Võ Đài',
      title: 'Chủ Trì Quân Anh Bảng',
      role: 'combat',
      x: 29.2 * TILE_SIZE + 16,
      y: 21.6 * TILE_SIZE,
      facing: 1,
      greeting: 'Quân Anh Bảng [T] và Boss Rush Tính Giờ đang mở! Sẵn sàng tranh phong chưa?',
      accent: '#fde047',
    },
    {
      id: 'chuong_quy',
      name: 'Chưởng Quỹ Bảo Các',
      title: 'Tàng Kinh Các & Đấu Giá',
      role: 'alchemy',
      x: 26.8 * TILE_SIZE + 16,
      y: 16.5 * TILE_SIZE,
      facing: 1,
      greeting: 'Hoan nghênh tới Bảo Các! Tàng Kinh Các có 4 Bí Kíp bị động và Phiên Đấu Giá Tu Tiên cực hiếm!',
      accent: '#fbbf24',
    },
    {
      id: 'thiet_chuy',
      name: 'Luyện Khí Sư Thiết Chùy',
      title: 'Lò Rèn Thần Binh',
      role: 'combat',
      x: 39.2 * TILE_SIZE + 16,
      y: 26.5 * TILE_SIZE,
      facing: -1,
      greeting: 'Đem Long Châu, Vảy Rồng và Linh Ngọc tới đây! Lão phu rèn cho ngươi Thần Binh Ngũ Hành!',
      accent: '#fb923c',
    },
    {
      id: 'thien_co',
      name: 'Thiên Cơ Lão Nhân',
      title: 'Chiêm Bốc Quẻ Hôm Nay',
      role: 'story',
      x: 36.2 * TILE_SIZE + 16,
      y: 23.6 * TILE_SIZE,
      facing: -1,
      greeting: 'Thiên cơ bất khả lộ! Mỗi ngày lão phu gieo 1 quẻ miễn phí định cát hung tu luyện cho ngươi!',
      accent: '#38bdf8',
    },
  ];

  const initialEnemies: EnemyEntity[] = [
    makeEnemy('e_wolf_1', 'wolf', 54.0, 22.8, 'Sói Hoang Yêu', 'Luyện Khí 1', 1, 70, 9, 86, 15, 16, 8, rand),
    makeEnemy('e_wolf_2', 'wolf', 54.0, 17.4, 'Sói Hoang Yêu', 'Luyện Khí 1', 1, 74, 10, 88, 15, 18, 9, rand),
    makeEnemy('e_wolf_3', 'wolf', 51.8, 29.0, 'Sói Hoang Yêu', 'Luyện Khí 2', 2, 85, 12, 90, 15, 22, 10, rand),
    makeEnemy('e_fox_1', 'fox', 56.4, 24.4, 'Xích Hỏa Hồ', 'Luyện Khí 2', 2, 78, 13, 76, 15, 24, 12, rand),
    makeEnemy('e_fox_2', 'fox', 57.2, 14.0, 'Xích Hỏa Hồ', 'Luyện Khí 3', 3, 96, 16, 78, 15, 28, 14, rand),
    makeEnemy('e_bear_1', 'bear', 55.2, 33.4, 'Mộc Giáp Hùng', 'Trúc Cơ', 4, 165, 20, 56, 20, 38, 22, rand),
    makeEnemy('e_bear_2', 'bear', 58.0, 29.2, 'Mộc Giáp Hùng', 'Trúc Cơ', 4, 175, 22, 56, 20, 42, 24, rand),
    makeEnemy('e_boss_dragon', 'dragon_boss', 62.5, 23.0, 'Thanh Long Yêu Tôn', 'Boss Long Đàm', 8, 620, 34, 72, 28, 210, 160, rand),
  ];

  const lightSources: Array<{ x: number; y: number; color: string; radius: number }> = [
    { x: FORMATION_CENTER_TILE.col * TILE_SIZE + 16, y: FORMATION_CENTER_TILE.row * TILE_SIZE + 16, color: '#6be0c2', radius: 195 },
    { x: FORMATION_CENTER_TILE.col * TILE_SIZE + 16, y: FORMATION_CENTER_TILE.row * TILE_SIZE + 16, color: '#f3d27a', radius: 110 },
  ];
  for (const p of props) {
    if (p.glowColor && p.glowRadius) {
      lightSources.push({ x: p.x, y: p.y - 26, color: p.glowColor, radius: p.glowRadius });
    }
  }

  return {
    tiles,
    props,
    farmPlots,
    herbs,
    npcs,
    initialEnemies,
    lightSources,
    playerSpawn: {
      x: FORMATION_CENTER_TILE.col * TILE_SIZE + 16,
      y: FORMATION_CENTER_TILE.row * TILE_SIZE + 72,
    },
  };
}

export function buildSnowMap(): WorldMapData {
  const rand = seededRand(889911);
  const tiles: TileType[][] = Array.from({ length: SNOW_ROWS }, () =>
    Array.from({ length: SNOW_COLS }, () => 'snow' as TileType)
  );

  for (let r = 0; r < SNOW_ROWS; r++) {
    for (let c = 0; c < SNOW_COLS; c++) {
      if (r <= 1 || r >= SNOW_ROWS - 2 || c <= 1 || c >= SNOW_COLS - 2) {
        tiles[r][c] = 'cliff';
        continue;
      }
      const distCenter = Math.hypot(c - 24, r - 17);
      if (distCenter < 5.6) tiles[r][c] = 'ice';
      else if (distCenter < 8.5) tiles[r][c] = 'snow_path';
      else if (Math.sin(c * 0.4) * Math.cos(r * 0.45) > 0.25) tiles[r][c] = 'snow_deep';
    }
  }
  for (let r = 17; r <= 27; r++) {
    for (let c = 23; c <= 25; c++) {
      if (tiles[r][c] !== 'ice') tiles[r][c] = 'snow_path';
    }
  }

  const props: WorldProp[] = [];
  let seq = 0;
  const add = (kind: WorldProp['kind'], col: number, row: number, opts?: Partial<WorldProp>) => {
    props.push({
      id: `snow_${++seq}`,
      kind,
      x: col * TILE_SIZE + 16,
      y: row * TILE_SIZE + 32,
      collidable: opts?.collidable ?? true,
      colW: opts?.colW ?? 22,
      colH: opts?.colH ?? 14,
      glowColor: opts?.glowColor,
      glowRadius: opts?.glowRadius,
    });
  };
  add('ice_lotus', 24, 16.4, { collidable: false, colW: 0, colH: 0, glowColor: '#7dd3fc', glowRadius: 195 });
  for (const [pc, pr] of [[16, 12], [32, 12], [16, 22], [32, 22], [10, 17], [38, 17], [24, 7]] as Array<[number, number]>) {
    add('ice_pillar_prop', pc, pr, { colW: 20, colH: 14, glowColor: '#38bdf8', glowRadius: 120 });
  }
  for (let i = 0; i < 36; i++) {
    const tc = 4 + rand() * (SNOW_COLS - 8);
    const tr = 4 + rand() * (SNOW_ROWS - 8);
    if (Math.hypot(tc - 24, tr - 17) > 9.8 && !(tc >= 21 && tc <= 27 && tr >= 20 && tr <= 27)) {
      add('snow_pine', tc, tr, { colW: 20, colH: 14 });
    }
  }

  const initialEnemies: EnemyEntity[] = [
    makeEnemy('s_ape_1', 'snow_ape', 14, 16, 'Tuyết Viên', 'Trúc Cơ sơ kỳ', 6, 175, 24, 108, 17, 52, 32, rand),
    makeEnemy('s_ape_2', 'snow_ape', 34, 16, 'Tuyết Viên', 'Trúc Cơ sơ kỳ', 6, 180, 25, 110, 17, 54, 34, rand),
    makeEnemy('s_ape_3', 'snow_ape', 18, 25, 'Tuyết Viên', 'Trúc Cơ sơ kỳ', 7, 195, 26, 112, 17, 58, 36, rand),
    makeEnemy('s_golem_1', 'ice_golem', 30, 10, 'Băng Phách Cự Nhân', 'Trúc Cơ trung kỳ', 9, 320, 34, 58, 23, 88, 56, rand),
    makeEnemy('s_golem_2', 'ice_golem', 14, 9, 'Băng Phách Cự Nhân', 'Trúc Cơ trung kỳ', 9, 320, 34, 58, 23, 88, 56, rand),
    makeEnemy('s_golem_3', 'ice_golem', 34, 26, 'Băng Phách Cự Nhân', 'Trúc Cơ trung kỳ', 9, 340, 36, 58, 23, 94, 60, rand),
  ];

  const lightSources = props
    .filter((p) => p.glowColor && p.glowRadius)
    .map((p) => ({ x: p.x, y: p.y - 24, color: p.glowColor!, radius: p.glowRadius! }));

  return {
    tiles,
    props,
    farmPlots: [],
    herbs: [],
    npcs: [],
    initialEnemies,
    lightSources,
    playerSpawn: { x: 24 * TILE_SIZE + 16, y: 24 * TILE_SIZE },
  };
}

export function buildArenaMap(): WorldMapData {
  const tiles: TileType[][] = Array.from({ length: ARENA_ROWS }, () =>
    Array.from({ length: ARENA_COLS }, () => 'grass_mist' as TileType)
  );
  for (let r = 0; r < ARENA_ROWS; r++) {
    for (let c = 0; c < ARENA_COLS; c++) {
      if (r <= 1 || r >= ARENA_ROWS - 2 || c <= 1 || c >= ARENA_COLS - 2) {
        tiles[r][c] = 'cliff';
        continue;
      }
      if (r >= 4 && r <= ARENA_ROWS - 5 && c >= 5 && c <= ARENA_COLS - 6) tiles[r][c] = 'stone_path';
      if (r >= 6 && r <= ARENA_ROWS - 7 && c >= 7 && c <= ARENA_COLS - 8) {
        const isEdge = r === 6 || r === ARENA_ROWS - 7 || c === 7 || c === ARENA_COLS - 8;
        tiles[r][c] = isEdge ? 'plaza_border' : 'plaza_stone';
      }
    }
  }
  const props: WorldProp[] = [];
  let seq = 0;
  const add = (kind: WorldProp['kind'], col: number, row: number, opts?: Partial<WorldProp>) => {
    props.push({
      id: `arena_${++seq}`,
      kind,
      x: col * TILE_SIZE + 16,
      y: row * TILE_SIZE + 32,
      collidable: opts?.collidable ?? false,
      colW: opts?.colW ?? 0,
      colH: opts?.colH ?? 0,
      glowColor: opts?.glowColor,
      glowRadius: opts?.glowRadius,
    });
  };
  add('dragon_pillar', 7.2, 6.2, { collidable: true, colW: 24, colH: 18, glowColor: '#ff8a4c', glowRadius: 155 });
  add('dragon_pillar', ARENA_COLS - 8.2, 6.2, { collidable: true, colW: 24, colH: 18, glowColor: '#ff8a4c', glowRadius: 155 });
  add('dragon_pillar', 7.2, ARENA_ROWS - 6.8, { collidable: true, colW: 24, colH: 18, glowColor: '#ff8a4c', glowRadius: 155 });
  add('dragon_pillar', ARENA_COLS - 8.2, ARENA_ROWS - 6.8, { collidable: true, colW: 24, colH: 18, glowColor: '#ff8a4c', glowRadius: 155 });
  add('banner', 12, 4.0);
  add('banner', ARENA_COLS - 13, 4.0);
  add('lantern', 16, 4.1, { glowColor: '#ff7043', glowRadius: 115 });
  add('lantern', ARENA_COLS - 17, 4.1, { glowColor: '#ff7043', glowRadius: 115 });
  add('peach_tree', 3.4, 7.2);
  add('peach_tree', ARENA_COLS - 4.4, 7.2);
  add('peach_tree', 3.4, ARENA_ROWS - 6.5);
  add('peach_tree', ARENA_COLS - 4.4, ARENA_ROWS - 6.5);
  for (let c = 9; c <= ARENA_COLS - 10; c += 2) {
    if (c < 16 || c > 19) add('arena_spectator', c, 5.1);
    if (c !== 17 && c !== 18) add('arena_spectator', c, ARENA_ROWS - 4.8);
  }
  for (let r = 9; r <= ARENA_ROWS - 10; r += 3) {
    add('arena_spectator', 5.2, r);
    add('arena_spectator', ARENA_COLS - 6.2, r);
  }
  const lightSources = [
    { x: ARENA_CENTER.x, y: ARENA_CENTER.y, color: '#fde68a', radius: 220 },
    ...props.filter((p) => p.glowColor && p.glowRadius).map((p) => ({ x: p.x, y: p.y - 42, color: p.glowColor!, radius: p.glowRadius! })),
  ];
  return {
    tiles,
    props,
    farmPlots: [],
    herbs: [],
    npcs: [],
    initialEnemies: [],
    lightSources,
    playerSpawn: { x: ARENA_CENTER.x - 170, y: ARENA_CENTER.y },
  };
}

// Lượt 10: Bí Cảnh Tiên Khư (Extraction map)
export function buildTienKhuMap(): WorldMapData {
  const rand = seededRand(Date.now() & 0xffff);
  const tiles: TileType[][] = Array.from({ length: TIEN_KHU_ROWS }, () =>
    Array.from({ length: TIEN_KHU_COLS }, () => 'ruin_dark' as TileType)
  );
  for (let r = 0; r < TIEN_KHU_ROWS; r++) {
    for (let c = 0; c < TIEN_KHU_COLS; c++) {
      if (r <= 1 || r >= TIEN_KHU_ROWS - 2 || c <= 1 || c >= TIEN_KHU_COLS - 2) {
        tiles[r][c] = 'cliff';
        continue;
      }
      if ((c >= 12 && c <= 42 && r >= 16 && r <= 23) || Math.hypot(c - 27, r - 20) < 9.5) {
        tiles[r][c] = 'ruin_stone';
      } else if (Math.sin(c * 0.4) * Math.cos(r * 0.4) > 0.25) {
        tiles[r][c] = 'ruin_stone';
      }
    }
  }

  const props: WorldProp[] = [];
  let seq = 0;
  const add = (kind: WorldProp['kind'], col: number, row: number, opts?: Partial<WorldProp>) => {
    props.push({
      id: `xk_${++seq}`,
      kind,
      x: col * TILE_SIZE + 16,
      y: row * TILE_SIZE + 32,
      collidable: opts?.collidable ?? true,
      colW: opts?.colW ?? 22,
      colH: opts?.colH ?? 16,
      glowColor: opts?.glowColor,
      glowRadius: opts?.glowRadius,
      interactable: opts?.interactable,
      label: opts?.label,
      chestOpened: false,
    });
  };

  add('blood_altar', 27, 20, { collidable: false, colW: 0, colH: 0, glowColor: '#a855f7', glowRadius: 150 });
  // 6 Rương Cổ Bảo rải rác
  const chestSpots: Array<[number, number]> = [
    [13, 8], [40, 8], [27, 17], [15, 31], [41, 30], [46, 20],
  ];
  chestSpots.forEach(([cc, cr], i) => {
    add('ancient_chest', cc, cr, {
      colW: 28,
      colH: 18,
      interactable: 'ancient_chest',
      label: `Rương Cổ Bảo #${i + 1}`,
      glowColor: '#facc15',
      glowRadius: 95,
    });
  });

  // Random extraction circle corner
  const extractCorners: Array<[number, number]> = [
    [45, 7], [46, 33], [10, 33],
  ];
  const chosenCorner = extractCorners[Math.floor(rand() * extractCorners.length)];
  add('extract_circle', chosenCorner[0], chosenCorner[1], {
    collidable: false,
    colW: 0,
    colH: 0,
    glowColor: '#4ade80',
    glowRadius: 145,
  });

  // Braziers & purple crystals
  for (const [bc, br] of [[18, 16], [36, 16], [18, 24], [36, 24], [10, 12], [43, 28]] as Array<[number, number]>) {
    add('brazier', bc, br, { colW: 18, colH: 14, glowColor: '#f97316', glowRadius: 110 });
  }
  for (const [pc, pr] of [[24, 10], [30, 29], [11, 24], [38, 12]] as Array<[number, number]>) {
    add('crystal_purple', pc, pr, { colW: 18, colH: 14, glowColor: '#c084fc', glowRadius: 100 });
  }

  const initialEnemies: EnemyEntity[] = chestSpots.map(([cc, cr], idx) =>
    makeEnemy(
      `xk_guard_${idx}`,
      'ruin_guardian',
      Math.min(TIEN_KHU_COLS - 4, cc + 2),
      cr,
      'Tinh Anh Thủ Hộ',
      'Trúc Cơ · Tinh Anh',
      7 + idx,
      240 + idx * 25,
      28 + idx * 3,
      82,
      20,
      70,
      45,
      rand
    )
  );

  const lightSources = props
    .filter((p) => p.glowColor && p.glowRadius)
    .map((p) => ({ x: p.x, y: p.y - 16, color: p.glowColor!, radius: p.glowRadius! }));

  return {
    tiles,
    props,
    farmPlots: [],
    herbs: [],
    npcs: [],
    initialEnemies,
    lightSources,
    playerSpawn: { x: 7 * TILE_SIZE + 16, y: 20 * TILE_SIZE + 16 },
    extractPos: { x: chosenCorner[0] * TILE_SIZE + 16, y: chosenCorner[1] * TILE_SIZE + 32 },
  };
}

// Lượt 14: Thiên Ma Điện (Final Boss Arena)
export function buildThienMaDienMap(): WorldMapData {
  const rand = seededRand(999111);
  const tiles: TileType[][] = Array.from({ length: THIEN_MA_ROWS }, () =>
    Array.from({ length: THIEN_MA_COLS }, () => 'demon_floor' as TileType)
  );
  for (let r = 0; r < THIEN_MA_ROWS; r++) {
    for (let c = 0; c < THIEN_MA_COLS; c++) {
      if (r <= 1 || r >= THIEN_MA_ROWS - 2 || c <= 1 || c >= THIEN_MA_COLS - 2) {
        tiles[r][c] = 'cliff';
      } else if ((c <= 5 || c >= THIEN_MA_COLS - 6) && (r + c) % 4 === 0) {
        tiles[r][c] = 'lava_crack';
      }
    }
  }
  const props: WorldProp[] = [];
  let seq = 0;
  const add = (kind: WorldProp['kind'], col: number, row: number, opts?: Partial<WorldProp>) => {
    props.push({
      id: `tmd_${++seq}`,
      kind,
      x: col * TILE_SIZE + 16,
      y: row * TILE_SIZE + 32,
      collidable: opts?.collidable ?? true,
      colW: opts?.colW ?? 26,
      colH: opts?.colH ?? 18,
      glowColor: opts?.glowColor,
      glowRadius: opts?.glowRadius,
    });
  };
  add('demon_throne', THIEN_MA_COLS / 2, 6, { colW: 72, colH: 34, glowColor: '#dc2626', glowRadius: 170 });
  for (const r of [9, 15, 21]) {
    add('demon_pillar', 9, r, { glowColor: '#f97316', glowRadius: 125 });
    add('demon_pillar', THIEN_MA_COLS - 10, r, { glowColor: '#f97316', glowRadius: 125 });
  }

  const initialEnemies: EnemyEntity[] = [
    makeEnemy(
      'boss_thien_ma_de',
      'ma_de_boss',
      THIEN_MA_COLS / 2,
      12,
      'Thiên Ma Đế - Ma Tôn Diệt Thế',
      'Boss Cuối · Ma Tôn',
      15,
      1850,
      48,
      86,
      30,
      600,
      450,
      rand
    ),
  ];

  const lightSources = props
    .filter((p) => p.glowColor && p.glowRadius)
    .map((p) => ({ x: p.x, y: p.y - 24, color: p.glowColor!, radius: p.glowRadius! }));

  return {
    tiles,
    props,
    farmPlots: [],
    herbs: [],
    npcs: [],
    initialEnemies,
    lightSources,
    playerSpawn: { x: (THIEN_MA_COLS / 2) * TILE_SIZE, y: (THIEN_MA_ROWS - 5) * TILE_SIZE },
  };
}

// Lượt 16: Tháp Trấn Yêu
export function buildTowerMap(): WorldMapData {
  const tiles: TileType[][] = Array.from({ length: TOWER_ROWS }, () =>
    Array.from({ length: TOWER_COLS }, () => 'tower_floor' as TileType)
  );
  for (let r = 0; r < TOWER_ROWS; r++) {
    for (let c = 0; c < TOWER_COLS; c++) {
      const d = Math.hypot(c - TOWER_COLS / 2, r - TOWER_ROWS / 2);
      if (r <= 1 || r >= TOWER_ROWS - 2 || c <= 1 || c >= TOWER_COLS - 2 || d > 11.8) {
        tiles[r][c] = 'cliff';
      } else if (d > 10.6) {
        tiles[r][c] = 'plaza_border';
      }
    }
  }
  const props: WorldProp[] = [];
  const pillarOffsets = [
    [-6, -5], [6, -5], [-6, 5], [6, 5],
  ];
  pillarOffsets.forEach(([dc, dr], idx) => {
    props.push({
      id: `tw_p_${idx}`,
      kind: 'crystal_purple',
      x: (TOWER_COLS / 2 + dc) * TILE_SIZE,
      y: (TOWER_ROWS / 2 + dr) * TILE_SIZE,
      collidable: true,
      colW: 20,
      colH: 14,
      glowColor: '#a855f7',
      glowRadius: 115,
    });
  });

  return {
    tiles,
    props,
    farmPlots: [],
    herbs: [],
    npcs: [],
    initialEnemies: [],
    lightSources: props.map((p) => ({ x: p.x, y: p.y - 16, color: p.glowColor!, radius: p.glowRadius! })),
    playerSpawn: { x: TOWER_CENTER.x, y: TOWER_CENTER.y + 110 },
  };
}

// Lượt 23: Sa Mạc Cổ Mộ
export function buildSaMacMap(): WorldMapData {
  const rand = seededRand(774422);
  const tiles: TileType[][] = Array.from({ length: SA_MAC_ROWS }, () =>
    Array.from({ length: SA_MAC_COLS }, () => 'sand' as TileType)
  );
  for (let r = 0; r < SA_MAC_ROWS; r++) {
    for (let c = 0; c < SA_MAC_COLS; c++) {
      if (r <= 1 || r >= SA_MAC_ROWS - 2 || c <= 1 || c >= SA_MAC_COLS - 2) {
        tiles[r][c] = 'cliff';
        continue;
      }
      const dOasis = Math.hypot(c - 11, r - 18);
      const dBoss = Math.hypot(c - 41, r - 18);
      if (dOasis < 2.6) tiles[r][c] = 'oasis_water';
      else if (dOasis < 5.4) tiles[r][c] = 'oasis_grass';
      else if (dBoss < 6.4) tiles[r][c] = 'altar_stone';
      else if (Math.sin(c * 0.35 + r * 0.25) > 0.35) tiles[r][c] = 'sand_dune';
    }
  }

  const props: WorldProp[] = [];
  let seq = 0;
  const add = (kind: WorldProp['kind'], col: number, row: number, opts?: Partial<WorldProp>) => {
    props.push({
      id: `sm_${++seq}`,
      kind,
      x: col * TILE_SIZE + 16,
      y: row * TILE_SIZE + 32,
      collidable: opts?.collidable ?? true,
      colW: opts?.colW ?? 20,
      colH: opts?.colH ?? 14,
      glowColor: opts?.glowColor,
      glowRadius: opts?.glowRadius,
    });
  };
  add('oasis_palm', 7.5, 14.8);
  add('oasis_palm', 14.2, 15.0);
  add('oasis_palm', 8.0, 21.8);
  add('desert_ruin_gate', 34.5, 18.0, { collidable: false, colW: 0, colH: 0, glowColor: '#f59e0b', glowRadius: 120 });

  for (let i = 0; i < 18; i++) {
    const cc = 17 + rand() * 18;
    const cr = 5 + rand() * 26;
    if (Math.hypot(cc - 41, cr - 18) > 7.5) {
      add(i % 3 === 0 ? 'skeleton_prop' : i % 3 === 1 ? 'dead_tree' : 'cactus', cc, cr, {
        collidable: i % 3 !== 0,
        colW: 16,
        colH: 12,
      });
    }
  }

  const initialEnemies: EnemyEntity[] = [
    makeEnemy('sm_mum_1', 'sand_mummy', 22, 12, 'Kim Sa Thi Vương', 'Trúc Cơ', 6, 220, 26, 72, 16, 65, 38, rand),
    makeEnemy('sm_mum_2', 'sand_mummy', 24, 24, 'Kim Sa Thi Vương', 'Trúc Cơ', 6, 230, 28, 74, 16, 68, 40, rand),
    makeEnemy('sm_liz_1', 'sand_lizard', 30, 14, 'Hỏa Giáp Tích Dịch', 'Kim Đan sơ', 8, 290, 32, 84, 18, 86, 52, rand),
    makeEnemy('sm_liz_2', 'sand_lizard', 31, 23, 'Hỏa Giáp Tích Dịch', 'Kim Đan sơ', 8, 300, 34, 86, 18, 90, 54, rand),
    makeEnemy(
      'boss_sa_vuong',
      'scorpion_boss',
      SA_MAC_BOSS_CENTER.x / TILE_SIZE,
      SA_MAC_BOSS_CENTER.y / TILE_SIZE,
      'Sa Vương Bọ Cạp Khổng Lồ',
      'Boss Cổ Mộ',
      11,
      980,
      38,
      78,
      28,
      310,
      240,
      rand
    ),
  ];

  const lightSources = [
    { x: SA_MAC_OASIS_CENTER.x, y: SA_MAC_OASIS_CENTER.y, color: '#67e8f9', radius: 160 },
    ...props.filter((p) => p.glowColor && p.glowRadius).map((p) => ({ x: p.x, y: p.y - 20, color: p.glowColor!, radius: p.glowRadius! })),
  ];

  return {
    tiles,
    props,
    farmPlots: [],
    herbs: [],
    npcs: [],
    initialEnemies,
    lightSources,
    playerSpawn: { x: 9 * TILE_SIZE + 16, y: 18 * TILE_SIZE + 16 },
  };
}

// Lượt 27: Cổ Chiến Trường Vạn Tiên 5v5
export function buildBattlefieldMap(): WorldMapData {
  const rand = seededRand(272727);
  const tiles: TileType[][] = Array.from({ length: BATTLEFIELD_ROWS }, () =>
    Array.from({ length: BATTLEFIELD_COLS }, () => 'battle_ground' as TileType)
  );
  for (let r = 0; r < BATTLEFIELD_ROWS; r++) {
    for (let c = 0; c < BATTLEFIELD_COLS; c++) {
      if (r <= 1 || r >= BATTLEFIELD_ROWS - 2 || c <= 1 || c >= BATTLEFIELD_COLS - 2) {
        tiles[r][c] = 'cliff';
        continue;
      }
      if ((c >= 4 && c <= 9 && r >= 15 && r <= 23) || (c >= BATTLEFIELD_COLS - 10 && c <= BATTLEFIELD_COLS - 5 && r >= 15 && r <= 23)) {
        tiles[r][c] = 'plaza_stone';
      } else if (r === 9 || r === 19 || r === 29 || c === 27) {
        tiles[r][c] = 'stone_path';
      } else if (Math.sin(c * 0.4) * Math.cos(r * 0.35) > 0.3) {
        tiles[r][c] = 'charred_ground';
      }
    }
  }

  const props: WorldProp[] = [];
  let seq = 0;
  const add = (kind: WorldProp['kind'], col: number, row: number, opts?: Partial<WorldProp>) => {
    props.push({
      id: `bf_${++seq}`,
      kind,
      x: col * TILE_SIZE + 16,
      y: row * TILE_SIZE + 32,
      collidable: opts?.collidable ?? false,
      colW: opts?.colW ?? 0,
      colH: opts?.colH ?? 0,
      glowColor: opts?.glowColor,
      glowRadius: opts?.glowRadius,
      label: opts?.label,
    });
  };

  add('capture_flag', 27, 9, { glowColor: '#facc15', glowRadius: 115, label: 'Cờ Thượng (Top)' });
  add('capture_flag', 27, 19, { glowColor: '#facc15', glowRadius: 125, label: 'Cờ Trung (Mid)' });
  add('capture_flag', 27, 29, { glowColor: '#facc15', glowRadius: 115, label: 'Cờ Hạ (Bot)' });

  for (let i = 0; i < 16; i++) {
    const sc = 12 + rand() * 30;
    const sr = 5 + rand() * 28;
    if (Math.abs(sr - 9) > 2 && Math.abs(sr - 19) > 2 && Math.abs(sr - 29) > 2) {
      add(i % 4 === 0 ? 'brazier' : 'broken_sword', sc, sr, {
        collidable: i % 4 === 0,
        colW: i % 4 === 0 ? 18 : 0,
        colH: i % 4 === 0 ? 14 : 0,
        glowColor: i % 4 === 0 ? '#f97316' : undefined,
        glowRadius: i % 4 === 0 ? 95 : undefined,
      });
    }
  }

  const lightSources = props
    .filter((p) => p.glowColor && p.glowRadius)
    .map((p) => ({ x: p.x, y: p.y - 20, color: p.glowColor!, radius: p.glowRadius! }));

  return {
    tiles,
    props,
    farmPlots: [],
    herbs: [],
    npcs: [],
    initialEnemies: [],
    lightSources,
    playerSpawn: { x: 7 * TILE_SIZE + 16, y: 19 * TILE_SIZE + 16 },
  };
}

// Lượt 33: Đông Hải Tiên Đảo
export function buildDongHaiMap(): WorldMapData {
  const rand = seededRand(333333);
  const tiles: TileType[][] = Array.from({ length: DONG_HAI_ROWS }, () =>
    Array.from({ length: DONG_HAI_COLS }, () => 'deep_sea' as TileType)
  );

  for (let r = 0; r < DONG_HAI_ROWS; r++) {
    for (let c = 0; c < DONG_HAI_COLS; c++) {
      if (r <= 1 || r >= DONG_HAI_ROWS - 2 || c <= 1 || c >= DONG_HAI_COLS - 2) {
        tiles[r][c] = 'cliff';
        continue;
      }
      const dWest = Math.hypot((c - 11) / 1.15, r - 19);
      const dMid = Math.hypot((c - 27) / 1.15, r - 19);
      const dEast = Math.hypot((c - 43) / 1.1, r - 19);
      if (dWest < 6.4 || dMid < 6.6 || dEast < 7.2) {
        tiles[r][c] = dMid < 4.0 || dEast < 4.5 ? 'plaza_stone' : 'coral_sand';
      } else if (dWest < 7.8 || dMid < 8.0 || dEast < 8.6) {
        tiles[r][c] = 'shallow_sea';
      }
    }
  }

  // Wooden bridges connecting West <-> Mid <-> East islands
  for (let r = 18; r <= 20; r++) {
    for (let c = 15; c <= 40; c++) {
      if (tiles[r][c] === 'deep_sea' || tiles[r][c] === 'shallow_sea') {
        tiles[r][c] = 'bridge';
      }
    }
  }

  const props: WorldProp[] = [];
  let seq = 0;
  const add = (kind: WorldProp['kind'], col: number, row: number, opts?: Partial<WorldProp>) => {
    props.push({
      id: `dh_${++seq}`,
      kind,
      x: col * TILE_SIZE + 16,
      y: row * TILE_SIZE + 32,
      collidable: opts?.collidable ?? true,
      colW: opts?.colW ?? 22,
      colH: opts?.colH ?? 14,
      glowColor: opts?.glowColor,
      glowRadius: opts?.glowRadius,
      interactable: opts?.interactable,
      label: opts?.label,
    });
  };

  add('thuy_dinh', 27, 16.5, { colW: 76, colH: 34, glowColor: '#67e8f9', glowRadius: 150 });
  add('fishing_dock', 16.8, 22.8, {
    collidable: false,
    colW: 0,
    colH: 0,
    interactable: 'fishing_dock',
    label: 'Bến Câu Đông Hải',
    glowColor: '#38bdf8',
    glowRadius: 95,
  });

  for (const [pc, pr] of [[8, 15], [14, 15], [9, 23], [23, 23], [31, 23]] as Array<[number, number]>) {
    add('oasis_palm', pc, pr, { colW: 18, colH: 12 });
  }
  for (const [cc, cr] of [[12, 24], [24, 15], [30, 15], [38, 14], [38, 24], [47, 14], [47, 24]] as Array<[number, number]>) {
    add('coral', cc, cr, { collidable: false, colW: 0, colH: 0, glowColor: '#fb7185', glowRadius: 65 });
  }

  const initialEnemies: EnemyEntity[] = [
    makeEnemy('dh_serp_1', 'sea_serpent', 25, 22, 'Giao Xà Đông Hải', 'Kim Đan sơ', 9, 340, 36, 94, 17, 105, 65, rand),
    makeEnemy('dh_serp_2', 'sea_serpent', 29, 16, 'Giao Xà Đông Hải', 'Kim Đan sơ', 9, 355, 38, 94, 17, 110, 68, rand),
    makeEnemy('dh_serp_3', 'sea_serpent', 38, 22, 'Giao Xà Đông Hải', 'Kim Đan trung', 10, 390, 40, 96, 17, 120, 74, rand),
    makeEnemy('dh_turtle_1', 'turtle_beast', 24, 17, 'Quy Thần Hộ Hải', 'Kim Đan trung', 10, 490, 34, 62, 22, 130, 82, rand),
    makeEnemy('dh_turtle_2', 'turtle_beast', 39, 16, 'Quy Thần Hộ Hải', 'Kim Đan hậu', 11, 520, 36, 62, 22, 140, 88, rand),
    makeEnemy(
      'boss_dong_hai_giao_vuong',
      'dong_hai_giao_vuong',
      DONG_HAI_BOSS_CENTER.x / TILE_SIZE,
      DONG_HAI_BOSS_CENTER.y / TILE_SIZE,
      'Đông Hải Giao Vương',
      'Boss Đông Hải · Nguyên Anh',
      13,
      1420,
      46,
      86,
      30,
      420,
      240,
      rand
    ),
  ];

  const lightSources = props
    .filter((p) => p.glowColor && p.glowRadius)
    .map((p) => ({ x: p.x, y: p.y - 20, color: p.glowColor!, radius: p.glowRadius! }));

  return {
    tiles,
    props,
    farmPlots: [],
    herbs: [],
    npcs: [],
    initialEnemies,
    lightSources,
    playerSpawn: { x: 11 * TILE_SIZE + 16, y: 19 * TILE_SIZE + 16 },
  };
}
