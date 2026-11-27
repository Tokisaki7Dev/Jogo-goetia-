export type ActNumber = 1 | 2 | 3 | 4;
export type Act3Choice = 'containment' | 'bargain' | 'voracity';
export type EndingId = 'rupture' | 'sovereign' | 'devourer';
export type GoetiaStatus = 'undiscovered' | 'discovered' | 'pact' | 'boss';

export interface SavePayloadV2 {
  schemaVersion: 2;
  savedAt: string;
  updatedAt: string;
  act: ActNumber;
  act3Choice: Act3Choice | null;
  endingId: EndingId | null;
  player: {
    hp: number;
    maxHp: number;
    sealEnergy: number;
    sealCorruption: number;
    x?: number;
    z?: number;
  };
  allies: {
    gaapJoined: boolean;
    paimonJoined: boolean;
    belialJoined: boolean;
  };
  goetia72Overrides: Record<number, GoetiaStatus>;
  act1Progress: {
    wave: number;
    kills: number;
    damageTaken: number;
    elapsedSeconds: number;
    riftUnlocked: boolean;
    claimedAltarIds: string[];
  };
}

export type GameEventType =
  | 'run_started'
  | 'pact_formed'
  | 'act_cleared'
  | 'choice_selected'
  | 'ending_reached'
  | 'save_synced';

export interface GameEventRecord {
  id: string;
  type: GameEventType;
  act: ActNumber;
  label: string;
  sealCorruption: number;
  createdAt: string;
}

