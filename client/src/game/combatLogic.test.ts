import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAct3Choice,
  ARENA_MIN_X,
  createEnemy,
  createInitialAltars,
  createInitialBelial,
  createInitialGaap,
  createInitialGoetia72,
  createInitialPaimon,
  createInitialPlayer,
  createInitialRiftGate,
  createSummonFromDemon,
  cycleSynergyAlly,
  determineEnding,
  getAvailableSynergyAllies,
  isWithinMeleeCone,
  markGoetiaBossDefeated,
  PARTITION_X,
  parseSavePayloadV2,
  pickPreferredSave,
  resolveArenaAndPillarCollisions,
  serializeSavePayloadV2,
  setDemonStatus,
  spawnWaveEnemies,
  stepPlayerAndCombat,
} from './combatLogic';
import { InputIntent } from './types';

function emptyIntent(overrides: Partial<InputIntent> = {}): InputIntent {
  return {
    moveX: 0,
    moveZ: 0,
    aimX: null,
    aimZ: null,
    attackPressed: false,
    dashPressed: false,
    sealPressed: false,
    synergyPressed: false,
    eclipsePressed: false,
    interactPressed: false,
    ...overrides,
  };
}

test('GOETIA_72 catalog has exactly 72 spirits (IDs 1..72) with Gaap, Paimon, Belial as allies', () => {
  const list = createInitialGoetia72();
  assert.equal(list.length, 72);
  for (let i = 0; i < 72; i++) {
    assert.equal(list[i].id, i + 1);
  }
  const gaap = list.find((d) => d.name === 'Gaap');
  const paimon = list.find((d) => d.name === 'Paimon');
  const belial = list.find((d) => d.name === 'Belial');
  assert.equal(gaap?.role, 'ally');
  assert.equal(gaap?.status, 'pact');
  assert.equal(paimon?.role, 'ally');
  assert.equal(belial?.role, 'ally');
});

test('Tokisaki starts with SealCorruption = 1 and respects arena bounds & sealed rift gate', () => {
  const player = createInitialPlayer();
  const gate = createInitialRiftGate(1);
  assert.equal(player.sealCorruption, 1);

  player.x = -50;
  resolveArenaAndPillarCollisions(player, undefined, gate);
  assert.ok(player.x >= ARENA_MIN_X + player.radius - 0.001);

  player.x = PARTITION_X + 0.1;
  player.z = 0;
  resolveArenaAndPillarCollisions(player, undefined, gate);
  assert.ok(
    player.x <= PARTITION_X - gate.halfWidth - player.radius + 0.001 ||
      player.x >= PARTITION_X + gate.halfWidth + player.radius - 0.001
  );

  gate.unlocked = true;
  player.x = PARTITION_X + 0.1;
  player.z = 0;
  resolveArenaAndPillarCollisions(player, undefined, gate);
  assert.equal(player.x, PARTITION_X + 0.1);
});

test('Gaap opens the Spatial Rift Gate when interacted near the sealed partition', () => {
  const player = createInitialPlayer();
  const gaap = createInitialGaap();
  const gate = createInitialRiftGate(1);
  const altars = createInitialAltars(1);
  const nextId = { value: 1 };

  player.x = PARTITION_X - 2.2;
  player.z = 0;

  const ev = stepPlayerAndCombat(
    player,
    [],
    [],
    emptyIntent({ interactPressed: true }),
    0.016,
    nextId,
    undefined,
    gaap,
    gate,
    altars
  );

  assert.equal(ev.riftOpened, true);
  assert.equal(gate.unlocked, true);
});

test('Gaap & Tokisaki Abyssal Rift Synergy pulls enemies inward and breaks Warden brass shield', () => {
  const player = createInitialPlayer();
  player.x = 0;
  player.z = 0;
  player.facing = Math.PI; // Facing -Z, vortex at (0, -2.6)

  const gaap = createInitialGaap();
  const warden = createEnemy(1, 'warden', 1.2, -4.5);
  warden.shieldActive = true;
  const startDistToVortex = Math.hypot(warden.x - 0, warden.z - -2.6);
  const startHp = warden.hp;

  const ev = stepPlayerAndCombat(
    player,
    [warden],
    [],
    emptyIntent({ synergyPressed: true }),
    0.016,
    { value: 1 },
    undefined,
    gaap
  );

  assert.equal(ev.synergyTriggered, true);
  assert.equal(warden.shieldActive, false);
  assert.ok(warden.hp < startHp);
  const endDistToVortex = Math.hypot(warden.x - 0, warden.z - -2.6);
  assert.ok(endDistToVortex < startDistToVortex);
});

