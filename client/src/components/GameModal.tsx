import React from 'react';
import { Act3Choice, GraphicsQuality, HudSnapshot } from '../game/types';

interface GameModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onAdvanceAct: () => void;
  onSelectChoice: (choice: Act3Choice) => void;
  onSetQuality: (quality: GraphicsQuality) => void;
  onTitle: () => void;
}

const QUALITY_OPTIONS: Array<{ id: GraphicsQuality; label: string; hint: string }> = [
  { id: 'low', label: 'Baixa', hint: 'FPS Mobile' },
  { id: 'medium', label: 'Média', hint: 'Equilibrado' },
  { id: 'high', label: 'Alta', hint: 'Diablo IV' },
];

export const GameModal: React.FC<GameModalProps> = ({
  hud,
  onResume,
  onRestart,
  onAdvanceAct,
  onSelectChoice,
  onSetQuality,
  onTitle,
}) => {
  if (
    hud.phase !== 'paused' &&
    hud.phase !== 'gameover' &&
    hud.phase !== 'act_clear' &&
    hud.phase !== 'choice'
  ) {
    return null;
  }

  const isPaused = hud.phase === 'paused';
  const isActClear = hud.phase === 'act_clear';
  const isChoice = hud.phase === 'choice';
  const isVictory = hud.phase === 'gameover' && hud.victory;

  const mins = Math.floor(hud.elapsedSeconds / 60);
  const secs = hud.elapsedSeconds % 60;
  const formattedTime = `${mins}:${secs.toString().padStart(2, '0')}`;

  if (isChoice) {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#070508]/88 px-4 overflow-y-auto py-6">
        <div
          data-testid="act3-choice-modal"
          className="w-full max-w-xl bg-[#130e12] border border-[#be123c] p-6 sm:p-7 shadow-[0_20px_56px_rgba(0,0,0,0.96)]"
        >
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#fda4af] mb-1">
            Ato III · Escolha Decisiva do Selo
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-[#f3ebe0] mb-2">
            O Nome Quebrado de Balam
          </h2>
          <p className="text-sm text-[#c7b9aa] mb-5 leading-relaxed">
            O Prelado ruiu em estilhaços de vidro negro. Diante do Contrato Central antes do Ato IV, o Selo no braço de Tokisaki exige uma decisão:
          </p>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              data-testid="choice-containment"
              onClick={() => onSelectChoice('containment')}
              className="text-left p-4 bg-[#111822] hover:bg-[#192434] border border-[#38bdf8] cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-display text-sm font-bold uppercase tracking-wider text-[#e0f2fe]">
                  1. Contenção Fria
                </span>
                <span className="text-[11px] font-semibold text-[#7dd3fc]">
                  -1 Corrupção · +15 HP Máx
                </span>
              </div>
              <p className="text-xs text-[#b7c4d1]">
                Rejeite o excesso do Selo e preserve sua humanidade para romper a Chave no Trono.
              </p>
            </button>

            <button
              type="button"
              data-testid="choice-bargain"
              onClick={() => onSelectChoice('bargain')}
              className="text-left p-4 bg-[#1c160e] hover:bg-[#2a2013] border border-[#d4a34f] cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-display text-sm font-bold uppercase tracking-wider text-[#fef3c7]">
                  2. Barganha Soberana
                </span>
                <span className="text-[11px] font-semibold text-[#fde047]">
                  +1 Corrupção · +15% Crítico
                </span>
              </div>
              <p className="text-xs text-[#d6c9b2]">
                Reescreva o Contrato ao lado de Gaap, Paimon e Belial para tomar a mesa dos Reis.
              </p>
            </button>

            <button
              type="button"
              data-testid="choice-voracity"
              onClick={() => onSelectChoice('voracity')}
              className="text-left p-4 bg-[#220e17] hover:bg-[#331322] border border-[#e11d48] cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-display text-sm font-bold uppercase tracking-wider text-[#ffe4e6]">
                  3. Voracidade do Selo
                </span>
                <span className="text-[11px] font-semibold text-[#fb7185]">
                  +3 Corrupção · +28% Crítico
                </span>
              </div>
              <p className="text-xs text-[#dfc0c7]">
                Devorar o Nome de Balam inteiro e aceitar a mutação negra da Coroa Partida.
              </p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#070508]/85 px-4 overflow-y-auto pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-md bg-[#130e12] border border-[#8b5e34] p-6 sm:p-7 shadow-[0_18px_48px_rgba(0,0,0,0.95)]">
        <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#b58952] mb-1">
          {isVictory && hud.ending ? hud.ending.subtitle : hud.actTitle}
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-[#f3ebe0] mb-2">
          {isPaused
            ? 'Pacto Suspenso'
            : isActClear
            ? hud.act === 1
              ? 'Ossuário Purgado'
              : 'Pântano dos Espelhos Vencido'
            : isVictory && hud.ending
            ? hud.ending.title
            : 'Caído na Cinza'}
        </h2>
        <p className="text-sm text-[#b7aa9b] mb-4 leading-relaxed">
          {isPaused
            ? 'O Abismo aguarda em silêncio enquanto você retoma o fôlego.'
            : isActClear
            ? hud.act === 1
              ? 'Malphas & Halphas caíram. Paimon aguarda nas águas paradas do Ato II trazendo Leitura Arcana e o Veredito do Eclipse.'
              : 'Astaroth & Gremory foram silenciados. Belial emerge na Catedral Invertida do Ato III com execuções brutais.'
            : isVictory && hud.ending
            ? hud.ending.description
            : 'Os demônios cobraram o preço da carne. O Selo pulsa esperando outro despertar.'}
        </p>

        {isVictory && hud.ending && (
          <blockquote className="mb-5 px-3.5 py-2.5 bg-[#0c090c] border-l-2 border-[#d4a34f] text-xs italic text-[#e7d7c1]">
            {hud.ending.closingLine}
          </blockquote>
        )}

        {/* Tabular Stat Tiles */}
        <div className="grid grid-cols-3 gap-2.5 mb-6">
          <div className="bg-[#0c090c] border border-[#4a3524] p-3 text-center">
            <div className="text-[10px] uppercase tracking-widest text-[#9b8d7e]">
              Corrupção
            </div>
            <div className="font-display text-xl font-bold text-[#e879f9] tabular-nums mt-0.5">
              {hud.sealCorruption}
            </div>
          </div>
          <div className="bg-[#0c090c] border border-[#4a3524] p-3 text-center">
            <div className="text-[10px] uppercase tracking-widest text-[#9b8d7e]">
              {isVictory ? 'Pactos' : 'Selados'}
            </div>
            <div className="font-display text-xl font-bold text-[#f3ebe0] tabular-nums mt-0.5">
              {isVictory ? `${hud.pactCount}/72` : hud.kills}
            </div>
          </div>
          <div className="bg-[#0c090c] border border-[#4a3524] p-3 text-center">
            <div className="text-[10px] uppercase tracking-widest text-[#9b8d7e]">
              Tempo
            </div>
            <div className="font-display text-xl font-bold text-[#d4a36a] tabular-nums mt-0.5">
              {formattedTime}
            </div>
          </div>
        </div>

        {isPaused && (
          <div className="mb-5 p-3 bg-[#0c090c] border border-[#4a3524]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#b58952]">
                Qualidade Gráfica 3D
              </span>
              <span className="text-[10px] text-[#9b8d7e]">
                {QUALITY_OPTIONS.find((o) => o.id === hud.graphicsQuality)?.hint}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {QUALITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`pause-quality-${opt.id}`}
                  onClick={() => onSetQuality(opt.id)}
                  className={`py-1.5 text-xs font-display font-bold uppercase tracking-wider border cursor-pointer ${
                    hud.graphicsQuality === opt.id
                      ? 'bg-[#7f1d1d] border-[#d4a36a] text-[#fff1f2]'
                      : 'bg-[#171115] border-[#3d2a1d] text-[#a89b8d] hover:text-[#f3ebe0]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2.5">
          {isPaused ? (
            <button
              type="button"
              onClick={onResume}
              className="w-full py-3 bg-[#7f1d1d] hover:bg-[#991b1b] text-[#f5ece0] font-display font-bold tracking-[0.14em] uppercase text-sm border border-[#c28e54] cursor-pointer"
            >
              Continuar Combate
            </button>
          ) : isActClear ? (
            <button
              type="button"
              data-testid="advance-act-btn"
              onClick={onAdvanceAct}
              className="w-full py-3 bg-[#7f1d1d] hover:bg-[#991b1b] text-[#f5ece0] font-display font-bold tracking-[0.14em] uppercase text-sm border border-[#c28e54] cursor-pointer"
            >
              {hud.act === 1
                ? 'Avançar para Ato II · Espelhos Mortos'
                : 'Avançar para Ato III · Catedral Invertida'}
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className="w-full py-3 bg-[#7f1d1d] hover:bg-[#991b1b] text-[#f5ece0] font-display font-bold tracking-[0.14em] uppercase text-sm border border-[#c28e54] cursor-pointer"
            >
              {isVictory ? 'Nova Campanha (Ato I)' : 'Despertar Novamente'}
            </button>
          )}

          {isPaused && (
            <button
              type="button"
              onClick={onRestart}
              className="w-full py-2.5 bg-[#1b1518] hover:bg-[#2a2024] text-[#d9c7b2] font-display font-semibold tracking-[0.12em] uppercase text-xs border border-[#6e4c2e] cursor-pointer"
            >
              Reiniciar Campanha
            </button>
          )}

          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2.5 bg-transparent hover:bg-[#1b1518] text-[#9b8d7e] hover:text-[#e7dfd3] font-display font-semibold tracking-[0.12em] uppercase text-xs border border-[#3d2e24] cursor-pointer"
          >
            Tela Inicial
          </button>
        </div>
      </div>
    </div>
  );
};

