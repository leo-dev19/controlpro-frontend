import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  FileText, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingUp,
  MapPin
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

export const DashboardPage: React.FC = () => {
  // Mock Data for MVP demonstration
  const stats = [
    { label: 'Tasa de Asistencia Hoy', value: '94.2%', change: '+2.1%', isPositive: true, icon: CheckCircle2, color: 'text-success-mint bg-success-mint/10' },
    { label: 'Llegadas Tardías', value: '4', change: '-25%', isPositive: true, icon: Clock, color: 'text-warning-amber bg-warning-amber/10' },
    { label: 'Ausencias Faltas', value: '2', change: '+50%', isPositive: false, icon: XCircle, color: 'text-danger-rose bg-danger-rose/10' },
    { label: 'Justificaciones Pendientes', value: '3', change: 'En espera', isNeutral: true, icon: FileText, color: 'text-indigo-400 bg-indigo-500/10' },
  ];

  const chartData = [
    { area: 'Sistemas', Puntual: 15, Tardanza: 1, Falta: 0 },
    { area: 'Ventas', Puntual: 24, Tardanza: 3, Falta: 1 },
    { area: 'Finanzas', Puntual: 8, Tardanza: 0, Falta: 0 },
    { area: 'RRHH', Puntual: 5, Tardanza: 0, Falta: 1 },
    { area: 'Operaciones', Puntual: 32, Tardanza: 5, Falta: 2 },
  ];

  const liveFeeds = [
    { name: 'Diana Prince', area: 'Finanzas', type: 'Salida', time: '17:01:22', status: 'PUNCTUAL' },
    { name: 'Bruce Wayne', area: 'Sistemas', type: 'Entrada', time: '08:08:45', status: 'LATE', minutesLate: 8 },
    { name: 'Clark Kent', area: 'Ventas', type: 'Entrada', time: '07:54:12', status: 'PUNCTUAL' },
    { name: 'Barry Allen', area: 'Operaciones', type: 'Entrada', time: '07:42:30', status: 'PUNCTUAL' },
    { name: 'Arthur Curry', area: 'Operaciones', type: 'Falta', time: '--:--', status: 'ABSENT' },
  ];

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
          <span>Fichajes activos: <strong className="text-white">82 empleados</strong></span>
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
                {stat.isNeutral ? (
                  <span className="text-[10px] font-semibold bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full border border-slate-700/50">
                    {stat.change}
                  </span>
                ) : (
                  <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-0.5 border ${
                    stat.isPositive 
                      ? 'bg-success-mint/10 border-success-mint/20 text-success-mint' 
                      : 'bg-danger-rose/10 border-danger-rose/20 text-danger-rose'
                  }`}>
                    {stat.isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {stat.change}
                  </span>
                )}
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
        </div>

        {/* Live Feed List */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base font-bold text-white">Actividad en Tiempo Real</h3>
            <span className="w-2.5 h-2.5 bg-danger-rose rounded-full animate-pulse"></span>
          </div>

          <div className="space-y-4">
            {liveFeeds.map((feed, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/40 transition-all border border-transparent hover:border-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs border border-slate-700">
                    {feed.name.split(' ').map(n => n[0]).join('')}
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
                      : 'bg-danger-rose/10 text-danger-rose border border-danger-rose/20'
                  }`}>
                    {feed.status === 'LATE' ? `Tardanza (+${feed.minutesLate}m)` : feed.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Basic Mock Table */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-base font-bold text-white">Resumen General de Empleados</h3>
            <p className="text-xs text-slate-400 mt-0.5">Control rápido del personal de asistencia.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="pb-3">Nombre</th>
                <th className="pb-3">DNI / ID</th>
                <th className="pb-3">Cargo</th>
                <th className="pb-3">Área</th>
                <th className="pb-3">Estado Laboral</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/55">
              {[
                { name: 'Diana Prince', doc: '74239801', pos: 'Jefa de Finanzas', area: 'Finanzas', status: 'ACTIVE' },
                { name: 'Bruce Wayne', doc: '43920192', pos: 'Ingeniero DevOps', area: 'Sistemas', status: 'ACTIVE' },
                { name: 'Clark Kent', doc: '73920182', pos: 'Redactor Senior', area: 'Ventas', status: 'ACTIVE' },
                { name: 'Barry Allen', doc: '43920183', pos: 'Analista de Operaciones', area: 'Operaciones', status: 'ACTIVE' },
                { name: 'Arthur Curry', doc: '73928192', pos: 'Operador Logístico', area: 'Operaciones', status: 'ACTIVE' },
                { name: 'Hal Jordan', doc: '48201920', pos: 'Supervisor General', area: 'Operaciones', status: 'INACTIVE' },
              ].map((emp, i) => (
                <tr key={i} className="hover:bg-slate-800/20 transition-all">
                  <td className="py-3.5 font-medium text-slate-200">{emp.name}</td>
                  <td className="py-3.5 text-slate-400 font-mono text-xs">{emp.doc}</td>
                  <td className="py-3.5 text-slate-300">{emp.pos}</td>
                  <td className="py-3.5 text-slate-400">{emp.area}</td>
                  <td className="py-3.5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      emp.status === 'ACTIVE' 
                        ? 'bg-success-mint/10 border-success-mint/20 text-success-mint' 
                        : 'bg-slate-800 border-slate-700 text-slate-500'
                    }`}>
                      {emp.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
