import {
  applyGoetiaOverrides,
  createInitialGoetia72,
  extractGoetiaOverrides,
  GoetiaDemon,
  setDemonStatus,
} from './goetia72';
import {
  Act3Choice,
  ActNumber,
  ActiveSummonState,
  CombatBark,
  CompanionId,
  CompanionState,
  EndingId,
  EndingSummary,
  EnemyArchetype,
  EnemyState,
  InputIntent,
  PactAltar,
  PillarCollider,
  PlayerState,
  ProjectileState,
  RiftGate,
  SavePayloadV2,
} from './types';

export const ARENA_MIN_X = -19.5;
export const ARENA_MAX_X = 24.5;
export const ARENA_HALF_Z = 19.5;
export const PARTITION_X = 14.5;
export const MAX_WAVES = 3;
export const SAVE_STORAGE_KEY = 'ars_goetia_save_v2';
export const LEGACY_SAVE_STORAGE_KEY = 'ars_goetia_phase1_ossuary_v1';

export const ACT_TITLES: Record<ActNumber, string> = {
  1: 'Ato I · Ossuário de Bronze',
  2: 'Ato II · Pântano dos Espelhos Mortos',
  3: 'Ato III · Catedral Invertida de Vidro Negro',
  4: 'Ato IV · O Trono da Coroa Partida',
};

export const ACT_SUBTITLES: Record<ActNumber, string> = {
  1: 'A Vala, a Ferrugem e o Acordo Frio',
  2: 'Águas Paradas, Paimon e Reflexos que Mentem',
  3: 'O Peso do Nome, Belial e a Escolha do Selo',
  4: 'O Quarteto Completo sob o Eclipse Total',
};

export function getMaxWavesForAct(act: ActNumber): number {
  return act === 4 ? 2 : 3;
}

export const ARENA_COLLIDERS: PillarCollider[] = [
  { id: 'pillar-nw', x: -9.5, z: -9.5, radius: 1.15, height: 6.4, kind: 'pillar' },
  { id: 'pillar-ne', x: 9.2, z: -9.5, radius: 1.15, height: 6.4, kind: 'pillar' },
  { id: 'pillar-sw', x: -9.5, z: 9.5, radius: 1.15, height: 6.4, kind: 'pillar' },
  { id: 'pillar-se', x: 11.2, z: 11.4, radius: 1.15, height: 4.4, kind: 'pillar' },
  { id: 'brazier-n', x: -1.0, z: -12.5, radius: 0.78, height: 2.1, kind: 'brazier' },
  { id: 'brazier-s', x: -1.0, z: 12.5, radius: 0.78, height: 2.1, kind: 'brazier' },
  { id: 'brazier-w', x: -12.5, z: 0, radius: 0.78, height: 2.1, kind: 'brazier' },
  { id: 'brazier-e', x: 11.2, z: -4.2, radius: 0.78, height: 2.1, kind: 'brazier' },
  { id: 'ossuary-1', x: -14.0, z: -13.5, radius: 1.35, height: 1.8, kind: 'ossuary' },
  { id: 'ossuary-2', x: 10.5, z: -14.2, radius: 1.35, height: 1.8, kind: 'ossuary' },
  { id: 'ossuary-3', x: -14.0, z: 13.5, radius: 1.35, height: 1.8, kind: 'ossuary' },
  { id: 'ossuary-4', x: 10.5, z: 14.2, radius: 1.35, height: 1.8, kind: 'ossuary' },
];

export function createInitialRiftGate(act: ActNumber = 1): RiftGate {
  const labelByAct: Record<ActNumber, string> = {
    1: 'Grade Selada · Abrir Fenda Espacial [F]',
    2: 'Espelho Submerso · Fenda para Arquivo [F]',
    3: 'Portão de Vidro · Rasgar Barreira [F]',
    4: 'Passagem do Eclipse · Fenda Aberta [F]',
  };
  return {
    id: `rift-act-${act}`,
    x: PARTITION_X,
    z: 0,
    halfWidth: 0.85,
    halfDepth: 2.75,
    unlocked: act === 4,
    label: labelByAct[act],
  };
}

export function createInitialAltars(act: ActNumber = 1): PactAltar[] {
  if (act === 1) {
    return [
      {
        id: 'altar-ronove',
        act: 1,
        kind: 'altar',
        demonId: 27,
        name: 'Altar de Ronove (#27)',
        x: 20.5,
        z: -5.5,
        radius: 1.05,
        claimed: false,
      },
      {
        id: 'altar-vassago',
        act: 1,
        kind: 'altar',
        demonId: 3,
        name: 'Altar de Vassago (#3)',
        x: 20.5,
        z: 5.5,
        radius: 1.05,
        claimed: false,
      },
    ];
  }
  if (act === 2) {
    return [
      {
        id: 'mirror-dantalion',
        act: 2,
        kind: 'mirror',
        demonId: 71,
        name: 'Espelho de Dantalion (#71)',
        x: -11.5,
        z: -4.2,
        radius: 1.05,
        claimed: false,
      },
      {
        id: 'mirror-sabnock',
        act: 2,
        kind: 'mirror',
        demonId: 43,
        name: 'Forja Afogada · Sabnock (#43)',
        x: 20.5,
        z: 0,
        radius: 1.05,
        claimed: false,
      },
    ];
  }
  if (act === 3) {
    return [
      {
        id: 'blood-bael',
        act: 3,
        kind: 'blood_seal',
        demonId: 1,
        name: 'Selo de Sangue · Bael (#1)',
        x: -11.5,
        z: 4.4,
        radius: 1.05,
        claimed: false,
      },
      {
        id: 'blood-asmoday',
        act: 3,
        kind: 'blood_seal',
        demonId: 32,
        name: 'Selo de Sangue · Asmoday (#32)',
        x: 20.5,
        z: -4.4,
        radius: 1.05,
        claimed: false,
      },
    ];
  }
  return [
    {
      id: 'altar-marchosias',
      act: 4,
      kind: 'altar',
      demonId: 35,
      name: 'Relicário de Marchosias (#35)',
      x: 20.5,
      z: 0,
      radius: 1.05,
      claimed: false,
    },
  ];
}

export function createInitialGaap(): CompanionState {
  return {
    id: 'gaap',
    name: 'Gaap',
    active: true,
    x: -2.4,
    z: 5.0,
    vx: 0,
    vz: 0,
    facing: Math.PI,
    attackCooldown: 1.0,
    riftAnimTimer: 0,
    synergyTimer: 0,
    synergyCooldown: 0,
    walkDistance: 0,
  };
}

export function createInitialPaimon(active = false): CompanionState {
  return {
    id: 'paimon',
    name: 'Paimon',
    active,
    x: 2.5,
    z: 5.2,
    vx: 0,
    vz: 0,
    facing: Math.PI,
    attackCooldown: 1.2,
    riftAnimTimer: 0,
    synergyTimer: 0,
    synergyCooldown: 0,
    walkDistance: 0,
  };
}

export function createInitialBelial(active = false): CompanionState {
  return {
    id: 'belial',
    name: 'Belial',
    active,
    x: -3.2,
    z: 2.2,
    vx: 0,
    vz: 0,
    facing: Math.PI,
    attackCooldown: 0.9,
    riftAnimTimer: 0,
    synergyTimer: 0,
    synergyCooldown: 0,
    walkDistance: 0,
  };
}

export const TOKISAKI_BARKS = {
  awakening: {
    speaker: 'Gaap',
    text: 'Um humano vivo carregando a Chave de Expurgo no braço como se fosse relógio barato. Fascinante.',
    tone: 'gaap' as const,
  },
  gaapBanter1: {
    speaker: 'Tokisaki',
    text: 'Não escolhi o acessório, Gaap. Só abra essas fendas para eu não virar adubo nessa vala.',
    tone: 'cynical' as const,
  },
  riftOpened: {
    speaker: 'Gaap',
    text: 'Fenda aberta. Só não perca o braço tentando negociar com os altares lá dentro.',
    tone: 'gaap' as const,
  },
  synergyCast: {
    speaker: 'Tokisaki & Gaap',
    text: 'Rasga o espaço. Eu termino o serviço.',
    tone: 'seal' as const,
  },
  eclipseCast: {
    speaker: 'Quarteto do Eclipse',
    text: 'Paimon revela a farsa, Belial cobra o juro e o Selo fecha a conta!',
    tone: 'paimon' as const,
  },
  bloodPactCast: {
    speaker: 'Tokisaki & Belial',
    text: 'Pacto de Sangue! Corte os marcados e cobre o juro com juros.',
    tone: 'belial' as const,
  },
  wave2: {
    speaker: 'Tokisaki',
    text: 'Mais açougueiros da Goetia? Eles cobram por hora ou só gostam de apanhar no escuro?',
    tone: 'cynical' as const,
  },
  wave3: {
    speaker: 'Gaap',
    text: 'Malphas e Halphas na saída. Burocracia em forma de latão. Quebre o escudo com a Fenda [Q] ou Expurgo [E].',
    tone: 'gaap' as const,
  },
  act2Intro: {
    speaker: 'Paimon',
    text: 'Gaap com seu charme de coveiro... E um mortal cheirando a Chave Proibida. Vamos caçar o falsificador.',
    tone: 'paimon' as const,
  },
  act2Banter: {
    speaker: 'Gaap',
    text: 'Se Paimon terminar o monólogo antes do fim do século, talvez a gente sobreviva às ilusões.',
    tone: 'gaap' as const,
  },
  act2Boss: {
    speaker: 'Paimon',
    text: 'Astaroth e Gremory brincando de espelhos. Deixe que minha Leitura Arcana marque a carne verdadeira.',
    tone: 'paimon' as const,
  },
  act3Intro: {
    speaker: 'Belial',
    text: 'Vocês parecem um velório sem defunto! Sério que deixaram Marqueses trancarem sua magia, Paimon?',
    tone: 'belial' as const,
  },
  act3Banter: {
    speaker: 'Tokisaki',
    text: 'O braço pesa mais a cada degrau... Pelo menos agora temos um oportunista para abrir as armadilhas.',
    tone: 'cynical' as const,
  },
  act3Boss: {
    speaker: 'Belial',
    text: 'Balam, o vidente de vidro quebrado! Aposto duas coroas que ele não previu essa adaga.',
    tone: 'belial' as const,
  },
  act4Intro: {
    speaker: 'Tokisaki',
    text: 'Agora que sabem que sou uma bomba programada para o trono... última chance de pular fora.',
    tone: 'cynical' as const,
  },
  act4Boss: {
    speaker: 'Belial',
    text: 'Primeira fila para ver a cara do Arquiteto quando o plano dele explodir na própria mão!',
    tone: 'belial' as const,
  },
  sealPulse: {
    speaker: 'Selo de Selamento',
    text: 'A carne cede. Os Nomes Verdadeiros queimam na corrente do teu braço.',
    tone: 'seal' as const,
  },
  lowHp: {
    speaker: 'Tokisaki',
    text: 'Tsc... não vou morrer numa vala de cinzas por causa de burocracia infernal.',
    tone: 'warning' as const,
  },
  victory: {
    speaker: 'Tokisaki',
    text: 'Primeiro portão limpo. Se o resto do Abismo for assim, vou precisar de um café muito forte.',
    tone: 'cynical' as const,
  },
};

