import React, { useState } from 'react';
import { X, UserPlus, ChevronDown, AlertCircle } from 'lucide-react';
import { Military, Rank } from '../types';

interface AddMilitaryModalProps {
  militaries: Military[]; // sorted by seniorityIndex ascending
  onConfirm: (data: { name: string; rank: Rank; insertAtIndex: number }) => void;
  onClose: () => void;
}

const RANK_LABELS: { value: Rank; label: string }[] = [
  { value: Rank.ALM,    label: 'Almirante' },
  { value: Rank.CMG,    label: 'Capitão de Mar e Guerra' },
  { value: Rank.CF,     label: 'Capitão de Fragata' },
  { value: Rank.CC,     label: 'Capitão de Corveta' },
  { value: Rank.CT,     label: 'Capitão-Tenente' },
  { value: Rank['1TEN'], label: 'Primeiro-Tenente' },
  { value: Rank['2TEN'], label: 'Segundo-Tenente' },
  { value: Rank.GM,     label: 'Guarda-Marinha' },
  { value: Rank.SO,     label: 'Suboficial' },
  { value: Rank['1SG'], label: 'Primeiro-Sargento' },
  { value: Rank['2SG'], label: 'Segundo-Sargento' },
  { value: Rank['3SG'], label: 'Terceiro-Sargento' },
  { value: Rank.CB,     label: 'Cabo' },
  { value: Rank.MN,     label: 'Marinheiro' },
];

export const AddMilitaryModal: React.FC<AddMilitaryModalProps> = ({
  militaries,
  onConfirm,
  onClose,
}) => {
  const sorted = [...militaries].sort((a, b) => a.seniorityIndex - b.seniorityIndex);

  const [name, setName] = useState('');
  const [rank, setRank] = useState<Rank>(Rank['2SG']);
  // insertAtIndex: 0 = mais antigo, sorted.length = mais moderno
  const [insertAtIndex, setInsertAtIndex] = useState<number>(sorted.length);
  const [error, setError] = useState('');

  // Build position options
  const positionOptions: { label: string; value: number }[] = [
    {
      value: 0,
      label: `1º lugar — Mais Antigo (antes de ${sorted[0]?.rank} ${sorted[0]?.name})`,
    },
    ...sorted.slice(0, -1).map((m, i) => ({
      value: i + 1,
      label: `${i + 2}º lugar — Entre ${m.rank} ${m.name} e ${sorted[i + 1].rank} ${sorted[i + 1].name}`,
    })),
    {
      value: sorted.length,
      label: `${sorted.length + 1}º lugar — Mais Moderno (após ${sorted[sorted.length - 1]?.rank} ${sorted[sorted.length - 1]?.name})`,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Informe o nome de guerra do militar.'); return; }
    onConfirm({ name: name.trim(), rank, insertAtIndex });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#00204E] px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-400 p-2 rounded-lg">
              <UserPlus size={18} className="text-[#00204E]" />
            </div>
            <div>
              <h2 className="text-white font-bold text-base">Incluir Militar</h2>
              <p className="text-slate-400 text-xs">Novo integrante na Lista de Antiguidade</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Nome de guerra */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
              Nome de Guerra
            </label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              placeholder="Ex: Rodrigues"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>

          {/* Graduação */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
              Graduação / Posto
            </label>
            <div className="relative">
              <select
                value={rank}
                onChange={e => setRank(e.target.value as Rank)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all appearance-none bg-white pr-10"
              >
                {RANK_LABELS.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Posição de Antiguidade */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
              Posição na Lista de Antiguidade
            </label>
            <div className="relative">
              <select
                value={insertAtIndex}
                onChange={e => setInsertAtIndex(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all appearance-none bg-white pr-10"
              >
                {positionOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            {/* Preview da lista com indicador de inserção */}
            <div className="mt-3 border border-slate-100 rounded-xl overflow-hidden">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 py-2 bg-slate-50 border-b border-slate-100">
                Pré-visualização da Lista
              </p>
              <div className="divide-y divide-slate-50 max-h-48 overflow-y-auto">
                {positionOptions.map((opt, i) => {
                  const isInsertPoint = opt.value === insertAtIndex;
                  const mil = sorted[i];

                  return (
                    <React.Fragment key={opt.value}>
                      {/* Insert marker */}
                      {isInsertPoint && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-l-4 border-blue-500">
                          <span className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-black text-white flex-shrink-0">
                            {insertAtIndex + 1}
                          </span>
                          <span className="text-xs font-bold text-blue-700 italic">
                            {name.trim() ? `${rank} ${name.trim()}` : '← Novo militar'}
                          </span>
                          <span className="ml-auto text-[9px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-bold uppercase">NOVO</span>
                        </div>
                      )}
                      {/* Existing military */}
                      {mil && (
                        <div className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50">
                          <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 flex-shrink-0">
                            {(insertAtIndex <= i ? i + 2 : i + 1)}
                          </span>
                          <span className="text-xs font-medium text-slate-700">
                            {mil.rank} {mil.name}
                          </span>
                          {(mil.onVacation || mil.onMedicalLeave) && (
                            <span className="ml-auto text-[9px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded font-bold uppercase">
                              {mil.onVacation ? 'Férias' : 'Disp. Médica'}
                            </span>
                          )}
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
                {/* If inserting at the very end */}
                {insertAtIndex === sorted.length && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-l-4 border-blue-500">
                    <span className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-black text-white flex-shrink-0">
                      {sorted.length + 1}
                    </span>
                    <span className="text-xs font-bold text-blue-700 italic">
                      {name.trim() ? `${rank} ${name.trim()}` : '← Novo militar'}
                    </span>
                    <span className="ml-auto text-[9px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-bold uppercase">NOVO</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 text-xs font-semibold">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-[#00204E] text-white text-sm font-bold hover:bg-navy-800 transition-colors flex items-center justify-center gap-2"
            >
              <UserPlus size={16} />
              Incluir Militar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
