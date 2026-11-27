import crypto from 'node:crypto';
import { Router } from 'express';
import { GameEventRecord, validateGameEventInput } from '../validation.js';

const MAX_EVENTS = 200;

export function createEventsRouter(): Router {
  const router = Router();
  const buffer: GameEventRecord[] = [];

  router.get('/', (_req, res) => {
    res.status(200).json({
      count: buffer.length,
      events: buffer.slice(-50).reverse(),
    });
  });

  router.post('/', (req, res) => {
    const parsed = validateGameEventInput(req.body);
    if (!parsed) {
      res.status(400).json({ error: 'Evento de jogo inválido.' });
      return;
    }

    const record: GameEventRecord = {
      id: crypto.randomUUID(),
      type: parsed.type,
      act: parsed.act,
      label: parsed.label,
      sealCorruption: parsed.sealCorruption,
      createdAt: new Date().toISOString(),
    };

    buffer.push(record);
    if (buffer.length > MAX_EVENTS) {
      buffer.splice(0, buffer.length - MAX_EVENTS);
    }

    res.status(201).json({ ok: true, event: record });
  });

  return router;
}