export function createInitialPlayer(): PlayerState {
  return {
    x: 0,
    z: 3.5,
    vx: 0,
    vz: 0,
    facing: Math.PI,
    radius: 0.55,
    hp: 120,
    maxHp: 120,
    trailHp: 120,
    sealEnergy: 100,
    maxSealEnergy: 100,
    sealCorruption: 1,
    maxSealCorruption: 10,
    attackTimer: 0,
    attackCooldown: 0,
    attackCombo: 0,
    attackHitApplied: false,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirX: 0,
    dashDirZ: -1,
    sealCastTimer: 0,
    sealCooldown: 0,
    eclipseCooldown: 0,
    bloodPactCooldown: 0,
    invulnTimer: 0,
    hitFlashTimer: 0,
    walkDistance: 0,
    damageReduction: 0,
    critBonus: 0,
  };
}

export function getAvailableSynergyAllies(
  gaapActive: boolean,
  paimonActive: boolean,
  belialActive: boolean
): CompanionId[] {
  const list: CompanionId[] = [];
  if (gaapActive) list.push('gaap');
  if (paimonActive) list.push('paimon');
  if (belialActive) list.push('belial');
  return list.length > 0 ? list : ['gaap'];
}

export function cycleSynergyAlly(
  current: CompanionId,
  gaapActive: boolean,
  paimonActive: boolean,
  belialActive: boolean
): CompanionId {
  const available = getAvailableSynergyAllies(
    gaapActive,
    paimonActive,
    belialActive
  );
  const idx = available.indexOf(current);
  if (idx === -1) return available[0];
  return available[(idx + 1) % available.length];
}

export function createEnemy(
  id: number,
  archetype: EnemyArchetype,
  x: number,
  z: number
): EnemyState {
  switch (archetype) {
    case 'butcher':
      return {
        id,
        archetype,
        name: 'Servo Carniceiro',
        x,
        z,
        vx: 0,
        vz: 0,
        facing: 0,
        radius: 0.58,
        hp: 46,
        maxHp: 46,
        speed: 4.1,
        damage: 11,
        attackRange: 1.65,
        behavior: 'chase',
        stateTimer: 0,
        windupDuration: 0.36,
        cooldownTimer: 0.25,
        hitFlashTimer: 0,
        koTimer: 0,
        dead: false,
        dying: false,
        walkDistance: 0,
        orbitSign: id % 2 === 0 ? 1 : -1,
      };
    case 'sentinel':
      return {
        id,
        archetype,
        name: 'Sentinela de Bronze',
        x,
        z,
        vx: 0,
        vz: 0,
        facing: 0,
        radius: 0.78,
        hp: 95,
        maxHp: 95,
        speed: 2.75,
        damage: 20,
        attackRange: 2.15,
        behavior: 'chase',
        stateTimer: 0,
        windupDuration: 0.58,
        cooldownTimer: 0.6,
        hitFlashTimer: 0,
        koTimer: 0,
        dead: false,
        dying: false,
        walkDistance: 0,
        orbitSign: id % 2 === 0 ? 1 : -1,
      };
    case 'acolyte':
      return {
        id,
        archetype,
        name: 'Acólito da Fenda',
        x,
        z,
        vx: 0,
        vz: 0,
        facing: 0,
        radius: 0.52,
        hp: 38,
        maxHp: 38,
        speed: 3.3,
        damage: 14,
        attackRange: 9.2,
        behavior: 'chase',
        stateTimer: 0,
        windupDuration: 0.62,
        cooldownTimer: 0.9,
        hitFlashTimer: 0,
        koTimer: 0,
        dead: false,
        dying: false,
        walkDistance: 0,
        orbitSign: id % 2 === 0 ? 1 : -1,
      };
    case 'illusion':
      return {
        id,
        archetype,
        name: 'Sósia de Cinza',
        x,
        z,
        vx: 0,
        vz: 0,
        facing: 0,
        radius: 0.54,
        hp: 58,
        maxHp: 58,
        speed: 4.6,
        damage: 15,
        attackRange: 1.85,
        behavior: 'chase',
        stateTimer: 0,
        windupDuration: 0.34,
        cooldownTimer: 0.3,
        hitFlashTimer: 0,
        koTimer: 0,
        dead: false,
        dying: false,
        walkDistance: 0,
        orbitSign: id % 2 === 0 ? 1 : -1,
      };
    case 'warden':
      return {
        id,
        archetype,
        name: 'Carcereiro de Latão (Malphas & Halphas)',
        x,
        z,
        vx: 0,
        vz: 0,
        facing: 0,
        radius: 1.15,
        hp: 260,
        maxHp: 260,
        speed: 2.95,
        damage: 25,
        attackRange: 2.85,
        behavior: 'chase',
        stateTimer: 0,
        windupDuration: 0.68,
        cooldownTimer: 0.7,
        hitFlashTimer: 0,
        koTimer: 0,
        dead: false,
        dying: false,
        walkDistance: 0,
        orbitSign: 1,
        isBoss: true,
        bossPhase: 1,
        shieldActive: false,
      };
    case 'duke_mirrors':
      return {
        id,
        archetype,
        name: 'Duque dos Espelhos Partidos (Astaroth & Gremory)',
        x,
        z,
        vx: 0,
        vz: 0,
        facing: 0,
        radius: 1.1,
        hp: 320,
        maxHp: 320,
        speed: 3.35,
        damage: 24,
        attackRange: 8.8,
        behavior: 'chase',
        stateTimer: 0,
        windupDuration: 0.64,
        cooldownTimer: 0.85,
        hitFlashTimer: 0,
        koTimer: 0,
        dead: false,
        dying: false,
        walkDistance: 0,
        orbitSign: 1,
        isBoss: true,
        bossPhase: 1,
      };
    case 'prelate':
      return {
        id,
        archetype,
        name: 'O Prelado do Vidro Quebrado (Balam & Purson)',
        x,
        z,
        vx: 0,
        vz: 0,
        facing: 0,
        radius: 1.18,
        hp: 380,
        maxHp: 380,
        speed: 3.1,
        damage: 27,
        attackRange: 3.4,
        behavior: 'chase',
        stateTimer: 0,
        windupDuration: 0.6,
        cooldownTimer: 0.75,
        hitFlashTimer: 0,
        koTimer: 0,
        dead: false,
        dying: false,
        walkDistance: 0,
        orbitSign: -1,
        isBoss: true,
        bossPhase: 1,
      };
    case 'architect':
      return {
        id,
        archetype,
        name: 'O Arquiteto da Coroa Partida (Beleth #13)',
        x,
        z,
        vx: 0,
        vz: 0,
        facing: 0,
        radius: 1.28,
        hp: 520,
        maxHp: 520,
        speed: 3.25,
        damage: 29,
        attackRange: 3.6,
        behavior: 'chase',
        stateTimer: 0,
        windupDuration: 0.58,
        cooldownTimer: 0.65,
        hitFlashTimer: 0,
        koTimer: 0,
        dead: false,
        dying: false,
        walkDistance: 0,
        orbitSign: 1,
        isBoss: true,
        bossPhase: 1,
      };
  }
}

