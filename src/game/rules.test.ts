import assert from 'node:assert/strict';
import test from 'node:test';
import { CHECKIN_REWARDS, findGiftcode } from '../data/giftcodes';
import { hashPasswordSha256 } from './authService';
import { getGuildLevelBuffPct } from './guildService';
import {
  advanceFarmPlot,
  applyBreakthrough,
  canBreakthrough,
  canCraftRecipe,
  canTeleportToZone,
  canUnlockMount,
  computeDamage,
  computeDayNightState,
  computeMountSpeedMult,
  computeOfflineSectRewards,
  computeSlowedSpeed,
  computeTribulationFailure,
  computeTribulationStrikeDamage,
  createDefaultSave,
  evaluateAlchemyQuality,
  getZoneForTile,
  migrateSave,
  migrateSaveData,
} from './rules';
import { getTribulationConfig } from './BreakthroughVFX';
import {
  compareEquipDelta,
  computePlayerTotalStats,
  createEquipItem,
  createForgedMythicItem,
  evaluateBossRushGrade,
  quickSalvageBag,
  rollBossDropPackage,
  rollRarityForContext,
} from './LootSystem';
import { advanceStoryEvent, createInitialStoryQuests, getNpcQuestMarker } from './storyQuests';
import {
  advanceTournamentAfterPlayerResult,
  computeArenaOpponentStats,
  createTournament,
  getMatchOpponent,
  getPlayerNextMatch,
} from './tournament';
import {
  computeCodexCompletionPct,
  decodeAndValidateSave,
  encodeSaveBase64,
  pickThreeTowerBuffs,
} from './WorldEventsData';
import {
  BATTLE_TALISMANS,
  computeMeridianBonuses,
  computeSectSetBonuses,
  computeTotalMeridianPoints,
  createDailyQuestsForDate,
  DAILY_FORTUNES,
  FORMATIONS,
  getDaoTamTier,
  getSectRankForMerit,
  MERIDIAN_NODES,
  MERIT_SET_SLOTS,
  SECT_ORDER,
  SECTS,
  advanceDailyQuests,
} from './SectMeridianData';
import {
  createSectSetItem,
  fuseThreeEquipItems,
  rerollEquipAffixes,
} from './LootSystem';
import {
  SHARED_STASH_CAPACITY,
  StorageLike,
  canGuestContinue,
  createSaveInSlot,
  deleteSaveSlot,
  depositToSharedStash,
  encodeAccountBase64,
  importSaveOrAccountPayload,
  isCurrentUserGuest,
  isValidStartedSave,
  listSlotSummaries,
  loadAccountStore,
  switchActiveSlot,
  withdrawFromSharedStash,
} from './saveSlots';
import { ACCOUNT_SAVE_KEY, INITIAL_SAVE_KEY, WEAPON_ORDER } from './data';

