
import React from 'react';

interface DashboardCardProps {
  title: string;
  subtitle?: string;
  value: string | React.ReactNode;
  icon?: React.ReactNode;
  colorClass?: string;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({ title, subtitle, value, icon, colorClass = "bg-white" }) => {
  return (
    <div className={`${colorClass} rounded-xl shadow-sm border border-slate-200 p-6 flex items-start justify-between`}>
      <div>
        <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">{title}</h3>
        <div className="mt-2 flex flex-col">
          <span className="text-2xl font-bold text-slate-900">{value}</span>
          {subtitle && <span className="text-xs text-slate-400 mt-1">{subtitle}</span>}
        </div>
      </div>
      <div className="p-3 bg-slate-50 rounded-lg text-navy-900">
        {icon}
      </div>
    </div>
  );
};