export function spawnWaveEnemies(
  wave: number,
  nextIdStart: number,
  act: ActNumber = 1
): EnemyState[] {
  const list: EnemyState[] = [];
  let id = nextIdStart;

  if (act === 1) {
    if (wave === 1) {
      list.push(createEnemy(id++, 'butcher', -5.5, -5.0));
      list.push(createEnemy(id++, 'butcher', 4.5, -5.0));
      list.push(createEnemy(id++, 'acolyte', -1.0, -10.0));
    } else if (wave === 2) {
      list.push(createEnemy(id++, 'butcher', -10.5, -4.5));
      list.push(createEnemy(id++, 'butcher', 8.5, -4.5));
      list.push(createEnemy(id++, 'sentinel', -1.0, -9.5));
      list.push(createEnemy(id++, 'acolyte', -8.5, -11.0));
      list.push(createEnemy(id++, 'acolyte', 6.5, -11.0));
    } else {
      list.push(createEnemy(id++, 'warden', -1.0, -10.5));
      list.push(createEnemy(id++, 'sentinel', -6.5, -8.0));
      list.push(createEnemy(id++, 'butcher', 5.5, -8.0));
      list.push(createEnemy(id++, 'acolyte', -11.0, 2.5));
      list.push(createEnemy(id++, 'acolyte', 9.0, 2.5));
    }
    return list;
  }

  if (act === 2) {
    if (wave === 1) {
      list.push(createEnemy(id++, 'illusion', -5.5, -6.0));
      list.push(createEnemy(id++, 'illusion', 4.5, -6.0));
      list.push(createEnemy(id++, 'acolyte', -1.0, -11.0));
    } else if (wave === 2) {
      list.push(createEnemy(id++, 'illusion', -9.0, -5.0));
      list.push(createEnemy(id++, 'sentinel', -1.0, -9.5));
      list.push(createEnemy(id++, 'acolyte', 7.0, -8.0));
      list.push(createEnemy(id++, 'acolyte', -7.5, -11.5));
    } else {
      list.push(createEnemy(id++, 'duke_mirrors', -1.0, -10.5));
      list.push(createEnemy(id++, 'illusion', -7.0, -7.5));
      list.push(createEnemy(id++, 'illusion', 5.5, -7.5));
      list.push(createEnemy(id++, 'acolyte', 8.5, -11.5));
    }
    return list;
  }

  if (act === 3) {
    if (wave === 1) {
      list.push(createEnemy(id++, 'sentinel', -5.5, -6.5));
      list.push(createEnemy(id++, 'illusion', 4.5, -6.5));
      list.push(createEnemy(id++, 'acolyte', -1.0, -11.5));
    } else if (wave === 2) {
      list.push(createEnemy(id++, 'sentinel', -8.0, -7.0));
      list.push(createEnemy(id++, 'sentinel', 6.0, -7.0));
      list.push(createEnemy(id++, 'illusion', -1.0, -11.0));
      list.push(createEnemy(id++, 'acolyte', 8.5, -12.0));
    } else {
      list.push(createEnemy(id++, 'prelate', -1.0, -10.5));
      list.push(createEnemy(id++, 'sentinel', -7.0, -8.0));
      list.push(createEnemy(id++, 'acolyte', 7.0, -8.5));
      list.push(createEnemy(id++, 'illusion', 0.0, -14.0));
    }
    return list;
  }

  // Act IV: Royal Guard -> Final Boss in 3 Phases
  if (wave === 1) {
    const zagan = createEnemy(id++, 'sentinel', -6.5, -7.5);
    zagan.name = 'Zagan (#61) · Guarda Real';
    zagan.hp = 135;
    zagan.maxHp = 135;
    const vine = createEnemy(id++, 'sentinel', 5.5, -7.5);
    vine.name = 'Vine (#45) · Guarda Real';
    vine.hp = 135;
    vine.maxHp = 135;
    const focalor = createEnemy(id++, 'acolyte', -1.0, -11.5);
    focalor.name = 'Focalor (#41) · Guarda Real';
    focalor.hp = 85;
    focalor.maxHp = 85;
    list.push(zagan, vine, focalor);
  } else {
    list.push(createEnemy(id++, 'architect', -1.0, -10.5));
    list.push(createEnemy(id++, 'sentinel', -7.5, -8.0));
    list.push(createEnemy(id++, 'acolyte', 6.5, -9.0));
  }

  return list;
}

export function resolveArenaAndPillarCollisions(
  entity: { x: number; z: number; radius: number },
  colliders: PillarCollider[] = ARENA_COLLIDERS,
  riftGate?: RiftGate,
  altars?: PactAltar[]
): void {
  if (entity.x < ARENA_MIN_X + entity.radius) entity.x = ARENA_MIN_X + entity.radius;
  if (entity.x > ARENA_MAX_X - entity.radius) entity.x = ARENA_MAX_X - entity.radius;
  if (entity.z < -ARENA_HALF_Z + entity.radius) entity.z = -ARENA_HALF_Z + entity.radius;
  if (entity.z > ARENA_HALF_Z - entity.radius) entity.z = ARENA_HALF_Z - entity.radius;

  const gateOpen = riftGate?.unlocked ?? false;
  const gateHalfDepth = riftGate?.halfDepth ?? 2.75;
  const gateHalfWidth = riftGate?.halfWidth ?? 0.85;
  const insideDoorway =
    gateOpen &&
    Math.abs(entity.z - (riftGate?.z ?? 0)) <= gateHalfDepth - entity.radius * 0.4;

  if (!insideDoorway) {
    const wallLeft = PARTITION_X - gateHalfWidth;
    const wallRight = PARTITION_X + gateHalfWidth;
    if (entity.x + entity.radius > wallLeft && entity.x - entity.radius < wallRight) {
      if (entity.x < PARTITION_X) {
        entity.x = wallLeft - entity.radius;
      } else {
        entity.x = wallRight + entity.radius;
      }
    }
  }

  for (let i = 0; i < colliders.length; i++) {
    const col = colliders[i];
    const dx = entity.x - col.x;
    const dz = entity.z - col.z;
    const minDist = entity.radius + col.radius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = (minDist - dist) / dist;
        entity.x += dx * push;
        entity.z += dz * push;
      } else {
        entity.z += minDist;
      }
    }
  }

  if (altars) {
    for (let i = 0; i < altars.length; i++) {
      const alt = altars[i];
      const dx = entity.x - alt.x;
      const dz = entity.z - alt.z;
      const minDist = entity.radius + alt.radius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.001;
        const push = (minDist - dist) / dist;
        entity.x += dx * push;
        entity.z += dz * push;
      }
    }
  }
}

