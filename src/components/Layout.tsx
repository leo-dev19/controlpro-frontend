import React, { useState } from 'react';
import { 
  Building2, 
  Users, 
  Clock, 
  Calendar, 
  AlertCircle, 
  LogOut, 
  User as UserIcon,
  Bell,
  Menu,
  Shield,
  X
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  userRole: string;
  userEmail: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  userRole,
  userEmail,
  activeTab,
  setActiveTab,
  onLogout
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isAdmin = userRole === 'ADMIN_EMPRESA';

  const menuItems = isAdmin 
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: Calendar },
        { id: 'employees', label: 'Personal', icon: Users },
        { id: 'schedules', label: 'Horarios', icon: Clock },
        { id: 'incidents', label: 'Justificaciones', icon: AlertCircle },
      ]
    : [
        { id: 'punch', label: 'Fichar Asistencia', icon: Clock },
        { id: 'history', label: 'Mi Historial', icon: Calendar },
      ];

  const tenantName = localStorage.getItem('tenantName') || 'Empresa Demo';
  const subdomain = localStorage.getItem('subdomain') || 'miempresa';

  return (
    <div className="min-h-screen flex bg-[#0B0F19] text-white">
      {/* Mobile Drawer (Overlay and Menu) */}
      <div className={`md:hidden fixed inset-0 z-50 transition-all duration-300 ${
        isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}>
        {/* Backdrop overlay */}
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          className="absolute inset-0 bg-black/65 backdrop-blur-sm transition-opacity"
        />
        
        {/* Drawer container */}
        <aside className={`absolute inset-y-0 left-0 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transform transition-transform duration-300 ease-in-out shadow-2xl ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div>
            {/* Drawer Logo and Close button */}
            <div className="p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary-indigo flex items-center justify-center shadow-md shadow-primary-indigo/25">
                  <Building2 className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <span className="font-extrabold text-base tracking-tight">
                    Control<span className="text-primary-indigo">Pro</span>
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation links */}
            <nav className="p-4 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-primary-indigo/15 text-white border-l-4 border-primary-indigo shadow-inner shadow-primary-indigo/5' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-primary-indigo' : 'text-slate-400'}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Profile Info */}
          <div className="p-4 border-t border-slate-800 space-y-4">
            {isAdmin && (
              <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/30">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium mb-1 font-sans">
                  <span>Plan: <strong className="text-slate-200">PREMIUM</strong></span>
                  <span className="text-primary-indigo font-semibold">84%</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-primary-indigo to-[#6366F1] h-full rounded-full" style={{ width: '84%' }}></div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                  <UserIcon className="w-4 h-4 text-slate-300" />
                </div>
                <div className="w-28">
                  <p className="text-xs font-semibold truncate text-slate-200">{userEmail.split('@')[0]}</p>
                  <p className="text-[9px] uppercase font-bold text-success-mint tracking-wider truncate">
                    {userRole.replace('_', ' ')}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onLogout();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-danger-rose hover:bg-slate-800 transition-all cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Sidebar Desktop */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between hidden md:flex">
        <div>
          {/* Logo */}
          <div className="p-6 flex items-center gap-3 border-b border-slate-800">
            <div className="w-9 h-9 rounded-lg bg-primary-indigo flex items-center justify-center shadow-md shadow-primary-indigo/25">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight">
                Control<span className="text-primary-indigo">Pro</span>
              </span>
              <span className="text-[10px] text-slate-500 block -mt-1 font-mono uppercase tracking-wider" title={tenantName}>
                Tenant: {subdomain}
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-primary-indigo/15 text-white border-l-4 border-primary-indigo shadow-inner shadow-primary-indigo/5' 
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary-indigo' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile / Plan info */}
        <div className="p-4 border-t border-slate-800 space-y-4">
          {isAdmin && (
            <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/30">
              <div className="flex justify-between items-center text-[11px] text-slate-400 font-medium mb-1.5">
                <span>Plan Activo: <strong className="text-slate-200">PREMIUM</strong></span>
                <span className="text-primary-indigo font-semibold">84%</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-primary-indigo to-[#6366F1] h-full rounded-full" style={{ width: '84%' }}></div>
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">84 de 100 empleados asignados</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                <UserIcon className="w-4 h-4 text-slate-300" />
              </div>
              <div className="w-32">
                <p className="text-xs font-semibold truncate text-slate-200">{userEmail.split('@')[0]}</p>
                <div className="flex items-center gap-1">
                  <Shield className="w-2.5 h-2.5 text-success-mint" />
                  <p className="text-[9px] uppercase font-bold text-success-mint tracking-wider truncate">
                    {userRole.replace('_', ' ')}
                  </p>
                </div>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-danger-rose hover:bg-slate-800 transition-all cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Body Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800/60 bg-slate-900/40 backdrop-blur-md flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-1.5 rounded hover:bg-slate-800 text-slate-400 cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-sm font-semibold text-slate-300 capitalize">
              {activeTab === 'dashboard' ? 'Panel de Métricas' : activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-400 hidden sm:block">
              Servidor UTC: <span className="font-mono text-slate-200">{new Date().toISOString().substring(0, 10)}</span>
            </div>
            <button className="p-2 rounded-xl bg-slate-800/40 border border-slate-700/30 text-slate-400 hover:text-white transition-all relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-danger-rose rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#0B0F19]">
          {children}
        </main>
      </div>
    </div>
  );
};
