import React, { useEffect, useRef, useState } from 'react';
import { CompanionId, FloatingDamage, HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  damages: FloatingDamage[];
  onSave: () => void;
  onLoad: () => void;
  onReset: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onToggleGrimoire: () => void;
  onTouchMove: (nx: number, ny: number) => void;
  onAttack: () => void;
  onDash: () => void;
  onSeal: () => void;
  onSynergy: () => void;
  onEclipse: () => void;
  onBloodPact: () => void;
  onCycleSynergy: () => void;
  onTriggerSelectedSynergy: () => void;
  onInteract: () => void;
}

const SYNERGY_META: Record<
  CompanionId,
  {
    allyLabel: string;
    shortSkill: string;
    cost: number;
    maxCooldown: number;
    readyClasses: string;
    dimClasses: string;
    accentHex: string;
  }
> = {
  gaap: {
    allyLabel: 'Gaap',
    shortSkill: 'Fenda',
    cost: 40,
    maxCooldown: 6.0,
    readyClasses: 'bg-[#0c263d]/94 border-[#38bdf8] text-[#e0f2fe]',
    dimClasses: 'bg-[#0f1722]/88 border-[#1e3a5f] text-[#7c9bb5]',
    accentHex: '#38bdf8',
  },
  paimon: {
    allyLabel: 'Paimon',
    shortSkill: 'Eclipse',
    cost: 45,
    maxCooldown: 7.5,
    readyClasses: 'bg-[#36240c]/94 border-[#facc15] text-[#fef3c7]',
    dimClasses: 'bg-[#1a140d]/88 border-[#5c4318] text-[#9c8760]',
    accentHex: '#facc15',
  },
  belial: {
    allyLabel: 'Belial',
    shortSkill: 'Sangue',
    cost: 38,
    maxCooldown: 5.5,
    readyClasses: 'bg-[#3a1019]/94 border-[#fb7185] text-[#ffe4e6]',
    dimClasses: 'bg-[#1d0c11]/88 border-[#6e2135] text-[#a66b78]',
    accentHex: '#fb7185',
  },
};

