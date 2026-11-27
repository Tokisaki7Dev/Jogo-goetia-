import React from 'react';
import { GraphicsQuality, SyncStatus } from '../game/types';

interface TitleScreenProps {
  hasSavedRun: boolean;
  syncStatus: SyncStatus;
  graphicsQuality: GraphicsQuality;
  onSetQuality: (quality: GraphicsQuality) => void;
  onStartNew: () => void;
  onContinue: () => void;
}

const QUALITY_OPTIONS: Array<{ id: GraphicsQuality; label: string }> = [
  { id: 'low', label: 'Baixa' },
  { id: 'medium', label: 'Média' },
  { id: 'high', label: 'Alta' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedRun,
  syncStatus,
  graphicsQuality,
  onSetQuality,
  onStartNew,
  onContinue,
}) => {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none">
      {/* Subtle dark atmospheric vignette creating calm negative space on left third */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 72% 48%, rgba(9,7,11,0.08) 0%, rgba(9,7,11,0.68) 52%, rgba(7,5,9,0.94) 100%)',
        }}
      />

      {/* Main Title Lockup & CTAs */}
      <div className="relative z-10 flex flex-col justify-center flex-1 pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-14 max-w-2xl">
        {/* Bespoke inline SVG Goetia Seal Crest + Display Lockup */}
        <div className="mb-5 sm:mb-6">
          <svg
            viewBox="0 0 460 170"
            className="w-full max-w-[440px] h-auto overflow-visible"
            aria-label="Ars Goetia: O Selo da Coroa Partida"
          >
            {/* Broken Crown & Solomon Ring Emblem */}
            <g transform="translate(46, 52)">
              <circle
                cx="0"
                cy="0"
                r="34"
                fill="rgba(18, 12, 16, 0.85)"
                stroke="#9a6b38"
                strokeWidth="2.2"
              />
              <circle
                cx="0"
                cy="0"
                r="26"
                fill="none"
                stroke="#be185d"
                strokeWidth="1.4"
                strokeDasharray="6 4"
              />
              <polygon
                points="0,-24 21,12 -21,12"
                fill="none"
                stroke="#d4a36a"
                strokeWidth="1.5"
              />
              <polygon
                points="0,24 21,-12 -21,-12"
                fill="none"
                stroke="#9f1239"
                strokeWidth="1.5"
              />
              {/* Broken crown fracture line */}
              <path
                d="M-12,-34 L-3,-22 L4,-28 L13,-34"
                fill="none"
                stroke="#e7dfd3"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="0" cy="0" r="5" fill="#e11d48" />
            </g>

            {/* Title Typography */}
            <text
              x="98"
              y="46"
              fill="#b58952"
              fontSize="12"
              fontWeight="700"
              letterSpacing="5.5"
              fontFamily="Cinzel, Georgia, serif"
            >
              ATOS I–IV · CAMPANHA COMPLETA
            </text>
            <text
              x="96"
              y="92"
              fill="#f3ebe0"
              fontSize="44"
              fontWeight="800"
              letterSpacing="4"
              fontFamily="Cinzel, Georgia, serif"
              stroke="#09070b"
              strokeWidth="4"
              paintOrder="stroke fill"
            >
              ARS GOETIA
            </text>
            <path
              d="M96 106 L410 106"
              stroke="#8b5e34"
              strokeWidth="1.5"
            />
            <text
              x="98"
              y="130"
              fill="#c9b8a6"
              fontSize="15"
              fontWeight="600"
              letterSpacing="3.8"
              fontFamily="Cinzel, Georgia, serif"
            >
              O SELO DA COROA PARTIDA
            </text>
          </svg>
        </div>

        <p className="text-sm sm:text-base text-[#b7aa9b] max-w-md mb-6 sm:mb-8 leading-relaxed hud-text-shadow">
          Arrancado para o fundo do Abismo com uma chave demoníaca cravada no pulso.
          Sobreviva à vala de cinzas e teste o preço do Selo.
        </p>

        {/* Primary CTA & Optional Continue */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 pointer-events-auto">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartNew();
            }}
            className="px-7 py-3.5 bg-[#7f1d1d] hover:bg-[#991b1b] active:bg-[#651515] text-[#f5ece0] font-display font-bold tracking-[0.14em] uppercase text-sm border border-[#c28e54] shadow-[0_6px_22px_rgba(0,0,0,0.85)] transition-colors cursor-pointer"
          >
            Despertar na Cinza
          </button>

          {(hasSavedRun || syncStatus === 'cloud_ok') && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onContinue();
              }}
              className="px-6 py-3.5 bg-[#1b1518] hover:bg-[#2a2024] text-[#d9c7b2] font-display font-semibold tracking-[0.12em] uppercase text-sm border border-[#6e4c2e] shadow-[0_6px_18px_rgba(0,0,0,0.8)] transition-colors cursor-pointer"
            >
              Retomar Pacto
            </button>
          )}
        </div>

        {/* Graphics Quality Selector + Sync Badge */}
        <div className="mt-5 flex flex-wrap items-center gap-4 pointer-events-auto">
          <div className="inline-flex items-center gap-1.5 bg-[#120d11]/90 border border-[#4a3524] px-2 py-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#9b8d7e] mr-1">
              3D
            </span>
            {QUALITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`title-quality-${opt.id}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetQuality(opt.id);
                }}
                className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider cursor-pointer border ${
                  graphicsQuality === opt.id
                    ? 'bg-[#7f1d1d] border-[#d4a36a] text-[#fff1f2]'
                    : 'bg-transparent border-transparent text-[#9b8d7e] hover:text-[#e7dfd3]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {syncStatus !== 'idle' && (
            <div className="inline-flex items-center gap-2 text-xs tracking-wider uppercase text-[#c9b8a6] hud-text-shadow">
              <span
                className={`inline-block w-2 h-2 ${
                  syncStatus === 'syncing'
                    ? 'bg-[#38bdf8]'
                    : syncStatus === 'cloud_ok'
                    ? 'bg-[#34d399]'
                    : 'bg-[#f59e0b]'
                }`}
              />
              <span>
                {syncStatus === 'syncing'
                  ? 'Sincronizando...'
                  : syncStatus === 'cloud_ok'
                  ? 'Nuvem OK'
                  : 'Salvo Local / Offline'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Single flat control-hint line in bottom safe margin */}
      <div className="relative z-10 pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-14">
        <p className="text-[11px] sm:text-xs tracking-[0.08em] text-[#9b8d7e] hud-text-shadow">
          WASD Mover · Clique / J Golpe · Shift Esquiva · E Selo · Q Fenda · C Eclipse · X Sangue · F Interagir · G Grimório
        </p>
      </div>
    </div>
  );
};