test('Act II Paimon marks targets and [C] Veredito do Eclipse triggers quartet AoE damage', () => {
  const player = createInitialPlayer();
  player.x = 0;
  player.z = 0;
  const gaap = createInitialGaap();
  const paimon = createInitialPaimon(true);
  const belial = createInitialBelial(true);
  const target = createEnemy(1, 'illusion', 0, -4.0);
  const startHp = target.hp;

  const ev = stepPlayerAndCombat(
    player,
    [target],
    [],
    emptyIntent({ eclipsePressed: true }),
    0.016,
    { value: 1 },
    undefined,
    gaap,
    undefined,
    undefined,
    null,
    paimon,
    belial,
    4
  );

  assert.equal(ev.eclipseTriggered, true);
  assert.ok((target.markedTimer ?? 0) > 0);
  assert.ok(target.hp < startHp);
});

test('Act II Mirror ambush spawns Sósia de Cinza if touched without Paimon, and skips ambush with Paimon', () => {
  const player = createInitialPlayer();
  const altarsNoPaimon = createInitialAltars(2);
  player.x = altarsNoPaimon[0].x;
  player.z = altarsNoPaimon[0].z;
  const enemiesWithout: ReturnType<typeof createEnemy>[] = [];

  const ev1 = stepPlayerAndCombat(
    player,
    enemiesWithout,
    [],
    emptyIntent({ interactPressed: true }),
    0.016,
    { value: 1 },
    undefined,
    createInitialGaap(),
    createInitialRiftGate(2),
    altarsNoPaimon
  );
  assert.equal(ev1.spawnedAdds.length, 1);
  assert.equal(ev1.spawnedAdds[0].archetype, 'illusion');

  const altarsWithPaimon = createInitialAltars(2);
  player.x = altarsWithPaimon[0].x;
  player.z = altarsWithPaimon[0].z;
  const enemiesWith: ReturnType<typeof createEnemy>[] = [];
  const ev2 = stepPlayerAndCombat(
    player,
    enemiesWith,
    [],
    emptyIntent({ interactPressed: true }),
    0.016,
    { value: 1 },
    undefined,
    createInitialGaap(),
    createInitialRiftGate(2),
    altarsWithPaimon,
    null,
    createInitialPaimon(true)
  );
  assert.equal(ev2.spawnedAdds.length, 0);
});

test('Act III Belial executes debilitated/marked enemies with bonus crit damage', () => {
  const player = createInitialPlayer();
  player.x = 0;
  player.z = 0;
  const gaap = createInitialGaap();
  const paimon = createInitialPaimon(true);
  const belial = createInitialBelial(true);
  belial.attackCooldown = 0;
  belial.x = 0;
  belial.z = -3.0;

  const target = createEnemy(1, 'sentinel', 0, -3.5);
  target.markedTimer = 5.0;
  const startHp = target.hp;

  const ev = stepPlayerAndCombat(
    player,
    [target],
    [],
    emptyIntent(),
    0.02,
    { value: 1 },
    undefined,
    gaap,
    undefined,
    undefined,
    null,
    paimon,
    belial
  );

  assert.equal(ev.belialStruck, true);
  assert.ok(target.hp < startHp);
});

test('Act IV Architect transitions across 3 phases and spawns fewer Phase 2 adds with more GOETIA_72 pacts', () => {
  const player = createInitialPlayer();
  const gaap = createInitialGaap();

  // Low pact count (< 3) -> 3 adds in Phase 2
  const bossLow = createEnemy(1, 'architect', 0, -5);
  bossLow.hp = Math.floor(bossLow.maxHp * 0.62);
  const evLow = stepPlayerAndCombat(
    player,
    [bossLow],
    [],
    emptyIntent(),
    0.016,
    { value: 1 },
    undefined,
    gaap,
    undefined,
    undefined,
    null,
    undefined,
    undefined,
    1,
    { value: 100 }
  );
  assert.equal(bossLow.bossPhase, 2);
  assert.equal(evLow.bossPhaseShifted, 2);
  assert.equal(evLow.spawnedAdds.length, 3);

  // High pact count (>= 5) -> 1 add in Phase 2
  const bossHigh = createEnemy(2, 'architect', 0, -5);
  bossHigh.hp = Math.floor(bossHigh.maxHp * 0.62);
  const evHigh = stepPlayerAndCombat(
    player,
    [bossHigh],
    [],
    emptyIntent(),
    0.016,
    { value: 1 },
    undefined,
    gaap,
    undefined,
    undefined,
    null,
    undefined,
    undefined,
    6,
    { value: 200 }
  );
  assert.equal(bossHigh.bossPhase, 2);
  assert.equal(evHigh.spawnedAdds.length, 1);
});

