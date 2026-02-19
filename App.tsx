
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Anchor, 
  Calendar as CalendarIcon, 
  Users, 
  ShieldCheck, 
  Settings, 
  LogOut, 
  Menu, 
  Bell, 
  ChevronLeft, 
  ChevronRight,
  RefreshCw,
  Plus
} from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Military, Holiday, DutyDay, DutyType } from './types';
import { INITIAL_MILITARIES, INITIAL_HOLIDAYS } from './constants';
import { DutyEngine } from './services/dutyEngine';
import { DashboardCard } from './components/DashboardCard';
import { Calendar } from './components/Calendar';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'escala' | 'militares' | 'admin'>('dashboard');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [militaries, setMilitaries] = useState<Military[]>(INITIAL_MILITARIES);
  const [holidays, setHolidays] = useState<Holiday[]>(INITIAL_HOLIDAYS);
  const [roster, setRoster] = useState<DutyDay[]>([]);
  
  // Simulation of a logged in user (Sargento Santos)
  const currentUser = militaries[1];

  // Calculate roster for the current month
  useEffect(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const { roster: calculatedRoster } = DutyEngine.calculateRoster(
      start, 
      end, 
      militaries, 
      holidays, 
      { black: 0, red: 0 }
    );
    setRoster(calculatedRoster);
  }, [currentMonth, militaries, holidays]);

  const nextDuty = useMemo(() => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    return roster.find(d => d.date === todayStr);
  }, [roster]);

  const tomorrowDuty = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = format(tomorrow, 'yyyy-MM-dd');
    return roster.find(d => d.date === tomorrowStr);
  }, [roster]);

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
            <h1 className="font-bold text-lg leading-tight">SGE-MB</h1>
            <p className="text-[10px] text-yellow-400 font-semibold tracking-widest uppercase">Marinha do Brasil</p>
          </div>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <ShieldCheck size={18} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('escala')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'escala' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <CalendarIcon size={18} /> Escala Mensal
          </button>
          <button 
            onClick={() => setActiveTab('militares')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'militares' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Users size={18} /> Militares
          </button>
          <button 
            onClick={() => setActiveTab('admin')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'admin' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Settings size={18} /> Administração
          </button>
        </nav>

        <div className="p-4 border-t border-navy-800">
          <div className="bg-navy-900 rounded-xl p-4 flex items-center gap-3 mb-4">
            <img src={currentUser.avatarUrl} alt="User" className="w-10 h-10 rounded-full border-2 border-yellow-400" />
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate">{currentUser.rank} {currentUser.name}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wide">Status: Ativo</p>
            </div>
          </div>
          <button className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-red-300 text-sm font-semibold transition-colors py-2">
            <LogOut size={16} /> Sair do Sistema
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">
              {activeTab === 'dashboard' ? 'Painel Operacional' : 
               activeTab === 'escala' ? 'Calendário de Serviço' : 
               activeTab === 'militares' ? 'Grupamento Militar' : 'Administração'}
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
                value={holidays.filter(h => h.date.includes(format(currentMonth, 'yyyy-MM'))).length.toString()}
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
                      <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-xs">P</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Escala Preta</p>
                        <p className="text-xs text-slate-500">Dias úteis (Moderno p/ Antigo)</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center text-white font-bold text-xs">V</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Escala Vermelha</p>
                        <p className="text-xs text-slate-500">FDS (Antigo p/ Moderno)</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-700 flex items-center justify-center text-white font-bold text-xs">R</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Escala Roxa</p>
                        <p className="text-xs text-slate-500">Feriados (Antigo p/ Moderno)</p>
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
                    {holidays.slice(0, 3).map(holiday => (
                      <div key={holiday.id} className="p-3 bg-slate-50 rounded-lg border-l-4 border-l-purple-500">
                        <p className="text-xs font-bold text-slate-500 uppercase">{format(new Date(holiday.date), 'dd MMM', { locale: ptBR })}</p>
                        <p className="text-sm font-bold text-slate-800 truncate">{holiday.name}</p>
                        {holiday.isNavySpecific && <span className="text-[9px] bg-navy-100 text-navy-800 px-1 rounded font-bold">MARINHA</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pedidos de Troca */}
                <div className="bg-[#00204E] rounded-xl shadow-sm p-6 text-white">
                  <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-yellow-400">Trocas Solicitadas</h3>
                  <div className="flex flex-col items-center justify-center py-6 text-center space-y-3 opacity-60">
                    <RefreshCw size={32} />
                    <p className="text-xs font-medium">Nenhuma solicitação de troca pendente para você.</p>
                  </div>
                  <button className="w-full bg-yellow-400 text-[#00204E] py-3 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-yellow-300 transition-colors">
                    Solicitar Nova Troca
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'militares' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                  <h3 className="font-bold text-slate-800">Lista Geral de Antiguidade</h3>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors">
                    <Plus size={18} /> Incluir Militar
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Ordem</th>
                        <th className="px-6 py-4">Graduação / Nome</th>
                        <th className="px-6 py-4">Situação</th>
                        <th className="px-6 py-4 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {militaries.map((m, idx) => (
                        <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                              {idx + 1}º
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img src={m.avatarUrl} className="w-10 h-10 rounded-full bg-slate-200 border border-slate-200" alt={m.name} />
                              <div>
                                <p className="text-sm font-bold text-slate-800">{m.rank} {m.name}</p>
                                <p className="text-[10px] text-slate-400">ID: MB-{m.id}02{idx}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {m.onVacation ? (
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-[10px] font-bold uppercase">Em Férias</span>
                            ) : m.onMedicalLeave ? (
                              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-[10px] font-bold uppercase">Dispensa Médica</span>
                            ) : (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-[10px] font-bold uppercase">Pronto p/ Serviço</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                             <button className="text-slate-400 hover:text-blue-600 font-bold text-xs uppercase transition-colors">Detalhes</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'admin' && (
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <RefreshCw size={20} className="text-blue-600" />
                  Ponteiros Atuais de Escala
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase">Próximo Escala Preta</p>
                      <p className="text-sm font-bold text-navy-900">{getMilitaryById(militaries[militaries.length-1].id)?.name}</p>
                    </div>
                    <button className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-50">Alterar</button>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase">Próximo Escala Vermelha</p>
                      <p className="text-sm font-bold text-navy-900">{getMilitaryById(militaries[0].id)?.name}</p>
                    </div>
                    <button className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-50">Alterar</button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <RefreshCw size={20} className="text-blue-600" />
                    Gestão de Feriados
                  </h3>
                  <button className="bg-navy-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
                    <Plus size={14} /> Novo
                  </button>
                </div>
                <div className="space-y-2">
                  {holidays.map(h => (
                    <div key={h.id} className="flex items-center justify-between p-3 border-b border-slate-100 last:border-0">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{h.name}</p>
                        <p className="text-xs text-slate-500">{format(new Date(h.date), 'dd/MM/yyyy')}</p>
                      </div>
                      {h.isNavySpecific && <span className="text-[8px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tighter">NAVY</span>}
                    </div>
                  ))}
                </div>
              </div>
           </div>
        )}
      </main>

      {/* Footer / Credits */}
      <footer className="fixed bottom-0 right-0 p-4 pointer-events-none">
        <div className="bg-white/80 backdrop-blur shadow-sm px-4 py-2 rounded-full border border-slate-200 flex items-center gap-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Powered by NavalOps Core v2.5</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
