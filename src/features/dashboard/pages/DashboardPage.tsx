import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  FileText, 
  TrendingUp
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import axiosClient from '../../../api/axiosClient';

export const DashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      setIsLoading(true);
      const res = await axiosClient.get('/dashboard/metrics');
      setMetrics(res.data);
    } catch (err) {
      console.error('Error fetching dashboard metrics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  if (isLoading || !metrics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <div className="w-10 h-10 rounded-full border-2 border-primary-indigo border-t-transparent animate-spin mb-4"></div>
        <span className="text-sm font-semibold uppercase tracking-wider">Cargando Métricas...</span>
      </div>
    );
  }

  const stats = [
    { label: 'Tasa de Asistencia Hoy', value: `${metrics.attendanceRate}%`, change: 'Hoy', isPositive: true, icon: CheckCircle2, color: 'text-success-mint bg-success-mint/10' },
    { label: 'Llegadas Tardías', value: String(metrics.lateToday), change: 'Hoy', isPositive: false, icon: Clock, color: 'text-warning-amber bg-warning-amber/10' },
    { label: 'Ausencias Faltas', value: String(metrics.absentToday), change: 'Hoy', isPositive: false, icon: XCircle, color: 'text-danger-rose bg-danger-rose/10' },
    { label: 'Justificaciones Pendientes', value: String(metrics.pendingJustifications), change: 'Pendientes', isNeutral: true, icon: FileText, color: 'text-indigo-400 bg-indigo-500/10' },
  ];

  // Re-map department stats for Recharts
  const chartData = metrics.departmentStats.map((stat: any) => ({
    area: stat.area,
    Puntual: stat.punctual,
    Tardanza: stat.late,
    Falta: stat.absent
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome message */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Panel ControlPro</h1>
          <p className="text-sm text-slate-400">Resumen y métricas de control de asistencia de hoy.</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs text-slate-300">
          <TrendingUp className="w-4 h-4 text-success-mint" />
          <span>Colaboradores Activos: <strong className="text-white">{metrics.totalEmployees}</strong></span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass-panel p-6 rounded-2xl relative overflow-hidden transition-all hover:translate-y-[-2px] duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold bg-slate-800/80 text-slate-400 px-2.5 py-1 rounded-full border border-slate-700/50">
                  {stat.change}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
              <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Center Charts and Feed Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Analytics Chart */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2">
          <h3 className="text-base font-bold text-white mb-4">Puntualidad por Departamento</h3>
          {chartData.length === 0 ? (
            <div className="h-80 w-full flex items-center justify-center text-xs text-slate-500">
              No hay departamentos o personal registrado para graficar hoy.
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="area" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '12px' }}
                    labelStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="Puntual" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Tardanza" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Falta" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Live Feed List */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base font-bold text-white">Actividad en Tiempo Real</h3>
            <span className="w-2.5 h-2.5 bg-danger-rose rounded-full animate-pulse"></span>
          </div>

          {metrics.liveFeed.length === 0 ? (
            <div className="text-xs text-slate-500 text-center py-12">
              Sin actividad registrada el día de hoy.
            </div>
          ) : (
            <div className="space-y-4">
              {metrics.liveFeed.map((feed: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/40 transition-all border border-transparent hover:border-slate-800/60">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs border border-slate-700 text-slate-300">
                      {feed.name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">{feed.name}</h4>
                      <p className="text-[10px] text-slate-500">{feed.area} • {feed.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-400 block mb-1">{feed.time}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      feed.status === 'PUNCTUAL' 
                        ? 'bg-success-mint/10 text-success-mint border border-success-mint/20' 
                        : feed.status === 'LATE'
                        ? 'bg-warning-amber/10 text-warning-amber border border-warning-amber/20'
                        : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {feed.status === 'LATE' ? `Tardanza (+${feed.minutesLate}m)` : feed.status === 'PUNCTUAL' ? 'Puntual' : 'Justificado'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