function createMemoryStorage(): StorageLike & { dump: () => Record<string, string> } {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

test('realm breakthrough advances cleanly through 9-realm chain', () => {
  assert.equal(canBreakthrough(0, 50), false);
  assert.equal(canBreakthrough(0, 60), true);
  assert.equal(canBreakthrough(0, 60, 5), false); // blocked during Tĩnh Dưỡng
  const res = applyBreakthrough(0, 72);
  assert.equal(res.success, true);
  assert.equal(res.newRealmIndex, 1);
  assert.equal(res.remainingTuVi, 12);
  assert.equal(res.realmName, 'Luyện Khí tầng 2');
});

test('major breakthrough flags Luyện Khí tầng 3 -> Trúc Cơ Sơ Kỳ', () => {
  const res = applyBreakthrough(2, 195);
  assert.equal(res.success, true);
  assert.equal(res.newRealmIndex, 3);
  assert.equal(res.isMajor, true);
  assert.equal(res.realmName, 'Trúc Cơ Sơ Kỳ');
});

test('tribulation bolt mitigation scales with Hộ Kiếp Đan and Space parry', () => {
  const raw = computeTribulationStrikeDamage({ maxHp: 200, totalStrikes: 6, guardBuffPct: 0, parried: false });
  const guarded = computeTribulationStrikeDamage({ maxHp: 200, totalStrikes: 6, guardBuffPct: 50, parried: false });
  const parried = computeTribulationStrikeDamage({ maxHp: 200, totalStrikes: 6, guardBuffPct: 50, parried: true });
  assert.ok(guarded < raw);
  assert.ok(parried < guarded);

  const fail = computeTribulationFailure(200, 100);
  assert.equal(fail.hpAfter, 20);
  assert.equal(fail.tuViAfter, 80);
  assert.equal(fail.restSeconds, 10);
});

test('bow grants higher crit chance and frost slow reduces speed by 40 percent', () => {
  const bowShot = computeDamage({ realmIndex: 0, weapon: 'cung', critRoll: 0.28, varianceRoll: 0.5 });
  const swordHit = computeDamage({ realmIndex: 0, weapon: 'kiem', critRoll: 0.28, varianceRoll: 0.5 });
  assert.equal(bowShot.isCrit, true);
  assert.equal(swordHit.isCrit, false);
  assert.equal(computeSlowedSpeed(100, 1.5), 60);
  assert.equal(computeSlowedSpeed(100, 0), 100);
});

test('zone lookup, Snowland teleport gate, and day-night cycle work accurately', () => {
  assert.equal(getZoneForTile(8), 'dong_phu');
  assert.equal(getZoneForTile(33), 'tong_mon');
  assert.equal(getZoneForTile(58), 'rung_yeu_thu');
  assert.equal(getZoneForTile(10, 'bang_nguyen'), 'bang_nguyen');

  assert.equal(canTeleportToZone('bang_nguyen', 0), false);
  assert.equal(canTeleportToZone('bang_nguyen', 1), true);
  assert.equal(canTeleportToZone('sa_mac', 2), false);
  assert.equal(canTeleportToZone('sa_mac', 3), true);
  assert.equal(computeDayNightState(14).isNight, false);
  assert.equal(computeDayNightState(23).isNight, true);
});

test('farming growth, alchemy recipes, and Khống Hỏa minigame quality', () => {
  const plot = advanceFarmPlot(
    { index: 0, x: 0, y: 0, status: 'growing', seedKind: 'blood_herb', progress: 0.5, growDuration: 25 },
    15
  );
  assert.equal(plot.status, 'ready');
  assert.equal(canCraftRecipe('heal_pill', { bloodHerbs: 2, heavenHerbs: 0, dragonPearls: 0, spiritStones: 0 }), true);
  assert.equal(canCraftRecipe('guard_pill', { bloodHerbs: 0, heavenHerbs: 1, dragonPearls: 0, spiritStones: 0 }), false);
  assert.equal(evaluateAlchemyQuality(0.5), 'supreme');
  assert.equal(evaluateAlchemyQuality(0.15), 'normal');
});

test('mount speed bonuses and unlock requirements incl. Kim Hồ Lô Phi Hành', () => {
  assert.equal(computeMountSpeedMult('none'), 1.0);
  assert.equal(computeMountSpeedMult('fox'), 1.45);
  assert.equal(computeMountSpeedMult('crane'), 1.65);
  assert.equal(computeMountSpeedMult('golden_gourd'), 1.55);

  const save = createDefaultSave();
  assert.equal(canUnlockMount('fox', save), false);
  assert.equal(canUnlockMount('fox', { ...save, spiritStones: 300 }), true);
  assert.equal(canUnlockMount('crane', { ...save, iceCrystals: 5, dragonPearls: 1 }), true);
  assert.equal(canUnlockMount('crane', { ...save, iceCrystals: 4, dragonPearls: 1 }), false);
  assert.equal(canUnlockMount('golden_gourd', { ...save, yellowSandGems: 5, scorpionVenomPearls: 1 }), true);
});

test('story quest progression and NPC markers update deterministically', () => {
  let sq = createInitialStoryQuests();
  assert.equal(getNpcQuestMarker('thanh_hu', sq), '!');
  sq = advanceStoryEvent(sq, 'talk_npc', { npcId: 'thanh_hu' });
  assert.equal(sq[0].completed, true);
  assert.equal(getNpcQuestMarker('thanh_hu', sq), '?green');
});

test('Quân Anh Bảng creates 8-fighter knockout bracket and advances through Finals', () => {
  let t = createTournament('luyen_khi', 'Kiếm Trần', 'Luyện Khí tầng 2', 'kiem');
  assert.equal(t.matches.length, 7);
  const qf = getPlayerNextMatch(t);
  assert.ok(qf);
  assert.equal(getMatchOpponent(qf)?.name, 'Lăng Vân Hạc');

  // Win Quarterfinal -> NPC matches simulate -> advance to Semifinal
  t = advanceTournamentAfterPlayerResult(t, true, () => 0.1);
  assert.equal(t.currentRound, 1);
  assert.equal(t.status, 'bracket');
  assert.ok(t.matches[4].a && t.matches[4].b);
  assert.ok(t.matches[5].a && t.matches[5].b);

  // Win Semifinal -> advance to Final
  t = advanceTournamentAfterPlayerResult(t, true, () => 0.1);
  assert.equal(t.currentRound, 2);
  assert.equal(t.status, 'bracket');

  // Win Final -> Champion status
  t = advanceTournamentAfterPlayerResult(t, true, () => 0.1);
  assert.equal(t.status, 'champion');
});

test('Quân Anh Bảng defeat marks eliminated and scales higher rounds and tiers', () => {
  let t = createTournament('truc_co', 'Mạc Tâm', 'Trúc Cơ Sơ Kỳ', 'truong');
  t = advanceTournamentAfterPlayerResult(t, false, () => 0.5);
  assert.equal(t.status, 'eliminated');

  const qf = computeArenaOpponentStats('luyen_khi', 0, {
    id: 'a', name: 'A', realmLabel: '', weapon: 'kiem', powerRating: 70, isPlayer: false, accent: '#fff',
  });
  const fin = computeArenaOpponentStats('kim_dan', 2, {
    id: 'npc_diep_thanh_phong', name: 'Diệp Thanh Phong', realmLabel: '', weapon: 'kiem', powerRating: 96, isPlayer: false, accent: '#fde047',
  });
  assert.ok(fin.maxHp > qf.maxHp * 4);
  assert.ok(fin.atk > qf.atk * 3);
  assert.ok(fin.skillCooldown < qf.skillCooldown);
});

test('LootSystem rolls rarities, boss pity, mythic forge, gear stats, and quick salvage', () => {
  assert.equal(rollRarityForContext('boss', 0, () => 0.05), 'than');
  const lowRoll = rollRarityForContext('boss', 0, () => 0.9);
  assert.equal(lowRoll, 'huyen');

  const bossPkgMiss = rollBossDropPackage({
    archetype: 'dragon_boss',
    x: 100,
    y: 100,
    bossPityPct: 20,
    rng: () => 0.9,
  });
  assert.equal(bossPkgMiss.newPityPct, 40);
  assert.ok(bossPkgMiss.drops.some((d) => d.kind === 'dragon_pearl'));
  assert.ok(bossPkgMiss.drops.some((d) => d.kind === 'dragon_scale'));

  const bossPkgHit = rollBossDropPackage({
    archetype: 'ma_de_boss',
    x: 100,
    y: 100,
    bossPityPct: 40,
    rng: () => 0.05,
  });
  assert.equal(bossPkgHit.newPityPct, 0);
  assert.ok(bossPkgHit.drops.some((d) => d.kind === 'ma_de_soul'));

  const mythic = createForgedMythicItem('mythic_nghich_thien_kiem');
  assert.ok(mythic);
  assert.equal(mythic.rarity, 'than');
  assert.equal(mythic.mythicEffect, 'sword_beam');

  const save = createDefaultSave();
  const baseStats = computePlayerTotalStats(save);
  const boostedSave = {
    ...save,
    equippedGear: { weapon: { ...mythic, sockets: ['hoa', 'kim'] as ['hoa', 'kim'] } },
    learnedPassives: ['hap_tinh', 'thanh_phong', 'kim_cuong', 'loi_dinh'],
    ascensionLevel: 1,
    achievementsClaimed: ['ach_dragon'],
  };
  const boostedStats = computePlayerTotalStats(boostedSave);
  assert.ok(boostedStats.atk > baseStats.atk * 2);
  assert.ok(boostedStats.maxHp > baseStats.maxHp);
  assert.ok(boostedStats.lifestealPct >= 5);
  assert.ok(boostedStats.speedBonusPct >= 15);

  const pham = createEquipItem({ rarity: 'pham', rng: () => 0.5 });
  const thien = createEquipItem({ rarity: 'thien', rng: () => 0.5 });
  assert.ok(compareEquipDelta(thien, pham).scoreDiff > 0);
  const salvageRes = quickSalvageBag([pham, thien], ['pham', 'linh']);
  assert.equal(salvageRes.salvagedCount, 1);
  assert.equal(salvageRes.remainingBag.length, 1);
  assert.ok(salvageRes.gainedStones > 0);
  assert.equal(evaluateBossRushGrade(60), 'S');
  assert.equal(evaluateBossRushGrade(110), 'A');
  assert.equal(evaluateBossRushGrade(180), 'B');
});

test('BreakthroughVFX configs scale bolts and special features by cultivation stage', () => {
  const lk = getTribulationConfig('luyen_khi');
  const ht = getTribulationConfig('hoa_than');
  assert.ok(ht.boltCount > lk.boltCount);
  assert.equal(lk.hasSpiritClone, false);
  assert.equal(ht.hasSpiritClone, true);
  assert.equal(ht.hasNineSkyRing, true);
});

test('WorldEventsData tower buffs, codex percentage, offline sect rewards, and Base64 save round-trip', () => {
  const buffs = pickThreeTowerBuffs(() => 0.2);
  assert.equal(buffs.length, 3);
  assert.equal(new Set(buffs.map((b) => b.id)).size, 3);

  const save = createDefaultSave();
  assert.equal(computeCodexCompletionPct(save), 0);
  const withKills = { ...save, codexKills: { wolf: 3, dragon_boss: 1 }, codexCollectibles: { blood_herb: 2 } };
  assert.ok(computeCodexCompletionPct(withKills) > 0);

  const encoded = encodeSaveBase64(withKills);
  const decoded = decodeAndValidateSave(encoded);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    const migrated = migrateSave(decoded.data);
    assert.equal(migrated.codexKills?.wolf, 3);
    assert.equal(migrated.playerName, save.playerName);
  }
  assert.equal(decodeAndValidateSave('not_valid_base64_%%%').ok, false);

  const now = Date.now();
  const offline = computeOfflineSectRewards(now - 3600 * 1000 * 4, now, 3);
  assert.ok(offline.stones > 0 && offline.tuVi > 0);
  const capped = computeOfflineSectRewards(now - 3600 * 1000 * 24, now, 3);
  const exact8h = computeOfflineSectRewards(now - 3600 * 1000 * 8, now, 3);
  assert.deepEqual(capped, exact8h); // capped at 8 hours
});

