import { ActNumber, SavePayloadV2 } from './types';

export type ClientGameEventType =
  | 'run_started'
  | 'pact_formed'
  | 'act_cleared'
  | 'choice_selected'
  | 'ending_reached'
  | 'save_synced';

const DEFAULT_SLOT = 'default';

export async function syncCloudSave(
  payload: SavePayloadV2,
  slotId = DEFAULT_SLOT
): Promise<boolean> {
  try {
    const response = await fetch(`/api/saves/${encodeURIComponent(slotId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function fetchCloudSave(
  slotId = DEFAULT_SLOT
): Promise<SavePayloadV2 | null> {
  try {
    const response = await fetch(`/api/saves/${encodeURIComponent(slotId)}`);
    if (!response.ok) return null;
    const data = (await response.json()) as { save?: SavePayloadV2 };
    return data.save ?? null;
  } catch {
    return null;
  }
}

export async function deleteCloudSave(slotId = DEFAULT_SLOT): Promise<void> {
  try {
    await fetch(`/api/saves/${encodeURIComponent(slotId)}`, {
      method: 'DELETE',
    });
  } catch {
    // Graceful no-op when backend is offline
  }
}

export async function sendGameEvent(event: {
  type: ClientGameEventType;
  act: ActNumber;
  label: string;
  sealCorruption: number;
}): Promise<void> {
  try {
    await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
  } catch {
    // Non-blocking milestone event
  }
}
