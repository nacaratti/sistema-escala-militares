
import React, { useState, useEffect, useMemo } from 'react';
import {
  Anchor,
  Calendar as CalendarIcon,
  Users,
  ShieldCheck,
  Settings,
  LogOut,
  Bell,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Plus,
  Pencil,
  GripVertical,
  Trash2,
  BookOpen,
  Flag,
  ArrowLeftRight,
} from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Military, Holiday, DutyDay, DutyType, AuthSession, RecessPeriod, RoxaAssignment, NationalHoliday, ServiceExchangeProposal, ServiceExchangeOffer, ServiceExchangeAgreement } from './types';
import { INITIAL_MILITARIES, INITIAL_HOLIDAYS, DEFAULT_RANKS } from './constants';
import { DutyEngine } from './services/dutyEngine';
import { DB, AppSettings } from './services/db';
import { AuthService } from './services/authService';
import { DashboardCard } from './components/DashboardCard';
import { Calendar } from './components/Calendar';
import { LoginScreen } from './components/LoginScreen';
import { MilitaryFormModal, MilitaryFormData } from './components/MilitaryFormModal';
import { CalendarManager } from './components/CalendarManager';
import { RoxaScale } from './components/RoxaScale';
import { ExchangeBoard } from './components/ExchangeBoard';
import { ErrorBoundary } from './components/ErrorBoundary';

