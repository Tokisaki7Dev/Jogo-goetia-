import { GoetiaDemon, GoetiaStatus } from './goetia72';

export type GamePhase = 'title' | 'playing' | 'paused' | 'choice' | 'act_clear' | 'gameover';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type ActNumber = 1 | 2 | 3 | 4;

export type Act3Choice = 'containment' | 'bargain' | 'voracity';

export type EndingId = 'rupture' | 'sovereign' | 'devourer';

export interface EndingSummary {
  id: EndingId;
  title: string;
  subtitle: string;
  description: string;
  closingLine: string;
}

export type EnemyArchetype =
  | 'butcher'
  | 'sentinel'
  | 'acolyte'
  | 'warden'
  | 'illusion'
  | 'duke_mirrors'
  | 'prelate'
  | 'architect';

export type EnemyBehaviorState = 'chase' | 'windup' | 'attack' | 'recover' | 'stagger';

export interface Vec2 {
  x: number;
  z: number;
}

export interface PillarCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
  height: number;
  kind: 'pillar' | 'brazier' | 'ossuary' | 'altar';
}

export interface RiftGate {
  id: string;
  x: number;
  z: number;
  halfWidth: number;
  halfDepth: number;
  unlocked: boolean;
  label: string;
}

export interface PactAltar {
  id: string;
  act: ActNumber;
  kind: 'altar' | 'mirror' | 'blood_seal';
  demonId: number;
  name: string;
  x: number;
  z: number;
  radius: number;
  claimed: boolean;
}

export type CompanionId = 'gaap' | 'paimon' | 'belial';

export interface CompanionState {
  id: CompanionId;
  name: string;
  active: boolean;
  x: number;
  z: number;
  vx: number;
  vz: number;
  facing: number;
  attackCooldown: number;
  riftAnimTimer: number;
  synergyTimer: number;
  synergyCooldown: number;
  walkDistance: number;
}

export interface ActiveSummonState {
  demonId: number;
  name: string;
  affinity: string;
  timer: number;
  maxTimer: number;
  tickTimer: number;
  x: number;
  z: number;
}

export interface PlayerState {
  x: number;
  z: number;
  vx: number;
  vz: number;
  facing: number;
  radius: number;
  hp: number;
  maxHp: number;
  trailHp: number;
  sealEnergy: number;
  maxSealEnergy: number;
  sealCorruption: number;
  maxSealCorruption: number;
  attackTimer: number;
  attackCooldown: number;
  attackCombo: number;
  attackHitApplied: boolean;
  dashTimer: number;
  dashCooldown: number;
  dashDirX: number;
  dashDirZ: number;
  sealCastTimer: number;
  sealCooldown: number;
  eclipseCooldown: number;
  bloodPactCooldown: number;
  invulnTimer: number;
  hitFlashTimer: number;
  walkDistance: number;
  damageReduction: number;
  critBonus: number;
}

export interface EnemyState {
  id: number;
  archetype: EnemyArchetype;
  name: string;
  x: number;
  z: number;
  vx: number;
  vz: number;
  facing: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  attackRange: number;
  behavior: EnemyBehaviorState;
  stateTimer: number;
  windupDuration: number;
  cooldownTimer: number;
  hitFlashTimer: number;
  koTimer: number;
  dead: boolean;
  dying: boolean;
  walkDistance: number;
  orbitSign: number;
  isBoss?: boolean;
  bossPhase?: 1 | 2 | 3;
  shieldActive?: boolean;
  markedTimer?: number;
}

export interface ProjectileState {
  id: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  radius: number;
  damage: number;
  life: number;
  fromPlayer: boolean;
  colorHex?: number;
  appliesMark?: boolean;
}

export interface CombatBark {
  speaker: string;
  text: string;
  tone: 'cynical' | 'seal' | 'warning' | 'gaap' | 'paimon' | 'belial';
  ttl: number;
}

export interface FloatingDamage {
  id: number;
  x: number;
  y: number;
  z: number;
  amount: number;
  crit: boolean;
  seal: boolean;
  age: number;
  screenX: number;
  screenY: number;
  visible: boolean;
}

export type SyncStatus = 'idle' | 'syncing' | 'cloud_ok' | 'offline_local';

export interface HudSnapshot {
  phase: GamePhase;
  act: ActNumber;
  actTitle: string;
  victory: boolean;
  act3Choice: Act3Choice | null;
  ending: EndingSummary | null;
  hp: number;
  maxHp: number;
  trailHp: number;
  sealEnergy: number;
  maxSealEnergy: number;
  sealCorruption: number;
  maxSealCorruption: number;
  wave: number;
  maxWaves: number;
  kills: number;
  damageTaken: number;
  elapsedSeconds: number;
  dashCooldownRatio: number;
  sealCooldownRatio: number;
  synergyCooldownRatio: number;
  eclipseCooldownRatio: number;
  bloodPactCooldownRatio: number;
  activeSynergyAlly: CompanionId;
  graphicsQuality: GraphicsQuality;
  attackActive: boolean;
  muted: boolean;
  bark: CombatBark | null;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: number;
  bossShielded: boolean;
  hasSavedRun: boolean;
  saveStatusMessage: string | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  gaapActive: boolean;
  paimonActive: boolean;
  belialActive: boolean;
  riftUnlocked: boolean;
  nearbyPrompt: string | null;
  activeSummon: {
    demonId: number;
    name: string;
    remaining: number;
    maxTimer: number;
  } | null;
  pactCount: number;
  discoveredCount: number;
  grimoireOpen: boolean;
  goetia72: GoetiaDemon[];
}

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

export interface InputIntent {
  moveX: number;
  moveZ: number;
  aimX: number | null;
  aimZ: number | null;
  attackPressed: boolean;
  dashPressed: boolean;
  sealPressed: boolean;
  synergyPressed: boolean;
  eclipsePressed: boolean;
  bloodPactPressed?: boolean;
  interactPressed: boolean;
}
