import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, Navigation, AlertCircle, AlertTriangle } from 'lucide-react';
import axiosClient from '../../../api/axiosClient';

export const PunchPage: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsError, setGpsError] = useState('');
  const [punchState, setPunchState] = useState<'IDLE' | 'PUNCHING' | 'SUCCESS_IN' | 'SUCCESS_OUT' | 'ERROR'>('IDLE');
  const [punchMessage, setPunchMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  // Real data state
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSchedule, setHasSchedule] = useState<boolean | null>(null);
  const [scheduleDetails, setScheduleDetails] = useState<any>(null);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Request GPS location
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Geolocation error:', error);
          setGpsError('Permiso de GPS denegado. Se registrará con coordenadas 0.0.');
        }
      );
    } else {
      setGpsError('Geolocalización no soportada por el navegador.');
    }
  }, []);

  const fetchTodayAttendance = async (showLoader = false) => {
    try {
      if (showLoader) setIsLoading(true);
      const res = await axiosClient.get('/attendance/today');
      setTodayAttendance(res.data);
    } catch (err) {
      console.error("Error al obtener asistencia de hoy", err);
    } finally {
      if (showLoader) setIsLoading(false);
    }
  };

  const fetchMySchedule = async (showLoader = false) => {
    try {
      if (showLoader) setIsLoading(true);
      const res = await axiosClient.get('/schedules/my-schedule');
      if (res.status === 204 || !res.data) {
        setHasSchedule(false);
      } else {
        setHasSchedule(true);
        setScheduleDetails(res.data);
      }
    } catch (err) {
      console.error("Error al obtener el horario del empleado", err);
      setHasSchedule(false);
    } finally {
      if (showLoader) setIsLoading(false);
    }
  };

  const fetchInitialData = async () => {
    setIsLoading(true);
    await Promise.all([
      fetchTodayAttendance(false),
      fetchMySchedule(false)
    ]);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handlePunch = async () => {
    setPunchState('PUNCHING');
    setPunchMessage('');
    setErrorMessage('');

    try {
      const payload = {
        latitude: gpsCoords ? gpsCoords.lat : 0.0,
        longitude: gpsCoords ? gpsCoords.lng : 0.0
      };

      const res = await axiosClient.post('/attendance/punch', payload);
      const data = res.data;

      if (data.punchType === 'CHECK_IN') {
        setPunchState('SUCCESS_IN');
      } else {
        setPunchState('SUCCESS_OUT');
      }
      setPunchMessage(data.message);

      // Refresh today's attendance details after animation
      setTimeout(() => {
        setPunchState('IDLE');
        fetchTodayAttendance();
      }, 3500);

    } catch (err: any) {
      console.error("Error en marcación", err);
      setPunchState('ERROR');
      const apiErrorMsg = err.response?.data?.message || 'Error al registrar marcación. Por favor intente nuevamente.';
      setErrorMessage(apiErrorMsg);

      setTimeout(() => {
        setPunchState('IDLE');
      }, 5000);
    }
  };

  const formatTime = (isoString: string) => {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  // Compute what button to show
  const hasCheckedIn = !!todayAttendance?.checkIn;
  const hasCheckedOut = !!todayAttendance?.checkOut;

  // Build punches list
  const punchesList = [];
  if (todayAttendance?.checkIn) {
    punchesList.push({
      type: 'ENTRADA',
      time: formatTime(todayAttendance.checkIn),
      status: todayAttendance.status,
      minutesLate: todayAttendance.minutesLate
    });
  }
  if (todayAttendance?.checkOut) {
    punchesList.push({
      type: 'SALIDA',
      time: formatTime(todayAttendance.checkOut),
      status: 'PUNCTUAL',
      minutesLate: 0
    });
  }

  return (
    <div className="max-w-md mx-auto space-y-8 py-4 animate-fade-in">
      {/* Welcome Title */}
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">Reloj Marcador</h1>
        <p className="text-sm text-slate-400 mt-1">Registra tu entrada y salida del día laboral.</p>
      </div>

      {/* Warning Banner when schedule is missing */}
      {hasSchedule === false && (
        <div className="glass-panel border-warning-amber/30 bg-warning-amber/5 p-4 rounded-xl flex items-start gap-3 animate-pulse">
          <AlertCircle className="w-5 h-5 text-warning-amber shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-warning-amber uppercase tracking-wider">Atención: Sin Horario Asignado</h4>
            <p className="text-xs text-slate-300 mt-1">No tienes una plantilla de horario activa vinculada a tu cuenta para el día de hoy. Ponte en contacto con el área de RRHH o tu administrador para habilitar tu registro.</p>
          </div>
        </div>
      )}

      {/* Clock Panel */}
      <div className="glass-panel p-8 rounded-2xl flex flex-col items-center justify-center text-center shadow-xl relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary-indigo to-success-mint"></div>
        
        {/* Analog Circle Representation */}
        <div className="w-48 h-48 rounded-full border border-slate-700/50 flex items-center justify-center relative bg-slate-900/30 mb-6">
          <Clock className="w-8 h-8 text-primary-indigo absolute top-6" />
          <div className="flex flex-col items-center justify-center">
            <span className="text-3xl font-extrabold font-mono tracking-tight text-white">
              {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold mt-1">
              {time.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' })}
            </span>
          </div>
        </div>

        {/* GPS status */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400">
          {gpsCoords ? (
            <>
              <Navigation className="w-3.5 h-3.5 text-success-mint animate-pulse" />
              <span>GPS: <strong className="text-slate-300">{gpsCoords.lat.toFixed(5)}, {gpsCoords.lng.toFixed(5)}</strong></span>
            </>
          ) : (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-warning-amber" />
              <span>{gpsError || 'Obteniendo GPS...'}</span>
            </>
          )}
        </div>
      </div>

      {/* Big Interactive Button */}
      <div className="flex flex-col items-center justify-center">
        {isLoading ? (
          <div className="w-36 h-36 rounded-full bg-slate-900 border-4 border-slate-800 flex flex-col items-center justify-center text-slate-400 shadow-xl">
            <div className="w-8 h-8 rounded-full border-2 border-primary-indigo border-t-transparent animate-spin mb-2"></div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cargando...</span>
          </div>
        ) : punchState === 'IDLE' && (
          hasSchedule === false ? (
            <button
              disabled
              className="w-36 h-36 rounded-full bg-slate-800/40 border-4 border-slate-700/30 text-slate-500 flex flex-col items-center justify-center font-bold text-sm shadow-inner cursor-not-allowed opacity-70"
            >
              <AlertTriangle className="w-6 h-6 mb-2 text-slate-500" />
              <span>BLOQUEADO</span>
              <span className="text-[9px] font-medium text-slate-600 mt-1 uppercase tracking-wider">
                Sin Horario
              </span>
            </button>
          ) : hasCheckedOut ? (
            <div className="w-36 h-36 rounded-full bg-slate-900 border-4 border-slate-800/50 text-slate-500 flex flex-col items-center justify-center font-bold text-sm text-center px-4">
              <CheckCircle className="w-8 h-8 mb-1.5 text-slate-600" />
              <span className="text-xs font-bold uppercase tracking-wide">Jornada</span>
              <span className="text-[9px] text-slate-500 uppercase tracking-wider mt-0.5">Completada</span>
            </div>
          ) : (
            <button
              onClick={handlePunch}
              className={`w-36 h-36 rounded-full bg-gradient-to-tr ${
                !hasCheckedIn 
                  ? 'from-primary-indigo to-[#6366F1] shadow-primary-indigo/35 hover:shadow-primary-indigo/50' 
                  : 'from-danger-rose to-[#F43F5E] shadow-danger-rose/35 hover:shadow-danger-rose/50'
              } text-white flex flex-col items-center justify-center font-bold text-sm border-4 border-slate-800 shadow-xl hover:scale-105 active:scale-95 cursor-pointer transition-all hover:shadow-indigo-500/20`}
            >
              <Clock className="w-6 h-6 mb-2" />
              <span>{!hasCheckedIn ? 'MARCAR' : 'SALIDA'}</span>
              <span className="text-[9px] font-medium text-indigo-200 mt-1 uppercase tracking-wider">
                {!hasCheckedIn ? 'Entrada' : 'Salida'}
              </span>
            </button>
          )
        )}

        {punchState === 'PUNCHING' && (
          <div className="w-36 h-36 rounded-full bg-slate-900 border-4 border-slate-800 flex flex-col items-center justify-center text-slate-400 shadow-xl">
            <div className="w-8 h-8 rounded-full border-2 border-primary-indigo border-t-transparent animate-spin mb-2"></div>
            <span className="text-xs font-semibold uppercase tracking-wider">Registrando...</span>
          </div>
        )}

        {(punchState === 'SUCCESS_IN' || punchState === 'SUCCESS_OUT') && (
          <div className="w-36 h-36 rounded-full bg-success-mint text-white flex flex-col items-center justify-center font-bold border-4 border-slate-800 shadow-xl shadow-success-mint/35 transition-all scale-105 duration-300">
            <CheckCircle className="w-10 h-10 mb-2 animate-bounce" />
            <span className="text-xs uppercase tracking-wide">Listo</span>
          </div>
        )}

        {punchState === 'ERROR' && (
          <div className="w-36 h-36 rounded-full bg-danger-rose text-white flex flex-col items-center justify-center font-bold border-4 border-slate-800 shadow-xl shadow-danger-rose/35 transition-all scale-105 duration-300">
            <AlertTriangle className="w-10 h-10 mb-2 animate-bounce" />
            <span className="text-xs uppercase tracking-wide">Error</span>
          </div>
        )}

        {punchMessage && (
          <p className="text-sm font-semibold text-success-mint mt-4 text-center animate-pulse">
            {punchMessage}
          </p>
        )}

        {errorMessage && (
          <p className="text-sm font-semibold text-danger-rose mt-4 text-center px-4 max-w-xs animate-shake">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Today's Marks Summary */}
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Marcaciones de Hoy</h3>
        
        {punchesList.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-2">No has registrado marcaciones para hoy.</p>
        ) : (
          <div className="space-y-3">
            {punchesList.map((p, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-slate-900/50 border border-slate-800/40 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full ${p.type === 'ENTRADA' ? 'bg-success-mint' : 'bg-danger-rose'}`}></span>
                  <div>
                    <span className="text-xs font-bold text-slate-200">{p.type}</span>
                    {p.type === 'ENTRADA' && p.status === 'LATE' && (
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-danger-rose/25 text-danger-rose font-medium">
                        Tardanza (+{p.minutesLate}m)
                      </span>
                    )}
                    {p.type === 'ENTRADA' && p.status === 'PUNCTUAL' && (
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-success-mint/25 text-success-mint font-medium">
                        Puntual
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-400">{p.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
