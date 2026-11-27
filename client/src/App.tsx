import { useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GameModal } from './components/GameModal';
import { GrimoireModal } from './components/GrimoireModal';
import { TitleScreen } from './components/TitleScreen';
import { ACT_TITLES } from './game/combatLogic';
import { createInitialGoetia72 } from './game/goetia72';
import { OssuaryEngine } from './game/OssuaryEngine';
import { ActNumber, FloatingDamage, HudSnapshot } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  act: 1,
  actTitle: ACT_TITLES[1],
  victory: false,
  act3Choice: null,
  ending: null,
  hp: 120,
  maxHp: 120,
  trailHp: 120,
  sealEnergy: 100,
  maxSealEnergy: 100,
  sealCorruption: 1,
  maxSealCorruption: 10,
  wave: 1,
  maxWaves: 3,
  kills: 0,
  damageTaken: 0,
  elapsedSeconds: 0,
  dashCooldownRatio: 0,
  sealCooldownRatio: 0,
  synergyCooldownRatio: 0,
  eclipseCooldownRatio: 0,
  bloodPactCooldownRatio: 0,
  activeSynergyAlly: 'gaap',
  graphicsQuality: 'medium',
  attackActive: false,
  muted: false,
  bark: null,
  bossName: null,
  bossHp: 0,
  bossMaxHp: 0,
  bossPhase: 1,
  bossShielded: false,
  hasSavedRun: false,
  saveStatusMessage: null,
  syncStatus: 'idle',
  lastSyncedAt: null,
  gaapActive: true,
  paimonActive: false,
  belialActive: false,
  riftUnlocked: false,
  nearbyPrompt: null,
  activeSummon: null,
  pactCount: 1,
  discoveredCount: 8,
  grimoireOpen: false,
  goetia72: createInitialGoetia72(),
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<OssuaryEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [damages, setDamages] = useState<FloatingDamage[]>([]);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const params = new URLSearchParams(window.location.search);
    const autostart = params.get('autostart') === '1';
    const actParam = Number(params.get('act') ?? '1');
    const initialAct: ActNumber =
      actParam === 2 || actParam === 3 || actParam === 4 ? actParam : 1;

    const engine = new OssuaryEngine(
      mount,
      (snapshot, floating) => {
        setHud(snapshot);
        setDamages(floating);
      },
      autostart,
      initialAct
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#09070b]">
      <div
        ref={canvasMountRef}
        data-testid="webgl-viewport"
        className="absolute inset-0 w-full h-full touch-none"
      />

      {hud.phase === 'title' && (
        <TitleScreen
          hasSavedRun={hud.hasSavedRun}
          syncStatus={hud.syncStatus}
          graphicsQuality={hud.graphicsQuality}
          onSetQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
          onStartNew={() => engineRef.current?.startNewRun()}
          onContinue={() => {
            void engineRef.current?.loadSavedRun(true);
          }}
        />
      )}

      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <GameHud
          hud={hud}
          damages={damages}
          onSave={() => engineRef.current?.saveProgress(false)}
          onLoad={() => {
            void engineRef.current?.loadSavedRun(true);
          }}
          onReset={() => engineRef.current?.resetAllProgress()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onPause={() => engineRef.current?.togglePause()}
          onToggleGrimoire={() => engineRef.current?.toggleGrimoire()}
          onTouchMove={(nx, ny) => engineRef.current?.setTouchMove(nx, ny)}
          onAttack={() => engineRef.current?.triggerAttack()}
          onDash={() => engineRef.current?.triggerDash()}
          onSeal={() => engineRef.current?.triggerSeal()}
          onSynergy={() => engineRef.current?.triggerSynergy()}
          onEclipse={() => engineRef.current?.triggerEclipse()}
          onBloodPact={() => engineRef.current?.triggerBloodPact()}
          onCycleSynergy={() => engineRef.current?.cycleSelectedSynergy()}
          onTriggerSelectedSynergy={() =>
            engineRef.current?.triggerSelectedSynergy()
          }
          onInteract={() => engineRef.current?.triggerInteract()}
        />
      )}

      <GrimoireModal
        open={hud.grimoireOpen}
        goetia72={hud.goetia72}
        sealEnergy={hud.sealEnergy}
        sealCorruption={hud.sealCorruption}
        onInvoke={(demonId) => engineRef.current?.invokePactDemon(demonId)}
        onClose={() => engineRef.current?.toggleGrimoire()}
      />

      <GameModal
        hud={hud}
        onResume={() => engineRef.current?.togglePause()}
        onRestart={() => engineRef.current?.startNewRun()}
        onAdvanceAct={() => engineRef.current?.advanceToNextAct()}
        onSelectChoice={(choice) => engineRef.current?.selectAct3Choice(choice)}
        onSetQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
        onTitle={() => engineRef.current?.returnToTitle()}
      />
    </main>
  );
}