test('Lượt 26–27: 5 Sects, Merit ranks, and 2pc/4pc Sect Set bonuses', () => {
  assert.equal(SECT_ORDER.length, 5);
  assert.ok(SECTS.chinh_dao.mpRegenMult && SECTS.chinh_dao.mpRegenMult > 1);
  assert.ok(SECTS.ma_dao.atkMult && SECTS.ma_dao.atkMult > 1);
  assert.ok(SECTS.luyen_the.maxHpMult && SECTS.luyen_the.maxHpMult > 1);
  assert.ok(SECTS.di_toc.petPowerMult && SECTS.di_toc.petPowerMult > 1);
  assert.ok(SECTS.tan_tu.stoneBonusPct && SECTS.tan_tu.stoneBonusPct > 0);

  assert.equal(getSectRankForMerit(0).id, 'ngoai_mon');
  assert.equal(getSectRankForMerit(250).id, 'noi_mon');
  assert.equal(getSectRankForMerit(600).id, 'duong_chu');
  assert.equal(getSectRankForMerit(1200).id, 'truong_lao');
  assert.equal(getSectRankForMerit(2500).id, 'chi_ton');

  assert.equal(MERIT_SET_SLOTS.length, 4);
  const w = createSectSetItem('chinh_dao', 'weapon', 'kiem', () => 0.3);
  const r = createSectSetItem('chinh_dao', 'robe', 'kiem', () => 0.3);
  const j = createSectSetItem('chinh_dao', 'jade', 'kiem', () => 0.3);
  const a = createSectSetItem('chinh_dao', 'artifact', 'kiem', () => 0.3);

  assert.equal(computeSectSetBonuses({ weapon: w }, 'chinh_dao').has2pc, false);
  assert.equal(computeSectSetBonuses({ weapon: w, robe: r }, 'chinh_dao').has2pc, true);
  assert.equal(computeSectSetBonuses({ weapon: w, robe: r }, 'chinh_dao').has4pc, false);
  const full = computeSectSetBonuses({ weapon: w, robe: r, jade: j, artifact: a }, 'chinh_dao');
  assert.equal(full.pieces, 4);
  assert.equal(full.has4pc, true);
});