test('Act III moral choices and multiple endings resolve cleanly across all 3 paths', () => {
  const p1 = createInitialPlayer();
  p1.sealCorruption = 3;
  applyAct3Choice('containment', p1);
  assert.equal(p1.sealCorruption, 2);
  assert.equal(p1.maxHp, 135);

  const endingRupture = determineEnding({
    sealCorruption: 2,
    pactCount: 2,
    act3Choice: 'containment',
  });
  const endingSovereign = determineEnding({
    sealCorruption: 5,
    pactCount: 6,
    act3Choice: 'bargain',
  });
  const endingDevourer = determineEnding({
    sealCorruption: 9,
    pactCount: 3,
    act3Choice: 'voracity',
  });

  assert.equal(endingRupture.id, 'rupture');
  assert.equal(endingSovereign.id, 'sovereign');
  assert.equal(endingDevourer.id, 'devourer');
});

test('Melee cone detection hits enemies in front and ignores enemies behind', () => {
  assert.equal(
    isWithinMeleeCone(0, 0, Math.PI, 0, -1.8, 0.5, 2.35, 1.05),
    true
  );
  assert.equal(
    isWithinMeleeCone(0, 0, Math.PI, 0, 2.2, 0.5, 2.35, 1.05),
    false
  );
});

test('Temporary Pact Summon strikes nearby enemies in real time', () => {
  const player = createInitialPlayer();
  player.x = 0;
  player.z = 0;
  const goetia = createInitialGoetia72();
  const gaapDemon = goetia.find((d) => d.id === 33)!;
  const summon = createSummonFromDemon(gaapDemon, player);
  summon.tickTimer = 0.01;

  const enemy = createEnemy(1, 'butcher', 1.8, 0);
  const startHp = enemy.hp;

  const ev = stepPlayerAndCombat(
    player,
    [enemy],
    [],
    emptyIntent(),
    0.02,
    { value: 1 },
    undefined,
    undefined,
    undefined,
    undefined,
    summon
  );

  assert.equal(ev.summonStruck, true);
  assert.ok(enemy.hp < startHp);
});

test('Cloud-ready SavePayloadV2 serializes and parses Acts I-IV, allies, choice, ending, and GOETIA_72 overrides', () => {
  const player = createInitialPlayer();
  player.hp = 94;
  player.sealCorruption = 6;
  const altars = createInitialAltars(3);
  altars[0].claimed = true;
  let goetia = createInitialGoetia72();
  goetia = markGoetiaBossDefeated(goetia, 2);
  goetia = setDemonStatus(goetia, 1, 'pact');

  const payload = serializeSavePayloadV2({
    act: 3,
    act3Choice: 'bargain',
    endingId: 'sovereign',
    wave: 2,
    kills: 24,
    player,
    damageTaken: 45,
    elapsedSeconds: 310,
    gaapActive: true,
    paimonActive: true,
    belialActive: true,
    riftUnlocked: true,
    altars,
    goetia72: goetia,
  });

  const parsed = parseSavePayloadV2(JSON.stringify(payload));
  assert.ok(parsed !== null);
  assert.equal(parsed.schemaVersion, 2);
  assert.equal(parsed.act, 3);
  assert.equal(parsed.act3Choice, 'bargain');
  assert.equal(parsed.endingId, 'sovereign');
  assert.equal(parsed.player.sealCorruption, 6);
  assert.equal(parsed.allies.gaapJoined, true);
  assert.equal(parsed.allies.paimonJoined, true);
  assert.equal(parsed.allies.belialJoined, true);
  assert.equal(parsed.act1Progress.riftUnlocked, true);
  assert.deepEqual(parsed.act1Progress.claimedAltarIds, ['blood-bael']);
  assert.equal(parsed.goetia72Overrides[1], 'pact');

  assert.equal(parseSavePayloadV2('invalid'), null);
});

