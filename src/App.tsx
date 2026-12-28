/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityModals } from './components/ActivityModals';
import { CharacterModal } from './components/CharacterModal';
import { DialogueBox } from './components/DialogueBox';
import { GameHud } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { MobileControls } from './components/MobileControls';
import {
  AuthModal,
  CheckInModal,
  CoopPartyModal,
  GiftPickerModal,
  GuildModal,
  LeaderboardModal,
  MailModal,
  WorldChatDock,
} from './components/OnlineAndWelfareModals';
import {
  DailyQuestsModal,
  DivinationModal,
  EncounterModal,
  GuideModal,
  MeritShopModal,
  PhotoModeBar,
  SectSelectModal,
  SharedStashModal,
  TalismanCraftModal,
} from './components/SectAndSlotModals';
import { TitleScreen } from './components/TitleScreen';
import { TournamentModal } from './components/TournamentModal';
import { linkAccountProvider } from './game/authService';
import { MOUNTS, WEAPONS } from './game/data';
import { CultivationEngine } from './game/engine';
import { canGuestContinue, listSlotSummaries, loadAccountStore } from './game/saveSlots';
import { SECTS } from './game/SectMeridianData';
import { CoopMember, HudSnapshot, ModalType, SaveSlotSummary, SectPathId, WeaponId } from './game/types';
import { usePWAInstall } from './hooks/usePWAInstall';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<CultivationEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [modal, setModal] = useState<ModalType>('none');
  const [autoTouchViewport, setAutoTouchViewport] = useState(false);
  const [slotSummaries, setSlotSummaries] = useState<SaveSlotSummary[]>(() =>
    listSlotSummaries(loadAccountStore())
  );
  const [pendingNewChar, setPendingNewChar] = useState<{
    slotIndex: 0 | 1 | 2;
    playerName: string;
  } | null>(null);
  const [giftTarget, setGiftTarget] = useState<CoopMember | null>(null);
  const [urlRoomCode, setUrlRoomCode] = useState<string>('');
  const pwa = usePWAInstall();

  const refreshSlots = useCallback(() => {
    const engine = engineRef.current;
    if (engine) {
      setSlotSummaries(engine.getSlotSummaries());
    } else {
      setSlotSummaries(listSlotSummaries(loadAccountStore()));
    }
  }, []);

  useEffect(() => {
    const checkViewport = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
      const small = window.innerWidth < 900;
      setAutoTouchViewport(coarse || small);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new CultivationEngine(canvas, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onOpenModal: (nextModal) => setModal(nextModal),
    });
    engineRef.current = engine;
    engine.start();
    setSlotSummaries(engine.getSlotSummaries());

    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setUrlRoomCode(roomParam.toUpperCase());
    }
    if (params.get('autostart') === '1') {
      engine.beginGame();
      if (roomParam) {
        setModal('coop_party');
      }
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setModalOpen(modal !== 'none' || pendingNewChar !== null);
  }, [modal, pendingNewChar]);

  useEffect(() => {
    document.body.dataset.state = hud?.phase ?? 'loading';
    if (hud?.phase === 'title') {
      refreshSlots();
    }
  }, [hud?.phase, hud?.authUser?.uid, refreshSlots]);

  const handleAttachMinimap = useCallback((el: HTMLCanvasElement | null) => {
    engineRef.current?.attachMinimap(el);
  }, []);

  const handleTypeTick = useCallback(() => {
    engineRef.current?.playTypeTick();
  }, []);

  const handleReplyChime = useCallback(() => {
    engineRef.current?.playReplyChime();
  }, []);

  const handleInputFocusChange = useCallback((focused: boolean) => {
    engineRef.current?.setInputFocused(focused);
  }, []);

  const handleVirtualMove = useCallback((vx: number, vy: number) => {
    engineRef.current?.setVirtualMove(vx, vy);
  }, []);

  const showTouchControls =
    hud?.phase === 'playing' &&
    modal === 'none' &&
    !hud.dialogue &&
    !hud.photoMode &&
    (hud.mobileMode === 'on' || (hud.mobileMode === 'auto' && autoTouchViewport));

  const playerChatContext = hud
    ? {
        playerName: hud.playerName,
        realmName: hud.realmName,
        tuViPct: Math.round((hud.tuVi / Math.max(1, hud.requiredTuVi)) * 100),
        spiritStones: hud.inventory.spiritStones,
        weaponName: WEAPONS[hud.weapon].name,
        activeQuestTitle: hud.activeQuest?.title ?? 'Tự do tu luyện',
        isArenaChampion: hud.arenaChampion,
        unlockedMounts: hud.unlockedMounts.map(
          (m) => MOUNTS.find((def) => def.id === m)?.name ?? m
        ),
        zoneName: hud.zoneName,
        sectPath: hud.sectPath,
        sectName: SECTS[hud.sectPath ?? 'chinh_dao'].name,
      }
    : null;

  const accountStore = engineRef.current?.getAccountStoreReadOnly() ?? loadAccountStore();
  const hasValidGuestSave = canGuestContinue(hud?.authUser ?? null);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0e1512]">
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        className="pixel-canvas block w-full h-full cursor-crosshair"
      />

      {hud?.phase === 'title' && (
        <TitleScreen
          slots={slotSummaries}
          activeSlot={hud.activeSlot}
          muted={hud.muted}
          authUser={hud.authUser}
          hasValidGuestSave={hasValidGuestSave}
          onOpenAuth={() => setModal('auth')}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onInputFocusChange={handleInputFocusChange}
          onContinueGuest={() => {
            engineRef.current?.continueAsGuest();
          }}
          onContinueSlot={(slotIdx) => {
            engineRef.current?.switchSlot(slotIdx);
            engineRef.current?.beginGame();
          }}
          onBeginCreateInSlot={(slotIdx, playerName) => {
            setPendingNewChar({ slotIndex: slotIdx, playerName });
          }}
          onDeleteSlot={(slotIdx) => {
            engineRef.current?.deleteSlotByIndex(slotIdx);
            refreshSlots();
          }}
        />
      )}

      {/* New-Game 5-Sect + Single Primary Weapon Picker */}
      {pendingNewChar && (
        <SectSelectModal
          mode="new_game"
          currentSect="chinh_dao"
          playerName={pendingNewChar.playerName}
          onSelectSect={(sectPath: SectPathId, primaryWeapon?: WeaponId) => {
            engineRef.current?.createSlotAndStart(
              pendingNewChar.slotIndex,
              pendingNewChar.playerName,
              sectPath,
              primaryWeapon
            );
            setPendingNewChar(null);
            refreshSlots();
          }}
          onClose={() => setPendingNewChar(null)}
        />
      )}

      {hud && hud.phase === 'playing' && !hud.photoMode && (
        <GameHud
          hud={hud}
          hideBottomBar={Boolean(showTouchControls)}
          onAttachMinimap={handleAttachMinimap}
          onUseSkill={(slot) => engineRef.current?.triggerSkill(slot)}
          onUsePill={() => engineRef.current?.usePill('heal_pill')}
          onToggleFlight={() => engineRef.current?.toggleFlight()}
          onToggleMount={() => engineRef.current?.toggleMount()}
          onToggleCompanion={() => engineRef.current?.toggleCompanion()}
          onComboSkill={() => engineRef.current?.triggerComboSkill()}
          onSectSkill={() => engineRef.current?.activateSectSkill()}
          onToggleAutoBattle={() => engineRef.current?.toggleAutoBattle()}
          onActivateFormation={() => engineRef.current?.activateFormation()}
          onActivateTalisman={() => engineRef.current?.activateBattleTalisman()}
          onTogglePhotoMode={() => engineRef.current?.togglePhotoMode()}
          onExitBattlefield={() => engineRef.current?.exitBattlefield()}
          onOpenModal={(next) => {
            if (next === 'mail') engineRef.current?.markAllMailsRead();
            setModal(next);
          }}
          onOpenTournament={() => engineRef.current?.openTournamentModal()}
          onExitArena={() => engineRef.current?.exitArenaToSect(false)}
          onRegisterNewTournament={() => engineRef.current?.registerNewTournament()}
          onActivateSiegeTower={(side) => engineRef.current?.activateSiegeTower(side)}
          onRetreatTower={() => engineRef.current?.retreatTower(true)}
          onReelFish={() => engineRef.current?.reelFish()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onSetVolume={(v) => engineRef.current?.setVolume(v)}
          onTogglePause={() => engineRef.current?.togglePause()}
          onAdvanceTime={() => engineRef.current?.advanceTimeOfDay(6)}
          onBreakthrough={() => engineRef.current?.startBreakthroughOrMeditate()}
          onTeleportToCoopMember={(uid) => engineRef.current?.teleportToCoopMember(uid)}
          onOpenGiftForMember={(m) => {
            setGiftTarget(m);
            setModal('gift_picker');
          }}
          onChallengeDuelMember={(uid) => engineRef.current?.challengeCoopDuel(uid)}
          onAcceptGift={() => engineRef.current?.acceptPendingGift()}
          onDeclineGift={() => engineRef.current?.declinePendingGift()}
          onRespondDuel={(acc) => engineRef.current?.respondDuelInvite(acc)}
          onRematchDuel={() => engineRef.current?.rematchPvpDuel()}
          onExitDuel={() => engineRef.current?.exitPvpDuel()}
          onExitGuildBoss={() => engineRef.current?.exitGuildBoss()}
        />
      )}

      {hud && hud.phase === 'playing' && !hud.photoMode && (
        <WorldChatDock
          hud={hud}
          onInputFocusChange={handleInputFocusChange}
          onSendShowOff={() => engineRef.current?.sendChatShowOff()}
        />
      )}

      {hud && hud.phase === 'playing' && hud.photoMode && (
        <PhotoModeBar
          onCapture={() => engineRef.current?.capturePhotoPng()}
          onExit={() => engineRef.current?.togglePhotoMode()}
        />
      )}

      {hud && (
        <MobileControls
          hud={hud}
          modalOpen={modal !== 'none' || pendingNewChar !== null}
          onVirtualMove={handleVirtualMove}
          onBasicAttack={() => engineRef.current?.triggerBasicAttackPublic()}
          onUseSkill={(slot) => engineRef.current?.triggerSkill(slot)}
          onInteract={() => engineRef.current?.tryInteractPublic()}
          onUsePill={() => engineRef.current?.usePill('heal_pill')}
          onToggleCompanion={() => engineRef.current?.toggleCompanion()}
          onComboSkill={() => engineRef.current?.triggerComboSkill()}
          onSpaceAction={() => engineRef.current?.handleSpaceAction()}
          onSectSkill={() => engineRef.current?.activateSectSkill()}
          onToggleAutoBattle={() => engineRef.current?.toggleAutoBattle()}
          onActivateFormation={() => engineRef.current?.activateFormation()}
          onActivateTalisman={() => engineRef.current?.activateBattleTalisman()}
        />
      )}

      {hud && modal === 'dialogue' && hud.dialogue && playerChatContext && (
        <DialogueBox
          dialogue={hud.dialogue}
          spiritStones={hud.inventory.spiritStones}
          unlockedMounts={hud.unlockedMounts}
          playerContext={playerChatContext}
          onTypeTick={handleTypeTick}
          onReplyChime={handleReplyChime}
          onInputFocusChange={handleInputFocusChange}
          onStoryAction={() => engineRef.current?.handleDialogueStoryAction()}
          onSwitchMode={(m) => engineRef.current?.switchDialogueShop(m)}
          onBuyItem={(id) => engineRef.current?.buyShopItem(id)}
          onStartSiege={() => engineRef.current?.startSiegeMode()}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'tournament' && hud.tournament && (
        <TournamentModal
          tournament={hud.tournament}
          arenaChampion={hud.arenaChampion}
          onSelectTier={(tier) => engineRef.current?.selectTournamentTier(tier)}
          onStartMatch={() => engineRef.current?.startTournamentMatch()}
          onRegisterNew={() => engineRef.current?.registerNewTournament()}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'character' && (
        <CharacterModal
          hud={hud}
          onClose={() => setModal('none')}
          onEquipGear={(uid) => engineRef.current?.equipGearItem(uid)}
          onUnequipGear={(slot) => engineRef.current?.unequipGearSlot(slot)}
          onEnhanceGear={(uid) => engineRef.current?.enhanceEquipItem(uid)}
          onSalvageGear={(uid) => engineRef.current?.salvageEquipItem(uid)}
          onQuickSalvage={(r) => engineRef.current?.quickSalvageBagItems(r)}
          onSocketGem={(uid, idx, gk) => engineRef.current?.socketGem(uid, idx, gk)}
          onUseConsumable={(c) => engineRef.current?.useConsumable(c)}
          onSelectCompanion={(cid) => engineRef.current?.selectCompanion(cid)}
          onToggleCompanion={() => engineRef.current?.toggleCompanion()}
          onUpgradeCompanion={(cid) => engineRef.current?.upgradeCompanion(cid)}
          onGiftCompanion={(cid) => engineRef.current?.giftCompanionPeachToken(cid)}
          onMarryCompanion={(cid) => engineRef.current?.marryCompanion(cid)}
          onSongTu={() => engineRef.current?.toggleSongTu()}
          onStartEggIncubator={() => engineRef.current?.startEggIncubator()}
          onSelectPet={(pk) => engineRef.current?.selectPet(pk)}
          onFeedPet={(pk, food) => engineRef.current?.feedPet(pk, food)}
          onSelectCosmetic={(k, id) => engineRef.current?.selectOrUnlockCosmetic(k, id)}
          onUnlockMeridian={(id) => engineRef.current?.unlockMeridianNode(id)}
          onResetMeridians={() => engineRef.current?.resetMeridians()}
          onUnlockFormation={(id) => engineRef.current?.unlockFormation(id)}
          onEquipFormation={(id) => engineRef.current?.equipFormation(id)}
          onOpenSectSwap={() => setModal('sect_select')}
          onExportCard={() => engineRef.current?.exportCultivatorCardPng(hud)}
        />
      )}

      {hud && modal === 'sect_select' && (
        <SectSelectModal
          mode="swap"
          currentSect={hud.sectPath ?? 'chinh_dao'}
          tokenCount={hud.inventory.tayDaoLenh}
          onSelectSect={(sectPath) => {
            engineRef.current?.changeSectWithToken(sectPath);
            setModal('none');
          }}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'encounter' && (
        <EncounterModal
          hud={hud}
          onChoose={(idx) => {
            engineRef.current?.resolveEncounterChoice(idx);
            setModal('none');
          }}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'daily_quests' && (
        <DailyQuestsModal
          hud={hud}
          onClaimChest={() => engineRef.current?.claimDailyQuestChest()}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'shared_stash' && (
        <SharedStashModal
          hud={hud}
          accountStore={accountStore}
          onDepositGear={(uid) => engineRef.current?.depositGearToVault(uid)}
          onDepositResource={(kind, amount, gemKind, materialKey) =>
            engineRef.current?.depositResourceToVault(kind, amount, gemKind, materialKey)
          }
          onWithdraw={(stashId) => engineRef.current?.withdrawVaultItem(stashId)}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'merit_shop' && (
        <MeritShopModal
          hud={hud}
          onBuyPiece={(slot) => engineRef.current?.buyMeritSetPiece(slot)}
          onEnterBattlefield={() => engineRef.current?.enterBattlefield()}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'divination' && (
        <DivinationModal
          hud={hud}
          onPerform={() => engineRef.current?.performDailyDivination()}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'talisman_craft' && (
        <TalismanCraftModal
          hud={hud}
          onCraft={(id, isPerfect) => engineRef.current?.craftBattleTalisman(id, isPerfect)}
          onEquip={(id) => engineRef.current?.equipBattleTalisman(id)}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'guide' && <GuideModal onClose={() => setModal('none')} />}

      {hud && modal === 'auth' && (
        <AuthModal
          authUser={hud.authUser}
          onInputFocusChange={handleInputFocusChange}
          onSuccess={(user, firstTime) => {
            engineRef.current?.applyAuthUser(user, firstTime);
            refreshSlots();
            setModal('none');
          }}
          onLogout={() => {
            void engineRef.current?.logoutCurrentUser();
            refreshSlots();
            setModal('none');
          }}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'leaderboard' && engineRef.current && (
        <LeaderboardModal
          selfEntry={engineRef.current.getSelfLeaderboardEntry()}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'coop_party' && (
        <CoopPartyModal
          hud={hud}
          initialJoinCode={urlRoomCode}
          onInputFocusChange={handleInputFocusChange}
          onCreateRoom={() => engineRef.current?.createCoopRoom() ?? ''}
          onJoinRoom={(c) => engineRef.current?.joinCoopRoom(c) ?? { ok: false, error: 'Engine chưa sẵn sàng.' }}
          onLeaveRoom={() => engineRef.current?.leaveCoopRoom()}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'gift_picker' && giftTarget && (
        <GiftPickerModal
          hud={hud}
          target={giftTarget}
          onSendGift={(payload) =>
            engineRef.current?.sendCoopGift(giftTarget.uid, payload) ?? { ok: false, error: 'Lỗi.' }
          }
          onClose={() => {
            setGiftTarget(null);
            setModal('none');
          }}
        />
      )}

      {hud && modal === 'guild' && (
        <GuildModal
          hud={hud}
          onInputFocusChange={handleInputFocusChange}
          onCreateGuild={(n, e, s) => engineRef.current?.createPlayerGuild(n, e, s) ?? { ok: false, error: 'Lỗi.' }}
          onJoinGuild={(c) => engineRef.current?.joinPlayerGuild(c) ?? { ok: false, error: 'Lỗi.' }}
          onLeaveGuild={() => engineRef.current?.leavePlayerGuild()}
          onDonate={(k) => engineRef.current?.donateToGuild(k) ?? { ok: false, error: 'Lỗi.' }}
          onBuyShopItem={(id) => engineRef.current?.buyGuildShopItem(id) ?? { ok: false, error: 'Lỗi.' }}
          onEnterBoss={() => engineRef.current?.enterGuildBoss() ?? { ok: false, error: 'Lỗi.' }}
          onClaimBossChest={() => engineRef.current?.claimGuildBossChest() ?? { ok: false, error: 'Lỗi.' }}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'mail' && (
        <MailModal
          mails={hud.mails}
          onInputFocusChange={handleInputFocusChange}
          onClaimMail={(id) => engineRef.current?.claimMail(id)}
          onClaimAll={() => engineRef.current?.claimAllMails()}
          onDeleteClaimed={() => engineRef.current?.deleteClaimedMails()}
          onRedeemGiftcode={(c) => engineRef.current?.redeemGiftcode(c) ?? { ok: false, error: 'Lỗi.' }}
          onClose={() => setModal('none')}
        />
      )}

      {hud && modal === 'checkin' && (
        <CheckInModal
          hud={hud}
          onClaimToday={() => engineRef.current?.claimDailyCheckIn() ?? { ok: false, error: 'Lỗi.' }}
          onClose={() => setModal('none')}
        />
      )}

      {hud && (
        <ActivityModals
          hud={hud}
          modal={modal}
          onClose={() => setModal('none')}
          onInputFocusChange={handleInputFocusChange}
          onLearnPassive={(id) => engineRef.current?.learnPassiveSkill(id)}
          onStartAuction={() => engineRef.current?.startAuction()}
          onPlaceBid={(inc) => engineRef.current?.placeAuctionBid(inc)}
          onClaimAchievement={(id) => engineRef.current?.claimAchievement(id)}
          onEquipTitle={(t) => engineRef.current?.equipTitle(t)}
          onForgeMythic={(id) => engineRef.current?.forgeMythicRecipe(id)}
          onRenameSect={(name) => engineRef.current?.renameSect(name)}
          onUpgradeBuilding={(k) => engineRef.current?.upgradeSectBuilding(k)}
          onCollectOffline={() => engineRef.current?.collectSectOfflineRewards()}
          onAscend={() => engineRef.current?.ascendToImmortalRealm()}
          onClaimCodexMilestone={(pct) => engineRef.current?.claimCodexMilestone(pct)}
          onStartBossRush={() => engineRef.current?.startBossRush()}
          onExportCard={() => engineRef.current?.exportCultivatorCardPng(hud)}
          onRerollGear={(uid, lockedIdx) => engineRef.current?.rerollGearAffixes(uid, lockedIdx)}
          onFuseGear={(uids) => engineRef.current?.fuseBagGear(uids)}
          onChangePrimaryWeapon={(nw) => engineRef.current?.changePrimaryWeaponWithToken(nw)}
        />
      )}

      {hud && (
        <GameModals
          hud={hud}
          modal={modal}
          pwa={{
            canInstall: pwa.canInstall,
            isInstalled: pwa.isInstalled,
            isIos: pwa.isIos,
            onInstall: () => {
              void pwa.promptInstall();
            },
          }}
          onClose={() => setModal('none')}
          onOpenModal={(next) => setModal(next)}
          onInputFocusChange={handleInputFocusChange}
          onTeleport={(zone) => engineRef.current?.teleportTo(zone)}
          onEnterBattlefield={() => engineRef.current?.enterBattlefield()}
          onSelectWeapon={(w) => engineRef.current?.setWeapon(w)}
          onUsePill={(kind) => engineRef.current?.usePill(kind)}
          onEatFish={(kind) => engineRef.current?.eatFish(kind)}
          onStartAlchemy={(recipeId) => engineRef.current?.startAlchemyMinigame(recipeId)}
          onStrikeAlchemy={() => engineRef.current?.strikeAlchemyHeat()}
          onSelectMount={(m) => engineRef.current?.selectMount(m)}
          onAcceptOrClaimQuest={(id) => engineRef.current?.acceptOrClaimQuest(id)}
          onStartBreakthroughOrMeditate={() => engineRef.current?.startBreakthroughOrMeditate()}
          onEnterTower={() => engineRef.current?.enterTower()}
          onPickTowerBuff={(id) => engineRef.current?.pickTowerBuff(id)}
          onRetreatTower={(full) => engineRef.current?.retreatTower(full)}
          onSetGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
          onSetMobileMode={(m) => engineRef.current?.setMobileMode(m)}
          onToggleShowFps={() => engineRef.current?.toggleShowFps()}
          onPreviewTribulation={(st) => engineRef.current?.previewTribulationStage(st)}
          onExportSaveBase64={() => engineRef.current?.exportSaveBase64() ?? ''}
          onExportSaveJson={() => JSON.stringify(engineRef.current?.getRawSaveObject() ?? {}, null, 2)}
          onExportAccountBase64={() => engineRef.current?.exportAccountBase64() ?? ''}
          onExportAccountJson={() => JSON.stringify(engineRef.current?.getAccountStore() ?? {}, null, 2)}
          onImportAnyPayload={(raw) => {
            const res = engineRef.current?.importAnyPayload(raw) ?? { ok: false, error: 'Engine chưa sẵn sàng.' };
            if (res.ok) refreshSlots();
            return res;
          }}
          onResume={() => engineRef.current?.togglePause()}
          onRespawn={() => engineRef.current?.respawnToSect()}
          onResetSave={() => engineRef.current?.resetSave()}
          onReturnTitle={() => engineRef.current?.returnToTitle()}
          authUser={hud.authUser}
          onOpenAuth={() => setModal('auth')}
          onLinkProvider={async (prov) => {
            const cur = hud.authUser ?? { uid: 'guest', displayName: 'Khách', email: '', provider: 'guest' as const };
            const res = await linkAccountProvider(cur, prov);
            if (res.ok) {
              engineRef.current?.applyAuthUser(res.user, res.firstTimeReward);
              refreshSlots();
            }
          }}
          onLogout={() => {
            void engineRef.current?.logoutCurrentUser();
            refreshSlots();
            setModal('none');
          }}
          onRedeemGiftcode={(c) => engineRef.current?.redeemGiftcode(c) ?? { ok: false, error: 'Lỗi.' }}
        />
      )}
    </main>
  );
}

