import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, ChevronDown, X } from 'lucide-react';
import {
  format, addMonths, subMonths, startOfMonth, endOfMonth,
  eachDayOfInterval, parseISO, isSameMonth
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Military, Holiday, RecessPeriod, SpecialDayType } from '../types';

interface Props {
  militaries: Military[];
  holidays: Holiday[];       // feriados + sem_expediente (raw)
  recesses: RecessPeriod[];
  roxaAssignments: Record<string, string>;   // date → militaryId
  onUpdateAssignments: (a: Record<string, string>) => void;
  isReadOnly?: boolean;
}

const TYPE_LABEL: Record<SpecialDayType, { label: string; cls: string }> = {
  feriado:        { label: 'Feriado',         cls: 'bg-purple-100 text-purple-700' },
  recesso:        { label: 'Recesso',          cls: 'bg-blue-100   text-blue-700'   },
  sem_expediente: { label: 'Sem Expediente',   cls: 'bg-orange-100 text-orange-700' },
};

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const RoxaScale: React.FC<Props> = ({
  militaries, holidays, recesses, roxaAssignments, onUpdateAssignments, isReadOnly,
}) => {
  const [year, setYear] = useState(new Date().getFullYear());

  // Available militaries (not on vacation or medical leave)
  const available = useMemo(
    () => [...militaries]
      .filter(m => !m.onVacation && !m.onMedicalLeave)
      .sort((a, b) => a.seniorityIndex - b.seniorityIndex),
    [militaries]
  );

  // All special days for the selected year, deduplicated by date+type
  const roxaDays = useMemo(() => {
    const allSpecial = holidays;
    // Keep one entry per date (prefer feriado > sem_expediente > recesso for display name)
    const byDate = new Map<string, Holiday>();
    allSpecial
      .filter(h => h.date.startsWith(year.toString()))
      .filter(h => h.type === 'recesso' || h.overrideScale === 'roxa')
      .forEach(h => {
        const existing = byDate.get(h.date);
        if (!existing) { byDate.set(h.date, h); return; }
        // Priority: feriado > sem_expediente > recesso
        const priority: SpecialDayType[] = ['feriado', 'sem_expediente', 'recesso'];
        if (priority.indexOf(h.type ?? 'feriado') < priority.indexOf(existing.type ?? 'feriado')) {
          byDate.set(h.date, h);
        }
      });
    return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  }, [holidays, year]);

  const groups = useMemo(() => {
    const map = new Map<string, Holiday[]>();
    roxaDays.forEach(d => {
      if (!map.has(d.name)) map.set(d.name, []);
      map.get(d.name)!.push(d);
    });
    return Array.from(map.entries());
  }, [roxaDays]);

  const assigned   = roxaDays.filter(d => roxaAssignments[d.date]);
  const unassigned = roxaDays.filter(d => !roxaAssignments[d.date]);

  const setAssignment = (date: string, militaryId: string) => {
    const updated = { ...roxaAssignments };
    if (militaryId === '') { delete updated[date]; }
    else { updated[date] = militaryId; }
    onUpdateAssignments(updated);
  };

  const clearAll = () => {
    const updated = { ...roxaAssignments };
    roxaDays.forEach(d => delete updated[d.date]);
    onUpdateAssignments(updated);
  };

  const autoFill = () => {
    // Fill unassigned days cycling through available militaries (Antigo → Moderno)
    const updated = { ...roxaAssignments };
    let idx = 0;
    unassigned.forEach(d => {
      if (available.length === 0) return;
      updated[d.date] = available[idx % available.length].id;
      idx++;
    });
    onUpdateAssignments(updated);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-purple-600" />
            Escala Roxa
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Atribuição manual dos militares para feriados, recessos e dias sem expediente
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Stats */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm text-xs font-bold">
            <CheckCircle2 size={14} className="text-green-500" />
            <span className="text-green-600">{assigned.length}</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-600">{roxaDays.length} dias</span>
            {unassigned.length > 0 && (
              <>
                <span className="mx-1 text-slate-200">|</span>
                <AlertTriangle size={13} className="text-amber-400" />
                <span className="text-amber-600">{unassigned.length} pendente{unassigned.length > 1 ? 's' : ''}</span>
              </>
            )}
          </div>
          {/* Year nav */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg shadow-sm p-1">
            <button onClick={() => setYear(y => y - 1)} className="p-1.5 hover:bg-slate-100 rounded-md transition-colors">
              <ChevronLeft size={16} className="text-slate-600" />
            </button>
            <span className="text-xs font-bold px-2 uppercase text-slate-700 min-w-[80px] text-center">
              {year}
            </span>
            <button onClick={() => setYear(y => y + 1)} className="p-1.5 hover:bg-slate-100 rounded-md transition-colors">
              <ChevronRight size={16} className="text-slate-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {!isReadOnly && roxaDays.length > 0 && (
        <div className="flex gap-2">
          {unassigned.length > 0 && (
            <button
              onClick={autoFill}
              className="px-4 py-2 bg-purple-600 text-white text-xs font-bold rounded-lg hover:bg-purple-700 transition-colors"
            >
              Preencher Automaticamente ({unassigned.length} pendentes)
            </button>
          )}
          {assigned.length > 0 && (
            <button
              onClick={clearAll}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Limpar Ano
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {roxaDays.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-4">
            <span className="w-5 h-5 rounded-full bg-purple-200" />
          </div>
          <p className="text-sm font-bold text-slate-600">Nenhum evento de escala roxa em {year}</p>
          <p className="text-xs text-slate-400 mt-1">Cadastre feriados forçados ou recessos no Calendário.</p>
        </div>
      )}

      {/* Groups list */}
      <div className="space-y-6">
        {groups.map(([groupName, days]) => (
          <div key={groupName} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-800 px-4 py-3 border-b border-slate-200">
               <h3 className="text-sm font-bold text-white uppercase tracking-wider">{groupName}</h3>
            </div>
            <div className="grid grid-cols-[auto_auto_1fr_auto] bg-slate-50 border-b border-slate-200 px-4 py-2.5 gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Data</span>
              <span>Tipo</span>
              <span>Militar Designado</span>
              <span></span>
            </div>
            <div className="divide-y divide-slate-100">
              {days.map(d => {
                const parseLocal = (s: string) => { const [y,m,day] = s.split('-').map(Number); return new Date(y, m-1, day); };
                const date        = parseLocal(d.date);
                const dayOfWeek   = WEEKDAYS[date.getDay()];
                const typeInfo    = TYPE_LABEL[d.type ?? 'feriado'];
                const assignedId  = roxaAssignments[d.date] ?? '';
                const isAssigned  = !!assignedId;
                const assignedMil = militaries.find(m => m.id === assignedId);

                return (
                  <div
                    key={d.date}
                    className={`grid grid-cols-[auto_auto_1fr_auto] items-center gap-4 px-4 py-3 hover:bg-slate-50/70 transition-colors ${
                      !isAssigned ? 'border-l-2 border-l-amber-300' : 'border-l-2 border-l-green-400'
                    }`}
                  >
                    {/* Date */}
                    <div className="text-left min-w-[72px]">
                      <p className="text-sm font-black text-slate-800">{format(date, 'dd/MM')}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{dayOfWeek}</p>
                    </div>

                    {/* Type badge */}
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${typeInfo.cls}`}>
                      {typeInfo.label}
                    </span>

                    {/* Military selector */}
                    <div className="relative">
                      <select
                        value={assignedId}
                        onChange={e => setAssignment(d.date, e.target.value)}
                        disabled={isReadOnly}
                        className={`w-full pl-3 pr-8 py-2 rounded-lg border text-xs font-medium outline-none transition-all appearance-none ${isReadOnly ? '' : 'cursor-pointer'} ${
                          isAssigned
                            ? 'border-green-200 bg-green-50 text-green-800 focus:border-green-400'
                            : 'border-amber-200 bg-amber-50 text-amber-700 focus:border-amber-400'
                        }`}
                      >
                        <option value="">— Não definido —</option>
                        {[...militaries].sort((a, b) => a.seniorityIndex - b.seniorityIndex).map(m => (
                          <option
                            key={m.id}
                            value={m.id}
                            disabled={m.onVacation || m.onMedicalLeave}
                          >
                            {m.rank} {m.name}{m.onVacation ? ' (Férias)' : m.onMedicalLeave ? ' (Disp. Méd.)' : ''}
                          </option>
                        ))}
                      </select>
                      {!isReadOnly && <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />}
                    </div>

                    {/* Clear button */}
                    {!isReadOnly && (
                      <button
                        onClick={() => setAssignment(d.date, '')}
                        className={`p-1 rounded transition-colors ${isAssigned ? 'text-slate-300 hover:text-red-400' : 'text-slate-200 cursor-default'}`}
                        disabled={!isAssigned}
                        title="Remover atribuição"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