test('Lượt 28–29: Đạo Tâm tiers, Daily Quests, and 12-node Meridian tree', () => {
  assert.equal(getDaoTamTier(50).label, 'Thanh Tịnh');
  assert.equal(getDaoTamTier(0).label, 'Tự Tại');
  assert.equal(getDaoTamTier(-50).label, 'Cuồng Ngạo');

  let dq = createDailyQuestsForDate('2026-12-27');
  assert.equal(dq.items.length, 3);
  dq = advanceDailyQuests(dq, 'kill_any', 10);
  assert.equal(dq.items[0].done, true);
  dq = advanceDailyQuests(dq, 'craft_or_farm', 1);
  assert.equal(dq.items[1].done, false);

  assert.equal(MERIDIAN_NODES.length, 12);
  const pts = computeTotalMeridianPoints({
    bestRealmIndex: 3,
    realmIndex: 2,
    towerBestFloor: 10,
    achievementsClaimed: ['a', 'b'],
  });
  assert.equal(pts, 3 * 2 + 2 + 2);
  const mb = computeMeridianBonuses(['pt_1', 'pt_4', 'bd_4']);
  assert.equal(mb.atkPct, 10);
  assert.equal(mb.nghichThienOneHit, true);
  assert.equal(mb.nirvanaRevive, true);
});