function formatCooldownSeconds(ratio: number, maxSeconds: number): string {
  const rem = ratio * maxSeconds;
  if (rem <= 0.05) return '';
  return rem < 1 ? `${rem.toFixed(1)}` : `${Math.ceil(rem)}s`;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  damages,
  onSave,
  onLoad,
  onReset,
  onToggleMute,
  onPause,
  onToggleGrimoire,
  onTouchMove,
  onAttack,
  onDash,
  onSeal,
  onSynergy,
  onEclipse,
  onBloodPact,
  onCycleSynergy,
  onTriggerSelectedSynergy,
  onInteract,
}) => {
  const [touchMode, setTouchMode] = useState(false);
  const [stickActive, setStickActive] = useState(false);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const joystickRef = useRef<HTMLDivElement | null>(null);
  const activeStickPointerId = useRef<number | null>(null);

  useEffect(() => {
    const checkTouch = () => {
      const coarse =
        typeof window !== 'undefined' &&
        (window.matchMedia('(pointer: coarse)').matches ||
          window.innerWidth < 900 ||
          'ontouchstart' in window);
      setTouchMode(coarse);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const updateStick = (clientX: number, clientY: number) => {
    const el = joystickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 2 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 2 ? Math.sin(angle) * clamped : 0;
    setKnobOffset({ x: kx, y: ky });
    onTouchMove(kx / maxR, ky / maxR);
  };

  const resetStick = () => {
    activeStickPointerId.current = null;
    setStickActive(false);
    setKnobOffset({ x: 0, y: 0 });
    onTouchMove(0, 0);
  };

  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const trailPct = Math.max(0, Math.min(100, (hud.trailHp / hud.maxHp) * 100));
  const sealPct = Math.max(
    0,
    Math.min(100, (hud.sealEnergy / hud.maxSealEnergy) * 100)
  );
  const sealReady = hud.sealEnergy >= 35 && hud.sealCooldownRatio <= 0.01;
  const synergyReady =
    hud.gaapActive && hud.sealEnergy >= 40 && hud.synergyCooldownRatio <= 0.01;
  const eclipseReady =
    hud.paimonActive && hud.sealEnergy >= 45 && hud.eclipseCooldownRatio <= 0.01;
  const bloodPactReady =
    hud.belialActive && hud.sealEnergy >= 38 && hud.bloodPactCooldownRatio <= 0.01;
  const dashReady = hud.dashCooldownRatio <= 0.01;
  const lowHp = hud.hp > 0 && hud.hp <= hud.maxHp * 0.32;

  const selectedAlly: CompanionId =
    hud.activeSynergyAlly === 'paimon' && hud.paimonActive
      ? 'paimon'
      : hud.activeSynergyAlly === 'belial' && hud.belialActive
      ? 'belial'
      : 'gaap';
  const selectedMeta = SYNERGY_META[selectedAlly];
  const selectedCooldownRatio =
    selectedAlly === 'paimon'
      ? hud.eclipseCooldownRatio
      : selectedAlly === 'belial'
      ? hud.bloodPactCooldownRatio
      : hud.synergyCooldownRatio;
  const selectedReady =
    hud.sealEnergy >= selectedMeta.cost && selectedCooldownRatio <= 0.01;
  const hasMultipleAllies = hud.paimonActive || hud.belialActive;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden select-none">
      {lowHp && (
        <div
          className="absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 95px rgba(153, 27, 27, 0.55)',
          }}
        />
      )}

      {damages.map((d) =>
        d.visible ? (
          <div
            key={d.id}
            style={{
              transform: `translate3d(${Math.round(d.screenX)}px, ${Math.round(
                d.screenY
              )}px, 0) translate(-50%, -50%)`,
              opacity: Math.max(0, 1 - d.age / 0.72),
            }}
            className={`absolute top-0 left-0 font-display font-bold tabular-nums hud-text-shadow ${
              d.seal
                ? 'text-xl text-[#e879f9]'
                : d.crit
                ? 'text-lg text-[#fbbf24]'
                : 'text-sm text-[#f3e8d8]'
            }`}
          >
            {d.amount}
          </div>
        ) : null
      )}

      {/* TOP-LEFT: Tokisaki Vitality, Seal Energy, SealCorruption & Companions */}
      <div className="absolute safe-top safe-left sm:top-4 sm:left-4 flex items-start gap-2 sm:gap-3">
        <div
          className="relative flex flex-col items-center justify-center w-11 h-11 sm:w-16 sm:h-16 bg-[#130e12]/90 border border-[#7c5632] shadow-[0_4px_14px_rgba(0,0,0,0.85)]"
          title="Corrupção do Selo (SealCorruption)"
        >
          <svg viewBox="0 0 48 48" className="w-6 h-6 sm:w-9 sm:h-9">
            <circle
              cx="24"
              cy="24"
              r="19"
              fill="#1e1118"
              stroke="#9a6b38"
              strokeWidth="2"
            />
            <polygon
              points="24,7 38,31 10,31"
              fill="none"
              stroke="#be185d"
              strokeWidth="1.5"
            />
            <ellipse
              cx="24"
              cy="24"
              rx="10"
              ry={Math.min(7, 2 + hud.sealCorruption * 0.55)}
              fill="#831843"
              stroke="#f43f5e"
              strokeWidth="1.2"
            />
            <circle cx="24" cy="24" r="2.6" fill="#fde68a" />
          </svg>
          <span
            data-testid="seal-corruption-value"
            className="text-[9px] sm:text-[11px] font-bold tracking-wider text-[#f0abfc] tabular-nums -mt-0.5 sm:-mt-1"
          >
            SELO {hud.sealCorruption}
          </span>
        </div>

        <div className="flex flex-col gap-1 sm:gap-1.5 w-[112px] sm:w-[228px]">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-[10px] sm:text-xs font-bold tracking-[0.12em] uppercase text-[#e7d7c1] hud-text-shadow">
              Tokisaki
            </span>
            <span
              data-testid="player-hp-text"
              className="text-[10px] sm:text-xs font-semibold text-[#fca5a5] tabular-nums hud-text-shadow"
            >
              {hud.hp}/{hud.maxHp}
            </span>
          </div>

          <div className="relative h-3 sm:h-3.5 w-full bg-[#120d10] border border-[#6e4c2e] overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <div
              className="absolute inset-y-0 left-0 bg-[#e11d48]/45"
              style={{ width: `${trailPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-[#991b1b]"
              style={{ width: `${hpPct}%` }}
            />
            <div className="absolute inset-x-0 top-0 h-[1px] bg-[#fca5a5]/30" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="relative h-2 sm:h-2.5 flex-1 bg-[#120d10] border border-[#5b3d5c] overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-[#9333ea]"
                style={{ width: `${sealPct}%` }}
              />
            </div>
            <span className="text-[10px] sm:text-[11px] font-semibold text-[#d8b4fe] tabular-nums hud-text-shadow">
              {hud.sealEnergy}
            </span>
          </div>

          {/* Companion & Active Summon Badges */}
          <div className="flex flex-wrap items-center gap-1 mt-0.5">
            {hud.gaapActive && (
              <span className="px-1 sm:px-1.5 py-0.5 bg-[#101822]/90 border border-[#0284c7]/70 text-[8px] sm:text-[10px] font-semibold tracking-wider text-[#7dd3fc] uppercase">
                Gaap
              </span>
            )}
            {hud.paimonActive && (
              <span className="px-1 sm:px-1.5 py-0.5 bg-[#23190f]/90 border border-[#d4a34f]/80 text-[8px] sm:text-[10px] font-semibold tracking-wider text-[#fde68a] uppercase">
                Paimon
              </span>
            )}
            {hud.belialActive && (
              <span className="px-1 sm:px-1.5 py-0.5 bg-[#281016]/90 border border-[#e11d48]/80 text-[8px] sm:text-[10px] font-semibold tracking-wider text-[#fda4af] uppercase">
                Belial
              </span>
            )}
            {hud.activeSummon && (
              <span className="px-1 sm:px-1.5 py-0.5 bg-[#24102c]/92 border border-[#c084fc] text-[8px] sm:text-[10px] font-semibold tracking-wider text-[#f5d0fe] tabular-nums">
                {hud.activeSummon.name} · {hud.activeSummon.remaining}s
              </span>
            )}
          </div>
        </div>
      </div>

      {/* TOP-CENTER: Boss Health Bar */}
      {hud.bossName && (
        <div className="absolute top-[calc(max(0.75rem,env(safe-area-inset-top))+78px)] sm:top-3 left-1/2 -translate-x-1/2 w-[min(390px,78vw)] flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-display text-[10px] sm:text-xs font-bold tracking-[0.14em] uppercase text-[#f5d0a9] hud-text-shadow text-center">
              {hud.bossName}
            </span>
            {hud.act === 4 && (
              <span className="px-1.5 py-0.5 bg-[#26170d]/95 border border-[#f59e0b] text-[9px] font-bold text-[#fde68a] uppercase">
                Fase {hud.bossPhase}/3
              </span>
            )}
            {hud.bossShielded && (
              <span className="px-1.5 py-0.5 bg-[#2b140d]/95 border border-[#fb923c] text-[9px] font-bold text-[#fed7aa] uppercase">
                Barricada (Q/E/X)
              </span>
            )}
          </div>
          <div className="w-full h-2.5 sm:h-3 bg-[#120d10] border border-[#9a6b38] overflow-hidden shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
            <div
              className="h-full bg-[#b91c1c]"
              style={{
                width: `${Math.max(
                  0,
                  Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100)
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* TOP-RIGHT: Act, Wave Counter, Grimoire Button & Compact Utility Actions */}
      <div className="absolute safe-top safe-right sm:top-4 sm:right-4 flex flex-col items-end gap-1.5">
        <div className="flex flex-col-reverse sm:flex-row items-end sm:items-center gap-1 sm:gap-1.5 pointer-events-auto">
          <div className="flex items-center gap-1">
            <div
              data-testid="act-wave-badge"
              className="px-1.5 py-1 sm:px-2.5 sm:py-1.5 bg-[#140f13]/92 border border-[#6e4c2e] text-[10px] sm:text-xs font-semibold tracking-wider text-[#dfd1be] tabular-nums"
            >
              <span className="sm:hidden">
                A{hud.act} · O{hud.wave}/{hud.maxWaves} · {hud.kills}
              </span>
              <span className="hidden sm:inline">
                ATO {hud.act} · ONDA {hud.wave}/{hud.maxWaves} · {hud.kills} SELADOS
              </span>
            </div>

            {/* Grimoire Toggle */}
            <button
              type="button"
              tabIndex={-1}
              aria-label="Abrir Grimório Goetia 72"
              title="Grimório Goetia 72 [G]"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleGrimoire();
              }}
              className="h-7 sm:h-8 px-2 flex items-center gap-1 bg-[#211524]/95 hover:bg-[#341f3a] border border-[#9333ea] text-[#f3e8ff] text-[10px] sm:text-[11px] font-display font-bold tracking-wider uppercase cursor-pointer"
            >
              <span>Grimório</span>
              <span className="text-[10px] text-[#d8b4fe] tabular-nums">
                {hud.pactCount}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            {/* Save to Cloud + Local */}
            <button
              type="button"
              tabIndex={-1}
              aria-label="Salvar na Nuvem"
              title="Salvar na Nuvem + Local"
              onClick={(e) => {
                e.currentTarget.blur();
                onSave();
              }}
              className="w-7 h-8 sm:w-auto sm:px-2 flex items-center justify-center gap-1 bg-[#181216]/95 hover:bg-[#2b2025] active:bg-[#3a2a31] border border-[#8c6239] text-[#f3e8d8] text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              <span className="hidden sm:inline">Salvar</span>
            </button>

            {/* Load Cloud / Local Save */}
            <button
              type="button"
              tabIndex={-1}
              aria-label="Carregar Save"
              title="Carregar Save (Nuvem / Local)"
              onClick={(e) => {
                e.currentTarget.blur();
                onLoad();
              }}
              className="w-7 h-8 sm:w-auto sm:px-2 flex items-center justify-center gap-1 bg-[#141720]/95 hover:bg-[#1e2636] active:bg-[#273247] border border-[#5f7a9a] text-[#dce8f5] text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span className="hidden sm:inline">Carregar</span>
            </button>

            {/* Reset */}
            <button
              type="button"
              tabIndex={-1}
              aria-label="Reiniciar Campanha"
              title="Reiniciar Campanha"
              onClick={(e) => {
                e.currentTarget.blur();
                onReset();
              }}
              className="w-7 h-8 sm:w-8 sm:h-8 flex items-center justify-center bg-[#181216]/95 hover:bg-[#2b2025] border border-[#7c5632] text-[#e7d7c1] cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="1 4 1 10 7 10" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
              </svg>
            </button>

            {/* Mute */}
            <button
              type="button"
              tabIndex={-1}
              aria-label={hud.muted ? 'Ativar áudio' : 'Silenciar áudio'}
              title="Áudio [M]"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="w-7 h-8 sm:w-8 sm:h-8 flex items-center justify-center bg-[#181216]/95 hover:bg-[#2b2025] border border-[#7c5632] text-[#e7d7c1] cursor-pointer"
            >
              {hud.muted ? (
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              )}
            </button>

            {/* Pause */}
            <button
              type="button"
              tabIndex={-1}
              aria-label="Pausar jogo"
              title="Pausar e Opções Gráficas [Esc]"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="w-7 h-8 sm:w-8 sm:h-8 flex items-center justify-center bg-[#181216]/95 hover:bg-[#2b2025] border border-[#7c5632] text-[#e7d7c1] cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {hud.syncStatus !== 'idle' && (
            <div
              data-testid="sync-status-badge"
              className={`px-2 py-0.5 border text-[10px] font-semibold tracking-wider uppercase flex items-center gap-1.5 ${
                hud.syncStatus === 'syncing'
                  ? 'bg-[#101c28]/92 border-[#38bdf8] text-[#bae6fd]'
                  : hud.syncStatus === 'cloud_ok'
                  ? 'bg-[#0e1d16]/92 border-[#34d399]/80 text-[#a7f3d0]'
                  : 'bg-[#211810]/92 border-[#d97706]/80 text-[#fde68a]'
              }`}
            >
              <span
                className={`inline-block w-1.5 h-1.5 ${
                  hud.syncStatus === 'syncing'
                    ? 'bg-[#38bdf8]'
                    : hud.syncStatus === 'cloud_ok'
                    ? 'bg-[#34d399]'
                    : 'bg-[#f59e0b]'
                }`}
              />
              <span>
                {hud.syncStatus === 'syncing'
                  ? 'Sincronizando...'
                  : hud.syncStatus === 'cloud_ok'
                  ? 'Nuvem OK'
                  : 'Salvo Local / Offline'}
              </span>
            </div>
          )}

          {hud.saveStatusMessage && (
            <div
              data-testid="save-toast"
              className="hidden sm:block px-2.5 py-0.5 bg-[#1b1418]/95 border border-[#9a6b38] text-[10px] font-medium text-[#e9d5b8]"
            >
              {hud.saveStatusMessage}
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM-CENTER: Interact Prompt + Dialogue Bark + Desktop Skill Bar */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 w-[min(940px,96vw)] ${
          touchMode
            ? hasMultipleAllies
              ? 'bottom-[calc(max(1rem,env(safe-area-inset-bottom))+144px)]'
              : 'bottom-[calc(max(1rem,env(safe-area-inset-bottom))+130px)]'
            : 'bottom-3'
        }`}
      >
        {hud.nearbyPrompt && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onInteract();
            }}
            className="pointer-events-auto px-4 py-1.5 bg-[#102030]/95 hover:bg-[#163047] border border-[#38bdf8] text-xs font-display font-bold tracking-wider uppercase text-[#e0f2fe] shadow-[0_4px_16px_rgba(0,0,0,0.9)] cursor-pointer"
          >
            {hud.nearbyPrompt}
          </button>
        )}

        {hud.bark && (
          <div
            data-testid="dialogue-bark"
            className={`px-4 py-2 bg-[#110c10]/94 border text-xs sm:text-sm leading-snug text-center shadow-[0_6px_20px_rgba(0,0,0,0.92)] ${
              hud.bark.tone === 'seal'
                ? 'border-[#a855f7] text-[#f3e8ff]'
                : hud.bark.tone === 'gaap'
                ? 'border-[#0284c7] text-[#e0f2fe]'
                : hud.bark.tone === 'paimon'
                ? 'border-[#d97706] text-[#fef3c7]'
                : hud.bark.tone === 'belial'
                ? 'border-[#e11d48] text-[#ffe4e6]'
                : hud.bark.tone === 'warning'
                ? 'border-[#dc2626] text-[#fecaca]'
                : 'border-[#8c6239] text-[#ebe0d1]'
            }`}
          >
            <span
              className={`font-display font-bold uppercase tracking-wider text-[11px] mr-2 ${
                hud.bark.tone === 'gaap'
                  ? 'text-[#7dd3fc]'
                  : hud.bark.tone === 'paimon'
                  ? 'text-[#fde047]'
                  : hud.bark.tone === 'belial'
                  ? 'text-[#fda4af]'
                  : 'text-[#d4a36a]'
              }`}
            >
              {hud.bark.speaker}:
            </span>
            <span>{hud.bark.text}</span>
          </div>
        )}

        {!touchMode && (
          <div className="flex flex-wrap justify-center items-center gap-2 pointer-events-auto">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onAttack();
              }}
              className="relative flex items-center gap-2 px-3 py-1.5 bg-[#171115]/95 border border-[#7c5632] text-left cursor-pointer hover:border-[#c8965a]"
            >
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#2a1d19] text-[#e7c79c] border border-[#6e4c2e]">
                J / LMB
              </span>
              <span className="text-xs font-semibold text-[#f3e8d8]">
                Lâmina
              </span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onDash();
              }}
              className={`relative overflow-hidden flex items-center gap-2 px-3 py-1.5 bg-[#171115]/95 border text-left cursor-pointer ${
                dashReady ? 'border-[#7c5632] hover:border-[#c8965a]' : 'border-[#3d2e29] opacity-75'
              }`}
            >
              {!dashReady && (
                <div
                  className="absolute inset-0 bg-[#09070a]/75"
                  style={{ height: `${Math.round(hud.dashCooldownRatio * 100)}%` }}
                />
              )}
              <span className="relative text-[10px] font-bold px-1.5 py-0.5 bg-[#2a1d19] text-[#e7c79c] border border-[#6e4c2e]">
                SHIFT
              </span>
              <span className="relative text-xs font-semibold text-[#f3e8d8]">
                Esquiva
              </span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onSeal();
              }}
              className={`relative overflow-hidden flex items-center gap-2 px-3 py-1.5 bg-[#19101c]/95 border text-left cursor-pointer ${
                sealReady
                  ? 'border-[#a855f7] hover:border-[#d8b4fe]'
                  : 'border-[#4a2b52] opacity-75'
              }`}
            >
              {hud.sealCooldownRatio > 0 && (
                <div
                  className="absolute inset-0 bg-[#09070a]/75"
                  style={{ height: `${Math.round(hud.sealCooldownRatio * 100)}%` }}
                />
              )}
              <span className="relative text-[10px] font-bold px-1.5 py-0.5 bg-[#2d1638] text-[#e9d5ff] border border-[#7e22ce]">
                E / RMB
              </span>
              <span className="relative text-xs font-semibold text-[#f3e8ff]">
                Expurgo · 35
              </span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onSynergy();
              }}
              className={`relative overflow-hidden flex items-center gap-2 px-3 py-1.5 bg-[#0f1822]/95 border text-left cursor-pointer ${
                synergyReady
                  ? 'border-[#38bdf8] hover:border-[#bae6fd]'
                  : 'border-[#1e3a5f] opacity-75'
              }`}
            >
              {hud.synergyCooldownRatio > 0 && (
                <div
                  className="absolute inset-0 bg-[#09070a]/75"
                  style={{ height: `${Math.round(hud.synergyCooldownRatio * 100)}%` }}
                />
              )}
              <span className="relative text-[10px] font-bold px-1.5 py-0.5 bg-[#0c263d] text-[#bae6fd] border border-[#0284c7]">
                Q
              </span>
              <span className="relative text-xs font-semibold text-[#e0f2fe]">
                Fenda Abissal · 40
              </span>
            </button>

            {hud.paimonActive && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onEclipse();
                }}
                className={`relative overflow-hidden flex items-center gap-2 px-3 py-1.5 bg-[#20160b]/95 border text-left cursor-pointer ${
                  eclipseReady
                    ? 'border-[#facc15] hover:border-[#fef08a]'
                    : 'border-[#5c4318] opacity-75'
                }`}
              >
                {hud.eclipseCooldownRatio > 0 && (
                  <div
                    className="absolute inset-0 bg-[#09070a]/75"
                    style={{ height: `${Math.round(hud.eclipseCooldownRatio * 100)}%` }}
                  />
                )}
                <span className="relative text-[10px] font-bold px-1.5 py-0.5 bg-[#36240c] text-[#fde68a] border border-[#d97706]">
                  C
                </span>
                <span className="relative text-xs font-semibold text-[#fef3c7]">
                  Eclipse · 45
                </span>
              </button>
            )}

            {hud.belialActive && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onBloodPact();
                }}
                className={`relative overflow-hidden flex items-center gap-2 px-3 py-1.5 bg-[#240d14]/95 border text-left cursor-pointer ${
                  bloodPactReady
                    ? 'border-[#fb7185] hover:border-[#fecdd3]'
                    : 'border-[#6e2135] opacity-75'
                }`}
              >
                {hud.bloodPactCooldownRatio > 0 && (
                  <div
                    className="absolute inset-0 bg-[#09070a]/75"
                    style={{ height: `${Math.round(hud.bloodPactCooldownRatio * 100)}%` }}
                  />
                )}
                <span className="relative text-[10px] font-bold px-1.5 py-0.5 bg-[#3d111d] text-[#fecdd3] border border-[#e11d48]">
                  X
                </span>
                <span className="relative text-xs font-semibold text-[#ffe4e6]">
                  Pacto Sangue · 38
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* MOBILE / IPHONE TOUCH CONTROLS */}
      {touchMode && (
        <>
          {/* Left Virtual Isometric Joystick */}
          <div
            ref={joystickRef}
            data-testid="touch-joystick"
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              activeStickPointerId.current = e.pointerId;
              setStickActive(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              updateStick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (activeStickPointerId.current === e.pointerId) {
                updateStick(e.clientX, e.clientY);
              }
            }}
            onPointerUp={resetStick}
            onPointerCancel={resetStick}
            className={`pointer-events-auto absolute safe-bottom safe-left w-28 h-28 rounded-full bg-[#120d11]/82 border-2 flex items-center justify-center touch-none select-none shadow-[0_6px_22px_rgba(0,0,0,0.85)] ${
              stickActive ? 'border-[#d4a36a]' : 'border-[#7c5632]/85'
            }`}
          >
            {/* Cardinal directional guides */}
            <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-[1px] h-2 bg-[#7c5632]/70" />
            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[1px] h-2 bg-[#7c5632]/70" />
            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 h-[1px] w-2 bg-[#7c5632]/70" />
            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 h-[1px] w-2 bg-[#7c5632]/70" />

            <div className="w-12 h-12 rounded-full border border-[#5a3d24]/90 flex items-center justify-center">
              <div
                style={{
                  transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
                }}
                className={`w-9 h-9 rounded-full border shadow-md ${
                  stickActive
                    ? 'bg-[#b37b42] border-[#fde68a]'
                    : 'bg-[#8a5d32] border-[#e3c398]'
                }`}
              />
            </div>
          </div>

          {/* Right Thumb Cluster: Ally Switcher + Arc of Action Buttons */}
          <div className="pointer-events-auto absolute safe-bottom safe-right flex flex-col items-end gap-2 touch-none select-none">
            {hasMultipleAllies && (
              <button
                type="button"
                data-testid="touch-cycle-synergy"
                aria-label="Alternar Sinergia de Aliado"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onCycleSynergy();
                }}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-[#140f16]/94 active:bg-[#231926] border border-[#8c6239] text-[10px] font-display font-bold uppercase tracking-wider text-[#f3e8d8] touch-none select-none shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
              >
                <span className="text-[#c8b8a4]">Aliado:</span>
                <span
                  className={
                    selectedAlly === 'gaap'
                      ? 'text-[#7dd3fc]'
                      : selectedAlly === 'paimon'
                      ? 'text-[#fde047]'
                      : 'text-[#fda4af]'
                  }
                >
                  {selectedMeta.allyLabel}
                </span>
                <span className="flex items-center gap-0.5 ml-0.5">
                  <span
                    className={`w-1.5 h-1.5 ${
                      selectedAlly === 'gaap' ? 'bg-[#38bdf8]' : 'bg-[#3c4a5c]'
                    }`}
                  />
                  {hud.paimonActive && (
                    <span
                      className={`w-1.5 h-1.5 ${
                        selectedAlly === 'paimon' ? 'bg-[#facc15]' : 'bg-[#5c4a24]'
                      }`}
                    />
                  )}
                  {hud.belialActive && (
                    <span
                      className={`w-1.5 h-1.5 ${
                        selectedAlly === 'belial' ? 'bg-[#fb7185]' : 'bg-[#5c2533]'
                      }`}
                    />
                  )}
                </span>
                <span className="text-[9px] text-[#d4a36a] border-l border-[#5a3e24] pl-1.5">
                  Trocar
                </span>
              </button>
            )}

            <div className="flex items-end gap-2">
              {/* Dash */}
              <button
                type="button"
                data-testid="touch-dash"
                aria-label="Esquiva Sombria"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onDash();
                }}
                className={`relative overflow-hidden w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center text-[9px] font-bold uppercase touch-none select-none ${
                  dashReady
                    ? 'bg-[#1f1821]/94 border-[#9a6b38] text-[#f3e8d8]'
                    : 'bg-[#120e14]/88 border-[#4a3728] text-[#9b8c80]'
                }`}
              >
                {!dashReady && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `conic-gradient(rgba(8,6,10,0.82) ${Math.round(
                        hud.dashCooldownRatio * 360
                      )}deg, transparent 0deg)`,
                    }}
                  />
                )}
                <span className="relative z-10 leading-none">
                  {dashReady
                    ? 'Dash'
                    : formatCooldownSeconds(hud.dashCooldownRatio, 0.85)}
                </span>
              </button>

              {/* Active Companion Synergy (Cycles Gaap -> Paimon -> Belial) */}
              <button
                type="button"
                data-testid="touch-synergy-active"
                aria-label={`Sinergia ${selectedMeta.allyLabel}: ${selectedMeta.shortSkill}`}
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onTriggerSelectedSynergy();
                }}
                className={`relative overflow-hidden w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center text-[9px] font-bold uppercase touch-none select-none ${
                  selectedReady
                    ? selectedMeta.readyClasses
                    : selectedMeta.dimClasses
                }`}
              >
                {selectedCooldownRatio > 0.01 && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `conic-gradient(rgba(8,6,10,0.84) ${Math.round(
                        selectedCooldownRatio * 360
                      )}deg, transparent 0deg)`,
                    }}
                  />
                )}
                <span className="relative z-10 leading-tight">
                  {selectedCooldownRatio > 0.01
                    ? formatCooldownSeconds(
                        selectedCooldownRatio,
                        selectedMeta.maxCooldown
                      )
                    : selectedMeta.shortSkill}
                </span>
                <span className="relative z-10 text-[8px] opacity-85 leading-none mt-0.5 tabular-nums">
                  {selectedMeta.allyLabel} · {selectedMeta.cost}
                </span>
              </button>

              {/* Seal Expunge */}
              <button
                type="button"
                data-testid="touch-seal"
                aria-label="Expurgo do Selo"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onSeal();
                }}
                className={`relative overflow-hidden w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center text-[9px] font-bold uppercase touch-none select-none ${
                  sealReady
                    ? 'bg-[#4c1d95]/92 border-[#d8b4fe] text-[#faf5ff]'
                    : 'bg-[#1a1021]/88 border-[#581c87] text-[#a689bd]'
                }`}
              >
                {hud.sealCooldownRatio > 0.01 && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `conic-gradient(rgba(8,6,10,0.84) ${Math.round(
                        hud.sealCooldownRatio * 360
                      )}deg, transparent 0deg)`,
                    }}
                  />
                )}
                <span className="relative z-10 leading-tight">
                  {hud.sealCooldownRatio > 0.01
                    ? formatCooldownSeconds(hud.sealCooldownRatio, 3.2)
                    : 'Selo'}
                </span>
                <span className="relative z-10 text-[8px] opacity-85 leading-none mt-0.5 tabular-nums">
                  35
                </span>
              </button>

              {/* Primary Strike */}
              <button
                type="button"
                data-testid="touch-attack"
                aria-label="Ataque Básico"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onAttack();
                }}
                className="w-16 h-16 rounded-full bg-[#7f1d1d]/94 active:bg-[#991b1b] border-2 border-[#d4a36a] text-[#fff1f2] font-display font-bold text-[11px] tracking-widest uppercase shadow-[0_4px_16px_rgba(0,0,0,0.85)] touch-none select-none"
              >
                Golpe
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