export function angleDiff(a: number, b: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function isWithinMeleeCone(
  attackerX: number,
  attackerZ: number,
  attackerFacing: number,
  targetX: number,
  targetZ: number,
  targetRadius: number,
  range: number,
  halfAngleRad: number
): boolean {
  const dx = targetX - attackerX;
  const dz = targetZ - attackerZ;
  const dist = Math.hypot(dx, dz);
  if (dist > range + targetRadius) return false;
  if (dist < 0.35 + targetRadius) return true;
  const angleToTarget = Math.atan2(dx, dz);
  return Math.abs(angleDiff(attackerFacing, angleToTarget)) <= halfAngleRad;
}

export interface CombatStepEvents {
  playerSwung: boolean;
  playerDashed: boolean;
  sealTriggered: boolean;
  synergyTriggered: boolean;
  eclipseTriggered: boolean;
  bloodPactTriggered: boolean;
  synergyCenter: { x: number; z: number } | null;
  riftOpened: boolean;
  altarClaimed: PactAltar | null;
  summonStruck: boolean;
  gaapFired: boolean;
  paimonFired: boolean;
  belialStruck: boolean;
  bossPhaseShifted: number | null;
  spawnedAdds: EnemyState[];
  hitsLanded: Array<{
    enemyId: number;
    x: number;
    z: number;
    damage: number;
    crit: boolean;
    seal: boolean;
    killed: boolean;
  }>;
  playerHurt: number;
  spawnedProjectiles: ProjectileState[];
  corruptionIncreased: boolean;
  bark: CombatBark | null;
  nearbyPrompt: string | null;
}

function applyDamageToEnemy(
  e: EnemyState,
  rawDmg: number,
  isCrit: boolean,
  isSealSkill: boolean,
  player: PlayerState,
  events: CombatStepEvents,
  breakShield = false
): void {
  if (e.dead || e.dying) return;
  if (breakShield && e.shieldActive) {
    e.shieldActive = false;
  }
  const shieldMult = e.shieldActive ? 0.5 : 1.0;
  const markMult = e.markedTimer && e.markedTimer > 0 ? 1.35 : 1.0;
  const dmg = Math.max(1, Math.round(rawDmg * shieldMult * markMult));
  e.hp = Math.max(0, e.hp - dmg);
  e.hitFlashTimer = 0.12;

  const killed = e.hp <= 0;
  if (killed) {
    e.dying = true;
    e.koTimer = 0.38;
    if (e.isBoss && player.sealCorruption < player.maxSealCorruption) {
      player.sealCorruption = Math.min(
        player.maxSealCorruption,
        player.sealCorruption + 1
      );
      events.corruptionIncreased = true;
    }
  }

  events.hitsLanded.push({
    enemyId: e.id,
    x: e.x,
    z: e.z,
    damage: dmg,
    crit: isCrit || markMult > 1,
    seal: isSealSkill,
    killed,
  });
}

export function stepPlayerAndCombat(
  player: PlayerState,
  enemies: EnemyState[],
  projectiles: ProjectileState[],
  input: InputIntent,
  dt: number,
  nextProjIdRef: { value: number },
  colliders: PillarCollider[] = ARENA_COLLIDERS,
  gaap?: CompanionState,
  riftGate?: RiftGate,
  altars?: PactAltar[],
  activeSummon?: ActiveSummonState | null,
  paimon?: CompanionState,
  belial?: CompanionState,
  pactCount = 1,
  nextEnemyIdRef: { value: number } = { value: 900 }
): CombatStepEvents {
  const events: CombatStepEvents = {
    playerSwung: false,
    playerDashed: false,
    sealTriggered: false,
    synergyTriggered: false,
    eclipseTriggered: false,
    bloodPactTriggered: false,
    synergyCenter: null,
    riftOpened: false,
    altarClaimed: null,
    summonStruck: false,
    gaapFired: false,
    paimonFired: false,
    belialStruck: false,
    bossPhaseShifted: null,
    spawnedAdds: [],
    hitsLanded: [],
    playerHurt: 0,
    spawnedProjectiles: [],
    corruptionIncreased: false,
    bark: null,
    nearbyPrompt: null,
  };

  player.attackCooldown = Math.max(0, player.attackCooldown - dt);
  player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  player.sealCooldown = Math.max(0, player.sealCooldown - dt);
  player.eclipseCooldown = Math.max(0, player.eclipseCooldown - dt);
  player.bloodPactCooldown = Math.max(0, player.bloodPactCooldown - dt);
  player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  player.hitFlashTimer = Math.max(0, player.hitFlashTimer - dt);
  player.sealCastTimer = Math.max(0, player.sealCastTimer - dt);

  for (const comp of [gaap, paimon, belial]) {
    if (comp) {
      comp.attackCooldown = Math.max(0, comp.attackCooldown - dt);
      comp.riftAnimTimer = Math.max(0, comp.riftAnimTimer - dt);
      comp.synergyTimer = Math.max(0, comp.synergyTimer - dt);
      comp.synergyCooldown = Math.max(0, comp.synergyCooldown - dt);
    }
  }

  // Check if any active blood_seal suppresses regeneration in Act III
  const bloodSuppressionActive =
    altars?.some((a) => a.kind === 'blood_seal' && !a.claimed) ?? false;
  const regenRate =
    (8.5 + player.sealCorruption * 0.65) * (bloodSuppressionActive ? 0.55 : 1.0);
  player.sealEnergy = Math.min(player.maxSealEnergy, player.sealEnergy + regenRate * dt);

  if (player.trailHp > player.hp) {
    player.trailHp = Math.max(player.hp, player.trailHp - 42 * dt);
  } else {
    player.trailHp = player.hp;
  }

  const moveLen = Math.hypot(input.moveX, input.moveZ);
  const normMoveX = moveLen > 0.01 ? input.moveX / moveLen : 0;
  const normMoveZ = moveLen > 0.01 ? input.moveZ / moveLen : 0;

  if (input.aimX !== null && input.aimZ !== null && player.dashTimer <= 0) {
    const adx = input.aimX - player.x;
    const adz = input.aimZ - player.z;
    if (adx * adx + adz * adz > 0.04) {
      player.facing = Math.atan2(adx, adz);
    }
  } else if (moveLen > 0.05 && player.dashTimer <= 0) {
    player.facing = Math.atan2(normMoveX, normMoveZ);
  }

  // Check Rift Gate or Pact Altars / Mirrors / Blood Seals
  if (riftGate && !riftGate.unlocked) {
    const distGate = Math.hypot(player.x - riftGate.x, player.z - riftGate.z);
    if (distGate <= 4.4) {
      events.nearbyPrompt = riftGate.label;
      if (input.interactPressed && gaap?.active) {
        riftGate.unlocked = true;
        gaap.riftAnimTimer = 0.85;
        events.riftOpened = true;
        events.bark = { ...TOKISAKI_BARKS.riftOpened, ttl: 5.0 };
      }
    }
  }

  if (altars && !events.riftOpened) {
    for (let i = 0; i < altars.length; i++) {
      const alt = altars[i];
      if (alt.claimed) continue;
      const dAlt = Math.hypot(player.x - alt.x, player.z - alt.z);
      if (dAlt <= 3.2) {
        const verb =
          alt.kind === 'mirror'
            ? paimon?.active
              ? 'Leitura de Paimon'
              : 'Encarar Espelho'
            : alt.kind === 'blood_seal'
            ? belial?.active
              ? 'Belial Desarma Selo'
              : 'Forçar Selo'
            : 'Selar Pacto';
        events.nearbyPrompt = `${verb}: ${alt.name} [F]`;
        if (input.interactPressed) {
          alt.claimed = true;
          events.altarClaimed = alt;

          if (alt.kind === 'mirror' && !paimon?.active) {
            // Blindly touching a corrupted mirror spawns an ash doppelgänger ambush
            const doubleEnemy = createEnemy(
              nextEnemyIdRef.value++,
              'illusion',
              alt.x + 1.8,
              alt.z + 1.2
            );
            enemies.push(doubleEnemy);
            events.spawnedAdds.push(doubleEnemy);
          }

          if (player.sealCorruption < player.maxSealCorruption) {
            player.sealCorruption = Math.min(
              player.maxSealCorruption,
              player.sealCorruption + 1
            );
            events.corruptionIncreased = true;
          }

          if (alt.demonId === 27) {
            player.maxHp += 15;
            player.hp = Math.min(player.maxHp, player.hp + 25);
            events.bark = {
              speaker: 'Tokisaki',
              text: 'Ronove selado no Grimório. Mais resistência e um confessor de ferro na cabeça.',
              tone: 'cynical',
              ttl: 4.8,
            };
          } else if (alt.demonId === 43) {
            player.damageReduction = Math.min(0.3, player.damageReduction + 0.15);
            events.bark = {
              speaker: 'Paimon',
              text: 'Sabnock da Forja Afogada pactuado. Pelo menos agora você apanha com dignidade.',
              tone: 'paimon',
              ttl: 4.8,
            };
          } else if (alt.demonId === 1 || alt.demonId === 32) {
            player.critBonus += 0.18;
            player.sealEnergy = player.maxSealEnergy;
            events.bark = {
              speaker: 'Belial',
              text: `${alt.name} desarmado sem perder um dedo! A recarga do Selo voltou ao normal.`,
              tone: 'belial',
              ttl: 4.8,
            };
          } else {
            player.sealEnergy = player.maxSealEnergy;
            events.bark = {
              speaker: 'Tokisaki',
              text: `${alt.name} registrado no Grimório. O Selo pulsa com mais força.`,
              tone: 'cynical',
              ttl: 4.8,
            };
          }
        }
        break;
      }
    }
  }

  // Dash trigger
  if (input.dashPressed && player.dashCooldown <= 0 && player.dashTimer <= 0) {
    player.dashTimer = 0.2;
    player.dashCooldown = 0.85;
    player.invulnTimer = Math.max(player.invulnTimer, 0.24);
    if (moveLen > 0.05) {
      player.dashDirX = normMoveX;
      player.dashDirZ = normMoveZ;
      player.facing = Math.atan2(normMoveX, normMoveZ);
    } else {
      player.dashDirX = Math.sin(player.facing);
      player.dashDirZ = Math.cos(player.facing);
    }
    events.playerDashed = true;
  }

  // Synergy Skill 1 [Q]: "Corte de Fenda Abissal" (Tokisaki + Gaap)
  const SYNERGY_COST = 40;
  if (
    input.synergyPressed &&
    gaap?.active &&
    gaap.synergyCooldown <= 0 &&
    player.sealEnergy >= SYNERGY_COST
  ) {
    player.sealEnergy -= SYNERGY_COST;
    gaap.synergyCooldown = 6.0;
    gaap.synergyTimer = 0.65;
    gaap.riftAnimTimer = 0.65;
    player.sealCastTimer = 0.35;

    const vortexX = player.x + Math.sin(player.facing) * 2.6;
    const vortexZ = player.z + Math.cos(player.facing) * 2.6;
    events.synergyTriggered = true;
    events.synergyCenter = { x: vortexX, z: vortexZ };
    events.bark = { ...TOKISAKI_BARKS.synergyCast, ttl: 3.4 };

    const pullRadius = 6.2;
    const synergyDamage = Math.round(48 + player.sealCorruption * 5.2);

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || e.dying) continue;
      const dx = vortexX - e.x;
      const dz = vortexZ - e.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= pullRadius + e.radius) {
        if (dist > 0.35) {
          const pullStrength = e.isBoss ? 0.35 : 0.62;
          e.x += dx * pullStrength;
          e.z += dz * pullStrength;
        }
        if (!e.isBoss) {
          e.behavior = 'stagger';
          e.stateTimer = 0.45;
        }
        applyDamageToEnemy(e, synergyDamage, true, true, player, events, true);
      }
    }
  }

  // Synergy Skill 2 [C]: "Veredito do Eclipse / Juízo dos 72" (Paimon + Belial + Tokisaki)
  const ECLIPSE_COST = 45;
  if (
    input.eclipsePressed &&
    paimon?.active &&
    player.eclipseCooldown <= 0 &&
    player.sealEnergy >= ECLIPSE_COST
  ) {
    player.sealEnergy -= ECLIPSE_COST;
    player.eclipseCooldown = 7.5;
    paimon.synergyTimer = 0.8;
    if (belial?.active) belial.synergyTimer = 0.8;
    player.sealCastTimer = 0.45;
    events.eclipseTriggered = true;
    events.synergyCenter = { x: player.x, z: player.z };
    events.bark = { ...TOKISAKI_BARKS.eclipseCast, ttl: 3.8 };

    const eclipseRadius = 8.4;
    const quartetBonus = belial?.active ? 1.32 : 1.0;
    const pactScaling = 1 + Math.min(0.6, pactCount * 0.06);
    const eclipseDmg = Math.round(
      (52 + player.sealCorruption * 5.5) * quartetBonus * pactScaling
    );

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || e.dying) continue;
      const dist = Math.hypot(e.x - player.x, e.z - player.z);
      if (dist <= eclipseRadius + e.radius) {
        e.markedTimer = 6.0;
        if (!e.isBoss) {
          e.behavior = 'stagger';
          e.stateTimer = 0.6;
        }
        applyDamageToEnemy(e, eclipseDmg, true, true, player, events, true);
      }
    }
  }

  // Synergy Skill 3 [X]: "Pacto de Sangue" (Tokisaki + Belial)
  const BLOOD_PACT_COST = 38;
  if (
    input.bloodPactPressed &&
    belial?.active &&
    player.bloodPactCooldown <= 0 &&
    player.sealEnergy >= BLOOD_PACT_COST
  ) {
    player.sealEnergy -= BLOOD_PACT_COST;
    player.bloodPactCooldown = 5.5;
    belial.synergyTimer = 0.7;
    belial.riftAnimTimer = 0.5;
    player.sealCastTimer = 0.32;
    player.invulnTimer = Math.max(player.invulnTimer, 0.25);

    const strikeX = player.x + Math.sin(player.facing) * 2.2;
    const strikeZ = player.z + Math.cos(player.facing) * 2.2;
    belial.x = strikeX;
    belial.z = strikeZ;
    events.bloodPactTriggered = true;
    events.belialStruck = true;
    events.synergyCenter = { x: strikeX, z: strikeZ };
    events.bark = { ...TOKISAKI_BARKS.bloodPactCast, ttl: 3.4 };

    const strikeRadius = 5.4;
    const baseBloodDmg = 46 + player.sealCorruption * 4.8;
    const killsBefore = events.hitsLanded.filter((h) => h.killed).length;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || e.dying) continue;
      const dist = Math.hypot(e.x - strikeX, e.z - strikeZ);
      if (dist <= strikeRadius + e.radius) {
        const isDebilitated =
          (e.markedTimer ?? 0) > 0 ||
          e.behavior === 'stagger' ||
          e.hp <= e.maxHp * 0.55;
        const dmg = Math.round(baseBloodDmg * (isDebilitated ? 1.85 : 1.0));
        if (!e.isBoss) {
          e.behavior = 'stagger';
          e.stateTimer = 0.45;
        }
        applyDamageToEnemy(e, dmg, true, true, player, events, true);
      }
    }

    const killsAfter = events.hitsLanded.filter((h) => h.killed).length;
    if (killsAfter > killsBefore) {
      player.hp = Math.min(
        player.maxHp,
        player.hp + (killsAfter - killsBefore) * 8
      );
    }
  }

  // Seal Skill [E]: "Expurgo do Selo"
  const SEAL_COST = 35;
  if (
    input.sealPressed &&
    player.sealCooldown <= 0 &&
    player.sealEnergy >= SEAL_COST
  ) {
    player.sealEnergy -= SEAL_COST;
    player.sealCooldown = 3.2;
    player.sealCastTimer = 0.42;
    events.sealTriggered = true;

    const sealRadius = 4.6;
    const sealDamage = Math.round(34 + player.sealCorruption * 4.5);
    const killsBefore = events.hitsLanded.filter((h) => h.killed).length;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || e.dying) continue;
      const dx = e.x - player.x;
      const dz = e.z - player.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= sealRadius + e.radius) {
        const nx = dist > 0.001 ? dx / dist : Math.sin(player.facing);
        const nz = dist > 0.001 ? dz / dist : Math.cos(player.facing);
        e.vx += nx * 10.5;
        e.vz += nz * 10.5;
        if (!e.isBoss) {
          e.behavior = 'stagger';
          e.stateTimer = 0.35;
        }
        applyDamageToEnemy(e, sealDamage, true, true, player, events, true);
      }
    }

    const killsAfter = events.hitsLanded.filter((h) => h.killed).length;
    if (killsAfter > killsBefore && player.sealCorruption < player.maxSealCorruption) {
      player.sealCorruption = Math.min(
        player.maxSealCorruption,
        player.sealCorruption + 1
      );
      events.corruptionIncreased = true;
      events.bark = { ...TOKISAKI_BARKS.sealPulse, ttl: 4.5 };
    }
  }

  // Basic Melee Attack
  if (
    input.attackPressed &&
    player.attackCooldown <= 0 &&
    player.attackTimer <= 0 &&
    player.dashTimer <= 0
  ) {
    player.attackTimer = 0.26;
    player.attackCooldown = 0.36;
    player.attackCombo = (player.attackCombo + 1) % 3;
    player.attackHitApplied = false;
    events.playerSwung = true;

    player.vx += Math.sin(player.facing) * 3.8;
    player.vz += Math.cos(player.facing) * 3.8;
  }

  if (player.attackTimer > 0) {
    player.attackTimer = Math.max(0, player.attackTimer - dt);
    if (!player.attackHitApplied && player.attackTimer <= 0.17) {
      player.attackHitApplied = true;
      const isFinisher = player.attackCombo === 2;
      const range = isFinisher ? 2.75 : 2.35;
      const halfCone = isFinisher ? 1.25 : 1.05;
      const baseDmg = isFinisher ? 28 : 19;
      const bonusDmg = Math.floor(player.sealCorruption * 1.45);
      const critScale = 1 + player.critBonus;

      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (e.dead || e.dying) continue;
        if (
          isWithinMeleeCone(
            player.x,
            player.z,
            player.facing,
            e.x,
            e.z,
            e.radius,
            range,
            halfCone
          )
        ) {
          const dmg = Math.round((baseDmg + bonusDmg) * (isFinisher ? critScale : 1));
          player.sealEnergy = Math.min(player.maxSealEnergy, player.sealEnergy + 7);
          const dx = e.x - player.x;
          const dz = e.z - player.z;
          const dist = Math.hypot(dx, dz) || 1;
          const kb = isFinisher ? 8.2 : 5.2;
          e.vx += (dx / dist) * kb;
          e.vz += (dz / dist) * kb;
          applyDamageToEnemy(e, dmg, isFinisher, false, player, events, false);
        }
      }
    }
  }

  // Player movement
  if (player.dashTimer > 0) {
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    const dashSpeed = 18.5;
    player.vx = player.dashDirX * dashSpeed;
    player.vz = player.dashDirZ * dashSpeed;
  } else {
    const moveSpeed = player.attackTimer > 0 ? 3.2 : 7.1;
    const targetVx = normMoveX * moveSpeed;
    const targetVz = normMoveZ * moveSpeed;
    const damp = 1 - Math.exp(-16 * dt);
    player.vx += (targetVx - player.vx) * damp;
    player.vz += (targetVz - player.vz) * damp;
  }

  const prevX = player.x;
  const prevZ = player.z;
  player.x += player.vx * dt;
  player.z += player.vz * dt;
  resolveArenaAndPillarCollisions(player, colliders, riftGate, altars);
  player.walkDistance += Math.hypot(player.x - prevX, player.z - prevZ);

  // Step Gaap AI (Rift Bolts)
  if (gaap?.active) {
    stepCompanionFollowAndRanged(
      gaap,
      player,
      enemies,
      projectiles,
      events,
      dt,
      nextProjIdRef,
      -2.1,
      -1.6,
      1.7,
      14 + Math.floor(player.sealCorruption * 1.2),
      0x38bdf8,
      false,
      'gaap'
    );
  }

  // Step Paimon AI (Arcane Reading debuff bolts that expose weaknesses)
  if (paimon?.active) {
    stepCompanionFollowAndRanged(
      paimon,
      player,
      enemies,
      projectiles,
      events,
      dt,
      nextProjIdRef,
      -2.0,
      1.8,
      2.1,
      13 + Math.floor(player.sealCorruption * 1.1),
      0xfbbf24,
      true,
      'paimon'
    );
  }

  // Step Belial AI (High-risk opportunistic critical strikes against marked/staggered/wounded targets)
  if (belial?.active) {
    stepBelialCompanion(belial, player, enemies, events, dt);
  }

  // Step Temporary Pact Summon
  if (activeSummon && activeSummon.timer > 0) {
    activeSummon.timer = Math.max(0, activeSummon.timer - dt);
    activeSummon.tickTimer -= dt;
    const orbitAngle = (activeSummon.maxTimer - activeSummon.timer) * 2.2;
    activeSummon.x = player.x + Math.cos(orbitAngle) * 1.85;
    activeSummon.z = player.z + Math.sin(orbitAngle) * 1.85;

    if (activeSummon.tickTimer <= 0) {
      activeSummon.tickTimer = 1.25;
      let target: EnemyState | null = null;
      let bestDist = 8.5;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (e.dead || e.dying) continue;
        const d = Math.hypot(e.x - activeSummon.x, e.z - activeSummon.z);
        if (d < bestDist) {
          bestDist = d;
          target = e;
        }
      }
      if (target) {
        const dmg = 22 + player.sealCorruption * 2;
        events.summonStruck = true;
        applyDamageToEnemy(target, dmg, true, true, player, events, false);
      }
    }
  }

  // Boss Phase Checks (Act I Warden shield & Act IV Architect 3-Phase transition)
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead || e.dying) continue;
    if (e.markedTimer && e.markedTimer > 0) {
      e.markedTimer = Math.max(0, e.markedTimer - dt);
    }

    if (e.archetype === 'warden' && e.bossPhase === 1 && e.hp <= e.maxHp * 0.55) {
      e.bossPhase = 2;
      e.shieldActive = true;
      events.bossPhaseShifted = 2;
      events.bark = {
        speaker: 'Gaap',
        text: 'Halphas ergueu a barricada de latão! Rasgue com a Fenda [Q] ou Expurgo [E]!',
        tone: 'gaap',
        ttl: 4.5,
      };
    }

    if (e.archetype === 'architect') {
      if (e.bossPhase === 1 && e.hp <= e.maxHp * 0.66) {
        e.bossPhase = 2;
        events.bossPhaseShifted = 2;
        // Phase 2 spawns shadows of unpacted Goetia demons (fewer when player has many pacts!)
        const shadowCount = pactCount >= 5 ? 1 : pactCount >= 3 ? 2 : 3;
        for (let s = 0; s < shadowCount; s++) {
          const ang = (s * Math.PI * 2) / Math.max(1, shadowCount);
          const shade = createEnemy(
            nextEnemyIdRef.value++,
            'illusion',
            e.x + Math.cos(ang) * 4.2,
            e.z + Math.sin(ang) * 4.2
          );
          shade.name = 'Sombra dos 72 Nomes';
          enemies.push(shade);
          events.spawnedAdds.push(shade);
        }
        events.bark = {
          speaker: 'Paimon',
          text:
            pactCount >= 4
              ? 'Patético! Metade dos 72 Nomes já responde a Tokisaki — a Colheita dele falhou!'
              : 'Ele invoca sombras dos Nomes que ainda não selamos! Derrube o coro!',
          tone: 'paimon',
          ttl: 5.0,
        };
      } else if (e.bossPhase === 2 && e.hp <= e.maxHp * 0.33) {
        e.bossPhase = 3;
        e.speed = 4.15;
        e.windupDuration = 0.44;
        events.bossPhaseShifted = 3;
        events.bark = {
          speaker: 'Belial',
          text: 'Fase final! O céu rachou — use o Veredito do Eclipse [C] e acabe com esse usurpador!',
          tone: 'belial',
          ttl: 5.0,
        };
      }
    }
  }

  // Crowd attack token pool
  let activeAttackers = 0;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e.dead && !e.dying && (e.behavior === 'windup' || e.behavior === 'attack')) {
      activeAttackers++;
    }
  }

  // Step enemies
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead) continue;

    e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
    e.cooldownTimer = Math.max(0, e.cooldownTimer - dt);

    if (e.dying) {
      e.koTimer = Math.max(0, e.koTimer - dt);
      e.x += e.vx * dt;
      e.z += e.vz * dt;
      e.vx *= Math.exp(-8 * dt);
      e.vz *= Math.exp(-8 * dt);
      if (e.koTimer <= 0) {
        e.dead = true;
      }
      continue;
    }

    const dx = player.x - e.x;
    const dz = player.z - e.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const dirX = dx / dist;
    const dirZ = dz / dist;

    e.vx *= Math.exp(-10 * dt);
    e.vz *= Math.exp(-10 * dt);

    if (e.behavior === 'stagger') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) e.behavior = 'chase';
    } else if (e.behavior === 'windup') {
      e.facing = Math.atan2(dx, dz);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.behavior = 'attack';
        e.stateTimer = 0.16;

        const isRangedEnemy =
          e.archetype === 'acolyte' || e.archetype === 'duke_mirrors';
        if (isRangedEnemy) {
          const projSpeed = e.archetype === 'duke_mirrors' ? 12.0 : 10.5;
          const fanAngles =
            e.archetype === 'duke_mirrors' ? [-0.26, 0, 0.26] : [0];
          const baseAng = Math.atan2(dirX, dirZ);
          for (const offset of fanAngles) {
            const ang = baseAng + offset;
            const px = Math.sin(ang);
            const pz = Math.cos(ang);
            const proj: ProjectileState = {
              id: nextProjIdRef.value++,
              x: e.x + px * 0.7,
              z: e.z + pz * 0.7,
              vx: px * projSpeed,
              vz: pz * projSpeed,
              radius: 0.34,
              damage: e.damage,
              life: 2.6,
              fromPlayer: false,
              colorHex: e.archetype === 'duke_mirrors' ? 0x2dd4bf : 0xa855f7,
            };
            projectiles.push(proj);
            events.spawnedProjectiles.push(proj);
          }
        } else {
          const lunge = e.isBoss ? 7.8 : 5.5;
          e.vx += dirX * lunge;
          e.vz += dirZ * lunge;
          if (e.archetype === 'architect' || e.archetype === 'prelate') {
            // Boss ring burst projectiles on Phase 2/3 or Prelate slam
            const shots = e.bossPhase === 3 ? 6 : 3;
            const baseAng = Math.atan2(dirX, dirZ);
            for (let s = 0; s < shots; s++) {
              const ang = baseAng + (s - (shots - 1) / 2) * 0.42;
              const px = Math.sin(ang);
              const pz = Math.cos(ang);
              const proj: ProjectileState = {
                id: nextProjIdRef.value++,
                x: e.x + px * 0.9,
                z: e.z + pz * 0.9,
                vx: px * 11.2,
                vz: pz * 11.2,
                radius: 0.35,
                damage: Math.round(e.damage * 0.72),
                life: 2.3,
                fromPlayer: false,
                colorHex: e.archetype === 'architect' ? 0xf59e0b : 0xe11d48,
              };
              projectiles.push(proj);
              events.spawnedProjectiles.push(proj);
            }
          }
          if (dist <= e.attackRange + player.radius + 0.35 && player.invulnTimer <= 0) {
            const actualDmg = Math.max(
              1,
              Math.round(e.damage * (1 - player.damageReduction))
            );
            player.hp = Math.max(0, player.hp - actualDmg);
            player.hitFlashTimer = 0.16;
            player.invulnTimer = 0.45;
            events.playerHurt += actualDmg;
          }
        }
      }
    } else if (e.behavior === 'attack') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.behavior = 'recover';
        e.stateTimer = e.isBoss ? 0.58 : 0.45;
        e.cooldownTimer =
          e.archetype === 'acolyte' || e.archetype === 'duke_mirrors' ? 1.75 : 1.0;
      }
    } else if (e.behavior === 'recover') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) e.behavior = 'chase';
    } else {
      e.facing = Math.atan2(dx, dz);
      let desiredVx = 0;
      let desiredVz = 0;

      if (e.archetype === 'acolyte' || e.archetype === 'duke_mirrors') {
        const perpX = -dirZ * e.orbitSign;
        const perpZ = dirX * e.orbitSign;
        if (dist < 4.8) {
          desiredVx = (-dirX * 0.75 + perpX * 0.5) * e.speed;
          desiredVz = (-dirZ * 0.75 + perpZ * 0.5) * e.speed;
        } else if (dist > e.attackRange) {
          desiredVx = (dirX * 0.8 + perpX * 0.35) * e.speed;
          desiredVz = (dirZ * 0.8 + perpZ * 0.35) * e.speed;
        } else {
          desiredVx = perpX * e.speed * 0.75;
          desiredVz = perpZ * e.speed * 0.75;
        }
      } else if (e.archetype === 'sentinel') {
        if (dist > e.attackRange * 0.8) {
          desiredVx = dirX * e.speed;
          desiredVz = dirZ * e.speed;
        }
      } else {
        const weave =
          e.archetype === 'butcher' || e.archetype === 'illusion'
            ? 0.3 * e.orbitSign
            : 0.12;
        const perpX = -dirZ * weave;
        const perpZ = dirX * weave;
        if (dist > e.attackRange * 0.78) {
          desiredVx = (dirX + perpX) * e.speed;
          desiredVz = (dirZ + perpZ) * e.speed;
        }
      }

      const prevEx = e.x;
      const prevEz = e.z;
      e.x += (desiredVx + e.vx) * dt;
      e.z += (desiredVz + e.vz) * dt;
      e.walkDistance += Math.hypot(e.x - prevEx, e.z - prevEz);

      if (dist <= e.attackRange && e.cooldownTimer <= 0 && activeAttackers < 3) {
        e.behavior = 'windup';
        e.stateTimer = e.windupDuration;
        activeAttackers++;
      }
    }

    if (e.behavior !== 'chase') {
      e.x += e.vx * dt;
      e.z += e.vz * dt;
    }

    for (let j = i + 1; j < enemies.length; j++) {
      const o = enemies[j];
      if (o.dead || o.dying) continue;
      const sdx = e.x - o.x;
      const sdz = e.z - o.z;
      const minD = e.radius + o.radius;
      const dSq = sdx * sdx + sdz * sdz;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (minD - d) * 0.45;
        e.x += (sdx / d) * push;
        e.z += (sdz / d) * push;
        o.x -= (sdx / d) * push;
        o.z -= (sdz / d) * push;
      }
    }

    resolveArenaAndPillarCollisions(e, colliders, riftGate, altars);
  }

  // Step projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.z += p.vz * dt;

    let remove =
      p.life <= 0 ||
      p.x < ARENA_MIN_X ||
      p.x > ARENA_MAX_X ||
      Math.abs(p.z) > ARENA_HALF_Z;

    if (!remove) {
      for (let c = 0; c < colliders.length; c++) {
        const col = colliders[c];
        const dx = p.x - col.x;
        const dz = p.z - col.z;
        if (dx * dx + dz * dz <= (col.radius + p.radius) * (col.radius + p.radius)) {
          remove = true;
          break;
        }
      }
    }

    if (!remove && p.fromPlayer) {
      for (let ei = 0; ei < enemies.length; ei++) {
        const e = enemies[ei];
        if (e.dead || e.dying) continue;
        const dx = p.x - e.x;
        const dz = p.z - e.z;
        const hitD = p.radius + e.radius;
        if (dx * dx + dz * dz <= hitD * hitD) {
          if (p.appliesMark) {
            e.markedTimer = 5.0;
          }
          applyDamageToEnemy(e, p.damage, Boolean(p.appliesMark), true, player, events, false);
          remove = true;
          break;
        }
      }
    } else if (!remove && !p.fromPlayer) {
      const dx = p.x - player.x;
      const dz = p.z - player.z;
      const hitDist = p.radius + player.radius;
      if (dx * dx + dz * dz <= hitDist * hitDist) {
        if (player.invulnTimer <= 0) {
          const actualDmg = Math.max(
            1,
            Math.round(p.damage * (1 - player.damageReduction))
          );
          player.hp = Math.max(0, player.hp - actualDmg);
          player.hitFlashTimer = 0.16;
          player.invulnTimer = 0.4;
          events.playerHurt += actualDmg;
        }
        remove = true;
      }
    }

    if (remove) {
      projectiles.splice(i, 1);
    }
  }

  return events;
}

