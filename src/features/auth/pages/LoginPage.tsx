import React, { useState } from 'react';
import { Lock, Mail, Building, ArrowRight, Globe } from 'lucide-react';
import axiosClient from '../../../api/axiosClient';

interface LoginPageProps {
  onLoginSuccess: (role: string, email: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isRegistering, setIsRegistering] = useState(false);

  // Login States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register States
  const [companyName, setCompanyName] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await axiosClient.post('/auth/login', { email, password });
      const { token, role, email: resEmail, tenantId, tenantName, subdomain } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      localStorage.setItem('email', resEmail);
      localStorage.setItem('tenantId', tenantId);
      localStorage.setItem('tenantName', tenantName || '');
      localStorage.setItem('subdomain', subdomain || '');

      onLoginSuccess(role, resEmail);
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await axiosClient.post('/auth/register-tenant', {
        companyName,
        subdomain,
        email: regEmail,
        password: regPassword
      });

      setSuccess(response.data.message || 'Empresa registrada con éxito.');
      
      // Auto-fill login fields with the newly created admin account
      setEmail(regEmail);
      setPassword(regPassword);

      // Clean registration form
      setCompanyName('');
      setSubdomain('');
      setRegEmail('');
      setRegPassword('');

      // Redirect to login after 2.5 seconds
      setTimeout(() => {
        setIsRegistering(false);
        setSuccess('');
      }, 2500);

    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Error al registrar la empresa. Intente de nuevo más tarde.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-radial from-slate-900 via-[#0B0F19] to-[#05070B] px-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-indigo/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-success-mint/5 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Brand Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary-indigo flex items-center justify-center shadow-lg shadow-primary-indigo/35 mb-3 transition-transform hover:scale-105 duration-300">
            <Building className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Control<span className="text-primary-indigo">Pro</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">SaaS de Control de Asistencia y Personal</p>
        </div>

        {/* Form Panel */}
        <div className="glass-panel p-8 rounded-2xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-indigo via-[#6366F1] to-success-mint"></div>
          
          {!isRegistering ? (
            <>
              <h2 className="text-xl font-bold text-white mb-6">Iniciar Sesión</h2>
              
              {error && (
                <div className="mb-4 p-3 bg-danger-rose/10 border border-danger-rose/25 text-danger-rose text-xs rounded-lg">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-success-mint/10 border border-success-mint/25 text-success-mint text-xs rounded-lg">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Correo Electrónico
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ejemplo@empresa.com"
                      required
                      className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-indigo/50 focus:border-primary-indigo transition-all duration-200"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Prueba con: <strong className="text-slate-400">admin@miempresa.com</strong> o <strong className="text-slate-400">empleado@miempresa.com</strong>
                  </span>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Contraseña
                    </label>
                    <a href="#forgot" className="text-xs text-primary-indigo hover:underline">
                      ¿La olvidaste?
                    </a>
                  </div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-indigo/50 focus:border-primary-indigo transition-all duration-200"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary-indigo hover:bg-opacity-90 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all hover:gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-indigo/25 mt-2"
                >
                  {isLoading ? 'Ingresando...' : (
                    <>
                      Ingresar a ControlPro
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-white mb-6">Registrar Empresa</h2>
              
              {error && (
                <div className="mb-4 p-3 bg-danger-rose/10 border border-danger-rose/25 text-danger-rose text-xs rounded-lg">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-success-mint/10 border border-success-mint/25 text-success-mint text-xs rounded-lg">
                  {success}
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Nombre de la Empresa
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Building className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Mi Empresa S.A.C."
                      required
                      className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-indigo/50 focus:border-primary-indigo transition-all duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Subdominio
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Globe className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={subdomain}
                      onChange={(e) => setSubdomain(e.target.value)}
                      placeholder="miempresa"
                      required
                      className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-indigo/50 focus:border-primary-indigo transition-all duration-200"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Acceso: <strong className="text-slate-400">{subdomain || 'subdominio'}.controlpro.app</strong>
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Correo del Administrador
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="admin@miempresa.com"
                      required
                      className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-indigo/50 focus:border-primary-indigo transition-all duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Contraseña
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      required
                      minLength={6}
                      className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-indigo/50 focus:border-primary-indigo transition-all duration-200"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary-indigo hover:bg-opacity-90 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all hover:gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-indigo/25 mt-4"
                >
                  {isLoading ? 'Registrando...' : (
                    <>
                      Registrar Empresa
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="text-center mt-6">
          {!isRegistering ? (
            <p className="text-xs text-slate-500">
              ¿Tu empresa no tiene cuenta?{' '}
              <button
                onClick={() => {
                  setIsRegistering(true);
                  setError('');
                  setSuccess('');
                }}
                className="text-primary-indigo hover:underline font-semibold bg-transparent border-none cursor-pointer p-0"
              >
                Registrar Empresa
              </button>
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              ¿Ya tienes una cuenta?{' '}
              <button
                onClick={() => {
                  setIsRegistering(false);
                  setError('');
                  setSuccess('');
                }}
                className="text-primary-indigo hover:underline font-semibold bg-transparent border-none cursor-pointer p-0"
              >
                Iniciar Sesión
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
