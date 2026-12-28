import { ACCOUNT_SAVE_KEY, INITIAL_SAVE_KEY, LEGACY_SAVE_KEY, REALMS } from './data';
import { generateLootUid } from './LootSystem';
import { createDefaultSave, migrateSave } from './rules';
import { decodeAndValidateSave } from './WorldEventsData';
import {
  AccountSaveStore,
  AuthUser,
  SaveData,
  SaveSlotSummary,
  SectPathId,
  SharedStashItem,
  WeaponId,
} from './types';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export const SHARED_STASH_CAPACITY = 16;

let activeUserId: string | null = null;

export function setActiveStorageUser(uid: string | null): void {
  activeUserId = uid && uid !== 'guest' ? uid : null;
}

export function getAccountStorageKey(uid: string | null = activeUserId): string {
  if (!uid || uid === 'guest') return ACCOUNT_SAVE_KEY;
  return `${ACCOUNT_SAVE_KEY}_${uid}`;
}

export function isCurrentUserGuest(user: AuthUser | null | undefined): boolean {
  if (!user) return true;
  if (typeof user.isGuest === 'boolean') return user.isGuest;
  return user.provider === 'guest' || user.uid === 'guest';
}

export function isValidStartedSave(raw: unknown): raw is SaveData {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.hasStarted !== true) return false;
  if (typeof s.playerName !== 'string' || s.playerName.trim().length === 0) return false;
  const hasRealmStr = typeof s.realm === 'string' && s.realm.trim().length > 0;
  const hasRealmIdx =
    typeof s.realmIndex === 'number' &&
    Number.isFinite(s.realmIndex) &&
    s.realmIndex >= 0 &&
    s.realmIndex < REALMS.length;
  return hasRealmStr || hasRealmIdx;
}