test('Lượt 31: 3 Save Slots, legacy migration, Shared Vault (cap 16), and account export/import', () => {
  const storage = createMemoryStorage();
  const legacy = createDefaultSave('ma_dao', 'Lão Ma');
  legacy.spiritStones = 777;
  storage.setItem(INITIAL_SAVE_KEY, JSON.stringify(legacy));

  // Auto-migrates legacy single save into Slot 1
  const migratedStore = loadAccountStore(storage);
  assert.equal(migratedStore.slots[0]?.playerName, 'Lão Ma');
  assert.equal(migratedStore.slots[0]?.spiritStones, 777);
  assert.equal(migratedStore.slots[1], null);
  assert.ok(storage.getItem(ACCOUNT_SAVE_KEY));

  // Create Slot 2 & switch & delete
  const c2 = createSaveInSlot(1, 'Kiếm Tiên', 'chinh_dao', storage);
  assert.equal(c2.store.activeSlot, 1);
  assert.equal(listSlotSummaries(c2.store).filter((s) => !s.empty).length, 2);
  const sw = switchActiveSlot(0, storage);
  assert.equal(sw.save?.playerName, 'Lão Ma');

  // Deposit/withdraw Shared Vault & enforce 16-slot capacity
  let vaultStore = sw.store;
  const eq = createEquipItem({ rarity: 'thien', rng: () => 0.4 });
  const dep = depositToSharedStash(vaultStore, {
    kind: 'equip',
    label: eq.name,
    rarity: eq.rarity,
    amount: 1,
    equip: eq,
  });
  assert.equal(dep.ok, true);
  if (dep.ok) {
    vaultStore = dep.store;
    assert.equal(vaultStore.sharedStash.length, 1);
    // Stackable materials merge into 1 slot
    const depMat1 = depositToSharedStash(vaultStore, {
      kind: 'material',
      label: 'Long Châu',
      rarity: 'dia',
      materialKey: 'dragonPearls',
      amount: 2,
    });
    assert.equal(depMat1.ok, true);
    if (depMat1.ok) {
      const depMat2 = depositToSharedStash(depMat1.store, {
        kind: 'material',
        label: 'Long Châu',
        rarity: 'dia',
        materialKey: 'dragonPearls',
        amount: 3,
      });
      assert.equal(depMat2.ok, true);
      if (depMat2.ok) {
        vaultStore = depMat2.store;
        assert.equal(vaultStore.sharedStash.length, 2);
        assert.equal(vaultStore.sharedStash[1].amount, 5);
      }
    }
    const wd = withdrawFromSharedStash(vaultStore, vaultStore.sharedStash[0].id);
    assert.ok(wd);
    assert.equal(wd.item.equip?.uid, eq.uid);
    vaultStore = wd.store;
  }

  // Fill to capacity
  for (let i = 0; i < SHARED_STASH_CAPACITY; i++) {
    const item = createEquipItem({ rarity: 'linh', rng: () => 0.2 });
    const r = depositToSharedStash(vaultStore, {
      kind: 'equip',
      label: item.name,
      rarity: item.rarity,
      amount: 1,
      equip: item,
    });
    if (vaultStore.sharedStash.length < SHARED_STASH_CAPACITY) {
      assert.equal(r.ok, true);
      if (r.ok) vaultStore = r.store;
    } else {
      assert.equal(r.ok, false);
    }
  }

  // Account export/import round-trip
  const b64 = encodeAccountBase64(vaultStore);
  const storage2 = createMemoryStorage();
  const imported = importSaveOrAccountPayload(b64, storage2);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.mode, 'account');
    assert.equal(imported.store.slots[0]?.playerName, 'Lão Ma');
    assert.equal(imported.store.slots[1]?.playerName, 'Kiếm Tiên');
    assert.equal(imported.store.sharedStash.length, SHARED_STASH_CAPACITY);
  }

  const afterDel = deleteSaveSlot(1, storage2);
  assert.equal(afterDel.slots[1], null);
});