test('Wave spawning covers Acts I-IV archetypes and bosses cleanly', () => {
  const act1Boss = spawnWaveEnemies(3, 1, 1);
  const act2Boss = spawnWaveEnemies(3, 10, 2);
  const act3Boss = spawnWaveEnemies(3, 20, 3);
  const act4Guard = spawnWaveEnemies(1, 30, 4);
  const act4Boss = spawnWaveEnemies(2, 40, 4);

  assert.ok(act1Boss.some((e) => e.archetype === 'warden'));
  assert.ok(act2Boss.some((e) => e.archetype === 'duke_mirrors'));
  assert.ok(act3Boss.some((e) => e.archetype === 'prelate'));
  assert.equal(act4Guard.length, 3);
  assert.ok(act4Boss.some((e) => e.archetype === 'architect'));
});

test('pickPreferredSave prioritizes newer cloud updatedAt or empty local and falls back locally offline', () => {
  const player = createInitialPlayer();
  player.x = 4.25;
  player.z = -3.75;
  const base = serializeSavePayloadV2({
    act: 2,
    wave: 2,
    kills: 10,
    player,
    damageTaken: 15,
    elapsedSeconds: 80,
    gaapActive: true,
    paimonActive: true,
    riftUnlocked: false,
    altars: createInitialAltars(2),
    goetia72: createInitialGoetia72(),
  });

  const olderLocal = { ...base, updatedAt: '2026-11-26T17:00:00.000Z', savedAt: '2026-11-26T17:00:00.000Z' };
  const newerCloud = {
    ...base,
    act: 3 as const,
    updatedAt: '2026-11-26T18:00:00.000Z',
    savedAt: '2026-11-26T18:00:00.000Z',
  };

  const cloudWins = pickPreferredSave(olderLocal, newerCloud);
  assert.equal(cloudWins.source, 'cloud');
  assert.equal(cloudWins.save?.act, 3);
  assert.equal(cloudWins.save?.player.x, 4.25);
  assert.equal(cloudWins.save?.player.z, -3.75);

  const emptyLocal = pickPreferredSave(null, newerCloud);
  assert.equal(emptyLocal.source, 'cloud');

  const offlineFallback = pickPreferredSave(olderLocal, null);
  assert.equal(offlineFallback.source, 'local');
  assert.equal(offlineFallback.save?.act, 2);

  const localNewer = pickPreferredSave(newerCloud, olderLocal);
  assert.equal(localNewer.source, 'local');
  assert.equal(localNewer.save?.act, 3);
});

test('Belial Pacto de Sangue executes marked targets and cycleSynergyAlly rotates active companions', () => {
  assert.deepEqual(getAvailableSynergyAllies(true, false, false), ['gaap']);
  assert.deepEqual(getAvailableSynergyAllies(true, true, true), ['gaap', 'paimon', 'belial']);
  assert.equal(cycleSynergyAlly('gaap', true, true, true), 'paimon');
  assert.equal(cycleSynergyAlly('paimon', true, true, true), 'belial');
  assert.equal(cycleSynergyAlly('belial', true, true, true), 'gaap');
  assert.equal(cycleSynergyAlly('belial', true, false, false), 'gaap');

  const player = createInitialPlayer();
  player.hp = 80;
  player.x = 0;
  player.z = 0;
  player.facing = Math.PI; // -Z direction -> strike at (0, -2.2)

  const gaap = createInitialGaap();
  const paimon = createInitialPaimon(true);
  const belial = createInitialBelial(true);
  const markedButcher = createEnemy(1, 'butcher', 0, -2.5);
  markedButcher.markedTimer = 5.0;

  const ev = stepPlayerAndCombat(
    player,
    [markedButcher],
    [],
    emptyIntent({ bloodPactPressed: true }),
    0.016,
    { value: 1 },
    undefined,
    gaap,
    undefined,
    undefined,
    null,
    paimon,
    belial
  );

  assert.equal(ev.bloodPactTriggered, true);
  assert.equal(ev.belialStruck, true);
  assert.ok(markedButcher.hp <= 0);
  assert.ok(player.hp > 80);
});


