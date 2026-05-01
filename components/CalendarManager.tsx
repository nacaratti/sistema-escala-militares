import React, { useState, useMemo } from 'react';
import {
  ChevronLeft, ChevronRight, Plus, Trash2, CalendarDays, Anchor, AlertCircle, Star
} from 'lucide-react';
import {
  format, addMonths, subMonths, startOfMonth, endOfMonth,
  eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth,
  isToday, parseISO
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Holiday, NationalHoliday, RecessPeriod, SpecialDayType } from '../types';

interface Props {
  holidays: Holiday[];
  recesses: RecessPeriod[];
  nationalHolidays: NationalHoliday[];
  onUpdateHolidays: (h: Holiday[]) => void;
  onUpdateRecesses: (r: RecessPeriod[]) => void;
  onUpdateNationalHolidays: (n: NationalHoliday[]) => void;
  isReadOnly?: boolean;
}

type Tab = 'nacionais' | 'feriados' | 'recesso' | 'sem_expediente';

const TYPE_COLORS: Record<SpecialDayType, { dot: string; label: string }> = {
  feriado:        { dot: 'bg-purple-500', label: 'Feriado' },
  recesso:        { dot: 'bg-blue-500',   label: 'Recesso' },
  sem_expediente: { dot: 'bg-orange-400', label: 'Sem Expediente' },
};

const DOW_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function dowLabel(monthDay: string, year: number): { dow: string; isEmendado: boolean } {
  try {
    const d = parseISO(`${year}-${monthDay}`);
    const dow = d.getDay();
    return { dow: DOW_PT[dow], isEmendado: dow === 1 || dow === 5 };
  } catch { return { dow: '—', isEmendado: false }; }
}

const inputCls = 'w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all';