function stepCompanionFollowAndRanged(
  comp: CompanionState,
  player: PlayerState,
  enemies: EnemyState[],
  projectiles: ProjectileState[],
  events: CombatStepEvents,
  dt: number,
  nextProjIdRef: { value: number },
  backOffset: number,
  sideOffset: number,
  cooldownSec: number,
  damage: number,
  colorHex: number,
  appliesMark: boolean,
  role: 'gaap' | 'paimon'
): void {
  const targetX =
    player.x + Math.sin(player.facing) * backOffset + Math.cos(player.facing) * sideOffset;
  const targetZ =
    player.z + Math.cos(player.facing) * backOffset - Math.sin(player.facing) * sideOffset;
  const dx = targetX - comp.x;
  const dz = targetZ - comp.z;
  const dist = Math.hypot(dx, dz);

  const prevX = comp.x;
  const prevZ = comp.z;
  if (dist > 0.45) {
    const speed = dist > 5 ? 8.5 : 5.4;
    const damp = 1 - Math.exp(-10 * dt);
    comp.vx += ((dx / dist) * speed - comp.vx) * damp;
    comp.vz += ((dz / dist) * speed - comp.vz) * damp;
  } else {
    comp.vx *= Math.exp(-10 * dt);
    comp.vz *= Math.exp(-10 * dt);
  }
  comp.x += comp.vx * dt;
  comp.z += comp.vz * dt;
  comp.walkDistance += Math.hypot(comp.x - prevX, comp.z - prevZ);

  let nearest: EnemyState | null = null;
  let nearestDist = 14.5;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead || e.dying) continue;
    const d = Math.hypot(e.x - comp.x, e.z - comp.z);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = e;
    }
  }

  if (nearest) {
    comp.facing = Math.atan2(nearest.x - comp.x, nearest.z - comp.z);
    if (comp.attackCooldown <= 0) {
      comp.attackCooldown = cooldownSec;
      const bx = (nearest.x - comp.x) / (nearestDist || 1);
      const bz = (nearest.z - comp.z) / (nearestDist || 1);
      const proj: ProjectileState = {
        id: nextProjIdRef.value++,
        x: comp.x + bx * 0.6,
        z: comp.z + bz * 0.6,
        vx: bx * 13.5,
        vz: bz * 13.5,
        radius: 0.36,
        damage,
        life: 1.8,
        fromPlayer: true,
        colorHex,
        appliesMark,
      };
      projectiles.push(proj);
      events.spawnedProjectiles.push(proj);
      if (role === 'gaap') events.gaapFired = true;
      else events.paimonFired = true;
    }
  } else if (dist > 0.45) {
    comp.facing = Math.atan2(dx, dz);
  }
}

