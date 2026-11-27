import {
  LEGACY_SAVE_STORAGE_KEY,
  parseSavePayloadV2,
  pickPreferredSave,
  SAVE_STORAGE_KEY,
} from './combatLogic';
import { ActNumber, SavePayloadV2 } from './types';

export type ClientGameEventType =
  | 'run_started'
  | 'pact_formed'
  | 'act_cleared'
  | 'choice_selected'
  | 'ending_reached'
  | 'save_synced';

export const DEFAULT_SAVE_SLOT = 'default';
const REQUEST_TIMEOUT_MS = 3200;

function buildApiUrl(path: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE
      ? String(import.meta.env.VITE_API_BASE).replace(/\/+$/, '')
      : '';
  return `${base}${path}`;
}

export function loadLocalSave(): SavePayloadV2 | null {
  try {
    const rawV2 = localStorage.getItem(SAVE_STORAGE_KEY);
    const rawV1 = localStorage.getItem(LEGACY_SAVE_STORAGE_KEY);
    return parseSavePayloadV2(rawV2 ?? rawV1);
  } catch {
    return null;
  }
}

export function saveLocalImmediate(payload: SavePayloadV2): boolean {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearLocalSaves(): void {
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
    localStorage.removeItem(LEGACY_SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage restriction errors
  }
}

export async function saveToCloud(
  data: SavePayloadV2,
  slotId = DEFAULT_SAVE_SLOT
): Promise<{ ok: boolean; updatedAt?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(buildApiUrl('/api/save'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotId, data }),
      signal: controller.signal,
      keepalive: true,
    });

    if (!response.ok) {
      return { ok: false };
    }

    const body = (await response.json().catch(() => ({}))) as {
      updatedAt?: string;
    };
    return { ok: true, updatedAt: body.updatedAt ?? data.updatedAt };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function loadFromCloud(
  slotId = DEFAULT_SAVE_SLOT
): Promise<{ ok: boolean; status: number; data: SavePayloadV2 | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(
      buildApiUrl(`/api/save/${encodeURIComponent(slotId)}`),
      {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      return { ok: false, status: response.status, data: null };
    }

    const payload = (await response.json()) as {
      data?: unknown;
      save?: unknown;
    };
    const rawCandidate = payload.data ?? payload.save ?? null;
    if (!rawCandidate) {
      return { ok: false, status: response.status, data: null };
    }

    const parsed = parseSavePayloadV2(JSON.stringify(rawCandidate));
    return { ok: Boolean(parsed), status: response.status, data: parsed };
  } catch {
    return { ok: false, status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
}

export async function resolveCloudOrLocalSave(slotId = DEFAULT_SAVE_SLOT): Promise<{
  save: SavePayloadV2 | null;
  source: 'cloud' | 'local' | 'none';
  cloudReachable: boolean;
}> {
  const localSave = loadLocalSave();
  const cloudRes = await loadFromCloud(slotId);
  const picked = pickPreferredSave(localSave, cloudRes.data);

  if (picked.source === 'cloud' && picked.save) {
    saveLocalImmediate(picked.save);
  }

  return {
    save: picked.save,
    source: picked.source,
    cloudReachable: cloudRes.ok || cloudRes.status === 404,
  };
}

export async function deleteCloudSave(slotId = DEFAULT_SAVE_SLOT): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    await fetch(buildApiUrl(`/api/save/${encodeURIComponent(slotId)}`), {
      method: 'DELETE',
      signal: controller.signal,
    });
  } catch {
    // Graceful no-op when backend is offline
  } finally {
    clearTimeout(timer);
  }
}

export async function sendGameEvent(event: {
  type: ClientGameEventType;
  act: ActNumber;
  label: string;
  sealCorruption: number;
}): Promise<void> {
  try {
    await fetch(buildApiUrl('/api/events'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
  } catch {
    // Non-blocking milestone event
  }
}
