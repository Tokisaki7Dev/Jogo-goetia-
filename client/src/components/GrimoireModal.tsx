import React, { useMemo, useState } from 'react';
import { GoetiaAffinity, GoetiaDemon, GoetiaStatus } from '../game/goetia72';

interface GrimoireModalProps {
  open: boolean;
  goetia72: GoetiaDemon[];
  sealEnergy: number;
  sealCorruption: number;
  onInvoke: (demonId: number) => void;
  onClose: () => void;
}

type StatusFilter = 'all' | GoetiaStatus;
type AffinityFilter = 'all' | GoetiaAffinity;

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'Todos',
  pact: 'Pactuados',
  discovered: 'Descobertos',
  boss: 'Chefes',
  undiscovered: 'Ocultos',
};

const AFFINITY_LABELS: AffinityFilter[] = [
  'all',
  'Fenda',
  'Sombra',
  'Ferro',
  'Chama',
  'Mente',
  'Sangue',
];

export const GrimoireModal: React.FC<GrimoireModalProps> = ({
  open,
  goetia72,
  sealEnergy,
  sealCorruption,
  onInvoke,
  onClose,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [affinityFilter, setAffinityFilter] = useState<AffinityFilter>('all');
  const [selectedId, setSelectedId] = useState<number>(33); // Gaap selected initially

  const filtered = useMemo(() => {
    return goetia72.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (affinityFilter !== 'all' && d.affinity !== affinityFilter) return false;
      return true;
    });
  }, [goetia72, statusFilter, affinityFilter]);

  if (!open) return null;

  const selected =
    goetia72.find((d) => d.id === selectedId) ?? filtered[0] ?? goetia72[0];
  const pactCount = goetia72.filter((d) => d.status === 'pact').length;
  const discoveredCount = goetia72.filter((d) => d.status !== 'undiscovered').length;

  return (
    <div
      role="dialog"
      aria-label="Grimório Ars Goetia 72"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#070508]/88 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6"
    >
      <div className="w-full max-w-4xl max-h-[90dvh] flex flex-col bg-[#120d11] border border-[#8b5e34] shadow-[0_20px_60px_rgba(0,0,0,0.95)] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 bg-[#191217] border-b border-[#5a3d24]">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#b58952]">
              Grimório de Tokisaki · Goetia 72
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#f3ebe0]">
              Registro dos Setenta e Dois Espíritos
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-xs font-semibold text-[#d9c7b2] tabular-nums">
              Pactos: <span className="text-[#e879f9]">{pactCount}</span> · Descobertos:{' '}
              <span className="text-[#fbbf24]">{discoveredCount}/72</span> · Corrupção:{' '}
              <span className="text-[#f43f5e]">{sealCorruption}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar Grimório"
              className="px-3 py-1.5 bg-[#24191e] hover:bg-[#35242b] border border-[#8b5e34] text-xs font-display font-bold uppercase tracking-wider text-[#f3ebe0] cursor-pointer"
            >
              Fechar [G]
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-2 px-4 sm:px-6 py-3 bg-[#151014] border-b border-[#3d2a1d]">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(STATUS_LABELS) as StatusFilter[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider border cursor-pointer ${
                  statusFilter === key
                    ? 'bg-[#7f1d1d] border-[#d4a36a] text-[#fff1f2]'
                    : 'bg-[#1b1419] border-[#4a3524] text-[#b7aa9b] hover:text-[#f3ebe0]'
                }`}
              >
                {STATUS_LABELS[key]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {AFFINITY_LABELS.map((aff) => (
              <button
                key={aff}
                type="button"
                onClick={() => setAffinityFilter(aff)}
                className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border cursor-pointer ${
                  affinityFilter === aff
                    ? 'bg-[#4c1d95] border-[#c084fc] text-[#faf5ff]'
                    : 'bg-[#161017] border-[#38283b] text-[#9b8d7e] hover:text-[#e7dfd3]'
                }`}
              >
                {aff === 'all' ? 'Todas Afinidades' : aff}
              </button>
            ))}
          </div>
        </div>

        {/* Body: List + Detail */}
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 overflow-hidden">
          {/* 72-Spirit Scrollable List */}
          <div className="md:col-span-6 overflow-y-auto p-3 space-y-1.5 border-b md:border-b-0 md:border-r border-[#3d2a1d] max-h-[30vh] sm:max-h-[34vh] md:max-h-none shrink-0">
            {filtered.length === 0 ? (
              <p className="text-xs text-[#9b8d7e] p-4 text-center">
                Nenhum espírito encontrado neste filtro.
              </p>
            ) : (
              filtered.map((d) => {
                const isSel = d.id === selected.id;
                const statusColor =
                  d.status === 'pact'
                    ? 'text-[#e879f9] border-[#7e22ce]'
                    : d.status === 'boss'
                    ? 'text-[#fca5a5] border-[#991b1b]'
                    : d.status === 'discovered'
                    ? 'text-[#fde68a] border-[#92400e]'
                    : 'text-[#786b5e] border-[#332722]';

                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedId(d.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left border cursor-pointer ${
                      isSel
                        ? 'bg-[#281c22] border-[#d4a36a]'
                        : 'bg-[#171115] border-[#33241c] hover:bg-[#1f171c]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-[#b58952] tabular-nums">
                          #{d.id.toString().padStart(2, '0')}
                        </span>
                        <span className="font-display text-sm font-bold text-[#f3ebe0] truncate">
                          {d.status === 'undiscovered' ? `${d.name} (Oculto)` : d.name}
                        </span>
                        {d.role === 'ally' && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 bg-[#1e293b] text-[#7dd3fc] border border-[#0284c7]">
                            Aliado
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#9b8d7e] truncate">
                        {d.title} · {d.affinity}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 text-[10px] font-bold uppercase px-1.5 py-0.5 border ${statusColor}`}
                    >
                      {STATUS_LABELS[d.status]}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Selected Spirit Detail */}
          <div className="flex-1 min-h-0 md:col-span-6 p-4 sm:p-5 flex flex-col justify-between bg-[#0e0a0e] overflow-y-auto">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold tracking-[0.18em] uppercase text-[#b58952]">
                  Goetia #{selected.id.toString().padStart(2, '0')} · {selected.affinity}
                </span>
                <span className="text-[11px] uppercase tracking-wider text-[#c9b8a6]">
                  {selected.role === 'ally'
                    ? 'Aliado Regente'
                    : selected.role === 'act_boss'
                    ? 'Guardião / Chefe'
                    : 'Pacto de Rota'}
                </span>
              </div>

              <h3 className="font-display text-2xl font-extrabold text-[#f5ece0]">
                {selected.name}
              </h3>
              <p className="text-xs text-[#b7aa9b] mb-4">{selected.title}</p>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="p-3 bg-[#151015] border border-[#3d2a1d]">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#d4a36a] mb-1">
                    Efeito de Pacto / Invocação
                  </div>
                  <p className="text-[#e7dfd3] leading-relaxed">
                    {selected.pactEffect}
                  </p>
                </div>

                <div className="p-3 bg-[#140e16] border border-[#4a2b52]">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#d8b4fe] mb-1">
                    Nota de Tokisaki
                  </div>
                  <p className="text-[#e9d5ff] italic leading-relaxed">
                    “{selected.sardonicNote}”
                  </p>
                </div>

                <p className="text-[11px] text-[#9b8d7e]">
                  Localização: {selected.actHint}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#2f2118] flex items-center justify-between gap-3">
              {selected.status === 'pact' ? (
                <button
                  type="button"
                  disabled={sealEnergy < 25}
                  onClick={() => onInvoke(selected.id)}
                  className={`w-full py-3 font-display font-bold tracking-[0.14em] uppercase text-xs sm:text-sm border cursor-pointer ${
                    sealEnergy >= 25
                      ? 'bg-[#581c87] hover:bg-[#6b21a8] border-[#d8b4fe] text-[#faf5ff]'
                      : 'bg-[#1c151f] border-[#4a3054] text-[#8a7a8f] cursor-not-allowed'
                  }`}
                >
                  Invocar {selected.name} em Combate · 25 Selo
                </button>
              ) : (
                <div className="w-full py-2.5 px-3 bg-[#161114] border border-[#382920] text-center text-xs text-[#9b8d7e]">
                  {selected.status === 'boss'
                    ? 'Derrote este guardião no combate correspondente para selar o Nome.'
                    : 'Selo ainda não pactuado. Explore as câmaras ou atos seguintes.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