function stepBelialCompanion(
  belial: CompanionState,
  player: PlayerState,
  enemies: EnemyState[],
  events: CombatStepEvents,
  dt: number
): void {
  // Prioritize marked, staggered, or wounded target within 12 units
  let target: EnemyState | null = null;
  let bestScore = -1e9;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead || e.dying) continue;
    const d = Math.hypot(e.x - player.x, e.z - player.z);
    if (d > 13) continue;
    const debuffScore =
      (e.markedTimer && e.markedTimer > 0 ? 4 : 0) +
      (e.behavior === 'stagger' ? 3 : 0) +
      (1 - e.hp / Math.max(1, e.maxHp)) * 3;
    const score = debuffScore - d * 0.25;
    if (score > bestScore) {
      bestScore = score;
      target = e;
    }
  }

  const destX = target
    ? target.x - Math.sin(target.facing) * 1.4
    : player.x - Math.sin(player.facing) * 1.8 + Math.cos(player.facing) * 1.9;
  const destZ = target
    ? target.z - Math.cos(target.facing) * 1.4
    : player.z - Math.cos(player.facing) * 1.8 - Math.sin(player.facing) * 1.9;

  const dx = destX - belial.x;
  const dz = destZ - belial.z;
  const dist = Math.hypot(dx, dz);
  const prevX = belial.x;
  const prevZ = belial.z;

  if (dist > 0.4) {
    const spd = target ? 7.6 : 5.8;
    const damp = 1 - Math.exp(-12 * dt);
    belial.vx += ((dx / dist) * spd - belial.vx) * damp;
    belial.vz += ((dz / dist) * spd - belial.vz) * damp;
  } else {
    belial.vx *= Math.exp(-10 * dt);
    belial.vz *= Math.exp(-10 * dt);
  }
  belial.x += belial.vx * dt;
  belial.z += belial.vz * dt;
  belial.walkDistance += Math.hypot(belial.x - prevX, belial.z - prevZ);

  if (target) {
    const dTarget = Math.hypot(target.x - belial.x, target.z - belial.z);
    belial.facing = Math.atan2(target.x - belial.x, target.z - belial.z);
    if (dTarget <= 2.35 + target.radius && belial.attackCooldown <= 0) {
      belial.attackCooldown = 1.55;
      belial.riftAnimTimer = 0.28;
      const isDebilitated =
        (target.markedTimer ?? 0) > 0 ||
        target.behavior === 'stagger' ||
        target.hp <= target.maxHp * 0.5;
      const dmg = Math.round(
        (20 + player.sealCorruption * 1.8) * (isDebilitated ? 1.55 : 1.0)
      );
      events.belialStruck = true;
      applyDamageToEnemy(target, dmg, isDebilitated, false, player, events, false);
    }
  } else if (dist > 0.4) {
    belial.facing = Math.atan2(dx, dz);
  }
}