export const CalendarManager: React.FC<Props> = ({
  holidays, recesses, nationalHolidays,
  onUpdateHolidays, onUpdateRecesses, onUpdateNationalHolidays,
  isReadOnly,
}) => {
  const [month, setMonth] = useState(new Date());
  const [tab, setTab]     = useState<Tab>('nacionais');

  // ── Form state ────────────────────────────────────────────────────────────

  const [sName, setSName]   = useState('');
  const [sDate, setSDate]   = useState('');
  const [rName, setRName]   = useState('');
  const [rStart, setRStart] = useState('');
  const [rEnd, setREnd]     = useState('');
  const [nName, setNName]   = useState('');
  const [nMonth, setNMonth] = useState('');
  const [nDay, setNDay]     = useState('');
  const [nNavy, setNNavy]   = useState(false);
  const [formError, setFormError] = useState('');

  const calYear = month.getFullYear();

  // ── Expand recesses ───────────────────────────────────────────────────────
  const recessDays = useMemo<Holiday[]>(() => {
    const days: Holiday[] = [];
    recesses.forEach(r => {
      try {
        eachDayOfInterval({ start: parseISO(r.startDate), end: parseISO(r.endDate) }).forEach(d => {
          days.push({ id: `r-${r.id}-${format(d,'yyyyMMdd')}`, date: format(d,'yyyy-MM-dd'), name: r.name, isNavySpecific: false, type: 'recesso' });
        });
      } catch { /* ignore */ }
    });
    return days;
  }, [recesses]);

  // ── Expand national holidays for the displayed calendar year ──────────────
  const nationalExpanded = useMemo<Holiday[]>(() =>
    nationalHolidays.map(n => ({
      id: `nat-${n.id}-${calYear}`,
      date: `${calYear}-${n.monthDay}`,
      name: n.name,
      isNavySpecific: n.isNavySpecific,
      type: 'feriado' as SpecialDayType,
    })),
  [nationalHolidays, calYear]);

  // ── Build calendar grid ───────────────────────────────────────────────────
  const monthStart = startOfMonth(month);
  const calDays = eachDayOfInterval({
    start: startOfWeek(monthStart, { weekStartsOn: 0 }),
    end:   endOfWeek(endOfMonth(monthStart), { weekStartsOn: 0 }),
  });

  const specialByDate = useMemo(() => {
    const map: Record<string, { types: SpecialDayType[]; names: string[] }> = {};
    const add = (h: Holiday) => {
      const t = h.type ?? 'feriado';
      if (!map[h.date]) map[h.date] = { types: [], names: [] };
      if (!map[h.date].types.includes(t)) map[h.date].types.push(t);
      if (!map[h.date].names.includes(h.name)) map[h.date].names.push(h.name);
    };
    [...nationalExpanded, ...holidays, ...recessDays].forEach(add);
    return map;
  }, [nationalExpanded, holidays, recessDays]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const err = (msg: string) => { setFormError(msg); };



  const addSemExpediente = () => {
    if (!sDate || !sName.trim()) { err('Preencha data e nome.'); return; }
    onUpdateHolidays([...holidays, { id: `se-${Date.now()}`, date: sDate, name: sName.trim(), isNavySpecific: false, type: 'sem_expediente' }]);
    setSDate(''); setSName(''); setFormError('');
  };

  const addRecesso = () => {
    if (!rName.trim() || !rStart || !rEnd) { err('Preencha nome, início e fim.'); return; }
    if (rStart > rEnd) { err('Início deve ser antes do fim.'); return; }
    onUpdateRecesses([...recesses, { id: `rec-${Date.now()}`, name: rName.trim(), startDate: rStart, endDate: rEnd }]);
    setRName(''); setRStart(''); setREnd(''); setFormError('');
  };

  const addNational = () => {
    const m = nMonth.padStart(2, '0');
    const d = nDay.padStart(2, '0');
    const monthDay = `${m}-${d}`;
    if (!nName.trim() || !nMonth || !nDay) { err('Preencha nome, mês e dia.'); return; }
    const mm = parseInt(nMonth), dd = parseInt(nDay);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) { err('Mês (1–12) e dia (1–31) inválidos.'); return; }
    if (nationalHolidays.find(h => h.monthDay === monthDay)) { err('Já existe um feriado nessa data.'); return; }
    onUpdateNationalHolidays([...nationalHolidays, { id: `n-${Date.now()}`, name: nName.trim(), monthDay, isNavySpecific: nNavy }]);
    setNName(''); setNMonth(''); setNDay(''); setNNavy(false); setFormError('');
  };

  const delHoliday  = (id: string) => onUpdateHolidays(holidays.filter(h => h.id !== id));
  const delRecesso  = (id: string) => onUpdateRecesses(recesses.filter(r => r.id !== id));
  const delNational = (id: string) => onUpdateNationalHolidays(nationalHolidays.filter(n => n.id !== id));

  const updateHolidayScale = (id: string, scale: 'vermelha' | 'roxa' | '') => {
    onUpdateHolidays(holidays.map(h => h.id === id ? { ...h, overrideScale: scale || undefined } : h));
  };
  const updateNationalScale = (id: string, scale: 'vermelha' | 'roxa' | '') => {
    onUpdateNationalHolidays(nationalHolidays.map(n => n.id === id ? { ...n, overrideScale: scale || undefined } : n));
  };


  const semExpedientes = holidays.filter(h => h.type === 'sem_expediente').sort((a,b) => a.date.localeCompare(b.date));
  const sortedRecesses = [...recesses].sort((a,b) => a.startDate.localeCompare(b.startDate));
  const sortedNationals = [...nationalHolidays].sort((a,b) => a.monthDay.localeCompare(b.monthDay));

  const tabs = [
    { key: 'nacionais',      label: 'Feriados',     dot: 'bg-purple-500'  },
    { key: 'recesso',        label: 'Recesso',      dot: 'bg-blue-500'    },
    { key: 'sem_expediente', label: 'Sem Exped.',   dot: 'bg-orange-400'  },
  ] as const;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
      {/* Month nav */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
          <CalendarDays size={20} className="text-blue-600" /> Calendário de Eventos
        </h2>
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg shadow-sm p-1">
          <button onClick={() => setMonth(subMonths(month,1))} className="p-1.5 hover:bg-slate-100 rounded-md transition-colors">
            <ChevronLeft size={18} className="text-slate-600" />
          </button>
          <span className="text-sm font-bold px-3 uppercase text-slate-700 min-w-[140px] text-center">
            {format(month, 'MMMM yyyy', { locale: ptBR })}
          </span>
          <button onClick={() => setMonth(addMonths(month,1))} className="p-1.5 hover:bg-slate-100 rounded-md transition-colors">
            <ChevronRight size={18} className="text-slate-600" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-500" />Feriado</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" />Recesso</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-400" />Sem Expediente</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Calendar Grid ───────────────────────────────────────────── */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
            {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d => (
              <div key={d} className="py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {calDays.map((day, i) => {
              const ds      = format(day, 'yyyy-MM-dd');
              const inMonth = isSameMonth(day, monthStart);
              const info    = specialByDate[ds];
              return (
                <div key={i} className={`min-h-[72px] border-r border-b border-slate-100 p-2 ${!inMonth ? 'bg-slate-50/60' : ''}`}>
                  <span className={`text-xs font-bold leading-none ${
                    isToday(day) ? 'w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center'
                    : !inMonth   ? 'text-slate-300'
                                 : 'text-slate-600'
                  }`}>
                    {format(day, 'd')}
                  </span>
                  {info && (
                    <>
                      <div className="flex flex-wrap gap-0.5 mt-1.5">
                        {info.types.map(t => (
                          <span key={t} className={`w-2 h-2 rounded-full ${TYPE_COLORS[t].dot}`} title={TYPE_COLORS[t].label} />
                        ))}
                      </div>
                      <p className="text-[9px] text-slate-500 leading-tight mt-0.5 truncate">{info.names.join(', ')}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Management Panel ────────────────────────────────────────── */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          {/* Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-200">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => { setTab(t.key as Tab); setFormError(''); }}
                className={`py-2.5 text-[9px] font-bold uppercase tracking-wider flex flex-col items-center gap-0.5 transition-colors border-b-2 ${
                  tab === t.key ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${t.dot}`} />
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-4 max-h-[520px]">
            {formError && (
              <div className="flex items-center gap-2 text-red-500 text-xs font-semibold bg-red-50 p-2 rounded-lg">
                <AlertCircle size={13} /> {formError}
              </div>
            )}

            {/* ── Nacionais ──────────────────────────────────────────── */}
            {tab === 'nacionais' && (
              <>
                {!isReadOnly && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Novo Feriado Nacional</label>
                    <input type="text" value={nName} onChange={e => setNName(e.target.value)} placeholder="Nome do feriado" className={inputCls} />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold mb-1">Mês (1–12)</p>
                        <input type="number" min={1} max={12} value={nMonth} onChange={e => setNMonth(e.target.value)} placeholder="Ex: 6" className={inputCls} />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold mb-1">Dia (1–31)</p>
                        <input type="number" min={1} max={31} value={nDay} onChange={e => setNDay(e.target.value)} placeholder="Ex: 11" className={inputCls} />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-600 font-medium cursor-pointer">
                      <input type="checkbox" checked={nNavy} onChange={e => setNNavy(e.target.checked)} className="rounded" />
                      <Anchor size={12} /> Específico da Marinha
                    </label>
                    <button onClick={addNational} className="w-full py-2 bg-purple-600 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1 hover:bg-purple-700 transition-colors">
                      <Plus size={14} /> Adicionar
                    </button>
                  </div>
                )}

                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Feriados ({sortedNationals.length}) — em {calYear}
                  </p>
                  {sortedNationals.map(n => {
                    const { dow, isEmendado } = dowLabel(n.monthDay, calYear);
                    const [mm, dd] = n.monthDay.split('-');
                    return (
                      <div key={n.id} className="flex items-start justify-between p-2.5 bg-purple-50/60 rounded-lg border border-purple-100 group">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs font-bold text-slate-700 truncate">{n.name}</p>
                            {n.isNavySpecific && <span className="text-[8px] bg-blue-100 text-blue-700 px-1 py-0.5 rounded font-bold uppercase flex-shrink-0">MB</span>}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[10px] text-slate-500">{dd}/{mm} todo ano</p>
                            <span className="text-[9px] font-bold">·</span>
                            <span className="text-[9px] font-bold text-slate-500">{dow} em {calYear}</span>
                            <span className={`text-[9px] px-1 py-0.5 rounded font-bold ${
                              n.overrideScale === 'roxa' ? 'bg-purple-100 text-purple-600' : 'bg-red-100 text-red-600'
                            }`}>
                              {n.overrideScale === 'roxa' ? 'Roxa' : 'Vermelha'}
                            </span>
                          </div>
                        </div>
                        {!isReadOnly && (
                          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <select
                              value={n.overrideScale || ''}
                              onChange={e => updateNationalScale(n.id, e.target.value as any)}
                              className="text-[9px] bg-white border border-slate-200 rounded px-1 py-0.5 text-slate-600 outline-none cursor-pointer"
                            >
                              <option value="">Padrão do Sistema</option>
                              <option value="vermelha">Escala Vermelha</option>
                              <option value="roxa">Escala Roxa</option>
                            </select>
                            <button onClick={() => delNational(n.id)} className="text-slate-300 hover:text-red-500 transition-colors flex-shrink-0 ml-2">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}



            {/* ── Recesso ───────────────────────────────────────────── */}
            {tab === 'recesso' && (
              <>
                {!isReadOnly && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Período de Recesso</label>
                    <input type="text" value={rName} onChange={e => setRName(e.target.value)} placeholder="Ex: Recesso de Fim de Ano 2025" className={inputCls} />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold mb-1">Início</p>
                        <input type="date" value={rStart} onChange={e => setRStart(e.target.value)} className={inputCls} />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold mb-1">Fim</p>
                        <input type="date" value={rEnd} onChange={e => setREnd(e.target.value)} className={inputCls} />
                      </div>
                    </div>
                    <button onClick={addRecesso} className="w-full py-2 bg-blue-600 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1 hover:bg-blue-700 transition-colors">
                      <Plus size={14} /> Adicionar Recesso
                    </button>
                  </div>
                )}
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recessos ({sortedRecesses.length})</p>
                  {sortedRecesses.length === 0 && <p className="text-xs text-slate-400 italic py-2">Nenhum recesso cadastrado.</p>}
                  {sortedRecesses.map(r => {
                    const start = parseISO(r.startDate);
                    const end   = parseISO(r.endDate);
                    const days  = eachDayOfInterval({ start, end }).length;
                    return (
                      <div key={r.id} className="flex items-center justify-between p-2.5 bg-blue-50 rounded-lg border border-blue-100 group">
                        <div>
                          <p className="text-xs font-bold text-slate-700">{r.name}</p>
                          <p className="text-[10px] text-slate-500">{format(start,'dd/MM')} → {format(end,'dd/MM/yyyy')} · {days} dia{days !== 1 ? 's' : ''}</p>
                        </div>
                        {!isReadOnly && (
                          <button onClick={() => delRecesso(r.id)} className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* ── Sem Expediente ────────────────────────────────────── */}
            {tab === 'sem_expediente' && (
              <>
                {!isReadOnly && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dia Sem Expediente</label>
                    <input type="date" value={sDate} onChange={e => setSDate(e.target.value)} className={inputCls} />
                    <input type="text" value={sName} onChange={e => setSName(e.target.value)} placeholder="Ex: Ponto Facultativo" className={inputCls} />
                    <button onClick={addSemExpediente} className="w-full py-2 bg-orange-500 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1 hover:bg-orange-600 transition-colors">
                      <Plus size={14} /> Adicionar
                    </button>
                  </div>
                )}
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sem expediente ({semExpedientes.length})</p>
                  {semExpedientes.length === 0 && <p className="text-xs text-slate-400 italic py-2">Nenhum dia sem expediente cadastrado.</p>}
                  {semExpedientes.map(h => (
                    <div key={h.id} className="flex items-center justify-between p-2.5 bg-orange-50 rounded-lg border border-orange-100 group">
                      <div>
                        <p className="text-xs font-bold text-slate-700">{h.name}</p>
                        <p className="text-[10px] text-slate-400">{format(parseISO(h.date), 'dd/MM/yyyy')}</p>
                      </div>
                      {!isReadOnly && (
                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <select
                            value={h.overrideScale || ''}
                            onChange={e => updateHolidayScale(h.id, e.target.value as any)}
                            className="text-[9px] bg-white border border-slate-200 rounded px-1 py-0.5 text-slate-600 outline-none cursor-pointer"
                          >
                            <option value="">Padrão do Sistema</option>
                            <option value="vermelha">Escala Vermelha</option>
                            <option value="roxa">Escala Roxa</option>
                          </select>
                          <button onClick={() => delHoliday(h.id)} className="text-slate-300 hover:text-red-500 transition-colors ml-2">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