test('Lượt 32–35: 6 weapons, Formations, Daily Fortunes, Talismans, Reroll & 3-for-1 Fusion', () => {
  assert.equal(WEAPON_ORDER.length, 6);
  for (const w of WEAPON_ORDER) {
    const hit = computeDamage({ realmIndex: 2, weapon: w, critRoll: 0.99, varianceRoll: 0.5 });
    assert.ok(hit.damage > 0);
  }
  assert.equal(Object.keys(FORMATIONS).length, 3);
  assert.equal(Object.keys(DAILY_FORTUNES).length, 4);
  assert.equal(Object.keys(BATTLE_TALISMANS).length, 4);

  // Reroll preserving locked affix
  const base = createEquipItem({ rarity: 'thien', rng: () => 0.25 });
  const lockedAf = base.affixes[0];
  assert.ok(lockedAf);
  const rerolled = rerollEquipAffixes(base, 0, () => 0.77);
  assert.deepEqual(rerolled.affixes[0], lockedAf);
  assert.equal(rerolled.affixes.length, base.affixes.length);

  // 3-for-1 fusion upgrades rarity
  const p1 = createEquipItem({ slot: 'weapon', rarity: 'linh', rng: () => 0.3 });
  const p2 = createEquipItem({ slot: 'robe', rarity: 'linh', rng: () => 0.4 });
  const p3 = createEquipItem({ slot: 'jade', rarity: 'linh', rng: () => 0.5 });
  const fused = fuseThreeEquipItems([p1, p2, p3], () => 0.6);
  assert.equal(fused.ok, true);
  if (fused.ok) {
    assert.equal(fused.item.rarity, 'huyen');
  }

  // Mismatched rarities rejected
  const bad = fuseThreeEquipItems([p1, p2, createEquipItem({ rarity: 'dia', rng: () => 0.2 })]);
  assert.equal(bad.ok, false);
});