const SLOT_ID_PATTERN = /^[a-zA-Z0-9_-]{1,40}$/;
const VALID_ACTS = new Set<number>([1, 2, 3, 4]);
const VALID_CHOICES = new Set<string>(['containment', 'bargain', 'voracity']);
const VALID_ENDINGS = new Set<string>(['rupture', 'sovereign', 'devourer']);
const VALID_STATUSES = new Set<string>(['undiscovered', 'discovered', 'pact', 'boss']);
const VALID_EVENT_TYPES = new Set<string>([
  'run_started',
  'pact_formed',
  'act_cleared',
  'choice_selected',
  'ending_reached',
  'save_synced',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

export function isValidSlotId(slotId: string): boolean {
  return SLOT_ID_PATTERN.test(slotId);
}

export function validateSavePayloadV2(input: unknown): SavePayloadV2 | null {
  if (!isRecord(input)) return null;
  if (input.schemaVersion !== 2) return null;
  if (typeof input.act !== 'number' || !VALID_ACTS.has(input.act)) return null;

  const savedAt =
    typeof input.savedAt === 'string' && input.savedAt.length > 0 && input.savedAt.length <= 64
      ? input.savedAt
      : new Date().toISOString();

  const updatedAt =
    typeof input.updatedAt === 'string' && input.updatedAt.length > 0 && input.updatedAt.length <= 64
      ? input.updatedAt
      : savedAt;

  const act3Choice =
    input.act3Choice === null || input.act3Choice === undefined
      ? null
      : typeof input.act3Choice === 'string' && VALID_CHOICES.has(input.act3Choice)
      ? (input.act3Choice as Act3Choice)
      : undefined;
  if (act3Choice === undefined) return null;

  const endingId =
    input.endingId === null || input.endingId === undefined
      ? null
      : typeof input.endingId === 'string' && VALID_ENDINGS.has(input.endingId)
      ? (input.endingId as EndingId)
      : undefined;
  if (endingId === undefined) return null;

  if (!isRecord(input.player)) return null;
  if (
    !isFiniteInRange(input.player.hp, 0, 5000) ||
    !isFiniteInRange(input.player.maxHp, 1, 5000) ||
    !isFiniteInRange(input.player.sealEnergy, 0, 1000) ||
    !isFiniteInRange(input.player.sealCorruption, 0, 100)
  ) {
    return null;
  }

  const playerX =
    input.player.x === undefined
      ? 0
      : isFiniteInRange(input.player.x, -30, 30)
      ? Number(input.player.x.toFixed(2))
      : undefined;
  const playerZ =
    input.player.z === undefined
      ? 3.5
      : isFiniteInRange(input.player.z, -30, 30)
      ? Number(input.player.z.toFixed(2))
      : undefined;
  if (playerX === undefined || playerZ === undefined) return null;

  if (!isRecord(input.allies)) return null;
  if (
    typeof input.allies.gaapJoined !== 'boolean' ||
    typeof input.allies.paimonJoined !== 'boolean' ||
    typeof input.allies.belialJoined !== 'boolean'
  ) {
    return null;
  }

  if (!isRecord(input.goetia72Overrides)) return null;
  const cleanOverrides: Record<number, GoetiaStatus> = {};
  const entries = Object.entries(input.goetia72Overrides);
  if (entries.length > 72) return null;
  for (const [rawId, rawStatus] of entries) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id < 1 || id > 72) return null;
    if (typeof rawStatus !== 'string' || !VALID_STATUSES.has(rawStatus)) return null;
    cleanOverrides[id] = rawStatus as GoetiaStatus;
  }

  if (!isRecord(input.act1Progress)) return null;
  if (
    !isFiniteInRange(input.act1Progress.wave, 1, 20) ||
    !isFiniteInRange(input.act1Progress.kills, 0, 100000) ||
    !isFiniteInRange(input.act1Progress.damageTaken, 0, 1000000) ||
    !isFiniteInRange(input.act1Progress.elapsedSeconds, 0, 1000000) ||
    typeof input.act1Progress.riftUnlocked !== 'boolean' ||
    !Array.isArray(input.act1Progress.claimedAltarIds)
  ) {
    return null;
  }

  const claimedAltarIds = input.act1Progress.claimedAltarIds
    .filter((item): item is string => typeof item === 'string' && item.length > 0 && item.length <= 64)
    .slice(0, 32);

  return {
    schemaVersion: 2,
    savedAt,
    updatedAt,
    act: input.act as ActNumber,
    act3Choice,
    endingId,
    player: {
      hp: Math.round(input.player.hp),
      maxHp: Math.round(input.player.maxHp),
      sealEnergy: Math.round(input.player.sealEnergy),
      sealCorruption: Math.round(input.player.sealCorruption),
      x: playerX,
      z: playerZ,
    },
    allies: {
      gaapJoined: input.allies.gaapJoined,
      paimonJoined: input.allies.paimonJoined,
      belialJoined: input.allies.belialJoined,
    },
    goetia72Overrides: cleanOverrides,
    act1Progress: {
      wave: Math.round(input.act1Progress.wave),
      kills: Math.round(input.act1Progress.kills),
      damageTaken: Math.round(input.act1Progress.damageTaken),
      elapsedSeconds: Math.round(input.act1Progress.elapsedSeconds),
      riftUnlocked: input.act1Progress.riftUnlocked,
      claimedAltarIds,
    },
  };
}

export function validateCloudSaveEnvelope(
  input: unknown
): { slotId: string; data: SavePayloadV2 } | null {
  if (!isRecord(input)) return null;
  const rawSlot = typeof input.slotId === 'string' ? input.slotId : '';
  if (!isValidSlotId(rawSlot)) return null;
  const data = validateSavePayloadV2(input.data);
  if (!data) return null;
  return { slotId: rawSlot, data };
}

export function validateGameEventInput(
  input: unknown
): { type: GameEventType; act: ActNumber; label: string; sealCorruption: number } | null {
  if (!isRecord(input)) return null;
  if (typeof input.type !== 'string' || !VALID_EVENT_TYPES.has(input.type)) return null;
  if (typeof input.act !== 'number' || !VALID_ACTS.has(input.act)) return null;
  if (typeof input.label !== 'string') return null;
  const trimmedLabel = input.label.trim();
  if (trimmedLabel.length === 0 || trimmedLabel.length > 140) return null;
  if (!isFiniteInRange(input.sealCorruption, 0, 100)) return null;

  return {
    type: input.type as GameEventType,
    act: input.act as ActNumber,
    label: trimmedLabel,
    sealCorruption: Math.round(input.sealCorruption),
  };
}