const App: React.FC = () => {
  const [session, setSession] = useState<AuthSession | null>(() => {
    DB.init();
    return AuthService.getSession();
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'escala' | 'militares' | 'admin' | 'calendario' | 'escala-roxa' | 'trocas'>('dashboard');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [militaries, setMilitaries] = useState<Military[]>(() => DB.getMilitaries());
  const [holidays, setHolidays] = useState<Holiday[]>(() => DB.getHolidays());
  const [recesses, setRecesses] = useState<RecessPeriod[]>(() => DB.getRecesses());
  const [nationalHolidays, setNationalHolidays] = useState<NationalHoliday[]>(() => DB.getNationalHolidays());
  const [pointers, setPointers] = useState<{ black: number; red: number }>(() => DB.getPointers());
  const [settings, setSettings] = useState<AppSettings>(() => DB.getSettings());
  const [roxaAssignmentsArr, setRoxaAssignmentsArr] = useState<RoxaAssignment[]>(() => DB.getRoxaAssignments());
  const [roster, setRoster] = useState<DutyDay[]>([]);
  // Exchange state
  const [exchangeProposals, setExchangeProposals] = useState<ServiceExchangeProposal[]>(() => DB.getExchangeProposals());
  const [exchangeOffers, setExchangeOffers]       = useState<ServiceExchangeOffer[]>(() => DB.getExchangeOffers());
  const [exchangeAgreements, setExchangeAgreements] = useState<ServiceExchangeAgreement[]>(() => DB.getExchangeAgreements());

  const handleSaveProposals  = (p: ServiceExchangeProposal[]) => { DB.saveExchangeProposals(p);  setExchangeProposals(p); };
  const handleSaveOffers     = (o: ServiceExchangeOffer[])    => { DB.saveExchangeOffers(o);     setExchangeOffers(o); };
  const handleSaveAgreements = (a: ServiceExchangeAgreement[]) => { DB.saveExchangeAgreements(a); setExchangeAgreements(a); };

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMilitary, setEditingMilitary] = useState<Military | null>(null);
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  // Form states for adding new rank
  const [newRankVal, setNewRankVal] = useState('');
  const [newRankLab, setNewRankLab] = useState('');

  // Convert RoxaAssignment[] ↔ Record<string,string> for components
  const roxaAssignments = useMemo<Record<string, string>>(
    () => Object.fromEntries(roxaAssignmentsArr.map(a => [a.date, a.militaryId])),
    [roxaAssignmentsArr]
  );

  const handleUpdateRoxaAssignments = (rec: Record<string, string>) => {
    const arr: RoxaAssignment[] = Object.entries(rec).map(([date, militaryId]) => ({ date, militaryId }));
    DB.saveRoxaAssignments(arr);
    setRoxaAssignmentsArr(arr);
  };

  // Expand national holidays (MM-DD) for current year ± 1
  const nationalExpanded = useMemo<Holiday[]>(() => {
    const currentYear = new Date().getFullYear();
    const years = [currentYear - 1, currentYear, currentYear + 1];
    const result: Holiday[] = [];
    nationalHolidays.forEach(n => {
      years.forEach(y => {
        result.push({
          id: `nat-${n.id}-${y}`,
          date: `${y}-${n.monthDay}`,
          name: n.name,
          isNavySpecific: n.isNavySpecific,
          type: 'feriado',
          overrideScale: n.overrideScale,
        });
      });
    });
    return result;
  }, [nationalHolidays]);

  // All special days = manual holidays + national (expanded) + recesses (expanded)
  const allSpecialDays = useMemo<Holiday[]>(() => {
    const recessDays: Holiday[] = [];
    const parseLocal = (s: string) => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
    recesses.forEach(r => {
      try {
        eachDayOfInterval({ start: parseLocal(r.startDate), end: parseLocal(r.endDate) }).forEach(d => {
          recessDays.push({
            id: `r-${r.id}-${format(d, 'yyyyMMdd')}`,
            date: format(d, 'yyyy-MM-dd'),
            name: r.name,
            isNavySpecific: false,
            type: 'recesso',
          });
        });
      } catch { /* ignore */ }
    });
    return [...holidays, ...nationalExpanded, ...recessDays];
  }, [holidays, nationalExpanded, recesses]);

  const currentUser = useMemo(
    () => militaries.find(m => m.id === session?.militaryId) ?? militaries[0],
    [militaries, session]
  );

  // 3-month roster window for the exchange board
  const exchangeRoster = useMemo(() => {
    const start = startOfMonth(new Date());
    const end   = endOfMonth(addMonths(new Date(), 2));
    return DutyEngine.calculateRoster(start, end, militaries, allSpecialDays, pointers, roxaAssignments).roster;
  }, [militaries, allSpecialDays, pointers, roxaAssignments]);

  const pendingApprovalCount = useMemo(() =>
    exchangeProposals.filter(p =>
      p.proposerId === session?.militaryId &&
      p.status === 'pending_approval'
    ).length,
    [exchangeProposals, session]
  );

  const handleLogin = (username: string, password: string): boolean => {
    const result = AuthService.login(username, password);
    if (result) { setSession(result); return true; }
    return false;
  };

  const handleLogout = () => {
    AuthService.logout();
    setSession(null);
  };

  // Rebuild seniority indices by inserting `target` at `insertAtIndex` among `others`
  const applyInsert = (others: Military[], target: Military, insertAtIndex: number): Military[] => {
    const sorted = [...others].sort((a, b) => a.seniorityIndex - b.seniorityIndex);
    sorted.splice(insertAtIndex, 0, target);
    return sorted.map((m, i) => ({ ...m, seniorityIndex: i }));
  };

  const handleAddMilitary = (data: MilitaryFormData) => {
    const newId = String(Date.now());
    const newMilitary: Military = {
      id: newId,
      name: data.name,
      rank: data.rank,
      seniorityIndex: 0, // will be set by applyInsert
      onVacation: data.onVacation,
      onMedicalLeave: data.onMedicalLeave,
      avatarUrl: data.avatarUrl || `https://picsum.photos/seed/${newId}/100/100`,
      nip: data.nip,
      email: data.email,
    };

    const finalList = applyInsert(militaries, newMilitary, data.insertAtIndex);
    DB.saveMilitaries(finalList);

    const username = data.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.');
    DB.upsertCredential({ militaryId: newId, username, passwordHash: btoa('naval@2024'), role: 'user' });

    setMilitaries(finalList);
    setShowAddModal(false);
  };

  const handleEditMilitary = (data: MilitaryFormData) => {
    if (!editingMilitary) return;
    const others = militaries.filter(m => m.id !== editingMilitary.id);
    const updated: Military = {
      ...editingMilitary,
      name: data.name,
      rank: data.rank,
      nip: data.nip,
      email: data.email,
      avatarUrl: data.avatarUrl || editingMilitary.avatarUrl,
      onVacation: data.onVacation,
      onMedicalLeave: data.onMedicalLeave,
      seniorityIndex: 0, // will be set by applyInsert
    };
    const finalList = applyInsert(others, updated, data.insertAtIndex);
    DB.saveMilitaries(finalList);
    setMilitaries(finalList);
    setEditingMilitary(null);
  };

  const handleUpdateHolidays = (h: Holiday[]) => { DB.saveHolidays(h); setHolidays(h); };
  const handleUpdateRecesses = (r: RecessPeriod[]) => { DB.saveRecesses(r); setRecesses(r); };
  const handleUpdateNationalHolidays = (n: NationalHoliday[]) => { DB.saveNationalHolidays(n); setNationalHolidays(n); };
  const handleUpdatePointers = (p: { black: number; red: number }) => { DB.savePointers(p); setPointers(p); };

  const handleUpdateBranch = (branch: 'marinha' | 'exercito' | 'aeronautica') => {
    if (confirm(`Isso irá resetar os postos para o padrão escolhido. Deseja continuar?`)) {
      const newSettings = { branch, ranks: DEFAULT_RANKS[branch] };
      setSettings(newSettings);
      DB.saveSettings(newSettings);
    }
  };

  const handleRemoveRank = (index: number) => {
    if (confirm('Tem certeza que deseja remover este posto? Os militares que já possuem este posto não serão afetados, mas ele não aparecerá mais nas opções.')) {
      const newRanks = [...settings.ranks];
      newRanks.splice(index, 1);
      const newSettings = { ...settings, ranks: newRanks };
      setSettings(newSettings);
      DB.saveSettings(newSettings);
    }
  };

  const handleAddRank = () => {
    if (!newRankVal.trim() || !newRankLab.trim()) return;
    const newRanks = [...settings.ranks, { value: newRankVal.trim().toUpperCase(), label: newRankLab.trim() }];
    const newSettings = { ...settings, ranks: newRanks };
    setSettings(newSettings);
    DB.saveSettings(newSettings);
    setNewRankVal('');
    setNewRankLab('');
  };

  const reorderMilitaries = (fromPos: number, toPos: number) => {
    if (fromPos === toPos) return;
    const sorted = [...militaries].sort((a, b) => a.seniorityIndex - b.seniorityIndex);
    const [item] = sorted.splice(fromPos, 1);
    sorted.splice(toPos, 0, item);
    const reindexed = sorted.map((m, i) => ({ ...m, seniorityIndex: i }));
    DB.saveMilitaries(reindexed);
    setMilitaries(reindexed);
  };

  // ── Hooks that must be declared before any early return ──────────────────

  // Recalculate roster whenever month/militaries/special days change
  useEffect(() => {
    if (!session) return;
    const start = startOfMonth(currentMonth);
    const end   = endOfMonth(currentMonth);
    const { roster: calculatedRoster } = DutyEngine.calculateRoster(
      start, end, militaries, allSpecialDays, pointers, roxaAssignments
    );
    setRoster(calculatedRoster);
  }, [currentMonth, militaries, allSpecialDays, roxaAssignments, pointers, session]);

  const currentRosterForToday = useMemo(() => {
    const today    = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const start = startOfMonth(today);
    const end   = tomorrow > endOfMonth(today) ? tomorrow : endOfMonth(today);
    return DutyEngine.calculateRoster(
      start, end, militaries, allSpecialDays, pointers, roxaAssignments
    ).roster;
  }, [militaries, allSpecialDays, pointers, roxaAssignments]);

  const nextDuty = useMemo(() => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    return currentRosterForToday.find(d => d.date === todayStr);
  }, [currentRosterForToday]);

  const tomorrowDuty = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return currentRosterForToday.find(d => d.date === format(tomorrow, 'yyyy-MM-dd'));
  }, [currentRosterForToday]);

  // ── Early return for unauthenticated state (after ALL hooks) ──────────────

  if (!session) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const getMilitaryById = (id: string) => militaries.find(m => m.id === id);

  return (
    <div className="min-h-screen bg-slate-50 flex font-['Montserrat']">
      {/* Sidebar */}
      <aside className="w-64 bg-[#00204E] text-white hidden md:flex flex-col fixed h-full shadow-2xl z-50">
        <div className="p-6 border-b border-navy-800 flex items-center gap-3">
          <div className="bg-yellow-400 p-2 rounded-lg">
            <Anchor size={24} className="text-[#00204E]" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">SGE</h1>
            <p className="text-[10px] text-yellow-400 font-semibold tracking-widest uppercase">Forças Armadas</p>
          </div>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-1 overflow-y-auto">
          {([
            { key: 'dashboard',   icon: <ShieldCheck size={18} />,  label: 'Dashboard'       },
            { key: 'escala',      icon: <CalendarIcon size={18} />, label: 'Escala Mensal'   },
            { key: 'militares',   icon: <Users size={18} />,        label: 'Militares'       },
            { key: 'calendario',  icon: <BookOpen size={18} />,     label: 'Calendário'      },
            { key: 'escala-roxa', icon: (
                <span className="relative">
                  <Flag size={18} />
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-purple-400" />
                </span>
              ), label: 'Escala Roxa' },
            { key: 'trocas', icon: (
                <span className="relative">
                  <ArrowLeftRight size={18} />
                  {pendingApprovalCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-yellow-400 flex items-center justify-center text-[9px] font-black text-slate-900">
                      {pendingApprovalCount}
                    </span>
                  )}
                </span>
              ), label: 'Trocas' },
            ...(session?.role === 'admin' ? [{ key: 'admin',       icon: <Settings size={18} />,     label: 'Administração'   }] : []),
          ] as const).map(item => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key as typeof activeTab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.key ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-navy-800">
          <div className="bg-navy-900 rounded-xl p-4 flex items-center gap-3 mb-4">
            <img src={currentUser.avatarUrl} alt="User" className="w-10 h-10 rounded-full border-2 border-yellow-400" />
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate">{currentUser.rank} {currentUser.name}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wide">Status: Ativo</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-red-300 text-sm font-semibold transition-colors py-2">
            <LogOut size={16} /> Sair do Sistema
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8">
        <ErrorBoundary>
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">
              {activeTab === 'dashboard'   ? 'Painel Operacional'    :
               activeTab === 'escala'      ? 'Calendário de Serviço' :
               activeTab === 'militares'   ? 'Grupamento Militar'    :
               activeTab === 'calendario'  ? 'Calendário de Eventos' :
               activeTab === 'escala-roxa' ? 'Escala Roxa'           :
               activeTab === 'trocas'      ? 'Trocas de Serviço'    : 'Administração'}
            </h2>
            <p className="text-slate-500 font-medium">OM: Comando da Força de Superfície</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button className="p-2 bg-white rounded-full shadow-sm border border-slate-200 text-slate-600 hover:bg-slate-50 relative transition-all active:scale-95">
                <Bell size={20} />
                <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
            </div>
            <div className="bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200 flex items-center gap-2">
               <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
               <span className="text-xs font-bold text-slate-600 uppercase">Sistema Online</span>
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <DashboardCard 
                title="Militar do Dia" 
                subtitle={format(new Date(), "dd 'de' MMMM", { locale: ptBR })}
                value={nextDuty ? `${getMilitaryById(nextDuty.assignedMilitaryId)?.rank} ${getMilitaryById(nextDuty.assignedMilitaryId)?.name}` : 'A definir'}
                icon={<ShieldCheck className="text-navy-900" />}
                colorClass="bg-white border-l-4 border-l-blue-600"
              />
              <DashboardCard 
                title="Militar de Amanhã" 
                subtitle={format(addMonths(new Date(), 0).setDate(new Date().getDate() + 1), "dd 'de' MMMM", { locale: ptBR })}
                value={tomorrowDuty ? `${getMilitaryById(tomorrowDuty.assignedMilitaryId)?.rank} ${getMilitaryById(tomorrowDuty.assignedMilitaryId)?.name}` : 'A definir'}
                icon={<CalendarIcon className="text-navy-900" />}
                colorClass="bg-white border-l-4 border-l-yellow-400"
              />
              <DashboardCard 
                title="Suas Escalas (Mês)" 
                value={roster.filter(d => d.assignedMilitaryId === currentUser.id).length.toString()}
                icon={<RefreshCw className="text-navy-900" />}
                colorClass="bg-white"
              />
              <DashboardCard 
                title="Feriados no Mês" 
                value={new Set(allSpecialDays.filter(h => h.date.startsWith(format(currentMonth, 'yyyy-MM'))).map(h => h.date)).size.toString()}
                icon={<Anchor className="text-navy-900" />}
                colorClass="bg-white"
              />
            </div>

            {/* Main Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Calendar Column */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <CalendarIcon size={20} className="text-blue-600" />
                    Vista do Mês
                  </h3>
                  <div className="flex items-center gap-2 bg-white p-1 rounded-lg shadow-sm border border-slate-200">
                    <button 
                      onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                      className="p-1.5 hover:bg-slate-100 rounded-md transition-colors"
                    >
                      <ChevronLeft size={20} className="text-slate-600" />
                    </button>
                    <span className="text-sm font-bold px-3 uppercase text-slate-700">
                      {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
                    </span>
                    <button 
                      onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                      className="p-1.5 hover:bg-slate-100 rounded-md transition-colors"
                    >
                      <ChevronRight size={20} className="text-slate-600" />
                    </button>
                  </div>
                </div>
                <Calendar currentMonth={currentMonth} roster={roster} militaries={militaries} />
              </div>

              {/* Side Info Column */}
              <div className="space-y-8">
                {/* Legenda */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-widest">Legenda de Cores</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xs">P</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Escala Preta</p>
                        <p className="text-xs text-slate-500">Dias úteis (Moderno p/ Antigo)</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-xs">V</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Escala Vermelha</p>
                        <p className="text-xs text-slate-500">FDS e Feriados (Antigo p/ Moderno)</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-white font-bold text-xs">R</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Escala Roxa</p>
                        <p className="text-xs text-slate-500">Recessos (Antigo p/ Moderno)</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Próximos Feriados */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Datas Marcantes</h3>
                    <Anchor size={16} className="text-navy-700" />
                  </div>
                  <div className="space-y-4">
                    {allSpecialDays
                      .filter(h => h.date >= format(new Date(), 'yyyy-MM-dd'))
                      .sort((a, b) => a.date.localeCompare(b.date))
                      .filter((v, i, a) => a.findIndex(t => t.date === v.date) === i)
                      .slice(0, 3)
                      .map(holiday => {
                        const parseLocal = (s: string) => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
                        return (
                          <div key={holiday.id} className="p-3 bg-slate-50 rounded-lg border-l-4 border-l-purple-500">
                            <p className="text-xs font-bold text-slate-500 uppercase">{format(parseLocal(holiday.date), 'dd MMM', { locale: ptBR })}</p>
                            <p className="text-sm font-bold text-slate-800 truncate">{holiday.name}</p>
                            {holiday.isBranchSpecific && <span className="text-[9px] bg-navy-100 text-navy-800 px-1 rounded font-bold">INST</span>}
                          </div>
                        );
                    })}
                  </div>
                </div>

                {/* Pedidos de Troca */}
                <div className="bg-[#00204E] rounded-xl shadow-sm p-6 text-white">
                  <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-yellow-400 flex items-center justify-between">
                    Trocas de Serviço
                    {pendingApprovalCount > 0 && (
                      <span className="bg-yellow-400 text-[#00204E] text-[10px] font-black px-2 py-0.5 rounded-full">
                        {pendingApprovalCount} pendente{pendingApprovalCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </h3>
                  {pendingApprovalCount > 0 ? (
                    <div className="py-3 text-center space-y-1 mb-4">
                      <p className="text-yellow-300 text-sm font-bold">
                        {pendingApprovalCount} proposta{pendingApprovalCount > 1 ? 's' : ''} aguardando sua resposta
                      </p>
                      <p className="text-xs text-slate-400">Acesse o menu Trocas para aceitar ou recusar</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-4 text-center space-y-2 opacity-60 mb-4">
                      <ArrowLeftRight size={28} />
                      <p className="text-xs font-medium">Nenhuma solicitação pendente</p>
                    </div>
                  )}
                  <button
                    onClick={() => setActiveTab('trocas')}
                    className="w-full bg-yellow-400 text-[#00204E] py-3 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-yellow-300 transition-colors"
                  >
                    Ver Quadro de Trocas
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'escala' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-3xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-extrabold text-slate-800 flex items-center gap-3">
                  <CalendarIcon size={24} className="text-blue-600" />
                  Seus Serviços — {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
                </h3>
                <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                  <button 
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="p-1.5 hover:bg-white rounded-md transition-colors shadow-sm"
                  >
                    <ChevronLeft size={16} className="text-slate-600" />
                  </button>
                  <button 
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="p-1.5 hover:bg-white rounded-md transition-colors shadow-sm"
                  >
                    <ChevronRight size={16} className="text-slate-600" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {roster.filter(d => d.assignedMilitaryId === currentUser?.id).length === 0 ? (
                  <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <ShieldCheck size={48} className="text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">Você não está escalado em nenhum serviço neste mês.</p>
                  </div>
                ) : (
                  roster.filter(d => d.assignedMilitaryId === currentUser?.id).map(d => {
                    const [y,m,day] = d.date.split('-').map(Number);
                    const dateObj = new Date(y, m-1, day);
                    const typeLabels: Record<DutyType, { label: string, cls: string }> = {
                      [DutyType.PRETA]: { label: 'Preta', cls: 'bg-slate-900 text-white' },
                      [DutyType.VERMELHA]: { label: 'Vermelha', cls: 'bg-red-600 text-white' },
                      [DutyType.ROXA]: { label: 'Roxa', cls: 'bg-purple-700 text-white' },
                    };
                    const { label, cls } = typeLabels[d.type];
                    return (
                      <div key={d.date} className="flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-5">
                          <div className="w-14 h-14 bg-slate-100 rounded-lg border border-slate-200 flex flex-col items-center justify-center">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{format(dateObj, 'MMM', { locale: ptBR })}</span>
                            <span className="text-xl font-extrabold text-slate-800 leading-none mt-0.5">{format(dateObj, 'dd')}</span>
                          </div>
                          <div>
                            <p className="text-base font-bold text-slate-800 capitalize">{format(dateObj, 'EEEE', { locale: ptBR })}</p>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">Serviço de 24 horas</p>
                          </div>
                        </div>
                        <span className={`text-xs font-bold px-4 py-2 rounded-lg shadow-sm ${cls}`}>
                          Escala {label}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'militares' && (() => {
          const sorted = [...militaries].sort((a, b) => a.seniorityIndex - b.seniorityIndex);
          return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="font-bold text-slate-800">Lista Geral de Antiguidade</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                    <GripVertical size={11} /> Arraste as linhas para reordenar a antiguidade
                  </p>
                </div>
                {session?.role === 'admin' && (
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors"
                  >
                    <Plus size={18} /> Incluir Militar
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                    <tr>
                      <th className="px-3 py-4 w-8"></th>
                      <th className="px-4 py-4">Ordem</th>
                      <th className="px-4 py-4">Graduação / Nome</th>
                      <th className="px-4 py-4">NIP / E-mail</th>
                      <th className="px-4 py-4">Situação</th>
                      {session?.role === 'admin' && <th className="px-4 py-4 text-right">Ações</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((m, idx) => {
                      const isDragging  = dragFromIdx === idx;
                      const isDragOver  = dragOverIdx === idx;
                      return (
                        <tr
                          key={m.id}
                          draggable={session?.role === 'admin'}
                          onDragStart={e => {
                            if (session?.role !== 'admin') return;
                            setDragFromIdx(idx);
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragOver={e => {
                            if (session?.role !== 'admin') return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (dragOverIdx !== idx) setDragOverIdx(idx);
                          }}
                          onDrop={e => {
                            if (session?.role !== 'admin') return;
                            e.preventDefault();
                            if (dragFromIdx !== null) reorderMilitaries(dragFromIdx, idx);
                            setDragFromIdx(null);
                            setDragOverIdx(null);
                          }}
                          onDragEnd={() => {
                            if (session?.role !== 'admin') return;
                            setDragFromIdx(null); setDragOverIdx(null);
                          }}
                          className={`border-b border-slate-100 transition-all ${
                            isDragging ? 'opacity-40 bg-slate-50' : 'hover:bg-slate-50'
                          } ${isDragOver && !isDragging ? 'border-t-2 border-t-blue-500' : ''}`}
                        >
                          {/* Drag handle */}
                          <td className={`px-3 py-4 ${session?.role === 'admin' ? 'cursor-grab active:cursor-grabbing' : ''}`}>
                            {session?.role === 'admin' && <GripVertical size={16} className="text-slate-300 hover:text-slate-500 transition-colors" />}
                          </td>
                          {/* Ordem */}
                          <td className="px-4 py-4">
                            <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                              {idx + 1}º
                            </span>
                          </td>
                          {/* Nome */}
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              {m.avatarUrl
                                ? <img src={m.avatarUrl} className="w-10 h-10 rounded-full object-cover bg-slate-200 border border-slate-200 flex-shrink-0" alt={m.name} />
                                : <div className="w-10 h-10 rounded-full bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-400 text-xs font-bold flex-shrink-0">{m.name[0]}</div>
                              }
                              <div>
                                <p className="text-sm font-bold text-slate-800">{m.rank} {m.name}</p>
                                <p className="text-[10px] text-slate-400">NIP: {m.nip || '—'}</p>
                              </div>
                            </div>
                          </td>
                          {/* NIP / Email */}
                          <td className="px-4 py-4">
                            <p className="text-xs font-mono text-slate-600">{m.nip || <span className="text-slate-300">—</span>}</p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[160px]">{m.email || '—'}</p>
                          </td>
                          {/* Situação */}
                          <td className="px-4 py-4">
                            {m.onVacation ? (
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-[10px] font-bold uppercase">Em Férias</span>
                            ) : m.onMedicalLeave ? (
                              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-[10px] font-bold uppercase">Dispensa Médica</span>
                            ) : (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-[10px] font-bold uppercase">Pronto p/ Serviço</span>
                            )}
                          </td>
                          {/* Ações */}
                          {session?.role === 'admin' && (
                            <td className="px-4 py-4 text-right">
                              <button
                                onClick={() => setEditingMilitary(m)}
                                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-blue-600 font-bold text-xs uppercase transition-colors border border-transparent hover:border-blue-200 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg"
                              >
                                <Pencil size={13} /> Editar
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          );
        })()}

        {activeTab === 'calendario' && (
          <CalendarManager
            holidays={holidays}
            recesses={recesses}
            nationalHolidays={nationalHolidays}
            onUpdateHolidays={handleUpdateHolidays}
            onUpdateRecesses={handleUpdateRecesses}
            onUpdateNationalHolidays={handleUpdateNationalHolidays}
            isReadOnly={session?.role !== 'admin'}
          />
        )}

        {activeTab === 'escala-roxa' && (
          <RoxaScale
            militaries={militaries}
            holidays={allSpecialDays}
            recesses={recesses}
            roxaAssignments={roxaAssignments}
            onUpdateAssignments={handleUpdateRoxaAssignments}
            isReadOnly={session?.role !== 'admin'}
          />
        )}

        {activeTab === 'trocas' && session && (
          <ExchangeBoard
            militaries={militaries}
            roster={exchangeRoster}
            currentUserId={session.militaryId}
            proposals={exchangeProposals}
            offers={exchangeOffers}
            agreements={exchangeAgreements}
            onSaveProposals={handleSaveProposals}
            onSaveOffers={handleSaveOffers}
            onSaveAgreements={handleSaveAgreements}
          />
        )}

        {activeTab === 'admin' && session?.role === 'admin' && (
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <RefreshCw size={20} className="text-blue-600" />
                  Ponteiros Atuais de Escala
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase">Próximo Escala Preta</p>
                      <p className="text-[10px] text-slate-400">Dias Úteis (Moderno para Antigo)</p>
                    </div>
                    <select 
                      value={pointers.black}
                      onChange={e => handleUpdatePointers({ ...pointers, black: Number(e.target.value) })}
                      className="bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm font-bold text-slate-700 outline-none w-full md:w-auto"
                    >
                      {[...militaries].sort((a, b) => b.seniorityIndex - a.seniorityIndex).map((m, i) => (
                        <option key={m.id} value={i}>{m.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase">Próximo Escala Vermelha</p>
                      <p className="text-[10px] text-slate-400">Finais de Semana e Feriados (Antigo para Moderno)</p>
                    </div>
                    <select 
                      value={pointers.red}
                      onChange={e => handleUpdatePointers({ ...pointers, red: Number(e.target.value) })}
                      className="bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm font-bold text-slate-700 outline-none w-full md:w-auto"
                    >
                      {[...militaries].sort((a, b) => a.seniorityIndex - b.seniorityIndex).map((m, i) => (
                        <option key={m.id} value={i}>{m.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full max-h-[600px]">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <ShieldCheck size={20} className="text-blue-600" />
                    Gestão de Postos e Graduações
                  </h3>
                </div>

                {/* Força Padrão */}
                <div className="mb-4 space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Carregar Padrão Institucional</label>
                  <select 
                    value={settings.branch}
                    onChange={e => handleUpdateBranch(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-sm font-bold text-slate-700 outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="marinha">Marinha do Brasil</option>
                    <option value="exercito">Exército Brasileiro</option>
                    <option value="aeronautica">Força Aérea Brasileira</option>
                  </select>
                </div>

                {/* Lista de Postos Atuais */}
                <div className="flex-1 overflow-y-auto min-h-0 space-y-2 mb-4 border border-slate-100 rounded-lg p-2 bg-slate-50/50">
                  {settings.ranks.map((r, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-white border border-slate-100 rounded shadow-sm">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{r.label}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{r.value}</p>
                      </div>
                      <button onClick={() => handleRemoveRank(i)} className="text-slate-300 hover:text-red-500 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Adicionar Novo Posto */}
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Adicionar Novo</label>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1">
                      <input 
                        type="text" 
                        value={newRankVal} 
                        onChange={e => setNewRankVal(e.target.value)} 
                        placeholder="Sigla (ex: 3SG)" 
                        className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs font-bold text-slate-700 outline-none uppercase" 
                      />
                    </div>
                    <div className="col-span-2">
                      <input 
                        type="text" 
                        value={newRankLab} 
                        onChange={e => setNewRankLab(e.target.value)} 
                        placeholder="Nome (ex: Terceiro-Sargento)" 
                        className="w-full border border-slate-200 px-3 py-2 rounded-lg text-xs text-slate-700 outline-none" 
                      />
                    </div>
                  </div>
                  <button onClick={handleAddRank} className="w-full py-2 bg-blue-600 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1 hover:bg-blue-700 transition-colors">
                    <Plus size={14} /> Inserir na Lista
                  </button>
                </div>
              </div>
           </div>
        )}
        </ErrorBoundary>
      </main>

      {/* Add Military Modal */}
      {showAddModal && (
        <MilitaryFormModal
          militaries={militaries}
          ranks={settings.ranks}
          onConfirm={handleAddMilitary}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {/* Edit Military Modal */}
      {editingMilitary && (
        <MilitaryFormModal
          militaries={militaries}
          military={editingMilitary}
          ranks={settings.ranks}
          onConfirm={handleEditMilitary}
          onClose={() => setEditingMilitary(null)}
        />
      )}


    </div>
  );
};

export default App;
