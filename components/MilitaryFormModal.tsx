import React, { useState, useRef } from 'react';
import { X, UserPlus, Pencil, ChevronDown, AlertCircle, Camera, Mail, Hash } from 'lucide-react';
import { Military, Rank } from '../types';

export interface MilitaryFormData {
  name: string;
  rank: Rank;
  nip: string;
  email: string;
  avatarUrl: string;
  onVacation: boolean;
  onMedicalLeave: boolean;
  insertAtIndex: number;
}

interface MilitaryFormModalProps {
  militaries: Military[];
  military?: Military; // present = edit mode
  onConfirm: (data: MilitaryFormData) => void;
  onClose: () => void;
}

const RANK_LABELS: { value: Rank; label: string }[] = [
  { value: Rank.ALM,     label: 'Almirante' },
  { value: Rank.CMG,     label: 'Capitão de Mar e Guerra' },
  { value: Rank.CF,      label: 'Capitão de Fragata' },
  { value: Rank.CC,      label: 'Capitão de Corveta' },
  { value: Rank.CT,      label: 'Capitão-Tenente' },
  { value: Rank['1TEN'], label: 'Primeiro-Tenente' },
  { value: Rank['2TEN'], label: 'Segundo-Tenente' },
  { value: Rank.GM,      label: 'Guarda-Marinha' },
  { value: Rank.SO,      label: 'Suboficial' },
  { value: Rank['1SG'],  label: 'Primeiro-Sargento' },
  { value: Rank['2SG'],  label: 'Segundo-Sargento' },
  { value: Rank['3SG'],  label: 'Terceiro-Sargento' },
  { value: Rank.CB,      label: 'Cabo' },
  { value: Rank.MN,      label: 'Marinheiro' },
];

type Status = 'active' | 'vacation' | 'medical';

function statusFromMilitary(m: Military): Status {
  if (m.onVacation) return 'vacation';
  if (m.onMedicalLeave) return 'medical';
  return 'active';
}

