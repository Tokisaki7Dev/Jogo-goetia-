import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { isValidSlotId, validateSavePayloadV2 } from '../validation.js';

function resolveSavePath(dataDir: string, slotId: string): string | null {
  if (!isValidSlotId(slotId)) return null;
  const baseDir = path.resolve(dataDir);
  const targetPath = path.resolve(baseDir, `${slotId}.json`);
  if (!targetPath.startsWith(baseDir + path.sep)) return null;
  return targetPath;
}

export function createSavesRouter(dataDir: string): Router {
  const router = Router();
  const baseDir = path.resolve(dataDir);

  router.get('/:slotId', async (req, res) => {
    const filePath = resolveSavePath(baseDir, req.params.slotId);
    if (!filePath) {
      res.status(400).json({ error: 'Identificador de slot inválido.' });
      return;
    }

    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = validateSavePayloadV2(JSON.parse(raw));
      if (!parsed) {
        res.status(422).json({ error: 'Arquivo de save corrompido.' });
        return;
      }
      res.status(200).json({ slotId: req.params.slotId, save: parsed });
    } catch (error) {
      const err = error as NodeJS.ErrnoException;
      if (err.code === 'ENOENT') {
        res.status(404).json({ error: 'Nenhum save encontrado neste slot.' });
        return;
      }
      res.status(500).json({ error: 'Falha ao carregar save na nuvem.' });
    }
  });

  router.put('/:slotId', async (req, res) => {
    const filePath = resolveSavePath(baseDir, req.params.slotId);
    if (!filePath) {
      res.status(400).json({ error: 'Identificador de slot inválido.' });
      return;
    }

    const validated = validateSavePayloadV2(req.body);
    if (!validated) {
      res.status(400).json({ error: 'Payload SavePayloadV2 inválido.' });
      return;
    }

    try {
      await fs.mkdir(baseDir, { recursive: true });
      const tempPath = `${filePath}.${process.pid}.tmp`;
      await fs.writeFile(tempPath, JSON.stringify(validated, null, 2), 'utf8');
      await fs.rename(tempPath, filePath);
      res.status(200).json({
        ok: true,
        slotId: req.params.slotId,
        savedAt: validated.savedAt,
      });
    } catch {
      res.status(500).json({ error: 'Falha ao persistir save na nuvem.' });
    }
  });

  router.delete('/:slotId', async (req, res) => {
    const filePath = resolveSavePath(baseDir, req.params.slotId);
    if (!filePath) {
      res.status(400).json({ error: 'Identificador de slot inválido.' });
      return;
    }

    try {
      await fs.unlink(filePath);
      res.status(200).json({ ok: true, deleted: true });
    } catch (error) {
      const err = error as NodeJS.ErrnoException;
      if (err.code === 'ENOENT') {
        res.status(200).json({ ok: true, deleted: false });
        return;
      }
      res.status(500).json({ error: 'Falha ao remover save na nuvem.' });
    }
  });

  return router;
}