test('Chuyên Tu 1 Vũ Khí & Lượt 36-41: primaryWeapon migration, 80% drop bias, giftcodes, check-in, SHA-256 auth hash, guild buffs', async () => {
  // Single primary weapon default & migration
  const fresh = createDefaultSave('ma_dao', 'Huyết Đao', 'dao');
  assert.equal(fresh.primaryWeapon, 'dao');
  assert.equal(fresh.weapon, 'dao');
  assert.ok((fresh.mails ?? []).length >= 1); // welcome mail exists

  const legacy = migrateSave({ weapon: 'quat', playerName: 'Cổ Nhân' });
  assert.equal(legacy.primaryWeapon, 'quat');
  assert.equal(legacy.weapon, 'quat');

  // 80% weapon drop bias
  let matchCount = 0;
  for (let i = 0; i < 100; i++) {
    const it = createEquipItem({ slot: 'weapon', rarity: 'linh', preferredWeapon: 'cung', rng: () => (i / 100) });
    if (it.weaponType === 'cung') matchCount += 1;
  }
  assert.ok(matchCount >= 70, `Expected >=70% matching weapon drops, got ${matchCount}`);

  // Giftcodes case-insensitive
  assert.equal(findGiftcode('nghichthien')?.code, 'NGHICHTHIEN');
  assert.equal(findGiftcode('  tanthu2026 ')?.code, 'TANTHU2026');
  assert.equal(findGiftcode('VIPTUCHAN')?.code, 'VIPTUCHAN');
  assert.equal(findGiftcode('docquyen')?.code, 'DOCQUYEN');
  assert.equal(findGiftcode('INVALID_CODE'), null);

  // 7-day check-in rewards
  assert.equal(CHECKIN_REWARDS.length, 7);
  assert.ok(CHECKIN_REWARDS[6].rewards.unlockTitle);

  // SHA-256 password hashing (never plaintext)
  const h1 = await hashPasswordSha256('secret123');
  const h2 = await hashPasswordSha256('secret123');
  assert.equal(h1, h2);
  assert.notEqual(h1, 'secret123');
  assert.ok(h1.length >= 8);

  // Guild level buffs (+3% per level, capped at level 5)
  assert.equal(getGuildLevelBuffPct(1), 3);
  assert.equal(getGuildLevelBuffPct(5), 15);
  assert.equal(getGuildLevelBuffPct(9), 15);
});

test('Title Continue button lock: Guest-only, requires playerName + realm + hasStarted === true', () => {
  const mem = createMemoryStorage();
  const guestUser = { uid: 'guest', displayName: 'Khách', email: '', provider: 'guest' as const, isGuest: true };
  const emailUser = { uid: 'u_123', displayName: 'DaoHuu', email: 'a@b.com', provider: 'email' as const, isGuest: false };

  // Brand-new empty storage -> locked
  assert.equal(isCurrentUserGuest(null), true);
  assert.equal(isCurrentUserGuest(guestUser), true);
  assert.equal(isCurrentUserGuest(emailUser), false);
  assert.equal(canGuestContinue(null, mem), false);
  assert.equal(canGuestContinue(guestUser, mem), false);
  assert.equal(canGuestContinue(emailUser, mem), false);

  // Default unstarted save has hasStarted === false -> still locked
  const defaultUnstarted = createDefaultSave('chinh_dao', 'Lâm Phong', 'kiem');
  assert.equal(defaultUnstarted.hasStarted, false);
  assert.equal(isValidStartedSave(defaultUnstarted), false);
  mem.setItem(
    ACCOUNT_SAVE_KEY,
    JSON.stringify({ version: '1.0', activeSlot: 0, slots: [defaultUnstarted, null, null], sharedStash: [] })
  );
  assert.equal(canGuestContinue(guestUser, mem), false);

  // Incomplete save (missing playerName or missing realm) -> locked
  assert.equal(isValidStartedSave({ playerName: '', realm: 'Luyện Khí tầng 1', hasStarted: true }), false);
  assert.equal(isValidStartedSave({ playerName: 'Hàn Lập', hasStarted: true }), false);
  assert.equal(isValidStartedSave({ playerName: 'Hàn Lập', realm: 'Trúc Cơ', hasStarted: false }), false);

  // Completed character creation stamps hasStarted === true and realm -> unlocked ONLY for Guest
  const created = createSaveInSlot(0, 'Hàn Lập', 'ma_dao', mem, 'dao');
  assert.equal(created.save.hasStarted, true);
  assert.ok((created.save.realm ?? '').length > 0);
  assert.equal(canGuestContinue(guestUser, mem), true);
  assert.equal(canGuestContinue(null, mem), true);
  // Logged-in user must NEVER unlock the Guest "Tiếp Tục Chơi" button
  assert.equal(canGuestContinue(emailUser, mem), false);

  // migrateSaveData preserves hasStarted === true and fills defaults safely
  const migrated = migrateSaveData({ playerName: 'Hàn Lập', realm: 'Kim Đan', hasStarted: true, weapon: 'cung' });
  assert.equal(migrated.hasStarted, true);
  assert.equal(migrated.realm, 'Kim Đan');
  assert.equal(migrated.primaryWeapon, 'cung');
});