export function createSummonFromDemon(
  demon: GoetiaDemon,
  player: PlayerState
): ActiveSummonState {
  return {
    demonId: demon.id,
    name: demon.name,
    affinity: demon.affinity,
    timer: 12.0,
    maxTimer: 12.0,
    tickTimer: 0.45,
    x: player.x + 1.8,
    z: player.z,
  };
}

export function markGoetiaBossDefeated(
  goetia72: GoetiaDemon[],
  act: ActNumber = 1
): GoetiaDemon[] {
  let updated = goetia72;
  if (act === 1) {
    updated = setDemonStatus(updated, 38, 'pact');
    updated = setDemonStatus(updated, 39, 'pact');
    updated = setDemonStatus(updated, 9, 'discovered');
  } else if (act === 2) {
    updated = setDemonStatus(updated, 29, 'pact');
    updated = setDemonStatus(updated, 56, 'pact');
    updated = setDemonStatus(updated, 9, 'pact');
    updated = setDemonStatus(updated, 68, 'discovered');
  } else if (act === 3) {
    updated = setDemonStatus(updated, 51, 'pact');
    updated = setDemonStatus(updated, 20, 'pact');
    updated = setDemonStatus(updated, 68, 'pact');
  } else if (act === 4) {
    updated = setDemonStatus(updated, 61, 'pact');
    updated = setDemonStatus(updated, 45, 'pact');
    updated = setDemonStatus(updated, 41, 'pact');
    updated = setDemonStatus(updated, 13, 'pact');
  }
  return updated;
}

export function applyAct3Choice(
  choice: Act3Choice,
  player: PlayerState
): CombatBark {
  if (choice === 'containment') {
    player.maxHp += 15;
    player.hp = player.maxHp;
    player.sealCorruption = Math.max(1, player.sealCorruption - 1);
    return {
      speaker: 'Tokisaki',
      text: 'Contenção fria. Não vou virar bomba de estimação de nenhum Arquiteto.',
      tone: 'cynical',
      ttl: 5.0,
    };
  }
  if (choice === 'bargain') {
    player.sealCorruption = Math.min(player.maxSealCorruption, player.sealCorruption + 1);
    player.critBonus += 0.15;
    player.sealEnergy = player.maxSealEnergy;
    return {
      speaker: 'Paimon',
      text: 'Uma mesa dividida entre quatro Reis... Que seja um pacto soberano à altura.',
      tone: 'paimon',
      ttl: 5.0,
    };
  }
  // voracity
  player.sealCorruption = Math.min(
    player.maxSealCorruption,
    Math.max(8, player.sealCorruption + 3)
  );
  player.critBonus += 0.28;
  player.sealEnergy = player.maxSealEnergy;
  return {
    speaker: 'Selo de Selamento',
    text: 'O Nome de Balam é devorado inteiro! Veias negras tomam o ombro de Tokisaki.',
    tone: 'seal',
    ttl: 5.2,
  };
}

