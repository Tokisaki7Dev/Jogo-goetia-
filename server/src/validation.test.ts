import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidSlotId,
  validateCloudSaveEnvelope,
  validateGameEventInput,
  validateSavePayloadV2,
} from './validation.js';

test('isValidSlotId accepts safe identifiers and rejects traversal attempts', () => {
  assert.equal(isValidSlotId('default'), true);
  assert.equal(isValidSlotId('slot_01-tokisaki'), true);
  assert.equal(isValidSlotId('../secret'), false);
  assert.equal(isValidSlotId('slot/nested'), false);
  assert.equal(isValidSlotId(''), false);
  assert.equal(isValidSlotId('a'.repeat(41)), false);
});

test('validateSavePayloadV2 accepts valid SavePayloadV2 and rejects malformed fields', () => {
  const valid = validateSavePayloadV2({
    schemaVersion: 2,
    savedAt: '2026-11-26T16:00:00.000Z',
    act: 3,
    act3Choice: 'bargain',
    endingId: null,
    player: {
      hp: 95,
      maxHp: 120,
      sealEnergy: 80,
      sealCorruption: 4,
    },
    allies: {
      gaapJoined: true,
      paimonJoined: true,
      belialJoined: true,
    },
    goetia72Overrides: {
      9: 'pact',
      33: 'pact',
      68: 'pact',
    },
    act1Progress: {
      wave: 2,
      kills: 28,
      damageTaken: 45,
      elapsedSeconds: 185,
      riftUnlocked: true,
      claimedAltarIds: ['altar-dantalion'],
    },
  });

  assert.ok(valid);
  assert.equal(valid.act, 3);
  assert.equal(valid.goetia72Overrides[68], 'pact');

  assert.equal(validateSavePayloadV2({ schemaVersion: 1 }), null);
  assert.equal(
    validateSavePayloadV2({
      ...valid,
      goetia72Overrides: { 999: 'pact' },
    }),
    null
  );
  assert.equal(
    validateSavePayloadV2({
      ...valid,
      act: 9,
    }),
    null
  );
});

test('validateGameEventInput validates event types, bounds, and label length', () => {
  const parsed = validateGameEventInput({
    type: 'act_cleared',
    act: 2,
    label: 'Pântano dos Espelhos Mortos concluído',
    sealCorruption: 3,
  });

  assert.deepEqual(parsed, {
    type: 'act_cleared',
    act: 2,
    label: 'Pântano dos Espelhos Mortos concluído',
    sealCorruption: 3,
  });

  assert.equal(
    validateGameEventInput({
      type: 'invalid_event',
      act: 1,
      label: 'Teste',
      sealCorruption: 1,
    }),
    null
  );
  assert.equal(
    validateGameEventInput({
      type: 'pact_formed',
      act: 1,
      label: '   ',
      sealCorruption: 1,
    }),
    null
  );
});

test('validateCloudSaveEnvelope validates { slotId, data } body with updatedAt and player position', () => {
  const validEnvelope = validateCloudSaveEnvelope({
    slotId: 'default',
    data: {
      schemaVersion: 2,
      savedAt: '2026-11-26T18:00:00.000Z',
      updatedAt: '2026-11-26T18:05:00.000Z',
      act: 2,
      act3Choice: null,
      endingId: null,
      player: {
        hp: 108,
        maxHp: 120,
        sealEnergy: 75,
        sealCorruption: 3,
        x: -4.5,
        z: 2.25,
      },
      allies: {
        gaapJoined: true,
        paimonJoined: true,
        belialJoined: false,
      },
      goetia72Overrides: { 9: 'pact', 33: 'pact' },
      act1Progress: {
        wave: 2,
        kills: 15,
        damageTaken: 30,
        elapsedSeconds: 120,
        riftUnlocked: true,
        claimedAltarIds: [],
      },
    },
  });

  assert.ok(validEnvelope);
  assert.equal(validEnvelope.slotId, 'default');
  assert.equal(validEnvelope.data.updatedAt, '2026-11-26T18:05:00.000Z');
  assert.equal(validEnvelope.data.player.x, -4.5);
  assert.equal(validEnvelope.data.player.z, 2.25);

  assert.equal(
    validateCloudSaveEnvelope({
      slotId: '../bad',
      data: validEnvelope.data,
    }),
    null
  );
});