export const MilitaryFormModal: React.FC<MilitaryFormModalProps> = ({
  militaries,
  military,
  onConfirm,
  onClose,
}) => {
  const isEdit = !!military;

  // In edit mode, exclude self from the ordered list for position selector
  const others = [...militaries]
    .filter(m => m.id !== military?.id)
    .sort((a, b) => a.seniorityIndex - b.seniorityIndex);

  const [name, setName]     = useState(military?.name ?? '');
  const [rank, setRank]     = useState<Rank>(military?.rank ?? Rank['2SG']);
  const [nip,  setNip]      = useState(military?.nip ?? '');
  const [email, setEmail]   = useState(military?.email ?? '');
  const [avatar, setAvatar] = useState(military?.avatarUrl ?? '');
  const [status, setStatus] = useState<Status>(military ? statusFromMilitary(military) : 'active');

  // Current position among all sorted militaries (0-based), used as default for edit
  const defaultPosition = isEdit
    ? others.filter(m => m.seniorityIndex < (military?.seniorityIndex ?? 0)).length
    : militaries.length;
  const [insertAtIndex, setInsertAtIndex] = useState<number>(defaultPosition);

  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // Build position options (relative to `others` list)
  const positionOptions: { label: string; value: number }[] = others.length === 0
    ? [{ value: 0, label: '1º lugar — Único militar' }]
    : [
        {
          value: 0,
          label: `1º lugar — Mais Antigo (antes de ${others[0].rank} ${others[0].name})`,
        },
        ...others.slice(0, -1).map((m, i) => ({
          value: i + 1,
          label: `${i + 2}º lugar — Entre ${m.rank} ${m.name} e ${others[i + 1].rank} ${others[i + 1].name}`,
        })),
        {
          value: others.length,
          label: `${others.length + 1}º lugar — Mais Moderno (após ${others[others.length - 1].rank} ${others[others.length - 1].name})`,
        },
      ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setAvatar(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Informe o nome de guerra do militar.'); return; }
    onConfirm({
      name: name.trim(),
      rank,
      nip: nip.trim(),
      email: email.trim(),
      avatarUrl: avatar,
      onVacation: status === 'vacation',
      onMedicalLeave: status === 'medical',
      insertAtIndex,
    });
  };

  const previewName = name.trim() ? `${rank} ${name.trim()}` : (isEdit ? `${military!.rank} ${military!.name}` : '← Novo militar');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#00204E] px-6 py-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-400 p-2 rounded-lg">
              {isEdit
                ? <Pencil size={18} className="text-[#00204E]" />
                : <UserPlus size={18} className="text-[#00204E]" />}
            </div>
            <div>
              <h2 className="text-white font-bold text-base">
                {isEdit ? 'Editar Militar' : 'Incluir Militar'}
              </h2>
              <p className="text-slate-400 text-xs">
                {isEdit ? `${military!.rank} ${military!.name}` : 'Novo integrante na Lista de Antiguidade'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Photo */}
          <div className="flex flex-col items-center gap-3">
            <div
              className="relative w-24 h-24 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 overflow-hidden cursor-pointer group hover:border-blue-400 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              {avatar ? (
                <img src={avatar} alt="Foto" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1">
                  <Camera size={24} />
                  <span className="text-[10px] font-bold uppercase">Foto</span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera size={20} className="text-white" />
              </div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            <p className="text-[11px] text-slate-400 font-medium">Clique para {avatar ? 'alterar' : 'adicionar'} a foto</p>
          </div>

          {/* Nome */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Nome de Guerra</label>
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
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Graduação / Posto</label>
            <div className="relative">
              <select
                value={rank}
                onChange={e => setRank(e.target.value as Rank)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 transition-all appearance-none bg-white pr-10"
              >
                {RANK_LABELS.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* NIP + Email */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                <Hash size={11} /> NIP
              </label>
              <input
                type="text"
                value={nip}
                onChange={e => setNip(e.target.value)}
                placeholder="Ex: 1234567"
                maxLength={20}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                <Mail size={11} /> E-mail (Zimbra)
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="nome@marinha.mb"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>
          </div>

          {/* Situação */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Situação</label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { value: 'active',   label: 'Pronto p/ Serviço', color: 'green' },
                { value: 'vacation', label: 'Em Férias',          color: 'yellow' },
                { value: 'medical',  label: 'Dispensa Médica',    color: 'red' },
              ] as const).map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  className={`py-2.5 px-2 rounded-xl border-2 text-[11px] font-bold text-center transition-all ${
                    status === opt.value
                      ? opt.color === 'green'  ? 'border-green-500  bg-green-50  text-green-700'
                      : opt.color === 'yellow' ? 'border-yellow-400 bg-yellow-50 text-yellow-700'
                                               : 'border-red-400    bg-red-50    text-red-700'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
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
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 transition-all appearance-none bg-white pr-10"
              >
                {positionOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            {/* Preview */}
            <div className="mt-3 border border-slate-100 rounded-xl overflow-hidden">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 py-2 bg-slate-50 border-b border-slate-100">
                Pré-visualização
              </p>
              <div className="divide-y divide-slate-50 max-h-44 overflow-y-auto">
                {positionOptions.map((opt, i) => {
                  const mil = others[i];
                  const isHere = opt.value === insertAtIndex;
                  return (
                    <React.Fragment key={opt.value}>
                      {isHere && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-l-4 border-blue-500">
                          <span className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-black text-white flex-shrink-0">
                            {insertAtIndex + 1}
                          </span>
                          <span className="text-xs font-bold text-blue-700 italic truncate">{previewName}</span>
                          <span className="ml-auto text-[9px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-bold uppercase flex-shrink-0">
                            {isEdit ? 'AQUI' : 'NOVO'}
                          </span>
                        </div>
                      )}
                      {mil && (
                        <div className="flex items-center gap-2 px-3 py-2">
                          <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 flex-shrink-0">
                            {insertAtIndex <= i ? i + 2 : i + 1}
                          </span>
                          <span className="text-xs font-medium text-slate-700 truncate">{mil.rank} {mil.name}</span>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
                {insertAtIndex === others.length && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-l-4 border-blue-500">
                    <span className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-black text-white flex-shrink-0">
                      {others.length + 1}
                    </span>
                    <span className="text-xs font-bold text-blue-700 italic truncate">{previewName}</span>
                    <span className="ml-auto text-[9px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-bold uppercase flex-shrink-0">
                      {isEdit ? 'AQUI' : 'NOVO'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 text-xs font-semibold">
              <AlertCircle size={14} /> {error}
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
              className="flex-1 py-3 rounded-xl bg-[#00204E] text-white text-sm font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              {isEdit ? <Pencil size={16} /> : <UserPlus size={16} />}
              {isEdit ? 'Salvar Alterações' : 'Incluir Militar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
