
import React from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, startOfWeek, endOfWeek, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DutyDay, DutyType, Military } from '../types';

interface CalendarProps {
  currentMonth: Date;
  roster: DutyDay[];
  militaries: Military[];
}

export const Calendar: React.FC<CalendarProps> = ({ currentMonth, roster, militaries }) => {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getDutyForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return roster.find(d => d.date === dateStr);
  };

  const getMilitaryName = (id: string) => {
    return militaries.find(m => m.id === id)?.name || 'Ninguém';
  };

  const getTypeStyles = (type?: DutyType) => {
    switch (type) {
      case DutyType.PRETA: return 'bg-slate-900 text-white';
      case DutyType.VERMELHA: return 'bg-red-600 text-white';
      case DutyType.ROXA: return 'bg-purple-700 text-white';
      default: return 'bg-white text-slate-400';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'].map(day => (
          <div key={day} className="py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 grid-rows-5">
        {days.map((day, idx) => {
          const duty = getDutyForDay(day);
          const isCurrentMonth = isSameMonth(day, monthStart);
          
          return (
            <div 
              key={idx} 
              className={`min-h-[100px] border-r border-b border-slate-100 p-2 transition-colors ${!isCurrentMonth ? 'bg-slate-50/50' : ''}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`text-sm font-semibold ${isToday(day) ? 'bg-blue-600 text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-slate-600'}`}>
                  {format(day, 'd')}
                </span>
                {duty && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${getTypeStyles(duty.type)}`}>
                    {duty.type.charAt(0)}
                  </span>
                )}
              </div>
              
              {duty && (
                <div className="mt-1">
                  <p className="text-[11px] font-medium text-slate-800 truncate">
                    {getMilitaryName(duty.assignedMilitaryId)}
                  </p>
                  <div className="w-full h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                    <div 
                      className={`h-full ${duty.type === DutyType.PRETA ? 'bg-slate-900' : duty.type === DutyType.VERMELHA ? 'bg-red-500' : 'bg-purple-500'}`} 
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