export function determineEnding(params: {
  sealCorruption: number;
  pactCount: number;
  act3Choice: Act3Choice | null;
}): EndingSummary {
  const { sealCorruption, pactCount, act3Choice } = params;

  if (act3Choice === 'voracity' || sealCorruption >= 8) {
    return {
      id: 'devourer',
      title: 'Final III · O Devorador de Nomes',
      subtitle: 'Corrupção Total do Selo',
      description:
        'O Selo consome completamente o braço direito e absorve a própria Coroa Partida. Gaap, Paimon e Belial recuam um passo diante do Selo Vivo que os demônios agora temem nomear no escuro.',
      closingLine:
        '“O Contrato acabou. Agora quem assina no escuro sou eu.”',
    };
  }

  if (act3Choice === 'bargain' || pactCount >= 5) {
    return {
      id: 'sovereign',
      title: 'Final II · Os Quatro Regentes do Eclipse',
      subtitle: 'Pacto Soberano da Goetia',
      description:
        'Tokisaki recusa o sacrifício e reescreve o Contrato quebrado ao lado de Gaap, Paimon e Belial. Pela primeira vez, um humano senta-se à mesa dos Reis do Abismo com o Grimório em punho.',
      closingLine:
        '“Se querem burocracia infernal, pelo menos agora a cadeira principal é nossa.”',
    };
  }

  return {
    id: 'rupture',
    title: 'Final I · A Ruptura da Chave',
    subtitle: 'Libertação Fria',
    description:
      'Usando o último pulso do Selo, Tokisaki destrói o Contrato Central e arranca a Chave de seu próprio braço. Livres das correntes de Salomão, os 72 espíritos abrem a fenda final de retorno.',
    closingLine:
      '“Fiquem com o trono, os títulos e a burocracia de vocês. Já fiz hora extra demais aqui.”',
  };
}

export function getEndingById(id: EndingId | null): EndingSummary | null {
  if (!id) return null;
  if (id === 'devourer') {
    return determineEnding({ sealCorruption: 10, pactCount: 1, act3Choice: 'voracity' });
  }
  if (id === 'sovereign') {
    return determineEnding({ sealCorruption: 4, pactCount: 6, act3Choice: 'bargain' });
  }
  return determineEnding({ sealCorruption: 2, pactCount: 2, act3Choice: 'containment' });
}

export function serializeSavePayloadV2(params: {
  act?: ActNumber;
  act3Choice?: Act3Choice | null;
  endingId?: EndingId | null;
  wave: number;
  kills: number;
  player: PlayerState;
  damageTaken: number;
  elapsedSeconds: number;
  gaapActive: boolean;
  paimonActive?: boolean;
  belialActive?: boolean;
  riftUnlocked: boolean;
  altars: PactAltar[];
  goetia72: GoetiaDemon[];
}): SavePayloadV2 {
  const {
    act = 1,
    act3Choice = null,
    endingId = null,
    wave,
    kills,
    player,
    damageTaken,
    elapsedSeconds,
    gaapActive,
    paimonActive = false,
    belialActive = false,
    riftUnlocked,
    altars,
    goetia72,
  } = params;

  const nowIso = new Date().toISOString();
  return {
    schemaVersion: 2,
    savedAt: nowIso,
    updatedAt: nowIso,
    act,
    act3Choice,
    endingId,
    player: {
      hp: Math.round(player.hp),
      maxHp: Math.round(player.maxHp),
      sealEnergy: Math.round(player.sealEnergy),
      sealCorruption: player.sealCorruption,
      x: Number(player.x.toFixed(2)),
      z: Number(player.z.toFixed(2)),
    },
    allies: {
      gaapJoined: gaapActive,
      paimonJoined: paimonActive,
      belialJoined: belialActive,
    },
    goetia72Overrides: extractGoetiaOverrides(goetia72),
    act1Progress: {
      wave,
      kills,
      damageTaken: Math.round(damageTaken),
      elapsedSeconds: Math.round(elapsedSeconds),
      riftUnlocked,
      claimedAltarIds: altars.filter((a) => a.claimed).map((a) => a.id),
    },
  };
}

export function parseSavePayloadV2(raw: string | null): SavePayloadV2 | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavePayloadV2> & {
      version?: number;
      wave?: number;
      kills?: number;
      hp?: number;
      sealEnergy?: number;
      sealCorruption?: number;
      damageTaken?: number;
      elapsedSeconds?: number;
    };

    if (
      parsed.schemaVersion === 2 &&
      parsed.player &&
      typeof parsed.player.hp === 'number' &&
      parsed.act1Progress &&
      typeof parsed.act1Progress.wave === 'number'
    ) {
      const actRaw = Number(parsed.act ?? 1);
      const act: ActNumber =
        actRaw === 2 || actRaw === 3 || actRaw === 4 ? actRaw : 1;
      const choiceRaw = parsed.act3Choice;
      const act3Choice: Act3Choice | null =
        choiceRaw === 'containment' ||
        choiceRaw === 'bargain' ||
        choiceRaw === 'voracity'
          ? choiceRaw
          : null;
      const endingRaw = parsed.endingId;
      const endingId: EndingId | null =
        endingRaw === 'rupture' ||
        endingRaw === 'sovereign' ||
        endingRaw === 'devourer'
          ? endingRaw
          : null;

      const fallbackIso = new Date().toISOString();
      const savedAt =
        typeof parsed.savedAt === 'string' ? parsed.savedAt : fallbackIso;
      const updatedAt =
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : savedAt;
      const px =
        typeof parsed.player.x === 'number' && Number.isFinite(parsed.player.x)
          ? Math.max(-18, Math.min(18, Number(parsed.player.x.toFixed(2))))
          : 0;
      const pz =
        typeof parsed.player.z === 'number' && Number.isFinite(parsed.player.z)
          ? Math.max(-18, Math.min(18, Number(parsed.player.z.toFixed(2))))
          : 3.5;

      return {
        schemaVersion: 2,
        savedAt,
        updatedAt,
        act,
        act3Choice,
        endingId,
        player: {
          hp: Math.max(1, Math.min(200, Math.floor(parsed.player.hp))),
          maxHp: Math.max(120, Math.min(200, Math.floor(parsed.player.maxHp ?? 120))),
          sealEnergy: Math.max(0, Math.min(100, Math.floor(parsed.player.sealEnergy ?? 100))),
          sealCorruption: Math.max(1, Math.min(10, Math.floor(parsed.player.sealCorruption ?? 1))),
          x: px,
          z: pz,
        },
        allies: {
          gaapJoined: Boolean(parsed.allies?.gaapJoined ?? true),
          paimonJoined: Boolean(parsed.allies?.paimonJoined ?? act >= 2),
          belialJoined: Boolean(parsed.allies?.belialJoined ?? act >= 3),
        },
        goetia72Overrides: parsed.goetia72Overrides ?? {},
        act1Progress: {
          wave: Math.max(1, Math.min(getMaxWavesForAct(act), Math.floor(parsed.act1Progress.wave))),
          kills: Math.max(0, Math.floor(parsed.act1Progress.kills ?? 0)),
          damageTaken: Math.max(0, Math.floor(parsed.act1Progress.damageTaken ?? 0)),
          elapsedSeconds: Math.max(0, Math.floor(parsed.act1Progress.elapsedSeconds ?? 0)),
          riftUnlocked: Boolean(parsed.act1Progress.riftUnlocked ?? false),
          claimedAltarIds: Array.isArray(parsed.act1Progress.claimedAltarIds)
            ? parsed.act1Progress.claimedAltarIds
            : [],
        },
      };
    }

    if (
      parsed.version === 1 &&
      typeof parsed.wave === 'number' &&
      typeof parsed.hp === 'number' &&
      typeof parsed.sealCorruption === 'number'
    ) {
      const legacyIso =
        typeof parsed.savedAt === 'string'
          ? parsed.savedAt
          : new Date().toISOString();
      return {
        schemaVersion: 2,
        savedAt: legacyIso,
        updatedAt: legacyIso,
        act: 1,
        act3Choice: null,
        endingId: null,
        player: {
          hp: Math.max(1, Math.min(120, Math.floor(parsed.hp))),
          maxHp: 120,
          sealEnergy: Math.max(0, Math.min(100, Math.floor(parsed.sealEnergy ?? 100))),
          sealCorruption: Math.max(1, Math.min(10, Math.floor(parsed.sealCorruption))),
          x: 0,
          z: 3.5,
        },
        allies: {
          gaapJoined: true,
          paimonJoined: false,
          belialJoined: false,
        },
        goetia72Overrides: {},
        act1Progress: {
          wave: Math.max(1, Math.min(MAX_WAVES, Math.floor(parsed.wave))),
          kills: Math.max(0, Math.floor(parsed.kills ?? 0)),
          damageTaken: Math.max(0, Math.floor(parsed.damageTaken ?? 0)),
          elapsedSeconds: Math.max(0, Math.floor(parsed.elapsedSeconds ?? 0)),
          riftUnlocked: false,
          claimedAltarIds: [],
        },
      };
    }

    return null;
  } catch {
    return null;
  }
}

export function pickPreferredSave(
  localSave: SavePayloadV2 | null,
  cloudSave: SavePayloadV2 | null
): { save: SavePayloadV2 | null; source: 'cloud' | 'local' | 'none' } {
  if (!localSave && !cloudSave) {
    return { save: null, source: 'none' };
  }
  if (!localSave && cloudSave) {
    return { save: cloudSave, source: 'cloud' };
  }
  if (localSave && !cloudSave) {
    return { save: localSave, source: 'local' };
  }
  const localTs = Date.parse(localSave!.updatedAt || localSave!.savedAt) || 0;
  const cloudTs = Date.parse(cloudSave!.updatedAt || cloudSave!.savedAt) || 0;
  if (cloudTs > localTs) {
    return { save: cloudSave, source: 'cloud' };
  }
  return { save: localSave, source: 'local' };
}

export { applyGoetiaOverrides, createInitialGoetia72, setDemonStatus };