export function findValidGuestContinueSlotFromStorage(
  storage: StorageLike | null = getDefaultStorage()
): { slotIndex: 0 | 1 | 2; save: SaveData } | null {
  if (!storage) return null;
  try {
    const rawAccount = storage.getItem(ACCOUNT_SAVE_KEY);
    if (rawAccount) {
      const parsed = JSON.parse(rawAccount) as Partial<AccountSaveStore>;
      if (parsed && Array.isArray(parsed.slots) && parsed.slots.length === 3) {
        const preferred: 0 | 1 | 2 =
          parsed.activeSlot === 1 ? 1 : parsed.activeSlot === 2 ? 2 : 0;
        const order: Array<0 | 1 | 2> = [
          preferred,
          ...(([0, 1, 2] as const).filter((i) => i !== preferred)),
        ];
        for (const idx of order) {
          const candidate = parsed.slots[idx];
          if (isValidStartedSave(candidate)) {
            return {
              slotIndex: idx,
              save: migrateSave(candidate as unknown as Record<string, unknown>),
            };
          }
        }
      }
    }

    const legacyRaw = storage.getItem(INITIAL_SAVE_KEY) || storage.getItem(LEGACY_SAVE_KEY);
    if (legacyRaw) {
      const parsedLegacy = JSON.parse(legacyRaw) as unknown;
      if (isValidStartedSave(parsedLegacy)) {
        return {
          slotIndex: 0,
          save: migrateSave(parsedLegacy as unknown as Record<string, unknown>),
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function canGuestContinue(
  user: AuthUser | null | undefined,
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  return isCurrentUserGuest(user) && findValidGuestContinueSlotFromStorage(storage) !== null;
}

export function copyGuestStoreToUserIfEmpty(
  uid: string,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage || !uid || uid === 'guest') return;
  const userKey = getAccountStorageKey(uid);
  if (!storage.getItem(userKey) && findValidGuestContinueSlotFromStorage(storage)) {
    const guestRaw = storage.getItem(ACCOUNT_SAVE_KEY);
    if (guestRaw) {
      storage.setItem(userKey, guestRaw);
    }
  }
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createEmptyAccountStore(): AccountSaveStore {
  return {
    version: '1.0',
    activeSlot: 0,
    slots: [null, null, null],
    sharedStash: [],
  };
}

export function loadAccountStore(storage: StorageLike | null = getDefaultStorage()): AccountSaveStore {
  if (!storage) return createEmptyAccountStore();

  try {
    const accKey = getAccountStorageKey();
    const rawAccount = storage.getItem(accKey);
    if (rawAccount) {
      const parsed = JSON.parse(rawAccount) as Partial<AccountSaveStore>;
      if (parsed && Array.isArray(parsed.slots) && parsed.slots.length === 3) {
        const activeSlot: 0 | 1 | 2 =
          parsed.activeSlot === 1 ? 1 : parsed.activeSlot === 2 ? 2 : 0;
        const slots: [SaveData | null, SaveData | null, SaveData | null] = [
          parsed.slots[0] ? migrateSave(parsed.slots[0] as unknown as Record<string, unknown>) : null,
          parsed.slots[1] ? migrateSave(parsed.slots[1] as unknown as Record<string, unknown>) : null,
          parsed.slots[2] ? migrateSave(parsed.slots[2] as unknown as Record<string, unknown>) : null,
        ];
        const store: AccountSaveStore = {
          version: '1.0',
          activeSlot,
          slots,
          sharedStash: Array.isArray(parsed.sharedStash) ? parsed.sharedStash.slice(0, SHARED_STASH_CAPACITY) : [],
        };
        return store;
      }
    }

    // Auto-migrate legacy v2/v1 single save into Slot 1 (for default/guest profile only)
    if (!activeUserId) {
      const legacyRaw = storage.getItem(INITIAL_SAVE_KEY) || storage.getItem(LEGACY_SAVE_KEY);
      if (legacyRaw) {
        const parsedLegacy = JSON.parse(legacyRaw) as Record<string, unknown>;
        const migrated = migrateSave(parsedLegacy);
        const store: AccountSaveStore = {
          version: '1.0',
          activeSlot: 0,
          slots: [migrated, null, null],
          sharedStash: [],
        };
        saveAccountStore(store, storage);
        return store;
      }
    }
  } catch {
    // Fallback to clean account store
  }

  return createEmptyAccountStore();
}

export function saveAccountStore(
  store: AccountSaveStore,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(getAccountStorageKey(), JSON.stringify(store));
    if (!activeUserId) {
      const active = store.slots[store.activeSlot];
      if (active && active.hasStarted === true) {
        storage.setItem(INITIAL_SAVE_KEY, JSON.stringify(active));
      } else {
        storage.removeItem?.(INITIAL_SAVE_KEY);
      }
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function saveToActiveSlot(
  save: SaveData,
  storage: StorageLike | null = getDefaultStorage()
): AccountSaveStore {
  const store = loadAccountStore(storage);
  const stamped: SaveData = {
    ...save,
    version: '1.0',
    updatedAt: Date.now(),
  };
  const nextSlots: [SaveData | null, SaveData | null, SaveData | null] = [...store.slots] as [
    SaveData | null,
    SaveData | null,
    SaveData | null,
  ];
  nextSlots[store.activeSlot] = stamped;
  const updated: AccountSaveStore = {
    ...store,
    version: '1.0',
    slots: nextSlots,
  };
  saveAccountStore(updated, storage);
  return updated;
}

export function createSaveInSlot(
  slotIndex: 0 | 1 | 2,
  playerName: string,
  sectPath: SectPathId,
  storage: StorageLike | null = getDefaultStorage(),
  primaryWeapon?: WeaponId
): { store: AccountSaveStore; save: SaveData } {
  const store = loadAccountStore(storage);
  const cleanName = playerName.trim() || 'Lâm Phong';
  const baseFresh = createDefaultSave(sectPath, cleanName, primaryWeapon);
  const fresh: SaveData = {
    ...baseFresh,
    realm: REALMS[Math.max(0, Math.min(REALMS.length - 1, baseFresh.realmIndex))].name,
    hasStarted: true,
  };
  const nextSlots: [SaveData | null, SaveData | null, SaveData | null] = [...store.slots] as [
    SaveData | null,
    SaveData | null,
    SaveData | null,
  ];
  nextSlots[slotIndex] = fresh;
  const nextStore: AccountSaveStore = {
    ...store,
    version: '1.0',
    activeSlot: slotIndex,
    slots: nextSlots,
  };
  saveAccountStore(nextStore, storage);
  return { store: nextStore, save: fresh };
}

export function switchActiveSlot(
  slotIndex: 0 | 1 | 2,
  storage: StorageLike | null = getDefaultStorage()
): { store: AccountSaveStore; save: SaveData | null } {
  const store = loadAccountStore(storage);
  const nextStore: AccountSaveStore = {
    ...store,
    activeSlot: slotIndex,
  };
  saveAccountStore(nextStore, storage);
  return { store: nextStore, save: nextStore.slots[slotIndex] };
}

export function deleteSaveSlot(
  slotIndex: 0 | 1 | 2,
  storage: StorageLike | null = getDefaultStorage()
): AccountSaveStore {
  const store = loadAccountStore(storage);
  const nextSlots: [SaveData | null, SaveData | null, SaveData | null] = [...store.slots] as [
    SaveData | null,
    SaveData | null,
    SaveData | null,
  ];
  nextSlots[slotIndex] = null;

  let nextActive = store.activeSlot;
  if (nextActive === slotIndex) {
    const fallbackIdx = nextSlots.findIndex((s) => s !== null);
    nextActive = fallbackIdx >= 0 ? (fallbackIdx as 0 | 1 | 2) : 0;
  }

  const nextStore: AccountSaveStore = {
    ...store,
    activeSlot: nextActive,
    slots: nextSlots,
  };
  saveAccountStore(nextStore, storage);
  return nextStore;
}

export function listSlotSummaries(store: AccountSaveStore): SaveSlotSummary[] {
  return ([0, 1, 2] as const).map((idx) => {
    const s = store.slots[idx];
    if (!s) {
      return {
        slotIndex: idx,
        empty: true,
        playerName: 'Ô Trống',
        sectPath: 'chinh_dao',
        realmName: 'Chưa khởi tạo',
        realmIndex: 0,
        hasStarted: false,
        updatedAt: 0,
        totalKills: 0,
        spiritStones: 0,
      };
    }
    const realm = REALMS[Math.max(0, Math.min(REALMS.length - 1, s.realmIndex))];
    return {
      slotIndex: idx,
      empty: false,
      playerName: s.playerName,
      sectPath: s.sectPath ?? 'chinh_dao',
      realmName: s.realm?.trim() || realm.name,
      realmIndex: s.realmIndex,
      hasStarted: s.hasStarted === true,
      updatedAt: s.updatedAt ?? 0,
      totalKills: s.totalKills ?? 0,
      spiritStones: s.spiritStones ?? 0,
    };
  });
}

export function depositToSharedStash(
  store: AccountSaveStore,
  incoming: Omit<SharedStashItem, 'id'>
): { ok: true; store: AccountSaveStore } | { ok: false; error: string } {
  const nextStash = store.sharedStash.map((item) => ({ ...item }));

  // Stack identical stackable resources
  if (incoming.kind !== 'equip') {
    const existing = nextStash.find(
      (item) =>
        item.kind === incoming.kind &&
        item.gemKind === incoming.gemKind &&
        item.materialKey === incoming.materialKey
    );
    if (existing) {
      existing.amount += incoming.amount;
      return { ok: true, store: { ...store, sharedStash: nextStash } };
    }
  }

  if (nextStash.length >= SHARED_STASH_CAPACITY) {
    return { ok: false, error: 'Rương Bảo Khố Chung đã đầy (tối đa 16 ô).' };
  }

  nextStash.push({
    ...incoming,
    id: generateLootUid('stash'),
  });
  return { ok: true, store: { ...store, sharedStash: nextStash } };
}

export function withdrawFromSharedStash(
  store: AccountSaveStore,
  stashId: string
): { item: SharedStashItem; store: AccountSaveStore } | null {
  const idx = store.sharedStash.findIndex((i) => i.id === stashId);
  if (idx < 0) return null;
  const item = store.sharedStash[idx];
  const nextStash = store.sharedStash.filter((i) => i.id !== stashId);
  return {
    item,
    store: {
      ...store,
      sharedStash: nextStash,
    },
  };
}

export function encodeAccountBase64(store: AccountSaveStore): string {
  const json = JSON.stringify(store);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function importSaveOrAccountPayload(
  input: string,
  storage: StorageLike | null = getDefaultStorage()
): { ok: true; mode: 'account' | 'single'; store: AccountSaveStore; activeSave: SaveData | null } | { ok: false; error: string } {
  const decoded = decodeAndValidateSave(input);
  if (!decoded.ok) return decoded;

  if (decoded.kind === 'account') {
    const rawAcc = decoded.data as Partial<AccountSaveStore>;
    const rawSlots = Array.isArray(rawAcc.slots) ? rawAcc.slots : [null, null, null];
    const migratedSlots: [SaveData | null, SaveData | null, SaveData | null] = [
      rawSlots[0] ? migrateSave(rawSlots[0] as unknown as Record<string, unknown>) : null,
      rawSlots[1] ? migrateSave(rawSlots[1] as unknown as Record<string, unknown>) : null,
      rawSlots[2] ? migrateSave(rawSlots[2] as unknown as Record<string, unknown>) : null,
    ];
    let activeSlot: 0 | 1 | 2 = rawAcc.activeSlot === 1 ? 1 : rawAcc.activeSlot === 2 ? 2 : 0;
    if (!migratedSlots[activeSlot]) {
      const firstPopulated = migratedSlots.findIndex((s) => s !== null);
      if (firstPopulated >= 0) activeSlot = firstPopulated as 0 | 1 | 2;
    }
    const nextStore: AccountSaveStore = {
      version: '1.0',
      activeSlot,
      slots: migratedSlots,
      sharedStash: Array.isArray(rawAcc.sharedStash)
        ? (rawAcc.sharedStash as SharedStashItem[]).slice(0, SHARED_STASH_CAPACITY)
        : [],
    };
    saveAccountStore(nextStore, storage);
    return { ok: true, mode: 'account', store: nextStore, activeSave: nextStore.slots[activeSlot] };
  }

  // Single save imported into active slot
  const currentStore = loadAccountStore(storage);
  const migratedSingle = migrateSave(decoded.data);
  const nextSlots: [SaveData | null, SaveData | null, SaveData | null] = [...currentStore.slots] as [
    SaveData | null,
    SaveData | null,
    SaveData | null,
  ];
  nextSlots[currentStore.activeSlot] = migratedSingle;
  const nextStore: AccountSaveStore = {
    ...currentStore,
    version: '1.0',
    slots: nextSlots,
  };
  saveAccountStore(nextStore, storage);
  return { ok: true, mode: 'single', store: nextStore, activeSave: migratedSingle };
}
